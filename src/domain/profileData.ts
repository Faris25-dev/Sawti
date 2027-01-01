// Everything one profile owns, and the changes an adult can make to it.
// Built-in words are never copied in here (C2, C3).
import { mainPageId } from './catalogue.ts';
import { addToFolder } from './folders.ts';
import { sameGrid } from './grid.ts';
import { overflowWords, startingLayout } from './startingLayouts.ts';
import type {
  Catalogue,
  FolderWord,
  GridSize,
  Layout,
  Orientation,
  Page,
  Phrase,
  Placement,
  Profile,
  ProfileSettings,
  SymbolItem,
  UserChange,
  WordType,
} from './types.ts';
import { repairStyle } from './tileStyle.ts';
import { soundKey } from './wordSounds.ts';

export type PageChange = {
  id: string;
  title?: string;
  image?: string;
  order?: number;
  hidden: boolean;
  /** false: only a word opens this added page. Built-in pages ignore it. */
  inFolderRow?: boolean;
};

export type PhraseChange = {
  id: string;
  text?: string;
  image?: string;
  audio?: string;
  order?: number;
  hidden: boolean;
};

export type SavedLayout = Omit<Layout, 'profileId'>;
export type SavedFolder = {
  pageId: string;
  words: readonly FolderWord[];
  /** Starting words of a built-in page that an adult took off it. */
  removed?: readonly string[];
};

export type ProfileData = {
  profile: Profile;
  settings: ProfileSettings;
  /** The board size before the last change, for "restore the previous board". */
  previousGrid?: GridSize;
  layouts: readonly SavedLayout[];
  folders: readonly SavedFolder[];
  pages: readonly PageChange[];
  addedWords: readonly SymbolItem[];
  changes: Readonly<Record<string, UserChange>>;
  phrases: readonly PhraseChange[];
};

export type NewWord = {
  text: string;
  type: WordType;
  image: string;
  audio?: string;
};

// Boards -------------------------------------------------------------------

function savedLayout(
  data: ProfileData,
  grid: GridSize,
  orientation: Orientation,
): SavedLayout | undefined {
  return data.layouts.find(
    (layout) =>
      layout.pageId === mainPageId &&
      layout.orientation === orientation &&
      sameGrid(layout.gridSize, grid),
  );
}

export function boardPlacements(
  data: ProfileData,
  catalogue: Catalogue,
  grid: GridSize = data.settings.gridSize,
  orientation: Orientation = data.settings.orientation,
): readonly Placement[] {
  return (
    savedLayout(data, grid, orientation)?.placements ??
    startingLayout(grid, orientation, catalogue)
  );
}

export function saveBoard(
  data: ProfileData,
  placements: readonly Placement[],
  grid: GridSize = data.settings.gridSize,
  orientation: Orientation = data.settings.orientation,
): ProfileData {
  const words = new Set<string>();
  const squares = new Set<string>();
  for (const item of placements) {
    const square = `${item.row}:${item.column}`;
    if (
      item.row < 1 ||
      item.column < 1 ||
      item.row > grid.rows ||
      item.column > grid.columns
    ) {
      throw new Error('A word position is outside this board size.');
    }
    if (squares.has(square)) {
      throw new Error('Two words cannot occupy the same board position.');
    }
    if (words.has(item.symbolId)) {
      throw new Error('A word can be on the board only once.');
    }
    squares.add(square);
    words.add(item.symbolId);
  }
  const old = savedLayout(data, grid, orientation);
  return {
    ...data,
    layouts: [
      ...data.layouts.filter((layout) => layout !== old),
      {
        pageId: mainPageId,
        gridSize: grid,
        orientation,
        placements: [...placements].sort(
          (a, b) => a.row - b.row || a.column - b.column,
        ),
      },
    ],
  };
}

/** Saves the board in use, so an app update can never move its words (W11). */
export function keepCurrentBoard(
  data: ProfileData,
  catalogue: Catalogue,
): ProfileData {
  const { gridSize, orientation } = data.settings;
  return savedLayout(data, gridSize, orientation)
    ? data
    : saveBoard(data, boardPlacements(data, catalogue));
}

