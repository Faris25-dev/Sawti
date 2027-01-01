import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AdultButton,
  Buttons,
  Field,
  Note,
  SavedField,
  Section,
} from '../../components/adult/controls';
import { Dialog } from '../../components/adult/Dialog';
import { PictureButtons } from '../../components/adult/PictureButtons';
import { WordPicture } from '../../components/WordPicture';
import { bodyPageId } from '../../data/pages';
import type { Page } from '../../domain/types';
import { sawti, useSawti } from '../../storage/sawti';
import { adultCopy } from '../../strings/ar';
import { colors, dimensions } from '../../theme/tokens';
import { WordSound } from './WordSound';

/** Add, rename, reorder and hide folders, and choose their pictures. */
export function FoldersTab() {
  const { board } = useSawti();
  const [name, setName] = useState('');
  const [deleting, setDeleting] = useState<Page | null>(null);
  const [undo, setUndo] = useState<(() => Promise<void>) | null>(null);
  const pages = sawti.pages();
  const inRow = pages.filter((page) => page.inFolderRow);
  const fromWord = pages.filter((page) => !page.inFolderRow && page.id !== bodyPageId);
  const underMore = new Set(board.folders.more.map((page) => page.id));

  const move = (index: number, by: number) => {
    const ids = inRow.map((page) => page.id);
    const [id] = ids.splice(index, 1);
    if (id === undefined) return;
    ids.splice(index + by, 0, id);
    void sawti.reorderPages([
      ...ids,
      ...pages.filter((page) => !page.inFolderRow).map((page) => page.id),
    ]);
  };

  const drawPage = (page: Page, index?: number) => (
    <View key={page.id} style={styles.folder}>
      <View style={styles.name}>
        <View style={styles.picture}>
          <WordPicture image={page.image} id={`folder_${page.id}`} />
        </View>
        <View style={styles.field}>
          <SavedField
            label={adultCopy.folderName}
            value={page.title}
            onChange={(title) => void sawti.changePage(page.id, { title })}
          />
        </View>
      </View>
      <WordSound
        word={{ symbolId: page.id, text: page.title, spoken: page.title }}
        onlyMissing
      />
      {underMore.has(page.id) ? <Note>{adultCopy.underMore}</Note> : null}
      <Buttons>
        {index === undefined ? null : (
          <>
            <AdultButton
              label={adultCopy.up}
              spokenLabel={`${adultCopy.up}: ${page.title}`}
              disabled={index === 0}
              onPress={() => move(index, -1)}
            />
            <AdultButton
              label={adultCopy.down}
              spokenLabel={`${adultCopy.down}: ${page.title}`}
              disabled={index === inRow.length - 1}
              onPress={() => move(index, 1)}
            />
          </>
        )}
        <AdultButton
          label={page.hidden ? adultCopy.showFolder : adultCopy.hideFolder}
          spokenLabel={`${page.hidden ? adultCopy.showFolder : adultCopy.hideFolder}: ${page.title}`}
          onPress={() => void sawti.changePage(page.id, { hidden: !page.hidden })}
        />
        {page.builtIn ? null : (
          <AdultButton
            label={page.inFolderRow ? adultCopy.takeFromRow : adultCopy.putInRow}
            spokenLabel={`${page.inFolderRow ? adultCopy.takeFromRow : adultCopy.putInRow}: ${page.title}`}
            onPress={() =>
              void sawti.changePage(page.id, { inFolderRow: !page.inFolderRow })
            }
          />
        )}
        {page.builtIn ? null : (
          <AdultButton
            label={adultCopy.deleteFolder}
            kind="danger"
            onPress={() => setDeleting(page)}
          />
        )}
      </Buttons>
      {index === undefined ? null : (
        <PictureButtons
          onPicture={(image) => void sawti.changePage(page.id, { image })}
          onRestore={
            page.image === undefined
              ? undefined
              : () => void sawti.changePage(page.id, { image: undefined })
          }
        />
      )}
    </View>
  );

  return (
    <>
      <Section title={adultCopy.addFolder}>
        <Field label={adultCopy.newFolder} value={name} onChange={setName} />
        <Buttons>
          <AdultButton
            label={adultCopy.addFolder}
            kind="strong"
            disabled={!name.trim()}
            onPress={() => {
              void sawti.addPage({ title: name });
              setName('');
            }}
          />
          {undo ? (
            <AdultButton
              label={`${adultCopy.deleted} ${adultCopy.undo}`}
              onPress={() => {
                void undo();
                setUndo(null);
              }}
            />
          ) : null}
        </Buttons>
      </Section>
      <Section title={adultCopy.rowFolders}>
        {inRow.map((page, index) => drawPage(page, index))}
      </Section>
      <Section title={adultCopy.openedByWord}>
        {fromWord.map((page) => drawPage(page))}
      </Section>
      {deleting ? (
        <Dialog
          title={`${adultCopy.deleteFolder}: ${deleting.title}`}
          text={adultCopy.deleteFolderQuestion}
          confirm={{
            label: adultCopy.deleteFolder,
            danger: true,
            onPress: () => {
              void sawti.deletePage(deleting.id).then((restore) => setUndo(() => restore));
              setDeleting(null);
            },
          }}
          onClose={() => setDeleting(null)}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  folder: {
    gap: dimensions.gap,
    paddingBottom: dimensions.adultPadding,
    borderBottomWidth: 1,
    borderColor: colors.pressed,
  },
  name: { flexDirection: 'row', alignItems: 'flex-end', gap: dimensions.gap * 2 },
  picture: { width: dimensions.adultPicture, height: dimensions.adultPicture },
  field: { flex: 1 },
});
