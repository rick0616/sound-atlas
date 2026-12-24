import { beforeEach, describe, expect, it, vi } from 'vitest';

// ---- browser stand-ins
const store = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => store.set(k, v),
  removeItem: (k: string) => store.delete(k),
});
vi.stubGlobal('window', Object.assign(new EventTarget(), { setTimeout, clearTimeout }));

// ---- a tiny in-memory GitHub (refs, commits, trees, contents)
let commits: Record<string, { tree: Record<string, string>; parent?: string }>;
let branchHead: string;
let n = 0;
const sha = () => `sha${++n}`;
function fakeGitHub(input: string, init: RequestInit = {}) {
  const url = new URL(input);
  const path = url.pathname.replace(/^\/repos\/me\/data/, '');
  const body = init.body ? JSON.parse(String(init.body)) : null;
  const json = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status });
  if (path === '/git/ref/heads/main') return json({ object: { sha: branchHead } });
  if (path.startsWith('/git/commits/')) return json({ tree: { sha: `tree:${path.split('/').pop()}` } });
  if (path.startsWith('/git/trees/tree:')) {
    const c = commits[path.split(':')[1]];
    return json({ tree: Object.keys(c.tree).map((p) => ({ path: p, type: 'blob' })) });
  }
  if (path.startsWith('/contents/')) {
    const file = commits[url.searchParams.get('ref')!].tree[path.slice('/contents/'.length)];
    return file == null ? json({ message: 'Not Found' }, 404) : new Response(file);
  }
  if (path === '/git/trees' && init.method === 'POST') {
    const baseCommit = body.base_tree.split(':')[1];
    const tree = { ...commits[baseCommit].tree };
    for (const e of body.tree) {
      if (e.sha === null) delete tree[e.path];
      else tree[e.path] = e.content;
    }
    const same = JSON.stringify(tree) === JSON.stringify(commits[baseCommit].tree);
    const id = same ? baseCommit : sha();
    if (!same) commits[id] = { tree };
    return json({ sha: `tree:${id}` });
  }
  if (path === '/git/commits' && init.method === 'POST') return json({ sha: body.tree.split(':')[1] });
  if (path === '/git/refs/heads/main' && init.method === 'PATCH') {
    branchHead = body.sha;
    return json({});
  }
  return json({ message: `unhandled ${init.method} ${path}` }, 500);
}

const { setConfig, syncNow, mergeItems, collapseNotebook, collapseCards } = await import('./sync');
const { addCard, loadCards, removeCards } = await import('./cards');
const { fromStudy, loadNotebook, saveEntry, updateEntry } = await import('./notebook');
const { loadPieceMemos, setPieceMemo } = await import('./pieceMemos');
const { addQuotes, loadQuotes, removeQuote, updateQuote } = await import('./quotes');
const { saveSong, loadSongs, updateSong, deleteSong } = await import('./lyrics');

const study = (id: string, title: string) => ({
  format: 'vid-translate-study/1', id, title, language: 'ko', created: 0,
  sections: [{ language: 'ko', level: 'TOPIK 2', vocab: [{ term: '학교', meaning_zh: '學校' }], notes: [] }],
});
const card = (lemma: string) => ({ lang: 'ko', word: lemma, lemma, pron: '', roman: '', meaning: '', related: [] });

/** Switch to another "browser": same GitHub, empty local storage. */
function newBrowser() {
  store.clear();
  setConfig({ owner: 'me', repo: 'data', branch: 'main', token: 't' });
}

beforeEach(() => {
  commits = { root: { tree: { 'README.md': '# data' } } };
  branchHead = 'root';
  vi.stubGlobal('fetch', vi.fn(async (u: string, i?: RequestInit) => fakeGitHub(u, i)));
  newBrowser();
});

