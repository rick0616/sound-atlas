/**
 * Every word list the German pages use. Each data file adds one line here, so
 * allWords.test.ts can check all of them and the same word never gets two
 * genders, plurals or families in two files. Later: family grouping for cards.
 */
import type { DeWord } from './lexicon';
import { SUFFIX_WORDS } from './vocab/suffixes';

export const WORD_SOURCES: { source: string; words: DeWord[] }[] = [
  { source: 'vocab/suffixes', words: SUFFIX_WORDS },
];

export const allWords = (): DeWord[] => WORD_SOURCES.flatMap((s) => s.words);
