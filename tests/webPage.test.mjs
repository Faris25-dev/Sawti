import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import http from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createWebPage } from '../server/webPage.mjs';

test('the web page is served with what saving, sounds and updates need', async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), 'sawti-'));
  const dist = path.join(root, 'dist');
  await mkdir(path.join(dist, 'assets'), { recursive: true });
  await writeFile(path.join(root, 'secret.txt'), 'secret');
  await writeFile(path.join(dist, 'index.html'), '<p>صوتي</p>');
  await writeFile(path.join(dist, 'offline.js'), 'const version = 1;');
  await writeFile(path.join(dist, 'assets/word.mp3'), '0123456789');
  const server = http.createServer(createWebPage(dist)).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(async () => {
    server.close();
    server.closeAllConnections();
    await rm(root, { recursive: true, force: true });
  });
  // Not fetch, because it cleans "../" out of an address.
  const get = (url, headers = {}, method = 'GET') =>
    new Promise((resolve, reject) => {
      http
        .request({ port: server.address().port, host: '127.0.0.1', path: url, headers, method }, (answer) => {
          const parts = [];
          answer.on('data', (part) => parts.push(part));
          answer.on('end', () =>
            resolve({ status: answer.statusCode, headers: answer.headers, body: Buffer.concat(parts) }),
          );
        })
        .on('error', reject)
        .end();
    });

  const page = await get('/?from=link');
  assert.equal(page.body.toString(), '<p>صوتي</p>');
  assert.equal(page.headers['cross-origin-opener-policy'], 'same-origin');
  assert.equal(page.headers['cross-origin-embedder-policy'], 'credentialless');
  assert.equal(page.headers['cache-control'], 'no-cache');
  assert.equal((await get('/offline.js')).headers['cache-control'], 'no-cache');
  assert.equal((await get('/', { 'accept-encoding': 'gzip' })).headers['content-encoding'], 'gzip');

  const sound = await get('/assets/word.mp3', { range: 'bytes=2-4' });
  assert.equal(sound.status, 206);
  assert.equal(sound.body.toString(), '234');
  assert.equal(sound.headers['content-range'], 'bytes 2-4/10');
  assert.match(sound.headers['cache-control'], /immutable/);

  assert.equal((await get('/', {}, 'HEAD')).body.length, 0);
  assert.equal((await get('/', {}, 'POST')).status, 405);
  for (const wrong of ['/missing.png', '/../secret.txt', '/%2e%2e/secret.txt', '/%', '/assets']) {
    const answer = await get(wrong);
    assert.equal(answer.status, 404, wrong);
    assert.ok(!answer.body.includes('secret'));
  }
});
