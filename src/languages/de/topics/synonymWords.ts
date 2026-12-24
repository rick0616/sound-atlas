/**
 * The near-synonym lines (synonymData.ts) read into sets, and the words only
 * they use as word entries. No search here: breakdown.ts takes its words and
 * examples from this file, and synonyms.ts finds the entries of the members.
 */
import { parseWord } from '../focus/format';
import { NEW_WORD_LINES, SYNONYM_LINES } from './synonymData';

export const SYNONYM_WORDS = NEW_WORD_LINES.trim().split('\n').map((line) => parseWord(line.split('｜')));

export interface SynonymLine {
  /** Headword (die Frist), or the word's key where that is not enough (V:über+legen). */
  name: string;
  use: string;
  ex: { de: string; zh: string };
}

/** die Verspätung for the set of sich verspäten. */
export interface NounLine {
  name: string;
  gloss: string;
}

export interface SynonymSet {
  id: string;
  title: string;
  en: string;
  tip: string;
  members: SynonymLine[];
  /** The nouns that go with the verbs or adjectives of the set. */
  nouns: NounLine[];
}

export const SYNONYM_SETS: SynonymSet[] = [];
for (const line of SYNONYM_LINES.trim().split('\n')) {
  if (line.startsWith('@')) {
    const [id, title, en] = line.slice(1).split('｜');
    SYNONYM_SETS.push({ id, title, en, tip: '', members: [], nouns: [] });
    continue;
  }
  const set = SYNONYM_SETS[SYNONYM_SETS.length - 1];
  if (line.startsWith('!')) set.tip = line.slice(1);
  else if (line.startsWith('=')) set.nouns = line.slice(1).split('｜').map((x) => { const [art, noun, ...gloss] = x.split(' '); return { name: `${art} ${noun}`, gloss: gloss.join(' ') }; });
  else {
    const [name, use, de, zh] = line.split('｜');
    set.members.push({ name, use, ex: { de, zh } });
  }
}

/** Example sentences by name, for words without one of their own. */
export const SYNONYM_EXAMPLES = new Map(SYNONYM_SETS.flatMap((s) => s.members.map((m) => [m.name, m.ex] as const)));
