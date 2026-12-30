import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import test from 'node:test';
import { pages } from '../src/data/pages.ts';
import { pronunciationJo } from '../src/data/pronunciation.ts';
import { builtInCatalogue } from '../src/domain/catalogue.ts';
import { pickWords } from '../src/domain/library.ts';
import { withDiacritics } from '../src/domain/pronunciation.ts';
import { resolvePageName } from '../src/domain/wording.ts';
import { SpeechEngine } from '../src/speech/engine.ts';

const bare = (text) => text.replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا');
const vowels = /[\u064B-\u0652]/;
const read = (text) => withDiacritics(text, 'jo');

test('every built-in word and phrase has a checked spelling for the voice', () => {
  const missing = [...builtInCatalogue.symbols.values(), ...builtInCatalogue.phrases]
    .flatMap(({ wording: { jo } }) => [jo.base, jo.feminine, jo.plural])
    .filter(Boolean)
    .flatMap((form) => (form.spoken ?? form.text).split(' '))
    .filter((word) => !vowels.test(read(word)) && pronunciationJo[word] === undefined);
  assert.deepEqual(missing, []);
});

test('every folder name has a spelling, and its own sound unless it is renamed', async () => {
  for (const { id, title, inFolderRow } of pages.filter((page) => page.inFolderRow)) {
    assert.ok(inFolderRow && title.split(' ').every((word) => read(word) !== word), title);
    const { recording } = resolvePageName({ id, title }, title);
    for (const voice of ['girl', 'boy']) {
      await access(`assets/audio/generated/${voice}/${recording}.mp3`);
    }
    assert.equal(resolvePageName({ id, title: 'اسم جديد' }, title).recording, undefined);
  }
});

test('only diacritics change, never the letters', () => {
  for (const [shown, spoken] of Object.entries(pronunciationJo)) {
    if (['بازل', 'مي'].includes(shown)) continue; // In English letters, on purpose.
    assert.equal(bare(spoken), bare(shown));
  }
  assert.equal(bare(read('بدي 2 كنافة، هسا!')), 'بدي 2 كنافة، هسا!');
});

test('words are read from a sentence, joined to و, or typed without hamza', () => {
  assert.equal(read('بدي مي'), 'بِدِّي my');
  assert.equal(read('وبطني'), 'وْبَطْنِي');
  assert.equal(read('وين'), 'وِين');
  assert.equal(read('اروح'), 'أَرُوح');
  assert.equal(read('حمّام'), 'حَمَّام');
});

test('forms that look alike stay apart, and typed vowels are kept', () => {
  assert.equal(read('استنى'), 'اِسْتَنَّى');
  assert.equal(read('استني'), 'اِسْتَنِّي');
  assert.equal(read('إنت'), 'إِنْتَ');
  assert.equal(read('إنتِ'), 'إِنْتِ');
  assert.equal(read('سمحتَ'), 'سمحتَ');
  assert.equal(withDiacritics('بدي', 'eg'), 'بدي');
});

test('the online and device voices both get the diacritics', async () => {
  const heard = [];
  const engine = new SpeechEngine({
    recorded: () => undefined,
    generated: () => undefined,
    playClip: async () => { throw new Error('offline'); },
    playDevice: async (text) => { heard.push(['device', text]); },
  });
  engine.setOnlineVoice({
    getAudio: async (text) => { heard.push(['online', text]); return 'data:,'; },
  });
  await engine.speak(
    { words: [{ symbolId: 'typed', text: 'بدي مي', spoken: 'بدي مي' }], dialect: 'jo', onlineAllowed: true },
    { onError: assert.fail },
  );
  assert.deepEqual(heard, [['online', 'بِدِّي my'], ['device', 'بِدِّي مي']]);
});

test('library words help typed text, and the checked list wins', () => {
  assert.equal(read('كتاب'), 'كْتَاب');
  assert.equal(read('أكل'), 'آكُل');
  // "ألفّ" and "ألف" look the same without the shadda, so neither is guessed.
  assert.equal(read('ألف'), 'ألف');
});

test('search finds a word by its own text first, then by its formal name', () => {
  const word = (symbolId, text, find) => ({ symbolId, text, find, builtIn: true });
  const words = [word('cat', 'بسة'), word('a', 'مصاري', 'نقود'), word('b', 'نقود زمان')];
  assert.deepEqual(pickWords(words, [], null, 'نقود').map((item) => item.symbolId), ['b', 'a']);
  assert.deepEqual(
    pickWords(words, [{ id: 't', title: 't', words: ['a', 'gone'] }], 't', '').map((item) => item.symbolId),
    ['a'],
  );
});
