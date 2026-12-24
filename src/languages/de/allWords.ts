/**
 * Every word list the German pages use. Each data file adds one line here, so
 * allWords.test.ts can check all of them and the same word never gets two
 * genders, plurals or families in two files. Later: family grouping for cards.
 */
import type { DeWord } from './lexicon';
import { PREFIX_MAP_WORDS } from './vocab/prefixMap';
import { ROOT_ROWS } from './topics/rootMatrix';
import { CONFUSABLES } from './topics/confusables';
import { ONLY_ONE, TWO_WAY } from './topics/twoWay';
import { SUFFIX_WORDS } from './vocab/suffixes';
import { ABLAUT_WORDS } from './topics/ablaut';
import { VERB_PREPS } from './topics/verbPrep';
import { DECL_NOUNS } from './tools/declNouns';
import { ENGLISH_WORDS } from './vocab/english';
import { NVV } from './topics/nvv';
import { FOCUS } from './focus';
import { SYNONYM_WORDS } from './topics/synonymWords';

export const WORD_SOURCES: { source: string; words: DeWord[] }[] = [
  { source: 'vocab/prefixMap', words: PREFIX_MAP_WORDS },
  { source: 'topics/rootMatrix', words: ROOT_ROWS.flatMap((r) => [r.verb, ...r.verbs]) },
  { source: 'topics/confusables', words: CONFUSABLES.flatMap((s) => s.words) },
  { source: 'topics/twoWay', words: [...TWO_WAY.flatMap((p) => [p.sep, p.insep]), ...ONLY_ONE.flatMap((o) => o.words)] },
  { source: 'vocab/suffixes', words: SUFFIX_WORDS },
  { source: 'topics/ablaut', words: ABLAUT_WORDS },
  { source: 'topics/verbPrep', words: VERB_PREPS.flatMap((v) => [v.word, ...(v.related ?? [])]) },
  { source: 'tools/declNouns', words: DECL_NOUNS.map((d) => d.word) },
  { source: 'vocab/english', words: ENGLISH_WORDS },
  { source: 'topics/nvv', words: NVV.flatMap((n) => [n.noun, n.verb, ...(n.simple ? [n.simple] : [])]) },
  { source: 'focus', words: FOCUS.map((f) => f.w) },
  { source: 'topics/synonyms', words: SYNONYM_WORDS.map((s) => s.w) },
];

export const allWords = (): DeWord[] => WORD_SOURCES.flatMap((s) => s.words);
