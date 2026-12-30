import { boardSizes } from '../data/boardSizes.ts';
import type { GridSize, Orientation } from './types.ts';

export type ReadyMadeSize = keyof typeof boardSizes;

export const minimumSquare = 72; // D5, W14
export const minimumGap = 8; // D5

export function sameGrid(first: GridSize, second: GridSize): boolean {
  return first.columns === second.columns && first.rows === second.rows;
}

/** Turns a ready-made word count into the columns and rows of section 4.1. */
export function readyMadeGrid(
  words: ReadyMadeSize,
  orientation: Orientation,
): GridSize {
  const { columns, rows } = boardSizes[words];
  // Size 2 is 2 x 1 both ways. The others turn with the board.
  return orientation === 'upright' || rows < columns
    ? { columns, rows }
    : { columns: rows, rows: columns };
}

export function readyMadeSizeOf(
  grid: GridSize,
  orientation: Orientation,
): ReadyMadeSize | null {
  const match = (Object.keys(boardSizes).map(Number) as ReadyMadeSize[]).find(
    (words) => sameGrid(readyMadeGrid(words, orientation), grid),
  );
  return match ?? null;
}

export function largestGrid(orientation: Orientation): GridSize {
  return orientation === 'sideways'
    ? { columns: 8, rows: 6 }
    : { columns: 6, rows: 8 };
}

export function isValidGrid(grid: GridSize, orientation: Orientation): boolean {
  const largest = largestGrid(orientation);
  return (
    Number.isInteger(grid.columns) &&
    Number.isInteger(grid.rows) &&
    grid.columns >= 1 &&
    grid.rows >= 1 &&
    grid.columns <= largest.columns &&
    grid.rows <= largest.rows
  );
}

/** The biggest custom grid that fits the board area without scrolling (W14). */
export function largestGridThatFits(
  boardArea: { width: number; height: number },
  orientation: Orientation,
): GridSize {
  const largest = largestGrid(orientation);
  const fit = (space: number) =>
    Math.max(1, Math.floor((space + minimumGap) / (minimumSquare + minimumGap)));
  return {
    columns: Math.min(largest.columns, fit(boardArea.width)),
    rows: Math.min(largest.rows, fit(boardArea.height)),
  };
}

/** The square under a finger, or null outside the board. Column 1 is right-most. */
export function squareAt(
  point: { x: number; y: number },
  board: { x: number; y: number; width: number; height: number },
  grid: GridSize,
): { row: number; column: number } | null {
  const fromRight = board.x + board.width - point.x;
  const fromTop = point.y - board.y;
  if (fromRight < 0 || fromTop < 0 || fromRight >= board.width || fromTop >= board.height) {
    return null;
  }
  return {
    row: Math.floor((fromTop / board.height) * grid.rows) + 1,
    column: Math.floor((fromRight / board.width) * grid.columns) + 1,
  };
}
