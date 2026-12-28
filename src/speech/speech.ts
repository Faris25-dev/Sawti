import * as Speech from 'expo-speech';

let currentRequest = 0;

export type SpeechCallbacks = {
  onError: (error: unknown) => void;
  onStart?: () => void;
  onEnd?: () => void;
};

export async function speak(
  text: string,
  callbacks: SpeechCallbacks,
): Promise<void> {
  const request = ++currentRequest;
  try {
    await Speech.stop();
    if (request !== currentRequest || text.trim().length === 0) return;
    Speech.speak(text, {
      language: 'ar-JO',
      rate: 0.86,
      onStart: () => {
        if (request === currentRequest) callbacks.onStart?.();
      },
      onDone: () => {
        if (request === currentRequest) callbacks.onEnd?.();
      },
      onStopped: () => {
        if (request === currentRequest) callbacks.onEnd?.();
      },
      onError: (error) => {
        if (request === currentRequest) callbacks.onError(error);
      },
    });
  } catch (error: unknown) {
    if (request === currentRequest) callbacks.onError(error);
  }
}

export async function stop(): Promise<void> {
  currentRequest += 1;
  try {
    await Speech.stop();
  } catch (error: unknown) {
    throw new Error('Speech could not be stopped.', { cause: error });
  }
}
