/**
 * 句子本: sentences the learner found well written, pasted from a news site or
 * magazine with the address they came from. A sentence is taken apart (the words
 * that could be others are blanked, which leaves its pattern), imitated, and
 * reviewed by writing it back from its translation (`compare`).
 */
import { useEffect, useMemo, useState } from 'react';
import { checkText, clean } from './quiz';
import { answer, type Grade, type Srs } from './srs';
import { createStore, newId, type Stored } from './store';
import type { LanguageModule } from './types';

/** 為什麼收這句: what the sentence was kept for. */
export type Why = 'words' | 'phrase' | 'link' | 'build' | 'tone';
export const WHY: Record<Why, string> = { words: '單字', phrase: '搭配', link: '連接詞', build: '文法', tone: '語氣' };
export const WHYS = Object.keys(WHY) as Why[];
/** The words that are the reason, by their places in `wordsOf(text)`. A word can have several reasons. */
export type Marks = Partial<Record<Why, number[]>>;

export interface Quote extends Stored {
  lang: string;
  text: string;
  /** In Chinese; without one the sentence cannot be reviewed. */
  translation?: string;
  /** The page it is from. */
  url?: string;
  /** The article or magazine, by name: Deutsch perfekt 5/2026. */
  source?: string;
  why?: Why[];
  marks?: Marks;
  note?: string;
  /** Places in `wordsOf(text)` of the words that could be others; the rest is the pattern. */
  slots?: number[];
  /** The learner's own sentences on the pattern, newest first. */
  own?: { id: string; text: string }[];
  srs?: Srs;
}

const store = createStore<Quote>('quotes', 'sound-atlas:quotes', '句子');
export const { load: loadQuotes, save: saveQuotes, importItems: importQuotes } = store;
export const removeQuote = (id: string) => store.remove([id]);

export function useQuotes(lang?: string): Quote[] {
  const quotes = store.useItems();
  return useMemo(() => (lang ? quotes.filter((q) => q.lang === lang) : quotes), [quotes, lang]);
}

// ------------------------------------------------------------------ reading what was pasted

/** Without what a page puts inside words (soft hyphens) and, from a PDF or a printed page, the hyphen at a line's end. */
const unbroken = (s: string) => s
  .replace(/[\u00AD\u200B\u2060\uFEFF]/g, '')
  .replace(/\r\n?/g, '\n')
  .replace(/[^\S\n]/g, ' ')
  .replace(/(\p{Ll})- *\n *(?!(?:und|oder|bzw|sowie)\b)(\p{Ll})/gu, '$1$2');

/** Quotation marks around all of it: iPhones copy „…“ with a sentence that has none. */
const QUOTED = [/^„([^„“”]+)[“”]$/u, /^“([^“”]+)”$/u, /^"([^"]+)"$/u, /^»([^«»]+)«$/u, /^«([^«»]+)»$/u];
const unquoted = (s: string) => QUOTED.reduce((t, q) => q.exec(t)?.[1].trim() ?? t, s);

export const cleanText = (s: string) => unquoted(unbroken(s).replace(/\s+/g, ' ').trim());

/** Added by links in newsletters and social media; the page is the same without. */
const TRACKING = /^(?:utm_\w+|fbclid|gclid|mc_[ce]id)$/;

/** A web address as it is kept, also typed without https://; undefined for anything else. */
export function cleanUrl(input: string): string | undefined {
  const s = input.trim();
  if (!s || /\s/.test(s)) return undefined;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(s) && !/^[\w.-]+:\d/.test(s) ? s : `https://${s}`);
    if (!/^https?:$/.test(url.protocol) || !/[^.]\.[^.]/.test(url.hostname)) return undefined;
    for (const k of [...url.searchParams.keys()]) if (TRACKING.test(k)) url.searchParams.delete(k);
    return url.href;
  } catch {
    return undefined;
  }
}

