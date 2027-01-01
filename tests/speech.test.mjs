import assert from 'node:assert/strict';
import test from 'node:test';
import { SpeechEngine } from '../src/speech/engine.ts';

const word = (id) => ({ symbolId: id, text: id, spoken: id, recording: id });

function setup({ clips = [], failing = [] } = {}) {
  const played = [];
  const play = (name) => async (what, options) => {
    if (failing.includes(what)) throw new Error(`${what} failed`);
    options.onStart();
    played.push(`${name}:${what}`);
    await new Promise((resolve) => {
      const timer = setTimeout(resolve, 20);
      options.signal.addEventListener('abort', () => {
        clearTimeout(timer);
        played.push(`stopped:${what}`);
        resolve();
      });
    });
  };
  const engine = new SpeechEngine({
    recorded: (id) => (clips.includes(id) ? id : undefined),
    generated: () => undefined,
    playClip: play('clip'),
    playDevice: play('device'),
  });
  const events = [];
  const callbacks = {
    onStart: () => events.push('start'),
    onEnd: () => events.push('end'),
    onVoice: (voice) => events.push(voice),
    onError: () => events.push('error'),
  };
  const speak = (words, extra = {}) =>
    engine.speak({ words, dialect: 'jo', ...extra }, callbacks);
  return { engine, played, events, speak };
}

test('twenty quick taps play only the last word and build no queue', async () => {
  const { played, events, speak } = setup();
  await Promise.all(Array.from({ length: 20 }, (_, i) => speak([word(`w${i}`)])));
  assert.equal(played.at(-1), 'device:w19');
  assert.equal(played.filter((item) => item.startsWith('stopped:')).length, 19);
  assert.equal(events.filter((item) => item === 'end').length, 1);
  assert.ok(!events.includes('error'));
});

test('a sentence plays its recordings in order', async () => {
  const { played, events, speak } = setup({ clips: ['a', 'b'] });
  await speak([word('a'), word('b')]);
  assert.deepEqual(played, ['clip:a', 'clip:b']);
  assert.equal(events[0], 'start');
  assert.equal(events.filter((item) => item === 'start').length, 1);
  assert.equal(events.at(-1), 'end');
});

test('a broken recording falls back, and total failure is reported', async () => {
  const first = setup({ clips: ['a'], failing: ['a'] });
  await first.speak([word('a')]);
  assert.deepEqual(first.events, ['error']); // The device voice failed too.

  const second = setup({ clips: ['a', 'b'], failing: ['b'] });
  await second.speak([word('a'), word('b')]);
  assert.deepEqual(second.played, ['clip:a', 'device:a b']);
});

test('online speech needs consent and gives up after two seconds', async () => {
  const { engine, played, speak } = setup();
  let asked = 0;
  let aborted = false;
  engine.setOnlineVoice({
    getAudio: (_text, { signal }) => {
      asked += 1;
      return new Promise(() =>
        signal.addEventListener('abort', () => (aborted = true)),
      );
    },
  });
  await speak([word('a')]);
  assert.equal(asked, 0);

  const started = Date.now();
  await speak([word('a')], { onlineAllowed: true });
  assert.equal(asked, 1);
  assert.ok(aborted);
  assert.ok(Date.now() - started < 2300);
  assert.equal(played.at(-1), 'device:a');

  engine.setOnlineVoice({ getAudio: async () => 'https://example.test/a.mp3' });
  await speak([word('a')], { onlineAllowed: true });
  assert.equal(played.at(-1), 'clip:https://example.test/a.mp3');
});

test('without internet, a sentence falls back to its word sounds', async () => {
  const { engine, played, events, speak } = setup({ clips: ['a', 'b'] });
  engine.setOnlineVoice({ getAudio: async () => { throw new Error('offline'); } });
  await speak([word('a'), word('b')], { onlineAllowed: true });
  assert.deepEqual(played, ['clip:a', 'clip:b']);
  assert.ok(!events.includes('error'));
});

test('the generated sound matches the voice of the profile', async () => {
  const played = [];
  const engine = new SpeechEngine({
    recorded: () => undefined,
    generated: (name, voice) => `${voice}/${name}`,
    playClip: async (clip) => { played.push(clip); },
    playDevice: async () => { played.push('device'); },
  });
  const say = (voice) =>
    engine.speak({ words: [word('a')], dialect: 'jo', voice }, { onError: assert.fail });
  await say('girl');
  await say('boy');
  assert.deepEqual(played, ['girl/a', 'boy/a']);
});

test('both voices have a sound for every main word and quick phrase', async () => {
  const { readdir } = await import('node:fs/promises');
  const { builtInCatalogue } = await import('../src/domain/catalogue.ts');
  const { quickPhrases } = await import('../src/data/quickPhrases.ts');
  const items = [
    ...builtInCatalogue.mainWords.map((id) => builtInCatalogue.symbols.get(id)),
    ...quickPhrases,
  ];
  for (const voice of ['girl', 'boy']) {
    const files = new Set(await readdir(`assets/audio/generated/${voice}/jo`));
    const missing = items.flatMap(({ id, wording: { jo } }) =>
      ['base', 'feminine', 'plural'].filter(
        (form) => jo[form] && !files.has(`${id}.${form}.mp3`),
      ).map((form) => `${voice}/${id}.${form}`),
    );
    assert.deepEqual(missing, []);
  }
});
