import type { SpokenWord } from '../domain/wording';
import type { TileStyle } from '../domain/tileStyle';
import type { WordType } from '../domain/types';

/** What a square draws. A board word and a quick phrase both fit it. */
export type TileWord = SpokenWord & {
  type: WordType;
  image?: string;
  /** How an adult made its square look (D15). */
  style?: TileStyle;
  hidden: boolean;
  /** A hidden word that an adult is showing for a moment (S7). */
  revealed?: boolean;
  /** The page it opens after speaking (B6), when that page has words. */
  opensPage: string | null;
  /** A quick phrase speaks, but does not join the sentence (B16). */
  joinsSentence: boolean;
};

export type TileSquare = { row: number; column: number; word: TileWord };
