import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ProfileSettings } from '../domain/types';
import { colors, dimensions, fills, type Layout } from '../theme/tokens';
import { Icon } from './Icon';
import type { TileWord } from './tileWord';
import { hasPicture, WordPicture } from './WordPicture';

type Props = {
  word: TileWord;
  layout: Layout;
  settings: Pick<ProfileSettings, 'labels' | 'fullColour' | 'touch'>;
  speaking: boolean;
  onPress: () => void;
};

/** One square. The word keeps its size, and the picture takes the rest (D6). */
export function SymbolTile({ word, layout, settings, speaking, onPress }: Props) {
  const [size, setSize] = useState<{ width: number; height: number }>({
    width: dimensions.squareMin,
    height: dimensions.squareMin,
  });
  const wordSize = Math.min(
    layout.wordMax,
    // Both sides count, so a long word fits in a tall, narrow square.
    Math.max(
      // A square under the smallest size (D5) happens only when a sideways board
      // is held upright on a phone. There the word gets smaller to stay inside.
      size.width < dimensions.squareMin ? dimensions.wordSmallest : layout.wordMin,
      Math.floor(
        Math.min(size.height * layout.wordShare, size.width * layout.wordShareWidth),
      ),
    ),
  );
  const pictured = hasPicture(word.image, word.symbolId);
  const showPicture = pictured && settings.labels !== 'word';
  const showWord = settings.labels !== 'picture' || !pictured;
  const pressedIn = useRef(false);
  const press = {
    hold: { onLongPress: onPress },
    release: { onPress },
    press: {
      onPressIn: () => {
        pressedIn.current = true;
        onPress();
      },
      // A screen reader taps without a touch, so only this one is called.
      onPress: () => {
        if (!pressedIn.current) onPress();
        pressedIn.current = false;
      },
    },
  }[settings.touch];

  return (
    <Pressable
      {...press}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setSize({ width, height });
      }}
      accessibilityRole="button"
      accessibilityLabel={word.text}
      style={({ pressed }) => [
        styles.tile,
        {
          borderWidth: layout.squareBorder,
          borderColor: colors[word.type],
          backgroundColor: settings.fullColour ? fills[word.type] : colors.surface,
        },
        word.revealed && styles.revealed,
        pressed && styles.pressed,
      ]}
    >
      {showPicture ? (
        <View style={styles.picture}>
          <WordPicture image={word.image} id={word.symbolId} />
        </View>
      ) : null}
      {showWord ? (
        <Text
          maxFontSizeMultiplier={dimensions.maxTextScale}
          style={[
            styles.word,
            { fontSize: wordSize, lineHeight: wordSize * dimensions.textLineHeight },
          ]}
        >
          {word.text}
        </Text>
      ) : null}
      {word.opensPage ? (
        <View style={styles.mark}>
          <Icon
            name="folder"
            size={layout.folderMark}
            color={colors.heading}
            fill={colors.surface}
          />
        </View>
      ) : null}
      {speaking ? (
        <View
          pointerEvents="none"
          style={[
            styles.ring,
            {
              top: -layout.squareBorder - dimensions.speakingRing,
              bottom: -layout.squareBorder - dimensions.speakingRing,
              start: -layout.squareBorder - dimensions.speakingRing,
              end: -layout.squareBorder - dimensions.speakingRing,
            },
          ]}
        />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: dimensions.radius,
  },
  revealed: { borderStyle: 'dashed' },
  pressed: { backgroundColor: colors.pressed },
  picture: { flex: 1, width: '100%', minHeight: 0, paddingTop: 2 },
  word: { flexShrink: 0, color: colors.heading, fontWeight: '700', textAlign: 'center' },
  mark: { position: 'absolute', top: 2, end: 4 },
  ring: {
    position: 'absolute',
    borderWidth: dimensions.speakingRing + 1,
    borderColor: colors.heading,
    borderRadius: dimensions.radius + dimensions.speakingRing,
  },
});
