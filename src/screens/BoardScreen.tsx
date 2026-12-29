import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { FolderRow } from '../components/FolderRow';
import { LargeSentence } from '../components/LargeSentence';
import { ListenerSwitch } from '../components/ListenerSwitch';
import { SentenceBar } from '../components/SentenceBar';
import type { TileSquare, TileWord } from '../components/tileWord';
import { WordGrid } from '../components/WordGrid';
import type { BoardSquare, BoardWord } from '../domain/view';
import { speak, type SpeechRequest } from '../speech/speech';
import { sawti, useSawti } from '../storage/sawti';
import { boardCopy } from '../strings/ar';
import { previewFrameSpace } from '../theme/previewFrame';
import { colors, dimensions, phoneLayout, tabletLayout } from '../theme/tokens';
import { PageScreen } from './PageScreen';
import { addPhrases } from './phrasesPage';

const phrasesPageId = 'phrases';
/** Time to see the pressed square before its page opens (B4, B6). */
const pageDelay = 700;
const doubleTapTime = 400;

type Place = { name: 'board' } | { name: 'page'; pageId: string };

const boardView: Place = { name: 'board' };

export function BoardScreen() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <Board />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function Board() {
  const { board, settings, profile, quickPhrases, onlineVoiceAllowed } = useSawti();
  const window = useWindowDimensions();
  const [space, setSpace] = useState({ width: window.width, height: window.height });
  const layout =
    Math.min(space.width, space.height) >= dimensions.tabletShortSide
      ? tabletLayout
      : phoneLayout;

  const [view, setView] = useState<Place>(boardView);
  const [sentence, setSentence] = useState<readonly TileWord[]>([]);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [speechFailed, setSpeechFailed] = useState(false);
  const [largeText, setLargeText] = useState<string | null>(null);
  const latestRequest = useRef<object | null>(null);
  const opening = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastTap = useRef({ id: '', time: 0 });

  const show = (next: Place) => {
    clearTimeout(opening.current);
    setView(next);
  };

  // Another profile has its own folders and its own conversation.
  useEffect(() => {
    clearTimeout(opening.current);
    setView(boardView);
    setSentence([]);
  }, [profile.id]);
  useEffect(() => () => clearTimeout(opening.current), []);

  // Speaking ---------------------------------------------------------------

  const say = (
    words: SpeechRequest['words'],
    options: { squareId?: string; showIfSilent?: string } = {},
  ) => {
    const request = {};
    latestRequest.current = request;
    setSpeechFailed(false);
    setSpeakingId(options.squareId ?? null);
    const finish = (failed: boolean) => {
      if (latestRequest.current !== request) return; // A newer tap took over.
      setSpeakingId(null);
      setSpeechFailed(failed);
      if (failed && options.showIfSilent) setLargeText(options.showIfSilent);
    };
    void speak(
      {
        words,
        dialect: profile.dialect,
        volume: settings.volume,
        speed: settings.speed,
        onlineAllowed: onlineVoiceAllowed,
      },
      { onEnd: () => finish(false), onError: () => finish(true) },
    );
  };

  const pressWord = (word: TileWord) => {
    const now = Date.now();
    const repeated =
      lastTap.current.id === word.symbolId &&
      now - lastTap.current.time < doubleTapTime;
    lastTap.current = { id: word.symbolId, time: now };
    if (settings.ignoreDoubleTaps && repeated) return;

    clearTimeout(opening.current);
    if (word.joinsSentence) setSentence((current) => [...current, word]);
    if (!word.joinsSentence) {
      say([word], { squareId: word.symbolId, showIfSilent: word.text });
    } else if (settings.speakOn === 'everyTap') {
      say([word], { squareId: word.symbolId });
    }

    const { opensPage } = word;
    if (opensPage) {
      opening.current = setTimeout(
        () => setView({ name: 'page', pageId: opensPage }),
        pageDelay,
      );
    } else if (view.name === 'page' && settings.afterWord === 'return') {
      setView(boardView);
    }
  };

  const clearAll = () => {
    setSentence([]);
    setSpeechFailed(false);
  };

  // Words ------------------------------------------------------------------

  /** A word with no page, or an empty page, must not lead to a blank screen. */
  const hasWords = (pageId: string) =>
    (sawti.page(pageId)?.screens ?? []).some((squares) => squares.length > 0) ||
    (pageId === phrasesPageId &&
      sawti.page(pageId) !== null &&
      quickPhrases.some((phrase) => !phrase.hidden));

  const tileWord = (word: BoardWord): TileWord => ({
    ...word,
    opensPage: word.opensPage && hasWords(word.opensPage) ? word.opensPage : null,
    joinsSentence: true,
  });
  const tileSquare = (square: BoardSquare): TileSquare => ({
    ...square,
    word: tileWord(square.word),
  });

  // Drawing ----------------------------------------------------------------

  const grid = { layout, settings, speakingId, onWord: pressWord };
  const page = view.name === 'page' ? sawti.page(view.pageId) : null;

  const drawPage = () => {
    if (!page) return null;
    const words = page.screens.map((squares) => squares.map(tileSquare));
    return (
      <PageScreen
        key={page.page.id}
        title={page.page.title}
        grid={page.grid}
        squares={
          (page.page.id === phrasesPageId
            ? addPhrases(
                words,
                quickPhrases.map((phrase) => ({
                  ...phrase,
                  type: 'social',
                  opensPage: null,
                  joinsSentence: false,
                })),
                page.grid,
                settings.folderOverflow === 'basic',
              )
            : words
          )[0] ?? []
        }
        {...grid}
        onBack={() => show(boardView)}
      />
    );
  };

  const drawBoard = () => (
    <>
      <WordGrid
        grid={board.grid}
        squares={board.squares.map(tileSquare)}
        label={boardCopy.mainBoard}
        {...grid}
      />
      {board.urgentRow.length > 0 ? (
        <View style={styles.urgentRow}>
          <WordGrid
            grid={{ columns: board.urgentRow.length, rows: 1 }}
            squares={board.urgentRow.map((word, index) => ({
              row: 1,
              column: index + 1,
              word: tileWord(word),
            }))}
            label={boardCopy.urgent}
            {...grid}
          />
        </View>
      ) : null}
      <FolderRow
        shown={board.folders.shown}
        layout={layout}
        fullColour={settings.fullColour}
        onPage={(pageId) => show({ name: 'page', pageId })}
      />
    </>
  );

  return (
    <View style={[styles.screen, previewFrameSpace(window.width, window.height)]}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[styles.content, { padding: layout.padding }]}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          setSpace({ width, height });
        }}
        keyboardShouldPersistTaps="handled"
      >
        <SentenceBar
          sentence={sentence}
          speechFailed={speechFailed}
          layout={layout}
          onSpeak={() =>
            say(sentence, {
              showIfSilent: sentence.map((word) => word.text).join(' '),
            })
          }
          onUndo={() => setSentence((current) => current.slice(0, -1))}
          onClear={clearAll}
        >
          <ListenerSwitch
            listener={profile.listener}
            layout={layout}
            onChange={(listener) => void sawti.updateProfile({ listener })}
          />
        </SentenceBar>
        {drawPage() ?? drawBoard()}
      </ScrollView>
      {largeText === null ? null : (
        <LargeSentence
          text={largeText}
          layout={layout}
          onClose={() => setLargeText(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  content: { flexGrow: 1, gap: dimensions.gap },
  urgentRow: { height: dimensions.urgentRowHeight },
});
