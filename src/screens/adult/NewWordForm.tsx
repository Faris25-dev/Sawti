import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Choice, Field } from '../../components/adult/controls';
import { Dialog } from '../../components/adult/Dialog';
import { PictureButtons } from '../../components/adult/PictureButtons';
import { WordPicture } from '../../components/WordPicture';
import type { WordType } from '../../domain/types';
import { sawti } from '../../storage/sawti';
import { adultCopy, wordTypeNames } from '../../strings/ar';
import { dimensions } from '../../theme/tokens';

const types = (Object.keys(wordTypeNames) as WordType[]).map((value) => ({
  value,
  label: wordTypeNames[value],
}));

type Props = { onAdded: (symbolId: string) => void; onClose: () => void };

/** A new word with a picture. The type gives its colour (D12). */
export function NewWordForm({ onAdded, onClose }: Props) {
  const [text, setText] = useState('');
  const [type, setType] = useState<WordType>('thing');
  const [image, setImage] = useState('');
  return (
    <Dialog
      title={adultCopy.addNew}
      confirm={
        text.trim()
          ? {
              label: adultCopy.save,
              onPress: () => void sawti.addWord({ text, type, image }).then(onAdded),
            }
          : undefined
      }
      onClose={onClose}
    >
      <ScrollView style={styles.form} contentContainerStyle={styles.fields} keyboardShouldPersistTaps="handled">
        <Field label={adultCopy.wordText} value={text} onChange={setText} />
        <Choice label={adultCopy.wordType} value={type} options={types} onChange={setType} />
        {image ? (
          <View style={styles.picture}>
            <WordPicture image={image} id="" size={dimensions.adultPicture * 2} />
          </View>
        ) : null}
        <PictureButtons onPicture={setImage} />
      </ScrollView>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  form: { flexShrink: 1, flexGrow: 0 },
  fields: { gap: dimensions.adultPadding },
  picture: { alignItems: 'center' },
});
