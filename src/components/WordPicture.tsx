import { Image, StyleSheet } from 'react-native';
import { fileUri } from '../storage/files';
import { builtInPicture } from './symbolPictures';

/** The family's own picture, a chosen built-in one, or the word's own. */
function pictureSource(image: string | undefined, id: string) {
  const own = image && /^(media|data):/.test(image) ? fileUri(image) : null;
  if (own) return { uri: own };
  return (image ? builtInPicture(image) : undefined) ?? builtInPicture(id);
}

export function hasPicture(image: string | undefined, id: string) {
  return pictureSource(image, id) !== undefined;
}

type Props = { image?: string; id: string; size?: number };

/** Fills the space it is given, unless it has a size. Empty without a picture. */
export function WordPicture({ image, id, size }: Props) {
  const source = pictureSource(image, id);
  if (!source) return null;
  return (
    <Image
      source={source}
      resizeMode="contain"
      accessible={false}
      style={size === undefined ? styles.fill : { width: size, height: size }}
    />
  );
}

const styles = StyleSheet.create({
  fill: { width: '100%', height: '100%' },
});
