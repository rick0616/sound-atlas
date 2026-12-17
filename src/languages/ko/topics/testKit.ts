/** Checks shared by the topic data tests. */
import { expect } from 'vitest';
import { decompose } from '../hangul';
import { analyzeKorean } from '../pronounce';

/** Hangul syllables only (no jamo, Latin or punctuation); spaces allowed unless `spaces` is false. */
export const isCleanKorean = (s: string, spaces = true) =>
  s.trim().length > 0 && [...s].every((ch) => (spaces && ch === ' ') || !!decompose(ch));

/** A word or phrase the page makes clickable: clean Hangul that the pronunciation engine reads. */
export function expectHeadword(s: string, what: string, spaces = true) {
  expect(isCleanKorean(s, spaces), `non-clean ${what}: ${s}`).toBe(true);
  expect(analyzeKorean(s).output.length, s).toBeGreaterThan(0);
}
