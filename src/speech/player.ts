import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
} from 'expo-audio';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import { chooseDeviceVoice, type DeviceVoice } from '../domain/deviceVoice.ts';
import type { Dialect } from '../domain/types.ts';
import { fileUri } from '../storage/files';
import type { PlayOptions } from './engine.ts';
import { generated, recorded } from './recordings.ts';

const loadLimit = 1500;
const deviceStartLimit = 4000;
const deviceRate = 0.86; // Slower than normal, so words are clear.

// Players kept ready for the board in use (C17).
const ready = new Map<string, AudioPlayer>();
let audioMode: Promise<void> | undefined;

/** "recorded:jo/no.base", a saved "media:" file, or a link. */
function sourceOf(clip: string): number | string {
  const builtIn = clip.startsWith('recorded:')
    ? recorded[clip.slice('recorded:'.length)]
    : clip.startsWith('generated:')
      ? generated[clip.slice('generated:'.length)]
      : undefined;
  if (builtIn !== undefined) return builtIn;
  if (/^(https?|data|blob):/.test(clip)) return clip;
  const saved = fileUri(clip);
  if (!saved) throw new Error('The recording is missing.');
  return saved;
}

function prepareAudio(): Promise<void> {
  // An AAC app must be heard even when an iPad is on silent.
  audioMode ??= setAudioModeAsync({
    playsInSilentMode: true,
    interruptionMode: 'duckOthers',
  });
  return audioMode;
}

/** Loads these clips now and lets go of the ones no longer needed. */
export function preloadClips(clips: readonly string[]): void {
  const wanted = new Set(clips);
  for (const [clip, player] of ready) {
    if (!wanted.has(clip)) {
      player.remove();
      ready.delete(clip);
    }
  }
  for (const clip of wanted) {
    if (ready.has(clip)) continue;
    try {
      ready.set(clip, createAudioPlayer(sourceOf(clip), { updateInterval: 50 }));
    } catch {
      continue; // Speaking tries again and then uses the next voice.
    }
  }
}

export async function playClip(clip: string, options: PlayOptions): Promise<void> {
  await prepareAudio();
  if (options.signal.aborted) return;
  const kept = ready.get(clip);
  const player = kept ?? createAudioPlayer(sourceOf(clip), { updateInterval: 50 });

  await new Promise<void>((resolve, reject) => {
    let started = false;
    const finish = (error?: Error) => {
      clearTimeout(timer);
      subscription.remove();
      options.signal.removeEventListener('abort', cancel);
      player.pause();
      if (!kept) player.remove();
      if (error) reject(error);
      else resolve();
    };
    const cancel = () => finish();
    const timer = setTimeout(
      () => finish(new Error('The recording did not start.')),
      loadLimit,
    );
    const subscription = player.addListener('playbackStatusUpdate', (status) => {
      if (status.error) {
        finish(new Error('The recording could not play.'));
        return;
      }
      if (!started && status.playing && status.isLoaded) {
        started = true;
        clearTimeout(timer);
        options.onStart();
      }
      if (status.didJustFinish) finish();
    });
    options.signal.addEventListener('abort', cancel);
    player.volume = options.volume;
    player.setPlaybackRate(options.speed);
    void player.seekTo(0).then(
      () => {
        if (!options.signal.aborted) player.play();
      },
      () => finish(new Error('The recording could not start.')),
    );
  });
}

let voices: Promise<DeviceVoice[]> | undefined;

function deviceVoices(): Promise<DeviceVoice[]> {
  voices ??= Promise.race([
    Speech.getAvailableVoicesAsync().then((list) =>
      list.map((voice) => ({
        id: voice.identifier,
        language: voice.language,
        ...('localService' in voice
          ? { local: voice.localService === true }
          : {}),
      })),
    ),
    // Some browsers never answer when they have no voices.
    new Promise<DeviceVoice[]>((resolve) => setTimeout(resolve, 1500, [])),
  ]).then(
    (list) => {
      if (list.length === 0) voices = undefined; // Ask again next time.
      return list;
    },
    (error: unknown) => {
      voices = undefined;
      throw error;
    },
  );
  return voices;
}

export async function playDevice(
  text: string,
  options: PlayOptions & { dialect: Dialect },
): Promise<void> {
  const voice = chooseDeviceVoice(await deviceVoices(), options.dialect);
  // Without this check, Android would read Arabic with an English voice.
  if (!voice) throw new Error('This device has no offline Arabic voice.');
  if (options.signal.aborted) return;

  await new Promise<void>((resolve, reject) => {
    const finish = (error?: Error) => {
      clearTimeout(timer);
      options.signal.removeEventListener('abort', cancel);
      if (error) reject(error);
      else resolve();
    };
    const cancel = () => {
      void Speech.stop().catch(() => undefined); // Nothing was speaking.
      finish();
    };
    const timer = setTimeout(
      () => finish(new Error('The device voice did not start.')),
      deviceStartLimit,
    );
    options.signal.addEventListener('abort', cancel);
    Speech.speak(text, {
      voice: voice.id,
      // Android accepts only "ar" here. With "ar-JO" it uses the wrong language.
      language: Platform.OS === 'android' ? 'ar' : voice.language,
      rate: deviceRate * options.speed,
      volume: options.volume,
      onStart: () => {
        clearTimeout(timer);
        options.onStart();
      },
      onDone: () => finish(),
      onStopped: () => finish(),
      onError: () => finish(new Error('The device voice could not speak.')),
    });
  });
}
