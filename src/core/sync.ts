/**
 * Sync the notebook and word cards through a private GitHub repo.
 *
 * Repo layout (one commit per sync, only when something changed):
 *   data/notebook.json   { version, items, deleted }
 *   data/cards.json      { version, items, deleted }
 *   data/songs.json      { version, items, deleted }   saved lyrics + line notes
 *   data/pieces.json     { version, items, deleted }   the learner's lines for pieces of words
 *   data/quotes.json     { version, items, deleted }   sentences of the 句子本
 *   notes/<語言>/<title> (<id>).md   read-only Markdown mirror of each notebook entry
 *   notes/歌詞/<artist> - <title> (<id>).md   lyrics with the learner's line notes
 *   notes/句子/<語言>.md   the sentences of a language with their patterns and sources
 *
 * Merge rule: per item, the newer `updatedAt` wins; a deletion wins over any
 * version older than it. Uses a fine-grained token limited to that one repo.
 */
import { cardKey, loadCards, saveCards, type Card } from './cards';
import { loadSongs, writeSongs, type Song } from './lyrics';
import { fileName, LANG_TAG, loadNotebook, saveNotebook, toMarkdown, type NotebookEntry } from './notebook';
import { loadPieceMemos, savePieceMemos, type PieceMemo } from './pieceMemos';
import { loadQuotes, quoteKey, quotesMarkdown, saveQuotes, type Quote } from './quotes';
import { upgrade, type Stored } from './store';
import { clearDirty, loadDeleted, saveDeleted, stamp, withoutDirty, type Deleted } from './tombstones';

export interface SyncConfig {
  owner: string;
  repo: string;
  branch: string;
  token: string;
}

export interface SyncStatus {
  at: number;
  ok: boolean;
  message: string;
}

const CONFIG_KEY = 'sound-atlas:sync';
const STATUS_KEY = 'sound-atlas:sync-status';
export const STATUS_EVENT = 'sound-atlas:sync-status';
const API = 'https://api.github.com';

export function getConfig(): SyncConfig | null {
  try {
    const c = JSON.parse(localStorage.getItem(CONFIG_KEY) ?? 'null');
    return c?.owner && c?.repo && c?.token ? { branch: 'main', ...c } : null;
  } catch {
    return null;
  }
}

export function setConfig(c: SyncConfig | null) {
  if (c) localStorage.setItem(CONFIG_KEY, JSON.stringify(c));
  else localStorage.removeItem(CONFIG_KEY);
}

export function getStatus(): SyncStatus | null {
  try {
    return JSON.parse(localStorage.getItem(STATUS_KEY) ?? 'null');
  } catch {
    return null;
  }
}

function setStatus(s: SyncStatus) {
  localStorage.setItem(STATUS_KEY, JSON.stringify(s));
  window.dispatchEvent(new Event(STATUS_EVENT));
}

// ------------------------------------------------------------------ merging (pure)

interface Remote<T> {
  version: 1;
  items: T[];
  deleted: Deleted;
}

export function mergeDeleted(a: Deleted, b: Deleted): Deleted {
  const out: Deleted = { ...a };
  for (const [id, t] of Object.entries(b)) out[id] = Math.max(out[id] ?? 0, t);
  return out;
}

export function mergeItems<T extends { id: string; updatedAt?: number; createdAt?: number }>(local: T[], remote: T[], deleted: Deleted): T[] {
  const byId = new Map<string, T>();
  for (const x of [...remote, ...local]) {
    const cur = byId.get(x.id);
    if (!cur || stamp(x) >= stamp(cur)) byId.set(x.id, x);
  }
  return [...byId.values()].filter((x) => !(deleted[x.id] >= stamp(x)));
}

/**
 * One item saved separately in two browsers gets two ids: keep the newest,
 * fold the others into it, and delete them everywhere. Newest first.
 */
