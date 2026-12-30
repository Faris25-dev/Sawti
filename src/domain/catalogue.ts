import { painPhrases } from '../data/bodyParts.ts';
import { folderWords } from '../data/folderWords.ts';
import { topicWords } from '../data/library/index.ts';
import { libraryWords } from '../data/libraryWords.ts';
import { mainBoard, type MainBoardSymbol } from '../data/mainBoard.ts';
import { pages } from '../data/pages.ts';
import { quickPhrases } from '../data/quickPhrases.ts';
import type {
  BuiltInPage,
  Catalogue,
  Phrase,
  SymbolItem,
} from './types.ts';

export const mainPageId = 'main';

function fromMainBoard(symbol: MainBoardSymbol): SymbolItem {
  return {
    id: symbol.id,
    type: symbol.type,
    image: symbol.icon,
    wording: symbol.wording,
    builtIn: true,
    ...(symbol.urgent ? { urgent: true } : {}),
    ...(symbol.opensPage ? { opensPage: symbol.opensPage } : {}),
  };
}

/** Joins the built-in content and stops at once if an ID is wrong. */
export function createCatalogue(content: {
  folderWords?: readonly SymbolItem[];
  pages?: readonly BuiltInPage[];
  phrases?: readonly Phrase[];
}): Catalogue {
  const symbols = new Map<string, SymbolItem>();
  for (const symbol of [
    ...mainBoard.map(fromMainBoard),
    ...(content.folderWords ?? []),
  ]) {
    if (symbols.has(symbol.id)) {
      throw new Error(`The word ID ${symbol.id} is used twice.`);
    }
    symbols.set(symbol.id, symbol);
  }
  const pages = content.pages ?? [];
  for (const page of pages) {
    for (const symbolId of page.words) {
      if (!symbols.has(symbolId)) {
        throw new Error(`Page ${page.id} uses the unknown word ${symbolId}.`);
      }
    }
  }
  return {
    symbols,
    mainWords: mainBoard.map((symbol) => symbol.id),
    pages,
    phrases: content.phrases ?? [],
  };
}

/** Everything that ships with the app (sections 4.2 and 4.4). */
export const builtInCatalogue: Catalogue = createCatalogue({
  folderWords: [...folderWords, ...libraryWords, ...topicWords],
  pages,
  phrases: [...quickPhrases, ...painPhrases],
});
