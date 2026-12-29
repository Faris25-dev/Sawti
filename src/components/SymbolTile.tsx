import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ProfileSettings } from '../domain/types';
import { colors, dimensions, fills, type Layout } from '../theme/tokens';
import { Icon } from './Icon';
import type { TileWord } from './tileWord';
import { pictureSource, WordPicture } from './WordPicture';

type Props = {
  word: TileWord;
  layout: Layout;
  settings: Pick<ProfileSettings, 'labels' | 'fullColour' | 'touch'>;
  speaking: boolean;
  onPress: () => void;
};

/** One square. The word keeps its size, and the picture takes the rest (D6). */
export function SymbolTile({ word, layout, settings, speaking, onPress }: Props) {
  const [height, setHeight] = useState<number>(dimensions.squareMin);
  const wordSize = Math.min(
    layout.wordMax,
    Math.max(layout.wordMin, Math.floor(height * layout.wordShare)),
  );
  const hasPicture = pictureSource(word.image, word.symbolId) !== undefined;
  const showPicture = hasPicture && settings.labels !== 'word';
  const showWord = settings.labels !== 'picture' || !hasPicture;
  const press =
    settings.touch === 'hold' ? { onLongPress: onPress } : { onPress };

  return (
    <Pressable
      {...press}
      onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
      accessibilityRole="button"
      accessibilityLabel={word.text}
      style={({ pressed }) => [
        styles.tile,
        {
          borderWidth: layout.squareBorder,
          borderColor: colors[word.type],
          backgroundColor: settings.fullColour ? fills[word.type] : colors.surface,
        },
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
