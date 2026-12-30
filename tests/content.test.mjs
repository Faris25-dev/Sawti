import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { amounts, bodyParts, painPhraseId } from '../src/data/bodyParts.ts';
import { libraryTopics, topicWords } from '../src/data/library/index.ts';
import { bodyPageId } from '../src/data/pages.ts';
import { pictureChoices } from '../src/data/pictureChoices.ts';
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
  const files = ['symbolPictures.ts', 'libraryPictures.ts', 'choicePictures.ts'];
  const code = (
    await Promise.all(
      files.map((file) => readFile(path.join(root, 'src/components', file), 'utf8')),
    )
  ).join('\n');
  const credits = await readFile(path.join(root, 'CREDITS.md'), 'utf8');
  const images = new Set(
    [...builtInCatalogue.symbols.values(), ...builtInCatalogue.phrases]
      .map((item) => item.image ?? item.id)
      .filter((image) => image && !withoutPicture.includes(image)),
  );
  for (const image of images) {
    assert.ok(code.includes(`  ${image}: require`), `${image} is not in the code`);
  }
  for (const [, file] of code.matchAll(/symbols\/([\w/-]+\.png)'/g)) {
    await access(path.join(root, 'assets/symbols', file));
    assert.ok(credits.includes(`| ${file} |`), `${file} has no credit`);
  }
});

test('every other picture an adult can choose is there', async () => {
  const file = path.join(root, 'src/components/choicePictures.ts');
  const code = await readFile(file, 'utf8');
  assert.ok(pictureChoices.apple.length >= 2);
  for (const [id, images] of Object.entries(pictureChoices)) {
    assert.ok(builtInCatalogue.symbols.has(id), id);
    assert.equal(new Set(images).size, images.length, id);
    for (const image of images) {
      assert.ok(!builtInCatalogue.symbols.has(image), `${image} is also a word`);
      assert.ok(code.includes(`/choices/${image}.png'`), `${image} is not in the code`);
    }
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

test('the library shows every word once and says what it shows', () => {
  const { symbols } = builtInCatalogue;
  const listed = libraryTopics.flatMap((topic) => {
    assert.equal(new Set(topic.words).size, topic.words.length, topic.id);
    return topic.words;
  });
  for (const id of listed) assert.ok(symbols.has(id), id);
  // A second "تلفون", from an older version.
  const missing = [...symbols.keys()].filter((id) => !listed.includes(id));
  assert.deepEqual(missing, ['phone_call']);

  const bare = (text) => text.replace(/[\u064B-\u0652\u0670]/g, '');
  const texts = new Set();
  for (const { id, wording } of symbols.values()) {
    const { text } = wording.jo.base;
    if (id !== 'phone_call') assert.ok(!texts.has(text), `${text} is there twice`);
    texts.add(text);
  }
  for (const { wording } of topicWords) {
    for (const form of [wording.jo.base, wording.jo.feminine, wording.jo.plural]) {
      if (form?.spoken) assert.equal(bare(form.spoken), bare(form.text));
    }
  }
});
