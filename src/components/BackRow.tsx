import { StyleSheet, Text, View } from 'react-native';
import { boardCopy } from '../strings/ar';
import { colors, dimensions, type Layout } from '../theme/tokens';
import { ControlButton } from './ControlButton';

type Props = {
  title: string;
  layout: Layout;
  onBack: () => void;
  /** Only for a folder with more than one screen (W12). */
  turn?: { screen: number; screens: number; onScreen: (screen: number) => void };
};

/** Takes the folder row's place on every page, so it never moves (D2). */
export function BackRow({ title, layout, onBack, turn }: Props) {
  // The icon always sits beside the word here.
  const beside: Layout = { ...layout, wide: false };
  return (
    <View style={[styles.row, { minHeight: layout.folderHeight }]}>
      <ControlButton
        label={boardCopy.mainBoard}
        icon="home"
        strong
        layout={beside}
        width={layout.backWidth}
        textSize={layout.backText}
        onPress={onBack}
      />
      <Text
        accessibilityRole="header"
        maxFontSizeMultiplier={dimensions.maxTextScale}
        style={[styles.title, { fontSize: layout.backText }]}
      >
        {title}
      </Text>
      {/* Both stay in place on every screen. One is off at each end. */}
      {turn ? (
        <>
          <ControlButton
            label={boardCopy.previous}
            icon="previous"
            layout={beside}
            width={layout.turnWidth}
            disabled={turn.screen === 0}
            onPress={() => turn.onScreen(turn.screen - 1)}
          />
          <ControlButton
            label={boardCopy.next}
            icon="next"
            layout={beside}
            width={layout.turnWidth}
            disabled={turn.screen >= turn.screens - 1}
            onPress={() => turn.onScreen(turn.screen + 1)}
          />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: dimensions.gap },
  title: { flex: 1, paddingHorizontal: dimensions.gap, color: colors.heading, fontWeight: '700' },
});
