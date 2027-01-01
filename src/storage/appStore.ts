// The one shared, saved store (C2). Screens read it with useSawti() and change
// it with the methods here. Every change shows at once and is then saved.
import { mainPageId } from '../domain/catalogue.ts';
import { isConsentValid, type VoiceConsent } from '../domain/consent.ts';
import {
  addPage,
  addWord,
  boardPlacements,
  changePage,
  changePhrase,
  changeSettings,
  changeWord,
  copyProfile,
  deletePage,
  deletePhrase,
  deleteWord,
  folderWords,
  newProfileData,
  profilePages,
  reorderPages,
  restorePage,
  restoreWord,
  saveBoard,
  saveFolder,
  usedMedia,
  writtenTexts,
  type NewWord,
  type PhraseChange,
  type ProfileData,
} from '../domain/profileData.ts';
import { defaultSettings } from '../domain/settings.ts';
import { soundKey } from '../domain/wordSounds.ts';
import type {
  Catalogue,
  FolderWord,
  Orientation,
  Page,
  Placement,
  Profile,
  ProfileSettings,
  UserChange,
} from '../domain/types.ts';
import {
  viewBoard,
  viewPage,
  viewPainPhrases,
  viewQuickPhrases,
  viewWords,
  type BoardView,
  type BoardWord,
  type PageView,
  type PhraseView,
} from '../domain/view.ts';
import {
  findBackup,
  restoreMedia,
  writeBackup,
  type BackupFolder,
  type FoundBackup,
  type MediaFiles,
} from './backup.ts';
import { createBackup, type Backup } from './backupFormat.ts';
import { newId } from './ids.ts';
import type { MadeSound, ProfileStore } from './profileStore.ts';

export type BackupStatus = {
  /** False on the web page, where the backup buttons must be hidden. */
  supported: boolean;
  /** On iPad the adult saves each copy with a button (C29). */
  automatic: boolean;
  folder: { uri: string; name: string } | null;
  lastSavedAt: string | null;
  /** Changes that are not in the backup yet. */
  waiting: boolean;
  failed: boolean;
  /** True once, after the first edit, if backup is off (S9). */
  remind: boolean;
};

export type AppState = {
  status: 'loading' | 'ready';
  /** True on the first open: offer "start new" and "restore a backup" (S10). */
  firstOpen: boolean;
  /** The last change is on screen but could not be saved. Tell the adult. */
  saveFailed: boolean;
  profiles: readonly Profile[];
  profile: Profile;
  settings: ProfileSettings;
  /** Set after a change of size: offer to restore the previous board (S6). */
  canRestoreBoard: boolean;
  board: BoardView;
  quickPhrases: readonly PhraseView[];
  painPhrases: readonly PhraseView[];
  onlineVoiceAllowed: boolean;
  /** Changes when a sound for an adult's own word is saved (B21). */
  madeSounds: ReadonlyMap<string, MadeSound>;
  backup: BackupStatus;
};

export type RestoreChoice = 'keepBoth' | 'replace';

export type AppStoreOptions = {
  openStore: () => Promise<ProfileStore>;
  catalogue: Catalogue;
  /** A first name for a profile, from strings/. The adult can change it. */
  defaultName: string;
  orientation: () => Orientation;
  media: MediaFiles;
  keepFile: (uri: string) => Promise<string>;
  /** Downloads a sound from our server and keeps it. */
  keepSound: (link: string) => Promise<string>;
  removeUnusedFiles: (used: readonly string[]) => Promise<void>;
  backupFolders: {
    supported: boolean;
    automatic: boolean;
    pick: () => Promise<{ uri: string; name: string } | null>;
    open: (uri: string) => BackupFolder;
  };
  now?: () => Date;
  backupDelay?: number;
};

const stateKeys = {
  activeProfile: 'activeProfile',
  backupFolder: 'backupFolder',
  backupSavedAt: 'backupSavedAt',
  backupWaiting: 'backupWaiting',
  backupReminded: 'backupReminded',
  consent: (profileId: string) => `onlineVoiceConsent:${profileId}`,
};

