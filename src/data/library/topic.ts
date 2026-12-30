import type { SymbolItem, WordType } from '../../domain/types.ts';

type Options = {
  /** Its type, when it is not the topic's usual one. */
  type?: WordType;
  /** The text on the square, when it needs a mark such as a shadda. */
  text?: string;
  /** Said by a woman or girl (B8). */
  speakerWoman?: string;
  /** Said to a woman or to a group (B9). */
  woman?: string;
  group?: string;
  /** Other names for it, such as the formal Arabic one. Only for search. */
  find?: string;
};

/** A new word: its ID, then its spelling with diacritics for the voice. */
type NewWord = readonly [id: string, spelling: string, options?: Options];

export type LibraryTopic = {
  id: string;
  title: string;
  /** Word IDs, in the order the adult sees them. */
  words: readonly string[];
};

const marks = /[\u064B-\u0652\u0670]/g;
const form = (spelling: string, text = spelling.replace(marks, '')) => ({
  text,
  ...(text === spelling ? {} : { spoken: spelling }),
});

/**
 * One topic of the library. An ID alone is a word that is already in the app.
 * The square shows the word without diacritics, and the voice gets them.
 */
export function topic(
  id: string,
  title: string,
  usualType: WordType,
  words: readonly (string | NewWord)[],
): { topic: LibraryTopic; symbols: SymbolItem[] } {
  return {
    topic: { id, title, words: words.map((word) => (typeof word === 'string' ? word : word[0])) },
    symbols: words.flatMap((item): SymbolItem[] => {
      if (typeof item === 'string') return [];
      const [wordId, spelling, options = {}] = item;
      const { type = usualType, text, speakerWoman, woman, group, find } = options;
      const feminine = speakerWoman ?? woman;
      return [
        {
          id: wordId,
          type,
          image: wordId,
          wording: {
            jo: {
              agreesWith: speakerWoman ? 'speaker' : woman || group ? 'listener' : 'none',
              base: form(spelling, text),
              ...(feminine ? { feminine: form(feminine) } : {}),
              ...(group ? { plural: form(group) } : {}),
            },
          },
          builtIn: true,
          ...(find ? { find } : {}),
        },
      ];
    }),
  };
}
