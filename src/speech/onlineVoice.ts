import type { OnlineVoice } from './engine.ts';

/**
 * Asks our own small server (server/voiceApi.mjs) for Sara's or Majdi's
 * voice. The answer is a link that starts to play while the rest is still made.
 */
export function createOnlineVoice(server: string): OnlineVoice {
  const address = server.replace(/\/+$/, '');
  return {
    getAudio: async (text, { dialect, voice, signal }) => {
      if (dialect !== 'jo') throw new Error('The online voice is only Jordanian.');
      const response = await fetch(`${address}/api/sounds`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text, voice }),
        signal,
      });
      if (!response.ok) throw new Error(`The voice server answered ${response.status}.`);
      const { sound } = (await response.json()) as { sound?: unknown };
      if (typeof sound !== 'string' || !sound.startsWith('/api/sounds/')) {
        throw new Error('The voice server sent no sound.');
      }
      return address + sound;
    },
  };
}
