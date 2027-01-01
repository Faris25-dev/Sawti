import assert from 'node:assert/strict';
import test from 'node:test';
import { chooseDeviceVoice } from '../src/domain/deviceVoice.ts';
import { isConsentValid } from '../src/domain/consent.ts';
import {
  addToFolder,
  folderRow,
  folderScreens,
  moveInFolder,
  wordsNotShown,
} from '../src/domain/folders.ts';
import { largestGridThatFits, readyMadeGrid, squareAt } from '../src/domain/grid.ts';
import {
  clearSquare,
  hidesUrgentWord,
  moveWord,
  needsUrgentRow,
  placeWord,
  setOpensPage,
  setWordHidden,
} from '../src/domain/layoutEditing.ts';
import { matchesSearch } from '../src/domain/search.ts';
import { defaultSettings, repairSettings } from '../src/domain/settings.ts';
import { overflowWords, startingLayout } from '../src/domain/startingLayouts.ts';
import { planVoices } from '../src/domain/voice.ts';
import { chooseForm, resolveWord } from '../src/domain/wording.ts';
import { catalogue } from './helpers.mjs';

const at = (layout, row, column) =>
  layout.find((item) => item.row === row && item.column === column)?.symbolId;
const speaking = { dialect: 'jo', speaker: 'masculine', listener: 'man' };
const help = catalogue.symbols.get('help');

test('a finger finds the square under it, from the right', () => {
  const board = { x: 100, y: 50, width: 600, height: 400 };
  const grid = { columns: 6, rows: 4 };
  assert.deepEqual(squareAt({ x: 690, y: 60 }, board, grid), { row: 1, column: 1 });
  assert.deepEqual(squareAt({ x: 110, y: 440 }, board, grid), { row: 4, column: 6 });
  assert.equal(squareAt({ x: 90, y: 60 }, board, grid), null);
  assert.equal(squareAt({ x: 300, y: 451 }, board, grid), null);
});

test('ready-made sizes have the columns and rows of section 4.1', () => {
  const sizes = [2, 4, 6, 12, 16, 24];
  const read = (orientation) =>
    sizes.map((size) => {
      const { columns, rows } = readyMadeGrid(size, orientation);
      return `${columns}x${rows}`;
    });
  assert.deepEqual(read('sideways'), ['2x1', '2x2', '3x2', '4x3', '4x4', '6x4']);
  assert.deepEqual(read('upright'), ['2x1', '2x2', '2x3', '3x4', '4x4', '4x6']);
});

test('every allowed grid starts valid, with "hurts" at the bottom left', () => {
  for (const orientation of ['sideways', 'upright']) {
    const [columnLimit, rowLimit] = orientation === 'sideways' ? [8, 6] : [6, 8];
    for (let columns = 1; columns <= columnLimit; columns += 1) {
      for (let rows = 1; rows <= rowLimit; rows += 1) {
        const layout = startingLayout({ columns, rows }, orientation, catalogue);
        assert.equal(layout.length, Math.min(24, columns * rows));
        assert.equal(new Set(layout.map((i) => i.symbolId)).size, layout.length);
        assert.equal(
          new Set(layout.map((i) => `${i.row}:${i.column}`)).size,
          layout.length,
        );
        if (layout.some((item) => item.symbolId === 'hurts') && columns * rows <= 24) {
          const hurts = layout.find((item) => item.symbolId === 'hurts');
          if (columns >= 4 && rows >= 4) {
            assert.deepEqual([hurts.row, hurts.column], [rows, columns]);
          }
        }
      }
    }
  }
});

test('custom sizes start from a ready-made size on the bottom row', () => {
  const five = startingLayout({ columns: 5, rows: 4 }, 'sideways', catalogue);
  assert.equal(at(five, 4, 1), 'no');
  assert.equal(at(five, 4, 5), 'hurts');
  // The empty squares take the next unused words of table 4.2, top row first.
  assert.deepEqual(
    [at(five, 1, 5), at(five, 2, 5), at(five, 3, 5), at(five, 4, 4)],
    ['play', 'give_me', 'look', 'open'],
  );
  assert.equal(at(startingLayout({ columns: 1, rows: 1 }, 'upright', catalogue), 1, 1), 'want');
});

