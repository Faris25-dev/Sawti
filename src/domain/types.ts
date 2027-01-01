// The data model from section 7.3 of the design and code rules.
import type { SharedStyle, TileStyle } from './tileStyle.ts';
import type {
  Dialect,
  Form,
  Listener,
  Orientation,
  Profile,
  Speaker,
  Wording,
  WordType,
} from './preferences.ts';

export type {
  Dialect,
  Form,
  Listener,
  Orientation,
  Profile,
  Speaker,
  Wording,
  WordType,
};

export type GridSize = {
  columns: number;
  rows: number;
};

export type SymbolItem = {
  id: string;
  type: WordType;
  image: string;
  wording: Partial<Record<Dialect, Wording>>;
  builtIn: boolean;
  /** Other names an adult may search for, such as the formal Arabic one. */
  find?: string;
  urgent?: boolean;
  /** The page this word opens unless an adult changes it (B6). */
  opensPage?: string;
};

export type Phrase = {
  id: string;
  group: 'quick' | 'pain';
  image?: string;
  wording: Partial<Record<Dialect, Wording>>;
};

/** A built-in folder and its starting words, in order (section 4.4). */
export type BuiltInPage = {
  id: string;
  title: string;
  image?: string;
  /** Shown in the folder row. Food, for example, only opens from a word. */
  inFolderRow: boolean;
  words: readonly string[];
};

export type Page = {
  id: string;
  profileId: string;
  title: string;
  image?: string;
  order: number;
  hidden: boolean;
  builtIn: boolean;
  inFolderRow: boolean;
};

export type Placement = {
  symbolId: string;
  row: number; // 1 = top
  column: number; // 1 = right-most
  hidden: boolean;
  /** Absent: the word's own page. null: an adult turned page opening off. */
  opensPage?: string | null;
};

export type Layout = {
  profileId: string;
  pageId: string;
  gridSize: GridSize;
  orientation: Orientation;
  placements: Placement[];
};

/** A word's fixed place in a folder. Gaps are allowed, so nothing shifts (H4). */
export type FolderWord = {
  symbolId: string;
  slot: number; // 0 = first
  hidden: boolean;
};

export type UserChange = {
  text?: string;
  image?: string;
  audio?: string;
  /** How its square looks (D15). */
  style?: TileStyle;
};

export type ProfileSettings = {
  gridSize: GridSize;
  orientation: Orientation;
  urgentRow: boolean;
  folderOverflow: 'basic' | 'next' | 'scroll';
  afterWord: 'stay' | 'return';
  speakOn: 'everyTap' | 'speakButton';
  /** How انطق says two words or more (B18). */
  speakSentence: 'whole' | 'words';
  touch: 'press' | 'hold' | 'release';
  ignoreDoubleTaps: boolean;
  labels: 'both' | 'picture' | 'word';
  fullColour: boolean;
  /** The look of every square, unless a word has its own (D15). */
  tileStyle: SharedStyle;
  look: 'child' | 'adult';
  volume: number;
  speed: number;
};

/** Everything that ships with the app. It is never copied per profile (C2). */
export type Catalogue = {
  symbols: ReadonlyMap<string, SymbolItem>;
  /** The main board's words, in the order of table 4.2. */
  mainWords: readonly string[];
  pages: readonly BuiltInPage[];
  phrases: readonly Phrase[];
};
