import type { SpokenWord } from './wording.ts';

/** The voices of rule B17, best first. */
export type Voice = 'family' | 'recorded' | 'generated' | 'online' | 'device';

export type VoiceAttempt =
  | { kind: 'clips'; voice: Voice; mixed: boolean; clips: string[] }
  | { kind: 'online'; text: string }
  | { kind: 'device'; text: string };

export type AvailableVoices = {
  /** Where a built-in recording is, or undefined if there is none. */
  recorded: (recording: string) => string | undefined;
  generated: (recording: string) => string | undefined;
  /** A sound that says exactly this text, for a word an adult wrote (B21). */
  saying?: (text: string) => string | undefined;
  /** Only true when an adult has agreed and a voice service is set up. */
  online: boolean;
  /** False when the adult chose word by word for this profile. */
  wholeSentence: boolean;
};

/**
 * Every way to say these words, in the order to try them. One voice for the
 * whole sentence comes first, then the word recordings in order (B17, B18).
 */
export function planVoices(
  words: readonly SpokenWord[],
  available: AvailableVoices,
): VoiceAttempt[] {
  const text = words
    .map((word) => word.spoken.trim())
    .filter((part) => part.length > 0)
    .join(' ');
  if (text.length === 0) return [];

  const find: Record<
    'family' | 'recorded' | 'generated',
    (word: SpokenWord) => string | undefined
  > = {
    family: (word) => word.familyAudio,
    recorded: (word) => word.recording && available.recorded(word.recording),
    generated: (word) =>
      (word.recording && available.generated(word.recording)) ||
      available.saying?.(word.spoken),
  };
  const voices = ['family', 'recorded', 'generated'] as const;
  const attempts: VoiceAttempt[] = [];
  // Words played one after the other sound chopped, so a voice that reads the
  // whole sentence comes before them. They still play when it cannot (B18).
  // A word that the family recorded keeps the family's voice.
  const wholeSentence =
    available.online &&
    available.wholeSentence &&
    words.length > 1 &&
    !words.some((word) => word.familyAudio);

  if (wholeSentence) attempts.push({ kind: 'online', text });
  for (const voice of voices) {
    const clips = words.map(find[voice]);
    if (clips.every((clip) => clip !== undefined)) {
      attempts.push({ kind: 'clips', voice, mixed: false, clips });
    }
  }
  if (!attempts.some((attempt) => attempt.kind === 'clips')) {
    const best = words.map((word) => {
      const voice = voices.find((name) => find[name](word) !== undefined);
      return voice && { voice, clip: find[voice](word) };
    });
    const clips = best.map((item) => item?.clip);
    if (clips.every((clip) => clip !== undefined)) {
      attempts.push({
        kind: 'clips',
        voice: best[0]?.voice ?? 'recorded',
        mixed: true,
        clips,
      });
    }
  }
  if (available.online && !wholeSentence) attempts.push({ kind: 'online', text });
  attempts.push({ kind: 'device', text });
  return attempts;
}