export class AppStore {
  private readonly options: AppStoreOptions;
  private readonly now: () => Date;
  private readonly listeners = new Set<() => void>();
  private store: ProfileStore | null = null;
  private data: ProfileData;
  /** The version in the database. Undefined until the profile is saved once. */
  private savedData: ProfileData | undefined;
  private profiles: Profile[] = [];
  private consent: VoiceConsent | null = null;
  private sounds: ReadonlyMap<string, MadeSound> = new Map();
  private backup: BackupStatus;
  private status: AppState['status'] = 'loading';
  private saveFailed = false;
  private state: AppState;
  private queue: Promise<unknown> = Promise.resolve();
  private backupTimer: ReturnType<typeof setTimeout> | undefined;
  private starting: Promise<void> | undefined;

  constructor(options: AppStoreOptions) {
    this.options = options;
    this.now = options.now ?? (() => new Date());
    this.backup = {
      supported: options.backupFolders.supported,
      automatic: options.backupFolders.automatic,
      folder: null,
      lastSavedAt: null,
      waiting: false,
      failed: false,
      remind: false,
    };
    // The board works from the first moment, before anything is loaded (C23).
    this.data = this.freshProfile(options.defaultName);
    this.state = this.buildState();
  }

  // Reading ----------------------------------------------------------------

  getState = (): AppState => this.state;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  page(pageId: string): PageView | null {
    return viewPage(this.data, this.options.catalogue, pageId);
  }

  /** The saved places, for the board editor. Use domain/layoutEditing. */
  boardPlacements(): readonly Placement[] {
    return boardPlacements(this.data, this.options.catalogue);
  }

  folderWords(pageId: string): FolderWord[] {
    return folderWords(this.data, this.options.catalogue, pageId);
  }

  /** Every page, with hidden ones, for the folder editor. */
  pages(): Page[] {
    return profilePages(this.data, this.options.catalogue);
  }

  /** Every word that can go in a square or a folder. */
  words(): BoardWord[] {
    return viewWords(this.data, this.options.catalogue);
  }

  /** What the adult changed in a word, to offer the original again (S11). */
  wordChange(symbolId: string): UserChange {
    return this.data.changes[symbolId] ?? {};
  }

  /** The board as it would look with these settings. Saves nothing (W3). */
  previewBoard(changes: Partial<ProfileSettings>): BoardView {
    const { catalogue } = this.options;
    return viewBoard(changeSettings(this.data, changes, catalogue), catalogue);
  }

  // Opening ----------------------------------------------------------------

  /** Loads the last profile. The board keeps working if this fails. */
  start(): Promise<void> {
    this.starting ??= this.run(async () => {
      try {
        const store = await this.options.openStore();
        this.profiles = await store.listProfiles();
        await this.loadDeviceState(store);
        this.sounds = new Map(
          (await store.listSounds()).map((sound) => [soundName(sound), sound]),
        );
        const active = await store.getState(stateKeys.activeProfile);
        const first =
          this.profiles.find((profile) => profile.id === active) ??
          this.profiles[0];
        const loaded = first ? await store.loadProfile(first.id) : null;
        if (loaded) await this.useLoaded(store, loaded);
        this.store = store;
      } catch {
        this.saveFailed = true; // Shown to the adult through the state.
      }
      this.status = 'ready';
      this.emit();
      await this.cleanUpFiles();
    });
    return this.starting;
  }

  // Profiles ---------------------------------------------------------------

  async addProfile(
    name: string,
    details: Partial<Pick<Profile, 'dialect' | 'speaker' | 'listener'>> = {},
  ): Promise<string> {
    const fresh = this.freshProfile(requireName(name));
    const data = { ...fresh, profile: { ...fresh.profile, ...details } };
    await this.addAndOpen(data);
    return data.profile.id;
  }

  /** Starts a new profile from a copy of another one's board and settings. */
  async copyProfile(profileId: string, name: string): Promise<string> {
    const id = newId('profile');
    await this.run(async () => {
      const source =
        profileId === this.data.profile.id
          ? this.data
          : await this.requireStore().loadProfile(profileId);
      if (!source) throw new Error('That profile does not exist.');
      await this.saveAndOpen(copyProfile(source, id, requireName(name)));
    });
    return id;
  }

  openProfile(profileId: string): Promise<void> {
    return this.run(async () => {
      if (profileId === this.data.profile.id) return;
      const store = this.requireStore();
      const loaded = await store.loadProfile(profileId);
      if (!loaded) throw new Error('That profile does not exist.');
      await store.setState(stateKeys.activeProfile, profileId);
      await this.useLoaded(store, loaded);
      this.emit();
    });
  }

