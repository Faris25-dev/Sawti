import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { amounts, bodyParts, painPhraseId } from '../src/data/bodyParts.ts';
import { bodyPageId } from '../src/data/pages.ts';
import { builtInCatalogue } from '../src/domain/catalogue.ts';
import { AppStore } from '../src/storage/appStore.ts';
import { catalogue } from './helpers.mjs';

const root = path.resolve(import.meta.dirname, '..');

test('every page a word opens exists and has something to show', () => {
  const pages = new Map(builtInCatalogue.pages.map((page) => [page.id, page]));
  const opens = Object.fromEntries(
    [...builtInCatalogue.symbols.values()]
      .filter((symbol) => symbol.opensPage)
      .map((symbol) => [symbol.id, symbol.opensPage]),
  );
  assert.deepEqual(opens, {
    go: 'places',
    eat: 'food',
    drink: 'drinks',
    play: 'toys',
    open: 'openable',
    hurts: 'body',
  });
  for (const pageId of Object.values(opens)) {
    assert.ok(pages.has(pageId));
    if (pageId !== bodyPageId) assert.ok(pages.get(pageId).words.length > 0);
  }
  assert.deepEqual(
    builtInCatalogue.pages.filter((page) => page.inFolderRow).map((page) => page.id),
    ['verbs', 'feelings', 'people', 'places', 'phrases'],
  );
});

test('every body part has its full sentences', () => {
  const ids = new Set(builtInCatalogue.phrases.map((phrase) => phrase.id));
  for (const { id } of bodyParts) {
    assert.ok(ids.has(painPhraseId(id)));
    for (const amount of amounts) assert.ok(ids.has(painPhraseId(id, amount.id)));
  }
  const arm = builtInCatalogue.phrases.find((phrase) => phrase.id === 'pain_arm');
  assert.equal(arm.wording.jo.base.text, 'إيدي بتوجعني');
});

test('every word has a picture, listed in the code and in the credits', async () => {
  const withoutPicture = ['not_adj', 'labneh', 'mansaf'];
  const code = await readFile(path.join(root, 'src/components/symbolPictures.ts'), 'utf8');
  const credits = await readFile(path.join(root, 'CREDITS.md'), 'utf8');
  const images = new Set(
    [...builtInCatalogue.symbols.values(), ...builtInCatalogue.phrases]
      .map((item) => item.image)
      .filter((image) => image && !withoutPicture.includes(image)),
  );
  for (const image of images) {
    assert.ok(code.includes(`  ${image}: require`), `${image} is not in the code`);
  }
  for (const [, file] of code.matchAll(/symbols\/([\w-]+\.png)'/g)) {
    await access(path.join(root, 'assets/symbols', file));
    assert.ok(credits.includes(`| ${file} |`), `${file} has no credit`);
  }
});

test('a preview saves nothing, and turning the board forgets the old size', async () => {
  const store = new AppStore({
    openStore: async () => {
      throw new Error('No storage in this test.');
    },
    catalogue,
    defaultName: 'test',
    orientation: () => 'sideways',
    media: {},
    keepFile: async (uri) => uri,
    removeUnusedFiles: async () => undefined,
    backupFolders: { supported: false, automatic: false },
  });
  const before = store.getState();
  const preview = store.previewBoard({ gridSize: { columns: 2, rows: 2 } });
  assert.equal(preview.squares.length, 4);
  assert.equal(store.getState(), before);

  await store.updateSettings({ gridSize: { columns: 4, rows: 3 } });
  assert.ok(store.getState().canRestoreBoard);
  await store.updateSettings({
    orientation: 'upright',
    gridSize: { columns: 3, rows: 4 },
  });
  assert.ok(!store.getState().canRestoreBoard);
  assert.ok(store.words().some((word) => word.symbolId === 'bread'));
});
