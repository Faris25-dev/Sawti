import type { ProfileData, SavedLayout } from '../domain/profileData.ts';
import { replaceRetiredWords } from '../domain/retiredWords.ts';
import { isValidGrid } from '../domain/grid.ts';
import { readStyle } from '../domain/tileStyle.ts';
import { repairSettings } from '../domain/settings.ts';
import type {
  FolderWord,
  GridSize,
  Placement,
  Profile,
  SymbolItem,
  UserChange,
  WordType,
} from '../domain/types.ts';

export type SqlValue = string | number | null | Uint8Array;

export interface LocalDatabase {
  execAsync(source: string): Promise<void>;
  runAsync(
    source: string,
    ...parameters: SqlValue[]
  ): Promise<{ changes: number }>;
  getFirstAsync<T>(
    source: string,
    ...parameters: SqlValue[]
  ): Promise<T | null>;
  getAllAsync<T>(source: string, ...parameters: SqlValue[]): Promise<T[]>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}

type ProfileRow = {
  id: string;
  name: string;
  dialect: Profile['dialect'];
  speaker: Profile['speaker'];
  listener: Profile['listener'];
  layout_version: number;
};

type SettingsRow = {
  grid_columns: number;
  grid_rows: number;
  previous_columns: number | null;
  previous_rows: number | null;
  orientation: string;
  urgent_row: number;
  folder_overflow: string;
  after_word: string;
  speak_on: string;
  speak_sentence: string;
  touch: string;
  ignore_double_taps: number;
  labels: string;
  full_colour: number;
  tile_style: string;
  look: string;
  volume: number;
  speed: number;
};

type LayoutRow = {
  page_id: string;
  grid_columns: number;
  grid_rows: number;
  orientation: 'upright' | 'sideways';
};

type LayoutWordRow = LayoutRow & {
  symbol_id: string;
  row: number;
  column_number: number;
  hidden: number;
  opens_page: string | null;
};

type PageRow = {
  id: string;
  title: string | null;
  image: string | null;
  position: number | null;
  hidden: number;
  in_folder_row: number;
};

type PageWordRow = {
  page_id: string;
  symbol_id: string;
  slot: number;
  hidden: number;
};

type AddedWordRow = {
  id: string;
  type: WordType;
  image: string;
  wording: string;
};

type ChangeRow = {
  symbol_id: string;
  text: string | null;
  image: string | null;
  audio: string | null;
  style: string | null;
};

type PhraseRow = Omit<PageRow, 'title' | 'in_folder_row'> & {
  text: string | null;
  audio: string | null;
};

/** A sound made for a word an adult wrote, in one of the two voices. */
export type MadeSound = { voice: string; text: string; file: string };

/** Reads and writes whole profiles. Callers must not run two at once. */
export class ProfileStore {
  private readonly database: LocalDatabase;

  constructor(database: LocalDatabase) {
    this.database = database;
  }

  async listProfiles(): Promise<Profile[]> {
    const rows = await this.database.getAllAsync<ProfileRow>(
      'SELECT * FROM profiles ORDER BY rowid',
    );
    return rows.map(decodeProfile);
  }