function collapse<T extends Stored>(
  list: T[], deleted: Deleted, key: (x: T) => string, fold: (kept: T, other: T) => T = (kept) => kept,
): { items: T[]; deleted: Deleted } {
  const out = new Map<string, T>();
  const gone: Deleted = { ...deleted };
  for (const x of [...list].sort((a, b) => stamp(b) - stamp(a))) {
    const k = key(x);
    const kept = out.get(k);
    if (!kept) out.set(k, x);
    else {
      out.set(k, fold(kept, x));
      gone[x.id] = Math.max(gone[x.id] ?? 0, stamp(x));
    }
  }
  return { items: [...out.values()].sort((a, b) => b.createdAt - a.createdAt), deleted: gone };
}

/** The same vid-translate job: carry over the other copy's tags. */
export const collapseNotebook = (list: NotebookEntry[], deleted: Deleted) =>
  collapse(list, deleted, (e) => (e.sourceId ? `job:${e.sourceId}` : e.id), (kept, e) => ({ ...kept, tags: [...new Set([...kept.tags, ...e.tags])] }));

/** The same card added twice (`cardKey`): keep the newer copy, and the other's review progress, memo, topics and definition if it has none. */
export const collapseCards = (list: Card[], deleted: Deleted) =>
  collapse(list, deleted, cardKey, (kept, c) => ({
    ...kept, ...(!kept.srs && c.srs ? { srs: c.srs } : {}), ...(!kept.memo && c.memo ? { memo: c.memo } : {}),
    ...(!kept.topics && c.topics ? { topics: c.topics } : {}), ...(!kept.definition && c.definition ? { definition: c.definition } : {}),
  }));

/** The same LRCLIB song: keep both copies' line notes, the newer one's where they clash. */
export const collapseSongs = (list: Song[], deleted: Deleted) =>
  collapse(list, deleted, (s) => (s.sourceId != null ? `${s.source}:${s.sourceId}` : s.id), (kept, s) => ({ ...kept, notes: { ...s.notes, ...kept.notes } }));

/** The same sentence kept twice: the newer copy, with what only the other has and both copies' own sentences. */
export const collapseQuotes = (list: Quote[], deleted: Deleted) =>
  collapse(list, deleted, quoteKey, (kept, q) => {
    const own = [...(kept.own ?? []), ...(q.own ?? []).filter((o) => !kept.own?.some((x) => x.id === o.id))];
    return { ...q, ...(Object.fromEntries(Object.entries(kept).filter(([, v]) => v !== undefined)) as unknown as Quote), ...(own.length ? { own } : {}) };
  });

/** One file for each language: a sentence alone is too little for a note. */
export const quoteFiles = (quotes: Quote[]): [string, string][] =>
  [...new Set(quotes.map((q) => q.lang))].sort().map((lang) => {
    const name = LANG_TAG[lang] ?? lang;
    return [`notes/句子/${fileName(name)}.md`, quotesMarkdown(name, quotes.filter((q) => q.lang === lang))];
  });

export function songPath(s: Song): string {
  return `notes/歌詞/${fileName(`${s.artist} - ${s.title}`)} (${s.id.slice(0, 6)}).md`;
}

