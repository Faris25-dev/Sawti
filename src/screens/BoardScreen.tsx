import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  chooseWordForm,
  mainBoard,
  wordingForListener,
  type MainBoardSymbol,
} from '../data/mainBoard';
import { appendSentenceWord, clearSentence, getMainBoardRows, sentenceText, undoSentenceWord, type SentenceWord } from '../domain/communication';
import type { Listener } from '../domain/preferences';
import { boardCopy } from '../strings/ar';
import { colors, dimensions } from '../theme/tokens';
import { speak } from '../speech/speech';
import { BoardSymbolMark } from '../components/BoardSymbolMark';

const listenerOptions: { value: Listener; label: string }[] = [
  { value: 'man', label: boardCopy.listenerMan },
  { value: 'woman', label: boardCopy.listenerWoman },
  { value: 'group', label: boardCopy.listenerGroup },
];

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
  const [listener, setListener] = useState<Listener>('man');
  const [sentence, setSentence] = useState<SentenceWord[]>([]);
  const [speechError, setSpeechError] = useState(false);
  const [speakingSymbolId, setSpeakingSymbolId] = useState<string | null>(null);
  const rows = useMemo(() => getMainBoardRows(mainBoard), []);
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
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.brandMark}><View style={styles.brandDot} /><View style={styles.brandLine} /></View>
        <Text style={styles.title}>{boardCopy.title}</Text>
      </View>

      <View style={styles.composer} accessibilityRole="summary">
        <View style={styles.composerTop}>
          <Text style={styles.composerCaption}>{boardCopy.mainBoard}</Text>
          {sentence.length > 0 ? (
            <Text style={styles.wordCount}>{sentence.length}</Text>
          ) : null}
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sentenceScroll}
          accessibilityLabel={composed || boardCopy.sentenceEmpty}
        >
          {sentence.length > 0 ? (
            <Text style={styles.sentence}>{composed}</Text>
          ) : (
            <Text style={styles.emptySentence}>{boardCopy.sentenceEmpty}</Text>
          )}
        </ScrollView>
        <Text style={styles.voiceNote}>{boardCopy.speechVoiceNote}</Text>
        {speechError ? <Text style={styles.error}>{boardCopy.speechUnavailable}</Text> : null}
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={() => composed && say(composed)}
          accessibilityRole="button"
          accessibilityLabel={boardCopy.speak}
          accessibilityState={{ disabled: sentence.length === 0 }}
          disabled={sentence.length === 0}
          style={({ pressed }) => [styles.speakButton, sentence.length === 0 && styles.disabledButton, pressed && styles.actionPressed]}
        >
          <View style={styles.soundIcon}><View style={styles.soundCore} /><View style={styles.soundWave} /></View>
          <Text style={styles.speakText}>{boardCopy.speak}</Text>
        </Pressable>
        <Pressable
          onPress={undo}
          accessibilityRole="button"
          accessibilityLabel={boardCopy.undo}
          accessibilityState={{ disabled: sentence.length === 0 }}
          disabled={sentence.length === 0}
          style={({ pressed }) => [styles.secondaryButton, sentence.length === 0 && styles.disabledButton, pressed && styles.actionPressed]}
        >
          <View style={styles.undoMark}><View style={styles.undoArrow} /><View style={styles.undoArc} /></View>
          <Text style={styles.secondaryText}>{boardCopy.undo}</Text>
        </Pressable>
        <Pressable
          onPress={clear}
          accessibilityRole="button"
          accessibilityLabel={boardCopy.clear}
          accessibilityState={{ disabled: sentence.length === 0 }}
          disabled={sentence.length === 0}
          style={({ pressed }) => [styles.secondaryButton, sentence.length === 0 && styles.disabledButton, pressed && styles.actionPressed]}
        >
          <View style={styles.clearMark}><View style={styles.clearLine} /><View style={styles.clearLine} /></View>
          <Text style={styles.secondaryText}>{boardCopy.clear}</Text>
        </Pressable>
      </View>

      <View style={styles.listenerArea}>
        <Text style={styles.listenerLabel}>{boardCopy.listener}</Text>
        <View style={styles.listenerOptions}>
          {listenerOptions.map((option) => {
            const selected = listener === option.value;
            return (
              <Pressable
                key={option.value}
                onPress={() => setListener(option.value)}
                accessibilityRole="radio"
                accessibilityLabel={option.label}
                accessibilityState={{ selected }}
                style={[styles.listenerButton, selected && styles.listenerSelected]}
              >
                <View style={[styles.listenerIndicator, selected && styles.listenerIndicatorOn]} />
                <Text style={[styles.listenerText, selected && styles.listenerTextOn]}>{option.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.board} accessibilityLabel={boardCopy.mainBoard}>
        {rows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((symbol) => (
              <Pressable
                key={symbol.id}
                onPress={() => selectWord(symbol)}
                accessibilityRole="button"
                accessibilityLabel={wordingForListener(symbol, listener)}
                style={({ pressed }) => [
                  styles.tile,
                  { borderColor: colorForType[symbol.type] },
                  symbol.urgent && styles.urgentTile,
                  speakingSymbolId === symbol.id && styles.speakingTile,
                  pressed && styles.tilePressed,
                ]}
              >
                <BoardSymbolMark symbol={symbol} color={colorForType[symbol.type]} />
                <Text numberOfLines={2} style={styles.tileText}>
                  {wordingForListener(symbol, listener)}
                </Text>
              </Pressable>
            ))}
          </View>
        ))}
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page, paddingHorizontal: dimensions.pageInset, paddingTop: Platform.OS === 'web' ? dimensions.screenTopInset : dimensions.nativeTopInset, paddingBottom: dimensions.screenBottomInset, gap: dimensions.screenGap },
  header: { height: dimensions.headerHeight, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: dimensions.listenerGap },
  title: { color: colors.heading, fontSize: dimensions.titleSize, fontWeight: '800', letterSpacing: dimensions.titleLetterSpacing },
  brandMark: { width: dimensions.brandMarkSize, height: dimensions.brandMarkSize, borderRadius: dimensions.tileRadius, backgroundColor: colors.active, alignItems: 'center', justifyContent: 'center', gap: dimensions.brandMarkGap },
  brandDot: { width: dimensions.brandDotSize, height: dimensions.brandDotSize, borderRadius: dimensions.brandDotSize, backgroundColor: colors.surface },
  brandLine: { width: dimensions.brandLineWidth, height: dimensions.brandLineHeight, borderRadius: dimensions.brandLineHeight, backgroundColor: colors.surface },
  composer: { minHeight: dimensions.composerMinHeight, borderRadius: dimensions.composerRadius, paddingHorizontal: dimensions.composerHorizontalPadding, paddingVertical: dimensions.composerVerticalPadding, backgroundColor: colors.surface, borderWidth: dimensions.hairlineWidth, borderColor: colors.border, justifyContent: 'space-between' },
  composerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  composerCaption: { fontSize: dimensions.tinyTextSize, fontWeight: '700', color: colors.body },
  wordCount: { fontSize: dimensions.tinyTextSize, fontWeight: '700', color: colors.active, backgroundColor: colors.activeSoft, overflow: 'hidden', borderRadius: dimensions.wordCountRadius, paddingHorizontal: dimensions.wordCountPaddingHorizontal, paddingVertical: dimensions.wordCountPaddingVertical },
  sentenceScroll: { flexGrow: 1, justifyContent: 'center' },
  sentence: { fontSize: dimensions.sentenceTextSize, lineHeight: dimensions.sentenceLineHeight, fontWeight: '700', color: colors.heading, textAlign: 'auto', writingDirection: 'rtl' },
  emptySentence: { fontSize: dimensions.sentenceEmptyTextSize, color: colors.body, textAlign: 'auto', writingDirection: 'rtl' },
  voiceNote: { fontSize: dimensions.tinyTextSize, color: colors.body, textAlign: 'auto', writingDirection: 'rtl' },
  error: { fontSize: dimensions.tinyTextSize, color: colors.refuse, textAlign: 'auto', writingDirection: 'rtl' },
  listenerArea: { minHeight: dimensions.listenerAreaMinHeight, flexDirection: 'row', alignItems: 'center', gap: dimensions.listenerGap },
  listenerLabel: { fontSize: dimensions.smallTextSize, color: colors.body, fontWeight: '700' },
  listenerOptions: { flex: 1, flexDirection: 'row', gap: dimensions.listenerOptionsGap },
  listenerButton: { flex: dimensions.fill, minHeight: dimensions.listenerButtonMinHeight, borderRadius: dimensions.listenerButtonRadius, borderWidth: dimensions.hairlineWidth, borderColor: colors.border, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: dimensions.listenerOptionsGap, paddingHorizontal: dimensions.tileHorizontalPadding },
  listenerSelected: { backgroundColor: colors.activeSoft, borderColor: colors.active, borderWidth: dimensions.selectedBorderWidth },
  listenerIndicator: { width: dimensions.listenerIndicatorSize, height: dimensions.listenerIndicatorSize, borderRadius: dimensions.listenerIndicatorSize, borderWidth: dimensions.controlBorderWidth, borderColor: colors.body },
  listenerIndicatorOn: { backgroundColor: colors.active, borderColor: colors.active },
  listenerText: { fontSize: dimensions.controlLabelSize, fontWeight: '600', color: colors.body },
  listenerTextOn: { color: colors.active, fontWeight: '800' },
  board: { flex: dimensions.fill, minHeight: dimensions.zero, gap: dimensions.boardGap },
  row: { flex: dimensions.fill, flexDirection: 'row', gap: dimensions.boardGap },
  tile: { flex: dimensions.fill, minWidth: dimensions.tileMinWidth, minHeight: dimensions.touchTarget, backgroundColor: colors.surface, borderWidth: dimensions.tileBorderWidth, borderRadius: dimensions.tileRadius, alignItems: 'center', justifyContent: 'center', gap: dimensions.markGap, paddingHorizontal: dimensions.tileHorizontalPadding, paddingVertical: dimensions.tileVerticalPadding },
  urgentTile: { backgroundColor: colors.urgentSurface, borderWidth: dimensions.urgentTileBorderWidth },
  tilePressed: { transform: [{ scale: dimensions.pressedScale }], backgroundColor: colors.activeSoft },
  speakingTile: { borderColor: colors.active, borderWidth: dimensions.tileActionBorderWidth },
  tileText: { color: colors.heading, fontSize: dimensions.tileLabelSize, lineHeight: dimensions.tileTextLineHeight, fontWeight: '700', textAlign: 'center', width: '100%' },
  actions: { height: dimensions.actionsHeight, flexDirection: 'row', gap: dimensions.actionGap },
  speakButton: { flex: dimensions.speakButtonFlex, flexDirection: 'row', gap: dimensions.actionGap, alignItems: 'center', justifyContent: 'center', borderRadius: dimensions.buttonRadius, backgroundColor: colors.active },
  speakText: { color: colors.surface, fontSize: dimensions.speakTextSize, fontWeight: '800' },
  secondaryButton: { flex: dimensions.secondaryButtonFlex, minHeight: dimensions.touchTarget, flexDirection: 'row', gap: dimensions.listenerOptionsGap, alignItems: 'center', justifyContent: 'center', borderRadius: dimensions.buttonRadius, borderWidth: dimensions.hairlineWidth, borderColor: colors.border, backgroundColor: colors.surface },
  secondaryText: { color: colors.body, fontSize: dimensions.secondaryTextSize, fontWeight: '700' },
  disabledButton: { opacity: dimensions.disabledOpacity },
  actionPressed: { transform: [{ scale: dimensions.actionPressedScale }] },
  soundIcon: { width: dimensions.iconBoxWidth, height: dimensions.iconBoxHeight, flexDirection: 'row', alignItems: 'center', gap: dimensions.markGap },
  soundCore: { width: dimensions.soundCoreWidth, height: dimensions.soundCoreHeight, borderRadius: dimensions.markGap, backgroundColor: colors.surface },
  soundWave: { width: dimensions.soundWaveWidth, height: dimensions.soundWaveHeight, borderEndWidth: dimensions.markBorderWidth, borderTopWidth: dimensions.markBorderWidth, borderBottomWidth: dimensions.markBorderWidth, borderColor: colors.surface, borderTopEndRadius: dimensions.listenerIndicatorSize, borderBottomEndRadius: dimensions.listenerIndicatorSize },
  undoMark: { width: dimensions.undoMarkSize, height: dimensions.undoMarkSize, justifyContent: 'center', alignItems: 'center' },
  undoArrow: { position: 'absolute', start: dimensions.undoArrowOffset, top: dimensions.undoArrowOffset, width: dimensions.undoArrowSize, height: dimensions.undoArrowSize, borderStartWidth: dimensions.markBorderWidth, borderTopWidth: dimensions.markBorderWidth, borderColor: colors.body, transform: [{ rotate: dimensions.undoArrowRotation }] },
  undoArc: { width: dimensions.undoArcWidth, height: dimensions.undoArcHeight, borderWidth: dimensions.markBorderWidth, borderStartColor: colors.body, borderTopColor: colors.body, borderEndColor: 'transparent', borderBottomColor: 'transparent', borderTopStartRadius: dimensions.undoArcRadius, transform: [{ rotate: dimensions.undoArcRotation }] },
  clearMark: { width: dimensions.clearMarkSize, height: dimensions.clearMarkSize, justifyContent: 'center', gap: dimensions.markGap },
  clearLine: { width: dimensions.clearLineWidth, height: dimensions.clearLineHeight, borderRadius: dimensions.markGap, backgroundColor: colors.body, transform: [{ rotate: dimensions.clearLineRotation }] },
});
