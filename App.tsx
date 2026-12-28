import { useEffect } from 'react';
import { Platform, StatusBar, StyleSheet, View } from 'react-native';
import { BoardScreen } from './src/screens/BoardScreen';
import { getLocalDatabase } from './src/storage/database';
import { colors } from './src/theme/tokens';

export default function App() {
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.lang = 'ar';
      document.documentElement.dir = 'rtl';
    }
  }, []);

  useEffect(() => {
    void getLocalDatabase().catch((error: unknown) => {
      console.error('Local storage could not be initialized.', error);
    });
  }, []);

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
