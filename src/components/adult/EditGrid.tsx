import { useRef, useState, type ComponentRef } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
} from 'react-native';
import { squareAt } from '../../domain/grid';
import type { GridSize } from '../../domain/types';
import type { BoardSquare, BoardWord } from '../../domain/view';
import { useSawti } from '../../storage/sawti';
import { adultCopy } from '../../strings/ar';
import { colors, dimensions } from '../../theme/tokens';
import { tileLook } from '../../theme/tileLook';
import { WordPicture } from '../WordPicture';
import { useDragSurface } from './dragSurface';

export type Square = { row: number; column: number };

type Props = {
  grid: GridSize;
  squares: readonly BoardSquare[];
  label: string;
  selected?: Square | null;
  /** The chosen new place, while moving a word (S5). */
  target?: Square | null;
  /** Without it the grid is only a picture of the board. */
  onSquare?: (square: Square, word: BoardWord | undefined) => void;
  /** A word was held, dragged and dropped on another square (W18). */
  onDrop?: (from: Square, to: Square) => void;
  /** The page around the grid must not scroll during a drag. */
  onDragging?: (dragging: boolean) => void;
  /** Small squares for a preview. */
  small?: boolean;
};

type Drag = {
  from: Square;
  /** Where the finger was when the square was lifted. */
  x: number;
  y: number;
  board: { x: number; y: number; width: number; height: number } | null;
  following: boolean;
};

const count = (length: number) => Array.from({ length }, (_, index) => index + 1);
const same = (square: Square, other?: Square | null) =>
  other?.row === square.row && other.column === square.column;

