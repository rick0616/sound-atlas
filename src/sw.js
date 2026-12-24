/**
 * Service worker: the site without a network. vite.config.ts (`offlinePlugin`) puts the
 * build's page and files into the three constants and writes it beside index.html.
 *
 * - The page comes from the network, so online it is always the newest; without one, or
 *   when it takes too long, it is the one kept here, whose files are kept with it.
 * - Data has a hash in its address (core/dataUrl.ts): kept once, never asked for again.
 * - The Japanese tokenizer and eSpeak have none: from the network, and kept for without.
 */
const VERSION = '__VERSION__';
const FILES = __FILES__;
const INDEX = __INDEX__;

// Other sites under the same address (user.github.io/…) share these names.
const APPS = 'sound-atlas-app-';
const APP = APPS + VERSION;
const DATA = 'sound-atlas-data';
const PATIENCE = 3000;

const find = (request) => caches.match(request, { ignoreVary: true });

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const cache = await caches.open(APP);
  await Promise.all(FILES.map(async (file) => {
    // The same name is the same file: most stay from one version to the next.
    const res = await find(file) ?? await fetch(file);
    if (!res.ok) throw new Error(`${file}: ${res.status}`);
    await cache.put(file, res);
  }));
  await self.skipWaiting();
})()));

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  // The version before is left for pages still open on it.
  const old = (await caches.keys()).filter((k) => k.startsWith(APPS) && k !== APP);
  await Promise.all(old.slice(0, -1).map((k) => caches.delete(k)));
  await self.clients.claim();
})()));

const page = () => new Response(INDEX, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });

async function newest(request) {
  let timer;
  const late = new Promise((_, no) => { timer = setTimeout(no, PATIENCE, new Error('late')); });
  try {
    const res = await Promise.race([fetch(request), late]);
    return res.status >= 500 ? page() : res;
  } catch {
    return page();
  } finally {
    clearTimeout(timer);
  }
}

/** Keep a file, in place of its other versions. */
async function keep(request, res) {
  const cache = await caches.open(DATA);
  await cache.put(request, res);
  const { href, pathname } = new URL(request.url);
  for (const k of await cache.keys()) if (k.url !== href && new URL(k.url).pathname === pathname) await cache.delete(k);
}

/** [the file, when it is kept] */
async function once(request) {
  const have = await find(request);
  if (have) return [have, Promise.resolve()];
  const res = await fetch(request);
  return [res, res.ok ? keep(request, res.clone()) : Promise.reject(new Error(`${res.status}`))];
}

async function again(request) {
  const have = await find(request);
  try {
    const res = await fetch(request);
    const same = have && have.headers.get('etag') === res.headers.get('etag');
    return [res, res.ok && !same ? keep(request, res.clone()) : Promise.resolve()];
  } catch (err) {
    if (have) return [have, Promise.resolve()];
    throw err;
  }
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  const { scope } = self.registration;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const path = request.url.slice(scope.length).replace(/#.*/, '');
  const answer = (found) => {
    e.respondWith(found.then(([res]) => res));
    // Not being able to keep it (storage full) is no reason not to show it.
    e.waitUntil(found.then(([, kept]) => kept).catch(() => {}));
  };
  if (request.mode === 'navigate') {
    if (/^(?:index\.html)?(?:\?|$)/.test(path)) e.respondWith(newest(request));
  } else if (path.startsWith('assets/')) e.respondWith(find(request).then((have) => have ?? fetch(request)));
  else if (/^data\/[^?]+\?v=/.test(path)) answer(once(request));
  else if (/^(?:kuromoji|espeak-ng-data)\//.test(path)) answer(again(request));
});

/** { keep: addresses } from core/offline.ts: answers whether all of them are here now. */
self.addEventListener('message', (e) => {
  if (!Array.isArray(e.data?.keep)) return;
  const all = Promise.all(e.data.keep.map(async (url) => (await once(new Request(url)))[1]));
  e.waitUntil(all.then(() => true, () => false).then((ok) => e.ports[0].postMessage(ok)));
});
