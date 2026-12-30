import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { BackRow } from '../components/BackRow';
import type { TileSquare, TileWord } from '../components/tileWord';
import { WordGrid } from '../components/WordGrid';
import type { GridSize, ProfileSettings } from '../domain/types';
import { dimensions, type Layout } from '../theme/tokens';

type Props = {
  title: string;
  grid: GridSize;
  /** One list of squares for each screen of the folder (W12). */
  screens: readonly (readonly TileSquare[])[];
  layout: Layout;
  settings: ProfileSettings;
  speakingId: string | null;
  onWord: (word: TileWord) => void;
  onBack: () => void;
};

/** A folder: its words where the board was, and one way back (D2). */
export function PageScreen({
  title,
  grid,
  screens,
  layout,
  settings,
  speakingId,
  onWord,
  onBack,
}: Props) {
  const [wanted, setScreen] = useState(0);
  const [height, setHeight] = useState(0);
  const screen = Math.min(wanted, Math.max(0, screens.length - 1));
  const words = { grid, layout, speakingId, onWord, label: title };

  if (settings.folderOverflow === 'scroll' && screens.length > 1) {
    return (
      <>
        <View
          style={[styles.area, { minHeight: grid.rows * dimensions.squareMin }]}
          onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
        >
          <ScrollView style={StyleSheet.absoluteFill} contentContainerStyle={styles.list}>
            {screens.map((squares, index) => (
              <View key={index} style={{ height }}>
                <WordGrid
                  {...words}
                  squares={squares}
                  // A touch that starts a scroll must not speak.
                  settings={
                    settings.touch === 'press'
                      ? { ...settings, touch: 'release' }
                      : settings
                  }
                />
              </View>
            ))}
          </ScrollView>
        </View>
        <BackRow title={title} layout={layout} onBack={onBack} />
      </>
    );
  }
  return (
    <>
      <WordGrid
        // A new screen starts fresh, so no pressed square stays behind.
        key={screen}
        {...words}
        squares={screens[screen] ?? []}
        settings={settings}
      />
      <BackRow
        title={title}
        layout={layout}
        onBack={onBack}
        turn={
          screens.length > 1
            ? { screen, screens: screens.length, onScreen: setScreen }
            : undefined
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  area: { flex: 1 },
  list: { gap: dimensions.gap },
});
