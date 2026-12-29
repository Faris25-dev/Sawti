import { useMemo, useState } from 'react';
import { Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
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
  const { width, height } = useWindowDimensions();
  const [orientation] = useState<Orientation>(() => defaultOrientationForScreen(width, height));
  const [listener, setListener] = useState<Listener>('man');
  const [sentence, setSentence] = useState<SentenceWord[]>([]);
  const [speechError, setSpeechError] = useState(false);
  const [speakingSymbolId, setSpeakingSymbolId] = useState<string | null>(null);
  const rows = useMemo(() => getMainBoardRows(mainBoard, orientation), [orientation]);
  const isTablet = Math.min(width, height) >= 600;
  const columns = rows[0]?.length ?? 4;
  const topInset = Platform.OS === 'web' ? dimensions.webTopInset : dimensions.nativeTopInset;
  const bottomInset = Platform.OS === 'web' ? dimensions.webBottomInset : dimensions.nativeBottomInset;
  const controlsHeight = isTablet ? dimensions.tabletControlsHeight : dimensions.phoneControlsHeight;
  const boardHeight = Math.max(
    dimensions.tileMinWidth * rows.length + dimensions.boardGap * (rows.length - 1),
    height - topInset - bottomInset - dimensions.composerMinHeight - controlsHeight -
      dimensions.screenGap * 2 - dimensions.boardGap * (rows.length - 1),
  );
  const tileSize = Math.max(
    dimensions.tileMinWidth,
    Math.floor(Math.min(
      (width - dimensions.pageInset * 2 - dimensions.boardGap * (columns - 1)) / columns,
      boardHeight / rows.length,
    )),
  );
  const boardWidth = tileSize * columns + dimensions.boardGap * (columns - 1);
  const composed = sentenceText(sentence);

  const say = (text: string, symbolId?: string) => {
    setSpeechError(false);
    setSpeakingSymbolId(symbolId ?? null);
    void speak(text, {
      onError: () => {
        setSpeakingSymbolId(null);
        setSpeechError(true);
      },
      onEnd: () => setSpeakingSymbolId(null),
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
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.screenContent}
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
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  screenContent: {
    flexGrow: 1,
    alignItems: 'stretch',
    paddingHorizontal: dimensions.pageInset,
    paddingTop: Platform.OS === 'web' ? dimensions.webTopInset : dimensions.nativeTopInset,
    paddingBottom: Platform.OS === 'web' ? dimensions.webBottomInset : dimensions.nativeBottomInset,
    gap: dimensions.screenGap,
  },
  board: { flexGrow: dimensions.fill, alignSelf: 'center', justifyContent: 'center', gap: dimensions.boardGap },
  row: { flexDirection: 'row', gap: dimensions.boardGap },
});