  async loadProfile(profileId: string): Promise<ProfileData | null> {
    const all = <T>(source: string) =>
      this.database.getAllAsync<T>(source, profileId);
    const profile = await this.database.getFirstAsync<ProfileRow>(
      'SELECT * FROM profiles WHERE id = ?',
      profileId,
    );
    if (!profile) return null;

    const settings = await this.database.getFirstAsync<SettingsRow>(
      'SELECT * FROM profile_settings WHERE profile_id = ?',
      profileId,
    );
    const layouts = await all<LayoutRow>(
      'SELECT * FROM layouts WHERE profile_id = ?',
    );
    const layoutWords = await all<LayoutWordRow>(
      `SELECT * FROM layout_words WHERE profile_id = ?
       ORDER BY row, column_number`,
    );
    const pages = await all<PageRow>('SELECT * FROM pages WHERE profile_id = ?');
    const pageWords = await all<PageWordRow>(
      'SELECT * FROM page_words WHERE profile_id = ? ORDER BY slot',
    );
    const removedWords = await all<{ page_id: string; symbol_id: string }>(
      'SELECT * FROM removed_page_words WHERE profile_id = ? ORDER BY rowid',
    );
    const added = await all<AddedWordRow>(
      'SELECT * FROM added_words WHERE profile_id = ? ORDER BY rowid',
    );
    const changes = await all<ChangeRow>(
      'SELECT * FROM user_changes WHERE profile_id = ?',
    );
    const phrases = await all<PhraseRow>(
      'SELECT * FROM phrases WHERE profile_id = ?',
    );

    const folders = new Map<string, FolderWord[]>();
    for (const row of pageWords) {
      const words = folders.get(row.page_id) ?? [];
      words.push({
        symbolId: row.symbol_id,
        slot: row.slot,
        hidden: row.hidden === 1,
      });
      folders.set(row.page_id, words);
    }
    const removed = new Map<string, string[]>();
    for (const { page_id: pageId, symbol_id: symbolId } of removedWords) {
      removed.set(pageId, [...(removed.get(pageId) ?? []), symbolId]);
      // A page can have lost every word.
      if (!folders.has(pageId)) folders.set(pageId, []);
    }
    const repaired = decodeSettings(settings);
    const previousGrid = decodePreviousGrid(settings);

    return replaceRetiredWords({
      profile: decodeProfile(profile),
      settings: repaired,
      ...(previousGrid ? { previousGrid } : {}),
      layouts: layouts.map((layout) => ({
        pageId: layout.page_id,
        gridSize: { columns: layout.grid_columns, rows: layout.grid_rows },
        orientation: layout.orientation,
        placements: layoutWords
          .filter(
            (word) =>
              word.page_id === layout.page_id &&
              word.grid_columns === layout.grid_columns &&
              word.grid_rows === layout.grid_rows &&
              word.orientation === layout.orientation,
          )
          .map(decodePlacement),
      })),
      folders: [...folders].map(([pageId, words]) => ({
        pageId,
        words,
        ...(removed.has(pageId) ? { removed: removed.get(pageId) } : {}),
      })),
      pages: pages.map((row) => ({
        id: row.id,
        ...defined({
          title: row.title,
          image: row.image,
          order: row.position,
        }),
        hidden: row.hidden === 1,
        ...(row.in_folder_row === 0 ? { inFolderRow: false } : {}),
      })),
      addedWords: added.flatMap(decodeAddedWord),
      changes: Object.fromEntries(
        changes.map((row): [string, UserChange] => [
          row.symbol_id,
          {
            ...defined({ text: row.text, image: row.image, audio: row.audio }),
            ...(row.style ? { style: readStyle(row.style) } : {}),
          },
        ]),
      ),
      phrases: phrases.map((row) => ({
        id: row.id,
        ...defined({
          text: row.text,
          image: row.image,
          audio: row.audio,
          order: row.position,
        }),
        hidden: row.hidden === 1,
      })),
    });
  }

  /**
   * Saves a profile in one step: all of it, or nothing. Give the last saved
   * version as `before` to write only the parts that changed.
   */
  async saveProfile(after: ProfileData, before?: ProfileData): Promise<void> {
    await this.database.withTransactionAsync(() =>
      this.writeProfile(after, before),
    );
  }

  /** Saves several profiles, such as a restored backup, all or nothing. */
  async saveProfiles(profiles: readonly ProfileData[]): Promise<void> {
    await this.database.withTransactionAsync(async () => {
      for (const profile of profiles) await this.writeProfile(profile);
    });
  }

  async deleteProfile(profileId: string): Promise<void> {
    await this.database.runAsync('DELETE FROM profiles WHERE id = ?', profileId);
  }

  async getState(key: string): Promise<string | null> {
    const row = await this.database.getFirstAsync<{ value: string }>(
      'SELECT value FROM app_state WHERE key = ?',
      key,
    );
    return row?.value ?? null;
  }

