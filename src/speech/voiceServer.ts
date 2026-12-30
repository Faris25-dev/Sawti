import { Platform } from 'react-native';

/**
 * The server's address, or undefined when there is none. The web page uses the
 * server it came from. The Android and iPad apps need the full address when
 * they are built. It is not a secret.
 */
export const voiceServer: string | undefined =
  process.env.EXPO_PUBLIC_VOICE_SERVER ||
  (Platform.OS === 'web' && typeof location !== 'undefined'
    ? location.origin
    : undefined);

/** False without internet, without a server, or when the server has no key. */
export async function isOnlineVoiceReady(): Promise<boolean> {
  if (!voiceServer) return false;
  try {
    const response = await fetch(`${voiceServer}/api/voice`);
    const answer = (await response.json()) as { ready?: unknown };
    return response.ok && answer.ready === true;
  } catch {
    return false;
  }
}
