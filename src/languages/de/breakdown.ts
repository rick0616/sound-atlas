/**
 * Word breakdown: every German word the site knows, cut into prefix / root /
 * suffix with the meaning of each piece, plus the search behind the lookup page
 * (dictionary forms, inflected forms, Chinese meanings) and a guess for words
 * that are not in the lists. Data: allWords.ts (words), focus/ (finer cuts,
 * memory paths, examples), focus/pieces.ts (meanings of the pieces).
 */
import { allWords } from './allWords';
import { FOCUS, FOCUS_THEMES } from './focus';
import { EXAMPLES } from './focus/examples';
import type { FocusWord } from './focus/format';
import { SYNONYM_EXAMPLES, SYNONYM_WORDS } from './topics/synonymWords';
import { loanEnding, loanPrefix, loanRoot, loanStem } from './focus/loanRoots';
import { LINKS, PREFIXES, ROOTS, SUFFIXES, type Affix } from './focus/pieces';
import { VERB_PREPS } from './topics/verbPrep';
import { headword, isAdjNoun, parseMorph, pluralOf, wordId, type DePos, type DeWord } from './lexicon';
import { stammformen } from './verbs';

export type PartKind = 'pre' | 'root' | 'suf' | 'link';

export interface Part {
  /** As spelled in the word, lowercase. */
  text: string;
  kind: PartKind;
  gloss: string;
  /** The word a root comes from, when spelled differently: stand ← stehen. */
  base?: string;
  /** The stem of a loanword (focus/loanRoots.ts), one for all its spellings: produz in Produktion. */
  loan?: string;
  /** English word a loanword's stem is recognized by, when it has no Chinese meaning. */
  en?: string;
}

export interface Entry {
  key: string;
  w: DeWord;
  parts: Part[];
  focus?: FocusWord;
  /** An example sentence; every word has one. */
  ex?: { de: string; zh: string };
}

const byForm = (list: Affix[]) => new Map(list.flatMap((a) => a.forms.map((f) => [f, a] as const)));
export const PREFIX_BY_FORM = byForm(PREFIXES);
export const SUFFIX_BY_FORM = byForm(SUFFIXES);

/** Cut a split (`Vor+aus|setz+ung`) into pieces with their role and meaning. */
export function partsOf(split: string, pos?: DePos): Part[] {
  const segs = parseMorph(split).segments.map((s) => s.toLowerCase());
  const n = segs.length;
  const root = (s: string): Part => {
    const r = ROOTS.get(s);
    const base = r && r.base.toLowerCase() !== s ? r.base : undefined;
    return { text: s, kind: 'root', gloss: r?.gloss ?? '', ...(base ? { base } : {}) };
  };
  if (n === 1) return [root(segs[0])];
  const out: Part[] = [];
  segs.forEach((s, i) => {
    const prev = out[i - 1]?.kind;
    const last = i === n - 1;
    // Only endings follow (none for the last piece): los in Arbeit·s·los·ig·keit, but not er in Auf·ent·halt·s·er·laub·nis.
    const endingsOnly = segs.slice(i + 1).every((x) => SUFFIX_BY_FORM.has(x));
    const suffix = SUFFIX_BY_FORM.get(s);
    const prefix = PREFIX_BY_FORM.get(s);
    if (i > 0 && !last && LINKS.has(s)) out.push({ text: s, kind: 'link', gloss: '連接音' });
    else if (last && s === 's') out.push({ text: s, kind: 'suf', gloss: '（固定的詞尾）' });
    else if (suffix && prev && prev !== 'pre' && (endingsOnly || (!prefix && !ROOTS.has(s)))) out.push({ text: s, kind: 'suf', gloss: suffix.gloss });
    // Teilzeit is a part of the time, Teilnahme takes part; wahrscheinlich looks true, wahrnehmen perceives.
    else if (prefix && segs.slice(i + 1).some((x) => !SUFFIX_BY_FORM.has(x) || ROOTS.has(x)) && (!/^(teil|wahr)$/.test(s) || /^n[ae]hm/.test(segs[i + 1])))
      out.push({ text: s, kind: 'pre', gloss: prefix.gloss });
    else out.push(root(s));
  });
  // Verbs end in a whole verb: an|kommen. Only the infinitive ending is left out of the roles.
  if (pos === 'V') for (const p of out) if (p.kind === 'suf' && /^e?n$/.test(p.text)) p.gloss = '動詞字尾';
  return out;
}

