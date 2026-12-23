/**
 * Noun gender from the dictionary: how reliable each suffix rule of 2b is (the share of
 * dictionary nouns with that suffix that have the predicted gender), compounds (the last
 * noun decides: Haus + Tür → die Haustür), and a guess for a noun the dictionary lacks.
 * The 2b star ratings are tested against `suffixStats`, and the gender tool shows it.
 */
import type { DeDict, DeEntry, DeGender } from './dict';
import { entriesOf } from './dict';
import type { Gender } from './lexicon';
import { NOUN_SUFFIXES, type SuffixGroup } from './vocab/suffixes';

const VOWEL = /[aeiouäöüy]/;
const DIPHTHONG_END = /(au|eu|äu|ei|ai|ie|ee|aa|oo|uu)$/;

/**
 * What a suffix rule is about, beyond the spelling: -er only for nouns of a verb
 * (Lehrer from lehren, not die Mutter), -ant／-ent／-ist only for people (der Student,
 * not das Talent). People: a feminine form in -in, or a sense that says person.
 */
export const SUFFIX_SCOPE: Record<string, 'verb' | 'person'> = { er: 'verb', ant: 'person', ent: 'person', ist: 'person' };
/** Endings that look like a listed suffix but are another one: -tum (der Reichtum) is not Latin -um. */
const NOT_THIS: Record<string, string[]> = { um: ['tum'] };

export const ruleGroups = (): (SuffixGroup & { suffix: string; gender: Gender })[] =>
  NOUN_SUFFIXES.filter((g): g is SuffixGroup & { suffix: string; gender: Gender } => !!g.suffix && !!g.gender);

/** The genders a lemma's noun entries give (Leiter: der and die); 'pl' left out. */
export function nounGenders(d: DeDict, lemma: string): Gender[] {
  const out: Gender[] = [];
  for (const e of entriesOf(d, lemma)) {
    if (e.pos !== '名詞') continue;
    for (const g of e.genders) if (g !== 'pl' && !out.includes(g)) out.push(g);
  }
  return out;
}

const nounEntries = (d: DeDict, lemma: string): DeEntry[] => entriesOf(d, lemma).filter((e) => e.pos === '名詞');
const isEnglishLoan = (e: DeEntry) => /[Bb]orrow(ed|ing) from English/.test(e.etymology);

const FUGE = ['', 's', 'es', 'n', 'en', 'er', 'e'];

/** Is this the first part of a compound: Geburts → Geburt, Sonn → Sonne, Haus. */
export function isWordStem(d: DeDict, head: string): boolean {
  const lower = head.toLowerCase();
  const cands = [...FUGE.map((f) => (f && lower.endsWith(f) ? lower.slice(0, -f.length) : lower)), `${lower}e`, `${lower}en`, `${lower}n`];
  return cands.some((c) => c.length >= 3 && d.byLower.has(c));
}

/**
 * The last noun of a compound and what joins it: Haustür → Haus + Tür, Arbeitszeit →
 * Arbeit + s + Zeit. `minHead` keeps a suffix from being read as a noun (Freund+schaft is
 * not Freund + der Schaft). Null when the word is not a compound of known words.
 */
export function splitCompound(d: DeDict, word: string, minHead = 3): { first: string; fuge: string; head: string } | null {
  for (let k = 3; k <= word.length - minHead; k++) {
    const head = word.charAt(k).toUpperCase() + word.slice(k + 1);
    if (!nounEntries(d, head).length || !isWordStem(d, word.slice(0, k))) continue;
    const left = word.slice(0, k);
    const lower = left.toLowerCase();
    // Name the first word and the joint: Arbeits → Arbeit + s; Sonnen → Sonne + n.
    for (const f of FUGE) {
      if (f && !lower.endsWith(f)) continue;
      const bare = f ? left.slice(0, -f.length) : left;
      const lemma = (d.byLower.get(bare.toLowerCase()) ?? [])[0];
      if (lemma && bare.length >= 3) return { first: lemma, fuge: f, head };
    }
    const withE = (d.byLower.get(`${lower}e`) ?? d.byLower.get(`${lower}en`) ?? [])[0];
    return { first: withE ?? left, fuge: '', head };
  }
  return null;
}

/** Does `lemma` really carry the suffix, not just end in its letters? */
export function hasSuffix(d: DeDict, lemma: string, suffix: string): boolean {
  const lw = lemma.toLowerCase();
  if (!lw.endsWith(suffix)) return false;
  const longer = [...ruleGroups().map((g) => g.suffix).filter((s) => s !== suffix && s.endsWith(suffix)), ...(NOT_THIS[suffix] ?? [])];
  if (longer.some((s) => lw.endsWith(s))) return false;
  const before = lw.slice(0, -suffix.length);
  if (!VOWEL.test(before)) return false; // Tanz, Schwur: one syllable, no suffix
  if (VOWEL.test(suffix[0]) && DIPHTHONG_END.test(before.slice(-1) + suffix[0])) return false; // Baum, Raum
  if (suffix === 'chen' && /[^aeiouäöü][aeiouäöü]$/.test(before)) return false; // Kuchen, Knochen
  const es = nounEntries(d, lemma);
  if (es.some((e) => e.adjectival)) return false; // die Kleine: an adjective
  if (entriesOf(d, lemma.toLowerCase()).some((e) => e.pos === '數詞')) return false; // die Zwanzig
  if (es.some(isEnglishLoan)) return false; // English loans follow their own tendencies
  const scope = SUFFIX_SCOPE[suffix];
  if (scope === 'verb' && !entriesOf(d, `${before}en`).concat(entriesOf(d, `${before}n`)).some((e) => e.pos === '動詞')) return false;
  if (scope === 'person' && !nounEntries(d, `${lemma}in`).length && !es.some((e) => e.senses.some((s) => /\b(person|one who|someone|somebody)\b/.test(s)))) return false;
  return !splitCompound(d, lemma, Math.max(3, suffix.length + 2));
}

