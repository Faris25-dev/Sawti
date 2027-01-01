import assert from 'node:assert/strict';
import test from 'node:test';
import { builtInCatalogue } from '../src/domain/catalogue.ts';
import { createSoundFinder } from '../src/domain/wordSounds.ts';
import { SpeechEngine } from '../src/speech/engine.ts';
import { SoundMaker } from '../src/speech/soundMaker.ts';
import { createStore, withDatabase } from './helpers.mjs';

const wait = (time) => new Promise((resolve) => setTimeout(resolve, time));

test('a written word uses the sound of the same built-in word', () => {
  const find = createSoundFinder(builtInCatalogue, () => true);
  assert.equal(find('بدي'), 'jo/want.base');
  assert.equal(find('  بدي '), 'jo/want.base');
  assert.equal(find('كلمة مش موجودة'), undefined);
  // "آكل" and "أكل" are two words, and so are "حمّام" and "حمام".
  assert.notEqual(find('حمّام'), find('حمام'));
  assert.equal(createSoundFinder(builtInCatalogue, () => false)('بدي'), undefined);
});

test('a changed word plays its saved sound before the device voice', async () => {
  const played = [];
  const play = (kind) => async (what) => void played.push(`${kind}:${what}`);
  const engine = new SpeechEngine({
    recorded: () => undefined,
    generated: () => undefined,
    saying: (text, voice) => (text === 'أهلا' ? `media:${voice}` : undefined),
    playClip: play('clip'),
    playDevice: play('device'),
  });
  const words = [{ symbolId: 'i', text: 'أهلا', spoken: 'أهلا' }];
  await engine.speak({ words, dialect: 'jo', voice: 'girl' }, { onError: assert.fail });
  assert.deepEqual(played, ['clip:media:girl']);
});

function maker({ failing = new Set() } = {}) {
  const asked = [];
  const saved = [];
  const sounds = new SoundMaker({
    online: {
      getAudio: async (text) => {
        asked.push(text);
        if (failing.has(text)) throw new Error('No internet.');
        return `link:${text}`;
      },
    },
    save: async (voice, text, sound) => void saved.push([voice, text, sound]),
    typingDelay: 20,
    retryDelay: 20,
  });
  return { sounds, asked, saved, failing };
}

test('nothing is sent before consent, or while the adult is still typing', async () => {
  const { sounds, asked, saved } = maker();
  sounds.want({ texts: ['سلام'], voice: 'boy', allowed: false });
  await wait(40);
  assert.deepEqual(asked, []);
  sounds.want({ texts: ['سل'], voice: 'boy', allowed: true });
  await wait(5);
  sounds.want({ texts: ['سلامات'], voice: 'boy', allowed: true });
  await wait(60);
  assert.deepEqual(asked, ['سلامات']);
  assert.deepEqual(saved, [['boy', 'سلامات', 'link:سلامات']]);
});

test('a sound that failed is shown, and made when the internet is back', async () => {
  const { sounds, saved, failing } = maker({ failing: new Set(['سلامات']) });
  sounds.want({ texts: ['سلامات'], voice: 'girl', allowed: true });
  await wait(30);
  assert.ok(sounds.getFailed().has('سلامات'));
  failing.clear();
  await wait(80);
  assert.equal(saved.length, 1);
  assert.equal(sounds.getFailed().size, 0);
  sounds.want({ texts: [], voice: 'girl', allowed: true });
});

test('sounds are kept after closing, and dropped when no word needs them', () =>
  withDatabase(async (database) => {
    const { store } = createStore(database);
    await store.start();
    await store.changeWord('i', { text: 'أهلاً ' });
    assert.deepEqual(store.writtenTexts(), ['أهلا']);
    await store.saveSound('boy', 'أهلا', 'one');

    let kept;
    const options = { removeUnusedFiles: async (used) => void (kept = used) };
    const second = createStore(database, { options }).store;
    await second.start();
    assert.equal(second.madeSound('boy', 'أهلا'), 'media:one');
    assert.equal(second.madeSound('girl', 'أهلا'), undefined);
    assert.deepEqual(kept, ['media:one']);

    await second.changeWord('i', { text: null });
    const third = createStore(database, { options }).store;
    await third.start();
    assert.equal(third.madeSound('boy', 'أهلا'), undefined);
    assert.deepEqual(kept, []);
  }));