/** Pasted text, and the address that came along on a line of its own or at the end. */
export function readPaste(raw: string): { text: string; url?: string } {
  const text = unbroken(raw).trim();
  const m = /(?:^|\s)[<(]?(https?:\/\/[^\s<>"“”„»«]+?)[>).,;]*$/.exec(text) ?? /^[<(]?(https?:\/\/[^\s<>"“”„»«]+?)[>).,;]*(?=\s)/.exec(text);
  const url = m ? cleanUrl(m[1]) : undefined;
  if (!m || !url) return { text };
  const rest = (text.slice(0, m.index) + text.slice(m.index + m[0].length))
    .replace(/(?:^|\s)(?:Quelle|Source|Link|via|Mehr (?:dazu )?(?:unter|auf|bei))\s*:?\s*$/i, '');
  return { text: rest.trim(), url };
}

// ------------------------------------------------------------------ the way back to the page

/** tagesschau.de */
export function siteOf(url?: string): string | undefined {
  const clean = url && cleanUrl(url);
  return clean ? new URL(clean).hostname.replace(/^(?:www|m|amp)\./, '') : undefined;
}

/** Where a sentence is from, in words: the article and the site. */
export const sourceLine = (q: Pick<Quote, 'source' | 'url'>) => [q.source, siteOf(q.url)].filter(Boolean).join('・');

/** A page is searched for the whole sentence up to this many words, a longer one by how it begins and ends. */
const WHOLE = 10;
const ENDS = 4;

/**
 * The page, opened at the sentence: browsers scroll to the text named after
 * `#:~:text=` and mark it. Where the text is not found (edited since, or behind a
 * paywall) and in browsers that do not know this, the page opens as usual.
 */
