/**
 * Breakdown of the words the site's own lists do not have, from the pieces the
 * dictionary's etymologies name (dict.ts `pieces`). Those go one level deep
 * (Zuständigkeit = zuständig + -keit); here each piece is cut on until nothing
 * is left to cut, with the site's own cut wherever it has the word.
 */
import { loanParts, PREFIX_BY_FORM, rootId, SUFFIX_BY_FORM, entries, type Entry, type Part } from './breakdown';
import { entriesOf, lemmasFor, type DeDict, type DeEntry } from './dict';
import { MORE_PREFIXES, MORE_SUFFIXES, WORD_GLOSS } from './dictGlosses';
import { LOAN_SUFFIX_ENGLISH, loanEnding, loanPrefixEnglish, loanRoot, loanSpellings, loanStem, loanStems, NOT_LOAN } from './focus/loanRoots';
import { ROOTS } from './focus/pieces';
import { moreOf } from './more';

const VERB_ENDING = new Set(['en', 'n', 'ern', 'eln', 'igen', 'ieren', 'isieren', 'ifizieren']);

let siteByText: Map<string, Entry> | null = null;
function onSite(lemma: string): Entry | undefined {
  if (!siteByText) {
    siteByText = new Map();
    for (const e of entries()) if (!siteByText.has(e.w.text)) siteByText.set(e.w.text, e);
  }
  return siteByText.get(lemma);
}

/** The etymology that goes with the sense shown first: a later entry counts only while the ones before it say nothing. */
export function builtEntry(d: DeDict, lemma: string): DeEntry | undefined {
  const e = entriesOf(d, lemma).find((x) => x.pieces.length || x.etymology);
  return e?.pieces.length ? e : undefined;
}

/** First meaning only, without remarks: 「醫院（das Haus）；診所」 → 「醫院」. */
const shortZh = (s: string) => s.replace(/（[^）]*）/g, '').split(/[；｜]/)[0].trim();
function shortEn(s = ''): string {
  const t = s.replace(/^(\([^)]*\)\s*)+/, '').replace(/\s*\([^)]*\)/g, '').split(/[;:]/)[0].trim();
  return t.length <= 32 ? t : t.split(',')[0].slice(0, 40).trim();
}

/** What a word means as a piece, in Chinese. */
function glossOf(lemma: string): string | undefined {
  const root = ROOTS.get(lemma.toLowerCase());
  const site = onSite(lemma);
  return WORD_GLOSS.get(lemma) ?? (root?.base === lemma ? root.gloss : undefined) ?? (site ? shortZh(site.w.gloss) : undefined);
}

/** A piece that still knows the word it stands for as the dictionary writes it, for when its spelling changes further out. */
type Cut = Part & { word?: string };

const fold = (s: string) => s.replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u');

/** The same pieces in the spelling the word has inside a longer one: zu·stand as zuständ, aus·bild·en as ausbild. */
function respell(parts: Cut[], lemma: string, spelled: string): Cut[] | null {
  const low = lemma.toLowerCase();
  if (parts.map((p) => p.text).join('') !== low) return null;
  if (spelled === low) return parts;
  if (!fold(low).startsWith(fold(spelled))) return null;
  const out: Cut[] = [];
  let at = 0;
  for (const p of parts) {
    const text = spelled.slice(at, at + p.text.length);
    at += p.text.length;
    if (!text) break;
    out.push(text === p.text ? p : { ...p, text, ...(p.kind === 'root' ? { base: p.base ?? p.word ?? ROOTS.get(p.text)?.base ?? p.text } : {}) });
  }
  return out;
}

function expand(d: DeDict, lemma: string, spelled: string, depth: number): Cut[] {
  const site = onSite(lemma);
  // What the site takes for one root stays whole: Kanzler, Behörde.
  const whole = depth > 5 || ROOTS.get(lemma.toLowerCase())?.base === lemma;
  const inner = site ? (site.parts.length > 1 ? site.parts : null) : whole ? null : cutUp(d, lemma, depth + 1);
  const parts = inner && respell(inner, lemma, spelled);
  if (parts) return parts;
  const own = glossOf(lemma);
  // Zug inside a word points back to ziehen, as in the site's own words.
  const root = own ? undefined : ROOTS.get(spelled) ?? ROOTS.get(lemma.toLowerCase());
  const base = root?.base ?? lemma;
  // Indizien: the dictionary has it as a form of Indiz.
  const from = entriesOf(d, lemma).length ? lemma : lemmasFor(d, lemma)[0] ?? lemma;
  const zh = () => moreOf(from, entriesOf(d, from)[0]?.pos)?.zh.split('、')[0];
  const gloss = own ?? root?.gloss ?? glossOf(from) ?? (zh() || shortEn(entriesOf(d, from)[0]?.senses[0]) || '（不單獨使用）');
  return [{ text: spelled, kind: 'root', gloss, word: base, ...(base.toLowerCase() !== spelled ? { base } : {}) }];
}

