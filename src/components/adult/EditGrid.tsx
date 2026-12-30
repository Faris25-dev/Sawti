import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { GridSize } from '../../domain/types';
import type { BoardSquare, BoardWord } from '../../domain/view';
import { adultCopy } from '../../strings/ar';
import { colors, dimensions } from '../../theme/tokens';
import { WordPicture } from '../WordPicture';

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
  /** Small squares for a preview. */
  small?: boolean;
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
  small = false,
}: Props) {
  const words = new Map(
    squares.map(({ row, column, word }) => [`${row}:${column}`, word]),
  );
  const minimum = small ? dimensions.touchTarget : dimensions.squareMin;
  return (
    <View
      accessibilityLabel={label}
      style={[
        styles.grid,
        { minHeight: grid.rows * (minimum + dimensions.gap) - dimensions.gap },
      ]}
    >
      {count(grid.rows).map((row) => (
        <View key={row} style={styles.row}>
          {count(grid.columns).map((column) => {
            const word = words.get(`${row}:${column}`);
            const square = { row, column };
            const chosen = same(square, selected) || same(square, target);
            return (
              <Pressable
                key={column}
                disabled={!onSquare}
                onPress={() => onSquare?.(square, word)}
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
                  word ? { borderColor: colors[word.type] } : styles.empty,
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
                      <Text style={styles.text}>
                        {word.hidden ? `${word.text} (${adultCopy.hidden})` : word.text}
                      </Text>
                    )}
                  </>
                ) : onSquare ? (
                  <Text style={styles.plus}>+</Text>
                ) : null}
              </Pressable>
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
