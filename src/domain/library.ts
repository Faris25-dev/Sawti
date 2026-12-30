import type { LibraryTopic } from '../data/library/topic.ts';
import { matchesSearch } from './search.ts';
import type { BoardWord } from './view.ts';

/** The topic that holds the words an adult added. */
export const myWordsTopic = 'my_words';

/** A word also matches by another name, such as "قطة" for "بسة". */
export const matchesWord = (word: BoardWord, query: string): boolean =>
  matchesSearch(word.text, query) ||
  (word.find !== undefined && matchesSearch(word.find, query));

/**
 * What the picker lists. A search looks everywhere, and words that match by
 * their own text come before words that match only by another name.
 */
export function pickWords(
  words: readonly BoardWord[],
  topics: readonly LibraryTopic[],
  topicId: string | null,
  query: string,
): BoardWord[] {
  if (query.trim()) {
    const found = words.filter((word) => matchesWord(word, query));
    const own = found.filter((word) => matchesSearch(word.text, query));
    return [...own, ...found.filter((word) => !own.includes(word))];
  }
  if (topicId === myWordsTopic) return words.filter((word) => !word.builtIn);
  const ids = topics.find((topic) => topic.id === topicId)?.words;
  if (!ids) return [...words];
  const byId = new Map(words.map((word) => [word.symbolId, word]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}
