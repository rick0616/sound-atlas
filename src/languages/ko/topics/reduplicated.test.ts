import { describe, expect, it } from 'vitest';
import { decompose } from '../hangul';
import { analyzeKorean, pronounce } from '../pronounce';
import {
  CATEGORY_LABEL,
  COLOR_REDUPS,
  PATTERN_LABEL,
  REDUPLICATED,
  SOUND_SYMBOL_GROUPS,
} from './reduplicated';

const isPureHangul = (s: string) => s.length > 0 && [...s].every((ch) => !!decompose(ch));

describe('Korean reduplicated adjectives & ideophones data', () => {
  it('has unique ids, valid categories/patterns, and complete examples', () => {
    const itemIds = new Set<string>();
    for (const item of REDUPLICATED) {
      expect(itemIds.has(item.id), `duplicate item id: ${item.id}`).toBe(false);
      itemIds.add(item.id);
      expect(item.category in CATEGORY_LABEL, `invalid category: ${item.category}`).toBe(true);
      expect(item.pattern in PATTERN_LABEL, `invalid pattern: ${item.pattern}`).toBe(true);
      expect(item.meaning.trim().length).toBeGreaterThan(0);
      expect(item.example.text.trim().length).toBeGreaterThan(0);
      expect(item.example.gloss.trim().length).toBeGreaterThan(0);
    }

    const groupIds = new Set<string>();
    for (const g of SOUND_SYMBOL_GROUPS) {
      expect(groupIds.has(g.id), `duplicate group id: ${g.id}`).toBe(false);
      groupIds.add(g.id);
      expect(g.forms.length).toBeGreaterThanOrEqual(2);
      for (const f of g.forms) {
        expect(f.nuance.trim().length).toBeGreaterThan(0);
        expect(f.example.trim().length).toBeGreaterThan(0);
        expect(f.gloss.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('keeps all clickable headwords as pure Hangul without spaces or punctuation', () => {
    for (const item of REDUPLICATED) {
      expect(isPureHangul(item.text), `non-pure text: ${item.text}`).toBe(true);
      expect(analyzeKorean(item.text).output.length).toBeGreaterThan(0);
      if (item.adverbStem) {
        expect(isPureHangul(item.adverbStem), `non-pure adverbStem: ${item.adverbStem}`).toBe(true);
        expect(analyzeKorean(item.adverbStem).output.length).toBeGreaterThan(0);
      }
      if (item.pair) {
        expect(isPureHangul(item.pair.text), `non-pure pair text: ${item.pair.text}`).toBe(true);
        expect(analyzeKorean(item.pair.text).output.length).toBeGreaterThan(0);
      }
    }

    for (const g of SOUND_SYMBOL_GROUPS) {
      for (const f of g.forms) {
        expect(isPureHangul(f.text), `non-pure group form: ${f.text}`).toBe(true);
        expect(analyzeKorean(f.text).output.length).toBeGreaterThan(0);
      }
    }

    for (const row of COLOR_REDUPS) {
      expect(isPureHangul(row.base), `non-pure base: ${row.base}`).toBe(true);
      expect(isPureHangul(row.bright), `non-pure bright: ${row.bright}`).toBe(true);
      if (row.dark) expect(isPureHangul(row.dark), `non-pure dark: ${row.dark}`).toBe(true);
    }
  });

  it('covers every category (>= 10) and pattern (>= 8)', () => {
    for (const c of Object.keys(CATEGORY_LABEL)) {
      const count = REDUPLICATED.filter((item) => item.category === c).length;
      expect(count, `category ${c} count`).toBeGreaterThanOrEqual(10);
    }
    for (const p of Object.keys(PATTERN_LABEL)) {
      const count = REDUPLICATED.filter((item) => item.pattern === p).length;
      expect(count, `pattern ${p} count`).toBeGreaterThanOrEqual(8);
    }
  });

  it('produces expected automatic pronunciations for key reduplicated adjectives', () => {
    const expected: [string, string][] = [
      ['바삭바삭하다', '바삭빠사카다'],
      ['촉촉하다', '촉초카다'],
      ['눅눅하다', '눙누카다'],
      ['쫄깃쫄깃하다', '쫄긷쫄기타다'],
      ['노릇노릇하다', '노른노르타다'],
      ['들쑥날쑥하다', '들쑹날쑤카다'],
      ['알록달록하다', '알록딸로카다'],
      ['시끌벅적하다', '시끌벅쩌카다'],
      ['어질어질하다', '어지러질하다'],
      ['아슬아슬하다', '아스라슬하다'],
      ['답답하다', '답따파다'],
      ['폭신폭신하다', '폭씬폭씬하다'],
    ];
    for (const [word, pron] of expected) {
      expect(pronounce(word), `${word} → ${pron}`).toBe(pron);
    }
  });
});
