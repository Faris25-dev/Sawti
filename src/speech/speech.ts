// Screens call only speak() and stop() (C15).
import type { Profile } from '../domain/types.ts';
import type { SpokenWord } from '../domain/wording.ts';
import {
  SpeechEngine,
  type OnlineVoice,
  type SpeechCallbacks,
  type SpeechRequest,
  type VoiceName,
} from './engine.ts';
import { playClip, playDevice, preloadClips } from './player';
import { generated, recorded } from './recordings.ts';
import { generatedName } from './voiceSet.ts';

export type { OnlineVoice, SpeechCallbacks, SpeechRequest, VoiceName };

/** The voice matches how the user speaks about themselves (B8). */
export const voiceFor = (profile: Pick<Profile, 'speaker'>): VoiceName =>
  profile.speaker === 'feminine' ? 'girl' : 'boy';

const builtInClip = {
  recorded: (name: string) =>
    name in recorded ? `recorded:${name}` : undefined,
  generated: (name: string, voice: VoiceName) => {
    const found = generatedName(generated, name, voice);
    return found && `generated:${found}`;
  },
};

const engine = new SpeechEngine({ ...builtInClip, playClip, playDevice });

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

/** Call when the board changes, so its sounds start at once (C17). */
export function preloadWords(
  words: readonly SpokenWord[],
  voice: VoiceName,
): void {
  preloadClips(
    words.flatMap((word) => {
      const clip =
        word.familyAudio ??
        (word.recording &&
          (builtInClip.recorded(word.recording) ??
            builtInClip.generated(word.recording, voice)));
      return clip ? [clip] : [];
    }),
  );
}
