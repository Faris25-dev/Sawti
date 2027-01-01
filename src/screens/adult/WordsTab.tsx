import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { AdultButton, Buttons, Choice, Note, SavedField } from '../../components/adult/controls';
import { Dialog } from '../../components/adult/Dialog';
import { EditGrid, type Square } from '../../components/adult/EditGrid';
import { WordPicker } from '../../components/adult/WordPicker';
import { bodyPageId, phrasesPageId } from '../../data/pages';
import { builtInCatalogue, mainPageId } from '../../domain/catalogue';
import { addToFolder, moveInFolder } from '../../domain/folders';
import {
  clearSquare,
  hidesUrgentWord,
  moveWord,
  placeWord,
  setOpensPage,
  setWordHidden,
} from '../../domain/layoutEditing';
import { overflowWords } from '../../domain/startingLayouts';
import type { Placement } from '../../domain/types';
import type { BoardSquare, BoardWord } from '../../domain/view';
import { sawti, useSawti } from '../../storage/sawti';
import { adultCopy } from '../../strings/ar';
import { colors, dimensions } from '../../theme/tokens';
import { NewPageForm } from './NewPageForm';
import { NewWordForm } from './NewWordForm';
import { PhrasesEditor } from './PhrasesEditor';
import { WordPanel } from './WordPanel';

type BoardChange = (placements: readonly Placement[]) => readonly Placement[];

type Props = { onDragging: (dragging: boolean) => void };

