import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, dimensions, type Layout } from '../theme/tokens';
import { Icon, type IconName } from './Icon';

type Props = {
  label: string;
  layout: Layout;
  onPress: () => void;
  icon?: IconName;
  /** Shown in place of an icon. */
  picture?: ReactNode;
  strong?: boolean;
  disabled?: boolean;
  width?: number;
  textSize?: number;
};

/** The buttons around the board. Icon above the word, or beside it. */
export function ControlButton({
  label,
  layout,
  onPress,
  icon,
  picture,
  strong = false,
  disabled = false,
  width,
  textSize = layout.controlText,
}: Props) {
  const color = strong ? colors.surface : colors.heading;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        { minHeight: layout.controlHeight },
        width === undefined ? styles.grow : { width },
        !layout.wide && styles.beside,
        strong && styles.strong,
        pressed && !strong && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {icon ? <Icon name={icon} size={layout.controlIcon} color={color} /> : picture}
      <Text style={[styles.text, { color, fontSize: textSize }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: dimensions.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: dimensions.controlBorder,
    borderColor: colors.heading,
    borderRadius: dimensions.radius,
    backgroundColor: colors.surface,
  },
  grow: { flex: 1 },
  beside: { flexDirection: 'row', gap: dimensions.gap },
  strong: { backgroundColor: colors.heading },
  pressed: { backgroundColor: colors.pressed },
  disabled: { opacity: dimensions.disabledOpacity },
  text: { fontWeight: '700', textAlign: 'center' },
});