  /** Ask first with an in-app dialog. The last profile cannot be deleted. */
  deleteProfile(profileId: string): Promise<void> {
    return this.run(async () => {
      const store = this.requireStore();
      const next = this.profiles.find((profile) => profile.id !== profileId);
      if (!next) throw new Error('The last profile cannot be deleted.');
      if (profileId === this.data.profile.id) {
        const loaded = await store.loadProfile(next.id);
        if (!loaded) throw new Error('That profile does not exist.');
        await store.setState(stateKeys.activeProfile, next.id);
        await store.deleteProfile(profileId);
        await this.useLoaded(store, loaded);
      } else {
        await store.deleteProfile(profileId);
      }
      await store.setState(stateKeys.consent(profileId), null);
      this.profiles = this.profiles.filter(
        (profile) => profile.id !== profileId,
      );
      await this.markForBackup(store);
      this.emit();
    });
  }

  updateProfile(
    changes: Partial<Pick<Profile, 'name' | 'dialect' | 'speaker' | 'listener'>>,
  ): Promise<void> {
    if (changes.name !== undefined) requireName(changes.name);
    return this.edit((data) => ({
      ...data,
      profile: { ...data.profile, ...changes },
    }));
  }

  // Board and settings -----------------------------------------------------

  updateSettings(changes: Partial<ProfileSettings>): Promise<void> {
    return this.edit((data) =>
      changeSettings(data, changes, this.options.catalogue),
    );
  }

  /** Goes back to the board size before the last change (S6). */
  restorePreviousBoard(): Promise<void> {
    return this.edit((data) =>
      data.previousGrid
        ? changeSettings(
            data,
            { gridSize: data.previousGrid },
            this.options.catalogue,
          )
        : data,
    );
  }

  /** For example: editBoard((words) => moveWord(words, 'go', square, grid)). */
  editBoard(
    change: (placements: readonly Placement[]) => readonly Placement[],
  ): Promise<void> {
    return this.edit((data) =>
      saveBoard(data, change(boardPlacements(data, this.options.catalogue))),
    );
  }

  // Words and folders ------------------------------------------------------

  /** Adds a word. Then put it in a square or a folder. */
  async addWord(word: NewWord): Promise<string> {
    const id = newId('word');
    await this.edit((data) => addWord(data, id, word));
    return id;
  }

  /** Give null to bring back the original text, picture or voice (S11). */
  changeWord(
    symbolId: string,
    change: { [Key in keyof UserChange]: UserChange[Key] | null },
  ): Promise<void> {
    return this.edit((data) => changeWord(data, symbolId, change));
  }

  /** Deletes a word an adult added. Call the result to undo it (S3). */
  async deleteWord(symbolId: string): Promise<() => Promise<void>> {
    const before = this.data;
    await this.edit((data) => deleteWord(data, symbolId));
    return () => this.undo(before, (data) => restoreWord(data, before, symbolId));
  }

  async addPage(page: {
    title: string;
    image?: string;
    /** false: only a word opens it (S13). */
    inFolderRow?: boolean;
  }): Promise<string> {
    const id = newId('page');
    await this.edit((data) => addPage(data, this.options.catalogue, id, page));
    return id;
  }

  changePage(
    pageId: string,
    change: { title?: string; image?: string; hidden?: boolean; inFolderRow?: boolean },
  ): Promise<void> {
    return this.edit((data) => changePage(data, pageId, change));
  }

  reorderPages(pageIds: readonly string[]): Promise<void> {
    return this.edit((data) => reorderPages(data, pageIds));
  }

  async deletePage(pageId: string): Promise<() => Promise<void>> {
    const before = this.data;
    await this.edit((data) => deletePage(data, this.options.catalogue, pageId));
    return () => this.undo(before, (data) => restorePage(data, before, pageId));
  }

  /** For example: editFolder('food', (words) => addToFolder(words, [id])). */
  editFolder(
    pageId: string,
    change: (words: readonly FolderWord[]) => readonly FolderWord[],
  ): Promise<void> {
    if (pageId === mainPageId) throw new Error('Use editBoard for the board.');
    return this.edit((data) =>
      saveFolder(
        data,
        this.options.catalogue,
        pageId,
        change(folderWords(data, this.options.catalogue, pageId)),
      ),
    );
  }

