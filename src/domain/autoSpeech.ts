/** The seconds an adult can choose (B19). 0 is off. */
export const speakAfterChoices = [0, 2, 3, 5, 10] as const;

/** A short quiet moment, so the sentence never runs into the last word. */
const afterSound = 500;

type Moment = {
  /** A word was added since the sentence was last said. */
  waiting: boolean;
  /** One word was already said when it was tapped. */
  words: number;
  speaking: boolean;
  speakAfter: number; // seconds
  /** Milliseconds since the last touch. */
  sinceTouch: number;
};

/** How long until the app says the whole sentence, or null for not now (B19). */
export function autoSpeechDelay(moment: Moment): number | null {
  const { waiting, words, speaking, speakAfter, sinceTouch } = moment;
  if (!waiting || words < 2 || speaking || speakAfter <= 0) return null;
  return Math.max(afterSound, speakAfter * 1000 - sinceTouch);
}
