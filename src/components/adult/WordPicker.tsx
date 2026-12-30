import { useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { libraryTopics } from '../../data/library';
import { myWordsTopic, pickWords } from '../../domain/library';
import type { BoardWord } from '../../domain/view';
import { sawti } from '../../storage/sawti';
import { adultCopy } from '../../strings/ar';
import { colors, dimensions } from '../../theme/tokens';
import { hasPicture, WordPicture } from '../WordPicture';
import { AdultButton, Buttons, Field, Note } from './controls';
import { Dialog } from './Dialog';

type Props = {
  title: string;
  /** Shows only words that have a picture, to choose a picture. */
  picturesOnly?: boolean;
  /** The open topic. It is kept outside, so the next word starts there. */
  topicId?: string | null;
  onTopic?: (topicId: string | null) => void;
  /** Picks one word and closes. Without it, the adult can choose many. */
  onPick?: (word: BoardWord) => void;
  onPickMany?: (symbolIds: readonly string[]) => void;
  /** Words that are already there, so they are not offered again. */
  exclude?: ReadonlySet<string>;
  onClose: () => void;
};

/**
 * Every word in the app, by topic, with a search that forgives spelling (C14).
 * Without onTopic it is one list.
 */
export function WordPicker({
  title,
  picturesOnly = false,
  topicId = null,
  onTopic,
  onPick,
  onPickMany,
  exclude,
  onClose,
}: Props) {
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState<readonly string[]>([]);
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
  const all = sawti
    .words()
    .filter(
      (word) =>
        !exclude?.has(word.symbolId) &&
        (!picturesOnly || hasPicture(word.image, word.symbolId)),
    );
  const press = (word: BoardWord) => {
    if (onPick) onPick(word);
    else {
      setChosen((now) =>
        now.includes(word.symbolId)
          ? now.filter((id) => id !== word.symbolId)
          : [...now, word.symbolId],
      );
    }
  };
  const topics = [
    ...libraryTopics,
    ...(all.some((word) => !word.builtIn)
      ? [{ id: myWordsTopic, title: adultCopy.myWords, words: [] }]
      : []),
  ];
  const searching = query.trim().length > 0;
  const topic = topics.find(({ id }) => id === topicId);
  const choosingTopic = onTopic !== undefined && !searching && !topic;
  const words = choosingTopic ? [] : pickWords(all, topics, topicId, query);
  return (
    <Dialog
      title={title}
      tall
      confirm={
        onPickMany && chosen.length > 0
          ? {
              label: `${adultCopy.addChosen} (${chosen.length})`,
              onPress: () => onPickMany(chosen),
            }
          : undefined
      }
      onClose={onClose}
    >
      <Field label={adultCopy.search} value={query} onChange={setQuery} />
      {onTopic && topic && !searching ? (
        <View style={styles.topic}>
          <AdultButton label={adultCopy.allTopics} onPress={() => onTopic(null)} />
          <Text accessibilityRole="header" style={styles.topicTitle}>
            {topic.title}
          </Text>
        </View>
      ) : null}
      {choosingTopic ? (
        <ScrollView style={styles.list} keyboardShouldPersistTaps="handled">
          <Buttons>
            {topics.map(({ id, title: label }) => (
              <AdultButton key={id} label={label} onPress={() => onTopic(id)} />
            ))}
          </Buttons>
        </ScrollView>
      ) : null}
      {!choosingTopic && words.length === 0 ? (
        <Note>{adultCopy.nothingFound}</Note>
      ) : null}
      {choosingTopic ? null : (
        <FlatList
          // A list cannot change its number of columns, so turning starts a new one.
          key={`${columns}:${topicId}:${query}`}
          data={words}
          extraData={chosen}
          numColumns={columns}
          keyExtractor={(word) => word.symbolId}
          keyboardShouldPersistTaps="handled"
          style={styles.list}
          contentContainerStyle={styles.rows}
          columnWrapperStyle={styles.row}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => press(item)}
              accessibilityRole="button"
              accessibilityLabel={item.text}
              accessibilityState={onPick ? {} : { selected: chosen.includes(item.symbolId) }}
              style={({ pressed }) => [
                styles.word,
                { borderColor: colors[item.type] },
                chosen.includes(item.symbolId) && styles.chosen,
                pressed && styles.pressed,
              ]}
            >
              {hasPicture(item.image, item.symbolId) ? (
                <View style={styles.picture}>
                  <WordPicture image={item.image} id={item.symbolId} />
                </View>
              ) : null}
              <Text style={styles.text}>{item.text}</Text>
            </Pressable>
          )}
        />
      )}
    </Dialog>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1 },
  topic: { flexDirection: 'row', alignItems: 'center', gap: dimensions.gap },
  topicTitle: {
    flexShrink: 1,
    color: colors.heading,
    fontSize: dimensions.adultText,
    fontWeight: '700',
  },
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
  chosen: {
    borderWidth: dimensions.controlBorder * 2,
    borderColor: colors.heading,
    backgroundColor: colors.pressed,
  },
  picture: { width: dimensions.adultPicture, height: dimensions.adultPicture },
  text: {
    color: colors.heading,
    fontSize: dimensions.adultText,
    fontWeight: '700',
    textAlign: 'center',
  },
});
