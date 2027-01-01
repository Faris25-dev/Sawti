// The app's own pictures and recordings, and the backup folder, on Android and
// iPad. The web version is in files.web.ts.
import { Directory, File, Paths } from 'expo-file-system';
import type { BackupFolder, MediaFiles } from './backup.ts';
import { newId } from './ids.ts';

export const backupSupported = true;

const mediaDirectory = () => new Directory(Paths.document, 'media');
const mediaFile = (name: string) => new File(mediaDirectory(), name);

function prepareMediaDirectory(): void {
  mediaDirectory().create({ intermediates: true, idempotent: true });
}

/**
 * Copies a chosen picture or a new recording into the app and returns the
 * reference to save. The full path is never saved, because iPadOS changes it.
 */
export async function keepFile(sourceUri: string): Promise<string> {
  prepareMediaDirectory();
  const source = new File(sourceUri);
  const extension = /\.\w{1,5}$/.exec(source.name)?.[0].toLowerCase() ?? '.jpg';
  const name = `${newId('file')}${extension}`;
  await source.copy(mediaFile(name));
  return `media:${name}`;
}

/** Downloads a sound from our server and returns the reference to save. */
export async function keepSound(link: string): Promise<string> {
  prepareMediaDirectory();
  const name = `${newId('file')}.mp3`;
  await File.downloadFileAsync(link, mediaFile(name));
  return `media:${name}`;
}

/** Where a saved file is now, or null if it is missing (C10). */
export function fileUri(reference: string): string | null {
  if (!reference.startsWith('media:')) return null;
  const file = mediaFile(reference.slice('media:'.length));
  return file.exists ? file.uri : null;
}

export async function removeUnusedFiles(used: readonly string[]): Promise<void> {
  prepareMediaDirectory();
  const keep = new Set(used);
  for (const item of mediaDirectory().list()) {
    if (item instanceof File && !keep.has(`media:${item.name}`)) item.delete();
  }
}

export const mediaFiles: MediaFiles = {
  has: async (name) => mediaFile(name).exists,
  read: (name) => mediaFile(name).bytes(),
  write: async (name, bytes) => {
    prepareMediaDirectory();
    await mediaFile(name).write(bytes);
  },
};

export type PickedFolder = { uri: string; name: string };

/** Opens the system folder picker. Returns null if the adult cancels. */
export async function pickBackupFolder(): Promise<PickedFolder | null> {
  try {
    const folder = await Directory.pickDirectoryAsync();
    return { uri: folder.uri, name: folder.name };
  } catch (error: unknown) {
    if (error instanceof Error && /cancel/i.test(error.message)) return null;
    throw error;
  }
}

/** Throws if the folder is gone or the app has lost access to it. */
export function openBackupFolder(uri: string): BackupFolder {
  const folder = new Directory(uri);
  if (!folder.exists) throw new Error('The backup folder cannot be opened.');

  const files = () =>
    folder.list().filter((item): item is File => item instanceof File);
  const find = (name: string): File => {
    const file = files().find((item) => item.name === name);
    if (!file) throw new Error('A backup file is missing.');
    return file;
  };
  return {
    list: async () => files().map((file) => file.name),
    sizeOf: async (name) => find(name).size,
    readText: (name) => find(name).text(),
    readBytes: (name) => find(name).bytes(),
    writeText: (name, text) =>
      folder.createFile(name, 'application/json').write(text),
    // This type stops Android from adding an extension of its own.
    writeBytes: (name, bytes) =>
      folder.createFile(name, 'application/octet-stream').write(bytes),
    remove: async (name) => find(name).delete(),
  };
}
