import { useState } from 'react';
import { Choice, Field, Note } from '../../components/adult/controls';
import { Dialog } from '../../components/adult/Dialog';
import { sawti } from '../../storage/sawti';
import { adultCopy } from '../../strings/ar';

type Props = {
  /** The word that will open the page. Without it, the page is a folder. */
  word?: string;
  onAdded: (pageId: string) => void;
  onClose: () => void;
};

/** A page the adult makes and then fills with words (S13). */
export function NewPageForm({ word, onAdded, onClose }: Props) {
  const [title, setTitle] = useState('');
  const [inFolderRow, setInFolderRow] = useState(word === undefined);
  return (
    <Dialog
      title={adultCopy.newPage}
      confirm={
        title.trim()
          ? {
              label: adultCopy.makePage,
              onPress: () => void sawti.addPage({ title, inFolderRow }).then(onAdded),
            }
          : undefined
      }
      onClose={onClose}
    >
      <Field label={adultCopy.pageName} value={title} onChange={setTitle} />
      {word === undefined ? (
        <Note>{adultCopy.newPageInRow}</Note>
      ) : (
        <Choice
          label={adultCopy.pagePlace}
          value={inFolderRow}
          options={[
            { value: false, label: `${adultCopy.fromWordOnly} «${word}»` },
            { value: true, label: adultCopy.fromWordAndRow },
          ]}
          onChange={setInFolderRow}
        />
      )}
    </Dialog>
  );
}
