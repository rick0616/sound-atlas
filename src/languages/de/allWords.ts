/**
 * Every word list the German pages use. Each data file adds one line here, so
 * allWords.test.ts can check all of them and the same word never gets two
 * genders, plurals or families in two files. Later: family grouping for cards.
 */
import type { DeWord } from './lexicon';
import { ONLY_ONE, TWO_WAY } from './topics/twoWay';

export const WORD_SOURCES: { source: string; words: DeWord[] }[] = [
  { source: 'topics/twoWay', words: [...TWO_WAY.flatMap((p) => [p.sep, p.insep]), ...ONLY_ONE.flatMap((o) => o.words)] },
];

export const allWords = (): DeWord[] => WORD_SOURCES.flatMap((s) => s.words);
