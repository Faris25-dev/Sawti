export type GridSize = 2 | 4 | 6 | 12 | 16 | 24;

export const boardSizes: Record<
  GridSize,
  { words: GridSize; columns: number; rows: number }
> = {
  2: { words: 2, columns: 2, rows: 1 },
  4: { words: 4, columns: 2, rows: 2 },
  6: { words: 6, columns: 2, rows: 3 },
  12: { words: 12, columns: 3, rows: 4 },
  16: { words: 16, columns: 4, rows: 4 },
  24: { words: 24, columns: 4, rows: 6 },
};

export const gridSizes = Object.keys(boardSizes).map(Number) as GridSize[];

export function getBoardDimensions(
  size: GridSize,
  orientation: 'upright' | 'sideways',
): { columns: number; rows: number } {
  const dimensions = boardSizes[size];
  return orientation === 'upright'
    ? { columns: dimensions.columns, rows: dimensions.rows }
    : { columns: dimensions.rows, rows: dimensions.columns };
}
