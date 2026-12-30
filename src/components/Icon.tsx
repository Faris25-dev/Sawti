import { View, type ViewStyle } from 'react-native';
import { dimensions } from '../theme/tokens';

export type IconName = 'speak' | 'undo' | 'clear' | 'home' | 'folder' | 'settings' | 'next' | 'previous';

type Props = { name: IconName; size: number; color: string; fill?: string };

/** Simple icons drawn with views. All numbers are parts of the size. */
export function Icon({ name, size, color, fill = 'transparent' }: Props) {
  const line = Math.max(2, size * dimensions.iconStroke);
  const box = (
    top: number,
    start: number,
    width: number,
    height: number,
    style: ViewStyle = {},
  ) => (
    <View
      style={{
        position: 'absolute',
        top: top * size,
        start: start * size,
        width: width * size,
        height: height * size,
        ...style,
      }}
    />
  );
  const filled = { backgroundColor: color };
  const outlined = { borderColor: color, borderWidth: line };
  const arrow = (turn: string): ViewStyle => ({
    borderColor: color,
    borderTopWidth: line,
    borderStartWidth: line,
    transform: [{ rotate: turn }],
  });

  return (
    <View
      accessible={false}
      pointerEvents="none"
      // Drawn from the left on every platform, so no icon is mirrored.
      style={{ width: size, height: size, direction: 'ltr' }}
    >
      {name === 'speak' ? (
        <>
          {box(0.36, 0.05, 0.2, 0.28, filled)}
          {box(0.18, 0.14, 0.32, 0.64, {
            backgroundColor: 'transparent',
            borderTopWidth: 0.32 * size,
            borderBottomWidth: 0.32 * size,
            borderEndWidth: 0.32 * size,
            borderTopColor: 'transparent',
            borderBottomColor: 'transparent',
            borderEndColor: color,
          })}
          {box(0.35, 0.56, 0.1, 0.3, filled)}
          {box(0.22, 0.76, 0.1, 0.56, filled)}
        </>
      ) : null}
      {name === 'undo' ? (
        <>
          {box(0.32, 0.12, 0.72, 0.5, {
            borderColor: color,
            borderTopWidth: line,
            borderEndWidth: line,
            borderBottomWidth: line,
            borderTopEndRadius: 0.25 * size,
            borderBottomEndRadius: 0.25 * size,
          })}
          {box(0.22, 0.12, 0.3, 0.3, arrow('45deg'))}
        </>
      ) : null}
      {name === 'clear' ? (
        <>
          {box(0.08, 0.36, 0.28, 0.14, outlined)}
          {box(0.2, 0.12, 0.76, 0.1, filled)}
          {box(0.3, 0.2, 0.6, 0.62, {
            ...outlined,
            borderBottomStartRadius: 0.12 * size,
            borderBottomEndRadius: 0.12 * size,
          })}
          {box(0.44, 0.38, 0.08, 0.32, filled)}
          {box(0.44, 0.54, 0.08, 0.32, filled)}
        </>
      ) : null}
      {name === 'home' ? (
        <>
          {box(0.2, 0.23, 0.54, 0.54, arrow('45deg'))}
          {box(0.46, 0.2, 0.6, 0.44, { ...outlined, borderTopWidth: 0 })}
        </>
      ) : null}
      {name === 'settings' ? (
        <>
          {[0.2, 0.46, 0.72].map((top, index) => (
            <View key={top}>
              {box(top, 0.08, 0.84, 0.08, filled)}
              {box(top - 0.08, index === 1 ? 0.22 : 0.56, 0.24, 0.24, {
                backgroundColor: color,
                borderRadius: 0.12 * size,
              })}
            </View>
          ))}
        </>
      ) : null}
      {/* Reading goes to the left, so "next" points to the left. */}
      {name === 'next' ? box(0.25, 0.3, 0.5, 0.5, arrow('-45deg')) : null}
      {name === 'previous' ? box(0.25, 0.2, 0.5, 0.5, arrow('135deg')) : null}
      {name === 'folder' ? (
        <>
          {box(0.12, 0.06, 0.42, 0.24, { ...outlined, borderRadius: line })}
          {box(0.26, 0.06, 0.88, 0.6, {
            ...outlined,
            borderRadius: line,
            backgroundColor: fill,
          })}
        </>
      ) : null}
    </View>
  );
}