function cutUp(d: DeDict, lemma: string, depth: number): Cut[] | null {
  const e = builtEntry(d, lemma);
  if (!e) return null;
  const n = e.pieces.length;
  return e.pieces.flatMap((token, k): Cut[] => {
    const text = token.replace(/^-|-$/g, '');
    if (/^-.+-$/.test(token)) return [{ text, kind: 'link', gloss: '連接音' }];
    if (token.startsWith('-')) {
      const verb = e.pos === '動詞' && k === n - 1 && VERB_ENDING.has(text);
      return [{ text, kind: 'suf', gloss: verb ? '動詞字尾' : SUFFIX_BY_FORM.get(text)?.gloss ?? MORE_SUFFIXES.get(text) ?? '' }];
    }
    const [spelled, word = spelled] = token.replace(/-$/, '').split('=');
    const low = spelled.toLowerCase();
    // weg + schauen, un- + klar; but Weg + Rand.
    const prefix = PREFIX_BY_FORM.get(low)?.gloss ?? MORE_PREFIXES.get(low);
    // One horn, one voice; but einlegen, herein and Einstich go in.
    if (token === 'ein' && e.pos !== '動詞' && k < n - 1 && !/^[a-zäöü]/.test(ROOTS.get(e.pieces[k + 1].split('=')[0].toLowerCase())?.base ?? '')) return expand(d, 'ein', 'ein', depth);
    if (k < n - 1 && prefix && word === word.toLowerCase() && (token.endsWith('-') || !e.pieces[k + 1].startsWith('-'))) return [{ text: low, kind: 'pre', gloss: prefix }];
    // geschmack + voll, written without a hyphen.
    const suffix = k === n - 1 && k > 0 && e.pos === '形容詞' && low.length > 2 && word === low ? SUFFIX_BY_FORM.get(low) : undefined;
    if (suffix) return [{ text: low, kind: 'suf', gloss: suffix.gloss }];
    return expand(d, word, low, depth);
  });
}

/** A word inside a longer one, in its smallest pieces: Erklärung in Regierungserklärung. */
export const partsWithin = (d: DeDict, lemma: string, spelled = lemma.toLowerCase()): Part[] =>
  expand(d, lemma, spelled, 0).map(({ word: _, ...p }) => p);

/** What one word means, short, in Chinese where the site has it. */
export function shortGloss(d: DeDict, lemma: string): string {
  const root = ROOTS.get(lemma.toLowerCase());
  return glossOf(lemma) ?? (root?.base.toLowerCase() === lemma.toLowerCase() ? root.gloss : undefined) ?? shortEn(entriesOf(d, lemma)[0]?.senses[0]);
}

/**
 * A piece in English, with its English cognate where the list has one. Nothing
 * for a piece whose meaning is English already or is not the listed one. `d` helps with words only the dictionary has.
 */
export function pieceEnglish(p: Part, d: DeDict | null): { en: string; cognate?: string } | undefined {
  if (p.en) return { en: p.en, cognate: p.en };
  if (p.loan) return loanRoot(p.loan);
  if (p.kind === 'link' || !/\p{Script=Han}/u.test(p.gloss)) return undefined;
  if (p.kind !== 'root') {
    const affix = (p.kind === 'pre' ? PREFIX_BY_FORM : SUFFIX_BY_FORM).get(p.text);
    const loan = p.kind === 'suf' ? LOAN_SUFFIX_ENGLISH.get(p.text) : loanPrefixEnglish(p.text);
    return affix?.gloss.includes(p.gloss) ? affix : loan ? { en: loan, cognate: loan } : undefined;
  }
  const word = p.base ?? p.text;
  const root = ROOTS.get(word.toLowerCase());
  if (root?.gloss.includes(p.gloss)) return root;
  const spellings = [word, word[0].toUpperCase() + word.slice(1)];
  const site = spellings.map(onSite).find((e) => e?.w.en && e.w.gloss.includes(p.gloss));
  const en = site?.w.en ?? (d ? shortEn(spellings.flatMap((s) => entriesOf(d, s))[0]?.senses[0]) : '');
  return en ? { en: en.split(/[;（]/)[0].replace(/^to /, '') } : undefined;
}

