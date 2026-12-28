import { useEffect, useState } from 'react';
import { Platform, StatusBar, StyleSheet, View } from 'react-native';
import { LaunchScreen } from './src/screens/LaunchScreen';
import { getLocalDatabase } from './src/storage/database';
import { colors } from './src/theme/tokens';

export default function App() {
  const [storageStatus, setStorageStatus] = useState<
    'loading' | 'ready' | 'failed'
  >('loading');

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.lang = 'ar';
      document.documentElement.dir = 'rtl';
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    void getLocalDatabase().then(
      () => {
        if (isMounted) setStorageStatus('ready');
      },
      () => {
        if (isMounted) setStorageStatus('failed');
      },
    );
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <LaunchScreen storageStatus={storageStatus} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.page,
  },
});
