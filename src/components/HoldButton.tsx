import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, dimensions, type Layout } from '../theme/tokens';
import { ControlButton } from './ControlButton';
import type { IconName } from './Icon';

type Props = {
  label: string;
  icon: IconName;
  layout: Layout;
  width: number;
  iconOnly: boolean;
  /** How to open it, for screen readers. The hint on screen is drawn below. */
  hint: string;
  onHint: (showing: boolean) => void;
  onHolding: (holding: boolean) => void;
  onHeld: () => void;
};

const step = 100;

/** Opens only after a long hold. It fills while held, and a tap says how. */
export function HoldButton({
  label,
  icon,
  layout,
  width,
  iconOnly,
  hint,
  onHint,
  onHolding,
  onHeld,
}: Props) {
  const [held, setHeld] = useState(0);
  const filling = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const hiding = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(
    () => () => {
      clearInterval(filling.current);
      clearTimeout(hiding.current);
    },
    [],
  );

  const start = () => {
    const from = Date.now();
    clearTimeout(hiding.current);
    clearInterval(filling.current);
    onHint(true);
    onHolding(true);
    filling.current = setInterval(
      () => setHeld(Math.min(1, (Date.now() - from) / dimensions.adultHold)),
      step,
    );
  };
  const release = () => {
    clearInterval(filling.current);
    setHeld(0);
    onHolding(false);
    clearTimeout(hiding.current);
    hiding.current = setTimeout(() => onHint(false), dimensions.hintTime);
  };

  return (
    <View style={[styles.holder, { width }]}>
      <ControlButton
        label={label}
        spokenLabel={`${label}، ${hint}`}
        icon={icon}
        iconOnly={iconOnly}
        layout={layout}
        width={width}
        onPress={() => undefined}
        onPressIn={start}
        onPressOut={release}
        longPressDelay={dimensions.adultHold}
        onLongPress={onHeld}
      />
      {held > 0 ? (
        <View pointerEvents="none" style={styles.track}>
          <View style={[styles.fill, { width: `${held * 100}%` }]} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  holder: { flexDirection: 'row', flexShrink: 1 },
  track: {
    position: 'absolute',
    bottom: dimensions.controlBorder * 2,
    start: dimensions.gap,
    end: dimensions.gap,
    height: dimensions.holdBar,
    overflow: 'hidden',
    borderRadius: dimensions.holdBar,
    backgroundColor: colors.pressed,
  },
  fill: { height: '100%', backgroundColor: colors.accent },
});
