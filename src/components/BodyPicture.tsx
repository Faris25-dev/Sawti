import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { bodyCopy } from '../strings/ar';
import { colors, dimensions } from '../theme/tokens';
import { builtInPicture } from './symbolPictures';

type Side = 'front' | 'back';
type Area = { part: string; x: number; y: number; width: number; height: number };
type Point = { x: number; y: number };

// Places on the drawing, which is 240 x 480. Both sides are symmetric, so they
// are the same from the right and from the left.
const drawing = { width: 240, height: 480 };
const armsHeadLegs: readonly Area[] = [
  { part: 'head', x: 76, y: 4, width: 88, height: 100 },
  { part: 'arm', x: 6, y: 112, width: 60, height: 164 },
  { part: 'arm', x: 174, y: 112, width: 60, height: 164 },
  { part: 'leg', x: 60, y: 296, width: 120, height: 176 },
];
const areas: Record<Side, readonly Area[]> = {
  front: [
    ...armsHeadLegs,
    { part: 'chest', x: 76, y: 114, width: 88, height: 66 },
    { part: 'tummy', x: 76, y: 190, width: 88, height: 66 },
  ],
  back: [...armsHeadLegs, { part: 'back', x: 76, y: 114, width: 88, height: 142 }],
};
const arms = [
  { x: 52, y: 214 },
  { x: 188, y: 214 },
];
const legs = [
  { x: 97, y: 390 },
  { x: 143, y: 390 },
];
const marks: Record<Side, Readonly<Record<string, readonly Point[]>>> = {
  front: {
    head: [{ x: 120, y: 26 }],
    eye: [
      { x: 106, y: 58 },
      { x: 134, y: 58 },
    ],
    ear: [
      { x: 82, y: 60 },
      { x: 158, y: 60 },
    ],
    tooth: [{ x: 120, y: 80 }],
    throat: [{ x: 120, y: 106 }],
    chest: [{ x: 120, y: 146 }],
    tummy: [{ x: 120, y: 218 }],
    arm: arms,
    leg: legs,
  },
  back: { head: [{ x: 120, y: 50 }], back: [{ x: 120, y: 184 }], arm: arms, leg: legs },
};
const markSize = 34;

type Props = {
  chosen: string | null;
  names: Readonly<Record<string, string>>;
  onPart: (part: string) => void;
};

/** The body, front and back (B12). The squares beside it have every part too. */
export function BodyPicture({ chosen, names, onPart }: Props) {
  const [space, setSpace] = useState({ width: 0, height: 0 });
  const height = Math.min(
    space.height,
    (space.width - dimensions.gap) / 2 / dimensions.bodyRatio,
  );
  return (
    <View
      style={styles.space}
      onLayout={(event) => {
        const { width, height: tall } = event.nativeEvent.layout;
        setSpace({ width, height: tall });
      }}
    >
      {height > 0
        ? (['front', 'back'] as const).map((side) => (
            <Figure
              key={side}
              side={side}
              height={height}
              chosen={chosen}
              names={names}
              onPart={onPart}
            />
          ))
        : null}
    </View>
  );
}

function Figure({
  side,
  height,
  chosen,
  names,
  onPart,
}: Props & { side: Side; height: number }) {
  const scale = height / drawing.height;
  const source = builtInPicture(`body_${side}`);
  return (
    <View
      accessibilityLabel={bodyCopy[side]}
      style={{ width: drawing.width * scale, height }}
    >
      {source ? (
        <Image source={source} accessible={false} style={styles.picture} />
      ) : null}
      {/* On a small screen the parts are too small to touch (D5). */}
      {height >= dimensions.bodyTouchHeight
        ? areas[side].map(({ part, x, y, width, height: tall }) => (
            <Pressable
              key={`${part}${x}`}
              accessibilityRole="button"
              accessibilityLabel={names[part]}
              onPress={() => onPart(part)}
              style={({ pressed }) => [
                styles.area,
                {
                  start: x * scale,
                  top: y * scale,
                  width: width * scale,
                  height: tall * scale,
                },
                pressed && styles.pressed,
              ]}
            />
          ))
        : null}
      {(chosen ? (marks[side][chosen] ?? []) : []).map(({ x, y }) => (
        <View
          key={x}
          pointerEvents="none"
          style={[
            styles.mark,
            {
              start: (x - markSize / 2) * scale,
              top: (y - markSize / 2) * scale,
              width: markSize * scale,
              height: markSize * scale,
              borderRadius: markSize * scale,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  space: {
    flex: 1,
    minHeight: dimensions.bodyMinHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: dimensions.gap,
  },
  picture: { width: '100%', height: '100%' },
  area: { position: 'absolute', borderRadius: dimensions.radius },
  pressed: { borderWidth: dimensions.controlBorder, borderColor: colors.refuse },
  mark: {
    position: 'absolute',
    borderWidth: dimensions.selectedBorder,
    borderColor: colors.refuse,
    backgroundColor: colors.painMark,
  },
});
