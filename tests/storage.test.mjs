import assert from 'node:assert/strict';
import test from 'node:test';
import { addToFolder, moveInFolder } from '../src/domain/folders.ts';
import { clearSquare, moveWord, placeWord, setOpensPage } from '../src/domain/layoutEditing.ts';
import {
  currentDatabaseVersion,
  migrateDatabase,
  migrationSql,
} from '../src/storage/migrations.ts';
import { createBackup, parseBackup } from '../src/storage/backupFormat.ts';
import { ProfileStore } from '../src/storage/profileStore.ts';
import { createStore, withDatabase } from './helpers.mjs';
import { SqliteTestDatabase } from './sqliteTestDatabase.mjs';

const settle = (time = 40) => new Promise((resolve) => setTimeout(resolve, time));
const find = (state, id) =>
  state.board.squares.find((square) => square.word.symbolId === id);

async function reopen(databasePath, check) {
  const database = new SqliteTestDatabase(databasePath);
  try {
    const { store } = createStore(database);
    await store.start();
    await check(store);
  } finally {
    database.close();
  }
}

test('old data survives the move to columns and rows', async () => {
  await withDatabase(async (database) => {
    await database.execAsync('PRAGMA foreign_keys = ON');
    await database.execAsync(migrationSql[1]);
    await database.runAsync(
      "INSERT INTO profiles VALUES ('p1', 'Old', 'jo', 'feminine', 'group', 1)",
    );
    await database.runAsync(
      `INSERT INTO profile_settings VALUES
       ('p1', 12, 'sideways', 1, 'return', 'speakButton', 'hold', 1, 'word', 1, 'child', 0.7, 1.2)`,
    );
    await database.runAsync(
      "INSERT INTO user_changes VALUES ('p1', 'want', 'ميّة', 'local.png', NULL)",
    );
    await database.execAsync(migrationSql[2]);
    await database.runAsync(
      "INSERT INTO placements VALUES ('p1', 'main', 12, 'sideways', 'go', 3, 4, 1, 'places')",
    );
    await database.runAsync(
      "INSERT INTO placements VALUES ('p1', 'main', 2, 'sideways', 'more', 2, 1, 0, NULL)",
    );
    await database.execAsync('PRAGMA user_version = 2');

    await migrateDatabase(database);
    const data = await new ProfileStore(database).loadProfile('p1');
    assert.equal(data.profile.listener, 'group');
    assert.deepEqual(data.settings, {
      gridSize: { columns: 4, rows: 3 },
      orientation: 'sideways',
      urgentRow: true,
      folderOverflow: 'basic',
      afterWord: 'return',
      speakOn: 'speakButton',
      speakSentence: 'whole',
      touch: 'hold',
      ignoreDoubleTaps: true,
      labels: 'word',
      fullColour: true,
      tileStyle: {},
      look: 'child',
      volume: 0.7,
      speed: 1.2,
    });
    assert.deepEqual(data.changes, { want: { text: 'ميّة', image: 'local.png' } });
    const layout = (columns, rows) =>
      data.layouts.find((l) => l.gridSize.columns === columns && l.gridSize.rows === rows);
    assert.equal(data.layouts.length, 2);
    assert.deepEqual(layout(4, 3).placements, [
      { symbolId: 'go', row: 3, column: 4, hidden: true, opensPage: 'places' },
    ]);
    assert.deepEqual(layout(2, 1).placements, [
      { symbolId: 'more', row: 1, column: 2, hidden: false },
    ]);
  });
});

test('a profile saved with a setting that is gone still opens', async () => {
  await withDatabase(async (database) => {
    for (const version of [1, 2, 3, 4]) await database.execAsync(migrationSql[version]);
    await database.runAsync(
      "INSERT INTO profiles VALUES ('p1', 'سامي', 'jo', 'masculine', 'man', 1)",
    );
    await database.runAsync(
      "INSERT INTO profile_settings VALUES ('p1', 4, 3, NULL, NULL, 'sideways', 1, 'next', 'stay', 'everyTap', 'press', 0, 'both', 0, 'adult', 1, 1, 5)",
    );
    await database.execAsync('PRAGMA user_version = 4');

    await migrateDatabase(database);
    const { profile, settings } = await new ProfileStore(database).loadProfile('p1');
    assert.equal(profile.name, 'سامي');
    assert.deepEqual(settings.gridSize, { columns: 4, rows: 3 });
    assert.equal(settings.folderOverflow, 'next');
    assert.equal(settings.speakOn, 'everyTap');
    assert.equal('speakAfter' in settings, false);
  });
});