  // Quick phrases ----------------------------------------------------------

  async addPhrase(phrase: { text: string; image?: string }): Promise<string> {
    if (!phrase.text.trim()) throw new Error('A phrase needs text.');
    const id = newId('phrase');
    await this.edit((data) =>
      changePhrase(data, id, { ...phrase, order: viewQuickPhrases(data, this.options.catalogue).length }),
    );
    return id;
  }

  changePhrase(
    phraseId: string,
    change: Partial<Omit<PhraseChange, 'id'>>,
  ): Promise<void> {
    return this.edit((data) => changePhrase(data, phraseId, change));
  }

  async deletePhrase(phraseId: string): Promise<() => Promise<void>> {
    const before = this.data;
    const old = before.phrases.find((phrase) => phrase.id === phraseId);
    await this.edit((data) =>
      deletePhrase(data, this.options.catalogue, phraseId),
    );
    return () =>
      this.undo(before, (data) =>
        old ? changePhrase(data, phraseId, old) : data,
      );
  }

  // Pictures, recordings and the online voice ------------------------------

  /** Copies a picture or recording into the app. Save the result in a word. */
  keepFile(uri: string): Promise<string> {
    return this.options.keepFile(uri);
  }

  /** What the adult wrote in this profile, so each text can get a sound. */
  writtenTexts(): string[] {
    return writtenTexts(this.data);
  }

  /** The saved sound of a text in one voice. */
  madeSound(voice: string, text: string): string | undefined {
    return this.sounds.get(soundName({ voice, text: soundKey(text) }))?.file;
  }

  /** Downloads a new sound and keeps it, so it plays without internet. */
  async saveSound(voice: string, text: string, link: string): Promise<void> {
    await this.start(); // It clears unused files, so a new one comes after it.
    const file = await this.options.keepSound(link);
    await this.run(async () => {
      const sound = { voice, text: soundKey(text), file };
      await this.requireStore().saveSound(sound);
      this.sounds = new Map(this.sounds).set(soundName(sound), sound);
      this.emit();
    });
  }

  /** Save this only after the adult read the explanation and agreed (P2). */
  allowOnlineVoice(consent: VoiceConsent): Promise<void> {
    return this.saveConsent(consent);
  }

  stopOnlineVoice(): Promise<void> {
    return this.saveConsent(null);
  }

  // Backup -----------------------------------------------------------------

  /**
   * Android: choose the folder once. iPad: call this for every copy. Show the
   * privacy note of P13 before the first one. Returns false if cancelled.
   */
  async chooseBackupFolder(): Promise<boolean> {
    const folder = await this.options.backupFolders.pick();
    if (!folder) return false;
    await this.run(async () => {
      const store = this.requireStore();
      if (this.backup.automatic) {
        await store.setState(stateKeys.backupFolder, JSON.stringify(folder));
        this.backup = { ...this.backup, folder };
      }
      await this.backUpTo(store, folder.uri);
    });
    return !this.backup.failed;
  }

  turnOffBackup(): Promise<void> {
    return this.run(async () => {
      await this.requireStore().setState(stateKeys.backupFolder, null);
      clearTimeout(this.backupTimer);
      this.backup = { ...this.backup, folder: null, failed: false };
      this.emit();
    });
  }

  dismissBackupReminder(): void {
    this.backup = { ...this.backup, remind: false };
    this.emit();
  }

  /** Opens a folder and reads its backup. Nothing changes yet (S10). */
  async readBackup(): Promise<(FoundBackup & { folderUri: string }) | null> {
    const folder = await this.options.backupFolders.pick();
    if (!folder) return null;
    const found = await findBackup(this.options.backupFolders.open(folder.uri));
    return { ...found, folderUri: folder.uri };
  }

  /** The profiles in a backup that are already on this device. */
  existingProfiles(backup: Backup): Profile[] {
    const ids = new Set(backup.profiles.map((data) => data.profile.id));
    return this.profiles.filter((profile) => ids.has(profile.id));
  }

