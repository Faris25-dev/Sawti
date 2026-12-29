import { useMemo, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  chooseWordForm,
  mainBoard,
  wordingForListener,
  type MainBoardSymbol,
} from '../data/mainBoard';
import { appendSentenceWord, clearSentence, defaultOrientationForScreen, getMainBoardRows, sentenceText, undoSentenceWord, type SentenceWord } from '../domain/communication';
import type { Listener, Orientation } from '../domain/preferences';
import { boardCopy } from '../strings/ar';
import { colors, dimensions } from '../theme/tokens';
import { speak } from '../speech/speech';
import { ListenerSwitch } from '../components/ListenerSwitch';
import { SentenceBar } from '../components/SentenceBar';
import { SymbolTile } from '../components/SymbolTile';

const colorForType: Record<MainBoardSymbol['type'], string> = {
  person: colors.person,
  verb: colors.verb,
  describe: colors.describe,
  thing: colors.thing,
  question: colors.question,
  refuse: colors.refuse,
  social: colors.social,
};

export function BoardScreen() {
  return (
    <SafeAreaProvider>
      <BoardScreenContent />
    </SafeAreaProvider>
  );
}

function BoardScreenContent() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [safeWidth, setSafeWidth] = useState(width);
  const [orientation] = useState<Orientation>(() => defaultOrientationForScreen(width, height));
  const [listener, setListener] = useState<Listener>('man');
  const [sentence, setSentence] = useState<SentenceWord[]>([]);
  const [speechError, setSpeechError] = useState(false);
  const [speakingSymbolId, setSpeakingSymbolId] = useState<string | null>(null);
  const latestSpeechRequest = useRef<object | null>(null);
  const rows = useMemo(() => getMainBoardRows(mainBoard, orientation), [orientation]);
  const isTablet = Math.min(safeWidth, height) >= dimensions.tabletShortSideMin;
  const columns = rows[0]?.length ?? dimensions.defaultBoardColumns;
  const minimumTopInset = Platform.OS === 'web' ? dimensions.webTopInset : dimensions.nativeTopInset;
  const minimumBottomInset = Platform.OS === 'web' ? dimensions.webBottomInset : dimensions.nativeBottomInset;
  const topInset = Math.max(minimumTopInset, insets.top);
  const bottomInset = Math.max(minimumBottomInset, insets.bottom);
  const additionalTopPadding = Math.max(dimensions.zero, minimumTopInset - insets.top);
  const additionalBottomPadding = Math.max(dimensions.zero, minimumBottomInset - insets.bottom);
  const controlsHeight = isTablet ? dimensions.tabletControlsHeight : dimensions.phoneControlsHeight;
  const boardHeight = Math.max(
    dimensions.tileMinWidth * rows.length + dimensions.boardGap * (rows.length - 1),
    height - topInset - bottomInset - dimensions.composerMinHeight - controlsHeight -
      dimensions.screenGap * dimensions.dimensionPairCount - dimensions.boardGap * (rows.length - 1),
  );
  const tileSize = Math.max(
    dimensions.tileMinWidth,
    Math.floor(Math.min(
      (safeWidth - dimensions.pageInset * dimensions.dimensionPairCount - dimensions.boardGap * (columns - 1)) / columns,
      boardHeight / rows.length,
    )),
  );
  const boardWidth = tileSize * columns + dimensions.boardGap * (columns - 1);
  const composed = sentenceText(sentence);

  const say = (text: string, symbolId?: string) => {
    const request = {};
    latestSpeechRequest.current = request;
    setSpeechError(false);
    setSpeakingSymbolId(symbolId ?? null);
    void speak(text, {
      onError: () => {
        if (latestSpeechRequest.current !== request) return;
        setSpeakingSymbolId(null);
        setSpeechError(true);
      },
      onEnd: () => {
        if (latestSpeechRequest.current === request) setSpeakingSymbolId(null);
      },
    });
  };

  const selectWord = (symbol: MainBoardSymbol) => {
    const selectedForm = chooseWordForm(symbol, {
      dialect: 'jo',
      speaker: 'masculine',
      listener,
    });
    setSentence((current) => appendSentenceWord(current, symbol, listener));
    say(selectedForm.spoken ?? selectedForm.text, symbol.id);
  };

  const undo = () => setSentence((current) => undoSentenceWord(current));
  const clear = () => {
    setSentence(clearSentence());
    setSpeechError(false);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.screenContent,
          { paddingTop: additionalTopPadding, paddingBottom: additionalBottomPadding },
        ]}
        onLayout={(event) => setSafeWidth(event.nativeEvent.layout.width)}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <SentenceBar
          composed={composed}
          sentenceLength={sentence.length}
          speechError={speechError}
          isTablet={isTablet}
          onSpeak={() => {
            if (composed) say(composed);
          }}
          onUndo={undo}
          onClear={clear}
        >
          <ListenerSwitch listener={listener} onChange={setListener} />
        </SentenceBar>

        <View
          style={[
            styles.board,
            {
              width: boardWidth,
              minHeight: tileSize * rows.length + dimensions.boardGap * (rows.length - 1),
            },
          ]}
          accessibilityLabel={boardCopy.mainBoard}
        >
          {rows.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.row}>
              {row.map((symbol) => (
                <SymbolTile
                  key={symbol.id}
                  symbol={symbol}
                  label={wordingForListener(symbol, listener)}
                  color={colorForType[symbol.type]}
                  tileSize={tileSize}
                  speaking={speakingSymbolId === symbol.id}
                  onPress={() => selectWord(symbol)}
                />
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  scroll: { flex: 1 },
  screenContent: {
    flexGrow: 1,
    alignItems: 'stretch',
    paddingHorizontal: dimensions.pageInset,
    gap: dimensions.screenGap,
  },
  board: { flexGrow: dimensions.fill, alignSelf: 'center', justifyContent: 'center', gap: dimensions.boardGap },
  row: { flexDirection: 'row', gap: dimensions.boardGap },
});
