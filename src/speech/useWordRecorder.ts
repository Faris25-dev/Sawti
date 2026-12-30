import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import { sawti } from '../storage/sawti';

/** Records the family's own voice for a word. For the word editor (S2). */
export function useWordRecorder() {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  return {
    /** Returns false if the adult did not allow the microphone. */
    start: async (): Promise<boolean> => {
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) return false;
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      return true;
    },
    /** Saves the recording. Give the result to sawti.changeWord as audio. */
    stop: async (): Promise<string> => {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      if (!recorder.uri) throw new Error('Nothing was recorded.');
      return sawti.keepFile(recorder.uri);
    },
  };
}