/** A loanword cut into stem and endings: kontinu·ier·lich; null when its stem is not listed or nothing follows it. */
export function loanParts(word: string): Part[] | null {
  const s = loanStem(word);
  const ending = s && loanEnding(s.ending, word);
  if (!s || (!ending && !(s.prefix && !s.ending))) return null;
  return [...(s.prefix ? [loanPrefix(s.prefix)] : []), { text: s.stem, kind: 'root', gloss: s.root.gloss, loan: s.root.id }, ...(ending ?? [])];
}

let cache: { list: Entry[]; byKey: Map<string, Entry>; byText: Map<string, Entry[]>; byInflected: Map<string, Entry[]>; byDetached: Map<string, Entry[]> } | null = null;

const push = <K, V>(m: Map<K, V[]>, k: K, v: V) => {
  const list = m.get(k);
  if (!list) m.set(k, [v]);
  else if (!list.includes(v)) list.push(v);
};

const finite = (sf: ReturnType<typeof stammformen>) => {
  const [p3] = sf.pres3.split(' ');
  const [pt] = sf.praet.split(' ');
  return [p3, pt, `${pt}n`, `${pt.replace(/e$/, '')}en`, `${pt}st`];
};

/** What a separable verb leaves when its prefix goes to the end of the clause: kündigt, kündigte (… an). */
export function detached(w: DeWord): string[] {
  const [prefix, rest] = w.pos === 'V' ? w.morph.split('|') : [];
  if (!rest) return [];
  const bare = w.text.slice(prefix.length).replace(/e?n$/, '');
  return [...finite(stammformen(w.morph)), `${bare}e`, w.text.slice(prefix.length), bare];
}

/** Regular inflected forms, enough to find a word copied out of an article. */
export function inflected(w: DeWord): string[] {
  const t = w.text;
  const out: string[] = [];
  const adj = (stem: string) => {
    const s = /[^e]e[lr]$/.test(stem) ? [stem, stem.slice(0, -2) + stem.slice(-1)] : [stem.replace(/e$/, '')];
    for (const x of s) for (const e of ['e', 'er', 'es', 'en', 'em']) out.push(x + e);
  };
  if (w.pos === 'N') {
    const pl = pluralOf(w);
    if (pl) out.push(pl, `${pl}n`);
    // der Abgeordnete / ein Abgeordneter
    if (isAdjNoun(w)) out.push(`${pl}n`, `${pl}m`);
    else if (w.gender !== 'f') out.push(`${t}s`, `${t}es`, ...(/s$/.test(t) ? [`${t}ses`] : []));
    if (w.gender === 'm' && w.plural === '-en') out.push(`${t}en`);
  } else if (w.pos === 'A') {
    adj(t);
  } else if (w.pos === 'V') {
    const sf = stammformen(w.morph);
    const pres = t.replace(/e?n$/, '');
    const sep = sf.pres3.split(' ')[1];
    // ankündigt in a subordinate clause; kündigt … an is in `detached`.
    out.push(...(sep ? detached(w).map((f) => sep + f) : [...finite(sf), `${pres}e`, `${pres}st`]));
    out.push(sf.p2, sf.zuInf.replace(/^zu /, ''), `${t}d`);
    adj(sf.p2);
    adj(`${t}d`);
  }
  return out;
}

