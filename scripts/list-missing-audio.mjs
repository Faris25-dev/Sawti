// Prints the Jordanian recordings that are still needed: file name and words.
import { access } from 'node:fs/promises';
import path from 'node:path';
import { builtInCatalogue } from '../src/domain/catalogue.ts';

const folder = path.resolve(import.meta.dirname, '../assets/audio/recorded/jo');
let missing = 0;
for (const item of [
  ...builtInCatalogue.symbols.values(),
  ...builtInCatalogue.phrases,
]) {
  for (const form of ['base', 'feminine', 'plural']) {
    const words = item.wording.jo?.[form];
    if (!words) continue;
    const exists = await access(path.join(folder, `${item.id}.${form}.m4a`)).then(
      () => true,
      () => false,
    );
    if (exists) continue;
    missing += 1;
    console.log(`${item.id}.${form}.m4a\t${words.spoken ?? words.text}`);
  }
}
console.log(`\n${missing} recordings are missing.`);
