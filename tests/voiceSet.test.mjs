import assert from 'node:assert/strict';
import test from 'node:test';
import { generatedName } from '../src/speech/voiceSet.ts';

const sounds = { 'girl/jo/no.base': 1, 'girl/jo/yes.base': 2, 'telnyx/girl/jo/no.base': 3 };

test('the chosen voices never use a trial sound', () => {
  assert.equal(generatedName(sounds, 'jo/no.base', 'girl', 'elevenlabs'), 'girl/jo/no.base');
});

test('the trial voices fall back to the chosen ones', () => {
  assert.equal(generatedName(sounds, 'jo/no.base', 'girl', 'telnyx'), 'telnyx/girl/jo/no.base');
  assert.equal(generatedName(sounds, 'jo/yes.base', 'girl', 'telnyx'), 'girl/jo/yes.base');
  assert.equal(generatedName(sounds, 'jo/no.base', 'boy', 'telnyx'), undefined);
});
