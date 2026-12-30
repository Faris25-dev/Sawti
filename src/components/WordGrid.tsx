import { StyleSheet, View } from 'react-native';
import type { GridSize, ProfileSettings } from '../domain/types';
import { dimensions, type Layout } from '../theme/tokens';
import { SymbolTile } from './SymbolTile';
import type { TileSquare, TileWord } from './tileWord';

type Props = {
  grid: GridSize;
  squares: readonly TileSquare[];
  layout: Layout;
  settings: ProfileSettings;
  /** The word that is speaking now. */
  speakingId: string | null;
  onWord: (word: TileWord) => void;
  label: string;
};

const count = (length: number) => Array.from({ length }, (_, index) => index + 1);

/** Any board or folder, drawn from its columns and rows (C5). */
export function WordGrid({
  grid,
  squares,
  layout,
  settings,
  speakingId,
  onWord,
  label,
}: Props) {
  const words = new Map(
    squares.map(({ row, column, word }) => [`${row}:${column}`, word]),
  );
  return (
    <View
      accessibilityLabel={label}
      style={[
        styles.grid,
        {
          minHeight:
            grid.rows * (dimensions.squareMin + dimensions.gap) - dimensions.gap,
        },
      ]}
    >
      {count(grid.rows).map((row) => (
        <View key={row} style={styles.row}>
          {/* Column 1 is the right-most, and rows run right to left. */}
          {count(grid.columns).map((column) => {
            const word = words.get(`${row}:${column}`);
            return (
              <View key={column} style={styles.square}>
                {/* A hidden word leaves its space empty (W5). */}
                {word && !word.hidden ? (
                  <SymbolTile
                    word={word}
                    layout={layout}
                    settings={settings}
                    speaking={speakingId === word.symbolId}
                    onPress={() => onWord(word)}
                  />
                ) : null}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flex: 1, flexShrink: 0, gap: dimensions.gap },
  row: { flex: 1, flexDirection: 'row', gap: dimensions.gap },
  square: { flex: 1, minHeight: dimensions.squareMin },
});
