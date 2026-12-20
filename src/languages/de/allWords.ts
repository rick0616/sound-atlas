/**
 * Every word list the German pages use. Each data file adds one line here, so
 * allWords.test.ts can check all of them and the same word never gets two
 * genders, plurals or families in two files. Later: family grouping for cards.
 */
import type { DeWord } from './lexicon';
import { CONFUSABLES } from './topics/confusables';

export const WORD_SOURCES: { source: string; words: DeWord[] }[] = [
  { source: 'topics/confusables', words: CONFUSABLES.flatMap((s) => s.words) },
];

export const allWords = (): DeWord[] => WORD_SOURCES.flatMap((s) => s.words);
