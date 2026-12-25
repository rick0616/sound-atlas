import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { dataFiles } from './dataUrl';

const SCOPE = 'https://x.io/atlas/';
const full = (r: string | Request) => new URL(typeof r === 'string' ? r : r.url, SCOPE).href;

/** What a browser keeps, and the network: addresses with their content, or none at all. */
let kept: Map<string, Map<string, Response>>;
let net: Record<string, string> | 'silent' | undefined;
let asked: string[];

const caches = {
  keys: async () => [...kept.keys()],
  delete: async (k: string) => kept.delete(k),
  match: async (r: string | Request) => [...kept.values()].map((c) => c.get(full(r))).find(Boolean)?.clone(),
  open: async (name: string) => {
    if (!kept.has(name)) kept.set(name, new Map());
    const c = kept.get(name)!;
    return { put: async (r: string | Request, res: Response) => { c.set(full(r), res); }, keys: async () => [...c.keys()].map((u) => new Request(u)), delete: async (r: Request) => c.delete(full(r)) };
  },
};
const fetch = async (r: string | Request) => {
  asked.push(full(r).slice(SCOPE.length));
  if (!net) throw new TypeError('no network');
  if (net === 'silent') return new Promise<Response>(() => {});
  const body = net[full(r).slice(SCOPE.length)];
  return body === undefined ? new Response('', { status: 404 }) : new Response(body, { headers: { etag: body } });
};

/** The service worker of a build with these files, as a browser would run it. */
function worker(version: string, files: string[], page: string) {
  const on = new Map<string, (e: unknown) => void>();
  const self = { addEventListener: (t: string, f: (e: unknown) => void) => on.set(t, f), skipWaiting: async () => {}, clients: { claim: async () => {} }, registration: { scope: SCOPE } };
  const code = readFileSync('src/sw.js', 'utf8').replace('__VERSION__', version).replace('__FILES__', JSON.stringify(files)).replace('__INDEX__', JSON.stringify(page));
  new Function('self', 'caches', 'fetch', code)(self, caches, fetch);
  const send = async (type: string, e: object = {}) => {
    const waits: Promise<unknown>[] = [];
    on.get(type)!({ waitUntil: (p: Promise<unknown>) => waits.push(p), ...e });
    await Promise.all(waits);
  };
  return {
    install: async () => { await send('install'); await send('activate'); },
    /** The answer as text; undefined when the worker leaves the request to the browser. */
    get: async (path: string, mode = 'cors') => {
      let answer: Promise<Response> | undefined;
      await send('fetch', { request: { url: new URL(path, SCOPE).href, method: 'GET', mode }, respondWith: (p: Promise<Response>) => { answer = p; } });
      return answer && (await answer).text();
    },
    keep: async (urls: string[]) => {
      const said: unknown[] = [];
      await send('message', { data: { keep: urls.map((u) => SCOPE + u) }, ports: [{ postMessage: (x: unknown) => said.push(x) }] });
      return said;
    },
  };
}

beforeEach(() => { kept = new Map(); asked = []; net = { '': 'page 1', 'assets/a-1.js': 'a', 'assets/b-1.js': 'b', 'data/de-x.tsv?v=1': 'old words' }; });

describe('without a network', () => {
  it('the site opens with the files that belong to it', async () => {
    const w = worker('1', ['assets/a-1.js', 'assets/b-1.js'], 'page 1');
    await w.install();
    net = undefined;
    expect(await w.get('', 'navigate')).toBe('page 1');
    expect(await w.get('assets/b-1.js')).toBe('b');
    await expect(w.get('assets/gone.js')).rejects.toThrow('no network');
  });
  it('data is there once it was kept or used, and is not asked for again', async () => {
    const w = worker('1', [], '');
    expect(await w.keep(['data/de-x.tsv?v=1'])).toEqual([true]);
    asked = [];
    expect(await w.keep(['data/de-x.tsv?v=1'])).toEqual([true]);
    net = undefined;
    expect(await w.get('data/de-x.tsv?v=1')).toBe('old words');
    expect(asked).toEqual([]);
    expect(await w.keep(['data/de-x.tsv?v=1', 'data/de-y.tsv?v=1'])).toEqual([false]);
  });
  it('the tokenizer is there once it was used', async () => {
    const w = worker('1', [], '');
    net = { 'kuromoji/a.gz.bin': 'dict' };
    await w.get('kuromoji/a.gz.bin');
    net = undefined;
    expect(await w.get('kuromoji/a.gz.bin')).toBe('dict');
  });
});