test('a database from a newer app version is not modified', async () => {
  await withDatabase(async (database) => {
    await database.execAsync('PRAGMA user_version = 99');
    await assert.rejects(migrateDatabase(database), /newer than supported/);
    assert.equal((await database.getFirstAsync('PRAGMA user_version')).user_version, 99);
  });
});

test('the first open shows a full board, and the first change is saved', async () => {
  await withDatabase(async (database, databasePath) => {
    const { store } = createStore(database);
    assert.equal(store.getState().board.squares.length, 24); // Before loading.
    await store.start();
    assert.equal((await database.getFirstAsync('PRAGMA user_version')).user_version, currentDatabaseVersion);
    assert.equal(store.getState().firstOpen, true);
    await store.updateProfile({ listener: 'woman' });
    assert.equal(store.getState().firstOpen, false);
    assert.equal(find(store.getState(), 'help').word.text, 'ساعديني');
    await reopen(databasePath, (again) => {
      assert.equal(again.getState().firstOpen, false);
      assert.equal(find(again.getState(), 'help').word.text, 'ساعديني');
    });
  });
});

test('a 3 x 3 board with a swap and an empty square is the same after reopening', async () => {
  await withDatabase(async (database, databasePath) => {
    const { store } = createStore(database);
    await store.start();
    const other = await store.addProfile('Other');
    const before = store.getState().board;
    const mine = await store.addProfile('Mine');
    const grid = { columns: 3, rows: 3 };
    await store.updateSettings({ gridSize: grid });
    await store.editBoard((words) => moveWord(words, 'want', { row: 1, column: 1 }, grid));
    await store.editBoard((words) => clearSquare(words, { row: 3, column: 3 }));
    await store.editBoard((words) => setOpensPage(words, 'go', 'people'));
    const saved = store.getState().board;
    assert.equal(saved.squares.length, 8);
    assert.equal(find(store.getState(), 'go').word.opensPage, 'people');
    assert.equal(saved.urgentRow.length, 4);

    await reopen(databasePath, async (again) => {
      assert.equal(again.getState().profile.id, mine);
      assert.deepEqual(again.getState().board, saved);
      await again.openProfile(other);
      assert.deepEqual(again.getState().board, before);
    });
  });
});

test('going from 24 to 4 and back puts every word back', async () => {
  await withDatabase(async (database) => {
    const { store } = createStore(database);
    await store.start();
    await store.editBoard((words) =>
      moveWord(words, 'no', { row: 1, column: 1 }, { columns: 6, rows: 4 }),
    );
    const before = store.getState().board;
    await store.updateSettings({ gridSize: { columns: 2, rows: 2 } });
    assert.equal(store.getState().board.squares.length, 4);
    assert.equal(store.getState().canRestoreBoard, true);
    assert.ok(store.page('people').notShown.length === 0);
    assert.deepEqual(
      store.folderWords('people').map((word) => word.symbolId),
      ['mum', 'i', 'you', 'this'],
    );
    await store.restorePreviousBoard();
    assert.deepEqual(store.getState().board, before);
    assert.deepEqual(store.folderWords('people').map((w) => w.symbolId), ['mum']);
  });
});

