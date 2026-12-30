import assert from 'node:assert/strict';
import test from 'node:test';
import { quickPhrases } from '../src/data/quickPhrases.ts';
import { builtInCatalogue } from '../src/domain/catalogue.ts';
import { resolveWord } from '../src/domain/wording.ts';

const said = (id, listener) =>
  resolveWord(
    builtInCatalogue.phrases.find((phrase) => phrase.id === id),
    { dialect: 'jo', speaker: 'masculine', listener },
  ).text;

test('the app ships with the quick phrases of section 4.4, in order', () => {
  assert.deepEqual(
    quickPhrases.map((phrase) => phrase.wording.jo.base.text),
    [
      'أعطيني وقت',
      'ما فهمت',
      'عيدها لو سمحت',
      'مش هيك قصدي',
      'بدي دواي',
      'بدي أرتاح',
      'احكي مع أهلي',
    ],
  );
  const shipped = builtInCatalogue.phrases.map((phrase) => phrase.id);
  assert.ok(quickPhrases.every((phrase) => shipped.includes(phrase.id)));
});

test('phrase IDs never clash with each other or with a word', () => {
  // Recordings are named by ID, so a clash would play the wrong sound.
  const ids = builtInCatalogue.phrases.map((phrase) => phrase.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every((id) => !builtInCatalogue.symbols.has(id)));
});

test('a phrase said to someone follows the listener switch', () => {
  assert.equal(said('say_again', 'man'), 'عيدها لو سمحت');
  assert.equal(said('say_again', 'woman'), 'عيديها لو سمحتي');
  assert.equal(said('say_again', 'group'), 'عيدوها لو سمحتوا');
  assert.equal(said('talk_to_family', 'group'), 'احكوا مع أهلي');
  assert.equal(said('need_time', 'group'), 'أعطوني وقت');
  assert.equal(said('dont_understand', 'woman'), 'ما فهمت');
});
