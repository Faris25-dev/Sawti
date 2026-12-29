// Changes to one saved layout. Each function returns a new list and leaves
// every other word exactly where it was (H4, W5, W16).
import type { GridSize, Placement } from './types.ts';

export type Position = { row: number; column: number };

export const urgentWordIds = ['no', 'toilet', 'stop', 'hurts'] as const; // W1

const isAt = (placement: Placement, position: Position) =>
  placement.row === position.row && placement.column === position.column;

function find(placements: readonly Placement[], symbolId: string): Placement {
  const found = placements.find((item) => item.symbolId === symbolId);
  if (!found) throw new Error(`The word ${symbolId} is not on this board.`);
  return found;
}

function assertInside(position: Position, grid: GridSize): void {
  if (
    position.row < 1 ||
    position.column < 1 ||
    position.row > grid.rows ||
    position.column > grid.columns
  ) {
    throw new Error('That square is outside the board.');
  }
}

/** Moves a word. If the square is taken, the two words swap places. */
export function moveWord(
  placements: readonly Placement[],
  symbolId: string,
  to: Position,
  grid: GridSize,
): Placement[] {
  assertInside(to, grid);
  const moving = find(placements, symbolId);
  return placements.map((item) => {
    if (item.symbolId === symbolId) {
      return { ...item, row: to.row, column: to.column };
    }
    if (isAt(item, to)) {
      return { ...item, row: moving.row, column: moving.column };
    }
    return item;
  });
}

/** Puts a word in a square and takes out the word that was there. */
export function placeWord(
  placements: readonly Placement[],
  symbolId: string,
  to: Position,
  grid: GridSize,
): Placement[] {
  assertInside(to, grid);
  const existing = placements.find((item) => item.symbolId === symbolId);
  return [
    ...placements.filter(
      (item) => item.symbolId !== symbolId && !isAt(item, to),
    ),
    { hidden: false, ...existing, symbolId, row: to.row, column: to.column },
  ];
}

export function clearSquare(
  placements: readonly Placement[],
  position: Position,
): Placement[] {
  return placements.filter((item) => !isAt(item, position));
}

export function setWordHidden(
  placements: readonly Placement[],
  symbolId: string,
  hidden: boolean,
): Placement[] {
  find(placements, symbolId);
  return placements.map((item) =>
    item.symbolId === symbolId ? { ...item, hidden } : item,
  );
}

/** undefined brings back the word's own page. null opens no page (B6). */
export function setOpensPage(
  placements: readonly Placement[],
  symbolId: string,
  pageId: string | null | undefined,
): Placement[] {
  find(placements, symbolId);
  return placements.map((item) => {
    if (item.symbolId !== symbolId) return item;
    const { opensPage: _previous, ...rest } = item;
    return pageId === undefined ? rest : { ...rest, opensPage: pageId };
  });
}

/** True when the urgent row must show (W15). */
export function needsUrgentRow(placements: readonly Placement[]): boolean {
  const onBoard = new Set(placements.map((item) => item.symbolId));
  return urgentWordIds.some((symbolId) => !onBoard.has(symbolId));
}

/** Show the warning of S4 before this change is saved. */
export function hidesUrgentWord(
  before: readonly Placement[],
  after: readonly Placement[],
): boolean {
  const visible = (list: readonly Placement[], symbolId: string) =>
    list.some((item) => item.symbolId === symbolId && !item.hidden);
  return urgentWordIds.some(
    (symbolId) => visible(before, symbolId) && !visible(after, symbolId),
  );
}