test('an adult can add, change, hide, delete and undo', async () => {
  await withDatabase(async (database, databasePath) => {
    const { store } = createStore(database);
    await store.start();
    const grid = store.getState().settings.gridSize;
    const id = await store.addWord({ text: 'كنافة', type: 'thing', image: 'media:k.jpg' });
    await store.editFolder('food', (words) => addToFolder(words, [id]));
    await store.editBoard((words) => placeWord(words, id, { row: 1, column: 1 }, grid));
    await store.changeWord('bread', { image: 'media:bread.jpg' });
    const folder = await store.addPage({ title: 'حيوانات' });
    await store.changePage('people', { hidden: true });
    const phrase = await store.addPhrase({ text: 'وين جدّي؟' });

    const undo = await store.deleteWord(id);
    assert.equal(find(store.getState(), id), undefined);
    await undo();
    assert.deepEqual(find(store.getState(), id), {
      row: 1,
      column: 1,
      word: { ...find(store.getState(), id).word, text: 'كنافة' },
    });
    assert.ok(store.folderWords('food').some((word) => word.symbolId === id));
    await assert.rejects(store.deleteWord('bread'), /only be hidden/);
    await assert.rejects(store.deletePage('food'), /only be hidden/);

    await reopen(databasePath, async (again) => {
      const state = again.getState();
      assert.equal(find(state, id).word.text, 'كنافة');
      const bread = again.page('food').screens[0].find((s) => s.word.symbolId === 'bread');
      assert.equal(bread.word.image, 'media:bread.jpg');
      assert.equal(bread.word.text, 'ar-bread');
      const shown = state.board.folders.shown.map((page) => page.id);
      assert.deepEqual(shown, ['verbs', 'feelings', 'phrases', folder]);
      assert.equal(state.quickPhrases.at(-1).symbolId, phrase);
      await again.changeWord('bread', { image: null });
      const original = again.page('food').screens[0].find((s) => s.word.symbolId === 'bread');
      assert.equal(original.word.image, 'bread');
    });
  });
});

test('a page made for a word keeps its words and stays out of the folder row', async () => {
  await withDatabase(async (database, databasePath) => {
    const { store, folder } = createStore(database);
    await store.start();
    const id = await store.addPage({ title: 'المزرعة', inFolderRow: false });
    await store.editBoard((words) => setOpensPage(words, 'where', id));
    await store.editFolder(id, (words) => addToFolder(words, ['bread', 'who']));
    await store.chooseBackupFolder();
    const check = (state, page) => {
      assert.equal(find(state, 'where').word.opensPage, id);
      const row = [...state.board.folders.shown, ...state.board.folders.more];
      assert.ok(!row.some((item) => item.id === id));
      assert.equal(page.page.title, 'المزرعة');
      assert.deepEqual(page.screens[0].map((s) => s.word.symbolId), ['bread', 'who']);
    };
    await reopen(databasePath, async (again) => check(again.getState(), again.page(id)));

    await withDatabase(async (fresh) => {
      const { store: next } = createStore(fresh, { folder });
      await next.start();
      const found = await next.readBackup();
      await next.restoreBackup(found.backup, found.folderUri, 'keepBoth');
      check(next.getState(), next.page(id));
      const undo = await next.deletePage(id);
      assert.equal(next.page(id), null);
      await undo();
      check(next.getState(), next.page(id));
      await next.changePage(id, { inFolderRow: true });
      const { shown, more } = next.getState().board.folders;
      assert.ok([...shown, ...more].some((item) => item.id === id));
    });
  });
});

test('a built-in page can lose, gain and reorder words', async () => {
  await withDatabase(async (database, databasePath) => {
    const { store, folder } = createStore(database);
    await store.start();
    const ids = (from, page) => from.page(page).screens[0].map((s) => s.word.symbolId);
    await store.editFolder('food', (words) => words.filter((w) => w.symbolId !== 'rice'));
    await store.editFolder('food', (words) => addToFolder(words, ['who']));
    await store.editFolder('food', (words) => moveInFolder(words, 'soup', 1));
    await store.editFolder('people', () => []);
    const food = ['bread', 'soup', 'chicken', 'egg', 'cheese', 'apple', 'who'];
    assert.deepEqual(ids(store, 'food'), food);
    await store.chooseBackupFolder();

    await withDatabase(async (fresh) => {
      const { store: next } = createStore(fresh, { folder });
      await next.start();
      const found = await next.readBackup();
      await next.restoreBackup(found.backup, found.folderUri, 'keepBoth');
      assert.deepEqual(ids(next, 'food'), food);
      assert.deepEqual(ids(next, 'people'), []);
    });
    await reopen(databasePath, async (again) => {
      assert.deepEqual(ids(again, 'food'), food);
      assert.deepEqual(ids(again, 'people'), []);
      await again.editFolder('food', (words) => addToFolder(words, ['rice']));
      assert.equal(ids(again, 'food').at(-1), 'rice');
    });
  });
});

test('a bad change throws and leaves the board as it was', async () => {
  await withDatabase(async (database) => {
    const { store } = createStore(database);
    await store.start();
    const before = store.getState().board;
    await assert.rejects(
      store.editBoard((words) => [...words, { ...words[0], symbolId: 'bread' }]),
      /same board position/,
    );
    assert.deepEqual(store.getState().board, before);
  });
});

