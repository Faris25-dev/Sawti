// Screens call only speak() and stop() (C15).
import { builtInCatalogue } from '../domain/catalogue.ts';
import type { Profile } from '../domain/types.ts';
import type { SpokenWord } from '../domain/wording.ts';
import { createSoundFinder } from '../domain/wordSounds.ts';
import { sawti } from '../storage/sawti';
import {
  SpeechEngine,
  type OnlineVoice,
  type SpeechCallbacks,
  type SpeechRequest,
  type VoiceName,
} from './engine.ts';
import { playClip, playDevice, preloadClips } from './player';
import { generated, recorded } from './recordings.ts';

export type { OnlineVoice, SpeechCallbacks, SpeechRequest, VoiceName };

/** The voice matches how the user speaks about themselves (B8). */
export const voiceFor = (profile: Pick<Profile, 'speaker'>): VoiceName =>
  profile.speaker === 'feminine' ? 'girl' : 'boy';

let findSound: ((text: string) => string | undefined) | undefined;

/** A sound that is already on the device and says exactly this text. */
function saying(text: string, voice: VoiceName): string | undefined {
  const made = sawti.madeSound(voice, text);
  if (made) return made;
  findSound ??= createSoundFinder(builtInCatalogue, (name) => `boy/${name}` in generated);
  const name = findSound(text);
  return name && builtInClip.generated(name, voice);
}

const builtInClip = {
  recorded: (name: string) =>
    name in recorded ? `recorded:${name}` : undefined,
  generated: (name: string, voice: VoiceName) =>
    `${voice}/${name}` in generated ? `generated:${voice}/${name}` : undefined,
};

const engine = new SpeechEngine({ ...builtInClip, saying, playClip, playDevice });

/**
 * Says the words exactly as they are. Give a request with the board's words so
 * recordings can play. Plain text, such as typing, uses the device's voice.
 */
export function speak(
  input: string | SpeechRequest,
  callbacks: SpeechCallbacks,
): Promise<void> {
  return engine.speak(
    typeof input === 'string'
      ? {
          words: [{ symbolId: 'typed', text: input, spoken: input }],
          dialect: 'jo',
        }
      : input,
    callbacks,
  );
}

export async function stop(): Promise<void> {
  engine.stop();
}

/** Connects the online Jordanian voice. It speaks only after consent (P2). */
export function setOnlineVoice(voice: OnlineVoice | null): void {
  engine.setOnlineVoice(voice);
}

/** The sound this word plays from the device, without internet. */
export function soundOf(word: SpokenWord, voice: VoiceName): string | undefined {
  return (
    word.familyAudio ??
    (word.recording &&
      (builtInClip.recorded(word.recording) ??
        builtInClip.generated(word.recording, voice))) ??
    saying(word.spoken, voice)
  );
}

/** Call when the board changes, so its sounds start at once (C17). */
export function preloadWords(
  words: readonly SpokenWord[],
  voice: VoiceName,
): void {
  preloadClips(
    words.flatMap((word) => {
      const clip = soundOf(word, voice);
      return clip ? [clip] : [];
    }),
  );
}
