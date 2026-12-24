/**
 * Near-synonyms: verzögern, sich verspäten, verschieben. The sets written for
 * the site say what tells the words apart; for other words, those that share a
 * meaning are listed without a word on the difference.
 */
import { entries, type Entry } from '../breakdown';
import { translations } from '../byEnglish';
import { headword, type DePos } from '../lexicon';
import { SYNONYM_SETS, type NounLine, type SynonymLine, type SynonymSet } from './synonymWords';

export interface Synonym extends SynonymLine {
  e: Entry;
}

/** `e` for a noun the site has; the others are in the dictionary. */
export interface SynonymNoun extends NounLine {
  text: string;
  e?: Entry;
}

export interface SynonymGroup extends Omit<SynonymSet, 'members' | 'nouns'> {
  members: Synonym[];
  nouns: SynonymNoun[];
}

/** The entries a name in the data may mean; synonyms.test.ts makes sure it is one. */
export const named = (name: string): Entry[] => entries().filter((e) => e.key === name || headword(e.w) === name);

let groups: SynonymGroup[] | null = null;
export const synonymGroups = (): SynonymGroup[] =>
  (groups ??= SYNONYM_SETS.map((s) => ({
    ...s,
    members: s.members.map((m) => ({ ...m, e: named(m.name)[0] })),
    nouns: s.nouns.map((n) => ({ ...n, text: n.name.split(' ')[1], e: named(n.name)[0] })),
  })));

let byKey: Map<string, SynonymGroup[]> | null = null;
/** The sets a word is in. */
export function synonymsOf(e: Entry): SynonymGroup[] {
  if (!byKey) {
    byKey = new Map();
    for (const g of synonymGroups()) for (const m of g.members) byKey.set(m.e.key, [...(byKey.get(m.e.key) ?? []), g]);
  }
  return byKey.get(e.key) ?? [];
}

/** The sets a noun goes with, die Verzögerung with verzögern; none for one in a set of its own. */
export function nounSets(text: string): SynonymGroup[] {
  const sets = synonymGroups().filter((g) => g.nouns.some((n) => n.text === text));
  return sets.some((g) => { const { e } = g.nouns.find((n) => n.text === text)!; return e && synonymsOf(e).length; }) ? [] : sets;
}

/** The translations a word is known by: at most two, of its first sense only (halten: hold; stop). */
const main = (en: string) => translations(en.replace(/（.*/, '').split(';')[0]).filter((t) => t.length > 2).slice(0, 2);

const COMMON = new Set('的了某人事物使把在到做出被對不為有以性');
/** The Chinese characters that carry a meaning, remarks left out. */
const chars = (zh: string) => [...zh.replace(/（[^）]*）/g, '')].filter((c) => /\p{Script=Han}/u.test(c) && !COMMON.has(c));

/** Do two Chinese meanings have a word in common: 條件 and 前提、必要條件? */
export const sharesMeaning = (a: string, b: string) => { const of = new Set(chars(a)); return chars(b).some((c) => of.has(c)); };

let byMeaning: Map<string, Entry[]> | null = null;
/**
 * Site words of the same part of speech with a main English translation in
 * common, those that share the first one first. English alone mixes up words
 * (hinrichten and ausführen both execute), so the Chinese has to share a
 * character, too; without Chinese, only the first translation counts.
 */
export function sameMeaning(w: { pos: DePos; en?: string; gloss?: string }, self?: Entry): Entry[] {
  if (!byMeaning) {
    byMeaning = new Map();
    for (const e of entries()) for (const t of main(e.w.en ?? '')) byMeaning.set(`${e.w.pos} ${t}`, [...(byMeaning.get(`${e.w.pos} ${t}`) ?? []), e]);
  }
  const { gloss: zh } = w;
  const known = new Set(self ? [...synonymsOf(self).flatMap((g) => g.members.map((m) => m.e)), ...nounSets(self.w.text).flatMap((g) => g.nouns.map((n) => n.e))] : []);
  const fits = (e: Entry, t: string) => (zh ? sharesMeaning(zh, e.w.gloss) : main(e.w.en ?? '')[0] === t);
  const out = main(w.en ?? '').slice(0, zh ? 2 : 1).flatMap((t) => (byMeaning!.get(`${w.pos} ${t}`) ?? []).filter((e) => fits(e, t)));
  return [...new Set(out)].filter((e) => e !== self && e.w.text !== self?.w.text && !known.has(e)).slice(0, 8);
}