test('the board still works when storage does not', async () => {
  const { store } = createStore(null, {
    options: { openStore: async () => { throw new Error('No storage'); } },
  });
  await store.start();
  assert.equal(store.getState().status, 'ready');
  assert.equal(store.getState().saveFailed, true);
  await store.updateProfile({ listener: 'group' });
  assert.equal(find(store.getState(), 'help').word.text, 'ساعدوني');
  assert.equal(store.getState().saveFailed, true);
});

test('a failed save is kept on screen and saved with the next change', async () => {
  await withDatabase(async (database, databasePath) => {
    const { store } = createStore(database);
    await store.start();
    await store.updateProfile({ name: 'Mine' });
    const run = database.runAsync.bind(database);
    database.runAsync = async () => { throw new Error('Disk full'); };
    await store.updateProfile({ listener: 'woman' });
    assert.equal(store.getState().saveFailed, true);
    assert.equal(store.getState().profile.listener, 'woman');
    database.runAsync = run;
    await store.updateSettings({ volume: 0.5 });
    assert.equal(store.getState().saveFailed, false);
    await reopen(databasePath, (again) => {
      assert.equal(again.getState().profile.listener, 'woman');
      assert.equal(again.getState().settings.volume, 0.5);
    });
  });
});

test('many changes at once are all saved', async () => {
  await withDatabase(async (database, databasePath) => {
    const { store } = createStore(database);
    await store.start();
    await Promise.all(
      Array.from({ length: 20 }, (_, i) => store.changeWord('want', { text: `w${i}` })),
    );
    await store.updateSettings({ labels: 'word' });
    await reopen(databasePath, (again) => {
      assert.equal(find(again.getState(), 'want').word.text, 'w19');
      assert.equal(again.getState().settings.labels, 'word');
    });
  });
});

test('copying and deleting profiles leaves the others alone', async () => {
  await withDatabase(async (database) => {
    const { store } = createStore(database);
    await store.start();
    const first = await store.addProfile('First');
    await store.changeWord('want', { text: 'mine' });
    const copy = await store.copyProfile(first, 'Copy');
    assert.equal(find(store.getState(), 'want').word.text, 'mine');
    await store.changeWord('want', { text: 'copy' });
    await store.openProfile(first);
    assert.equal(find(store.getState(), 'want').word.text, 'mine');
    await store.deleteProfile(copy);
    assert.deepEqual(store.getState().profiles.map((p) => p.id), [first]);
    await assert.rejects(store.deleteProfile(first), /last profile/);
  });
});

test('online voice consent is saved for one profile only', async () => {
  await withDatabase(async (database, databasePath) => {
    const { store } = createStore(database);
    await store.start();
    const first = await store.addProfile('First');
    await store.allowOnlineVoice({
      agreedAt: new Date().toISOString(), until: null, givenBy: 'guardian', purpose: 'voice',
    });
    assert.equal(store.getState().onlineVoiceAllowed, true);
    await store.addProfile('Second');
    assert.equal(store.getState().onlineVoiceAllowed, false);
    await reopen(databasePath, async (again) => {
      await again.openProfile(first);
      assert.equal(again.getState().onlineVoiceAllowed, true);
      await again.stopOnlineVoice();
      assert.equal(again.getState().onlineVoiceAllowed, false);
    });
  });
});

test('a backup restores everything after the app is deleted', async () => {
  await withDatabase(async (database) => {
    const { store, media, folder } = createStore(database);
    await store.start();
    media.files.set('photo.jpg', new Uint8Array([1, 2, 3]));
    await store.changeWord('bread', { image: 'media:photo.jpg' });
    assert.equal(store.getState().backup.remind, true);
    assert.equal(await store.chooseBackupFolder(), true);
    await store.updateSettings({ gridSize: { columns: 5, rows: 4 } });
    await settle();
    assert.equal(store.getState().backup.waiting, false);
    assert.equal([...folder.files.keys()].filter((n) => n.endsWith('.json')).length, 1);

    await withDatabase(async (fresh) => {
      const { store: next, media: newMedia } = createStore(fresh, { folder });
      await next.start();
      const found = await next.readBackup();
      assert.equal(found.result, 'found');
      assert.deepEqual(next.existingProfiles(found.backup), []);
      assert.equal(await next.restoreBackup(found.backup, found.folderUri, 'keepBoth'), 0);
      assert.deepEqual(next.getState().board, store.getState().board);
      assert.deepEqual(newMedia.files.get('photo.jpg'), new Uint8Array([1, 2, 3]));
      assert.equal(next.page('food').screens[0][0].word.image, 'media:photo.jpg');

      await next.changeWord('want', { text: 'edited' });
      await next.restoreBackup(found.backup, found.folderUri, 'keepBoth');
      assert.equal(next.getState().profiles.length, 2);
      await next.restoreBackup(found.backup, found.folderUri, 'replace');
      assert.equal(next.getState().profiles.length, 2);
      assert.equal(find(next.getState(), 'want').word.text, 'بدي');
    });
  });
});