export function changeSettings(
  data: ProfileData,
  changes: Partial<ProfileSettings>,
  catalogue: Catalogue,
): ProfileData {
  const kept = keepCurrentBoard(data, catalogue);
  const settings = { ...kept.settings, ...changes };
  const resized = !sameGrid(settings.gridSize, kept.settings.gridSize);
  // Turning the board is not a change of size. The old size would not fit it.
  const turned = settings.orientation !== kept.settings.orientation;
  const { previousGrid } = kept;
  return keepCurrentBoard(
    {
      ...kept,
      settings,
      previousGrid: turned
        ? undefined
        : resized
          ? kept.settings.gridSize
          : previousGrid,
    },
    catalogue,
  );
}

// Words --------------------------------------------------------------------

export function findSymbol(
  data: ProfileData,
  catalogue: Catalogue,
  symbolId: string,
): SymbolItem | undefined {
  return (
    catalogue.symbols.get(symbolId) ??
    data.addedWords.find((word) => word.id === symbolId)
  );
}

export function addWord(
  data: ProfileData,
  id: string,
  word: NewWord,
): ProfileData {
  const text = word.text.trim();
  if (!text) throw new Error('A word needs text.');
  return {
    ...data,
    addedWords: [
      ...data.addedWords,
      {
        id,
        type: word.type,
        image: word.image,
        wording: {
          [data.profile.dialect]: { agreesWith: 'none', base: { text } },
          jo: { agreesWith: 'none', base: { text } },
        },
        builtIn: false,
      },
    ],
    changes: word.audio
      ? { ...data.changes, [id]: { audio: word.audio } }
      : data.changes,
  };
}

/** null in a field brings back the original. A missing field stays as it is. */
export function changeWord(
  data: ProfileData,
  symbolId: string,
  change: { [Key in keyof UserChange]: UserChange[Key] | null },
): ProfileData {
  const next: UserChange = { ...data.changes[symbolId] };
  for (const key of ['text', 'image', 'audio'] as const) {
    const value = change[key];
    if (value === null || (typeof value === 'string' && !value.trim())) {
      delete next[key];
    } else if (value !== undefined) {
      next[key] = value;
    }
  }
  if (change.style !== undefined) {
    const style = repairStyle(change.style);
    if (Object.keys(style).length > 0) next.style = style;
    else delete next.style;
  }
  const { [symbolId]: _previous, ...others } = data.changes;
  return {
    ...data,
    changes:
      Object.keys(next).length > 0 ? { ...others, [symbolId]: next } : others,
  };
}

export function deleteWord(data: ProfileData, symbolId: string): ProfileData {
  if (!data.addedWords.some((word) => word.id === symbolId)) {
    throw new Error('Built-in words can only be hidden.'); // S3
  }
  const { [symbolId]: _removed, ...changes } = data.changes;
  return {
    ...data,
    addedWords: data.addedWords.filter((word) => word.id !== symbolId),
    changes,
    layouts: data.layouts.map((layout) =>
      layout.placements.some((item) => item.symbolId === symbolId)
        ? {
            ...layout,
            placements: layout.placements.filter(
              (item) => item.symbolId !== symbolId,
            ),
          }
        : layout,
    ),
    folders: data.folders.map((folder) =>
      folder.words.some((word) => word.symbolId === symbolId)
        ? {
            ...folder,
            words: folder.words.filter((word) => word.symbolId !== symbolId),
          }
        : folder,
    ),
  };
}

/** Puts a deleted word back, in every square that is still free (S3). */
export function restoreWord(
  data: ProfileData,
  before: ProfileData,
  symbolId: string,
): ProfileData {
  const word = before.addedWords.find((item) => item.id === symbolId);
  if (!word || data.addedWords.some((item) => item.id === symbolId)) return data;
  const change = before.changes[symbolId];
  return {
    ...data,
    addedWords: [...data.addedWords, word],
    changes: change ? { ...data.changes, [symbolId]: change } : data.changes,
    layouts: data.layouts.map((layout) => {
      const old = before.layouts
        .find(
          (item) =>
            item.pageId === layout.pageId &&
            item.orientation === layout.orientation &&
            sameGrid(item.gridSize, layout.gridSize),
        )
        ?.placements.find((item) => item.symbolId === symbolId);
      const taken =
        old &&
        layout.placements.some(
          (item) => item.row === old.row && item.column === old.column,
        );
      return old && !taken
        ? { ...layout, placements: [...layout.placements, old] }
        : layout;
    }),
    folders: data.folders.map((folder) => {
      const old = before.folders
        .find((item) => item.pageId === folder.pageId)
        ?.words.find((item) => item.symbolId === symbolId);
      if (!old) return folder;
      return folder.words.some((item) => item.slot === old.slot)
        ? { ...folder, words: addToFolder(folder.words, [symbolId]) }
        : { ...folder, words: [...folder.words, old] };
    }),
  };
}

