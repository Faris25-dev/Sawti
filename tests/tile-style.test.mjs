import assert from 'node:assert/strict';
import test from 'node:test';
import { repairStyle, styledTextSize } from '../src/domain/tileStyle.ts';
import { createBackup, parseBackup } from '../src/storage/backupFormat.ts';
import { tileBackgrounds, tileLook, tileTexts } from '../src/theme/tileLook.ts';
import { colors, fills } from '../src/theme/tokens.ts';
import { createStore, withDatabase } from './helpers.mjs';

const light = (hex) => {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const part = parseInt(hex.slice(at, at + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

test('every text colour can be read on every background (D8)', () => {
  for (const [back, shade] of Object.entries(tileBackgrounds)) {
    for (const [name, text] of Object.entries(tileTexts)) {
      const ratio = (light(shade) + 0.05) / (light(text) + 0.05);
      assert.ok(ratio >= 4.5, `${name} on ${back} is ${ratio.toFixed(2)}`);
    }
  }
});

test("a word's own look wins over the profile's, then its type's", () => {
  const settings = { fullColour: true, tileStyle: { thickness: 'none', bold: false } };
  const plain = tileLook({ type: 'verb' }, settings, 5);
  assert.equal(plain.background, fills.verb);
  assert.equal(plain.border, colors.verb);
  assert.equal(plain.borderWidth, 0);
  assert.equal(plain.weight, '400');
  const own = tileLook(
    { type: 'verb', style: { background: 'white', border: 'red', thickness: 'normal' } },
    settings,
    5,
  );
  assert.equal(own.background, colors.surface);
  assert.equal(own.border, colors.refuse);
  assert.equal(own.borderWidth, 5);
  assert.equal(own.weight, '400');
});

test('bigger text grows a short word, and never breaks a long one (D6)', () => {
  assert.equal(styledTextSize('لا', 24, 120, 16, 'biggest'), 36);
  assert.ok(styledTextSize('ساعدوني', 24, 120, 16, 'biggest') < 36);
  assert.ok(styledTextSize('ساعدوني', 24, 120, 16, 'biggest') >= 24);
  assert.equal(styledTextSize('لا', 18, 120, 16, 'small'), 16);
});

test('a broken or unknown look is dropped', () => {
  assert.deepEqual(repairStyle({ background: 'lava', bold: 'yes', text: 'red' }), { text: 'red' });
  assert.deepEqual(repairStyle(null), {});
});

test('a look is saved, backed up, and can go back to the original', () =>
  withDatabase(async (database) => {
    const { store } = createStore(database);
    await store.start();
    const style = { background: 'orange', textSize: 'big' };
    await store.changeWord('i', { style });
    await store.updateSettings({ tileStyle: { textPlace: 'top' } });

    const second = createStore(database).store;
    await second.start();
    assert.deepEqual(second.wordChange('i'), { style });
    assert.deepEqual(second.getState().settings.tileStyle, { textPlace: 'top' });
    assert.deepEqual(second.words().find((word) => word.symbolId === 'i').style, style);

    const data = second.data;
    const restored = parseBackup(JSON.stringify(createBackup([data], new Date())));
    assert.deepEqual(restored.profiles[0].changes.i, { style });
    assert.deepEqual(restored.profiles[0].settings.tileStyle, { textPlace: 'top' });

    await second.changeWord('i', { style: null });
    assert.deepEqual(second.wordChange('i'), {});
  }));
