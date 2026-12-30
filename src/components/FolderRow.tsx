import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Page, WordType } from '../domain/types';
import { boardCopy } from '../strings/ar';
import { colors, dimensions, fills, type Layout } from '../theme/tokens';
import { hasPicture, WordPicture } from './WordPicture';

/** The colour of each built-in folder's words (D12). Others are grey. */
const folderTypes: Readonly<Record<string, WordType>> = {
  verbs: 'verb',
  feelings: 'describe',
  people: 'person',
  places: 'thing',
  phrases: 'question',
};

type RowProps = {
  shown: readonly Page[];
  /** True when other folders are behind "more" (D1). */
  more: boolean;
  layout: Layout;
  fullColour: boolean;
  onPage: (pageId: string) => void;
  onMore: () => void;
  onTyping: () => void;
};

/** The folders under the board (D1). */
export function FolderRow({
  shown,
  more,
  layout,
  fullColour,
  onPage,
  onMore,
  onTyping,
}: RowProps) {
  return (
    <View style={[styles.row, { minHeight: layout.folderHeight }]}>
      {shown.map((page) => (
        <FolderButton
          key={page.id}
          page={page}
          layout={layout}
          fullColour={fullColour}
          onPress={() => onPage(page.id)}
        />
      ))}
      {more ? (
        <FolderButton
          page={{ id: 'more', title: boardCopy.more }}
          layout={layout}
          fullColour={fullColour}
          onPress={onMore}
        />
      ) : null}
      <FolderButton
        page={{ id: 'typing', title: boardCopy.typing }}
        layout={layout}
        fullColour={fullColour}
        onPress={onTyping}
      />
    </View>
  );
}

type ButtonProps = {
  page: Pick<Page, 'id' | 'title' | 'image'>;
  layout: Layout;
  fullColour: boolean;
  /** Shows the picture on a phone too. The folder row is too low for it. */
  roomy?: boolean;
  onPress: () => void;
};

/** Shaped like a paper folder, so it does not look like a word. */
export function FolderButton({
  page,
  layout,
  fullColour,
  roomy = false,
  onPress,
}: ButtonProps) {
  const type = folderTypes[page.id];
  const color = type ? colors[type] : colors.neutral;
  const pictureId = `folder_${page.id}`;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={page.title}
      style={styles.button}
    >
      {({ pressed }) => (
        <>
          <View
            style={[
              styles.tab,
              {
                width: layout.folderTabWidth,
                height: layout.folderTabHeight,
                backgroundColor: color,
              },
            ]}
          />
          <View
            style={[
              styles.face,
              {
                borderColor: color,
                backgroundColor: type && fullColour ? fills[type] : colors.surface,
              },
              pressed && styles.pressed,
            ]}
          >
            {(layout.wide || roomy) && hasPicture(page.image, pictureId) ? (
              <View style={styles.picture}>
                <WordPicture image={page.image} id={pictureId} />
              </View>
            ) : null}
            <Text
              maxFontSizeMultiplier={layout.wide ? dimensions.maxTextScale : 1}
              style={[styles.text, { fontSize: layout.folderText }]}
            >
              {page.title}
            </Text>
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: dimensions.gap },
  button: { flex: 1 },
  tab: {
    marginStart: dimensions.radius,
    borderTopStartRadius: dimensions.gap,
    borderTopEndRadius: dimensions.gap,
  },
  face: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: dimensions.controlBorder,
    borderColor: colors.neutral,
    borderRadius: dimensions.radius,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.pressed },
  picture: { flex: 1, width: '100%', minHeight: 0 },
  text: { flexShrink: 0, color: colors.heading, fontWeight: '700', textAlign: 'center' },
});
