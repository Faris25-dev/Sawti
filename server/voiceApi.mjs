// Turns typed Jordanian text into Sara's or Majdi's voice for the app (C18).
// It holds the ElevenLabs key, never logs or saves the text, and forgets each
// sound after five minutes. It needs Node 22 and no packages.
import { randomUUID } from 'node:crypto';

const voices = {
  girl: 'jAAHNNqlbAX9iWjJPEtE', // Sara
  boy: 'kU20U5bOr9ND3yqlsdwV', // Majdi
};
const longestText = 300;
const largestBody = 4096;
const keepFor = 5 * 60 * 1000;
const makingLimit = 20_000;

const headers = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'content-type',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'cross-origin-resource-policy': 'cross-origin',
  'cache-control': 'no-store',
};

class Refused extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function readJson(request) {
  let body = '';
  request.setEncoding('utf8');
  for await (const part of request) {
    body += part;
    if (body.length > largestBody) throw new Refused(413, 'Too long.');
  }
  try {
    return JSON.parse(body);
  } catch {
    throw new Refused(400, 'Not JSON.');
  }
}

/** Answers every address under /api/. server/start.mjs sends them here. */
export function createVoiceApi({
  key,
  service = 'https://api.elevenlabs.io',
  charactersPerDay = 2000,
  requestsPerMinute = 60,
}) {
  /** id -> { parts, done, failed, waiting }. Only ever in memory. */
  const sounds = new Map();
  /** voice and text -> id, so a repeated sentence costs nothing. */
  const recent = new Map();
  const visitors = new Map();
  let day = '';
  let used = 0;

  function countVisitor(request) {
    const forwarded = String(request.headers['x-forwarded-for'] ?? '');
    const visitor = forwarded.split(',').at(-1).trim() || request.socket.remoteAddress;
    const minute = Math.floor(Date.now() / 60_000);
    if (visitors.get('minute') !== minute) {
      visitors.clear();
      visitors.set('minute', minute);
    }
    const count = (visitors.get(`from ${visitor}`) ?? 0) + 1;
    visitors.set(`from ${visitor}`, count);
    if (count > requestsPerMinute) throw new Refused(429, 'Too many requests.');
  }

  function countCharacters(text) {
    const today = new Date().toISOString().slice(0, 10);
    if (today !== day) {
      day = today;
      used = 0;
    }
    if (used + text.length > charactersPerDay) {
      throw new Refused(429, 'The daily limit is reached.');
    }
    used += text.length;
  }

  /** Answers when the first part of the sound is here, about one second. */
  async function make(voice, text) {
    const name = `${voice} ${text}`;
    const known = recent.get(name);
    if (known) return known;
    if (!key) throw new Refused(503, 'The key is missing.');
    countCharacters(text);

    // At a lower quality, a browser waits for most of the sound before it plays.
    const response = await fetch(
      `${service}/v1/text-to-speech/${voices[voice]}/stream?output_format=mp3_44100_128`,
      {
        method: 'POST',
        headers: { 'xi-api-key': key, 'content-type': 'application/json' },
        body: JSON.stringify({ text, model_id: 'eleven_v4', language_code: 'ar' }),
        signal: AbortSignal.timeout(makingLimit),
      },
    );
    if (!response.ok || !response.body) {
      await response.body?.cancel();
      // The status is enough to find the problem. The text is never logged.
      console.error(`The voice service answered ${response.status}.`);
      throw new Refused(502, 'The voice service failed.');
    }
    const reader = response.body.getReader();
    const first = await reader.read();
    if (first.done) throw new Refused(502, 'The sound is empty.');

    const id = randomUUID();
    const sound = { parts: [first.value], done: false, failed: false, waiting: new Set() };
    const forget = () => {
      sounds.delete(id);
      if (recent.get(name) === id) recent.delete(name);
    };
    const wake = () => {
      for (const resume of sound.waiting) resume();
      sound.waiting.clear();
    };
    sounds.set(id, sound);
    recent.set(name, id);
    setTimeout(forget, keepFor).unref();
    void (async () => {
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          sound.parts.push(value);
          wake();
        }
      } catch {
        sound.failed = true;
        forget();
      }
      sound.done = true;
      wake();
    })();
    return id;
  }

  const more = (sound) => new Promise((resolve) => sound.waiting.add(resolve));

  async function sendSound(request, response, sound) {
    const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? '');
    // Apple's player asks for a small piece first and needs the full length.
    if (range && !(range[1] === '0' && range[2] === '')) {
      while (!sound.done) await more(sound);
      if (sound.failed) throw new Refused(502, 'The sound is broken.');
      const whole = Buffer.concat(sound.parts);
      const from = Number(range[1]);
      const to = Math.min(range[2] ? Number(range[2]) : Infinity, whole.length - 1);
      if (from > to) throw new Refused(416, 'No such part.');
      response.writeHead(206, {
        ...headers,
        'content-type': 'audio/mpeg',
        'accept-ranges': 'bytes',
        'content-range': `bytes ${from}-${to}/${whole.length}`,
        'content-length': to - from + 1,
      });
      response.end(whole.subarray(from, to + 1));
      return;
    }
    // The others can start before the whole sound is made.
    response.writeHead(200, { ...headers, 'content-type': 'audio/mpeg' });
    for (let next = 0; !response.destroyed; ) {
      if (next < sound.parts.length) response.write(sound.parts[next++]);
      else if (sound.done) break;
      else await more(sound);
    }
    if (sound.failed) response.destroy();
    else response.end();
  }

  async function answer(request, response) {
    const { method, url = '/' } = request;
    if (method === 'OPTIONS') {
      response.writeHead(204, headers).end();
      return;
    }
    if (method === 'GET' && url === '/api/voice') {
      response.writeHead(200, { ...headers, 'content-type': 'application/json' });
      response.end(JSON.stringify({ ready: Boolean(key) }));
      return;
    }
    if (method === 'GET' && url.startsWith('/api/sounds/')) {
      const sound = sounds.get(url.slice('/api/sounds/'.length));
      if (!sound) throw new Refused(404, 'No such sound.');
      await sendSound(request, response, sound);
      return;
    }
    if (method === 'POST' && url === '/api/sounds') {
      countVisitor(request);
      const body = await readJson(request);
      const text = typeof body?.text === 'string' ? body.text.trim() : '';
      if (!text || text.length > longestText) throw new Refused(400, 'Wrong text.');
      if (!Object.hasOwn(voices, body.voice)) throw new Refused(400, 'Wrong voice.');
      const id = await make(body.voice, text);
      response.writeHead(201, { ...headers, 'content-type': 'application/json' });
      response.end(JSON.stringify({ sound: `/api/sounds/${id}` }));
      return;
    }
    throw new Refused(404, 'Not found.');
  }

  return (request, response) => {
    answer(request, response).catch((error) => {
      const status = error instanceof Refused ? error.status : 502;
      if (!(error instanceof Refused)) console.error(`Failed: ${error?.name}.`);
      if (response.headersSent) response.destroy();
      else {
        response.writeHead(status, { ...headers, 'content-type': 'application/json' });
        response.end(JSON.stringify({ error: error instanceof Refused ? error.message : 'Failed.' }));
      }
    });
  };
}
