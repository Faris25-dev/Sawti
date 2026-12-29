import { Image, StyleSheet } from 'react-native';
import { fileUri } from '../storage/files';
import { builtInPicture } from './symbolPictures';

/** The family's own picture if it can be read, or else the built-in one. */
export function pictureSource(image: string | undefined, id: string) {
  const own = image && /^(media|data):/.test(image) ? fileUri(image) : null;
  if (own) return { uri: own };
  return (image ? builtInPicture(image) : undefined) ?? builtInPicture(id);
}

type Props = { image?: string; id: string; size?: number };

/** Fills the space it is given, unless it has a size. */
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
