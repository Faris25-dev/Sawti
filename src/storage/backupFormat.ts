// The backup file (C29). Pictures and recordings sit beside it as files.
import { isValidGrid } from '../domain/grid.ts';
import { usedMedia, type ProfileData } from '../domain/profileData.ts';
import { replaceRetiredWords } from '../domain/retiredWords.ts';
import { repairStyle } from '../domain/tileStyle.ts';
import { repairSettings } from '../domain/settings.ts';

export const backupFormatVersion = 1;

export type Backup = {
  app: 'sawti';
  formatVersion: number;
  savedAt: string;
  profiles: ProfileData[];
};

export function createBackup(
  profiles: readonly ProfileData[],
  savedAt: Date,
): Backup {
  return {
    app: 'sawti',
    formatVersion: backupFormatVersion,
    savedAt: savedAt.toISOString(),
    profiles: [...profiles],
  };
}

export function backupMedia(backup: Backup): string[] {
  return [...new Set(backup.profiles.flatMap(usedMedia))];
}

type Data = Record<string, unknown>;

const isData = (value: unknown): value is Data =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;
const isCount = (value: unknown, minimum: number): boolean =>
  typeof value === 'number' && Number.isInteger(value) && value >= minimum;
const optional = (value: unknown, check: (value: unknown) => boolean) =>
  value === undefined || check(value);
const isTextOrEmpty = (value: unknown) => typeof value === 'string';
/** Media names come from outside the app, so they must be plain file names. */
const isImage = (value: unknown) =>
  typeof value === 'string' &&
  (!value.startsWith('media:') || /^media:[\w-]+\.\w+$/.test(value));
const listOf = (value: unknown, check: (item: Data) => boolean): boolean =>
  Array.isArray(value) && value.every((item) => isData(item) && check(item));
const oneOf = (value: unknown, choices: readonly string[]) =>
  typeof value === 'string' && choices.includes(value);

const wordTypes = [
  'person',
  'verb',
  'describe',
  'thing',
  'question',
  'refuse',
  'social',
];

function isProfileData(value: unknown): value is ProfileData {
  if (!isData(value) || !isData(value.profile) || !isData(value.settings)) {
    return false;
  }
  const { profile } = value;
  return (
    isText(profile.id) &&
    isText(profile.name) &&
    oneOf(profile.dialect, ['jo', 'sa', 'eg']) &&
    oneOf(profile.speaker, ['masculine', 'feminine']) &&
    oneOf(profile.listener, ['man', 'woman', 'group']) &&
    isCount(profile.layoutVersion, 0) &&
    optional(value.previousGrid, isData) &&
    listOf(value.layouts, (layout) => {
      const grid = layout.gridSize;
      if (!isData(grid) || !oneOf(layout.orientation, ['upright', 'sideways'])) {
        return false;
      }
      const size = { columns: Number(grid.columns), rows: Number(grid.rows) };
      return (
        isText(layout.pageId) &&
        isValidGrid(size, layout.orientation as 'upright' | 'sideways') &&
        listOf(
          layout.placements,
          (item) =>
            isText(item.symbolId) &&
            isCount(item.row, 1) &&
            isCount(item.column, 1) &&
            typeof item.hidden === 'boolean' &&
            (item.opensPage === null || optional(item.opensPage, isText)),
        )
      );
    }) &&
    listOf(
      value.folders,
      (folder) =>
        isText(folder.pageId) &&
        optional(
          folder.removed,
          (ids) => Array.isArray(ids) && ids.every(isText),
        ) &&
        listOf(
          folder.words,
          (word) =>
            isText(word.symbolId) &&
            isCount(word.slot, 0) &&
            typeof word.hidden === 'boolean',
        ),
    ) &&
    listOf(
      value.pages,
      (page) =>
        isText(page.id) &&
        optional(page.title, isTextOrEmpty) &&
        optional(page.image, isImage) &&
        optional(page.order, Number.isFinite) &&
        optional(page.inFolderRow, (shown) => typeof shown === 'boolean') &&
        typeof page.hidden === 'boolean',
    ) &&
    listOf(
      value.addedWords,
      (word) =>
        isText(word.id) &&
        oneOf(word.type, wordTypes) &&
        isImage(word.image) &&
        isData(word.wording) &&
        isData(word.wording.jo) &&
        isData(word.wording.jo.base) &&
        isText(word.wording.jo.base.text),
    ) &&
    isData(value.changes) &&
    Object.values(value.changes).every(
      (change) =>
        isData(change) &&
        optional(change.text, isTextOrEmpty) &&
        optional(change.image, isImage) &&
        optional(change.audio, isImage) &&
        optional(change.style, isData),
    ) &&
    listOf(
      value.phrases,
      (phrase) =>
        isText(phrase.id) &&
        optional(phrase.text, isTextOrEmpty) &&
        optional(phrase.image, isImage) &&
        optional(phrase.audio, isImage) &&
        optional(phrase.order, Number.isFinite) &&
        typeof phrase.hidden === 'boolean',
    )
  );
}

export type BackupProblem = 'damaged' | 'newerVersion';

/** Reads a backup file and checks all of it before anything is restored. */
export function parseBackup(text: string): Backup | BackupProblem {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (error: unknown) {
    if (error instanceof SyntaxError) return 'damaged';
    throw error;
  }
  if (!isData(value) || value.app !== 'sawti') return 'damaged';
  if (!isCount(value.formatVersion, 1)) return 'damaged';
  if (Number(value.formatVersion) > backupFormatVersion) return 'newerVersion';
  if (
    !isText(value.savedAt) ||
    Number.isNaN(Date.parse(value.savedAt)) ||
    !Array.isArray(value.profiles) ||
    !value.profiles.every(isProfileData)
  ) {
    return 'damaged';
  }
  return createBackup(
    value.profiles.map((data) =>
      replaceRetiredWords({
        ...data,
        settings: repairSettings(data.settings),
        changes: Object.fromEntries(
          Object.entries(data.changes).map(([id, { style, ...change }]) => [
            id,
            style ? { ...change, style: repairStyle(style) } : change,
          ]),
        ),
      }),
    ),
    new Date(value.savedAt),
  );
}