/** The word cut into its smallest pieces, null when its etymology names none. */
export function dictParts(d: DeDict, lemma: string): Part[] | null {
  const parts = cutUp(d, lemma, 0);
  if (!parts || parts.length < 2 || !parts.some((p) => p.kind === 'root')) return null;
  return parts.map(({ word: _, ...p }) => p);
}

/** German and English spellings of the same foreign word made equal: akzept, accept → akept; produz, produce → produk(e). */
const foreign = (w: string) =>
  w.toLowerCase().replace(/ä|ae/g, 'e').replace(/ö|oe/g, 'o').replace(/ü/g, 'u').replace(/ph/g, 'f').replace(/th/g, 't').replace(/ck|qu|[cqz]/g, 'k').replace(/y/g, 'i').replace(/(.)\1+/g, '$1');

/** Nouns only take these off: Regiment and Senator gain nothing from losing -ent and -or. */
const NOUN_ENDING = /(?:[ts]ion|ität|ismus|istin|ist|ik|ikerin|iker|enz|anz|(?:olog|graf|onom|phob|path|krat|metr|gog)ie)$/;

/** The English word a loanword is recognized by, out of its meanings: Akupunktur → acupuncture. */
function cognateOf(d: DeDict, lemma: string, stem: string): string | undefined {
  const s = foreign(stem);
  if (s.length < 4) return undefined;
  const words = entriesOf(d, lemma).slice(0, 2).flatMap((e) => e.senses.slice(0, 2)).join(' ').replace(/\([^)]*\)|\[[^\]]*\]/g, ' ').match(/[A-Za-z]{4,}/g) ?? [];
  return words.map((w) => w.toLowerCase()).find((w) => foreign(w).startsWith(s) && w !== lemma.toLowerCase());
}

/**
 * A loanword cut into stem and endings, by the listed stems or, for others, when
 * an English word in its meaning starts the same. Not for words the etymology
 * already cuts, nor for native ones that happen to end the same (Geist).
 */
export function foreignParts(d: DeDict, lemma: string): Part[] | null {
  const listed = loanParts(lemma);
  if (listed || NOT_LOAN.has(lemma) || loanStem(lemma)) return listed;
  const [e] = entriesOf(d, lemma);
  if (!e || !(e.pos === '名詞' ? NOUN_ENDING.test(lemma) : ['動詞', '形容詞', '副詞'].includes(e.pos))) return null;
  for (const { stem, ending } of loanStems(lemma)) {
    const suffixes = loanEnding(ending, lemma);
    const en = suffixes && cognateOf(d, lemma, stem);
    if (en) return [{ text: stem, kind: 'root', gloss: '', loan: stem, en }, ...suffixes];
  }
  return null;
}

/** Words with the same foreign stem, most frequent first: kontinuierlich → Kontinuität, Kontinuum. */
export function foreignFamily(d: DeDict, parts: Part[], self: string): { root: Part; words: string[] } | null {
  const root = parts.find((p) => p.loan);
  if (!root) return null;
  const id = rootId(root);
  const spellings = loanSpellings(id);
  const words = [...d.byLemma.keys()].filter((lemma) => {
    const low = lemma.toLowerCase();
    // Das Akzeptieren says no more than akzeptieren.
    if (lemma === self || !spellings.some((s) => low.includes(s)) || /^\p{Lu}.*ieren$/u.test(lemma)) return false;
    const [e] = entriesOf(d, lemma);
    if (!['名詞', '動詞', '形容詞', '副詞'].includes(e.pos)) return false;
    return (loanStem(lemma)?.root.id ?? (e.pieces.length ? undefined : foreignParts(d, lemma)?.find((p) => p.loan)?.loan)) === id;
  });
  return words.length ? { root, words: words.sort((a, b) => entriesOf(d, a)[0].rank - entriesOf(d, b)[0].rank) } : null;
}