// Folders ------------------------------------------------------------------

export function profilePages(data: ProfileData, catalogue: Catalogue): Page[] {
  const changes = new Map(data.pages.map((page) => [page.id, page]));
  const builtIn = catalogue.pages.map((page, index): Page => {
    const change = changes.get(page.id);
    const image = change?.image ?? page.image;
    return {
      id: page.id,
      profileId: data.profile.id,
      title: change?.title ?? page.title,
      ...(image === undefined ? {} : { image }),
      order: change?.order ?? index,
      hidden: change?.hidden ?? false,
      builtIn: true,
      inFolderRow: page.inFolderRow,
    };
  });
  const builtInIds = new Set(catalogue.pages.map((page) => page.id));
  const added = data.pages
    .filter((page) => !builtInIds.has(page.id) && page.title !== undefined)
    .map((page, index): Page => ({
      id: page.id,
      profileId: data.profile.id,
      title: page.title ?? '',
      ...(page.image === undefined ? {} : { image: page.image }),
      order: page.order ?? builtIn.length + index,
      hidden: page.hidden,
      builtIn: false,
      inFolderRow: page.inFolderRow ?? true,
    }));
  return [...builtIn, ...added].sort((a, b) => a.order - b.order);
}

export function changePage(
  data: ProfileData,
  pageId: string,
  change: Partial<Omit<PageChange, 'id'>>,
): ProfileData {
  const old = data.pages.find((page) => page.id === pageId);
  return {
    ...data,
    pages: [
      ...data.pages.filter((page) => page.id !== pageId),
      { hidden: false, ...old, ...change, id: pageId },
    ],
  };
}

export function addPage(
  data: ProfileData,
  catalogue: Catalogue,
  id: string,
  page: { title: string; image?: string; inFolderRow?: boolean },
): ProfileData {
  const title = page.title.trim();
  if (!title) throw new Error('A folder needs a name.');
  const last = profilePages(data, catalogue).at(-1)?.order ?? -1;
  return changePage(data, id, {
    title,
    order: last + 1,
    ...(page.image === undefined ? {} : { image: page.image }),
    ...(page.inFolderRow === undefined ? {} : { inFolderRow: page.inFolderRow }),
  });
}

export function reorderPages(
  data: ProfileData,
  pageIds: readonly string[],
): ProfileData {
  return pageIds.reduce(
    (current, pageId, order) => changePage(current, pageId, { order }),
    data,
  );
}

export function deletePage(
  data: ProfileData,
  catalogue: Catalogue,
  pageId: string,
): ProfileData {
  if (catalogue.pages.some((page) => page.id === pageId)) {
    throw new Error('Built-in folders can only be hidden.'); // S3
  }
  return {
    ...data,
    pages: data.pages.filter((page) => page.id !== pageId),
    folders: data.folders.filter((folder) => folder.pageId !== pageId),
  };
}

export function restorePage(
  data: ProfileData,
  before: ProfileData,
  pageId: string,
): ProfileData {
  if (data.pages.some((page) => page.id === pageId)) return data;
  return {
    ...data,
    pages: [...data.pages, ...before.pages.filter((p) => p.id === pageId)],
    folders: [
      ...data.folders,
      ...before.folders.filter((folder) => folder.pageId === pageId),
    ],
  };
}

const startingWords = (catalogue: Catalogue, pageId: string) =>
  catalogue.pages.find((page) => page.id === pageId)?.words ?? [];

/** A folder's words, with the main words this board has no room for (W7). */
export function folderWords(
  data: ProfileData,
  catalogue: Catalogue,
  pageId: string,
): FolderWord[] {
  const saved = data.folders.find((folder) => folder.pageId === pageId);
  const starting = startingWords(catalogue, pageId).filter(
    (symbolId) => !saved?.removed?.includes(symbolId),
  );
  return addToFolder(addToFolder(saved?.words ?? [], starting), [
    ...overflowWords(pageId, boardPlacements(data, catalogue), catalogue),
  ]);
}