test('a failed backup keeps the old copy and tells the adult', async () => {
  await withDatabase(async (database) => {
    const { store, folder } = createStore(database);
    await store.start();
    await store.updateProfile({ name: 'Mine' });
    await store.chooseBackupFolder();
    const old = [...folder.files.keys()];
    folder.failOn = 'text';
    await store.updateProfile({ name: 'Changed' });
    await settle();
    assert.equal(store.getState().backup.failed, true);
    assert.equal(store.getState().backup.waiting, true);
    assert.deepEqual([...folder.files.keys()], old);
    assert.equal(store.getState().profile.name, 'Changed');
  });
});

test('damaged and newer backups are refused, and an older good one is used', async () => {
  await withDatabase(async (database) => {
    const { store, folder } = createStore(database);
    await store.start();
    await store.updateProfile({ name: 'Mine' });
    await store.chooseBackupFolder();
    const good = [...folder.files.values()][0];
    folder.files.set('sawti-backup-9999999999999.json', good.slice(0, 50));
    assert.equal((await store.readBackup()).result, 'found');
    folder.files.clear();
    assert.equal((await store.readBackup()).result, 'none');
    folder.files.set('sawti-backup-1.json', '{"app":"sawti","formatVersion":9}');
    assert.equal((await store.readBackup()).result, 'newerVersion');
    const unsafe = good.replace('"changes":{}', '"changes":{"i":{"image":"media:../../x.jpg"}}');
    assert.notEqual(unsafe, good);
    folder.files.set('sawti-backup-1.json', unsafe);
    assert.equal((await store.readBackup()).result, 'damaged');
  });
});

test('a board saved with a retired word shows the new one in its square', async () => {
  await withDatabase(async (database, databasePath) => {
    const { store } = createStore(database);
    await store.start();
    // What an older version of the app saved.
    const old = (list) =>
      list.map((item) => (item.symbolId === 'give_me' ? { ...item, symbolId: 'do' } : item));
    await store.editBoard(old);
    await store.editBoard((list) => setOpensPage(list, 'play', 'do'));
    await store.changePage('do', { title: 'old page' });
    assert.equal(find(store.getState(), 'give_me'), undefined);

    const check = (state) => {
      const { row, column, word } = find(state, 'give_me');
      assert.deepEqual([row, column, word.opensPage], [3, 1, null]);
      assert.equal(state.board.squares.length, 24);
      assert.equal(find(state, 'play').word.opensPage, null);
      assert.ok(![...state.board.folders.shown, ...state.board.folders.more]
        .some((page) => page.id === 'do'));
    };
    await reopen(databasePath, async (next) => {
      check(next.getState());
      await next.editBoard((list) => clearSquare(list, { row: 1, column: 1 }));
      assert.equal(next.getState().saveFailed, false);
    });
    await reopen(databasePath, (next) => {
      assert.ok(find(next.getState(), 'give_me'));
      assert.equal(find(next.getState(), 'i'), undefined);
    });

    const saved = await new ProfileStore(database).loadProfile(store.getState().profile.id);
    const backup = createBackup(
      [{ ...saved, layouts: saved.layouts.map((l) => ({ ...l, placements: old(l.placements) })) }],
      new Date(),
    );
    const [restored] = parseBackup(JSON.stringify(backup)).profiles;
    const ids = restored.layouts.flatMap((l) => l.placements.map((item) => item.symbolId));
    assert.ok(ids.includes('give_me') && !ids.includes('do'));
  });
});