test('words that do not fit the board go to the right folder', () => {
  const small = startingLayout({ columns: 2, rows: 2 }, 'upright', catalogue);
  assert.deepEqual(overflowWords('people', small, catalogue), ['i', 'you', 'this']);
  assert.deepEqual(overflowWords('feelings', small, catalogue), ['not']);
  assert.deepEqual(overflowWords('phrases', small, catalogue), ['what', 'where', 'yes']);
  const full = startingLayout({ columns: 4, rows: 6 }, 'upright', catalogue);
  assert.deepEqual(overflowWords('verbs', full, catalogue), []);
  assert.ok(needsUrgentRow(small));
  assert.ok(!needsUrgentRow(full));
});

test('editing one square never moves another word', () => {
  const grid = { columns: 6, rows: 4 };
  const before = startingLayout(grid, 'sideways', catalogue);
  const others = (layout, ...ids) =>
    layout.filter((item) => !ids.includes(item.symbolId));
  const moved = moveWord(before, 'go', { row: 1, column: 1 }, grid);
  assert.equal(at(moved, 1, 1), 'go');
  assert.equal(at(moved, 2, 3), 'i');
  assert.deepEqual(others(moved, 'go', 'i'), others(before, 'go', 'i'));

  const placed = placeWord(before, 'bread', { row: 1, column: 1 }, grid);
  assert.equal(at(placed, 1, 1), 'bread');
  assert.equal(placed.length, 24);
  assert.equal(clearSquare(before, { row: 1, column: 1 }).length, 23);
  assert.throws(() => moveWord(before, 'go', { row: 5, column: 1 }, grid));

  assert.ok(hidesUrgentWord(before, setWordHidden(before, 'no', true)));
  assert.ok(!hidesUrgentWord(before, setWordHidden(before, 'go', true)));
  assert.equal(
    setOpensPage(before, 'eat', null).find((i) => i.symbolId === 'eat').opensPage,
    null,
  );
});

test('folder screens keep every word in its place', () => {
  const words = addToFolder([], ['a', 'b', 'c', 'd', 'e', 'f']);
  const grid = { columns: 2, rows: 2 };
  const ids = (screens) =>
    screens.map((s) => s.squares.map((q) => `${q.word.symbolId}${q.row}${q.column}`));
  assert.deepEqual(ids(folderScreens(words, grid, 'basic')), [
    ['a11', 'b12', 'c21', 'd22'],
  ]);
  assert.deepEqual(ids(folderScreens(words, grid, 'next')), [
    ['a11', 'b12', 'c21', 'd22'],
    ['e11', 'f12'],
  ]);
  const hidden = words.map((w) => (w.symbolId === 'b' ? { ...w, hidden: true } : w));
  assert.deepEqual(ids(folderScreens(hidden, grid, 'basic')), [['a11', 'c21', 'd22']]);
  assert.deepEqual(wordsNotShown(words, grid).map((w) => w.symbolId), ['e', 'f']);
  assert.deepEqual(
    moveInFolder(words, 'e', 1).map((w) => [w.symbolId, w.slot]),
    [['a', 0], ['b', 4], ['c', 2], ['d', 3], ['e', 1], ['f', 5]],
  );
});

test('the folder row has at most six buttons with typing', () => {
  const pages = (count) =>
    Array.from({ length: count }, (_, order) => ({
      id: `p${order}`, order, hidden: false, inFolderRow: true,
    }));
  assert.equal(folderRow(pages(5)).shown.length, 5);
  assert.equal(folderRow(pages(5)).more.length, 0);
  assert.equal(folderRow(pages(8)).shown.length, 4);
  assert.equal(folderRow(pages(8)).more.length, 4);
});

test('one function chooses every wording form', () => {
  const text = (listener) => chooseForm(help, { ...speaking, listener }).form.text;
  assert.deepEqual(['man', 'woman', 'group'].map(text), ['ساعدني', 'ساعديني', 'ساعدوني']);
  const tired = catalogue.symbols.get('tired');
  assert.equal(chooseForm(tired, { ...speaking, speaker: 'feminine' }).form.text, 'تعبانة');
  assert.equal(chooseForm(tired, { ...speaking, listener: 'woman' }).form.text, 'تعبان');
  assert.equal(chooseForm(help, { ...speaking, dialect: 'eg' }).missingDialect, true);
  const noPlural = { id: 'x', wording: { jo: { agreesWith: 'listener', base: { text: 'b' } } } };
  assert.equal(chooseForm(noPlural, { ...speaking, listener: 'group' }).formName, 'base');
});

test('a rewritten word never plays the recording of the old word', () => {
  assert.equal(resolveWord(help, { ...speaking, listener: 'woman' }).recording, 'jo/help.feminine');
  const changed = resolveWord(help, speaking, { text: 'عاونّي', audio: 'media:a.m4a' });
  assert.equal(changed.spoken, 'عاونّي');
  assert.equal(changed.recording, undefined);
  assert.equal(changed.familyAudio, 'media:a.m4a');
});

