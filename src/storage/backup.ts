// Writes and reads backups in a folder. The folder itself is behind a small
// interface, so this logic is tested without a device.
import {
  backupMedia,
  parseBackup,
  type Backup,
  type BackupProblem,
} from './backupFormat.ts';

export interface BackupFolder {
  list(): Promise<string[]>;
  sizeOf(name: string): Promise<number>;
  readText(name: string): Promise<string>;
  readBytes(name: string): Promise<Uint8Array>;
  writeText(name: string, text: string): Promise<void>;
  writeBytes(name: string, bytes: Uint8Array): Promise<void>;
  remove(name: string): Promise<void>;
}

/** The app's own pictures and recordings, by the name after "media:". */
export interface MediaFiles {
  has(name: string): Promise<boolean>;
  read(name: string): Promise<Uint8Array>;
  write(name: string, bytes: Uint8Array): Promise<void>;
}

const backupName = /^sawti-backup-(\d+)\.json$/;
const mediaName = (reference: string) => reference.slice('media:'.length);
const inFolder = (name: string) => `sawti-media-${name}`;

function backupsNewestFirst(names: readonly string[]): string[] {
  return names
    .filter((name) => backupName.test(name))
    .sort(
      (first, second) =>
        Number(backupName.exec(second)?.[1]) -
        Number(backupName.exec(first)?.[1]),
    );
}

/**
 * Media first, then the new backup file, then a check that it can be read.
 * Only after that are older files removed, so one good copy always exists.
 */
export async function writeBackup(
  folder: BackupFolder,
  backup: Backup,
  media: MediaFiles,
): Promise<void> {
  const before = await folder.list();
  const needed = new Set<string>();
  for (const reference of backupMedia(backup)) {
    const name = mediaName(reference);
    // A picture that is already gone must not stop the rest (C10).
    if (!(await media.has(name))) continue;
    needed.add(inFolder(name));
    const bytes = await media.read(name);
    if (before.includes(inFolder(name))) {
      // Names are never reused, so the same size means it is already saved.
      if ((await folder.sizeOf(inFolder(name))) === bytes.length) continue;
      await folder.remove(inFolder(name));
    }
    await folder.writeBytes(inFolder(name), bytes);
  }

  const newest = Number(
    backupName.exec(backupsNewestFirst(before)[0] ?? '')?.[1] ?? 0,
  );
  const stamp = Math.max(Date.parse(backup.savedAt), newest + 1);
  const fileName = `sawti-backup-${stamp}.json`;
  const text = JSON.stringify(backup);
  await folder.writeText(fileName, text);
  if ((await folder.readText(fileName)) !== text) {
    throw new Error('The new backup could not be read back.');
  }

  for (const name of before) {
    const oldBackup = backupName.test(name);
    const oldMedia = name.startsWith('sawti-media-') && !needed.has(name);
    if (oldBackup || oldMedia) await folder.remove(name);
  }
}

export type FoundBackup =
  | { result: 'found'; backup: Backup }
  | { result: 'none' }
  | { result: BackupProblem };

/** The newest backup in the folder that is complete. */
export async function findBackup(folder: BackupFolder): Promise<FoundBackup> {
  let problem: BackupProblem | undefined;
  for (const name of backupsNewestFirst(await folder.list())) {
    const parsed = parseBackup(await folder.readText(name));
    if (typeof parsed !== 'string') return { result: 'found', backup: parsed };
    problem ??= parsed;
  }
  return problem ? { result: problem } : { result: 'none' };
}

/** Copies a backup's pictures and recordings in. Returns how many are missing. */
export async function restoreMedia(
  folder: BackupFolder,
  backup: Backup,
  media: MediaFiles,
): Promise<number> {
  const names = new Set(await folder.list());
  let missing = 0;
  for (const reference of backupMedia(backup)) {
    const name = mediaName(reference);
    if (await media.has(name)) continue; // Names are unique and never reused.
    if (names.has(inFolder(name))) {
      await media.write(name, await folder.readBytes(inFolder(name)));
    } else {
      missing += 1;
    }
  }
  return missing;
}
