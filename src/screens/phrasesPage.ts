import type { TileSquare, TileWord } from '../components/tileWord';
import type { GridSize } from '../domain/types';

/**
 * Puts the quick phrases after the page's last word (section 4.4). A hidden
 * phrase keeps its place, so no other phrase moves (W5, H4).
 */
export function addPhrases(
  screens: readonly (readonly TileSquare[])[],
  phrases: readonly TileWord[],
  grid: GridSize,
  basicOnly: boolean,
): TileSquare[][] {
  const capacity = grid.columns * grid.rows;
  const result = screens.map((screen) => [...screen]);
  let slot = 0;
  result.forEach((screen, index) => {
    for (const { row, column } of screen) {
      slot = Math.max(slot, index * capacity + (row - 1) * grid.columns + column);
    }
  });
  for (const word of phrases) {
    const index = Math.floor(slot / capacity);
    if (basicOnly && index > 0) break;
    const place = slot % capacity;
    (result[index] ??= []).push({
      row: Math.floor(place / grid.columns) + 1,
      column: (place % grid.columns) + 1,
      word,
    });
    slot += 1;
  }
  return result;
}
