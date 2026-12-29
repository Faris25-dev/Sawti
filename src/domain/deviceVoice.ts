import type { Dialect } from './types.ts';

export type DeviceVoice = { id: string; language: string; local?: boolean };

const country: Record<Dialect, string> = { jo: 'JO', sa: 'SA', eg: 'EG' };

/** "ar_JO", "ar-JO" and Samsung's "ara-JOR" all mean Arabic. */
const isArabic = (language: string) => /^ara?([-_]|$)/i.test(language);

/** Some device voices send the text to a server. Those need consent (H9). */
const staysOnDevice = (voice: DeviceVoice) =>
  voice.local !== false && !/network/i.test(voice.id);

/** The closest Arabic voice that works offline, or null if there is none. */
export function chooseDeviceVoice(
  voices: readonly DeviceVoice[],
  dialect: Dialect,
): DeviceVoice | null {
  const arabic = voices.filter(
    (voice) => isArabic(voice.language) && staysOnDevice(voice),
  );
  return (
    arabic.find((voice) =>
      voice.language.toUpperCase().includes(country[dialect], 2),
    ) ??
    arabic[0] ??
    null
  );
}
