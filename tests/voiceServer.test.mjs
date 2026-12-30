import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import test from 'node:test';
import { createVoiceApi } from '../server/voiceApi.mjs';
import { createOnlineVoice } from '../src/speech/onlineVoice.ts';

const listen = (server, t) =>
  new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve(`http://127.0.0.1:${server.address().port}`);
    });
    t.after(() => {
      server.closeAllConnections();
      server.close();
    });
  });

/** A pretend voice company, so no test spends credits. */
async function setup(t, { status = 200, ...limits } = {}) {
  const asked = [];
  let finish;
  const finished = new Promise((resolve) => (finish = resolve));
  const company = await listen(
    createServer(async (request, response) => {
      let body = '';
      for await (const part of request) body += part;
      asked.push({ url: request.url, key: request.headers['xi-api-key'], ...JSON.parse(body) });
      response.writeHead(status);
      if (status !== 200) return response.end('no');
      response.write('first ');
      await finished;
      response.end('second');
    }),
    t,
  );
  const server = await listen(
    createServer(createVoiceApi({ key: 'test-key', service: company, ...limits })),
    t,
  );
  const say = (text, voice = 'girl', dialect = 'jo') =>
    createOnlineVoice(`${server}/`).getAudio(text, {
      dialect,
      voice,
      signal: AbortSignal.timeout(5000),
    });
  return { asked, finish, server, say };
}

test('a sentence comes back as a link that plays before it is finished', async (t) => {
  const { asked, finish, say } = await setup(t);
  const link = await say('بِدِّي أَرُوح', 'boy');
  assert.match(asked[0].url, /kU20U5bOr9ND3yqlsdwV\/stream/);
  assert.equal(asked[0].key, 'test-key');
  assert.equal(asked[0].text, 'بِدِّي أَرُوح');

  const response = await fetch(link, { headers: { range: 'bytes=0-' } });
  const reader = response.body.getReader();
  assert.equal(Buffer.from((await reader.read()).value).toString(), 'first ');
  finish();
  assert.equal(Buffer.from((await reader.read()).value).toString(), 'second');
  assert.equal((await reader.read()).done, true);
});

test('an iPad can ask for a piece and learns the full length', async (t) => {
  const { finish, say } = await setup(t);
  const link = await say('مرحبا');
  const piece = fetch(link, { headers: { range: 'bytes=0-1' } });
  finish();
  const response = await piece;
  assert.equal(response.status, 206);
  assert.equal(response.headers.get('content-range'), 'bytes 0-1/12');
  assert.equal(await response.text(), 'fi');
});

test('the same sentence is made once, and each voice has its own', async (t) => {
  const { asked, say } = await setup(t);
  assert.equal(await say('مرحبا'), await say('مرحبا'));
  assert.notEqual(await say('مرحبا', 'boy'), await say('مرحبا'));
  assert.equal(asked.length, 2);
});

test('wrong and expensive requests are refused', async (t) => {
  const { asked, say } = await setup(t, { charactersPerDay: 10, requestsPerMinute: 5 });
  await assert.rejects(say('  '), /400/);
  await assert.rejects(say('ا'.repeat(301)), /400/);
  await assert.rejects(say('مرحبا', 'constructor'), /400/);
  await say('مرحبا');
  await assert.rejects(say('مرحبا يا'), /429/); // Over ten characters today.
  await assert.rejects(say('مرحبا'), /429/); // The sixth request this minute.
  await assert.rejects(say('مرحبا', 'girl', 'eg'), /only Jordanian/);
  assert.equal(asked.length, 1);
});

test('nothing typed, and no key, is ever logged or sent back', async (t) => {
  const logged = [];
  t.mock.method(console, 'error', (...parts) => logged.push(parts.join(' ')));
  const { say, server } = await setup(t, { status: 401 });
  await assert.rejects(say('سر'), /502/);
  assert.deepEqual(logged, ['The voice service answered 401.']);
  assert.deepEqual(await (await fetch(`${server}/api/voice`)).json(), { ready: true });
});

test('without a key the server says it is not ready', async (t) => {
  const { say, server } = await setup(t, { key: undefined });
  await assert.rejects(say('مرحبا'), /503/);
  assert.deepEqual(await (await fetch(`${server}/api/voice`)).json(), { ready: false });
});
