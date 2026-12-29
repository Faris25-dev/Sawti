import { useEffect } from 'react';
import { Platform, StatusBar, StyleSheet, View } from 'react-native';
import { BoardScreen } from './src/screens/BoardScreen';
import { preloadWords } from './src/speech/speech';
import { sawti, useSawti } from './src/storage/sawti';
import { colors } from './src/theme/tokens';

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

  const { board } = useSawti();
  useEffect(() => {
    preloadWords([
      ...board.squares.map((square) => square.word),
      ...board.urgentRow,
    ]);
  }, [board]);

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