  async setState(key: string, value: string | null): Promise<void> {
    if (value === null) {
      await this.database.runAsync('DELETE FROM app_state WHERE key = ?', key);
      return;
    }
    await this.database.runAsync(
      `INSERT INTO app_state (key, value) VALUES (?, ?)
       ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
      key,
      value,
    );
  }

  async listSounds(): Promise<MadeSound[]> {
    return this.database.getAllAsync<MadeSound>(
      'SELECT voice, text, file FROM made_sounds',
    );
  }

  async saveSound({ voice, text, file }: MadeSound): Promise<void> {
    await this.database.runAsync(
      'INSERT OR REPLACE INTO made_sounds (voice, text, file) VALUES (?, ?, ?)',
      voice,
      text,
      file,
    );
  }

  async deleteSound({ voice, text }: MadeSound): Promise<void> {
    await this.database.runAsync(
      'DELETE FROM made_sounds WHERE voice = ? AND text = ?',
      voice,
      text,
    );
  }

  private async writeProfile(
    after: ProfileData,
    before?: ProfileData,
  ): Promise<void> {
    const { profile, settings } = after;
    const id = profile.id;
    if (!id.trim() || !profile.name.trim()) {
      throw new Error('Profile ID and name cannot be empty.');
    }
    if (!isValidGrid(settings.gridSize, settings.orientation)) {
      throw new Error('Unsupported board size.');
    }
    const run = (source: string, ...values: SqlValue[]) =>
      this.database.runAsync(source, ...values);

    if (profile !== before?.profile) {
      await run(
        `INSERT INTO profiles (id, name, dialect, speaker, listener, layout_version)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT (id) DO UPDATE SET name = excluded.name,
           dialect = excluded.dialect, speaker = excluded.speaker,
           listener = excluded.listener, layout_version = excluded.layout_version`,
        id,
        profile.name,
        profile.dialect,
        profile.speaker,
        profile.listener,
        profile.layoutVersion,
      );
    }

    if (
      settings !== before?.settings ||
      after.previousGrid !== before.previousGrid
    ) {
      await run(
        `INSERT OR REPLACE INTO profile_settings
          (profile_id, grid_columns, grid_rows, previous_columns, previous_rows,
           orientation, urgent_row, folder_overflow, after_word, speak_on, touch,
           ignore_double_taps, labels, full_colour, look, volume, speed,
           speak_sentence, tile_style)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        id,
        settings.gridSize.columns,
        settings.gridSize.rows,
        after.previousGrid?.columns ?? null,
        after.previousGrid?.rows ?? null,
        settings.orientation,
        Number(settings.urgentRow),
        settings.folderOverflow,
        settings.afterWord,
        settings.speakOn,
        settings.touch,
        Number(settings.ignoreDoubleTaps),
        settings.labels,
        Number(settings.fullColour),
        settings.look,
        settings.volume,
        settings.speed,
        settings.speakSentence,
        JSON.stringify(settings.tileStyle),
      );
    }

    if (after.layouts !== before?.layouts) {
      const unchanged = new Set(before?.layouts);
      if (!before) await run('DELETE FROM layouts WHERE profile_id = ?', id);
      for (const layout of after.layouts) {
        if (!unchanged.has(layout)) await this.writeLayout(id, layout);
      }
    }

    if (after.folders !== before?.folders) {
      await run('DELETE FROM page_words WHERE profile_id = ?', id);
      await run('DELETE FROM removed_page_words WHERE profile_id = ?', id);
      for (const folder of after.folders) {
        for (const symbolId of folder.removed ?? []) {
          await run(
            `INSERT INTO removed_page_words (profile_id, page_id, symbol_id)
             VALUES (?, ?, ?)`,
            id,
            folder.pageId,
            symbolId,
          );
        }
        for (const word of folder.words) {
          await run(
            `INSERT INTO page_words (profile_id, page_id, symbol_id, slot, hidden)
             VALUES (?, ?, ?, ?, ?)`,
            id,
            folder.pageId,
            word.symbolId,
            word.slot,
            Number(word.hidden),
          );
        }
      }
    }

