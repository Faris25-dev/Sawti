import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { matchesSearch } from '../../domain/search';
import type { BoardWord } from '../../domain/view';
import { sawti } from '../../storage/sawti';
import { adultCopy } from '../../strings/ar';
import { colors, dimensions } from '../../theme/tokens';
import { hasPicture, WordPicture } from '../WordPicture';
import { Field, Note } from './controls';
import { Dialog } from './Dialog';

type Props = {
  title: string;
  /** Shows only words that have a picture, to choose a picture. */
  picturesOnly?: boolean;
  onPick: (word: BoardWord) => void;
  onClose: () => void;
};

/** Every word in the app, with a search that forgives spelling (C14). */
export function WordPicker({ title, picturesOnly = false, onPick, onClose }: Props) {
  const [query, setQuery] = useState('');
  const window = useWindowDimensions();
  const inside =
    Math.min(window.width - dimensions.adultPadding * 2, dimensions.adultList) -
    dimensions.adultPadding * 2;
  const columns = Math.max(
    2,
    Math.floor(
      (inside + dimensions.gap) / (dimensions.adultPickerTile + dimensions.gap),
    ),
  );
  const words = sawti
    .words()
    .filter(
      (word) =>
        matchesSearch(word.text, query) &&
        (!picturesOnly || hasPicture(word.image, word.symbolId)),
    );
  return (
    <Dialog title={title} tall onClose={onClose}>
      <Field label={adultCopy.search} value={query} onChange={setQuery} />
      {words.length === 0 ? <Note>{adultCopy.nothingFound}</Note> : null}
      <FlatList
        // A list cannot change its number of columns, so turning starts a new one.
        key={columns}
        data={words}
        numColumns={columns}
        keyExtractor={(word) => word.symbolId}
        keyboardShouldPersistTaps="handled"
        style={styles.list}
        contentContainerStyle={styles.rows}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => onPick(item)}
            accessibilityRole="button"
            accessibilityLabel={item.text}
            style={({ pressed }) => [
              styles.word,
              { borderColor: colors[item.type] },
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.picture}>
              <WordPicture image={item.image} id={item.symbolId} />
            </View>
            <Text style={styles.text}>{item.text}</Text>
          </Pressable>
        )}
      />
    </Dialog>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1 },
  rows: { gap: dimensions.gap },
  row: { gap: dimensions.gap },
  word: {
    width: dimensions.adultPickerTile,
    minHeight: dimensions.adultPickerTile,
    alignItems: 'center',
    justifyContent: 'center',
    padding: dimensions.gap / 2,
    borderWidth: dimensions.controlBorder,
    borderRadius: dimensions.radius,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.pressed },
  picture: { width: dimensions.adultPicture, height: dimensions.adultPicture },
  text: {
    color: colors.heading,
    fontSize: dimensions.adultText,
    fontWeight: '700',
    textAlign: 'center',
  },
});