  /**
   * Restores every profile. Ask the adult what to do with profiles that are
   * already here. Returns how many pictures or recordings were missing.
   */
  restoreBackup(
    backup: Backup,
    folderUri: string,
    existing: RestoreChoice,
  ): Promise<number> {
    return this.run(async () => {
      const store = this.requireStore();
      const here = new Set(this.profiles.map((profile) => profile.id));
      const profiles = backup.profiles.map((data) =>
        existing === 'keepBoth' && here.has(data.profile.id)
          ? copyProfile(data, newId('profile'), data.profile.name)
          : data,
      );
      const first = profiles[0];
      if (!first) return 0;
      const missing = await restoreMedia(
        this.options.backupFolders.open(folderUri),
        backup,
        this.options.media,
      );
      await store.saveProfiles(profiles);
      await store.setState(stateKeys.activeProfile, first.profile.id);
      const loaded = await store.loadProfile(first.profile.id);
      if (loaded) await this.useLoaded(store, loaded);
      this.profiles = await store.listProfiles();
      this.saveFailed = false;
      await this.markForBackup(store);
      this.emit();
      return missing;
    });
  }

  // Internals --------------------------------------------------------------

  /** One database job at a time, so two changes never mix. */
  private run<T>(job: () => Promise<T>): Promise<T> {
    const result = this.queue.then(job);
    this.queue = result.catch(() => undefined); // The caller gets the error.
    return result;
  }

  /** Shows a change at once, then saves it. A bad change throws unsaved. */
  private async edit(change: (data: ProfileData) => ProfileData): Promise<void> {
    if (this.status === 'loading') await this.start();
    const next = change(this.data);
    if (next === this.data) return;
    this.data = next;
    this.emit();
    await this.run(() => this.saveCurrent());
  }

  private undo(
    before: ProfileData,
    change: (data: ProfileData) => ProfileData,
  ): Promise<void> {
    if (before.profile.id !== this.data.profile.id) {
      throw new Error('Open the same profile to undo this.');
    }
    return this.edit(change);
  }

  private async saveCurrent(): Promise<void> {
    const data = this.data;
    if (data === this.savedData) return;
    const store = this.store;
    try {
      if (!store) throw new Error('Local storage is not available.');
      const isNew = !this.profiles.some((item) => item.id === data.profile.id);
      await store.saveProfile(data, this.savedData);
      if (isNew) {
        await store.setState(stateKeys.activeProfile, data.profile.id);
      }
      this.savedData = data;
      this.profiles = isNew
        ? [...this.profiles, data.profile]
        : this.profiles.map((item) =>
            item.id === data.profile.id ? data.profile : item,
          );
      this.saveFailed = false;
      await this.remindAboutBackup(store);
      await this.markForBackup(store);
    } catch {
      // The change stays on screen and is saved with the next one (C23).
      this.saveFailed = true;
    }
    this.emit();
  }

  private addAndOpen(data: ProfileData): Promise<void> {
    return this.run(() => this.saveAndOpen(data));
  }

  private async saveAndOpen(data: ProfileData): Promise<void> {
    const store = this.requireStore();
    await store.saveProfile(data);
    await store.setState(stateKeys.activeProfile, data.profile.id);
    this.profiles = [...this.profiles, data.profile];
    await this.useLoaded(store, data);
    await this.markForBackup(store);
    this.emit();
  }

  private async useLoaded(store: ProfileStore, data: ProfileData) {
    this.data = data;
    this.savedData = data;
    const saved = await store.getState(stateKeys.consent(data.profile.id));
    this.consent = saved ? (JSON.parse(saved) as VoiceConsent) : null;
  }

  private saveConsent(consent: VoiceConsent | null): Promise<void> {
    return this.run(async () => {
      await this.saveCurrent();
      await this.requireStore().setState(
        stateKeys.consent(this.data.profile.id),
        consent && JSON.stringify(consent),
      );
      this.consent = consent;
      this.emit();
    });
  }

  private freshProfile(name: string): ProfileData {
    const profile: Profile = {
      id: newId('profile'),
      name,
      dialect: 'jo',
      speaker: 'masculine',
      listener: 'man',
      layoutVersion: 1,
    };
    return newProfileData(
      profile,
      defaultSettings(this.options.orientation()),
      this.options.catalogue,
    );
  }

  private requireStore(): ProfileStore {
    if (!this.store) throw new Error('Local storage is not available.');
    return this.store;
  }