/** The board while an adult edits it: hidden and empty squares show too. */
export function EditGrid({
  grid,
  squares,
  label,
  selected,
  target,
  onSquare,
  onDrop,
  onDragging,
  small = false,
}: Props) {
  const { settings } = useSawti();
  const surface = useRef<ComponentRef<typeof View>>(null);
  const drag = useRef<Drag | null>(null);
  const [lifted, setLifted] = useState<Square | null>(null);
  const [over, setOver] = useState<Square | null>(null);
  const [shift] = useState(() => new Animated.ValueXY());
  useDragSurface(surface, drag);

  const lift = (from: Square, event: GestureResponderEvent) => {
    const { pageX, pageY } = event.nativeEvent;
    const started: Drag = { from, x: pageX, y: pageY, board: null, following: false };
    drag.current = started;
    surface.current?.measure((_x, _y, width, height, x, y) => {
      started.board = { x, y, width, height };
    });
    shift.setValue({ x: 0, y: 0 });
    setLifted(from);
    onDragging?.(true);
  };
  const end = () => {
    if (!drag.current) return;
    drag.current = null;
    setLifted(null);
    setOver(null);
    onDragging?.(false);
  };
  const under = (event: GestureResponderEvent): Square | null => {
    const { pageX: x, pageY: y } = event.nativeEvent;
    const board = drag.current?.board;
    return board ? squareAt({ x, y }, board, grid) : null;
  };
  const follow = (event: GestureResponderEvent) => {
    if (!drag.current) return;
    const { pageX, pageY } = event.nativeEvent;
    shift.setValue({ x: pageX - drag.current.x, y: pageY - drag.current.y });
    const next = under(event);
    setOver((now) => (next && same(next, now) ? now : next));
  };
  const drop = (event: GestureResponderEvent) => {
    const from = drag.current?.from;
    const to = under(event);
    end();
    // Outside the board, or back in its own place, nothing changes.
    if (from && to && !same(from, to)) onDrop?.(from, to);
  };

  const words = new Map(
    squares.map(({ row, column, word }) => [`${row}:${column}`, word]),
  );
  const minimum = small ? dimensions.touchTarget : dimensions.squareMin;
  return (
    <View
      ref={surface}
      collapsable={false}
      // The held square gives the finger to the grid when it starts to move.
      onMoveShouldSetResponderCapture={() => drag.current !== null}
      onResponderGrant={() => {
        if (drag.current) drag.current.following = true;
      }}
      onResponderMove={follow}
      onResponderRelease={drop}
      onResponderTerminationRequest={() => false}
      onResponderTerminate={end}
      accessibilityLabel={label}
      style={[
        styles.grid,
        { minHeight: grid.rows * (minimum + dimensions.gap) - dimensions.gap },
      ]}
    >
      {count(grid.rows).map((row) => (
        <View key={row} style={[styles.row, lifted?.row === row && styles.above]}>
          {count(grid.columns).map((column) => {
            const word = words.get(`${row}:${column}`);
            const look = word && tileLook(word, settings, dimensions.controlBorder);
            const square = { row, column };
            const held = same(square, lifted);
            const chosen =
              held || same(square, over) || same(square, selected) || same(square, target);
            return (
              <Animated.View
                key={column}
                style={[
                  styles.place,
                  held && styles.above,
                  held && {
                    transform: [
                      ...shift.getTranslateTransform(),
                      { scale: dimensions.dragScale },
                    ],
                  },
                ]}
              >
                <Pressable
                  disabled={!onSquare}
                  onPress={() => onSquare?.(square, word)}
                  delayLongPress={dimensions.dragHold}
                  onLongPress={
                    onDrop && word ? (event) => lift(square, event) : undefined
                  }
                  onPressOut={() => {
                    // Let go without moving. After a move, the grid has the finger.
                    setTimeout(() => {
                      if (drag.current && !drag.current.following) end();
                    }, 0);
                  }}
                  accessibilityRole={onSquare ? 'button' : 'image'}
                  accessibilityState={{ selected: chosen }}
                  accessibilityLabel={
                    word
                      ? word.hidden
                        ? `${word.text}، ${adultCopy.hidden}`
                        : word.text
                      : `${adultCopy.emptySquare} ${row}، ${column}`
                  }
                  style={({ pressed }) => [
                    styles.square,
                    look
                      ? { borderColor: look.border, backgroundColor: look.background }
                      : styles.empty,
                    pressed && styles.pressed,
                    chosen && styles.chosen,
                  ]}
                >
                  {word ? (
                    <>
                      <View style={[styles.picture, word.hidden && styles.faded]}>
                        <WordPicture image={word.image} id={word.symbolId} />
                      </View>
                      {small ? null : (
                        <Text style={[styles.text, { color: look?.text, fontWeight: look?.weight }]}>
                          {word.hidden ? `${word.text} (${adultCopy.hidden})` : word.text}
                        </Text>
                      )}
                    </>
                  ) : onSquare ? (
                    <Text style={styles.plus}>+</Text>
                  ) : null}
                </Pressable>
              </Animated.View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexGrow: 1, gap: dimensions.gap },
  row: { flex: 1, flexDirection: 'row', gap: dimensions.gap },
  place: { flex: 1 },
  above: { zIndex: 1 },
  square: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: dimensions.controlBorder,
    borderRadius: dimensions.radius,
    backgroundColor: colors.surface,
  },
  empty: { borderColor: colors.border, borderStyle: 'dashed' },
  pressed: { backgroundColor: colors.pressed },
  chosen: {
    borderWidth: dimensions.selectedBorder,
    borderColor: colors.heading,
    borderStyle: 'solid',
    backgroundColor: colors.pressed,
  },
  picture: { flex: 1, width: '100%', minHeight: 0 },
  faded: { opacity: dimensions.disabledOpacity },
  text: {
    color: colors.heading,
    fontSize: dimensions.adultGridText,
    fontWeight: '700',
    lineHeight: dimensions.adultGridText * dimensions.textLineHeight,
    paddingBottom: dimensions.gap / 2,
    textAlign: 'center',
  },
  plus: { color: colors.border, fontSize: dimensions.adultTitle },
});
