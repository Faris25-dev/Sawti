import { useState } from 'react';
import type { FoundBackup } from '../../storage/backup';
import { sawti } from '../../storage/sawti';
import { adultCopy } from '../../strings/ar';
import { AdultButton, Buttons, Note } from './controls';
import { Dialog } from './Dialog';

type Found = Extract<FoundBackup, { result: 'found' }> & { folderUri: string };

/** Shows what is in the backup before anything changes (S10). */
export function RestoreBackup() {
  const [found, setFound] = useState<Found | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const look = async () => {
    setMessage(null);
    try {
      const result = await sawti.readBackup();
      if (!result) return; // The adult cancelled.
      if (result.result === 'found') setFound(result);
      else {
        setMessage(
          result.result === 'none' ? adultCopy.restoreNone : adultCopy.restoreBroken,
        );
      }
    } catch {
      setMessage(adultCopy.restoreBroken);
    }
  };

  const restore = async (existing: 'keepBoth' | 'replace') => {
    if (!found) return;
    setFound(null);
    try {
      const missing = await sawti.restoreBackup(found.backup, found.folderUri, existing);
      setMessage(
        missing > 0 ? `${adultCopy.restoreMissing} ${missing}` : adultCopy.restoreDone,
      );
    } catch {
      setMessage(adultCopy.restoreBroken);
    }
  };

  const clash = found ? sawti.existingProfiles(found.backup).length > 0 : false;
  return (
    <>
      <Buttons>
        <AdultButton label={adultCopy.restore} onPress={() => void look()} />
      </Buttons>
      {message ? <Note warning>{message}</Note> : null}
      {found ? (
        <Dialog
          title={adultCopy.restoreFound}
          text={`${found.backup.profiles
            .map(({ profile }) => profile.name)
            .join('، ')}\n${backupDate(found.backup.savedAt)}`}
          confirm={{
            label: clash ? adultCopy.restoreKeepBoth : adultCopy.restore,
            onPress: () => void restore('keepBoth'),
          }}
          onClose={() => setFound(null)}
        >
          {clash ? (
            <>
              <Note>{adultCopy.restoreExisting}</Note>
              <Buttons>
                <AdultButton
                  label={adultCopy.restoreReplace}
                  kind="danger"
                  onPress={() => void restore('replace')}
                />
              </Buttons>
            </>
          ) : null}
        </Dialog>
      ) : null}
    </>
  );
}

export const backupDate = (savedAt: string) =>
  new Date(savedAt).toLocaleString('ar-JO', { dateStyle: 'medium', timeStyle: 'short' });