function data() {
  if (cache) return cache;
  const focus = new Map(FOCUS.map((f) => [wordId(f.w), f]));
  const splits = new Map(SYNONYM_WORDS.map((s) => [wordId(s.w), s.split]));
  const prepExamples = new Map(VERB_PREPS.map(({ word, examples: [x] }) => [wordId(word), { de: x.sentence, zh: x.gloss }]));
  const byKey = new Map<string, Entry>();
  // Focus words first: their split is finer and their gloss is written for this page.
  for (const w of [...FOCUS.map((f) => f.w), ...allWords()]) {
    const key = wordId(w);
    if (byKey.has(key)) continue;
    const f = focus.get(key);
    const ex = f?.ex ?? SYNONYM_EXAMPLES.get(key) ?? SYNONYM_EXAMPLES.get(headword(w)) ?? EXAMPLES.get(key) ?? prepExamples.get(key);
    const parts = partsOf(f?.split ?? splits.get(key) ?? w.morph, w.pos);
    byKey.set(key, { key, w, parts: (parts.length === 1 && loanParts(w.text)) || parts, ...(f ? { focus: f } : {}), ...(ex ? { ex } : {}) });
  }
  const list = [...byKey.values()];
  const byText = new Map<string, Entry[]>();
  const byInflected = new Map<string, Entry[]>();
  const byDetached = new Map<string, Entry[]>();
  for (const e of list) {
    push(byText, e.w.text.toLowerCase(), e);
    for (const f of inflected(e.w)) push(byInflected, f.toLowerCase(), e);
    for (const f of detached(e.w)) push(byDetached, f.toLowerCase(), e);
  }
  cache = { list, byKey, byText, byInflected, byDetached };
  return cache;
}

export const entries = (): Entry[] => data().list;

/** Entries whose dictionary form is spelled the same: verlaufen / sich verlaufen, über|setzen / über+setzen. */
export const sameSpelling = (e: Entry): Entry[] => data().byText.get(e.w.text.toLowerCase()) ?? [e];

/** How to name an entry so that it is not mistaken for another with the same spelling. */
export function label(e: Entry): string {
  const others = sameSpelling(e).filter((x) => x !== e && x.w.pos === e.w.pos);
  if (e.w.pos === 'V' && others.some((x) => !!x.w.refl === !!e.w.refl)) return `${e.w.refl ? 'sich ' : ''}${e.w.morph}`;
  return headword(e.w);
}

const ARTICLE = /^(der|die|das|ein|eine|den|dem|des)\s+/i;

/**
 * Where the prefix of a separable verb can stand, at the end of a clause, with
 * the words before it there: Sie nimmt an der Sitzung teil has teil, not an.
 */
export function clauseEnds(sentence: string): { prefix: string; before: string[] }[] {
  return sentence.split(/[.,;:!?…–—()„“”"]+/).flatMap((clause) => {
    const words = clause.match(/[A-Za-zÄÖÜäöüß]+/g) ?? [];
    return words.flatMap((w, k) => (k && (k === words.length - 1 || JOINS.has(words[k + 1])) ? [{ prefix: w, before: words.slice(0, k) }] : []));
  });
}
/** Does the word stand where any word has a capital letter: first, or after a full stop, a colon or a quotation mark? */
export function beginsSentence(sentence: string | undefined, word: string): boolean {
  const at = sentence?.indexOf(word) ?? -1;
  return at >= 0 && !/[\p{L}\p{N},;)]\s*-?$/u.test(sentence!.slice(0, at));
}

/** Words a clause can go on with after its verb is complete: Er sieht müde aus und …, besser aus als … */
const JOINS = new Set(['und', 'oder', 'aber', 'sondern', 'denn', 'als', 'wie']);

/**
 * Matches for a query, best first, equally good ones together. `guesses` are
 * separable verbs that need a prefix nobody has seen: schlägt might be vorschlagen.
 */
