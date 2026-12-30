import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, dimensions } from '../../theme/tokens';

// The plain controls of the adult area. Each one is at least 48 dp (D5).

type ButtonProps = {
  label: string;
  onPress: () => void;
  kind?: 'plain' | 'strong' | 'danger';
  selected?: boolean;
  disabled?: boolean;
  /** What a screen reader says, when the label alone is not clear. */
  spokenLabel?: string;
};

export function AdultButton({
  label,
  onPress,
  kind = 'plain',
  selected,
  disabled = false,
  spokenLabel = label,
}: ButtonProps) {
  const strong = kind === 'strong' || selected;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={spokenLabel}
      accessibilityState={{ disabled, ...(selected === undefined ? {} : { selected }) }}
      style={({ pressed }) => [
        styles.button,
        kind === 'danger' && styles.danger,
        strong && styles.strong,
        pressed && !strong && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          kind === 'danger' && styles.dangerText,
          strong && styles.strongText,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Buttons({ children }: { children: ReactNode }) {
  return <View style={styles.buttons}>{children}</View>;
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {children}
    </View>
  );
}

export function Note({ children, warning = false }: { children: string; warning?: boolean }) {
  return (
    <Text
      accessibilityLiveRegion={warning ? 'polite' : 'none'}
      style={[styles.note, warning && styles.dangerText]}
    >
      {children}
    </Text>
  );
}

type ChoiceProps<Value> = {
  label: string;
  value: Value | null;
  options: readonly { value: Value; label: string }[];
  onChange: (value: Value) => void;
};

/** One setting with a few choices. The chosen one is filled. */
export function Choice<Value extends string | number | boolean>({
  label,
  value,
  options,
  onChange,
}: ChoiceProps<Value>) {
  return (
    <View style={styles.choice}>
      <Text style={styles.label}>{label}</Text>
      <Buttons>
        {options.map((option) => (
          <AdultButton
            key={String(option.value)}
            label={option.label}
            spokenLabel={`${label}: ${option.label}`}
            selected={option.value === value}
            onPress={() => onChange(option.value)}
          />
        ))}
      </Buttons>
    </View>
  );
}

type FieldProps = {
  label: string;
  value: string;
  /** Called on every change, but never with an empty text. */
  onChange: (text: string) => void;
};

/** Saves while the adult types (S6). An empty box keeps the last text. */
export function SavedField({ label, value, onChange }: FieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <Field
      label={label}
      value={draft ?? value}
      onChange={(text) => {
        setDraft(text);
        if (text.trim()) onChange(text);
      }}
      onEnd={() => setDraft(null)}
    />
  );
}

export function Field({
  label,
  value,
  onChange,
  onEnd,
}: FieldProps & { onEnd?: () => void }) {
  return (
    <View style={styles.choice}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        onBlur={onEnd}
        autoCorrect={false}
        accessibilityLabel={label}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: dimensions.touchTarget,
    minWidth: dimensions.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: dimensions.adultPadding,
    borderWidth: dimensions.controlBorder,
    borderColor: colors.border,
    borderRadius: dimensions.radius,
    backgroundColor: colors.surface,
  },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: dimensions.gap },
  strong: { backgroundColor: colors.heading, borderColor: colors.heading },
  danger: { borderColor: colors.refuse },
  pressed: { backgroundColor: colors.pressed },
  disabled: { opacity: dimensions.disabledOpacity },
  buttonText: {
    color: colors.heading,
    fontSize: dimensions.adultText,
    fontWeight: '700',
    textAlign: 'center',
  },
  strongText: { color: colors.surface },
  dangerText: { color: colors.refuse },
  section: {
    gap: dimensions.gap * 2,
    padding: dimensions.adultPadding,
    borderRadius: dimensions.radius,
    backgroundColor: colors.surface,
  },
  title: { color: colors.heading, fontSize: dimensions.adultTitle, fontWeight: '700' },
  note: { color: colors.body, fontSize: dimensions.adultText },
  choice: { gap: dimensions.gap },
  label: { color: colors.heading, fontSize: dimensions.adultText, fontWeight: '600' },
  input: {
    minHeight: dimensions.touchTarget,
    paddingHorizontal: dimensions.adultPadding,
    borderWidth: dimensions.controlBorder,
    borderColor: colors.border,
    borderRadius: dimensions.radius,
    backgroundColor: colors.surface,
    color: colors.heading,
    fontSize: dimensions.adultText,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
