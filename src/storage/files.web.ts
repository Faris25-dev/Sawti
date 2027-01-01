// The web page has no backup folder (C29). A picture is made smaller and saved
// inside the database, because a browser gives the app no files of its own.
import type { BackupFolder, MediaFiles } from './backup.ts';
import type { PickedFolder } from './files.ts';

export const backupSupported = false;

const longestSide = 512;

async function smallPicture(blob: Blob): Promise<string> {
  const picture = await createImageBitmap(blob);
  const scale = Math.min(1, longestSide / Math.max(picture.width, picture.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(picture.width * scale));
  canvas.height = Math.max(1, Math.round(picture.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot prepare the picture.');
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  return canvas.toDataURL('image/webp', 0.85);
}

function asDataUri(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function keepFile(sourceUri: string): Promise<string> {
  const blob = await (await fetch(sourceUri)).blob();
  return blob.type.startsWith('image/') ? smallPicture(blob) : asDataUri(blob);
}

export async function keepSound(link: string): Promise<string> {
  const response = await fetch(link);
  if (!response.ok) throw new Error(`The sound answered ${response.status}.`);
  const sound = await response.blob();
  if (sound.size === 0) throw new Error('The sound is empty.');
  return asDataUri(sound);
}

export function fileUri(reference: string): string | null {
  return reference.startsWith('data:') ? reference : null;
}

export async function removeUnusedFiles(): Promise<void> {
  // Pictures live in the database rows, so there is nothing left behind.
}

export const mediaFiles: MediaFiles = {
  has: async () => false,
  read: async () => new Uint8Array(),
  write: async () => undefined,
};

export async function pickBackupFolder(): Promise<PickedFolder | null> {
  return null;
}

export function openBackupFolder(): BackupFolder {
  throw new Error('Backup works in the app, not on the web page.');
}
