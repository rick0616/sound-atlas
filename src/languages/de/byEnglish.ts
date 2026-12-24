/**
 * Finding German by its English meaning: announce → ankündigen. The site's own
 * words first (their `en`), then the dictionary's senses.
 */
import { entries, type Entry } from './breakdown';
import type { DeDict, DeEntry } from './dict';

/** One spelling for both sides: labour and labor, organise and organize, defence and defense. */
const spell = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').replace(/’/g, "'").toLowerCase()
    .replace(/([bdlmnv])our/g, '$1or')
    .replace(/([iy])s(e[drs]?|ing|ations?)\b/g, '$1z$2')
    .replace(/\b(cent|theat|lit|met)re(s?)\b/g, '$1er$2')
    .replace(/(def|off|lic)ence/g, '$1ense')
    .replace(/programme/g, 'program')
    .replace(/\bgrey/g, 'gray');

const LEAD = /^(?:(?:to|be|an?|the) )+(?=\S)/;

export interface EnglishQuery {
  text: string;
  /** 'to support' asks for a verb, 'the support' for a noun; both can only be English. */
  asks?: 'V' | 'N';
}

/** Undefined for what cannot be English: ü, Chinese, über|setzen. */
export function englishQuery(query: string): EnglishQuery | undefined {
  const q = query.trim().replace(/\s+/g, ' ').replace(/[.,!?;:"„“”]+/g, '');
  if (!/^[A-Za-zé][A-Za-zé'’ -]*$/.test(q)) return undefined;
  const lead = /^(to|the|a) \S/i.exec(q)?.[1].toLowerCase();
  const text = spell(q).replace(LEAD, '');
  return { text, ...(lead ? { asks: lead === 'to' ? 'V' : 'N' } : {}) };
}

/** Senses no longer in use: Gift once was a gift, too. */
const OUTDATED = /^\([^)]*\b(?:obsolete|archaic|historical|nonstandard|misspelling)\b/i;

/** Without remarks in brackets, inner ones first. */
function bare(sense: string): string {
  let s = sense.replace(/（[^）]*）/g, '').replace(/\[[^\]]*\]/g, '');
  for (let last = ''; last !== s;) [last, s] = [s, s.replace(/\([^()]*\)/g, ' ')];
  return s.replace(/\s+/g, ' ').replace(/ (?=[,;.])/g, '').trim();
}

/** A sense for a list: of its remarks only a short first one, such as (law). */
export function shortSense(sense: string): string {
  const tag = /^\([^()]{1,24}\)/.exec(sense)?.[0] ?? '';
  return [tag, bare(sense)].filter(Boolean).join(' ');
}

/** The translations in one sense, without remarks: '(transitive) to support, to hold up' → support, hold up. */
export function translations(sense: string): string[] {
  if (OUTDATED.test(sense)) return [];
  return spell(bare(sense)).split(/[,;:/]/).map((x, k) => {
    const t = x.replace(/[.!?"“”]/g, '').replace(/\s+/g, ' ').trim();
    // 'to apply for a job, an office': an office is no translation.
    return k && /^an? /.test(t) ? '' : t.replace(LEAD, '');
  });
}

interface Fit {
  score: number;
  /** The whole translation is what was asked for (decision), not only a part of it (court decision). */
  exact: boolean;
  /** The sense that fits. */
  sense: string;
}

/** How well the senses, most useful first, fit. */
function fit(senses: string[], q: string): Fit {
  let best: Fit = { score: 0, exact: false, sense: '' };
  // Every spelling of a word starts alike, and most senses do not have it.
  const start = q.slice(0, 2);
  senses.forEach((sense, i) => {
    if (!sense.toLowerCase().includes(start)) return;
    translations(sense).forEach((t, j) => {
      const exact = t === q;
      if (!exact && !(t.split(' ').length <= 4 && ` ${t} `.replace(/-/g, ' ').includes(` ${q} `))) return;
      const score = (exact ? 200 : 100) - 8 * Math.min(i, 3) - 2 * Math.min(j, 5);
      if (score > best.score) best = { score, exact, sense };
    });
  });
  return best;
}

/** The dictionary keeps a few senses of each entry; those of werden are all about the auxiliary. */
const sensesOf = (e: DeEntry) => (e.lemma === 'werden' ? ['to become', ...e.senses] : e.senses);

/** elections → election, decided → decide, planning → plan; only tried when the word as typed is no translation. */
function bases(q: string): string[] {
  const out: string[] = [];
  const cut = (end: RegExp, ...puts: string[]) => { if (end.test(q)) out.push(...puts.map((p) => q.replace(end, p))); };
  cut(/(?<=\w{2})ies$/, 'y');
  cut(/(?<=\w{2}[^s])s$/, '');
  cut(/(?<=\w{2}(?:s|x|z|ch|sh))es$/, '');
  cut(/(?<=\w{2})ied$/, 'y');
  cut(/(?<=\w{2})([bdgmnprt])\1(?:ed|ing)$/, '$1');
  cut(/(?<=\w{2})(?:ed|ing)$/, '', 'e');
  return out;
}

export interface Found<T> extends Fit {
  hit: T;
}

/** `bonus`: what speaks for a word besides its senses; for the part of speech asked for, add 20 to it. */
export function search<T>(list: T[], senses: (x: T) => string[], bonus: (x: T) => number, q: string): Found<T>[] {
  const run = (text: string) =>
    list
      .map((hit): Found<T> => ({ hit, ...fit(senses(hit), text) }))
      .filter((x) => x.score)
      .map((x) => ({ ...x, score: x.score + bonus(x.hit) }))
      .sort((a, b) => b.score - a.score);
  const typed = run(q);
  if (typed.some((x) => x.exact)) return typed;
  for (const b of bases(q)) {
    const found = run(b);
    if (found.some((x) => x.exact)) return found;
  }
  return typed;
}

/** Site words by English meaning, best first; news and work words before others that fit as well. */
export const findByEnglish = ({ text, asks }: EnglishQuery): Found<Entry>[] =>
  search(entries(), (e) => (e.w.en ? [e.w.en] : []), (e) => (e.focus ? 1 : 0) + (e.w.pos === asks ? 20 : 0), text);

/** Dictionary words by English meaning, one per spelling; frequent words come before rare ones that fit slightly better. */
export function dictByEnglish(d: DeDict, { text, asks }: EnglishQuery): Found<DeEntry>[] {
  const pos = asks && (asks === 'V' ? '動詞' : '名詞');
  const seen = new Set<string>();
  return search(d.entries, sensesOf, (e) => (e.pos === pos ? 20 : 0) - 3 * Math.log10(Math.min(e.rank, 1e5)), text)
    .filter((x) => !seen.has(x.hit.lemma) && seen.add(x.hit.lemma));
}

/** The first few: only whole translations when there are enough of them. */
export function best<T>(found: Found<T>[], max = 10): Found<T>[] {
  const exact = found.filter((x) => x.exact);
  return exact.length > 2 ? exact.slice(0, max) : found.slice(0, 6);
}

/** Site words spelled like an English word that means something else: Gift, Kind. */
export const LOOK_ALIKES = new Set('also bad bald chef fallen gift grab gut handy hose kind mist mutter rat stern toll'.split(' '));

/**
 * Whether a word that German and English both have is taken for German:
 * war is sein before it is Krieg, but police is Polizei before it is die Police.
 */
export function germanFirst(d: DeDict, word: string, english: DeEntry): boolean {
  if (english.lemma.toLowerCase() === word.toLowerCase()) return true;
  const own = [...(d.byLemma.get(word) ?? []), ...(d.forms.get(word) ?? []).flatMap((l) => d.byLemma.get(l) ?? [])];
  if (/^\p{Lu}/u.test(word)) return own.length > 0 || germanFirst(d, word.toLowerCase(), english);
  return own.some((e) => e.rank <= Math.max(english.rank, 3000));
}
