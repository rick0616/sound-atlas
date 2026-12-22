/**
 * Pure German declension engine (no React): nouns, determiners, adjective
 * endings via the "signal" rule, full noun phrases, and nominalized adjectives.
 * Plan: docs/german-plan.md〈3a〉. Spec: docs/antigravity/AG-DE-7-declension.md.
 */
import { pluralOf, type DeWord, type Gender } from './lexicon';

export type Case = 'nom' | 'akk' | 'dat' | 'gen';
export type Num = 'sg' | 'pl';
/** def der、dies dieser、indef ein、kein kein、poss mein/dein/…、none 沒有冠詞 */
export type Det = 'def' | 'dies' | 'indef' | 'kein' | 'poss' | 'none';
export type Ending = 'e' | 'en' | 'er' | 'es' | 'em';

export const CASES: Case[] = ['nom', 'akk', 'dat', 'gen'];
export const CASE_LABEL: Record<Case, string> = {
  nom: '主格 Nominativ',
  akk: '受格 Akkusativ',
  dat: '與格 Dativ',
  gen: '屬格 Genitiv',
};

export interface NounInfo {
  text: string;
  gender: Gender;
  /** Complete plural form; null when the noun has no plural. */
  plural: string | null;
  /** Weak masculine declension (der Kollege → den Kollegen). */
  nDekl?: boolean;
  /** Non-nominative singular form for n-Deklination when not the default -n / -en. */
  oblique?: string;
  /** Genitive singular override (der Name → Namens, der Film → Films). */
  genSg?: string;
  /** Other irregular singular forms (das Herz → { dat: 'Herzen', gen: 'Herzens' }). */
  sg?: Partial<Record<Case, string>>;
}

export interface NP {
  det: string;
  adj: string;
  noun: string;
  /** Which word carries the gender/case signal: determiner, adjective, noun (guten Weines), or none (ein Mann). */
  signal: 'det' | 'adj' | 'noun' | 'none';
}

type Slot = Gender | 'pl';

const DEF_FORMS: Record<Case, Record<Slot, string>> = {
  nom: { m: 'der', f: 'die', n: 'das', pl: 'die' },
  akk: { m: 'den', f: 'die', n: 'das', pl: 'die' },
  dat: { m: 'dem', f: 'der', n: 'dem', pl: 'den' },
  gen: { m: 'des', f: 'der', n: 'des', pl: 'der' },
};

const STRONG_ENDINGS: Record<Case, Record<Slot, Ending>> = {
  nom: { m: 'er', f: 'e', n: 'es', pl: 'e' },
  akk: { m: 'en', f: 'e', n: 'es', pl: 'e' },
  dat: { m: 'em', f: 'er', n: 'em', pl: 'en' },
  // Genitive singular m/n drops to -en because the noun itself carries -(e)s.
  gen: { m: 'en', f: 'er', n: 'en', pl: 'er' },
};

const DIES_ENDINGS: Record<Case, Record<Slot, Ending>> = {
  nom: { m: 'er', f: 'e', n: 'es', pl: 'e' },
  akk: { m: 'en', f: 'e', n: 'es', pl: 'e' },
  dat: { m: 'em', f: 'er', n: 'em', pl: 'en' },
  gen: { m: 'es', f: 'er', n: 'es', pl: 'er' },
};

const EIN_ENDINGS: Record<Case, Record<Slot, '' | Ending>> = {
  nom: { m: '', f: 'e', n: '', pl: 'e' },
  akk: { m: 'en', f: 'e', n: '', pl: 'e' },
  dat: { m: 'em', f: 'er', n: 'em', pl: 'en' },
  gen: { m: 'es', f: 'er', n: 'es', pl: 'er' },
};

/** Build a NounInfo from a DeWord (computes the full plural via lexicon.ts pluralOf). */
export function nounInfo(w: DeWord, extra?: Omit<NounInfo, 'text' | 'gender' | 'plural'>): NounInfo {
  if (!w.gender) throw new Error(`NounInfo requires a noun with gender: ${w.text}`);
  const pl = pluralOf(w);
  return { text: w.text, gender: w.gender, plural: pl ?? null, ...extra };
}

/** Decline a noun alone; returns null for plural forms of singular-only nouns. */
export function declineNoun(n: NounInfo, c: Case, num: Num): string | null {
  if (num === 'pl') {
    if (n.plural === null) return null;
    if (c === 'dat') return /[ns]$/i.test(n.plural) ? n.plural : `${n.plural}n`;
    return n.plural;
  }

  if (n.sg?.[c] !== undefined) return n.sg[c]!;
  if (c === 'nom') return n.text;
  if (c === 'gen' && n.genSg !== undefined) return n.genSg;
  if (n.nDekl) return n.oblique ?? (n.text.endsWith('e') ? `${n.text}n` : `${n.text}en`);
  if (c === 'akk' || c === 'dat') return n.text;

  // Genitive singular for non-n-Deklination nouns:
  if (n.gender === 'f') return n.text;
  if (/nis$/i.test(n.text)) return `${n.text}ses`;
  const syllables = (n.text.match(/[aeiouäöüy]+/gi) ?? []).length;
  const endsSibilant = /(?:s|ß|x|z|sch)$/i.test(n.text);
  const endsVowel = /[aeiouäöüy]$/i.test(n.text);
  return endsSibilant || (syllables === 1 && !endsVowel) ? `${n.text}es` : `${n.text}s`;
}