describe('merge rules', () => {
  it('newer version wins; deletion beats older versions only', () => {
    const a = { id: '1', updatedAt: 5, v: 'local' };
    const b = { id: '1', updatedAt: 9, v: 'remote' };
    expect(mergeItems([a], [b], {})).toEqual([b]);
    expect(mergeItems([a], [], { 1: 6 })).toEqual([]);
    expect(mergeItems([b], [], { 1: 6 })).toEqual([b]);
  });
  it('collapses the same vid-translate job saved in two browsers', () => {
    const x = { ...fromStudy(study('job', 'A')), id: 'x', tags: ['韓文', '綜藝'], updatedAt: 1 };
    const y = { ...fromStudy(study('job', 'A')), id: 'y', tags: ['韓文'], updatedAt: 2 };
    const r = collapseNotebook([x, y], {});
    expect(r.items.map((e) => e.id)).toEqual(['y']);
    expect(r.items[0].tags).toContain('綜藝');
    expect(r.deleted.x).toBe(1);
  });
  it('keeps review progress when the same card was added in two browsers', () => {
    const base = { lang: 'ko', word: '물', lemma: '물', pron: 'mul', roman: 'mul', meaning: '水', related: [], createdAt: 1 };
    const srs = { state: 'review' as const, step: 0, interval: 3, ease: 2.5, due: 9, reps: 3, lapses: 0, first: 1 };
    const studied = { ...base, id: 'a', updatedAt: 1, srs };
    const edited = { ...base, id: 'b', updatedAt: 2, meaning: '水；液體' };
    const r = collapseCards([studied, edited], {});
    expect(r.items).toEqual([{ ...edited, srs }]);
  });
  it('keeps the memo of the copy that has one, and the newer memo of two', () => {
    const base = { ...card('학교'), createdAt: 1 };
    const [old, fresh] = [{ ...base, id: 'a', updatedAt: 1, memo: '舊' }, { ...base, id: 'b', updatedAt: 2 }];
    expect(collapseCards([old, fresh], {}).items).toEqual([{ ...fresh, memo: '舊' }]);
    expect(collapseCards([old, { ...fresh, memo: '新' }], {}).items).toEqual([{ ...fresh, memo: '新' }]);
  });
  it('keeps words spelled alike apart, and still merges cards saved before they had a label', () => {
    const base = { lang: 'de', word: 'übersetzen', lemma: 'übersetzen', pron: '', roman: '', meaning: '', related: [], createdAt: 1 };
    const two = [{ ...base, id: 'a', sense: '可分' }, { ...base, id: 'b', sense: '不可分' }];
    expect(collapseCards(two, {}).items).toHaveLength(2);
    const noun = { ...base, word: 'Band', lemma: 'Band' };
    expect(collapseCards([{ ...noun, id: 'a', say: 'der Band' }, { ...noun, id: 'b', say: 'das Band' }], {}).items).toHaveLength(2);
    expect(collapseCards([{ ...base, id: 'a' }, { ...base, id: 'b' }], {}).items).toHaveLength(1);
  });
});

describe('data saved before createdAt was the common field', () => {
  it('reads savedAt / addedAt from localStorage and from the sync repo', async () => {
    const { id: _, createdAt: __, ...rest } = fromStudy(study('job0', 'Old note'));
    store.set('sound-atlas:notebook', JSON.stringify([{ ...rest, id: 'n1', savedAt: 111 }]));
    expect(loadNotebook()[0]).toMatchObject({ id: 'n1', createdAt: 111 });
    expect(loadNotebook()[0]).not.toHaveProperty('savedAt');

    commits.old = { tree: { 'data/songs.json': JSON.stringify({ version: 1, deleted: {}, items: [{ id: 's1', title: '봄날', artist: 'BTS', lyrics: '', source: 'paste', notes: {}, addedAt: 222 }] }) } };
    branchHead = 'old';
    await syncNow();
    expect(loadSongs()[0]).toMatchObject({ id: 's1', createdAt: 222 });
    expect(commits[branchHead].tree['data/songs.json']).not.toContain('addedAt');
    expect(commits[branchHead].tree['data/notebook.json']).toContain('"createdAt": 111');
  });
});

