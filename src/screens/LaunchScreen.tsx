import { Platform, StyleSheet, Text, View } from 'react-native';
import { launchCopy } from '../strings/ar';
import { colors, dimensions } from '../theme/tokens';

export function LaunchScreen({
  storageStatus,
}: {
  storageStatus: 'loading' | 'ready' | 'failed';
}) {
  const storageMessage =
    storageStatus === 'ready'
      ? launchCopy.storageReady
      : storageStatus === 'failed'
        ? launchCopy.storageFailed
        : launchCopy.storageLoading;

  return (
    <View style={styles.page}>
      <View style={styles.content}>
        <View accessible={false} style={styles.accent} />
        <Text style={styles.title}>{launchCopy.title}</Text>
        <Text style={styles.tagline}>{launchCopy.tagline}</Text>
        <Text style={styles.status}>{storageMessage}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: dimensions.pageInset,
    paddingTop:
      Platform.OS === 'web' ? dimensions.webTopInset : dimensions.nativeTopInset,
    paddingBottom:
      Platform.OS === 'web'
        ? dimensions.webBottomInset
        : dimensions.nativeBottomInset,
    backgroundColor: colors.page,
  },
  content: {
    width: '100%',
    maxWidth: dimensions.contentMaxWidth,
    alignItems: 'center',
  },
  accent: {
    width: dimensions.accentWidth,
    height: dimensions.accentHeight,
    borderRadius: dimensions.accentRadius,
    marginBottom: dimensions.accentSpacing,
    backgroundColor: colors.accent,
  },
  title: {
    color: colors.heading,
    fontSize: dimensions.titleSize,
    fontWeight: '700',
    marginBottom: dimensions.titleSpacing,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  tagline: {
    color: colors.heading,
    fontSize: dimensions.taglineSize,
    lineHeight: dimensions.taglineLineHeight,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  status: {
    color: colors.body,
    fontSize: dimensions.statusSize,
    lineHeight: dimensions.statusLineHeight,
    marginTop: dimensions.statusSpacing,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
});
