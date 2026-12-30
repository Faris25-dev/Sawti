/** An adult's agreement to send words to an online voice (P2, H9). */
export type VoiceConsent = {
  agreedAt: string;
  /** When it ends, or null if it lasts until the adult turns it off. */
  until: string | null;
  givenBy: 'user' | 'guardian';
  /** What the adult read and agreed to. */
  purpose: string;
};

export function isConsentValid(consent: VoiceConsent | null, now: Date): boolean {
  if (!consent || Number.isNaN(Date.parse(consent.agreedAt))) return false;
  return consent.until === null || Date.parse(consent.until) > now.getTime();
}