  private async loadDeviceState(store: ProfileStore): Promise<void> {
    const folder = await store.getState(stateKeys.backupFolder);
    this.backup = {
      ...this.backup,
      folder: folder
        ? (JSON.parse(folder) as { uri: string; name: string })
        : null,
      lastSavedAt: await store.getState(stateKeys.backupSavedAt),
      waiting: (await store.getState(stateKeys.backupWaiting)) === 'yes',
    };
    if (this.backup.waiting) this.scheduleBackup();
  }

  private async remindAboutBackup(store: ProfileStore): Promise<void> {
    if (!this.backup.supported || this.backup.folder || this.backup.lastSavedAt) {
      return;
    }
    if (await store.getState(stateKeys.backupReminded)) return;
    await store.setState(stateKeys.backupReminded, 'yes');
    this.backup = { ...this.backup, remind: true };
  }

  private async markForBackup(store: ProfileStore): Promise<void> {
    if (!this.backup.supported) return;
    if (!this.backup.waiting) {
      await store.setState(stateKeys.backupWaiting, 'yes');
      this.backup = { ...this.backup, waiting: true };
    }
    this.scheduleBackup();
  }

  private scheduleBackup(): void {
    if (!this.backup.automatic || !this.backup.folder) return;
    clearTimeout(this.backupTimer);
    this.backupTimer = setTimeout(() => {
      void this.run(async () => {
        if (this.store && this.backup.folder) {
          await this.backUpTo(this.store, this.backup.folder.uri);
        }
      });
    }, this.options.backupDelay ?? 3000);
  }

  private async backUpTo(store: ProfileStore, uri: string): Promise<void> {
    try {
      const profiles: ProfileData[] = [];
      for (const profile of await store.listProfiles()) {
        const data = await store.loadProfile(profile.id);
        if (data) profiles.push(data);
      }
      const backup = createBackup(profiles, this.now());
      await writeBackup(
        this.options.backupFolders.open(uri),
        backup,
        this.options.media,
      );
      await store.setState(stateKeys.backupSavedAt, backup.savedAt);
      await store.setState(stateKeys.backupWaiting, null);
      this.backup = {
        ...this.backup,
        lastSavedAt: backup.savedAt,
        waiting: false,
        failed: false,
        remind: false,
      };
    } catch {
      this.backup = { ...this.backup, failed: true }; // Shown to the adult.
    }
    this.emit();
  }

  /** Removes files and sounds that no profile uses. Only at start, so undo works. */
  private async cleanUpFiles(): Promise<void> {
    const store = this.store;
    if (!store) return;
    try {
      const used: string[] = [];
      const texts = new Set<string>();
      for (const profile of this.profiles) {
        const data = await store.loadProfile(profile.id);
        if (!data) return;
        used.push(...usedMedia(data));
        for (const text of writtenTexts(data)) texts.add(text);
      }
      const sounds = new Map(this.sounds);
      for (const [name, sound] of sounds) {
        if (texts.has(sound.text)) used.push(sound.file);
        else {
          await store.deleteSound(sound);
          sounds.delete(name);
        }
      }
      this.sounds = sounds;
      await this.options.removeUnusedFiles(used);
    } catch {
      return; // Extra files do no harm, and the next start tries again.
    }
  }

  private buildState(): AppState {
    const { catalogue } = this.options;
    const { data } = this;
    return {
      status: this.status,
      firstOpen:
        this.status === 'ready' &&
        this.store !== null &&
        this.profiles.length === 0,
      saveFailed: this.saveFailed,
      profiles: this.profiles,
      profile: data.profile,
      settings: data.settings,
      canRestoreBoard: data.previousGrid !== undefined,
      board: viewBoard(data, catalogue),
      quickPhrases: viewQuickPhrases(data, catalogue),
      painPhrases: viewPainPhrases(data, catalogue),
      onlineVoiceAllowed: isConsentValid(this.consent, this.now()),
      madeSounds: this.sounds,
      backup: this.backup,
    };
  }

  private emit(): void {
    this.state = this.buildState();
    for (const listener of this.listeners) listener();
  }
}

const soundName = ({ voice, text }: Pick<MadeSound, 'voice' | 'text'>) =>
  `${voice} ${text}`;

function requireName(name: string): string {
  if (!name.trim()) throw new Error('A profile needs a name.');
  return name.trim();
}
