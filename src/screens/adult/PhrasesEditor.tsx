import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AdultButton,
  Buttons,
  Field,
  Note,
  SavedField,
  Section,
} from '../../components/adult/controls';
import { sawti, useSawti } from '../../storage/sawti';
import { adultCopy } from '../../strings/ar';
import { colors, dimensions } from '../../theme/tokens';
import { WordSound } from './WordSound';

/** Quick phrases: change, hide, add, and delete the added ones (B16, S3). */
export function PhrasesEditor() {
  const { quickPhrases } = useSawti();
  const [text, setText] = useState('');
  const [undo, setUndo] = useState<(() => Promise<void>) | null>(null);
  return (
    <Section title={adultCopy.quickPhrases}>
      <Note>{adultCopy.phrasesNote}</Note>
      {quickPhrases.map((phrase) => (
        <View key={phrase.symbolId} style={styles.phrase}>
          <SavedField
            label={adultCopy.phraseText}
            value={phrase.text}
            onChange={(next) => void sawti.changePhrase(phrase.symbolId, { text: next })}
          />
          <WordSound word={phrase} onlyMissing />
          <Buttons>
            <AdultButton
              label={phrase.hidden ? adultCopy.showPhrase : adultCopy.hidePhrase}
              spokenLabel={`${phrase.hidden ? adultCopy.showPhrase : adultCopy.hidePhrase}: ${phrase.text}`}
              onPress={() =>
                void sawti.changePhrase(phrase.symbolId, { hidden: !phrase.hidden })
              }
            />
            {phrase.builtIn ? null : (
              <AdultButton
                label={adultCopy.delete}
                spokenLabel={`${adultCopy.delete}: ${phrase.text}`}
                kind="danger"
                onPress={() =>
                  void sawti
                    .deletePhrase(phrase.symbolId)
                    .then((restore) => setUndo(() => restore))
                }
              />
            )}
          </Buttons>
        </View>
      ))}
      {undo ? (
        <Buttons>
          <AdultButton
            label={`${adultCopy.deleted} ${adultCopy.undo}`}
            onPress={() => {
              void undo();
              setUndo(null);
            }}
          />
        </Buttons>
      ) : null}
      <Field label={adultCopy.newPhrase} value={text} onChange={setText} />
      <Buttons>
        <AdultButton
          label={adultCopy.addPhrase}
          kind="strong"
          disabled={!text.trim()}
          onPress={() => {
            void sawti.addPhrase({ text });
            setText('');
          }}
        />
      </Buttons>
    </Section>
  );
}

const styles = StyleSheet.create({
  phrase: {
    gap: dimensions.gap,
    paddingBottom: dimensions.adultPadding,
    borderBottomWidth: 1,
    borderColor: colors.pressed,
  },
});
