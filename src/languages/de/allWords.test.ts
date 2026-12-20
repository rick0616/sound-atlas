import { describe, expect, it } from 'vitest';
import { WORD_SOURCES } from './allWords';
import { expectWord } from './testKit';

describe('German word lists', () => {
  it('every word passes the test kit', () => {
    for (const { source, words } of WORD_SOURCES) for (const w of words) expectWord(w, source);
  });

  // The same word: same part of speech, morph, reflexive or not, homonym number (der Band 1, das Band 2).
  it('a word has the same gender, plural, family and auxiliary in every list', () => {
    const seen = new Map<string, { source: string; facts: string }>();
    for (const { source, words } of WORD_SOURCES) {
      for (const w of words) {
        const key = `${w.pos} ${w.refl ? 'sich ' : ''}${w.morph}${w.hom ? ` ${w.hom}` : ''}`;
        const facts = JSON.stringify([w.gender ?? null, w.plural ?? null, w.root, w.aux ?? null]);
        const before = seen.get(key);
        if (before) expect(facts, `${key}: ${before.source} says ${before.facts}, ${source} says ${facts}`).toBe(before.facts);
        else seen.set(key, { source, facts });
      }
    }
  });

  it('source names are unique', () => {
    const names = WORD_SOURCES.map((s) => s.source);
    expect(new Set(names).size).toBe(names.length);
  });
});
