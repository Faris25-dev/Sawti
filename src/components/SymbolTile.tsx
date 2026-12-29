import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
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
  const { fontScale } = useWindowDimensions();
  const [labelHeight, setLabelHeight] = useState<number>(dimensions.zero);
  const tileScale = tileSize / dimensions.tileMinWidth;
  const labelFontSize = Math.max(dimensions.tileLabelSize, dimensions.tileLabelSize * tileScale);
  const labelLineHeight = Math.max(dimensions.tileTextLineHeight * tileScale, labelFontSize);
  const reservedLabelHeight = Math.max(
    labelHeight,
    labelLineHeight * fontScale,
  );
  const availableMarkWidth = Math.max(
    dimensions.zero,
    tileSize -
      (dimensions.tileHorizontalPadding + dimensions.tileBorderWidth) *
        dimensions.dimensionPairCount,
  );
  const availableMarkHeight = Math.max(
    dimensions.zero,
    tileSize -
      (dimensions.tileVerticalPadding + dimensions.tileBorderWidth) *
        dimensions.dimensionPairCount -
      reservedLabelHeight -
      dimensions.markGap,
  );
  const markScale = Math.max(
    dimensions.zero,
    Math.min(
      tileScale,
      availableMarkWidth / dimensions.markFrameWidth,
      availableMarkHeight / dimensions.markFrameHeight,
    ),
  );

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
        pressed && styles.tilePressed,
      ]}
    >
      <View
        style={[
          styles.markContainer,
          {
            width: dimensions.markFrameWidth * markScale,
            height: dimensions.markFrameHeight * markScale,
          },
        ]}
      >
        <View style={{ transform: [{ scale: markScale }] }}>
          <BoardSymbolMark symbol={symbol} color={color} />
        </View>
      </View>
      <Text
        onLayout={(event) => setLabelHeight(event.nativeEvent.layout.height)}
        style={[
          styles.tileText,
          { fontSize: labelFontSize, lineHeight: labelLineHeight },
        ]}
      >
        {label}
      </Text>
      {speaking ? <View pointerEvents="none" style={styles.speakingOutline} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: { minWidth: dimensions.tileMinWidth, minHeight: dimensions.tileMinWidth, backgroundColor: colors.surface, borderWidth: dimensions.tileBorderWidth, borderRadius: dimensions.tileRadius, alignItems: 'center', justifyContent: 'center', gap: dimensions.markGap, paddingHorizontal: dimensions.tileHorizontalPadding, paddingVertical: dimensions.tileVerticalPadding },
  urgentTile: { backgroundColor: colors.urgentSurface },
  tilePressed: { backgroundColor: colors.activeSoft },
  markContainer: { alignItems: 'center', justifyContent: 'center' },
  speakingOutline: { position: 'absolute', top: dimensions.tileBorderWidth, bottom: dimensions.tileBorderWidth, start: dimensions.tileBorderWidth, end: dimensions.tileBorderWidth, borderWidth: dimensions.tileActionBorderWidth, borderColor: colors.heading, borderRadius: dimensions.tileRadius - dimensions.tileBorderWidth },
  tileText: { color: colors.heading, fontWeight: '700', textAlign: 'center', width: '100%', flexShrink: dimensions.zero },
});
