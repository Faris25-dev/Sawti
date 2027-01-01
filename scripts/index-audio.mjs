// Lists every sound in assets/audio in src/speech/recordings.ts, so the app
// ships with it and it plays offline. Run it after adding or removing sounds.
import { readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const name = /^[\w-]+\.(base|feminine|plural)\.(m4a|mp3|wav)$/;

// Generated sounds have one folder for each voice, such as generated/girl/jo.
// The voices on trial are in generated/telnyx/girl/jo and generated/telnyx/boy/jo.
async function list(kind, voices = ['']) {
  const lines = [];
  const seen = new Set();
  for (const place of voices.flatMap((voice) =>
    ['jo', 'sa', 'eg'].map((dialect) => path.posix.join(voice, dialect)),
  )) {
    const directory = path.join(root, 'assets/audio', kind, place);
    const files = await readdir(directory).catch((error) => {
      if (error.code === 'ENOENT') return [];
      throw error;
    });
    for (const file of files.filter((item) => !item.startsWith('.')).sort()) {
      if (!name.test(file)) {
        throw new Error(
          `${kind}/${place}/${file}: name it like help.feminine.m4a`,
        );
      }
      const key = `${place}/${file.replace(/\.\w+$/, '')}`;
      if (seen.has(key)) throw new Error(`${kind}/${key} is there twice.`);
      seen.add(key);
      lines.push(
        `  '${key}': require('../../assets/audio/${kind}/${place}/${file}'),`,
      );
    }
  }
  const body = lines.length ? `{\n${lines.join('\n')}\n}` : '{}';
  console.log(`${kind}: ${lines.length} sounds`);
  return `export const ${kind}: Record<string, number> = ${body};\n`;
}

await writeFile(
  path.join(root, 'src/speech/recordings.ts'),
  '// Made by "pnpm audio:index" from assets/audio. Do not edit by hand.\n' +
    [await list('recorded'), await list('generated', ['girl', 'boy', 'telnyx/girl', 'telnyx/boy'])].join('\n'),
);
