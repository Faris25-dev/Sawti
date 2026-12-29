import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { boardCopy } from '../strings/ar';
import { colors, dimensions } from '../theme/tokens';

type SentenceBarProps = {
  composed: string;
  sentenceLength: number;
  speechError: boolean;
  isTablet: boolean;
  onSpeak: () => void;
  onUndo: () => void;
  onClear: () => void;
  children: ReactNode;
};

export function SentenceBar({
  composed,
  sentenceLength,
  speechError,
  isTablet,
  onSpeak,
  onUndo,
  onClear,
  children,
}: SentenceBarProps) {
  const hasSentence = sentenceLength > 0;

  return (
    <>
      <View style={styles.composer} accessibilityRole="summary">
        <View style={styles.composerTop}>
          <View style={styles.brandTitle}>
            <View style={styles.brandMark}><View style={styles.brandDot} /><View style={styles.brandLine} /></View>
            <Text style={styles.title}>{boardCopy.title}</Text>
          </View>
          <Text style={styles.composerCaption}>{boardCopy.mainBoard}</Text>
          {hasSentence ? <Text style={styles.wordCount}>{sentenceLength}</Text> : null}
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sentenceScroll}
          accessibilityLabel={composed || boardCopy.sentenceEmpty}
        >
          {hasSentence ? (
            <Text style={styles.sentence}>{composed}</Text>
          ) : (
            <Text style={styles.emptySentence}>{boardCopy.sentenceEmpty}</Text>
          )}
        </ScrollView>
        <Text style={styles.voiceNote}>{boardCopy.speechVoiceNote}</Text>
        {speechError ? <Text style={styles.error}>{boardCopy.speechUnavailable}</Text> : null}
      </View>

      <View style={[styles.controlStrip, !isTablet && styles.phoneControlStrip]}>
        <View style={styles.actions}>
          <Pressable
            onPress={onSpeak}
            accessibilityRole="button"
            accessibilityLabel={boardCopy.speak}
            accessibilityState={{ disabled: !hasSentence }}
            disabled={!hasSentence}
            style={({ pressed }) => [styles.speakButton, !hasSentence && styles.disabledButton, pressed && styles.actionPressed]}
          >
            <View style={styles.soundIcon}><View style={styles.soundCore} /><View style={styles.soundWave} /></View>
            <Text style={styles.speakText}>{boardCopy.speak}</Text>
          </Pressable>
          <Pressable
            onPress={onUndo}
            accessibilityRole="button"
            accessibilityLabel={boardCopy.undo}
            accessibilityState={{ disabled: !hasSentence }}
            disabled={!hasSentence}
            style={({ pressed }) => [styles.secondaryButton, !hasSentence && styles.disabledButton, pressed && styles.actionPressed]}
          >
            <View style={styles.undoMark}><View style={styles.undoArrow} /><View style={styles.undoArc} /></View>
            <Text style={styles.secondaryText}>{boardCopy.undo}</Text>
          </Pressable>
          <Pressable
            onPress={onClear}
            accessibilityRole="button"
            accessibilityLabel={boardCopy.clear}
            accessibilityState={{ disabled: !hasSentence }}
            disabled={!hasSentence}
            style={({ pressed }) => [styles.secondaryButton, !hasSentence && styles.disabledButton, pressed && styles.actionPressed]}
          >
            <View style={styles.clearMark}><View style={styles.clearLine} /><View style={styles.clearLine} /></View>
            <Text style={styles.secondaryText}>{boardCopy.clear}</Text>
          </Pressable>
        </View>
        {children}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.heading, fontSize: dimensions.titleSize, fontWeight: '800', letterSpacing: dimensions.titleLetterSpacing },
  brandTitle: { flexDirection: 'row', alignItems: 'center', gap: dimensions.brandMarkGap * 2 },
  brandMark: { width: dimensions.brandMarkSize, height: dimensions.brandMarkSize, borderRadius: dimensions.tileRadius, backgroundColor: colors.active, alignItems: 'center', justifyContent: 'center', gap: dimensions.brandMarkGap },
  brandDot: { width: dimensions.brandDotSize, height: dimensions.brandDotSize, borderRadius: dimensions.brandDotSize, backgroundColor: colors.surface },
  brandLine: { width: dimensions.brandLineWidth, height: dimensions.brandLineHeight, borderRadius: dimensions.brandLineHeight, backgroundColor: colors.surface },
  composer: { minHeight: dimensions.composerMinHeight, borderRadius: dimensions.composerRadius, paddingHorizontal: dimensions.composerHorizontalPadding, paddingVertical: dimensions.composerVerticalPadding, backgroundColor: colors.surface, borderWidth: dimensions.hairlineWidth, borderColor: colors.border, justifyContent: 'space-between', gap: dimensions.composerInnerGap },
  composerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: dimensions.listenerOptionsGap },
  composerCaption: { fontSize: dimensions.tinyTextSize, fontWeight: '700', color: colors.body },
  wordCount: { fontSize: dimensions.tinyTextSize, fontWeight: '700', color: colors.active, backgroundColor: colors.activeSoft, overflow: 'hidden', borderRadius: dimensions.wordCountRadius, paddingHorizontal: dimensions.wordCountPaddingHorizontal, paddingVertical: dimensions.wordCountPaddingVertical },
  sentenceScroll: { flexGrow: 1, justifyContent: 'center' },
  sentence: { fontSize: dimensions.sentenceTextSize, lineHeight: dimensions.sentenceLineHeight, fontWeight: '700', color: colors.heading, textAlign: 'auto', writingDirection: 'rtl' },
  emptySentence: { fontSize: dimensions.sentenceEmptyTextSize, color: colors.body, textAlign: 'auto', writingDirection: 'rtl' },
  voiceNote: { fontSize: dimensions.tinyTextSize, color: colors.body, textAlign: 'auto', writingDirection: 'rtl' },
  error: { fontSize: dimensions.tinyTextSize, color: colors.refuse, textAlign: 'auto', writingDirection: 'rtl' },
  controlStrip: { minHeight: dimensions.tabletControlsHeight, flexDirection: 'row', alignItems: 'center', gap: dimensions.actionGap },
  phoneControlStrip: { minHeight: dimensions.phoneControlsHeight, flexDirection: 'column', alignItems: 'stretch', justifyContent: 'center' },
  actions: { flex: dimensions.actionsFlex, minHeight: dimensions.actionsHeight, flexDirection: 'row', gap: dimensions.actionGap },
  speakButton: { flex: dimensions.speakButtonFlex, flexDirection: 'row', gap: dimensions.actionGap, alignItems: 'center', justifyContent: 'center', borderRadius: dimensions.buttonRadius, backgroundColor: colors.active },
  speakText: { color: colors.surface, fontSize: dimensions.speakTextSize, fontWeight: '800' },
  secondaryButton: { flex: dimensions.secondaryButtonFlex, minWidth: dimensions.actionButtonMinWidth, minHeight: dimensions.touchTarget, flexDirection: 'row', gap: dimensions.listenerOptionsGap, alignItems: 'center', justifyContent: 'center', borderRadius: dimensions.buttonRadius, borderWidth: dimensions.hairlineWidth, borderColor: colors.border, backgroundColor: colors.surface },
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
