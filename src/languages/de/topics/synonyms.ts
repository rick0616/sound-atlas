/**
 * Near-synonyms: verzögern, sich verspäten, verschieben. The sets written for
 * the site say what tells the words apart; for other words, those that share a
 * meaning are listed without a word on the difference.
 */
import { entries, type Entry } from '../breakdown';
import { translations } from '../byEnglish';
import { headword, type DePos } from '../lexicon';
import { SYNONYM_SETS, type SynonymLine, type SynonymSet } from './synonymWords';

export interface Synonym extends SynonymLine {
  e: Entry;
}

export interface SynonymGroup extends Omit<SynonymSet, 'members'> {
  members: Synonym[];
}

/** The entries a name in the data may mean; synonyms.test.ts makes sure it is one. */
export const named = (name: string): Entry[] => entries().filter((e) => e.key === name || headword(e.w) === name);

let groups: SynonymGroup[] | null = null;
export const synonymGroups = (): SynonymGroup[] =>
  (groups ??= SYNONYM_SETS.map((s) => ({ ...s, members: s.members.map((m) => ({ ...m, e: named(m.name)[0] })) })));

let byKey: Map<string, SynonymGroup[]> | null = null;
/** The sets a word is in. */
export function synonymsOf(e: Entry): SynonymGroup[] {
  if (!byKey) {
    byKey = new Map();
    for (const g of synonymGroups()) for (const m of g.members) byKey.set(m.e.key, [...(byKey.get(m.e.key) ?? []), g]);
  }
  return byKey.get(e.key) ?? [];
}

/** The translations a word is known by: at most two, of its first sense only (halten: hold; stop). */
const main = (en: string) => translations(en.replace(/（.*/, '').split(';')[0]).filter((t) => t.length > 2).slice(0, 2);

const COMMON = new Set('的了某人事物使把在到做出被對不為有以');
/** The Chinese characters that carry a meaning, remarks left out. */
const chars = (zh: string) => [...zh.replace(/（[^）]*）/g, '')].filter((c) => /\p{Script=Han}/u.test(c) && !COMMON.has(c));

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
  const zh = w.gloss ? new Set(chars(w.gloss)) : undefined;
  const known = new Set(self ? synonymsOf(self).flatMap((g) => g.members.map((m) => m.e)) : []);
  const fits = (e: Entry, t: string) => (zh ? chars(e.w.gloss).some((c) => zh.has(c)) : main(e.w.en ?? '')[0] === t);
  const out = main(w.en ?? '').slice(0, zh ? 2 : 1).flatMap((t) => (byMeaning!.get(`${w.pos} ${t}`) ?? []).filter((e) => fits(e, t)));
  return [...new Set(out)].filter((e) => e !== self && e.w.text !== self?.w.text && !known.has(e)).slice(0, 8);
}
