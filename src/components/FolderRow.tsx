import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Page, WordType } from '../domain/types';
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
  layout: Layout;
  fullColour: boolean;
  onPage: (pageId: string) => void;
};

/** The folders under the board (D1). */
export function FolderRow({
  shown,
  layout,
  fullColour,
  onPage,
}: RowProps) {
  if (shown.length === 0) return null;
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
    </View>
  );
}

type ButtonProps = {
  page: Page;
  layout: Layout;
  fullColour: boolean;
  onPress: () => void;
};

/** Shaped like a paper folder, so it does not look like a word. */
export function FolderButton({ page, layout, fullColour, onPress }: ButtonProps) {
  const type = folderTypes[page.id];
  const color = type ? colors[type] : colors.neutral;
  const pictureId = `folder-${page.id}`;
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
            {hasPicture(page.image, pictureId) ? (
              <View style={styles.picture}>
                <WordPicture image={page.image} id={pictureId} type={type ?? 'thing'} />
              </View>
            ) : null}
            <Text style={[styles.text, { fontSize: layout.folderText }]}>{page.title}</Text>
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
