import { Pressable, StyleSheet, View } from 'react-native';
import { pictureChoices } from '../../data/pictureChoices';
import { adultCopy } from '../../strings/ar';
import { colors, dimensions } from '../../theme/tokens';
import { hasPicture, WordPicture } from '../WordPicture';
import { Note } from './controls';

type Props = {
  symbolId: string;
  /** The picture the word had before any change. */
  original: string;
  /** The picture it has now. */
  current: string;
  onPicture: (image: string) => void;
  onOriginal: () => void;
};

/** Other pictures for the same word, like a red or a green apple (S11). */
export function PictureChoices({
  symbolId,
  original,
  current,
  onPicture,
  onOriginal,
}: Props) {
  const others = Object.hasOwn(pictureChoices, symbolId) ? pictureChoices[symbolId] : [];
  if (!others?.length) return null;
  const all = hasPicture(original, symbolId) ? [original, ...others] : others;
  return (
    <>
      <Note>{adultCopy.otherPictures}</Note>
      <View style={styles.row}>
        {all.map((image, index) => (
          <Pressable
            key={image}
            onPress={() => (image === original ? onOriginal() : onPicture(image))}
            accessibilityRole="button"
            accessibilityLabel={`${adultCopy.picture} ${index + 1}`}
            accessibilityState={{ selected: image === current }}
            style={({ pressed }) => [
              styles.choice,
              image === current && styles.current,
              pressed && styles.pressed,
            ]}
          >
            <WordPicture image={image} id="" size={dimensions.adultPicture} />
          </Pressable>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: dimensions.gap },
  choice: {
    padding: dimensions.gap,
    borderWidth: dimensions.selectedBorder,
    borderColor: colors.pressed,
    borderRadius: dimensions.radius,
    backgroundColor: colors.surface,
  },
  current: { borderColor: colors.accent },
  pressed: { backgroundColor: colors.pressed },
});
