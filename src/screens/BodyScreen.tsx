import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BackRow } from '../components/BackRow';
import { BodyPicture } from '../components/BodyPicture';
import type { TileSquare, TileWord } from '../components/tileWord';
import { WordGrid } from '../components/WordGrid';
import { amounts, bodyParts, painPhraseId, type Amount } from '../data/bodyParts';
import type { ProfileSettings } from '../domain/types';
import type { PhraseView } from '../domain/view';
import { bodyCopy } from '../strings/ar';
import { dimensions, type Layout } from '../theme/tokens';

type Props = {
  title: string;
  phrases: readonly PhraseView[];
  /** The body stands beside the squares on a wide screen, or above them. */
  beside: boolean;
  layout: Layout;
  settings: ProfileSettings;
  speakingId: string | null;
  /** Speaks a full stored sentence (B13). It does not join the sentence bar. */
  onPhrase: (phrase: PhraseView, squareId: string) => void;
  onBack: () => void;
};

const grid = { columns: 4, rows: 3 };
const names = Object.fromEntries(bodyParts.map(({ id, name }) => [id, name]));

/** "Where does it hurt": a part, then a little or a lot (B12 to B15). */
export function BodyScreen({
  title,
  phrases,
  beside,
  layout,
  settings,
  speakingId,
  onPhrase,
  onBack,
}: Props) {
  const [chosen, setChosen] = useState<string | null>(null);

  const say = (partId: string, amount?: Amount) => {
    const id = painPhraseId(partId, amount);
    const phrase = phrases.find((item) => item.symbolId === id);
    if (phrase) onPhrase(phrase, amount ?? partId);
  };
  const choose = (partId: string) => {
    setChosen(partId);
    say(partId);
  };

  const tile = (
    id: string,
    name: string,
    index: number,
    type: TileWord['type'],
    hidden = false,
  ): TileSquare => ({
    row: Math.floor(index / grid.columns) + 1,
    column: (index % grid.columns) + 1,
    word: {
      symbolId: id,
      text: name,
      spoken: name,
      type,
      hidden,
      opensPage: null,
      joinsSentence: false,
    },
  });

  return (
    <>
      <View style={[styles.page, beside && styles.beside]}>
        <View style={beside ? styles.squares : styles.squaresBelow}>
          <WordGrid
            grid={grid}
            squares={[
              ...bodyParts.map(({ id, name }, index) => tile(id, name, index, 'refuse')),
              // They come after a part, and their places wait for them.
              ...amounts.map(({ id, name }, index) =>
                tile(id, name, bodyParts.length + index, 'describe', chosen === null),
              ),
            ]}
            layout={layout}
            settings={settings}
            speakingId={speakingId}
            onWord={({ symbolId }) => {
              const amount = amounts.find(({ id }) => id === symbolId);
              if (!amount) choose(symbolId);
              else if (chosen) say(chosen, amount.id);
            }}
            label={bodyCopy.parts}
          />
        </View>
        <BodyPicture chosen={chosen} names={names} onPart={choose} />
      </View>
      <BackRow title={title} layout={layout} onBack={onBack} />
    </>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    flexShrink: 0,
    flexDirection: 'column-reverse',
    gap: dimensions.gap,
  },
  beside: { flexDirection: 'row' },
  squares: { flex: 1.5 },
  squaresBelow: { flex: 1 },
});