/** Edits the words of the board and of every folder (S2 to S5, W16). */
export function WordsTab({ onDragging }: Props) {
  const { board, settings } = useSawti();
  const window = useWindowDimensions();
  const [pageId, setPageId] = useState<string>(mainPageId);
  const [screen, setScreen] = useState(0);
  const [selected, setSelected] = useState<Square | null>(null);
  const [moving, setMoving] = useState(false);
  const [target, setTarget] = useState<Square | null>(null);
  const [picking, setPicking] = useState(false);
  const [topicId, setTopicId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [adding, setAdding] = useState(false);
  /** The word that opens the new page, or 'row' for a folder. */
  const [newPage, setNewPage] = useState<'word' | 'row' | null>(null);
  const [warning, setWarning] = useState<BoardChange | null>(null);
  const [undo, setUndo] = useState<{
    label: string;
    run: () => Promise<void>;
  } | null>(null);

  const { grid } = board;
  const capacity = grid.columns * grid.rows;
  const onBoard = pageId === mainPageId;
  const pages = sawti.pages().filter((page) => page.id !== bodyPageId);
  const page = pages.find(({ id }) => id === pageId);
  const words = new Map(sawti.words().map((word) => [word.symbolId, word]));

  const folder = onBoard ? [] : sawti.folderWords(pageId);
  const used = folder.reduce((last, word) => Math.max(last, word.slot + 1), 0);
  // A full last screen gets an empty one after it, so a word can be added.
  const screens = onBoard ? 1 : Math.floor(used / capacity) + 1;
  const squares: readonly BoardSquare[] = onBoard
    ? board.squares
    : folder.flatMap(({ symbolId, slot, hidden }) => {
        const word = words.get(symbolId);
        if (!word || Math.floor(slot / capacity) !== screen) return [];
        const place = slot % capacity;
        return [
          {
            row: Math.floor(place / grid.columns) + 1,
            column: (place % grid.columns) + 1,
            word: { ...word, hidden },
          },
        ];
      });
  const wordAt = (square: Square | null): BoardWord | undefined =>
    squares.find(
      ({ row, column }) => row === square?.row && column === square.column,
    )?.word;
  const word = wordAt(selected);
  const slotOf = (square: Square) =>
    screen * capacity + (square.row - 1) * grid.columns + square.column - 1;

  const deselect = () => {
    setSelected(null);
    setMoving(false);
    setTarget(null);
  };
  const openPage = (id: string) => {
    deselect();
    setUndo(null);
    setScreen(0);
    setPageId(id);
  };

  // Hiding an urgent word asks first, however it happens (S4).
  const changeBoard = (change: BoardChange) => {
    const before = sawti.boardPlacements();
    if (hidesUrgentWord(before, change(before))) setWarning(() => change);
    else void sawti.editBoard(change);
  };

  /** Puts a word in the chosen square. */
  const put = (symbolId: string) => {
    if (!selected) return;
    if (onBoard) {
      changeBoard((list) => placeWord(list, symbolId, selected, grid));
      return;
    }
    const slot = slotOf(selected);
    void sawti.editFolder(pageId, (list) =>
      moveInFolder(addToFolder(list, [symbolId]), symbolId, slot),
    );
  };

  const setHidden = (hidden: boolean) => {
    if (!word) return;
    const { symbolId } = word;
    if (onBoard) changeBoard((list) => setWordHidden(list, symbolId, hidden));
    else {
      void sawti.editFolder(pageId, (list) =>
        list.map((item) =>
          item.symbolId === symbolId ? { ...item, hidden } : item,
        ),
      );
    }
  };

  /** Moves a word. If the square is taken, the two swap and no other moves. */
  const moveTo = (symbolId: string, to: Square) => {
    if (onBoard) void sawti.editBoard((list) => moveWord(list, symbolId, to, grid));
    else {
      const slot = slotOf(to);
      void sawti.editFolder(pageId, (list) => moveInFolder(list, symbolId, slot));
    }
    setSelected(to);
    setMoving(false);
    setTarget(null);
  };

  // A main word that the board has no room for stays in its folder (W7).
  const canRemove =
    word !== undefined &&
    !onBoard &&
    !overflowWords(pageId, sawti.boardPlacements(), builtInCatalogue).includes(
      word.symbolId,
    );
  const remove = () => {
    if (!word || !selected) return;
    const { symbolId } = word;
    if (onBoard) changeBoard((list) => clearSquare(list, selected));
    else {
      const old = folder.find((item) => item.symbolId === symbolId);
      void sawti.editFolder(pageId, (list) =>
        list.filter((item) => item.symbolId !== symbolId),
      );
      setUndo({
        label: adultCopy.removed,
        run: () =>
          sawti.editFolder(pageId, (list) =>
            // Its square may have another word by now.
            old && !list.some((item) => item.slot === old.slot || item.symbolId === symbolId)
              ? [...list, old]
              : addToFolder(list, [symbolId]),
          ),
      });
    }
  };

  const drawPanel = () => {
    if (!selected) {
      return (
        <>
          <Note>{adultCopy.chooseSquare}</Note>
          <Note>{adultCopy.dragSquare}</Note>
          {onBoard ? null : (
            <>
              {folder.length === 0 && pageId !== phrasesPageId ? (
                <Note>{adultCopy.emptyPage}</Note>
              ) : null}
              <Buttons>
                <AdultButton
                  label={adultCopy.addWords}
                  kind="strong"
                  onPress={() => setAdding(true)}
                />
              </Buttons>
              {used > capacity && settings.folderOverflow === 'basic' ? (
                <Note>{adultCopy.hiddenScreens}</Note>
              ) : null}
            </>
          )}
          {page && !page.builtIn ? (
            <>
              <SavedField
                key={page.id}
                label={adultCopy.pageName}
                value={page.title}
                onChange={(title) => void sawti.changePage(page.id, { title })}
              />
              <Note>{adultCopy.pageHelp}</Note>
            </>
          ) : null}
        </>
      );
    }
    if (moving && word) {
      const other = wordAt(target);
      return (
        <>
          <Note>{adultCopy.chooseTarget}</Note>
          <Buttons>
            <AdultButton
              label={
                other
                  ? `${adultCopy.confirmSwap} «${other.text}»`
                  : adultCopy.confirmMove
              }
              kind="strong"
              disabled={!target}
              onPress={() => {
                if (target) moveTo(word.symbolId, target);
              }}
            />
            <AdultButton
              label={adultCopy.cancel}
              onPress={() => {
                setMoving(false);
                setTarget(null);
              }}
            />
          </Buttons>
        </>
      );
    }
    if (!word) {
      return (
        <Buttons>
          <AdultButton label={adultCopy.addExisting} onPress={() => setPicking(true)} />
          <AdultButton label={adultCopy.addNew} onPress={() => setCreating(true)} />
        </Buttons>
      );
    }
    return (
      <WordPanel
        key={word.symbolId}
        word={word}
        pages={onBoard ? sawti.pages() : null}
        onOpensPage={(id) =>
          void sawti.editBoard((list) => setOpensPage(list, word.symbolId, id))
        }
        onNewPage={() => setNewPage('word')}
        onHidden={setHidden}
        onMove={() => setMoving(true)}
        onReplace={onBoard ? () => setPicking(true) : undefined}
        onRemove={onBoard || canRemove ? remove : undefined}
        onDeleted={(restore) => {
          setUndo({ label: adultCopy.deleted, run: restore });
          deselect();
        }}
      />
    );
  };

  const beside = window.width > window.height && window.width >= dimensions.wideSentenceBar;
  // A long panel must not stretch the squares beside it.
  const gridLimit = Math.max(
    window.height,
    grid.rows * (dimensions.squareMin + dimensions.gap),
  );
  return (
    <>
      <Choice
        label={adultCopy.choosePage}
        value={pageId}
        options={[
          { value: mainPageId, label: adultCopy.mainBoard },
          ...pages.map(({ id, title }) => ({ value: id, label: title })),
        ]}
        onChange={openPage}
      />
      <Buttons>
        <AdultButton label={adultCopy.addPage} onPress={() => setNewPage('row')} />
      </Buttons>
      {undo ? (
        <Buttons>
          <AdultButton
            label={`${undo.label} ${adultCopy.undo}`}
            onPress={() => {
              void undo.run();
              setUndo(null);
            }}
          />
        </Buttons>
      ) : null}
      {screens > 1 ? (
        <>
          <Choice
            label={adultCopy.screen}
            value={screen}
            options={Array.from({ length: screens }, (_, index) => ({
              value: index,
              label: String(index + 1),
            }))}
            onChange={(next) => {
              // While moving, the word stays chosen and only the target changes.
              if (moving) return;
              deselect();
              setScreen(next);
            }}
          />
          {screen > 0 && settings.folderOverflow === 'basic' ? (
            <Note>{adultCopy.notShown}</Note>
          ) : null}
        </>
      ) : null}
      <View style={[styles.editor, beside && styles.beside]}>
        <View style={beside ? [styles.gridBeside, { maxHeight: gridLimit }] : null}>
          <EditGrid
            grid={grid}
            squares={squares}
            label={adultCopy.choosePage}
            selected={selected}
            target={target}
            onSquare={(square) => {
              if (moving) setTarget(square);
              else setSelected(square);
            }}
            onDrop={(from, to) => {
              const dropped = wordAt(from);
              if (dropped) moveTo(dropped.symbolId, to);
            }}
            onDragging={onDragging}
          />
        </View>
        <View style={[styles.panel, beside && styles.panelBeside]}>{drawPanel()}</View>
      </View>
      {pageId === phrasesPageId ? <PhrasesEditor /> : null}
      {picking ? (
        <WordPicker
          title={adultCopy.addExisting}
          topicId={topicId}
          onTopic={setTopicId}
          onPick={({ symbolId }) => {
            setPicking(false);
            put(symbolId);
          }}
          onClose={() => setPicking(false)}
        />
      ) : null}
      {adding ? (
        <WordPicker
          title={adultCopy.addWords}
          topicId={topicId}
          onTopic={setTopicId}
          exclude={new Set(folder.map((item) => item.symbolId))}
          onPickMany={(symbolIds) => {
            setAdding(false);
            void sawti.editFolder(pageId, (list) => addToFolder(list, symbolIds));
          }}
          onClose={() => setAdding(false)}
        />
      ) : null}
      {newPage ? (
        <NewPageForm
          word={newPage === 'word' ? word?.text : undefined}
          onAdded={(id) => {
            if (newPage === 'word' && word) {
              void sawti.editBoard((list) => setOpensPage(list, word.symbolId, id));
            }
            setNewPage(null);
            openPage(id);
            setAdding(true);
          }}
          onClose={() => setNewPage(null)}
        />
      ) : null}
      {creating ? (
        <NewWordForm
          onAdded={(symbolId) => {
            setCreating(false);
            put(symbolId);
          }}
          onClose={() => setCreating(false)}
        />
      ) : null}
      {warning ? (
        <Dialog
          title={adultCopy.urgentTitle}
          text={adultCopy.urgentText}
          confirm={{
            label: adultCopy.urgentConfirm,
            danger: true,
            onPress: () => {
              void sawti.editBoard(warning);
              setWarning(null);
            },
          }}
          onClose={() => setWarning(null)}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  editor: { flexGrow: 1, gap: dimensions.adultPadding },
  beside: { flexDirection: 'row' },
  gridBeside: { flex: 1 },
  panel: {
    gap: dimensions.adultPadding,
    padding: dimensions.adultPadding,
    borderRadius: dimensions.radius,
    backgroundColor: colors.surface,
  },
  panelBeside: { width: dimensions.adultPanel },
});
