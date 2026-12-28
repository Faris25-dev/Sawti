import { useEffect } from 'react';
import { Platform, StatusBar, StyleSheet, View } from 'react-native';
import { LaunchScreen } from './src/screens/LaunchScreen';
import { colors } from './src/theme/tokens';

export default function App() {
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.lang = 'ar';
      document.documentElement.dir = 'rtl';
    }
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <LaunchScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.page,
  },
});
