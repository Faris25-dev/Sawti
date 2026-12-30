import { useEffect } from 'react';
import { Platform, StatusBar, StyleSheet, View } from 'react-native';
import { BoardScreen } from './src/screens/BoardScreen';
import { folderName, moreFolder } from './src/screens/folderNames';
import { createOnlineVoice } from './src/speech/onlineVoice';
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

  const { board, profile } = useSawti();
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
  }, [board, voice]);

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
