import { Pressable, StyleSheet, Text, View } from 'react-native';
import { styleCopy } from '../../strings/ar';
import { colors, dimensions } from '../../theme/tokens';
import { AdultButton, Buttons } from './controls';

type Props<Name extends keyof typeof styleCopy.colours> = {
  label: string;
  value: Name | undefined;
  names: readonly Name[];
  shades: Record<Name, string>;
  /** The button that goes back to the colour the word had. */
  automatic?: string;
  onChange: (name: Name | undefined) => void;
};

/** Colours to tap. Each one also has a name for a screen reader. */
export function ColourChoice<Name extends keyof typeof styleCopy.colours>({
  label,
  value,
  names,
  shades,
  automatic,
  onChange,
}: Props<Name>) {
  return (
    <View style={styles.choice}>
      <Text style={styles.label}>
        {value ? `${label}: ${styleCopy.colours[value]}` : label}
      </Text>
      <Buttons>
        {automatic ? (
          <AdultButton
            label={automatic}
            spokenLabel={`${label}: ${automatic}`}
            selected={value === undefined}
            onPress={() => onChange(undefined)}
          />
        ) : null}
        {names.map((name) => (
          <Pressable
            key={name}
            onPress={() => onChange(name)}
            accessibilityRole="button"
            accessibilityLabel={`${label}: ${styleCopy.colours[name]}`}
            accessibilityState={{ selected: value === name }}
            style={[
              styles.colour,
              { backgroundColor: shades[name] },
              value === name && styles.chosen,
            ]}
          />
        ))}
      </Buttons>
    </View>
  );
}

const styles = StyleSheet.create({
  choice: { gap: dimensions.gap },
  label: { color: colors.heading, fontSize: dimensions.adultText, fontWeight: '600' },
  colour: {
    width: dimensions.touchTarget,
    height: dimensions.touchTarget,
    borderWidth: dimensions.controlBorder,
    borderColor: colors.border,
    borderRadius: dimensions.radius,
  },
  chosen: {
    borderWidth: dimensions.selectedBorder,
    borderColor: colors.heading,
    borderRadius: dimensions.touchTarget / 2,
  },
});
