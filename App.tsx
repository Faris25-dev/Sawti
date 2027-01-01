import { useEffect } from 'react';
import { Platform, StatusBar, StyleSheet, View } from 'react-native';
import { BoardScreen } from './src/screens/BoardScreen';
import { folderName, moreFolder } from './src/screens/folderNames';
import { createOnlineVoice } from './src/speech/onlineVoice';
import { makeMissingSounds, soundMaker } from './src/speech/wordSoundMaker';
import { preloadWords, setOnlineVoice, voiceFor } from './src/speech/speech';
import { voiceServer } from './src/speech/voiceServer';
import { sawti, useSawti } from './src/storage/sawti';
import { colors } from './src/theme/tokens';

// It speaks only after an adult agrees in the settings (P2).
if (voiceServer) setOnlineVoice(createOnlineVoice(voiceServer));

export default function App() {
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.lang = 'ar';
      document.documentElement.dir = 'rtl';
    }
  }, []);

  useEffect(() => {
    void sawti.start();
  }, []);

  // Every word an adult writes gets a sound of its own (B21).
  useEffect(() => {
    const stop = sawti.subscribe(makeMissingSounds);
    if (Platform.OS !== 'web' || typeof window === 'undefined' || !soundMaker) {
      return stop;
    }
    const { retry } = soundMaker;
    window.addEventListener('online', retry);
    return () => {
      stop();
      window.removeEventListener('online', retry);
    };
  }, []);

  const { board, profile, madeSounds } = useSawti();
  const voice = voiceFor(profile);
  useEffect(() => {
    preloadWords(
      [
        ...board.squares.map((square) => square.word),
        ...board.urgentRow,
        ...[...board.folders.shown, moreFolder, ...board.folders.more].map(folderName),
      ],
      voice,
    );
  }, [board, voice, madeSounds]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <BoardScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.page,
  },
});
