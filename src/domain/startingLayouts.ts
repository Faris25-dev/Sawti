import { mainPageId } from './catalogue.ts';
import { isValidGrid, readyMadeGrid, type ReadyMadeSize } from './grid.ts';
import type {
  Catalogue,
  GridSize,
  Orientation,
  Placement,
  SymbolItem,
} from './types.ts';

type Rows = readonly (readonly string[])[];

// Sections 4.2 and 4.3. The first word in each row is the right-most square.
const small: Record<2 | 4 | 16, Rows> = {
  2: [['want', 'more']],
  4: [
    ['want', 'go'],
    ['help', 'more'],
  ],
  16: [
    ['i', 'you', 'this', 'what'],
    ['want', 'like', 'go', 'where'],
    ['eat', 'drink', 'help', 'more'],
    ['no', 'toilet', 'stop', 'hurts'],
  ],
};

const startingRows: Record<Orientation, Record<ReadyMadeSize, Rows>> = {
  sideways: {
    ...small,
    6: [
      ['i', 'you', 'more'],
      ['want', 'go', 'help'],
    ],
    12: [
      ['i', 'you', 'more', 'help'],
      ['want', 'go', 'eat', 'drink'],
      ['no', 'toilet', 'stop', 'hurts'],
    ],
    24: [
      ['i', 'you', 'this', 'what', 'where', 'more'],
      ['want', 'like', 'go', 'eat', 'drink', 'play'],
      ['give_me', 'look', 'open', 'come', 'help', 'wait'],
      ['no', 'not', 'stop', 'toilet', 'yes', 'hurts'],
    ],
  },
  upright: {
    ...small,
    6: [
      ['i', 'you'],
      ['want', 'go'],
      ['help', 'more'],
    ],
    12: [
      ['i', 'you', 'more'],
      ['want', 'go', 'help'],
      ['eat', 'drink', 'toilet'],
      ['no', 'stop', 'hurts'],
    ],
    24: [
      ['i', 'you', 'this', 'what'],
      ['want', 'like', 'go', 'where'],
      ['eat', 'drink', 'play', 'more'],
      ['give_me', 'look', 'open', 'come'],
      ['help', 'wait', 'toilet', 'yes'],
      ['no', 'not', 'stop', 'hurts'],
    ],
  },
};

const sizes: readonly ReadyMadeSize[] = [24, 16, 12, 6, 4, 2];

/** The layout a board size has before an adult changes it (4.3, W15). */
export function startingLayout(
  grid: GridSize,
  orientation: Orientation,
  catalogue: Catalogue,
): Placement[] {
  if (!isValidGrid(grid, orientation)) {
    throw new Error('Unsupported board size.');
  }
  const at = new Map<string, string>();
  const used = new Set<string>();
  const put = (symbolId: string, row: number, column: number) => {
    at.set(`${row}:${column}`, symbolId);
    used.add(symbolId);
  };

  const base = sizes.find((size) => {
    const ready = readyMadeGrid(size, orientation);
    return ready.columns <= grid.columns && ready.rows <= grid.rows;
  });
  if (base !== undefined) {
    const rows = startingRows[orientation][base];
    const firstRow = grid.rows - rows.length;
    rows.forEach((row, rowIndex) =>
      row.forEach((symbolId, columnIndex) => {
        // "Hurts" always starts at the bottom left (W15).
        const column = symbolId === 'hurts' ? grid.columns : columnIndex + 1;
        put(symbolId, firstRow + rowIndex + 1, column);
      }),
    );
  }

  const fillOrder =
    base === undefined
      ? ['want', 'more', ...catalogue.mainWords]
      : catalogue.mainWords;
  const waiting = [...new Set(fillOrder)].filter((id) => !used.has(id));
  for (let row = 1; row <= grid.rows; row += 1) {
    for (let column = 1; column <= grid.columns; column += 1) {
      if (at.has(`${row}:${column}`)) continue;
      const next = waiting.shift();
      if (next !== undefined) put(next, row, column);
    }
  }

  const placements: Placement[] = [];
  for (let row = 1; row <= grid.rows; row += 1) {
    for (let column = 1; column <= grid.columns; column += 1) {
      const symbolId = at.get(`${row}:${column}`);
      if (symbolId !== undefined) {
        placements.push({ symbolId, row, column, hidden: false });
      }
    }
  }
  return placements;
}

/** The folder that takes a main-board word when the board has no room (W7). */
export function overflowFolder(symbol: SymbolItem): string | null {
  if (symbol.id === 'not') return 'feelings';
  if (symbol.id === 'yes') return 'phrases';
  switch (symbol.type) {
    case 'person':
      return 'people';
    case 'verb':
      return 'verbs';
    case 'describe':
      return 'feelings';
    case 'question':
      return 'phrases';
    default:
      return null; // The urgent row shows the rest.
  }
}

/** Main-board words that are not on this layout and belong in a folder (W7). */
export function overflowWords(
  pageId: string,
  mainLayout: readonly Placement[],
  catalogue: Catalogue,
): string[] {
  if (pageId === mainPageId) return [];
  const onBoard = new Set(mainLayout.map((placement) => placement.symbolId));
  return catalogue.mainWords.filter((symbolId) => {
    const symbol = catalogue.symbols.get(symbolId);
    return (
      symbol !== undefined &&
      !onBoard.has(symbolId) &&
      overflowFolder(symbol) === pageId
    );
  });
}
