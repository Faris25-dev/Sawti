import { useState } from 'react';
import { AdultButton, Buttons, Note, Section } from '../../components/adult/controls';
import { backupDate, RestoreBackup } from '../../components/adult/RestoreBackup';
import { sawti, useSawti } from '../../storage/sawti';
import { adultCopy } from '../../strings/ar';

/** A copy on this device that stays after the app is deleted (S9, C29). */
export function BackupTab() {
  const { backup } = useSawti();
  const [failed, setFailed] = useState(false);
  if (!backup.supported) {
    return (
      <Section title={adultCopy.tabBackup}>
        <Note>{adultCopy.backupWeb}</Note>
      </Section>
    );
  }
  const chooseLabel = !backup.automatic
    ? adultCopy.backupSaveCopy
    : backup.folder
      ? adultCopy.backupChange
      : adultCopy.backupChoose;
  return (
    <Section title={adultCopy.tabBackup}>
      {/* The adult reads this before the first copy (P13). */}
      <Note>{adultCopy.backupNote}</Note>
      {backup.folder ? <Note>{`${adultCopy.backupFolder}: ${backup.folder.name}`}</Note> : null}
      {backup.lastSavedAt ? (
        <Note>{`${adultCopy.backupLast}: ${backupDate(backup.lastSavedAt)}`}</Note>
      ) : null}
      {backup.waiting && backup.lastSavedAt ? <Note>{adultCopy.backupWaiting}</Note> : null}
      {backup.failed || failed ? <Note warning>{adultCopy.backupFailed}</Note> : null}
      <Buttons>
        <AdultButton
          label={chooseLabel}
          kind="strong"
          onPress={() => {
            setFailed(false);
            sawti.chooseBackupFolder().catch(() => setFailed(true));
          }}
        />
        {backup.folder ? (
          <AdultButton
            label={adultCopy.backupOff}
            onPress={() => void sawti.turnOffBackup()}
          />
        ) : null}
      </Buttons>
      <RestoreBackup />
    </Section>
  );
}
