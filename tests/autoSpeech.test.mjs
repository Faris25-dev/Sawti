import assert from 'node:assert/strict';
import test from 'node:test';
import { autoSpeechDelay } from '../src/domain/autoSpeech.ts';
import { defaultSettings, repairSettings } from '../src/domain/settings.ts';

const quiet = { waiting: true, words: 2, speaking: false, speakAfter: 3, sinceTouch: 0 };

test('the sentence waits for a quiet moment, and never talks over a word', () => {
  assert.equal(autoSpeechDelay(quiet), 3000);
  assert.equal(autoSpeechDelay({ ...quiet, sinceTouch: 1200 }), 1800);
  // A long word ended after the wait, so a short pause still follows it.
  assert.equal(autoSpeechDelay({ ...quiet, sinceTouch: 4000 }), 500);
  assert.equal(autoSpeechDelay({ ...quiet, speaking: true }), null);
  assert.equal(autoSpeechDelay({ ...quiet, words: 1 }), null);
  assert.equal(autoSpeechDelay({ ...quiet, waiting: false }), null);
  assert.equal(autoSpeechDelay({ ...quiet, speakAfter: 0 }), null);
});

test('the wait is on by default, and can be off', () => {
  assert.equal(defaultSettings().speakAfter, 3);
  assert.equal(repairSettings({ speakAfter: 0 }).speakAfter, 0);
  assert.equal(repairSettings({ speakAfter: 'soon' }).speakAfter, 3);
});
