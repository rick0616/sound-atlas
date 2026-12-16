import { describe, expect, it } from 'vitest';
import { GRAMMAR } from '../grammar';
import { decompose } from '../hangul';
import { analyzeKorean, pronounce } from '../pronounce';
import { CATEGORY_LABEL, FILLERS, GEU_FAMILY, REGISTER_LABEL, STACKED_EXAMPLES } from './fillers';

const isCleanKorean = (s: string) =>
  s.trim().length > 0 && [...s].every((ch) => ch === ' ' || !!decompose(ch));

describe('Korean fillers & connectors data', () => {
  it('has unique ids and valid categories/registers', () => {
    const ids = new Set<string>();
    for (const item of FILLERS) {
      expect(ids.has(item.id), `duplicate id: ${item.id}`).toBe(false);
      ids.add(item.id);
      expect(item.category in CATEGORY_LABEL, `invalid category for ${item.id}`).toBe(true);
      expect(item.register in REGISTER_LABEL, `invalid register for ${item.id}`).toBe(true);
      expect(item.meaning.trim().length).toBeGreaterThan(0);
      expect(item.examples.length).toBeGreaterThan(0);
      for (const ex of item.examples) {
        expect(ex.text.trim().length).toBeGreaterThan(0);
        expect(ex.gloss.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('keeps headwords, spoken variants, and 그- family forms as clean Hangul without punctuation', () => {
    for (const item of FILLERS) {
      expect(isCleanKorean(item.text), `non-clean text: ${item.text}`).toBe(true);
      expect(analyzeKorean(item.text).output.length).toBeGreaterThan(0);
      for (const sp of item.spoken ?? []) {
        expect(isCleanKorean(sp), `non-clean spoken variant: ${sp}`).toBe(true);
        expect(analyzeKorean(sp).output.length).toBeGreaterThan(0);
      }
    }
    for (const row of GEU_FAMILY) {
      expect(isCleanKorean(row.written), `non-clean written: ${row.written}`).toBe(true);
      if (row.spoken) expect(isCleanKorean(row.spoken), `non-clean spoken: ${row.spoken}`).toBe(true);
    }
  });

  it('covers every category with at least 5 items', () => {
    for (const cat of Object.keys(CATEGORY_LABEL)) {
      const count = FILLERS.filter((item) => item.category === cat).length;
      expect(count, `category ${cat} has too few items`).toBeGreaterThanOrEqual(5);
    }
  });

  it('links GEU_FAMILY grammarId references to existing grammar points', () => {
    const grammarIds = new Set(GRAMMAR.map((g) => g.id));
    for (const row of GEU_FAMILY) {
      if (row.grammarId) {
        expect(grammarIds.has(row.grammarId), `missing grammarId: ${row.grammarId}`).toBe(true);
      }
    }
    expect(STACKED_EXAMPLES.length).toBeGreaterThanOrEqual(5);
  });

  it('produces expected pronunciations for key filler items', () => {
    const expected: [string, string][] = [
      ['솔직히', '솔찌키'],
      ['일단', '일딴'],
      ['있잖아요', '읻짜나요'],
      ['어쨌든', '어짿뜬'],
      ['그렇지만', '그러치만'],
      ['그렇지', '그러치'],
      ['원래', '월래'],
      ['약간', '약깐'],
      ['혹시', '혹씨'],
      ['막상', '막쌍'],
      ['결국', '결국'],
    ];
    for (const [word, pron] of expected) {
      expect(pronounce(word), `${word} → ${pron}`).toBe(pron);
    }
  });
});
