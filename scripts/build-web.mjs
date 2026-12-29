// Builds the web page into dist/. Then it moves files out of folders named
// "node_modules" or starting with a dot, because many static hosts skip those,
// and the page could not save anything without the database file inside.
import { spawnSync } from 'node:child_process';
import { access, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
await rm(dist, { recursive: true, force: true });
const built = spawnSync(
  'pnpm',
  ['exec', 'expo', 'export', '--platform', 'web', '--output-dir', 'dist'],
  { cwd: root, stdio: 'inherit' },
);
if (built.status !== 0) process.exit(built.status ?? 1);

const all = (await readdir(dist, { recursive: true, withFileTypes: true }))
  .filter((item) => item.isFile())
  .map((item) => path.join(item.parentPath, item.name));
const scripts = all.filter((file) => file.endsWith('.js'));

for (const file of all) {
  const from = path.relative(dist, file).split(path.sep).join('/');
  if (!from.startsWith('assets/node_modules/')) continue;
  const to = `assets/${path.basename(file)}`;
  let used = false;
  for (const script of scripts) {
    const code = await readFile(script, 'utf8');
    if (!code.includes(from)) continue;
    used = true;
    await writeFile(script, code.replaceAll(from, to));
  }
  if (!used) throw new Error(`No script uses ${from}. Check the Expo version.`);
  await rename(file, path.join(dist, to));
}
await rm(path.join(dist, 'assets/node_modules'), { recursive: true, force: true });
await access(path.join(dist, 'index.html'));
console.log('The web page is ready in dist/.');
