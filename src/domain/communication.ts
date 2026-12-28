import type { Listener, Orientation } from './preferences.ts';
import {
  mainBoard,
  sidewaysMainBoardRows,
  wordingForListener,
  type MainBoardSymbol,
} from '../data/mainBoard.ts';
import { boardSizes } from '../data/boardSizes.ts';

export type SentenceWord = {
  symbolId: string;
  text: string;
};

export function appendSentenceWord(
  sentence: readonly SentenceWord[],
  symbol: MainBoardSymbol,
  listener: Listener,
): SentenceWord[] {
  return [
    ...sentence,
    { symbolId: symbol.id, text: wordingForListener(symbol, listener) },
  ];
}

export function undoSentenceWord(
  sentence: readonly SentenceWord[],
): SentenceWord[] {
  return sentence.slice(0, -1);
}

export function clearSentence(): SentenceWord[] {
  return [];
}

export function sentenceText(sentence: readonly SentenceWord[]): string {
  return sentence.map((word) => word.text).join(' ');
}

export function defaultOrientationForScreen(
  width: number,
  height: number,
): Orientation {
  return Math.min(width, height) >= 600 ? 'sideways' : 'upright';
}

export function getMainBoardRows(
  symbols: readonly MainBoardSymbol[] = mainBoard,
  orientation: Orientation = 'upright',
): MainBoardSymbol[][] {
  if (orientation === 'sideways') {
    const symbolsById = new Map(symbols.map((symbol) => [symbol.id, symbol]));
    return sidewaysMainBoardRows.map((row) =>
      row.map((symbolId) => {
        const symbol = symbolsById.get(symbolId);
        if (!symbol) {
          throw new Error(`Missing sideways board symbol: ${symbolId}.`);
        }
        return symbol;
      }),
    );
  }

  const rows: MainBoardSymbol[][] = Array.from(
    { length: boardSizes[24].rows },
    () => [],
  );
  for (const symbol of symbols) {
    const row = rows[symbol.row - 1];
    if (!row) throw new Error(`Invalid board row for ${symbol.id}.`);
    row.push(symbol);
  }
  for (const row of rows) {
    row.sort((first, second) => first.column - second.column);
  }
  return rows;
}

export function findMainBoardSymbol(symbolId: string): MainBoardSymbol {
  const symbol = mainBoard.find((item) => item.id === symbolId);
  if (!symbol) throw new Error(`Unknown main board symbol: ${symbolId}.`);
  return symbol;
}