export interface SuffixStats {
  suffix: string;
  gender: Gender;
  /** Dictionary nouns that carry the suffix and have a gender. */
  total: number;
  /** Of those, how many have `gender` (among their genders). */
  matching: number;
  ratio: number;
  /** Nouns with the suffix but another gender, most frequent first. */
  exceptions: { lemma: string; genders: Gender[] }[];
}

const cache = new WeakMap<DeDict, Map<string, SuffixStats>>();

export function suffixStats(d: DeDict, suffix: string, gender: Gender): SuffixStats {
  const memo = cache.get(d) ?? cache.set(d, new Map()).get(d)!;
  const key = `${suffix}:${gender}`;
  const hit = memo.get(key);
  if (hit) return hit;
  let total = 0;
  let matching = 0;
  const exceptions: SuffixStats['exceptions'] = [];
  for (const [lemma, es] of d.byLemma) {
    if (!es.some((e) => e.pos === '名詞') || !hasSuffix(d, lemma, suffix)) continue;
    const gs = nounGenders(d, lemma);
    if (!gs.length) continue;
    total++;
    if (gs.includes(gender)) matching++;
    else exceptions.push({ lemma, genders: gs });
  }
  // A rare noun spelled like a common form (der Tage, like die Tage of der Tag) shares that
  // form's frequency: list such homographs last.
  const homograph = (l: string) => (d.forms.get(l) ?? []).some((x) => x !== l);
  const rankOf = (l: string) => (entriesOf(d, l)[0]?.rank ?? Infinity) + (homograph(l) ? 1e6 : 0);
  exceptions.sort((a, b) => rankOf(a.lemma) - rankOf(b.lemma));
  const out = { suffix, gender, total, matching, ratio: total ? matching / total : 0, exceptions };
  memo.set(key, out);
  return out;
}

/** Stars a share earns: ★★★ ≥ 95 %, ★★ ≥ 80 %, otherwise ★ (docs/german-plan.md〈2b〉). */
export const starsFor = (ratio: number): 1 | 2 | 3 => (ratio >= 0.95 ? 3 : ratio >= 0.8 ? 2 : 1);

export interface GenderGuess {
  /** What the dictionary says, when it has the word. */
  known?: { genders: DeGender[]; entry: DeEntry };
  /** The last noun decides: Haustür → Tür. */
  compound?: { first: string; fuge: string; head: string; genders: Gender[] };
  /**
   * The longest 2b suffix the word ends in, with its numbers in the dictionary. `applies`
   * is false when the letters match but the rule does not: die Mutter is no -er of a verb,
   * der Tanz has no suffix -anz.
   */
  suffix?: { group: SuffixGroup & { suffix: string; gender: Gender }; stats: SuffixStats; applies: boolean; why?: string };
}

/** Everything the gender tool can say about a noun. */
export function guessGender(d: DeDict, word: string): GenderGuess {
  const w = word.trim();
  const noun = w.charAt(0).toUpperCase() + w.slice(1);
  const out: GenderGuess = {};
  const entry = nounEntries(d, noun)[0];
  if (entry) out.known = { genders: entry.genders, entry };
  const groups = ruleGroups().filter((g) => noun.toLowerCase().endsWith(g.suffix)).sort((a, b) => b.suffix.length - a.suffix.length);
  const group = groups[0];
  const split = splitCompound(d, noun, group ? Math.max(3, group.suffix.length + 2) : 3);
  if (split) out.compound = { ...split, genders: nounGenders(d, split.head) };
  if (group) {
    // A compound's suffix is its last word's; a word the dictionary lacks gets the benefit of the doubt.
    const target = split?.head ?? noun;
    const scope = SUFFIX_SCOPE[group.suffix];
    const applies = !(entry || split) || hasSuffix(d, target, group.suffix);
    const why = applies ? undefined
      : scope === 'verb' ? `這條規則只管從動詞來的 -er（lehren → der Lehrer）；${target} 不是。`
      : scope === 'person' ? `這條規則只管指人的 -${group.suffix}；${target} 不是指人。`
      : `${target} 只是剛好以 ${group.suffix} 結尾，不是後綴 -${group.suffix}。`;
    out.suffix = { group, stats: suffixStats(d, group.suffix, group.gender), applies, why };
  }
  return out;
}