/** '' means no determiner (`none`, and `indef` in the plural). */
export function determiner(det: Det, gender: Gender, c: Case, num: Num, poss = 'mein'): string {
  if (det === 'none') return '';
  if (det === 'indef' && num === 'pl') return '';
  const slot: Slot = num === 'pl' ? 'pl' : gender;

  if (det === 'def') return DEF_FORMS[c][slot];
  if (det === 'dies') return `dies${DIES_ENDINGS[c][slot]}`;

  const ending = EIN_ENDINGS[c][slot];
  if (det === 'indef') return `ein${ending}`;
  if (det === 'kein') return `kein${ending}`;

  let base = poss || 'mein';
  if (ending !== '' && /^euer$/i.test(base)) {
    base = `${base.slice(0, 1)}ur`;
  }
  return base + ending;
}

/** Adjective ending determined by the determiner type, gender, case, and number. */
export function adjEnding(det: Det, gender: Gender, c: Case, num: Num): Ending {
  const slot: Slot = num === 'pl' ? 'pl' : gender;

  if (det === 'none' || (det === 'indef' && num === 'pl')) {
    return STRONG_ENDINGS[c][slot];
  }

  if (det === 'def' || det === 'dies') {
    const isE = num === 'sg' && (c === 'nom' || (c === 'akk' && (gender === 'f' || gender === 'n')));
    return isE ? 'e' : 'en';
  }

  // Mixed declension (ein / kein / poss): take strong ending where the determiner has no ending.
  if (num === 'sg' && gender === 'm' && c === 'nom') return 'er';
  if (num === 'sg' && gender === 'n' && (c === 'nom' || c === 'akk')) return 'es';
  const isE = num === 'sg' && (c === 'nom' || (c === 'akk' && (gender === 'f' || gender === 'n')));
  return isE ? 'e' : 'en';
}

/** Stem before adding an adjective ending: hoch → hoh, dunkel → dunkl, teuer → teur, leise → leis. */
export function adjStem(adj: string): string {
  const a = adj.trim();
  if (!a) return '';
  if (/hoch$/i.test(a)) return `${a.slice(0, -2)}${a.slice(-1)}`;
  if (a.length > 3 && /[^aeiouäöüy]el$/i.test(a)) return `${a.slice(0, -2)}${a.slice(-1)}`;
  if (/(?:teuer|sauer|geheuer)$/i.test(a)) return `${a.slice(0, -2)}${a.slice(-1)}`;
  if (a.length > 2 && /[^ei]e$/i.test(a)) return a.slice(0, -1);
  return a;
}

/** Decline a full noun phrase and report which word carries the gender/case signal. */
export function declineNP(n: NounInfo, det: Det, adj: string | null, c: Case, num: Num, poss?: string): NP | null {
  const noun = declineNoun(n, c, num);
  if (noun === null) return null;

  const detWord = determiner(det, n.gender, c, num, poss);
  const adjClean = adj?.trim() ?? '';
  const adjWord = adjClean ? `${adjStem(adjClean)}${adjEnding(det, n.gender, c, num)}` : '';

  const detHasNoSignal =
    det === 'none' ||
    (det === 'indef' && num === 'pl') ||
    ((det === 'indef' || det === 'kein' || det === 'poss') &&
      num === 'sg' &&
      ((n.gender === 'm' && c === 'nom') || (n.gender === 'n' && (c === 'nom' || c === 'akk'))));
  const isMnGenSg = num === 'sg' && c === 'gen' && (n.gender === 'm' || n.gender === 'n');

  const signal: NP['signal'] = !detHasNoSignal
    ? 'det'
    : adjWord && !isMnGenSg
      ? 'adj'
      : isMnGenSg
        ? 'noun'
        : 'none';

  return { det: detWord, adj: adjWord, noun, signal };
}

/** Nominalized adjective, capitalized: ('bekannt', 'indef', 'm', 'nom', 'sg') → 'Bekannter'. */
export function nominalized(adj: string, det: Det, gender: Gender, c: Case, num: Num): string {
  const stem = adjStem(adj);
  if (!stem) return '';
  const form = `${stem}${adjEnding(det, gender, c, num)}`;
  return `${form[0].toUpperCase()}${form.slice(1)}`;
}