test('voices are tried in the agreed order, with one voice per sentence', () => {
  const spoken = (id, familyAudio) => ({
    symbolId: id, text: id, spoken: id, recording: id, ...(familyAudio && { familyAudio }),
  });
  const plan = (words, recorded, generated, online = false, wholeSentence = true) =>
    planVoices(words, {
      recorded: (id) => (recorded.includes(id) ? `r-${id}` : undefined),
      generated: (id) => (generated.includes(id) ? `g-${id}` : undefined),
      online,
      wholeSentence,
    }).map((a) => (a.kind === 'clips' ? a.clips.join('+') : `${a.kind}:${a.text}`));

  assert.deepEqual(plan([spoken('a', 'f-a')], ['a'], ['a'], true), [
    'f-a', 'r-a', 'g-a', 'online:a', 'device:a',
  ]);
  assert.deepEqual(plan([spoken('a', 'f-a'), spoken('b')], ['a', 'b'], []), [
    'r-a+r-b', 'device:a b',
  ]);
  assert.deepEqual(plan([spoken('a', 'f-a'), spoken('b')], ['b'], []), [
    'f-a+r-b', 'device:a b',
  ]);
  assert.deepEqual(plan([spoken('a'), spoken('b')], ['b'], []), ['device:a b']);
  assert.deepEqual(plan([], [], []), []);
  // Online, a sentence is read as one. Its words play when that fails.
  assert.deepEqual(plan([spoken('a'), spoken('b')], [], ['a', 'b'], true), [
    'online:a b', 'g-a+g-b', 'device:a b',
  ]);
  // The adult can choose word by word for a profile.
  assert.deepEqual(plan([spoken('a'), spoken('b')], [], ['a', 'b'], true, false), [
    'g-a+g-b', 'online:a b', 'device:a b',
  ]);
  assert.deepEqual(plan([spoken('a', 'f-a'), spoken('b')], [], ['a', 'b'], true), [
    'g-a+g-b', 'online:a b', 'device:a b',
  ]);
});

test('the device voice is Arabic and works offline', () => {
  const voice = (id, language, local) => ({ id, language, ...(local === undefined ? {} : { local }) });
  assert.equal(chooseDeviceVoice([voice('en', 'en-US')], 'jo'), null);
  assert.equal(chooseDeviceVoice([voice('ar-x-network', 'ar')], 'jo'), null);
  assert.equal(chooseDeviceVoice([voice('g', 'ar-SA', false)], 'jo'), null);
  assert.equal(chooseDeviceVoice([voice('a', 'ar-SA'), voice('b', 'ar-JO')], 'jo').id, 'b');
  assert.equal(chooseDeviceVoice([voice('s', 'ara-x-lvariant')], 'jo').id, 's');
});

test('broken settings fall back to the defaults', () => {
  assert.deepEqual(repairSettings({}), defaultSettings());
  const fixed = repairSettings({
    orientation: 'sideways', gridSize: { columns: 99, rows: 1 }, volume: 7, speed: NaN, touch: 'hold',
  });
  assert.deepEqual(fixed, { ...defaultSettings('sideways'), touch: 'hold' });
  assert.equal(defaultSettings('sideways').urgentRow, true);
});

test('search ignores hamza, taa marbuta and diacritics', () => {
  assert.ok(matchesSearch('حمّام', 'حمام'));
  assert.ok(matchesSearch('أخوي', 'اخوي'));
  assert.ok(matchesSearch('المستشفى', 'مستشفي'));
  assert.ok(matchesSearch('المدرسة', 'مدرسه'));
});

test('custom grids are limited by the space on the screen', () => {
  assert.deepEqual(largestGridThatFits({ width: 584, height: 400 }, 'sideways'), {
    columns: 7, rows: 5,
  });
  assert.deepEqual(largestGridThatFits({ width: 2000, height: 2000 }, 'upright'), {
    columns: 6, rows: 8,
  });
});

test('consent ends on its date', () => {
  const now = new Date('2027-01-05T00:00:00Z');
  const consent = { agreedAt: '2027-01-01T00:00:00Z', until: null, givenBy: 'user', purpose: 'x' };
  assert.equal(isConsentValid(null, now), false);
  assert.equal(isConsentValid(consent, now), true);
  assert.equal(isConsentValid({ ...consent, until: '2027-01-04T00:00:00Z' }, now), false);
});
