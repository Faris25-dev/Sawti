import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { boardCopy } from '../strings/ar';
import { colors, dimensions, type Layout } from '../theme/tokens';
import { ControlButton } from './ControlButton';

type Props = { text: string; layout: Layout; onClose: () => void };

/** Shows the message to the other person when no sound can play (H8). */
export function LargeSentence({ text, layout, onClose }: Props) {
  return (
    <View style={styles.cover} accessibilityViewIsModal>
      <ScrollView contentContainerStyle={styles.content}>
        <Text
          accessibilityLiveRegion="assertive"
          style={[
            styles.text,
            {
              fontSize: layout.largeText,
              lineHeight: layout.largeText * dimensions.textLineHeight,
            },
          ]}
        >
          {text}
        </Text>
      </ScrollView>
      <View style={styles.close}>
        <ControlButton
          label={boardCopy.mainBoard}
          icon="home"
          strong
          layout={{ ...layout, wide: false }}
          width={layout.backWidth}
          textSize={layout.backText}
          onPress={onClose}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    padding: dimensions.largeTextPadding,
    backgroundColor: colors.surface,
  },
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  text: { color: colors.heading, fontWeight: '700', textAlign: 'center' },
  close: { alignItems: 'center', paddingTop: dimensions.gap },
});
