import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Listener } from '../domain/types';
import { boardCopy } from '../strings/ar';
import { colors, dimensions, type Layout } from '../theme/tokens';
import { WordPicture } from './WordPicture';

const choices: readonly { value: Listener; label: string; picture: string }[] = [
  { value: 'man', label: boardCopy.listenerMan, picture: 'happy' },
  { value: 'woman', label: boardCopy.listenerWoman, picture: 'folder-feelings' },
  { value: 'group', label: boardCopy.listenerGroup, picture: 'folder-people' },
];

type Props = {
  listener: Listener;
  layout: Layout;
  onChange: (listener: Listener) => void;
};

/** Who is being spoken to (B9). One button on a tablet, three on a phone. */
export function ListenerSwitch({ listener, layout, onChange }: Props) {
  if (layout.wide) {
    const index = choices.findIndex((choice) => choice.value === listener);
    const now = choices[index];
    const next = choices[(index + 1) % choices.length];
    if (!now || !next) return null;
    return (
      <Pressable
        onPress={() => onChange(next.value)}
        accessibilityRole="button"
        accessibilityLabel={`${boardCopy.listener}: ${now.label}`}
        style={({ pressed }) => [
          styles.button,
          { width: layout.controlWidth, minHeight: layout.controlHeight },
          pressed && styles.pressed,
        ]}
      >
        <WordPicture id={now.picture} size={layout.sentencePicture} />
        <Text style={[styles.text, { fontSize: layout.controlText }]}>{now.label}</Text>
      </Pressable>
    );
  }
  return (
    <View
      style={styles.row}
      accessibilityRole="radiogroup"
      accessibilityLabel={boardCopy.listener}
    >
      {choices.map((choice) => {
        const selected = choice.value === listener;
        return (
          <Pressable
            key={choice.value}
            onPress={() => onChange(choice.value)}
            accessibilityRole="radio"
            accessibilityLabel={choice.label}
            accessibilityState={{ checked: selected }}
            style={({ pressed }) => [
              styles.button,
              styles.beside,
              { minHeight: layout.controlHeight },
              selected ? styles.selected : styles.notSelected,
              pressed && styles.pressed,
            ]}
          >
            <WordPicture id={choice.picture} size={layout.sentencePicture} />
            <Text style={[styles.text, { fontSize: layout.controlText }]}>{choice.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: dimensions.gap },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: dimensions.controlBorder,
    borderColor: colors.heading,
    borderRadius: dimensions.radius,
    backgroundColor: colors.surface,
  },
  beside: { flex: 1, flexDirection: 'row', gap: dimensions.gap },
  selected: { borderWidth: dimensions.selectedBorder },
  notSelected: { borderColor: colors.border },
  pressed: { backgroundColor: colors.pressed },
  text: { color: colors.heading, fontWeight: '700' },
});
