import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { sawti } from '../../storage/sawti';
import { adultCopy } from '../../strings/ar';
import { dimensions } from '../../theme/tokens';
import { WordPicture } from '../WordPicture';
import { AdultButton, Buttons, Note } from './controls';
import { Dialog } from './Dialog';
import { WordPicker } from './WordPicker';

type Props = {
  onPicture: (image: string) => void;
  /** Present when there is an original picture to go back to (S11). */
  onRestore?: () => void;
};

/** A picture from the gallery or from Sawti, with a look before saving (S11). */
export function PictureButtons({ onPicture, onRestore }: Props) {
  const [choosing, setChoosing] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const openGallery = async () => {
    setFailed(false);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });
      const picked = result.canceled ? undefined : result.assets[0];
      if (picked) setPreview(await sawti.keepFile(picked.uri));
    } catch {
      setFailed(true); // The old picture stays (C23).
    }
  };

  return (
    <>
      <Buttons>
        <AdultButton label={adultCopy.fromGallery} onPress={() => void openGallery()} />
        <AdultButton label={adultCopy.fromSawti} onPress={() => setChoosing(true)} />
        {onRestore ? (
          <AdultButton label={adultCopy.originalPicture} onPress={onRestore} />
        ) : null}
      </Buttons>
      {failed ? <Note warning>{adultCopy.pictureFailed}</Note> : null}
      {choosing ? (
        <WordPicker
          title={adultCopy.fromSawti}
          picturesOnly
          onPick={(word) => {
            setChoosing(false);
            onPicture(word.image || word.symbolId);
          }}
          onClose={() => setChoosing(false)}
        />
      ) : null}
      {preview ? (
        <Dialog
          title={adultCopy.previewPicture}
          confirm={{
            label: adultCopy.save,
            onPress: () => {
              onPicture(preview);
              setPreview(null);
            },
          }}
          onClose={() => setPreview(null)}
        >
          <View style={styles.preview}>
            <WordPicture image={preview} id="" size={dimensions.adultDialogPicture} />
          </View>
        </Dialog>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({ preview: { alignItems: 'center' } });
