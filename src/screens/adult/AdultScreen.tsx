import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AdultButton, Buttons, Note } from '../../components/adult/controls';
import { sawti, useSawti } from '../../storage/sawti';
import { adultCopy } from '../../strings/ar';
import { colors, dimensions } from '../../theme/tokens';
import { AboutTab } from './AboutTab';
import { BackupTab } from './BackupTab';
import { FoldersTab } from './FoldersTab';
import { ProfilesTab } from './ProfilesTab';
import { SettingsTab } from './SettingsTab';
import { WordsTab } from './WordsTab';

const tabs = [
  { id: 'words', label: adultCopy.tabWords },
  { id: 'folders', label: adultCopy.tabFolders },
  { id: 'settings', label: adultCopy.tabSettings },
  { id: 'profiles', label: adultCopy.tabProfiles },
  { id: 'backup', label: adultCopy.tabBackup },
  { id: 'about', label: adultCopy.tabAbout },
] as const;

type Props = {
  /** The space the board has, to offer only sizes that fit it (W14). */
  boardArea: { width: number; height: number };
  onClose: () => void;
  /** Goes back to the board with the hidden words showing (S7). */
  onShowAll: () => void;
};

/** Setup and editing, behind the adult lock (section 6). */
export function AdultScreen({ boardArea, onClose, onShowAll }: Props) {
  const { profile, saveFailed, backup } = useSawti();
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('words');
  const [dragging, setDragging] = useState(false);
  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>
          {adultCopy.title}
        </Text>
        <Buttons>
          <AdultButton label={adultCopy.showAll} onPress={onShowAll} />
          <AdultButton label={adultCopy.back} kind="strong" onPress={onClose} />
        </Buttons>
      </View>
      <View style={styles.tabs}>
        <Buttons>
          {tabs.map(({ id, label }) => (
            <AdultButton
              key={id}
              label={label}
              selected={tab === id}
              onPress={() => setTab(id)}
            />
          ))}
        </Buttons>
      </View>
      {saveFailed ? (
        <View style={styles.message}>
          <Note warning>{adultCopy.saveFailed}</Note>
        </View>
      ) : null}
      {backup.supported && backup.remind ? (
        <View style={styles.message}>
          <Note>{adultCopy.backupRemind}</Note>
          <Buttons>
            <AdultButton
              label={adultCopy.close}
              onPress={() => sawti.dismissBackupReminder()}
            />
          </Buttons>
        </View>
      ) : null}
      <ScrollView
        // Each tab starts at its top. Another profile starts it afresh.
        key={`${tab}:${profile.id}`}
        // A browser holds the page still by itself (dragSurface.web.ts).
        scrollEnabled={Platform.OS === 'web' || !dragging}
        style={styles.screen}
        contentContainerStyle={[styles.content, tab !== 'words' && styles.list]}
        keyboardShouldPersistTaps="handled"
      >
        {tab === 'words' ? <WordsTab onDragging={setDragging} /> : null}
        {tab === 'folders' ? <FoldersTab /> : null}
        {tab === 'settings' ? <SettingsTab boardArea={boardArea} /> : null}
        {tab === 'profiles' ? <ProfilesTab /> : null}
        {tab === 'backup' ? <BackupTab /> : null}
        {tab === 'about' ? <AboutTab /> : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: dimensions.gap,
    padding: dimensions.adultPadding,
  },
  title: {
    flexShrink: 1,
    color: colors.heading,
    fontSize: dimensions.adultTitle,
    fontWeight: '700',
  },
  tabs: { paddingHorizontal: dimensions.adultPadding },
  message: {
    gap: dimensions.gap,
    paddingHorizontal: dimensions.adultPadding,
    paddingTop: dimensions.gap,
  },
  content: {
    flexGrow: 1,
    gap: dimensions.adultPadding,
    padding: dimensions.adultPadding,
  },
  list: { width: '100%', maxWidth: dimensions.adultList, alignSelf: 'center' },
});
