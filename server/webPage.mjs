// Serves the built web page in dist/. server/start.mjs sends it every request
// that is not for the voice.
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';

const compress = promisify(gzip);
const types = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.wasm': 'application/wasm',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};
const smallerWithGzip = new Set(['.css', '.html', '.js', '.json', '.svg', '.ttf', '.wasm']);

async function load(folder, name) {
  const file = path.join(folder, name);
  // Nothing outside the folder can be asked for.
  if (!file.startsWith(folder + path.sep)) return null;
  try {
    if (!(await stat(file)).isFile()) return null;
    const body = await readFile(file);
    const type = path.extname(file).toLowerCase();
    return {
      body,
      zipped: smallerWithGzip.has(type) ? await compress(body) : null,
      type: types[type] ?? 'application/octet-stream',
    };
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return null;
    throw error;
  }
}

function nameOf(url) {
  try {
    const name = decodeURIComponent(url.split('?')[0]);
    if (name.includes('\0')) return null;
    return name === '/' ? '/index.html' : name;
  } catch {
    return null; // A broken address.
  }
}

/** The piece of a sound that Safari asks for, or null for the whole file. */
function pieceOf(range, size) {
  const [, from, to] = /^bytes=(\d+)-(\d*)$/.exec(range ?? '') ?? [];
  if (from === undefined) return null;
  const start = Number(from);
  const end = Math.min(to ? Number(to) : size - 1, size - 1);
  return start <= end ? { start, end } : null;
}

export function createWebPage(folder) {
  /** Each file is read and made smaller once, then kept in memory. */
  const files = new Map();
  const find = async (name) => {
    const file = files.get(name) ?? (await load(folder, name));
    if (file) files.set(name, file);
    return file;
  };

  return async (request, response) => {
    // The saved profiles open only on a page that has these two.
    response.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
    response.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    response.setHeader('X-Content-Type-Options', 'nosniff');

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    const name = nameOf(request.url);
    const file = name && (await find(name));
    if (!file) {
      response.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
      return;
    }

    // These folders have a new file name for every change. The rest is asked for
    // again each time, so a new version arrives.
    const keep = /^\/(assets|_expo)\//.test(name);
    const headers = {
      'Content-Type': file.type,
      'Cache-Control': keep ? 'public, max-age=31536000, immutable' : 'no-cache',
    };
    let status = 200;
    let { body } = file;
    if (file.zipped) {
      headers.Vary = 'Accept-Encoding';
      if (/\bgzip\b/.test(request.headers['accept-encoding'] ?? '')) {
        headers['Content-Encoding'] = 'gzip';
        body = file.zipped;
      }
    } else {
      headers['Accept-Ranges'] = 'bytes';
      const piece = pieceOf(request.headers.range, body.length);
      if (piece) {
        status = 206;
        headers['Content-Range'] = `bytes ${piece.start}-${piece.end}/${body.length}`;
        body = body.subarray(piece.start, piece.end + 1);
      }
    }
    headers['Content-Length'] = body.length;
    response.writeHead(status, headers).end(request.method === 'HEAD' ? undefined : body);
  };
}

export const serveWebPage = createWebPage(path.resolve(import.meta.dirname, '../dist'));
