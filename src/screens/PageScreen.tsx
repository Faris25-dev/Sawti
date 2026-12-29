import { BackRow } from '../components/BackRow';
import type { TileSquare, TileWord } from '../components/tileWord';
import { WordGrid } from '../components/WordGrid';
import type { GridSize, ProfileSettings } from '../domain/types';
import type { Layout } from '../theme/tokens';

type Props = {
  title: string;
  grid: GridSize;
  squares: readonly TileSquare[];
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
  squares,
  layout,
  settings,
  speakingId,
  onWord,
  onBack,
}: Props) {
  return (
    <>
      <WordGrid
        grid={grid}
        squares={squares}
        layout={layout}
        settings={settings}
        speakingId={speakingId}
        onWord={onWord}
        label={title}
      />
      <BackRow title={title} layout={layout} onBack={onBack} />
    </>
  );
}