describe('sync through GitHub', () => {
  it('Safari saves, Chrome pulls, Chrome deletes, Safari sees the deletion', async () => {
    // Safari
    saveEntry(fromStudy(study('job1', '갓생루틴')));
    addCard(card('학교'));
    expect((await syncNow()).ok).toBe(true);
    const files = Object.keys(commits[branchHead].tree);
    expect(files).toContain('data/notebook.json');
    expect(files.some((f) => f.startsWith('notes/韓文/갓생루틴 ('))).toBe(true);
    const safariStore = new Map(store);

    // Chrome
    newBrowser();
    await syncNow();
    expect(loadNotebook().map((e) => e.title)).toEqual(['갓생루틴']);
    expect(loadCards().map((c) => c.lemma)).toEqual(['학교']);
    removeCards([loadCards()[0].id]);
    updateEntry(loadNotebook()[0].id, { tags: ['韓文', '晚間'] });
    await syncNow();

    // back to Safari
    store.clear();
    for (const [k, v] of safariStore) store.set(k, v);
    await syncNow();
    expect(loadCards()).toEqual([]);
    expect(loadNotebook()[0].tags).toEqual(['韓文', '晚間']);
  });

  it('makes no commit when nothing changed', async () => {
    addCard(card('사랑'));
    await syncNow();
    const head = branchHead;
    const s = await syncNow();
    expect(branchHead).toBe(head);
    expect(s.message).toContain('已是最新');
  });

  it('removes the Markdown file of a deleted note', async () => {
    const e = saveEntry(fromStudy(study('job2', 'Old')));
    await syncNow();
    expect(Object.keys(commits[branchHead].tree).some((f) => f.includes('Old ('))).toBe(true);
    const { removeEntry } = await import('./notebook');
    removeEntry(e.id);
    await syncNow();
    expect(Object.keys(commits[branchHead].tree).some((f) => f.includes('Old ('))).toBe(false);
  });

  it('explains a bad token', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ message: 'Bad credentials' }), { status: 401 })));
    const s = await syncNow();
    expect(s.ok).toBe(false);
    expect(s.message).toContain('Token');
  });

  it('syncs saved lyrics and line notes, mirrors them as Markdown, and syncs deletion', async () => {
    const song = saveSong({ title: '봄날', artist: 'BTS', lyrics: '보고 싶다\n이렇게 말하니까', source: 'lrclib', sourceId: 42 });
    updateSong(song.id, { notes: { 0: '好想你' } });
    await syncNow();
    const tree = commits[branchHead].tree;
    const md = Object.entries(tree).find(([p]) => p.startsWith('notes/歌詞/BTS - 봄날 ('))?.[1];
    expect(md).toContain('보고 싶다\n> 好想你');
    const safariStore = new Map(store);

    newBrowser();
    // Chrome had saved the same LRCLIB song on its own, with a different note
    const mine = saveSong({ title: '봄날', artist: 'BTS', lyrics: '보고 싶다\n이렇게 말하니까', source: 'lrclib', sourceId: 42 });
    updateSong(mine.id, { notes: { 1: '這樣說' } });
    await syncNow();
    expect(loadSongs()).toHaveLength(1);
    expect(loadSongs()[0].notes).toEqual({ 0: '好想你', 1: '這樣說' });
    deleteSong(loadSongs()[0].id);
    await syncNow();
    expect(Object.keys(commits[branchHead].tree).some((p) => p.startsWith('notes/歌詞/'))).toBe(false);

    store.clear();
    for (const [k, v] of safariStore) store.set(k, v);
    await syncNow();
    expect(loadSongs()).toEqual([]);
  });
});

describe('memos for pieces of words', () => {
  it('reach the other browser, where the newer line and a removal win', async () => {
    const zer = { id: 'de:pre:zer', lang: 'de', piece: 'zer-' };
    const memo = () => loadPieceMemos().find((m) => m.id === zer.id)?.memo;
    const later = () => new Promise((r) => setTimeout(r, 3));
    newBrowser();
    setPieceMemo(zer, '撕紙的聲音');
    expect(await syncNow()).toMatchObject({ ok: true, message: expect.stringContaining('詞塊的記憶救星 1 句') });
    newBrowser();
    await later();
    await syncNow();
    expect(memo()).toBe('撕紙的聲音');
    setPieceMemo(zer, '碎掉');
    await syncNow();
    newBrowser();
    await syncNow();
    expect(memo()).toBe('碎掉');
    expect((await syncNow()).message).toContain('已是最新');
    await later();
    setPieceMemo(zer, '');
    await syncNow();
    newBrowser();
    await syncNow();
    expect(memo()).toBeUndefined();
  });
});

describe('sentences of the 句子本', () => {
  it('reach the other browser with a Markdown file, fold into one, and go when deleted', async () => {
    const text = 'Der Vorschlag stößt auf Zustimmung.';
    const [a] = addQuotes([{ lang: 'de', text, url: 'https://www.tagesschau.de/a.html', translation: '提案獲得贊同。' }]);
    updateQuote(a.id, { own: [{ id: 'o1', text: 'Mein Plan stößt auf Kritik.' }] });
    expect(await syncNow()).toMatchObject({ ok: true, message: expect.stringContaining('句子 1 句') });
    expect(commits[branchHead].tree['notes/句子/德文.md']).toContain('](<https://www.tagesschau.de/a.html>)');
    const first = new Map(store);

    newBrowser();
    // The same sentence, kept here on its own, with a pattern.
    const [b] = addQuotes([{ lang: 'de', text: `„${text}“` }]);
    updateQuote(b.id, { slots: [0, 1], own: [{ id: 'o2', text: 'Die Idee stößt auf Interesse.' }] });
    await syncNow();
    expect(loadQuotes()).toHaveLength(1);
    expect(loadQuotes()[0]).toMatchObject({ slots: [0, 1], translation: '提案獲得贊同。', url: 'https://www.tagesschau.de/a.html' });
    expect(loadQuotes()[0].own?.map((o) => o.id).sort()).toEqual(['o1', 'o2']);
    expect((await syncNow()).message).toContain('已是最新');
    removeQuote(loadQuotes()[0].id);
    await syncNow();
    expect(Object.keys(commits[branchHead].tree).some((p) => p.startsWith('notes/句子/'))).toBe(false);

    store.clear();
    for (const [k, v] of first) store.set(k, v);
    await syncNow();
    expect(loadQuotes()).toEqual([]);
  });
});