function matches(query: string, sentence?: string): { groups: Entry[][]; guesses: Entry[] } {
  const { list, byKey, byText, byInflected, byDetached } = data();
  const only = (l: Entry[]) => ({ groups: l.length ? [l] : [], guesses: [] });
  const exact = byKey.get(query);
  if (exact) return only([exact]);
  const q = query.replace(/[.,;:!?„“"»«]/g, '').replace(/\s+/g, ' ').trim();
  if (!q) return only([]);
  const refl = /^sich /i.test(q);
  const bare = q.replace(/^sich /i, '').replace(ARTICLE, '');
  if (/[|+]/.test(bare)) return only(list.filter((e) => e.w.morph === bare && !!e.w.refl === refl));
  const low = bare.toLowerCase();
  const same = byText.get(low) ?? [];
  // A capital letter means the noun (Klagen), a small one the verb or adjective, except at the start of a sentence.
  const capital = /^[A-ZÄÖÜ]/.test(bare);
  const rank = (e: Entry) => (refl && e.w.refl ? 0 : 1) + ((e.w.pos === 'N') === capital ? 0 : 2);
  const ranked = (l: Entry[]) => [0, 1, 2, 3].map((r) => l.filter((e) => rank(e) === r));
  const forms = (byInflected.get(low) ?? []).filter((e) => !same.includes(e));
  const parted = byDetached.get(low) ?? [];
  const after = sentence ? clauseEnds(sentence).filter((c) => c.before.includes(bare)).map((c) => c.prefix) : [];
  // das Lager is no part of auslagern, whatever ends the clause.
  const split = capital && !beginsSentence(sentence, bare) ? [] : parted.filter((e) => after.includes(e.w.morph.split('|')[0]));
  const isAdj = (e: Entry) => e.w.pos === 'A';
  return {
    groups: [
      split,
      ...ranked(same),
      // anhaltende is the listed adjective anhaltend before it is a participle of anhalten.
      ...ranked(forms.filter(isAdj)),
      ...ranked(forms.filter((e) => !isAdj(e))),
    ].map((g, k) => (k ? g.filter((e) => !split.includes(e)) : g)).filter((g) => g.length),
    guesses: parted.filter((e) => !split.includes(e) && !same.includes(e) && !forms.includes(e)),
  };
}

/**
 * Find a word: its key or label (über|setzen, sich verlaufen), its dictionary
 * form with or without article, or an inflected form (Maßnahmen, angekündigt).
 * Dictionary forms come first, then inflected ones; with the sentence the word
 * stands in, a separable verb whose prefix is there too comes before both
 * (kündigt … an → ankündigen).
 */
export function find(query: string, sentence?: string): Entry[] {
  const { groups, guesses } = matches(query, sentence);
  return [...groups.flat(), ...guesses];
}

/** Separable verbs `query` could belong to, when it is no word by itself and no prefix is in sight: schlägt → vorschlagen. */
export function unfinished(query: string, sentence?: string): Entry[] {
  const { groups, guesses } = matches(query, sentence);
  return groups.length ? [] : guesses;
}

/** The words a query fits equally well: übersetzen, gehört (hören, gehören). */
export const candidates = (query: string, sentence?: string): Entry[] => matches(query, sentence).groups[0] ?? [];

/** The word a query must mean, undefined when there are several `candidates`. */
export function sure(query: string, sentence?: string): Entry | undefined {
  const best = candidates(query, sentence);
  return best.length === 1 ? best[0] : undefined;
}

/** The one word `id` names, else the best match for `query`. */
export const pick = (query: string, id?: string, sentence?: string): Entry | undefined =>
  (id ? data().byKey.get(id) : undefined) ?? find(query, sentence)[0];

/** The word as it stands in a sentence: Maßnahmen, angekündigt. */
export const formIn = (e: Entry, sentence: string): string | undefined =>
  (sentence.match(/[A-Za-zÄÖÜäöüß]+/g) ?? []).find((t) => find(t).includes(e));

/** How well a meaning fits Chinese `q`: 3 the whole meaning, 2 part of one, 1 only inside a remark in brackets, 0 not at all. */
export function meaningScore(gloss: string, q: string): number {
  if (!q || !gloss.includes(q)) return 0;
  const plain = gloss.replace(/（[^）]*）/g, '');
  return plain.split(/[、；，／]/).some((x) => x.trim() === q) ? 3 : plain.includes(q) ? 2 : 1;
}

/** Search by Chinese meaning: 前提 → Voraussetzung. Exact meanings first. */
export function findByMeaning(zh: string, limit = 24): Entry[] {
  const q = zh.trim();
  return entries()
    .map((e) => ({ e, s: meaningScore(e.w.gloss, q) * 2 + (e.focus ? 1 : 0) }))
    .filter((x) => x.s > 1)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.e);
}

/** A root's identity, whatever its spelling in the word: stand and ständ are both stehen. */
export const rootId = (p: Part) => p.loan ?? (p.base ?? p.text).toLowerCase();

let endings: Map<string, Part[]> | null = null;
/** Words that only occur as the end of a listed compound: Versicherung in Sozial·ver·sicher·ung. */
function compoundEnds() {
  if (endings) return endings;
  endings = new Map();
  for (const e of entries()) {
    if (e.w.pos !== 'N') continue;
    e.parts.forEach((p, i) => {
      const prev = e.parts[i - 1]?.kind;
      if (!prev || prev === 'pre' || p.kind === 'suf' || p.kind === 'link') return;
      const rest = e.parts.slice(i);
      const text = rest.map((x) => x.text).join('');
      if (text.length >= 4 && !endings!.has(text)) endings!.set(text, rest);
    });
  }
  return endings;
}

let roots: Map<string, Entry[]> | null = null;
function byRoot() {
  if (roots) return roots;
  roots = new Map();
  for (const e of entries()) for (const p of e.parts) if (p.kind === 'root') push(roots, rootId(p), e);
  return roots;
}

/** Other words built on the same roots, one group per root, news and work words first. */
export function families(parts: Part[], self?: Entry): { root: Part; words: Entry[] }[] {
  const seen = new Set<Entry>(self ? [self] : []);
  const out: { root: Part; words: Entry[] }[] = [];
  for (const p of parts) {
    if (p.kind !== 'root') continue;
    const words = (byRoot().get(rootId(p)) ?? []).filter((e) => !seen.has(e));
    words.forEach((e) => seen.add(e));
    if (words.length) out.push({ root: p, words: words.sort((a, b) => Number(!!b.focus) - Number(!!a.focus)) });
  }
  return out;
}

/** Words that use a prefix or suffix, news and work words first. */
export const withAffix = (kind: 'pre' | 'suf', forms: string[]): Entry[] =>
  entries()
    .filter((e) => e.parts.some((p) => p.kind === kind && forms.includes(p.text)))
    .sort((a, b) => Number(!!b.focus) - Number(!!a.focus));

/**
 * Cut a word that is in no list, using only words and pieces the site knows:
 * Krankenversicherung → kranken + Versicherung. Null when that does not cover
 * the whole word, because a wrong cut teaches more harm than none.
 */
export function guess(word: string): Part[] | null {
  const w = word.trim();
  if (!/^[A-Za-zÄÖÜäöüß]{5,}$/.test(w)) return null;
  const low = w.toLowerCase();
  const { byText } = data();
  if (compoundEnds().has(low) && /^[A-ZÄÖÜ]/.test(w)) return compoundEnds().get(low)!;
  const known = (s: string): Part[] | null => {
    const e = byText.get(s)?.[0];
    return e && s.length >= 4 ? e.parts : null;
  };
  // Compounds: the last part is a noun we know; what is before it a known word or root, with or without a linking sound.
  for (let k = 3; k <= low.length - 4; k++) {
    const noun = /^[A-ZÄÖÜ]/.test(w);
    const tail = byText.get(low.slice(k))?.find((e) => e.w.pos === (noun ? 'N' : 'A'))?.parts ?? (noun ? compoundEnds().get(low.slice(k)) : undefined);
    if (!tail) continue;
    const head = low.slice(0, k);
    for (const link of ['', 's', 'es', 'n', 'en']) {
      if (!head.endsWith(link)) continue;
      const h = head.slice(0, head.length - link.length);
      if (h.length < 3) continue;
      const parts = known(h) ?? (ROOTS.has(h) ? partsOf(h) : null);
      if (parts) return [...parts, ...(link ? [{ text: link, kind: 'link' as const, gloss: '連接音' }] : []), ...tail];
    }
  }
  // un- + a word we know; a word we know + a suffix that is hard to mistake.
  if (low.startsWith('un') && known(low.slice(2))) return [{ text: 'un', kind: 'pre', gloss: PREFIX_BY_FORM.get('un')!.gloss }, ...known(low.slice(2))!];
  for (const suf of ['schaft', 'heit', 'keit', 'los', 'bar']) {
    if (!low.endsWith(suf)) continue;
    const stem = low.slice(0, -suf.length);
    const parts = known(stem) ?? (stem.endsWith('s') ? known(stem.slice(0, -1)) : null);
    if (parts) return [...parts, ...(known(stem) ? [] : [{ text: 's', kind: 'link' as const, gloss: '連接音' }]), { text: suf, kind: 'suf', gloss: SUFFIX_BY_FORM.get(suf)!.gloss }];
  }
  return null;
}

export const CLARITY = {
  3: { label: '可直翻', desc: '拆開就看得出意思' },
  2: { label: '部分直翻', desc: '拆開有幫助，但要轉一個彎' },
  1: { label: '無法直翻', desc: '拆開也猜不到，整個字記' },
  0: { label: '英文同源', desc: '看英文就懂' },
} as const;

const KIND = { pre: '首', root: '根', suf: '尾', link: '連' } as const;
export const kindLabel = (k: PartKind) => KIND[k];

/**
 * A piece as the learner's own line for it (core/pieceMemos.ts) knows it: one for
 * all spellings of a root (werf, wurf → werfen; Stand → stehen) and for the
 * spellings of an affix that share a row in the affix table (-heit, -keit).
 */
export function memoPiece(p: Part): { id: string; piece: string } | null {
  if (p.kind === 'link') return null;
  if (p.loan) return { id: `de:root:${p.loan}`, piece: p.text };
  if (p.kind === 'root') {
    const word = p.base ?? p.text;
    const base = ROOTS.get(word.toLowerCase())?.base ?? word;
    // Haus and haus are one piece; the spelling in the word is shown.
    return { id: `de:root:${base.toLowerCase()}`, piece: base.toLowerCase() === word.toLowerCase() ? word : base };
  }
  const affix = (p.kind === 'pre' ? PREFIX_BY_FORM : SUFFIX_BY_FORM).get(p.text);
  return { id: `de:${p.kind}:${affix?.forms[0] ?? p.text}`, piece: p.kind === 'pre' ? `${p.text}-` : `-${p.text}` };
}

/** Is there anything to see in the breakdown? A plain word is one root and nothing else. */
export const isBuilt = (parts: Part[]) => parts.length > 1;

/** 「un-（不）＋ ab-（離開）＋ häng（掛）…」, one line for cards and Anki. */
export function partsLine(parts: Part[]): string {
  return parts
    .filter((p) => p.kind !== 'link')
    .map((p) => {
      const t = p.kind === 'pre' ? `${p.text}-` : p.kind === 'suf' ? `-${p.text}` : p.text;
      const from = p.base ? `${p.base} ` : '';
      const g = (p.gloss || p.en || '').replace(/^（([^）]*)）$/, '$1').replace(/^（[^）]*）(?=.)/, '').split(/[；（]/)[0];
      return `${t}（${from}${g}）`;
    })
    .join(' ＋ ');
}

/** The pieces `partsLine` wrote, for cards whose word is only in the dictionary; null for any other text. */
export function readPartsLine(line: string): Part[] | null {
  const parts: Part[] = [];
  for (const x of line.split(' ＋ ')) {
    const m = /^(-?)([A-Za-zÄÖÜäöüß]+(?:-[A-Za-zÄÖÜäöüß]+)*)(-?)（(?:([A-Za-zÄÖÜäöüß]+) (?=.*\p{Script=Han}))?(.*)）$/u.exec(x);
    if (!m) return null;
    const loan = m[1] || m[3] || m[4] ? undefined : loanRoot(m[2]);
    parts.push({ text: m[2], kind: m[1] ? 'suf' : m[3] ? 'pre' : 'root', gloss: m[5], ...(m[4] ? { base: m[4] } : {}), ...(loan?.gloss.startsWith(m[5]) ? { loan: loan.id } : {}) });
  }
  return parts;
}

export const themeTitle = (id: string) => FOCUS_THEMES.find((t) => t.id === id)?.title;
