import { Pressable, StyleSheet, Text } from 'react-native';
import type { MainBoardSymbol } from '../data/mainBoard';
import { BoardSymbolMark } from './BoardSymbolMark';
import { colors, dimensions } from '../theme/tokens';

type SymbolTileProps = {
  symbol: MainBoardSymbol;
  label: string;
  color: string;
  tileSize: number;
  speaking: boolean;
  onPress: () => void;
};

export function SymbolTile({
  symbol,
  label,
  color,
  tileSize,
  speaking,
  onPress,
}: SymbolTileProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.tile,
        { width: tileSize, height: tileSize },
        { borderColor: color },
        symbol.urgent && styles.urgentTile,
        speaking && styles.speakingTile,
        pressed && styles.tilePressed,
      ]}
    >
      <BoardSymbolMark symbol={symbol} color={color} />
      <Text style={styles.tileText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: { minWidth: dimensions.tileMinWidth, minHeight: dimensions.tileMinWidth, backgroundColor: colors.surface, borderWidth: dimensions.tileBorderWidth, borderRadius: dimensions.tileRadius, alignItems: 'center', justifyContent: 'center', gap: dimensions.markGap, paddingHorizontal: dimensions.tileHorizontalPadding, paddingVertical: dimensions.tileVerticalPadding },
  urgentTile: { backgroundColor: colors.urgentSurface, borderWidth: dimensions.urgentTileBorderWidth },
  tilePressed: { transform: [{ scale: dimensions.pressedScale }], backgroundColor: colors.activeSoft },
  speakingTile: { borderColor: colors.active, borderWidth: dimensions.tileActionBorderWidth },
  tileText: { color: colors.heading, fontSize: dimensions.tileLabelSize, lineHeight: dimensions.tileTextLineHeight, fontWeight: '700', textAlign: 'center', width: '100%' },
});