export function backLink(q: Pick<Quote, 'text' | 'url'>): string | undefined {
  const url = q.url && cleanUrl(q.url);
  if (!url) return undefined;
  if (url.includes(':~:')) return url;
  const words = q.text.split(/\s+/).filter(Boolean);
  const part = (list: string[]) => encodeURIComponent(list.join(' ').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')).replace(/-/g, '%2D');
  const at = (words.length <= WHOLE ? [part(words)] : [part(words.slice(0, ENDS)), part(words.slice(-ENDS))]).filter(Boolean).join(',');
  return at ? `${url}${url.includes('#') ? '' : '#'}:~:text=${at}` : url;
}

// ------------------------------------------------------------------ sentences of one article

export interface Article {
  /** The oldest sentence's: the same when others are added. */
  id: string;
  title: string;
  url?: string;
  /** In the order given. */
  quotes: Quote[];
}

const plain = (s = '') => s.replace(/\s+/g, ' ').trim().toLowerCase();
/** From this many words on, a name is an article's and not a newspaper's (Neue Zürcher Zeitung). */
const TITLE = 4;

/** What sentences of one article share: its address, or the site and the title when it has several (m.zeit.de); without an address, the name. */
function articleKeys(q: Pick<Quote, 'url' | 'source'>): string[] {
  const url = q.url && cleanUrl(q.url);
  const name = plain(q.source);
  if (!url) return name ? [`name:${name}`] : [];
  const { pathname, search, hash } = new URL(pageOf(url));
  const page = pathname.replace(/\/+$/, '') + search + (/^#[/!]/.test(hash) ? hash : '');
  const titled = `title:${siteOf(url)} ${name}`;
  // A site's front page is no article: there only the title tells.
  if (!page) return [titled];
  return [`page:${siteOf(url)}${page}`, ...(wordsOf(name).length >= TITLE ? [titled] : [])];
}

/** The address without the sentence in it. */
const pageOf = (url: string) => url.replace(/#?:~:.*$/, '');

/** For an article that was given no title: the end of its address. */
function pageName(url: string): string {
  const last = new URL(url).pathname.split('/').filter(Boolean).pop();
  if (!last) return siteOf(url)!;
  try { return `…/${decodeURIComponent(last)}`; } catch { return `…/${last}`; }
}

/** The sentences by article, in the order given; one from nowhere is on its own. */
export function articlesOf(quotes: Quote[]): Article[] {
  const up = new Map<string, string>();
  const root = (k: string): string => { let r = k; while (up.has(r)) r = up.get(r)!; return r; };
  const keys = quotes.map(articleKeys);
  for (const [first, ...more] of keys) for (const k of more) if (root(k) !== root(first)) up.set(root(k), root(first));
  const groups = new Map<string, Quote[]>();
  quotes.forEach((q, i) => {
    const k = keys[i].length ? root(keys[i][0]) : `id:${q.id}`;
    const list = groups.get(k);
    if (list) list.push(q); else groups.set(k, [q]);
  });
  return [...groups.values()].map((list) => {
    const address = list.map((q) => q.url && cleanUrl(q.url)).find(Boolean);
    const url = address ? pageOf(address) : undefined;
    return {
      id: list.reduce((a, b) => (b.createdAt < a.createdAt ? b : a)).id,
      title: list.find((q) => q.source?.trim())?.source ?? (url ? pageName(url) : ''),
      ...(url ? { url } : {}),
      quotes: list,
    };
  });
}

/** The name kept with an article: given once, it is there for its other sentences. */
export function articleName(quotes: Quote[], url: string): string | undefined {
  const [page] = articleKeys({ url });
  return page?.startsWith('page:') ? quotes.find((q) => q.source?.trim() && articleKeys(q).includes(page))?.source : undefined;
}

/** So long the next sentence is taken to be from where the last one was. */
const SAME_READING = 24 * 3_600_000;
/** Which sentence's source the reader has cleared. */
const CLEARED = 'sound-atlas:quote-source-cleared';

/** Where the latest sentence was from, for the next one of the same article. */
export function lastSource(quotes: Quote[], now = Date.now()): Pick<Quote, 'id' | 'url' | 'source'> | undefined {
  if (!quotes.length) return undefined;
  const q = quotes.reduce((a, b) => (b.createdAt > a.createdAt ? b : a));
  if (!(q.url || q.source) || now - q.createdAt > SAME_READING) return undefined;
  try { if (localStorage.getItem(CLEARED) === q.id) return undefined; } catch { /* no localStorage */ }
  return q;
}
export function clearSource(id: string) {
  try { localStorage.setItem(CLEARED, id); } catch { /* no localStorage */ }
}

// ------------------------------------------------------------------ saving

type Draft = Pick<Quote, 'lang' | 'text'> & Partial<Pick<Quote, 'translation' | 'url' | 'source' | 'why' | 'marks' | 'note'>>;

/** The same sentence, whatever its spaces, quotation marks and capitals. */
export const quoteKey = (q: Pick<Quote, 'lang' | 'text'>) => `${q.lang}|${clean(q.text).toLowerCase()}`;

/** Save sentences, first one on top; those already there are left as they are. Returns the new ones. */
export function addQuotes(drafts: Draft[]): Quote[] {
  const list = loadQuotes();
  const have = new Set(list.map(quoteKey));
  const now = Date.now();
  const fresh: Quote[] = [];
  for (const d of drafts) {
    const q: Quote = { id: newId(), createdAt: now - fresh.length, updatedAt: now, lang: d.lang, text: cleanText(d.text) };
    const key = quoteKey(q);
    if (!/\p{L}/u.test(q.text) || have.has(key)) continue;
    have.add(key);
    const url = d.url && cleanUrl(d.url);
    for (const k of ['translation', 'source', 'note'] as const) if (d[k]?.trim()) q[k] = d[k].trim();
    if (url) q.url = url;
    if (d.why?.length) q.why = d.why;
    if (d.marks && Object.keys(d.marks).length) q.marks = d.marks;
    fresh.push(q);
  }
  if (fresh.length) saveQuotes([...fresh, ...list]);
  return fresh;
}

/** Change a sentence. Another number of words puts the blanks and the marked words in other places, so they are taken out. */
export function updateQuote(id: string, patch: Partial<Omit<Quote, 'id'>>): Quote | undefined {
  const old = loadQuotes().find((q) => q.id === id);
  if (!old) return undefined;
  const moved = patch.text !== undefined && wordsOf(patch.text).length !== wordsOf(old.text).length;
  return store.update(id, { ...patch, ...(moved ? { slots: undefined, marks: undefined } : {}) });
}

// ------------------------------------------------------------------ pattern

export const wordsOf = (text: string) => text.split(/\s+/).filter(Boolean);
const LETTERS = /[\p{L}\p{N}]/u;

/** The sentence with … for the words that could be others: … stößt zwar auf …, lässt aber … offen. '' without any, or with nothing left. */
export function patternOf(q: Pick<Quote, 'text' | 'slots'>): string {
  const words = wordsOf(q.text);
  const open = new Set(q.slots);
  if (!words.some((_, k) => open.has(k)) || words.every((w, k) => open.has(k) || !LETTERS.test(w))) return '';
  const out: string[] = [];
  words.forEach((w, k) => {
    if (!open.has(k)) return void out.push(w);
    const [lead, tail] = [/^[^\p{L}\p{N}]*/u.exec(w)![0], /[^\p{L}\p{N}]*$/u.exec(w)![0]];
    // One … for words in a row, with the punctuation after the last.
    if (open.has(k - 1)) out[out.length - 1] = out[out.length - 1].replace(/…[^…]*$/u, `…${tail}`);
    else out.push(`${lead}…${tail}`);
  });
  return out.join(' ');
}

// ------------------------------------------------------------------ the words it was kept for

/** The reasons each marked word is marked with, by its place. */
export function whyAt(marks: Marks = {}): Map<number, Why[]> {
  const at = new Map<number, Why[]>();
  for (const w of WHYS) for (const k of marks[w] ?? []) at.set(k, [...(at.get(k) ?? []), w]);
  return at;
}

/** Mark the word at `k`, or with the same reason again unmark it; its other reasons stay. */
export function paint(marks: Marks = {}, k: number, why: Why): Marks {
  const { [why]: old = [], ...rest } = marks;
  const places = old.includes(k) ? old.filter((x) => x !== k) : [...old, k].sort((a, b) => a - b);
  return places.length ? { ...rest, [why]: places } : rest;
}

interface Stretch { from: number; to: number }

/** Where the words at these places stand: words in a row are one stretch, without the punctuation around them. */
function stretches(text: string, places: Iterable<number> = []): Stretch[] {
  const on = new Set(places);
  const out: (Stretch & { last: number })[] = [];
  [...text.matchAll(/\S+/g)].forEach((m, k) => {
    const word = on.has(k) ? /[\p{L}\p{N}](?:.*[\p{L}\p{N}])?/u.exec(m[0]) : null;
    if (!word) return;
    const from = m.index + word.index;
    const to = from + word[0].length;
    const before = out[out.length - 1];
    if (before?.last === k - 1) Object.assign(before, { to, last: k });
    else out.push({ from, to, last: k });
  });
  return out.map(({ from, to }) => ({ from, to }));
}

export interface Highlight extends Stretch { whys: Why[] }

/** The text to highlight, cut where a reason begins or ends: in eine Entscheidung treffen, a phrase, treffen can be a word to learn as well. */
export function highlights(q: Pick<Quote, 'text' | 'marks'>): Highlight[] {
  const all = WHYS.flatMap((why) => stretches(q.text, q.marks?.[why]).map((s) => ({ ...s, why })));
  const cuts = [...new Set(all.flatMap((s) => [s.from, s.to]))].sort((a, b) => a - b);
  return cuts.slice(1)
    .map((to, i) => ({ from: cuts[i], to, whys: all.filter((s) => s.from <= cuts[i] && s.to >= to).map((s) => s.why) }))
    .filter((h) => h.whys.length);
}

/** Why it was kept, and with which words: 連接詞 zwar … aber. `words` is '' for a reason that is the whole sentence's. */
export function reasonsOf(q: Pick<Quote, 'text' | 'marks' | 'why'>): { why: Why; words: string }[] {
  return WHYS.map((why) => ({ why, words: stretches(q.text, q.marks?.[why]).map((s) => q.text.slice(s.from, s.to)).join(' … ') }))
    .filter((r) => r.words || q.why?.includes(r.why));
}

// ------------------------------------------------------------------ writing it back

/** `near`: the word in another form or with a slip; `moved`: the word, at another place; `off`: only on this side. */
export type Mark = 'same' | 'near' | 'moved' | 'off';
export interface Marked { word: string; mark: Mark }

/** A typed sentence beside the original, word by word. `text` has the original's words in the order of `wordsOf`. */
export function compare(lang: LanguageModule, typed: string, text: string): { typed: Marked[]; text: Marked[] } {
  const [a, b] = [wordsOf(typed), wordsOf(text)].map((ws) => ws.map((word): Marked => ({ word, mark: LETTERS.test(word) ? 'off' : 'same' })));
  const [x, y] = [a, b].map((ws) => ws.filter((w) => w.mark === 'off'));
  const memo = new Map<string, number>();
  /** 3 for the same word, 2 for nearly, 0 for another. */
  const like = (s: string, t: string) => {
    const key = `${s} ${t}`;
    let n = memo.get(key);
    if (n === undefined) memo.set(key, n = { right: 3, close: 2, wrong: 0 }[checkText(lang, s, t)]);
    return n;
  };
  // Best way to lay one along the other: best[i][j] is for what follows word i and word j.
  const best = Array.from({ length: x.length + 1 }, () => new Array<number>(y.length + 1).fill(0));
  for (let i = x.length - 1; i >= 0; i--) {
    for (let j = y.length - 1; j >= 0; j--) {
      const n = like(x[i].word, y[j].word);
      best[i][j] = Math.max(best[i + 1][j], best[i][j + 1], n ? n + best[i + 1][j + 1] : 0);
    }
  }
  for (let i = 0, j = 0; i < x.length && j < y.length;) {
    const n = like(x[i].word, y[j].word);
    if (n && best[i][j] === n + best[i + 1][j + 1]) x[i++].mark = y[j++].mark = n === 3 ? 'same' : 'near';
    else if (best[i][j] === best[i + 1][j]) i++;
    else j++;
  }
  for (const w of x) {
    const there = w.mark === 'off' ? y.find((t) => t.mark === 'off' && like(w.word, t.word) === 3) : undefined;
    if (there) w.mark = there.mark = 'moved';
  }
  return { typed: a, text: b };
}

export interface Score {
  /** Words that count: those of the pattern, or all of them without one. */
  total: number;
  same: number;
  /** In another form or at another place. */
  near: number;
  /** Counted over the pattern. */
  pattern: boolean;
}

/** How much of what the sentence was kept for was written; `marks` are the original's (`compare`). */
export function scoreOf(q: Pick<Quote, 'text' | 'slots'>, marks: Marked[]): Score {
  const pattern = !!patternOf(q);
  const count = marks.filter((m, k) => LETTERS.test(m.word) && !(pattern && q.slots!.includes(k)));
  const n = (list: Mark[]) => count.filter((m) => list.includes(m.mark)).length;
  return { total: count.length, same: n(['same']), near: n(['near', 'moved']), pattern };
}

/** The grade a score suggests. Other words can be as good, so the learner decides; a pattern that was looked at first is not better than 困難. */
export function suggestGrade(s: Score, hinted = false): Grade {
  const share = (n: number) => (s.total ? n / s.total : 0);
  if (share(s.same) >= (s.pattern ? 1 : 0.9)) return hinted ? 2 : 3;
  return share(s.same + s.near) >= 0.6 ? 2 : 1;
}

export const reviewQuote = (q: Quote, grade: Grade, now = Date.now()) => updateQuote(q.id, { srs: answer(q.srs, grade, now) });

/** Never-reviewed sentences brought in per day: each one is a sentence to write. */
export const NEW_PER_DAY = 5;

/** Only a sentence with a translation can be written back. */
export const reviewable = (quotes: Quote[]) => quotes.filter((q) => q.translation);

// ------------------------------------------------------------------ the learner's own corpus

const lemmas = new Map<string, Promise<Set<string>>>();

/** The dictionary forms of a text's words, as read in that text: lässt … offen is offenlassen. */
function lemmasOf(lang: LanguageModule, text: string): Promise<Set<string>> {
  const key = `${lang.code}|${text}`;
  let found = lemmas.get(key);
  if (!found) {
    const words = [...new Set(text.match(/\p{L}[\p{L}\p{M}\p{N}'’-]*/gu) ?? [])];
    found = Promise.all(words.map((w) => lang.wordIn!(w, text))).then((list) => new Set(list.flatMap((x) => (x ? [x.word, ...x.others] : []).map((w) => w.text))));
    found.catch(() => lemmas.delete(key));
    lemmas.set(key, found);
  }
  return found;
}

/** The kept sentences with a word in any of its forms, or with every word of a phrase. */
export async function quotesWith(lang: LanguageModule, query: string, quotes: Quote[], context?: string): Promise<Quote[]> {
  const words = query.match(/\p{L}[\p{L}\p{M}\p{N}'’-]*/gu);
  if (!lang.wordIn || !words || !quotes.length) return [];
  const wanted = await Promise.all(words.map(async (w) => (await lang.wordIn!(w, context ?? query))?.word.text ?? w));
  const has = await Promise.all(quotes.map((q) => lemmasOf(lang, q.text)));
  return quotes.filter((_, k) => wanted.every((w) => has[k].has(w)));
}

/** The kept sentences with the word; empty until the dictionary is loaded, which is not done without a sentence to search. */
export function useQuotesWith(lang: LanguageModule, query: string, context?: string): Quote[] {
  const quotes = useQuotes(lang.code);
  const [found, set] = useState<{ query: string; list: Quote[] }>({ query: '', list: [] });
  useEffect(() => {
    let live = true;
    if (query && quotes.length) quotesWith(lang, query, quotes, context).then((list) => live && set({ query, list }), () => {});
    return () => { live = false; };
  }, [lang, query, context, quotes]);
  return found.query === query ? found.list.filter((q) => quotes.some((x) => x.id === q.id)) : [];
}

// ------------------------------------------------------------------ out of the site

/** What to paste into a chat with an AI, as the site has none: the sentence, its pattern, and the learner's own. */
export function correctionPrompt(lang: LanguageModule, q: Quote, own: string): string {
  const pattern = patternOf(q);
  return [
    `我在學${lang.name}（B2～C1），讀到一個寫得好的句子，照它的寫法仿寫了一句。請用繁體中文批改我的句子：`,
    '1. 文法、拼字、格、語序有沒有錯，為什麼。',
    '2. 母語者會不會這樣說，用在新聞、工作信件或聊天合不合適。',
    `3. ${pattern ? '骨架' : '原句的寫法'}有沒有用對。`,
    '4. 給一個改好的版本，再給一個更道地的說法。',
    '',
    `原句：${q.text}`,
    ...(pattern ? [`骨架：${pattern}`] : []),
    `我的句子：${own}`,
  ].join('\n');
}

/** One Markdown file with all sentences of a language, for Obsidian. */
export function quotesMarkdown(name: string, quotes: Quote[]): string {
  const out = ['---', `title: 句子本（${name}）`, `tags: [句子本, ${name}]`, '---', '', `# 句子本（${name}）`, ''];
  for (const q of quotes) {
    const pattern = patternOf(q);
    const url = q.url && cleanUrl(q.url);
    const reasons = reasonsOf(q);
    const label = (sourceLine(q) || '').replace(/[[\]\\]/g, '\\$&');
    // ==…== is a highlight in Obsidian.
    const text = stretches(q.text, whyAt(q.marks).keys()).reduceRight((t, h) => `${t.slice(0, h.from)}==${t.slice(h.from, h.to)}==${t.slice(h.to)}`, q.text);
    out.push(`> ${text}`, '');
    if (q.translation) out.push(q.translation, '');
    const facts = [
      ...(pattern ? [`骨架：${pattern}`] : []),
      ...(reasons.length ? [`為什麼收：${reasons.map((r) => [WHY[r.why], r.words].filter(Boolean).join(' ')).join('；')}`] : []),
      ...(q.note ? [`筆記：${q.note.replace(/\s*\n\s*/g, '；')}`] : []),
      ...(q.own ?? []).map((o) => `仿寫：${o.text}`),
      ...(label ? [`出處：${url ? `[${label}](<${url}>)` : label}`] : []),
    ];
    out.push(...facts.map((f) => `- ${f}`), ...(facts.length ? [''] : []));
  }
  return `${out.join('\n').trimEnd()}\n`;
}

/** A button for the browser's bookmarks bar: opens the 句子本 with the text marked on a page, its title and address. */
export const bookmarklet = (site: string, lang: string) =>
  `javascript:(()=>{const u=${JSON.stringify(`${site}#/${lang}/quotes?`)}+new URLSearchParams({text:String(getSelection()),url:location.href,title:document.title});window.open(u)||(location.href=u)})()`;
