import { useRef, type ComponentRef, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { boardCopy } from '../strings/ar';
import { colors, dimensions, type Layout } from '../theme/tokens';
import { ControlButton } from './ControlButton';
import type { TileWord } from './tileWord';
import { WordPicture } from './WordPicture';

type Props = {
  sentence: readonly TileWord[];
  speechFailed: boolean;
  layout: Layout;
  onSpeak: () => void;
  onUndo: () => void;
  onClear: () => void;
  /** A narrow tablet puts the buttons under the sentence, so it has room. */
  stacked: boolean;
  /** The button that opens the adult area. */
  settingsButton: ReactNode;
  /** Shown under the settings button for a moment. */
  hint: string | null;
  /** The listener switch (B9). */
  children: ReactNode;
};

export function SentenceBar({
  sentence,
  speechFailed,
  layout,
  onSpeak,
  onUndo,
  onClear,
  stacked,
  settingsButton,
  hint,
  children,
}: Props) {
  const empty = sentence.length === 0;
  const box = (
    <View
      style={[
        styles.box,
        layout.wide && !stacked ? styles.grow : null,
        { height: layout.sentenceHeight },
      ]}
    >
      <Words sentence={sentence} layout={layout} textOnly={speechFailed} />
      {speechFailed ? (
        <Text
          accessibilityLiveRegion="polite"
          maxFontSizeMultiplier={dimensions.maxTextScale}
          style={[styles.failed, { fontSize: layout.controlText }]}
        >
          {boardCopy.speechUnavailable}
        </Text>
      ) : null}
    </View>
  );
  const buttons = (
    <>
      <ControlButton
        label={boardCopy.speak}
        icon="speak"
        strong
        layout={layout}
        width={layout.speakWidth}
        textSize={layout.speakText}
        disabled={empty}
        onPress={onSpeak}
      />
      <ControlButton
        label={boardCopy.undo}
        icon="undo"
        layout={layout}
        width={layout.wide ? layout.controlWidth : undefined}
        disabled={empty}
        onPress={onUndo}
      />
      <ControlButton
        label={boardCopy.clear}
        icon="clear"
        layout={layout}
        width={layout.wide ? layout.controlWidth : undefined}
        disabled={empty}
        onPress={onClear}
      />
    </>
  );

  const drawBar = () => {
    if (!layout.wide) {
      return (
        <View style={styles.column}>
          {box}
          <View style={styles.row}>{buttons}</View>
          <View style={styles.row}>
            <View style={styles.grow}>{children}</View>
            {settingsButton}
          </View>
        </View>
      );
    }
    const controls = (
      <>
        {children}
        {buttons}
        {settingsButton}
      </>
    );
    return stacked ? (
      <View style={styles.column}>
        {box}
        <View style={[styles.row, styles.spread]}>{controls}</View>
      </View>
    ) : (
      <View style={styles.row}>
        {box}
        {controls}
      </View>
    );
  };

  return (
    <View style={styles.bar}>
      {drawBar()}
      {/* It lets touches through, so the words under it still work (H7). */}
      {hint ? (
        <View pointerEvents="none" style={styles.hintRow}>
          <Text
            accessibilityLiveRegion="polite"
            maxFontSizeMultiplier={dimensions.maxTextScale}
            style={[styles.settingsHint, { fontSize: layout.controlText }]}
          >
            {hint}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

function Words({
  sentence,
  layout,
  textOnly,
}: Pick<Props, 'sentence' | 'layout'> & { textOnly: boolean }) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const withPictures =
    !textOnly && sentence.length <= layout.sentencePictureWords;
  const text = { fontSize: layout.sentenceText };
  return (
    <ScrollView
      ref={scroll}
      // A long sentence keeps its last words in view.
      onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}
      contentContainerStyle={styles.words}
      accessibilityLabel={
        sentence.map((word) => word.text).join(' ') || boardCopy.sentenceEmpty
      }
    >
      {sentence.length === 0 ? (
        <Text maxFontSizeMultiplier={dimensions.maxTextScale} style={[styles.hint, text]}>
          {boardCopy.sentenceEmpty}
        </Text>
      ) : (
        sentence.map((word, index) => (
          <View key={index} style={styles.word}>
            {withPictures ? (
              <WordPicture
                image={word.image}
                id={word.symbolId}
                size={layout.sentencePicture}
              />
            ) : null}
            <Text maxFontSizeMultiplier={dimensions.maxTextScale} style={[styles.wordText, text]}>
              {word.text}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bar: { zIndex: 1 },
  hintRow: {
    position: 'absolute',
    top: '100%',
    start: 0,
    end: 0,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  settingsHint: {
    width: dimensions.hintWidth,
    marginTop: dimensions.gap,
    padding: dimensions.gap * 2,
    overflow: 'hidden',
    borderRadius: dimensions.radius,
    backgroundColor: colors.heading,
    color: colors.surface,
    fontWeight: '700',
    textAlign: 'center',
  },
  row: { flexDirection: 'row', gap: dimensions.gap },
  column: { gap: dimensions.gap },
  grow: { flex: 1 },
  spread: { justifyContent: 'space-between' },
  box: {
    overflow: 'hidden',
    borderWidth: dimensions.controlBorder,
    borderColor: colors.border,
    borderRadius: dimensions.radius,
    backgroundColor: colors.surface,
  },
  words: {
    flexGrow: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    // Words with and without a picture share one line.
    alignItems: 'flex-end',
    alignContent: 'center',
    columnGap: dimensions.gap * 2,
    paddingHorizontal: dimensions.gap * 2,
  },
  word: { alignItems: 'center' },
  wordText: { color: colors.heading, fontWeight: '600' },
  hint: { color: colors.body },
  failed: { color: colors.refuse, paddingHorizontal: dimensions.gap * 2 },
});
