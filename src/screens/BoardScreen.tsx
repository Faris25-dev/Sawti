import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Dialog } from '../components/adult/Dialog';
import { RestoreBackup } from '../components/adult/RestoreBackup';
import { ControlButton } from '../components/ControlButton';
import { FolderRow } from '../components/FolderRow';
import { HoldButton } from '../components/HoldButton';
import { LargeSentence } from '../components/LargeSentence';
import { ListenerSwitch } from '../components/ListenerSwitch';
import { SentenceBar } from '../components/SentenceBar';
import type { TileSquare, TileWord } from '../components/tileWord';
import { WordGrid } from '../components/WordGrid';
import { bodyPageId, phrasesPageId } from '../data/pages';
import type { Page } from '../domain/types';
import type { BoardSquare, BoardWord, PhraseView } from '../domain/view';
import { speak, voiceFor, stop, type SpeechRequest } from '../speech/speech';
import { sawti, useSawti } from '../storage/sawti';
import { adultCopy, boardCopy } from '../strings/ar';
import { previewFrameSpace } from '../theme/previewFrame';
import { colors, dimensions, phoneLayout, tabletLayout } from '../theme/tokens';
import { AdultScreen } from './adult/AdultScreen';
import { BodyScreen } from './BodyScreen';
import { folderName, moreFolder } from './folderNames';
import { MoreScreen } from './MoreScreen';
import { PageScreen } from './PageScreen';
import { addPhrases } from './phrasesPage';
import { TypingScreen } from './TypingScreen';

/** Time to see the pressed square before its page opens (B4, B6). */
const pageDelay = 700;
const doubleTapTime = 400;

