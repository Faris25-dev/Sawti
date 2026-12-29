import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import type { WordType } from '../domain/types';
import { fileUri } from '../storage/files';
import { colors, marks } from '../theme/tokens';
import { BoardSymbolMark, hasMark } from './BoardSymbolMark';

/** The family's own picture, if there is one and it can be read. */
function ownPicture(image: string | undefined) {
  return image && /^(media|data):/.test(image) ? fileUri(image) : null;
}

export function hasPicture(image: string | undefined, id: string) {
  return ownPicture(image) !== null || hasMark(id);
}

type Props = { image?: string; id: string; type: WordType; size?: number };

/** The family's own picture, or else the drawn one. Fills its space, unless it has a size. */
export function WordPicture({ image, id, type, size }: Props) {
  const [space, setSpace] = useState({ width: 0, height: 0 });
  const own = ownPicture(image);
  const frame = size === undefined ? styles.fill : { width: size, height: size };
  if (own) {
    return (
      <Image source={{ uri: own }} resizeMode="contain" accessible={false} style={frame} />
    );
  }
  if (!hasMark(id)) return null;
  const { width, height } =
    size === undefined ? space : { width: size, height: size };
  const scale = Math.min(width / marks.markFrameWidth, height / marks.markFrameHeight);
  return (
    <View
      style={[frame, styles.centre]}
      onLayout={
        size === undefined ? (event) => setSpace(event.nativeEvent.layout) : undefined
      }
    >
      {scale > 0 ? (
        <View style={{ transform: [{ scale }] }}>
          <BoardSymbolMark id={id} color={colors[type]} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { width: '100%', height: '100%' },
  centre: { alignItems: 'center', justifyContent: 'center' },
});
