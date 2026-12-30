import { StyleSheet, TextInput, View } from 'react-native';
import { BackRow } from '../components/BackRow';
import { ControlButton } from '../components/ControlButton';
import { typingCopy } from '../strings/ar';
import { colors, dimensions, type Layout } from '../theme/tokens';

type Props = {
  text: string;
  layout: Layout;
  onText: (text: string) => void;
  onSpeak: () => void;
  /** Puts the typed text in the sentence bar, after the chosen words. */
  onAdd: () => void;
  onBack: () => void;
};

/** Typed text speaks the same way as symbols (B5). */
export function TypingScreen({ text, layout, onText, onSpeak, onAdd, onBack }: Props) {
  const empty = text.trim().length === 0;
  return (
    <>
      <View style={styles.page}>
        <TextInput
          value={text}
          onChangeText={onText}
          multiline
          // The text belongs to the user, so nothing corrects it (H5).
          autoCorrect={false}
          spellCheck={false}
          placeholder={typingCopy.placeholder}
          placeholderTextColor={colors.body}
          accessibilityLabel={typingCopy.placeholder}
          style={[
            styles.input,
            {
              fontSize: layout.backText,
              lineHeight: layout.backText * dimensions.textLineHeight,
            },
          ]}
        />
        <View style={styles.row}>
          <ControlButton
            label={typingCopy.speak}
            icon="speak"
            strong
            layout={layout}
            disabled={empty}
            onPress={onSpeak}
          />
          <ControlButton
            label={typingCopy.add}
            layout={layout}
            disabled={empty}
            onPress={onAdd}
          />
          <ControlButton
            label={typingCopy.clear}
            icon="clear"
            layout={layout}
            disabled={empty}
            onPress={() => onText('')}
          />
        </View>
      </View>
      <BackRow title={typingCopy.title} layout={layout} onBack={onBack} />
    </>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, flexShrink: 0, gap: dimensions.gap },
  input: {
    minHeight: dimensions.typingHeight,
    padding: dimensions.adultPadding,
    borderWidth: dimensions.controlBorder,
    borderColor: colors.heading,
    borderRadius: dimensions.radius,
    backgroundColor: colors.surface,
    color: colors.heading,
    textAlign: 'right',
    textAlignVertical: 'top',
    writingDirection: 'rtl',
  },
  row: { flexDirection: 'row', gap: dimensions.gap },
});
