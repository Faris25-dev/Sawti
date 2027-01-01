import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createCatalogue } from '../src/domain/catalogue.ts';
import { AppStore } from '../src/storage/appStore.ts';
import { migrateDatabase } from '../src/storage/migrations.ts';
import { ProfileStore } from '../src/storage/profileStore.ts';
import { SqliteTestDatabase } from './sqliteTestDatabase.mjs';

const word = (id, text, type = 'thing') => ({
  id,
  type,
  image: id,
  wording: { jo: { agreesWith: 'none', base: { text } } },
  builtIn: true,
});

const page = (id, words, inFolderRow = true) => ({
  id,
  title: id,
  inFolderRow,
  words,
});

const food = ['bread', 'rice', 'chicken', 'egg', 'cheese', 'soup', 'apple'];

/** Test content in the shape that data/ will have. */
export const catalogue = createCatalogue({
  folderWords: [
    ...food.map((id) => word(id, `ar-${id}`)),
    word('mum', 'ar-mum', 'person'),
    word('give', 'ar-give', 'verb'),
    {
      ...word('tired', 'تعبان', 'describe'),
      wording: {
        jo: {
          agreesWith: 'speaker',
          base: { text: 'تعبان' },
          feminine: { text: 'تعبانة' },
        },
      },
    },
    word('who', 'ar-who', 'question'),
  ],
  pages: [
    page('verbs', ['give']),
    page('feelings', ['tired']),
    page('people', ['mum']),
    page('phrases', ['who']),
    page('food', food, false),
  ],
  phrases: [
    {
      id: 'time',
      group: 'quick',
      wording: { jo: { agreesWith: 'none', base: { text: 'ar-time' } } },
    },
    {
      id: 'hand',
      group: 'pain',
      wording: { jo: { agreesWith: 'none', base: { text: 'إيدي بتوجعني' } } },
    },
  ],
});

export async function withDatabase(run) {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'sawti-'));
  const databasePath = path.join(directory, 'sawti.db');
  const database = new SqliteTestDatabase(databasePath);
  try {
    await run(database, databasePath);
  } finally {
    database.close();
    await rm(directory, { recursive: true, force: true });
  }
}

export class MemoryFiles {
  files = new Map();
  has = async (name) => this.files.has(name);
  read = async (name) => this.files.get(name);
  write = async (name, bytes) => void this.files.set(name, bytes);
}

/** A backup folder that can be told to fail, like a full or removed disk. */
export class MemoryFolder {
  files = new Map();
  failOn = null;
  list = async () => [...this.files.keys()];
  sizeOf = async (name) => this.files.get(name).length;
  readText = async (name) => this.files.get(name);
  readBytes = async (name) => this.files.get(name);
  writeText = async (name, text) => {
    if (this.failOn === 'text') throw new Error('Disk full');
    this.files.set(name, text);
  };
  writeBytes = async (name, bytes) => void this.files.set(name, bytes);
  remove = async (name) => void this.files.delete(name);
}

export function createStore(database, overrides = {}) {
  const media = overrides.media ?? new MemoryFiles();
  const folder = overrides.folder ?? new MemoryFolder();
  const store = new AppStore({
    openStore: async () => {
      await migrateDatabase(database);
      return new ProfileStore(database);
    },
    catalogue,
    defaultName: 'Test',
    orientation: () => 'sideways',
    media,
    keepFile: async () => 'media:file-1.jpg',
    keepSound: async (link) => `media:${link}`,
    removeUnusedFiles: async () => undefined,
    backupFolders: {
      supported: true,
      automatic: overrides.automatic ?? true,
      pick: async () => ({ uri: 'folder', name: 'Backup' }),
      open: () => folder,
    },
    backupDelay: 5,
    ...overrides.options,
  });
  return { store, media, folder };
}
