// Makes a sound for every word an adult wrote, and saves it on the device, so
// the word also speaks without internet (B21). It asks only after consent (P2).
import { withDiacritics } from '../domain/pronunciation.ts';
import type { OnlineVoice, VoiceName } from './engine.ts';

export type SoundNeed = {
  /** Words that have no sound in this voice yet. */
  texts: readonly string[];
  voice: VoiceName;
  allowed: boolean;
};

type Options = {
  online: OnlineVoice;
  save: (voice: VoiceName, text: string, sound: string) => Promise<void>;
  /** Wait for the adult to finish typing. */
  typingDelay?: number;
  retryDelay?: number;
  makingLimit?: number;
};

const longestRetry = 10 * 60 * 1000;

export class SoundMaker {
  private readonly options: Options;
  private need: SoundNeed = { texts: [], voice: 'boy', allowed: false };
  private failed: ReadonlySet<string> = new Set();
  private readonly listeners = new Set<() => void>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private working = false;
  private retries = 0;

  constructor(options: Options) {
    this.options = options;
  }

  /** Call after every change. Nothing happens if the need is the same. */
  want(need: SoundNeed): void {
    const same = JSON.stringify(need) === JSON.stringify(this.need);
    this.need = need;
    if (same) return;
    this.retries = 0;
    this.schedule(this.options.typingDelay ?? 1500);
  }

  /** The adult asked again, or the internet is back. */
  retry = (): void => {
    this.retries = 0;
    this.setFailed(new Set());
    this.schedule(0);
  };

  /** Words that could not get a sound. It tries them again by itself. */
  getFailed = (): ReadonlySet<string> => this.failed;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private schedule(delay: number): void {
    clearTimeout(this.timer);
    if (!this.need.allowed || this.need.texts.length === 0) return;
    this.timer = setTimeout(() => void this.work(), delay);
  }

  private async work(): Promise<void> {
    if (this.working) {
      this.schedule(500);
      return;
    }
    this.working = true;
    const { texts, voice } = this.need;
    const failed = new Set<string>();
    for (const text of texts) {
      // A word that was changed or refused meanwhile is not sent.
      const { need } = this;
      if (!need.allowed || need.voice !== voice || !need.texts.includes(text)) continue;
      try {
        await this.options.save(voice, text, await this.ask(voice, text));
      } catch {
        failed.add(text); // Shown to the adult, and tried again below.
      }
    }
    this.working = false;
    this.setFailed(failed);
    if (failed.size > 0) {
      const delay = (this.options.retryDelay ?? 30_000) * 2 ** this.retries;
      this.retries += 1;
      this.schedule(Math.min(delay, longestRetry));
    }
  }

  private async ask(voice: VoiceName, text: string): Promise<string> {
    const controller = new AbortController();
    const timer = setTimeout(
      () => controller.abort(),
      this.options.makingLimit ?? 20_000,
    );
    try {
      return await this.options.online.getAudio(withDiacritics(text, 'jo'), {
        dialect: 'jo',
        voice,
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private setFailed(failed: ReadonlySet<string>): void {
    if (failed.size === 0 && this.failed.size === 0) return;
    this.failed = failed;
    for (const listener of this.listeners) listener();
  }
}
