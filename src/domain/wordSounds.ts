// Finds a built-in sound for a word by what it says, so a word an adult wrote
// speaks at once when the app already has that word (B21).
import type { Catalogue } from './types.ts';

/** One spelling for a word: no extra spaces, and "أهلاً" is "أهلا". */
export const soundKey = (text: string): string =>
  text.normalize('NFC').replace(/[\u064B\u0640]/g, '').trim().replace(/\s+/g, ' ');

// People type "انا" for "أنا". "آ" stays, because "آكل" and "أكل" are two words.
const withoutHamza = (text: string) => soundKey(text).replace(/[أإ]/g, 'ا');

type Entry = { key: string; recording: string; spoken: string };

function indexBy(
  entries: readonly Entry[],
  key: (entry: Entry) => string,
): Map<string, string> {
  const index = new Map<string, Entry>();
  const unclear = new Set<string>();
  for (const entry of entries) {
    const name = key(entry);
    const known = index.get(name);
    // Two words that look the same but sound different are never guessed.
    if (known && known.spoken !== entry.spoken) unclear.add(name);
    if (!known) index.set(name, entry);
  }
  return new Map(
    [...index].flatMap(([name, { recording }]) =>
      unclear.has(name) ? [] : [[name, recording]],
    ),
  );
}

/** Gives the recording name, such as "jo/eat.base", of a text the app knows. */
export function createSoundFinder(
  catalogue: Catalogue,
  exists: (recording: string) => boolean,
): (text: string) => string | undefined {
  const entries: Entry[] = [];
  const add = (recording: string, text: string, spoken = text) => {
    if (exists(recording)) entries.push({ key: soundKey(text), recording, spoken });
  };
  for (const { id, wording } of [...catalogue.symbols.values(), ...catalogue.phrases]) {
    for (const name of ['base', 'feminine', 'plural'] as const) {
      const form = wording.jo?.[name];
      if (form) add(form.audio ?? `jo/${id}.${name}`, form.text, form.spoken);
    }
  }
  const exact = indexBy(entries, ({ key }) => key);
  const loose = indexBy(entries, ({ key }) => withoutHamza(key));
  // A folder's name is used only when no word is written the same way.
  for (const { id, title } of catalogue.pages) {
    const recording = `jo/folder_${id}.base`;
    const key = soundKey(title);
    if (!loose.has(withoutHamza(key)) && exists(recording)) exact.set(key, recording);
  }
  return (text) => exact.get(soundKey(text)) ?? loose.get(withoutHamza(text));
}
