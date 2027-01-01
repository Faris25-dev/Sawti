import { useState } from 'react';
import { AdultButton, Buttons, Choice, Note, SavedField } from '../../components/adult/controls';
import { Dialog } from '../../components/adult/Dialog';
import { PictureButtons } from '../../components/adult/PictureButtons';
import { PictureChoices } from '../../components/adult/PictureChoices';
import { builtInCatalogue } from '../../domain/catalogue';
import type { Page } from '../../domain/types';
import type { BoardWord } from '../../domain/view';
import { sawti } from '../../storage/sawti';
import { adultCopy } from '../../strings/ar';
import { WordStyle } from './WordStyle';
import { WordSound } from './WordSound';

const noPage = 'none';

type Props = {
  word: BoardWord;
  /** The pages it can open, or null in a folder. */
  pages: readonly Page[] | null;
  onOpensPage: (pageId: string | null) => void;
  onNewPage: () => void;
  onHidden: (hidden: boolean) => void;
  onMove: () => void;
  onReplace?: () => void;
  onRemove?: () => void;
  onDeleted: (undo: () => Promise<void>) => void;
};

/** Everything an adult can change in one word. */
export function WordPanel({
  word,
  pages,
  onOpensPage,
  onNewPage,
  onHidden,
  onMove,
  onReplace,
  onRemove,
  onDeleted,
}: Props) {
  const [deleting, setDeleting] = useState(false);
  const { symbolId } = word;
  const change = sawti.wordChange(symbolId);
  const original = builtInCatalogue.symbols.get(symbolId)?.image || symbolId;
  const restorePicture = () => void sawti.changeWord(symbolId, { image: null });
  return (
    <>
      <SavedField
        label={adultCopy.wordText}
        value={word.text}
        onChange={(text) => void sawti.changeWord(symbolId, { text })}
      />
      {change.text === undefined ? null : (
        <Buttons>
          <AdultButton
            label={adultCopy.originalText}
            onPress={() => void sawti.changeWord(symbolId, { text: null })}
          />
        </Buttons>
      )}
      <WordSound word={word} />
      <WordStyle word={word} />
      <Note>{adultCopy.picture}</Note>
      <PictureButtons
        onPicture={(image) => void sawti.changeWord(symbolId, { image })}
        onRestore={change.image === undefined ? undefined : restorePicture}
      />
      <PictureChoices
        symbolId={symbolId}
        original={original}
        current={change.image ?? original}
        onPicture={(image) => void sawti.changeWord(symbolId, { image })}
        onOriginal={restorePicture}
      />
      <Buttons>
        <AdultButton label={adultCopy.move} onPress={onMove} />
        <AdultButton
          label={word.hidden ? adultCopy.show : adultCopy.hide}
          onPress={() => onHidden(!word.hidden)}
        />
        {onReplace ? <AdultButton label={adultCopy.replace} onPress={onReplace} /> : null}
        {onRemove ? (
          <AdultButton
            label={pages ? adultCopy.emptyIt : adultCopy.removeFromFolder}
            onPress={onRemove}
          />
        ) : null}
        {word.builtIn ? null : (
          <AdultButton
            label={adultCopy.deleteWord}
            kind="danger"
            onPress={() => setDeleting(true)}
          />
        )}
      </Buttons>
      {pages ? (
        <>
          <Choice
            label={adultCopy.opensPage}
            // A page that was deleted opens nothing.
            value={pages.find(({ id }) => id === word.opensPage)?.id ?? noPage}
            options={[
              { value: noPage, label: adultCopy.opensNothing },
              ...pages.map(({ id, title }) => ({ value: id, label: title })),
            ]}
            onChange={(id) => onOpensPage(id === noPage ? null : id)}
          />
          <Buttons>
            <AdultButton label={adultCopy.addPage} onPress={onNewPage} />
          </Buttons>
        </>
      ) : null}
      {deleting ? (
        <Dialog
          title={`${adultCopy.deleteWord}: ${word.text}`}
          text={adultCopy.deleteWordQuestion}
          confirm={{
            label: adultCopy.deleteWord,
            danger: true,
            onPress: () => void sawti.deleteWord(symbolId).then(onDeleted),
          }}
          onClose={() => setDeleting(false)}
        />
      ) : null}
    </>
  );
}
