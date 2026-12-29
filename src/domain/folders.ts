import type { FolderWord, GridSize, Page, ProfileSettings } from './types.ts';

export type FolderRow = { shown: Page[]; more: Page[] };

/** At most six buttons, and typing always takes the last one (D1). */
export function folderRow(pages: readonly Page[]): FolderRow {
  const visible = pages
    .filter((page) => page.inFolderRow && !page.hidden)
    .sort((first, second) => first.order - second.order);
  return visible.length <= 5
    ? { shown: visible, more: [] }
    : { shown: visible.slice(0, 4), more: visible.slice(4) };
}

export type FolderSquare = { row: number; column: number; word: FolderWord };
export type FolderScreen = { squares: FolderSquare[] };

/**
 * Splits a folder into screens of the board's size. A word's place comes from
 * its slot, so it is the same however the folder is shown (W12, H4).
 */
export function folderScreens(
  words: readonly FolderWord[],
  grid: GridSize,
  overflow: ProfileSettings['folderOverflow'],
): FolderScreen[] {
  const capacity = grid.columns * grid.rows;
  const screens: FolderScreen[] = [{ squares: [] }];
  for (const word of [...words].sort((a, b) => a.slot - b.slot)) {
    if (word.hidden) continue;
    const screenIndex = Math.floor(word.slot / capacity);
    if (overflow === 'basic' && screenIndex > 0) break;
    while (screens.length <= screenIndex) screens.push({ squares: [] });
    const place = word.slot % capacity;
    screens[screenIndex]?.squares.push({
      row: Math.floor(place / grid.columns) + 1,
      column: (place % grid.columns) + 1,
      word,
    });
  }
  return screens;
}

/** Words the "basic words only" setting leaves out, for the adult area. */
export function wordsNotShown(
  words: readonly FolderWord[],
  grid: GridSize,
): FolderWord[] {
  const capacity = grid.columns * grid.rows;
  return words.filter((word) => word.hidden || word.slot >= capacity);
}

export function addToFolder(
  words: readonly FolderWord[],
  symbolIds: readonly string[],
): FolderWord[] {
  const present = new Set(words.map((word) => word.symbolId));
  let slot = words.reduce((last, word) => Math.max(last, word.slot + 1), 0);
  return [
    ...words,
    ...symbolIds
      .filter((symbolId) => !present.has(symbolId))
      .map((symbolId) => ({ symbolId, slot: slot++, hidden: false })),
  ];
}

export function moveInFolder(
  words: readonly FolderWord[],
  symbolId: string,
  slot: number,
): FolderWord[] {
  const moving = words.find((word) => word.symbolId === symbolId);
  if (!moving || !Number.isInteger(slot) || slot < 0) {
    throw new Error('That word or place is not in this folder.');
  }
  return words.map((word) => {
    if (word.symbolId === symbolId) return { ...word, slot };
    return word.slot === slot ? { ...word, slot: moving.slot } : word;
  });
}