type Place =
  | { name: 'board' | 'more' | 'typing' | 'adult' }
  | { name: 'page'; pageId: string };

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
  const { board, settings, profile, quickPhrases, painPhrases, onlineVoiceAllowed, firstOpen, backup } =
    useSawti();
  const window = useWindowDimensions();
  const [space, setSpace] = useState({ width: window.width, height: window.height });
  const layout =
    Math.min(space.width, space.height) >= dimensions.tabletShortSide
      ? tabletLayout
      : phoneLayout;

  const [view, setView] = useState<Place>(boardView);
  const [sentence, setSentence] = useState<readonly TileWord[]>([]);
  const [hinting, setHinting] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [speechFailed, setSpeechFailed] = useState(false);
  const [typed, setTyped] = useState('');
  const [revealing, setRevealing] = useState(false);
  const [boardArea, setBoardArea] = useState({ width: 0, height: 0 });
  const [largeText, setLargeText] = useState<string | null>(null);
  const latestRequest = useRef<object | null>(null);
  const opening = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const revealTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastTap = useRef({ id: '', time: 0 });

  const show = (next: Place) => {
    clearTimeout(opening.current);
    setView(next);
  };

  /** Hidden words come back for a moment, then hide by themselves (S7). */
  const showAll = () => {
    setRevealing(true);
    clearTimeout(revealTimer.current);
    revealTimer.current = setTimeout(() => setRevealing(false), dimensions.revealTime);
    show(boardView);
  };

  // Another profile has its own folders and its own conversation.
  useEffect(() => {
    clearTimeout(opening.current);
    setView((now) => (now.name === 'adult' ? now : boardView));
    setSentence([]);
    setTyped('');
  }, [profile.id]);
  useEffect(
    () => () => {
      clearTimeout(opening.current);
      clearTimeout(revealTimer.current);
    },
    [],
  );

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
        voice: voiceFor(profile),
        volume: settings.volume,
        speed: settings.speed,
        onlineAllowed: onlineVoiceAllowed,
        wholeSentence: settings.speakSentence === 'whole',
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

  /** The folder says its name while it opens (B20). It is not in the sentence. */
  const openFolder = (folder: Pick<Page, 'id' | 'title'>, next: Place) => {
    show(next);
    if (settings.speakOn === 'everyTap') say([folderName(folder)]);
  };
  const openPage = (page: Page) => openFolder(page, { name: 'page', pageId: page.id });

  const sayPhrase = (phrase: PhraseView, squareId: string) =>
    say([phrase], { squareId, showIfSilent: phrase.text });

  // Typed text uses the same voice, volume and speed as the squares (B5).
  const typedWord = (): TileWord => ({
    symbolId: 'typed',
    text: typed.trim(),
    spoken: typed.trim(),
    type: 'social',
    hidden: false,
    opensPage: null,
    joinsSentence: true,
  });

  const clearAll = () => {
    setSentence([]);
    setSpeechFailed(false);
  };

  // Words ------------------------------------------------------------------

  /** A word with no page, or an empty page, must not lead to a blank screen. */
  const hasWords = (pageId: string) => {
    const found = sawti.page(pageId);
    if (!found || found.page.hidden) return false;
    if (pageId === bodyPageId) return painPhrases.length > 0;
    return (
      found.screens.some((squares) => squares.length > 0) ||
      (pageId === phrasesPageId && quickPhrases.some((phrase) => !phrase.hidden))
    );
  };

  const reveal = <Word extends { hidden: boolean }>(word: Word) =>
    revealing && word.hidden ? { ...word, hidden: false, revealed: true } : word;
  const tileWord = (word: BoardWord): TileWord => ({
    ...reveal(word),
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
    if (view.name === 'more') {
      return (
        <MoreScreen
          folders={board.folders.more}
          layout={layout}
          fullColour={settings.fullColour}
          onPage={openPage}
          onBack={() => show(boardView)}
        />
      );
    }
    if (view.name === 'typing') {
      return (
        <TypingScreen
          text={typed}
          layout={layout}
          onText={setTyped}
          onSpeak={() => say([typedWord()], { showIfSilent: typed.trim() })}
          onAdd={() => {
            setSentence((current) => [...current, typedWord()]);
            setTyped('');
          }}
          onKeep={() => void sawti.addPhrase({ text: typed.trim() })}
          kept={quickPhrases.some((phrase) => phrase.text === typed.trim())}
          onBack={() => show(boardView)}
        />
      );
    }
    if (!page) return null;
    if (page.page.id === bodyPageId) {
      return (
        <BodyScreen
          title={page.page.title}
          phrases={painPhrases}
          beside={space.width > space.height}
          layout={layout}
          settings={settings}
          speakingId={speakingId}
          onPhrase={sayPhrase}
          onBack={() => show(boardView)}
        />
      );
    }
    const words = page.screens.map((squares) => squares.map(tileSquare));
    return (
      <PageScreen
        key={page.page.id}
        title={page.page.title}
        grid={page.grid}
        screens={
          page.page.id === phrasesPageId
            ? addPhrases(
                words,
                quickPhrases.map((phrase) => ({
                  ...reveal(phrase),
                  type: 'social',
                  opensPage: null,
                  joinsSentence: false,
                })),
                page.grid,
                settings.folderOverflow === 'basic',
              )
            : words
        }
        {...grid}
        onBack={() => show(boardView)}
      />
    );
  };

  const drawBoard = () => (
    <>
      <View
        style={styles.board}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          setBoardArea({ width, height });
        }}
      >
        <WordGrid
          grid={board.grid}
          squares={board.squares.map(tileSquare)}
          label={boardCopy.mainBoard}
          {...grid}
        />
      </View>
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
        more={board.folders.more.length > 0}
        layout={layout}
        fullColour={settings.fullColour}
        onPage={openPage}
        onMore={() => openFolder(moreFolder, { name: 'more' })}
        onTyping={() => show({ name: 'typing' })}
      />
    </>
  );

  const settingsButton = (
    <HoldButton
      label={boardCopy.settings}
      hint={boardCopy.holdHint}
      onHint={setHinting}
      icon="settings"
      iconOnly={!layout.wide}
      layout={layout}
      width={layout.wide ? layout.controlWidth : layout.turnWidth}
      onHeld={() => {
        void stop();
        latestRequest.current = null;
        setSpeakingId(null);
        setRevealing(false);
        setHinting(false);
        show({ name: 'adult' });
      }}
    />
  );

  if (view.name === 'adult') {
    return (
      <View style={[styles.screen, previewFrameSpace(window.width, window.height)]}>
        <AdultScreen boardArea={boardArea} onClose={() => show(boardView)} onShowAll={showAll} />
      </View>
    );
  }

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
          stacked={space.width < dimensions.wideSentenceBar}
          settingsButton={settingsButton}
          hint={hinting ? boardCopy.holdHint : null}
        >
          <ListenerSwitch
            listener={profile.listener}
            layout={layout}
            onChange={(listener) => void sawti.updateProfile({ listener })}
          />
        </SentenceBar>
        {drawPage() ?? drawBoard()}
      </ScrollView>
      {/* The first time only: start new, or bring back a copy (S10). */}
      {firstOpen && backup.supported ? (
        <Dialog
          title={adultCopy.firstOpen}
          cancelLabel={adultCopy.startNew}
          onClose={() => void sawti.updateSettings({})}
        >
          <RestoreBackup />
        </Dialog>
      ) : null}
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
  board: { flexGrow: 1, flexShrink: 0 },
  content: { flexGrow: 1, gap: dimensions.gap },
  urgentRow: { height: dimensions.urgentRowHeight },
});
