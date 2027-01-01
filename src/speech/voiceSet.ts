import type { VoiceName } from './engine.ts';

/**
 * Which built-in voices the app uses.
 * - elevenlabs: Sara (girl) and Majdi (boy), the chosen voices.
 * - telnyx: Lana (girl) and Shaker (boy), on trial.
 * To go back, change this one word. Both sets of sounds stay in the app.
 */
export type VoiceSet = 'elevenlabs' | 'telnyx';
export const voiceSet: VoiceSet = 'telnyx';

/** The sound's name in the list, or Sara's or Majdi's when the trial has none. */
export function generatedName(
  sounds: Readonly<Record<string, unknown>>,
  name: string,
  voice: VoiceName,
  set: VoiceSet = voiceSet,
): string | undefined {
  const usual = `${voice}/${name}`;
  const names = set === 'telnyx' ? [`telnyx/${usual}`, usual] : [usual];
  return names.find((item) => item in sounds);
}
