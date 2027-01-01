// What the screens draw. It is worked out from the saved data every time, so
// an edit shows on the board at once (C2).
import { folderRow, folderScreens, wordsNotShown, type FolderRow } from './folders.ts';
import { needsUrgentRow, urgentWordIds } from './layoutEditing.ts';
import {
  boardPlacements,
  findSymbol,
  folderWords,
  profilePages,
  quickPhrases,
  type ProfileData,
} from './profileData.ts';
import type { Catalogue, GridSize, Page, WordType } from './types.ts';
import type { TileStyle } from './tileStyle.ts';
import { chooseForm, resolveWord, type SpokenWord } from './wording.ts';

export type BoardWord = SpokenWord & {
  type: WordType;
  /** A built-in picture ID, or a saved one that starts with "media:". */
  image: string;
  urgent: boolean;
  builtIn: boolean;
  hidden: boolean;
  /** The page to open after speaking, or null (B6). */
  opensPage: string | null;
  /** Mark it in edit mode: this is the Jordanian wording (C8). */
  missingDialect: boolean;
  /** How an adult made its square look (D15). */
  style?: TileStyle;
  /** Other names an adult may search for. */
  find?: string;
};

export type BoardSquare = { row: number; column: number; word: BoardWord };

export type BoardView = {
  grid: GridSize;
  /** Hidden words are included, with word.hidden, for "show all" (S7). */
  squares: BoardSquare[];
  /** Right to left. Empty when the row must not show. */
  urgentRow: BoardWord[];
  folders: FolderRow;
};

export type PageView = {
  page: Page;
  grid: GridSize;
  screens: BoardSquare[][];
  notShown: BoardWord[];
};

export type PhraseView = SpokenWord & {
  image?: string;
  hidden: boolean;
  builtIn: boolean;
};

function boardWord(
  data: ProfileData,
  catalogue: Catalogue,
  symbolId: string,
  hidden: boolean,
  opensPage?: string | null,
): BoardWord | null {
  const symbol = findSymbol(data, catalogue, symbolId);
  // A word from a newer version of the app leaves an empty square.
  if (!symbol) return null;
  const change = data.changes[symbolId];
  return {
    ...resolveWord(symbol, data.profile, change),
    type: symbol.type,
    image: change?.image ?? symbol.image,
    urgent: symbol.urgent ?? false,
    builtIn: symbol.builtIn,
    hidden,
    opensPage: opensPage === undefined ? (symbol.opensPage ?? null) : opensPage,
    missingDialect: chooseForm(symbol, data.profile).missingDialect,
    ...(change?.style ? { style: change.style } : {}),
    ...(symbol.find ? { find: symbol.find } : {}),
  };
}

export function viewBoard(data: ProfileData, catalogue: Catalogue): BoardView {
  const placements = boardPlacements(data, catalogue);
  const squares = placements.flatMap((item): BoardSquare[] => {
    const word = boardWord(
      data,
      catalogue,
      item.symbolId,
      item.hidden,
      item.opensPage,
    );
    return word ? [{ row: item.row, column: item.column, word }] : [];
  });
  return {
    grid: data.settings.gridSize,
    squares,
    urgentRow:
      data.settings.urgentRow && needsUrgentRow(placements)
        ? urgentWordIds.flatMap((id) => {
            const word = boardWord(data, catalogue, id, false);
            return word ? [word] : [];
          })
        : [],
    folders: folderRow(profilePages(data, catalogue)),
  };
}

export function viewPage(
  data: ProfileData,
  catalogue: Catalogue,
  pageId: string,
): PageView | null {
  const page = profilePages(data, catalogue).find((item) => item.id === pageId);
  if (!page) return null;
  const words = folderWords(data, catalogue, pageId);
  const grid = data.settings.gridSize;
  return {
    page,
    grid,
    screens: folderScreens(words, grid, data.settings.folderOverflow).map(
      (screen) =>
        screen.squares.flatMap(({ row, column, word }) => {
          const shown = boardWord(data, catalogue, word.symbolId, word.hidden);
          return shown ? [{ row, column, word: shown }] : [];
        }),
    ),
    notShown: wordsNotShown(words, grid).flatMap((word) => {
      const item = boardWord(data, catalogue, word.symbolId, word.hidden);
      return item ? [item] : [];
    }),
  };
}

export function viewQuickPhrases(
  data: ProfileData,
  catalogue: Catalogue,
): PhraseView[] {
  return quickPhrases(data, catalogue).map(
    ({ phrase, change, hidden, builtIn }) => {
      const image = change?.image ?? phrase.image;
      return {
        ...resolveWord(phrase, data.profile, change),
        ...(image === undefined ? {} : { image }),
        hidden,
        builtIn,
      };
    },
  );
}

/** Every word an adult can place: built-in ones and the ones they added. */
export function viewWords(data: ProfileData, catalogue: Catalogue): BoardWord[] {
  return [
    ...catalogue.symbols.keys(),
    ...data.addedWords.map((word) => word.id),
  ].flatMap((symbolId) => {
    const word = boardWord(data, catalogue, symbolId, false);
    return word ? [word] : [];
  });
}

/** Full stored sentences for the body picture (B13). */
export function viewPainPhrases(
  data: ProfileData,
  catalogue: Catalogue,
): PhraseView[] {
  return catalogue.phrases
    .filter((phrase) => phrase.group === 'pain')
    .map((phrase) => ({
      ...resolveWord(phrase, data.profile),
      ...(phrase.image === undefined ? {} : { image: phrase.image }),
      hidden: false,
      builtIn: true,
    }));
}
