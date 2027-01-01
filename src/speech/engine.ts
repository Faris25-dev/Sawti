// Chooses and plays one voice at a time. The sound itself is behind small
// interfaces, so this order is tested without a device (C26).
import { withDiacritics } from '../domain/pronunciation.ts';
import type { Dialect } from '../domain/types.ts';
import { planVoices, type Voice } from '../domain/voice.ts';
import type { SpokenWord } from '../domain/wording.ts';

export type SpeechCallbacks = {
  /** Nothing could play. Show the sentence in large text (H8). */
  onError: (error: unknown) => void;
  onStart?: () => void;
  onEnd?: () => void;
  /** Which voice is speaking, so the adult can be told about it (B17). */
  onVoice?: (voice: Voice) => void;
};

/** Which generated voice speaks. An adult's own recording always comes first. */
export type VoiceName = 'girl' | 'boy';

export type SpeechRequest = {
  words: readonly SpokenWord[];
  dialect: Dialect;
  /** From voiceFor(profile). */
  voice?: VoiceName;
  volume?: number;
  speed?: number;
  /** AppState.onlineVoiceAllowed. Without it, nothing leaves the device. */
  onlineAllowed?: boolean;
  /** From the profile's speakSentence setting. Whole unless it is false. */
  wholeSentence?: boolean;
};

export type PlayOptions = {
  volume: number;
  speed: number;
  signal: AbortSignal;
  onStart: () => void;
};

/**
 * An online Jordanian voice. It must call our own small server, never a voice
 * company directly, and the key must stay on that server (C18).
 * Return a link or a data: URI of the sound.
 */
export interface OnlineVoice {
  getAudio(
    text: string,
    options: { dialect: Dialect; voice: VoiceName; signal: AbortSignal },
  ): Promise<string>;
}

export type SoundOutput = {
  recorded: (recording: string) => string | undefined;
  generated: (recording: string, voice: VoiceName) => string | undefined;
  /** A sound that says exactly this text, for a word an adult wrote (B21). */
  saying?: (text: string, voice: VoiceName) => string | undefined;
  /** Each one finishes when the sound ends, and fails if it cannot play. */
  playClip: (clip: string, options: PlayOptions) => Promise<void>;
  playDevice: (
    text: string,
    options: PlayOptions & { dialect: Dialect },
  ) => Promise<void>;
};

const onlineLimit = 2000; // C19

export class SpeechEngine {
  private readonly output: SoundOutput;
  private online: OnlineVoice | null = null;
  private current: AbortController | null = null;

  constructor(output: SoundOutput) {
    this.output = output;
  }

  setOnlineVoice(voice: OnlineVoice | null): void {
    this.online = voice;
  }

  /** A new request stops the last one, so sounds never queue up (B2). */
  async speak(request: SpeechRequest, callbacks: SpeechCallbacks): Promise<void> {
    this.stop();
    const controller = new AbortController();
    const { signal } = controller;
    this.current = controller;
    const voiceName = request.voice ?? 'boy';

    const attempts = planVoices(request.words, {
      recorded: this.output.recorded,
      generated: (name) => this.output.generated(name, voiceName),
      saying: (text) => this.output.saying?.(text, voiceName),
      online: Boolean(request.onlineAllowed && this.online),
      wholeSentence: request.wholeSentence ?? true,
    });
    let started = false;
    let lastError: unknown = new Error('There is nothing to say.');
    if (attempts.length === 0) return;

    for (const attempt of attempts) {
      const voice: Voice = attempt.kind === 'clips' ? attempt.voice : attempt.kind;
      const options: PlayOptions = {
        volume: request.volume ?? 1,
        speed: request.speed ?? 1,
        signal,
        onStart: () => {
          if (signal.aborted) return;
          if (!started) callbacks.onStart?.();
          started = true;
          callbacks.onVoice?.(voice);
        },
      };
      try {
        if (attempt.kind === 'clips') {
          for (const clip of attempt.clips) {
            await this.output.playClip(clip, options);
            if (signal.aborted) return;
          }
        } else if (attempt.kind === 'online') {
          const clip = await this.fetchOnline(
            withDiacritics(attempt.text, request.dialect),
            request.dialect,
            voiceName,
            signal,
          );
          if (signal.aborted) return;
          await this.output.playClip(clip, options);
        } else {
          await this.output.playDevice(
            withDiacritics(attempt.text, request.dialect, 'device'),
            { ...options, dialect: request.dialect },
          );
        }
        if (!signal.aborted) callbacks.onEnd?.();
        return;
      } catch (error: unknown) {
        if (signal.aborted) return;
        lastError = error; // The next voice in the list takes over.
      }
    }
    callbacks.onError(lastError);
  }

  stop(): void {
    this.current?.abort();
    this.current = null;
  }

  private async fetchOnline(
    text: string,
    dialect: Dialect,
    voice: VoiceName,
    signal: AbortSignal,
  ): Promise<string> {
    const { online } = this;
    if (!online) throw new Error('No online voice is set up.');
    const request = new AbortController();
    const cancel = () => request.abort();
    signal.addEventListener('abort', cancel);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tooSlow = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => {
        reject(new Error('The online voice took too long.'));
        request.abort();
      }, onlineLimit);
    });
    try {
      return await Promise.race([
        online.getAudio(text, { dialect, voice, signal: request.signal }),
        tooSlow,
      ]);
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', cancel);
    }
  }
}
