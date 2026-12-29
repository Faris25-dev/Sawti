import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Listener } from '../domain/preferences';
import { boardCopy } from '../strings/ar';
import { colors, dimensions } from '../theme/tokens';

const listenerOptions: { value: Listener; label: string }[] = [
  { value: 'man', label: boardCopy.listenerMan },
  { value: 'woman', label: boardCopy.listenerWoman },
  { value: 'group', label: boardCopy.listenerGroup },
];

type ListenerSwitchProps = {
  listener: Listener;
  onChange: (listener: Listener) => void;
};

export function ListenerSwitch({ listener, onChange }: ListenerSwitchProps) {
  return (
    <View style={styles.listenerArea}>
      <Text style={styles.listenerLabel}>{boardCopy.listener}</Text>
      <View style={styles.listenerOptions}>
        {listenerOptions.map((option) => {
          const selected = listener === option.value;
          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ selected }}
              style={[styles.listenerButton, selected && styles.listenerSelected]}
            >
              <View style={[styles.listenerIndicator, selected && styles.listenerIndicatorOn]} />
              <Text style={[styles.listenerText, selected && styles.listenerTextOn]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  listenerArea: { flex: dimensions.listenerAreaFlex, minHeight: dimensions.listenerAreaMinHeight, flexDirection: 'row', alignItems: 'center', gap: dimensions.listenerGap },
  listenerLabel: { fontSize: dimensions.controlLabelSize, color: colors.body, fontWeight: '700' },
  listenerOptions: { flex: 1, flexDirection: 'row', gap: dimensions.listenerOptionsGap },
  listenerButton: { flex: dimensions.fill, minWidth: dimensions.listenerButtonMinWidth, minHeight: dimensions.listenerButtonMinHeight, borderRadius: dimensions.listenerButtonRadius, borderWidth: dimensions.hairlineWidth, borderColor: colors.border, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: dimensions.listenerOptionsGap, paddingHorizontal: dimensions.tileHorizontalPadding },
  listenerSelected: { backgroundColor: colors.activeSoft, borderColor: colors.active, borderWidth: dimensions.selectedBorderWidth },
  listenerIndicator: { width: dimensions.listenerIndicatorSize, height: dimensions.listenerIndicatorSize, borderRadius: dimensions.listenerIndicatorSize, borderWidth: dimensions.controlBorderWidth, borderColor: colors.body },
  listenerIndicatorOn: { backgroundColor: colors.active, borderColor: colors.active },
  listenerText: { fontSize: dimensions.controlLabelSize, fontWeight: '600', color: colors.body },
  listenerTextOn: { color: colors.active, fontWeight: '800' },
});
