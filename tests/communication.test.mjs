import assert from 'node:assert/strict';
import test from 'node:test';
import {
  chooseWordForm,
  mainBoard,
  wordingForListener,
} from '../src/data/mainBoard.ts';
import {
  appendSentenceWord,
  clearSentence,
  defaultOrientationForScreen,
  findMainBoardSymbol,
  getMainBoardRows,
  sentenceText,
  undoSentenceWord,
} from '../src/domain/communication.ts';

test('the approved Jordanian 24-word board uses its fixed right-to-left positions', () => {
  assert.equal(mainBoard.length, 24);
  const rows = getMainBoardRows();
  assert.equal(rows.length, 6);
  const approvedPositions = [
    ['i', 'you', 'this', 'what'],
    ['want', 'like', 'go', 'where'],
    ['eat', 'drink', 'play', 'more'],
    ['give_me', 'look', 'open', 'come'],
    ['help', 'wait', 'toilet', 'yes'],
    ['no', 'not', 'stop', 'hurts'],
  ];
  assert.deepEqual(
    rows.map((row) => row.map((item) => item.id)),
    approvedPositions,
  );
  assert.deepEqual(
    mainBoard.map(({ row, column }) => [row, column]),
    rows.flatMap((items, rowIndex) =>
      items.map((item, columnIndex) => [rowIndex + 1, columnIndex + 1]),
    ),
  );
});

test('all four urgent words stay on the main board in their approved cells', () => {
  const urgent = mainBoard.filter((item) => item.urgent);
  assert.deepEqual(
    urgent.map(({ id, row, column }) => [id, row, column]),
    [
      ['toilet', 5, 3],
      ['no', 6, 1],
      ['stop', 6, 3],
      ['hurts', 6, 4],
    ],
  );
});

test('tablet layouts use the approved sideways order while phones remain upright', () => {
  assert.deepEqual(
    getMainBoardRows(mainBoard, 'sideways').map((row) =>
      row.map((symbol) => symbol.id),
    ),
    [
      ['i', 'you', 'this', 'what', 'where', 'more'],
      ['want', 'like', 'go', 'eat', 'drink', 'play'],
      ['give_me', 'look', 'open', 'come', 'help', 'wait'],
      ['no', 'not', 'stop', 'toilet', 'yes', 'hurts'],
    ],
  );
  assert.equal(defaultOrientationForScreen(600, 960), 'sideways');
  assert.equal(defaultOrientationForScreen(1024, 768), 'sideways');
  assert.equal(defaultOrientationForScreen(390, 844), 'upright');
  assert.equal(defaultOrientationForScreen(844, 390), 'upright');
});

test('built-in Arabic wording and listener variants match the approved forms', () => {
  assert.deepEqual(
    mainBoard.map(({ id, wording }) => [id, wording.jo?.base.text]),
    [
      ['i', 'أنا'],
      ['you', 'إنت'],
      ['this', 'هاد'],
      ['what', 'شو'],
      ['want', 'بدي'],
      ['like', 'بحب'],
      ['go', 'أروح'],
      ['where', 'وين'],
      ['eat', 'آكل'],
      ['drink', 'أشرب'],
      ['play', 'ألعب'],
      ['more', 'كمان'],
      ['give_me', 'أعطيني'],
      ['look', 'شوف'],
      ['open', 'افتح'],
      ['come', 'تعال'],
      ['help', 'ساعدني'],
      ['wait', 'استنى'],
      ['toilet', 'حمّام'],
      ['yes', 'آه'],
      ['no', 'لا'],
      ['not', 'ما'],
      ['stop', 'خلص'],
      ['hurts', 'بوجعني'],
    ],
  );

  const listenerForms = [
    ['look', 'شوف', 'شوفي', 'شوفوا'],
    ['open', 'افتح', 'افتحي', 'افتحوا'],
    ['come', 'تعال', 'تعالي', 'تعالوا'],
    ['help', 'ساعدني', 'ساعديني', 'ساعدوني'],
    ['wait', 'استنى', 'استني', 'استنوا'],
  ];
  for (const [id, man, woman, group] of listenerForms) {
    const symbol = findMainBoardSymbol(id);
    assert.equal(wordingForListener(symbol, 'man'), man);
    assert.equal(wordingForListener(symbol, 'woman'), woman);
    assert.equal(wordingForListener(symbol, 'group'), group);
  }
  assert.equal(wordingForListener(findMainBoardSymbol('you'), 'group'), 'إنتو');
  assert.equal(wordingForListener(findMainBoardSymbol('want'), 'woman'), 'بدي');

  const missingSaudi = {
    ...findMainBoardSymbol('help'),
    wording: { jo: findMainBoardSymbol('help').wording.jo },
  };
  assert.equal(
    chooseWordForm(missingSaudi, {
      dialect: 'sa',
      speaker: 'masculine',
      listener: 'woman',
    }).text,
    'ساعديني',
  );
});

test('sentence building snapshots listener wording, undo, clear, and speak text', () => {
  const initial = [];
  const afterWant = appendSentenceWord(
    initial,
    findMainBoardSymbol('want'),
    'man',
  );
  const afterHelp = appendSentenceWord(
    afterWant,
    findMainBoardSymbol('help'),
    'woman',
  );

  assert.deepEqual(initial, []);
  assert.equal(sentenceText(afterHelp), 'بدي ساعديني');
  const nextListener = appendSentenceWord(
    afterHelp,
    findMainBoardSymbol('help'),
    'group',
  );
  assert.equal(sentenceText(nextListener), 'بدي ساعديني ساعدوني');
  assert.equal(sentenceText(undoSentenceWord(nextListener)), 'بدي ساعديني');
  assert.deepEqual(clearSentence(), []);
  assert.deepEqual(undoSentenceWord([]), []);
});
