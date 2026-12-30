// The service worker of the web version. It keeps the whole app in the browser,
// so the board, pictures and sounds work with no internet (H3).
// scripts/build-web.mjs fills in the two values below.
const version = '__VERSION__';
const files = __FILES__;
const cacheName = `sawti-${version}`;

self.addEventListener('install', (event) => {
  // One missing file stops this, and the browser tries again at the next visit.
  // An update waits until Sawti is closed, so it never changes during use.
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      const left = [...files];
      const download = async () => {
        for (let file = left.pop(); file; file = left.pop()) {
          await cache.add(new Request(file, { cache: 'no-cache' }));
        }
      };
      await Promise.all(Array.from({ length: 6 }, download));
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith('sawti-') && name !== cacheName) await caches.delete(name);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const address = new URL(request.url);
  if (address.origin !== self.location.origin) return;
  if (address.pathname.startsWith('/api/')) return; // The online voice.
  event.respondWith(answer(request));
});

async function answer(request) {
  const cache = await caches.open(cacheName);
  const saved = await cache.match(request.mode === 'navigate' ? './' : request, {
    ignoreSearch: true,
    ignoreVary: true,
  });
  if (!saved) return fetch(request);
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range') ?? '');
  if (!range) return saved;

  // Safari plays a sound only when it gets the exact piece it asked for.
  const whole = await saved.arrayBuffer();
  const from = Number(range[1]);
  const to = Math.min(range[2] ? Number(range[2]) : Infinity, whole.byteLength - 1);
  const headers = new Headers(saved.headers);
  headers.set('content-range', `bytes ${from}-${to}/${whole.byteLength}`);
  headers.set('content-length', String(to - from + 1));
  return new Response(whole.slice(from, to + 1), { status: 206, headers });
}
