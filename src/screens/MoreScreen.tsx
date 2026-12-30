import { StyleSheet, View } from 'react-native';
import { BackRow } from '../components/BackRow';
import { FolderButton } from '../components/FolderRow';
import type { Page } from '../domain/types';
import { boardCopy } from '../strings/ar';
import { dimensions, type Layout } from '../theme/tokens';

type Props = {
  folders: readonly Page[];
  layout: Layout;
  fullColour: boolean;
  onPage: (pageId: string) => void;
  onBack: () => void;
};

/** The folders that the folder row has no room for (D1). */
export function MoreScreen({ folders, layout, fullColour, onPage, onBack }: Props) {
  return (
    <>
      <View style={styles.folders}>
        {folders.map((page) => (
          <View
            key={page.id}
            style={[
              styles.folder,
              { width: layout.moreFolderWidth, height: layout.moreFolderHeight },
            ]}
          >
            <FolderButton
              page={page}
              layout={layout}
              roomy
              fullColour={fullColour}
              onPress={() => onPage(page.id)}
            />
          </View>
        ))}
      </View>
      <BackRow title={boardCopy.more} layout={layout} onBack={onBack} />
    </>
  );
}

const styles = StyleSheet.create({
  folders: {
    flexGrow: 1,
    flexShrink: 0,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'flex-start',
    gap: dimensions.gap * 2,
  },
  folder: { flexDirection: 'row' },
});