export function songMarkdown(s: Song): string {
  const out = ['---', `title: ${JSON.stringify(s.title)}`, `artist: ${JSON.stringify(s.artist)}`, 'tags: [歌詞]', '---', '', `# ${s.title} — ${s.artist}`, ''];
  s.lyrics.split('\n').forEach((line, i) => {
    out.push(line.trim() ? line : '');
    const note = s.notes?.[i]?.trim();
    if (note) out.push(`> ${note.replace(/\n/g, '\n> ')}`, '');
  });
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

/** Deterministic file text, so an unchanged sync makes no commit. */
const fileText = <T,>(items: T[], deleted: Deleted) =>
  JSON.stringify({ version: 1, items, deleted: Object.fromEntries(Object.entries(deleted).sort()) }, null, 1) + '\n';

export function notePath(e: NotebookEntry): string {
  const lang = e.sections[0]?.language || e.language;
  return `notes/${LANG_TAG[lang] ?? (lang || '其他')}/${fileName(e.title)} (${e.id.slice(0, 6)}).md`;
}

// ------------------------------------------------------------------ GitHub

class GitHubError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function gh(cfg: SyncConfig, path: string, init: RequestInit & { raw?: boolean } = {}): Promise<any> {
  const res = await fetch(`${API}/repos/${cfg.owner}/${cfg.repo}${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Accept: init.raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });
  if (!res.ok) {
    let msg = res.statusText;
    try {
      msg = (await res.json()).message ?? msg;
    } catch { /* not JSON */ }
    throw new GitHubError(res.status, msg);
  }
  return init.raw ? res.text() : res.json();
}

function explain(e: unknown): string {
  if (e instanceof GitHubError) {
    if (e.status === 401) return 'Token 無效或過期，請到同步設定重新貼一個。';
    if (e.status === 403) return `GitHub 拒絕：token 沒有這個 repo 的 Contents 讀寫權限，或達到流量上限（${e.message}）。`;
    if (e.status === 404) return '找不到 repo（或 token 看不到它）：檢查擁有者、repo 名稱，以及 token 是否勾選了這個 repo。';
    return `GitHub ${e.status}：${e.message}`;
  }
  return e instanceof TypeError ? '連不上 GitHub（離線？）' : String((e as Error).message ?? e);
}

async function readRemote<T extends Stored>(cfg: SyncConfig, commit: string, path: string): Promise<Remote<T>> {
  try {
    const text: string = await gh(cfg, `/contents/${path}?ref=${commit}`, { raw: true });
    const data = JSON.parse(text);
    return { version: 1, items: Array.isArray(data.items) ? data.items.map(upgrade) : [], deleted: data.deleted ?? {} };
  } catch (e) {
    if (e instanceof GitHubError && e.status === 404) return { version: 1, items: [], deleted: {} };
    throw e;
  }
}

async function head(cfg: SyncConfig): Promise<{ commit: string; tree: string }> {
  try {
    const ref = await gh(cfg, `/git/ref/heads/${cfg.branch}`);
    const commit = await gh(cfg, `/git/commits/${ref.object.sha}`);
    return { commit: ref.object.sha, tree: commit.tree.sha };
  } catch (e) {
    // empty repository: create a first file so there is a branch to build on
    if (e instanceof GitHubError && (e.status === 409 || e.status === 404)) {
      await gh(cfg, '/contents/README.md', {
        method: 'PUT',
        body: JSON.stringify({ message: 'Start Sound Atlas data', branch: cfg.branch, content: btoa('# Sound Atlas data\n') }),
      });
      return head(cfg);
    }
    throw e;
  }
}

let running: Promise<SyncStatus> | null = null;

/** Pull, merge, write back locally, and push one commit if anything changed. */
export function syncNow(): Promise<SyncStatus> {
  running ??= (async () => {
    const cfg = getConfig();
    if (!cfg) return { at: Date.now(), ok: false, message: '還沒設定同步。' };
    let status: SyncStatus;
    try {
      status = await attempt(cfg).catch((e) => {
        // someone else pushed in between: start over once from their commit
        if (e instanceof GitHubError && e.status === 422) return attempt(cfg);
        throw e;
      });
    } catch (e) {
      status = { at: Date.now(), ok: false, message: explain(e) };
    }
    setStatus(status);
    return status;
  })().finally(() => {
    running = null;
  });
  return running;
}

async function attempt(cfg: SyncConfig): Promise<SyncStatus> {
  const base = await head(cfg);
  const [rn, rc, rs, rp, rq] = await Promise.all([
    readRemote<NotebookEntry>(cfg, base.commit, 'data/notebook.json'),
    readRemote<Card>(cfg, base.commit, 'data/cards.json'),
    readRemote<Song>(cfg, base.commit, 'data/songs.json'),
    readRemote<PieceMemo>(cfg, base.commit, 'data/pieces.json'),
    readRemote<Quote>(cfg, base.commit, 'data/quotes.json'),
  ]);

  const nDel = mergeDeleted(loadDeleted('notebook'), rn.deleted);
  const nb = collapseNotebook(mergeItems(loadNotebook(), rn.items, nDel), nDel);
  const cDel = mergeDeleted(loadDeleted('cards'), rc.deleted);
  const cards = collapseCards(mergeItems(loadCards(), rc.items, cDel), cDel);
  const sDel = mergeDeleted(loadDeleted('songs'), rs.deleted);
  const songs = collapseSongs(mergeItems(loadSongs(), rs.items, sDel), sDel);
  const pDel = mergeDeleted(loadDeleted('pieces'), rp.deleted);
  // The id is the piece itself, so there are no two copies to fold.
  const pieces = mergeItems(loadPieceMemos(), rp.items, pDel).sort((a, b) => b.createdAt - a.createdAt || (a.id < b.id ? -1 : 1));
  const qDel = mergeDeleted(loadDeleted('quotes'), rq.deleted);
  const quotes = collapseQuotes(mergeItems(loadQuotes(), rq.items, qDel), qDel);

  withoutDirty(() => {
    saveNotebook(nb.items);
    saveCards(cards.items);
    saveDeleted('notebook', nb.deleted);
    saveDeleted('cards', cards.deleted);
    writeSongs(songs.items);
    saveDeleted('songs', songs.deleted);
    savePieceMemos(pieces);
    saveDeleted('pieces', pDel);
    saveQuotes(quotes.items);
    saveDeleted('quotes', quotes.deleted);
  });

  // Markdown mirror: write every note, remove files of notes that are gone
  const tree = await gh(cfg, `/git/trees/${base.tree}?recursive=1`);
  const wanted = new Map([
    ...nb.items.map((e): [string, string] => [notePath(e), toMarkdown(e)]),
    ...songs.items.map((x): [string, string] => [songPath(x), songMarkdown(x)]),
    ...quoteFiles(quotes.items),
  ]);
  const stale = (tree.tree as { path: string; type: string }[])
    .filter((t) => t.type === 'blob' && t.path.startsWith('notes/') && t.path.endsWith('.md') && !wanted.has(t.path))
    .map((t) => t.path);

  const entries = [
    { path: 'data/notebook.json', mode: '100644', type: 'blob', content: fileText(nb.items, nb.deleted) },
    { path: 'data/cards.json', mode: '100644', type: 'blob', content: fileText(cards.items, cards.deleted) },
    { path: 'data/songs.json', mode: '100644', type: 'blob', content: fileText(songs.items, songs.deleted) },
    { path: 'data/pieces.json', mode: '100644', type: 'blob', content: fileText(pieces, pDel) },
    { path: 'data/quotes.json', mode: '100644', type: 'blob', content: fileText(quotes.items, quotes.deleted) },
    ...[...wanted].map(([path, content]) => ({ path, mode: '100644', type: 'blob', content })),
    ...stale.map((path) => ({ path, mode: '100644', type: 'blob', sha: null })),
  ];
  const next = await gh(cfg, '/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: base.tree, tree: entries }) });
  const counts = `筆記 ${nb.items.length} 則、單字卡 ${cards.items.length} 張、歌詞 ${songs.items.length} 首${pieces.length ? `、詞塊的記憶救星 ${pieces.length} 句` : ''}${quotes.items.length ? `、句子 ${quotes.items.length} 句` : ''}`;
  if (next.sha === base.tree) {
    clearDirty();
    return { at: Date.now(), ok: true, message: `已是最新（${counts}）。` };
  }
  const commit = await gh(cfg, '/git/commits', {
    method: 'POST',
    body: JSON.stringify({ message: `Sync from Sound Atlas (${counts})`, tree: next.sha, parents: [base.commit] }),
  });
  await gh(cfg, `/git/refs/heads/${cfg.branch}`, { method: 'PATCH', body: JSON.stringify({ sha: commit.sha }) });
  clearDirty();
  return { at: Date.now(), ok: true, message: `已同步（${counts}）。` };
}