/** Give every word of the folder. A missing starting word stays off it. */
export function saveFolder(
  data: ProfileData,
  catalogue: Catalogue,
  pageId: string,
  words: readonly FolderWord[],
): ProfileData {
  if (
    new Set(words.map((word) => word.slot)).size !== words.length ||
    new Set(words.map((word) => word.symbolId)).size !== words.length
  ) {
    throw new Error('Two words cannot share a place in a folder.');
  }
  const present = new Set(words.map((word) => word.symbolId));
  const removed = startingWords(catalogue, pageId).filter((id) => !present.has(id));
  return {
    ...data,
    folders: [
      ...data.folders.filter((folder) => folder.pageId !== pageId),
      { pageId, words: [...words], ...(removed.length > 0 ? { removed } : {}) },
    ],
  };
}

// Quick phrases ------------------------------------------------------------

export type ProfilePhrase = {
  phrase: Phrase;
  change?: PhraseChange;
  order: number;
  hidden: boolean;
  builtIn: boolean;
};

export function quickPhrases(
  data: ProfileData,
  catalogue: Catalogue,
): ProfilePhrase[] {
  const changes = new Map(data.phrases.map((item) => [item.id, item]));
  const builtIn = catalogue.phrases
    .filter((phrase) => phrase.group === 'quick')
    .map((phrase, index): ProfilePhrase => {
      const change = changes.get(phrase.id);
      return {
        phrase,
        ...(change ? { change } : {}),
        order: change?.order ?? index,
        hidden: change?.hidden ?? false,
        builtIn: true,
      };
    });
  const builtInIds = new Set(catalogue.phrases.map((phrase) => phrase.id));
  const added = data.phrases
    .filter((item) => !builtInIds.has(item.id) && item.text !== undefined)
    .map((change, index): ProfilePhrase => ({
      phrase: {
        id: change.id,
        group: 'quick',
        wording: {
          jo: { agreesWith: 'none', base: { text: change.text ?? '' } },
        },
      },
      change,
      order: change.order ?? builtIn.length + index,
      hidden: change.hidden,
      builtIn: false,
    }));
  return [...builtIn, ...added].sort((a, b) => a.order - b.order);
}

export function changePhrase(
  data: ProfileData,
  phraseId: string,
  change: Partial<Omit<PhraseChange, 'id'>>,
): ProfileData {
  const old = data.phrases.find((phrase) => phrase.id === phraseId);
  return {
    ...data,
    phrases: [
      ...data.phrases.filter((phrase) => phrase.id !== phraseId),
      { hidden: false, ...old, ...change, id: phraseId },
    ],
  };
}

export function deletePhrase(
  data: ProfileData,
  catalogue: Catalogue,
  phraseId: string,
): ProfileData {
  if (catalogue.phrases.some((phrase) => phrase.id === phraseId)) {
    throw new Error('Built-in phrases can only be hidden.'); // S3
  }
  return {
    ...data,
    phrases: data.phrases.filter((phrase) => phrase.id !== phraseId),
  };
}

// Whole profiles -----------------------------------------------------------

export function newProfileData(
  profile: Profile,
  settings: ProfileSettings,
  catalogue: Catalogue,
): ProfileData {
  return keepCurrentBoard(
    {
      profile,
      settings,
      layouts: [],
      folders: [],
      pages: [],
      addedWords: [],
      changes: {},
      phrases: [],
    },
    catalogue,
  );
}

export function copyProfile(
  data: ProfileData,
  id: string,
  name: string,
): ProfileData {
  return { ...data, profile: { ...data.profile, id, name } };
}

/** Everything an adult wrote that the board can say. */
export function writtenTexts(data: ProfileData): string[] {
  const texts = [
    ...Object.values(data.changes).map((change) => change.text),
    ...data.addedWords
      .filter((word) => data.changes[word.id]?.text === undefined)
      .map((word) => word.wording.jo?.base.text),
    ...data.pages.map((page) => page.title),
    ...data.phrases.map((phrase) => phrase.text),
  ];
  return [
    ...new Set(
      texts.flatMap((text) => (text?.trim() ? [soundKey(text)] : [])),
    ),
  ];
}

/** Every saved picture and recording this profile uses. */
export function usedMedia(data: ProfileData): string[] {
  return [
    ...Object.values(data.changes).flatMap(({ image, audio }) => [image, audio]),
    ...data.addedWords.map((word) => word.image),
    ...data.pages.map((page) => page.image),
    ...data.phrases.flatMap(({ image, audio }) => [image, audio]),
  ].filter((item): item is string => item?.startsWith('media:') ?? false);
}