    if (after.pages !== before?.pages) {
      await run('DELETE FROM pages WHERE profile_id = ?', id);
      for (const page of after.pages) {
        await run(
          `INSERT INTO pages (profile_id, id, title, image, position, hidden, in_folder_row)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          id,
          page.id,
          page.title ?? null,
          page.image ?? null,
          page.order ?? null,
          Number(page.hidden),
          Number(page.inFolderRow ?? true),
        );
      }
    }

    if (after.addedWords !== before?.addedWords) {
      await run('DELETE FROM added_words WHERE profile_id = ?', id);
      for (const word of after.addedWords) {
        await run(
          `INSERT INTO added_words (profile_id, id, type, image, wording)
           VALUES (?, ?, ?, ?, ?)`,
          id,
          word.id,
          word.type,
          word.image,
          JSON.stringify(word.wording),
        );
      }
    }

    if (after.changes !== before?.changes) {
      await run('DELETE FROM user_changes WHERE profile_id = ?', id);
      for (const [symbolId, change] of Object.entries(after.changes)) {
        await run(
          `INSERT INTO user_changes (profile_id, symbol_id, text, image, audio, style)
           VALUES (?, ?, ?, ?, ?, ?)`,
          id,
          symbolId,
          change.text ?? null,
          change.image ?? null,
          change.audio ?? null,
          change.style ? JSON.stringify(change.style) : null,
        );
      }
    }

    if (after.phrases !== before?.phrases) {
      await run('DELETE FROM phrases WHERE profile_id = ?', id);
      for (const phrase of after.phrases) {
        await run(
          `INSERT INTO phrases
            (profile_id, id, text, image, audio, position, hidden)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          id,
          phrase.id,
          phrase.text ?? null,
          phrase.image ?? null,
          phrase.audio ?? null,
          phrase.order ?? null,
          Number(phrase.hidden),
        );
      }
    }
  }

  private async writeLayout(
    profileId: string,
    layout: SavedLayout,
  ): Promise<void> {
    const key = [
      profileId,
      layout.pageId,
      layout.gridSize.columns,
      layout.gridSize.rows,
      layout.orientation,
    ] as const;
    await this.database.runAsync(
      `INSERT OR IGNORE INTO layouts
        (profile_id, page_id, grid_columns, grid_rows, orientation)
       VALUES (?, ?, ?, ?, ?)`,
      ...key,
    );
    await this.database.runAsync(
      `DELETE FROM layout_words WHERE profile_id = ? AND page_id = ?
       AND grid_columns = ? AND grid_rows = ? AND orientation = ?`,
      ...key,
    );
    for (const item of layout.placements) {
      await this.database.runAsync(
        `INSERT INTO layout_words
          (profile_id, page_id, grid_columns, grid_rows, orientation, symbol_id,
           row, column_number, hidden, opens_page)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ...key,
        item.symbolId,
        item.row,
        item.column,
        Number(item.hidden),
        // An empty string means that an adult turned page opening off.
        item.opensPage === null ? '' : (item.opensPage ?? null),
      );
    }
  }
}

type Defined<T> = { [Key in keyof T]?: Exclude<T[Key], null> };

/** Leaves out the empty columns of a row. */
function defined<T extends Record<string, string | number | null>>(
  values: T,
): Defined<T> {
  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== null),
  ) as Defined<T>;
}

function decodeProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    name: row.name,
    dialect: row.dialect,
    speaker: row.speaker,
    listener: row.listener,
    layoutVersion: row.layout_version,
  };
}

function decodePlacement(row: LayoutWordRow): Placement {
  return {
    symbolId: row.symbol_id,
    row: row.row,
    column: row.column_number,
    hidden: row.hidden === 1,
    ...(row.opens_page === null ? {} : { opensPage: row.opens_page || null }),
  };
}

function decodeAddedWord(row: AddedWordRow): SymbolItem[] {
  try {
    const wording = JSON.parse(row.wording) as SymbolItem['wording'];
    if (typeof wording.jo?.base.text !== 'string') return [];
    return [
      { id: row.id, type: row.type, image: row.image, wording, builtIn: false },
    ];
  } catch (error: unknown) {
    if (error instanceof SyntaxError) return []; // The board still opens (C7).
    throw error;
  }
}

function decodeSettings(row: SettingsRow | null) {
  return repairSettings(
    row === null
      ? {}
      : {
          gridSize: { columns: row.grid_columns, rows: row.grid_rows },
          orientation: row.orientation,
          urgentRow: row.urgent_row === 1,
          folderOverflow: row.folder_overflow,
          afterWord: row.after_word,
          speakOn: row.speak_on,
          speakSentence: row.speak_sentence,
          touch: row.touch,
          ignoreDoubleTaps: row.ignore_double_taps === 1,
          labels: row.labels,
          fullColour: row.full_colour === 1,
          tileStyle: readStyle(row.tile_style),
          look: row.look,
          volume: row.volume,
          speed: row.speed,
        },
  );
}

function decodePreviousGrid(row: SettingsRow | null): GridSize | null {
  return row && row.previous_columns !== null && row.previous_rows !== null
    ? { columns: row.previous_columns, rows: row.previous_rows }
    : null;
}
