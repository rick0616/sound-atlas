/**
 * Every word list the German pages use. Each data file adds one line here, so
 * allWords.test.ts can check all of them and the same word never gets two
 * genders, plurals or families in two files. Later: family grouping for cards.
 */
import type { DeWord } from './lexicon';
import { PREFIX_MAP_WORDS } from './vocab/prefixMap';
import { ROOT_ROWS } from './topics/rootMatrix';
import { CONFUSABLES } from './topics/confusables';

export const WORD_SOURCES: { source: string; words: DeWord[] }[] = [
  { source: 'vocab/prefixMap', words: PREFIX_MAP_WORDS },
  { source: 'topics/rootMatrix', words: ROOT_ROWS.flatMap((r) => [r.verb, ...r.verbs]) },
  { source: 'topics/confusables', words: CONFUSABLES.flatMap((s) => s.words) },
];

export const allWords = (): DeWord[] => WORD_SOURCES.flatMap((s) => s.words);