describe('with a network', () => {
  it('the page is the newest, and other sites and saving are left alone', async () => {
    const w = worker('1', [], 'page 1');
    net = { '': 'page 2' };
    expect(await w.get('', 'navigate')).toBe('page 2');
    for (const url of ['https://api.github.com/x', 'https://x.io/other/', 'audio/mc/a.mp3', 'data/README.md']) expect(await w.get(url), url).toBeUndefined();
  });
  it('the kept page is shown when the new one takes too long', async () => {
    vi.useFakeTimers();
    const w = worker('1', [], 'page 1');
    net = 'silent';
    const page = w.get('', 'navigate');
    await vi.advanceTimersByTimeAsync(3000);
    expect(await page).toBe('page 1');
    vi.useRealTimers();
  });
  it('a new version takes over what stayed the same, and leaves only the one before it', async () => {
    await worker('1', ['assets/a-1.js', 'assets/b-1.js'], 'page 1').install();
    net = { 'assets/a-1.js': 'a', 'data/de-x.tsv?v=1': 'old words', 'assets/a-2.js': 'a2', 'assets/a-3.js': 'a3', 'data/de-x.tsv?v=2': 'new words' };
    asked = [];
    await worker('2', ['assets/a-2.js', 'assets/b-1.js'], 'page 2').install();
    expect(asked).toEqual(['assets/a-2.js']);
    const w = worker('3', ['assets/a-3.js', 'assets/b-1.js'], 'page 3');
    await w.install();
    expect([...kept.keys()]).toEqual(['sound-atlas-app-2', 'sound-atlas-app-3']);
    await w.get('data/de-x.tsv?v=1');
    await w.get('data/de-x.tsv?v=2');
    expect([...kept.get('sound-atlas-data')!.keys()]).toEqual([`${SCOPE}data/de-x.tsv?v=2`]);
  });
  it('a version with a file missing is not used', async () => {
    await expect(worker('2', ['assets/none.js'], 'page 2').install()).rejects.toThrow('assets/none.js: 404');
  });
});

it('the data of a language is all of its files, without the licences', () => {
  const all = readdirSync('public/data').filter((f) => /\.(?:tsv|txt)$/.test(f) && !f.includes('LICENSE'));
  expect(['ko', 'ja', 'de'].flatMap(dataFiles).sort()).toEqual(all.sort());
});

it('the site can be put on a home screen: its pictures exist', () => {
  const m = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));
  for (const { src } of m.icons) expect(existsSync(`public/${src}`), src).toBe(true);
  // An id would be read from the root of the address, which other sites share.
  expect(m).not.toHaveProperty('id');
  const linked = [...readFileSync('index.html', 'utf8').matchAll(/href="(\/icons\/[^"]+)"/g)].map((x) => x[1]);
  expect(linked).toContain('/icons/180.png');
  for (const src of linked) expect(existsSync(`public${src}`), src).toBe(true);
});

it('a shared link has its picture, of the size the page says', () => {
  const page = readFileSync('index.html', 'utf8');
  const said = (name: string) => page.match(new RegExp(`property="${name}" content="([^"]+)"`))?.[1] ?? '';
  expect(said('og:image')).toContain(said('og:url'));
  const png = readFileSync(`public/${said('og:image').slice(said('og:url').length)}`);
  expect([png.readUInt32BE(16), png.readUInt32BE(20)].map(String)).toEqual([said('og:image:width'), said('og:image:height')]);
});
