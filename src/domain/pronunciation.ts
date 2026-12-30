import { pronunciationJo } from '../data/pronunciation.ts';
import type { Dialect } from './types.ts';

const allMarks = /[\u064B-\u0652\u0670\u0640]/g;
// Short vowels and sukun. A shadda alone, as in "حمّام", still needs the rest.
const vowels = /[\u064B-\u0650\u0652]/;
const arabicWord = /[\u0621-\u0652\u0670]+/g;

const bare = (word: string) => word.replace(allMarks, '');
/** The same word when it is typed without hamza, or with ي and ه at the end. */
const loose = (word: string) =>
  bare(word).replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');

function indexBy(key: (word: string) => string): Map<string, string> {
  const index = new Map<string, string>();
  const unclear = new Set<string>();
  for (const [word, spoken] of Object.entries(pronunciationJo)) {
    const name = key(word);
    // Two words that look the same, such as استنى and استني, are not guessed.
    if (index.has(name)) unclear.add(name);
    index.set(name, spoken);
  }
  for (const name of unclear) index.delete(name);
  return index;
}

const written = new Map(Object.entries(pronunciationJo));
const bareWords = indexBy(bare);
const looseWords = indexBy(loose);

function find(word: string): string | undefined {
  return (
    written.get(word) ??
    // The writer chose the vowels, so keep them.
    (vowels.test(word)
      ? word
      : (written.get(bare(word)) ??
        bareWords.get(bare(word)) ??
        looseWords.get(loose(word))))
  );
}

/**
 * The text to send to a voice. It adds diacritics to the words it knows and
 * never adds, removes or reorders a word (H5). The screen keeps the original.
 */
export function withDiacritics(text: string, dialect: Dialect): string {
  if (dialect !== 'jo') return text;
  return text.replace(arabicWord, (word) => {
    const known = find(word);
    if (known !== undefined) return known;
    // "وبدي" is "و" joined to a known word.
    const joined = word.startsWith('و') ? find(word.slice(1)) : undefined;
    return joined === undefined ? word : `وْ${joined}`;
  });
}
