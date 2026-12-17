import { describe, expect, it } from 'vitest';
import { japanese } from '../index';
import { analyzeJapanese } from '../pronounce';
import { expectHeadword, expectUniqueIds, isCleanSentence, isKana } from '../testKit';
import {
  AIZUCHI_LIST,
  BOSS_SAFETY_LABEL,
  CATEGORY_LABEL,
  JA_FILLERS,
  JA_STACKED_EXAMPLES,
  REGISTER_LABEL,
  SO_FAMILY,
} from './fillers';

describe('Japanese fillers & aizuchi topic data', () => {
  it('has 45–55 items with unique kebab-case ids and valid categories/registers', () => {
    expect(JA_FILLERS.length).toBeGreaterThanOrEqual(45);
    expect(JA_FILLERS.length).toBeLessThanOrEqual(55);
    expectUniqueIds(JA_FILLERS, 'ja filler');

    for (const item of JA_FILLERS) {
      expect(item.id, `id must be kebab-case: ${item.id}`).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(item.category in CATEGORY_LABEL, `invalid category for ${item.id}: ${item.category}`).toBe(true);
      expect(item.register in REGISTER_LABEL, `invalid register for ${item.id}: ${item.register}`).toBe(true);
      expect(item.meaning.trim().length, `empty meaning for ${item.id}`).toBeGreaterThan(0);
    }
  });

  it('covers every category with at least 5 items and every register at least once', () => {
    for (const cat of Object.keys(CATEGORY_LABEL)) {
      const count = JA_FILLERS.filter((item) => item.category === cat).length;
      expect(count, `category ${cat} needs at least 5 items`).toBeGreaterThanOrEqual(5);
    }
    for (const reg of Object.keys(REGISTER_LABEL)) {
      const count = JA_FILLERS.filter((item) => item.register === reg).length;
      expect(count, `register ${reg} needs at least 1 item`).toBeGreaterThanOrEqual(1);
    }
  });

  it('keeps text and spoken variants clean via expectHeadword without wave dashes', () => {
    for (const item of JA_FILLERS) {
      expect(item.text.includes('〜'), `text must not contain 〜: ${item.text}`).toBe(false);
      expectHeadword(item.text, item.kana, `filler ${item.id}`);
      if (/[ァ-ヺ]/u.test(item.text)) {
        expect(item.kana && isKana(item.kana), `katakana filler ${item.id} needs hiragana kana`).toBe(true);
      }
      for (const sp of item.spoken ?? []) {
        expect(sp.includes('〜'), `spoken must not contain 〜: ${sp}`).toBe(false);
        expectHeadword(sp, undefined, `spoken variant of ${item.id}`);
      }
    }
  });

  it('gives each item at least 2 clean unique examples, one matching the headword or spoken variant', () => {
    for (const item of JA_FILLERS) {
      expect(item.examples.length, `${item.id} examples count`).toBeGreaterThanOrEqual(2);
      const seen = new Set<string>();
      const needles = [item.text, ...(item.spoken ?? [])];
      let hasMatch = false;

      for (const ex of item.examples) {
        expect(isCleanSentence(ex.text), `${item.id} non-clean example: ${ex.text}`).toBe(true);
        expect(seen.has(ex.text), `${item.id} duplicate example: ${ex.text}`).toBe(false);
        seen.add(ex.text);
        expect(ex.gloss.trim().length, `${item.id} empty gloss`).toBeGreaterThan(0);
        if (needles.some((n) => ex.text.includes(n))) hasMatch = true;
      }
      expect(hasMatch, `${item.id} needs at least one example containing ${needles.join(' / ')}`).toBe(true);
    }
  });

  it('includes Korean Hangul comparisons in ko fields', () => {
    let withKo = 0;
    for (const item of JA_FILLERS) {
      if (item.ko !== undefined) {
        expect(item.ko, `${item.id} ko must contain Hangul`).toMatch(/[가-힣]/);
        withKo += 1;
      }
    }
    expect(withKo).toBeGreaterThanOrEqual(35);
  });

  it('validates the aizuchi boss-safety list (10+ entries across all safety levels)', () => {
    expect(AIZUCHI_LIST.length).toBeGreaterThanOrEqual(10);
    const seenTexts = new Set<string>();
    const seenBoss = new Set<string>();

    for (const a of AIZUCHI_LIST) {
      expect(seenTexts.has(a.text), `duplicate aizuchi: ${a.text}`).toBe(false);
      seenTexts.add(a.text);
      expectHeadword(a.text, a.kana, `aizuchi ${a.text}`);
      expect(a.boss in BOSS_SAFETY_LABEL, `invalid boss safety: ${a.boss}`).toBe(true);
      seenBoss.add(a.boss);
      expect(a.meaning.trim().length, `empty meaning: ${a.text}`).toBeGreaterThan(0);
      expect(a.bossNote.trim().length, `empty bossNote: ${a.text}`).toBeGreaterThan(0);
      if (a.ko !== undefined) expect(a.ko, `aizuchi ko ${a.text}`).toMatch(/[가-힣]/);
    }
    for (const level of Object.keys(BOSS_SAFETY_LABEL)) {
      expect(seenBoss.has(level), `missing boss safety level: ${level}`).toBe(true);
    }
  });

  it('keeps the そ- family table clean with Korean comparisons', () => {
    expect(SO_FAMILY.length).toBeGreaterThanOrEqual(7);
    const seenWritten = new Set<string>();
    for (const row of SO_FAMILY) {
      expect(seenWritten.has(row.written), `duplicate SO_FAMILY written: ${row.written}`).toBe(false);
      seenWritten.add(row.written);
      expectHeadword(row.written, row.kana, `SO_FAMILY ${row.written}`);
      for (const sp of row.spoken ?? []) {
        expectHeadword(sp, undefined, `SO_FAMILY spoken of ${row.written}`);
      }
      expect(row.meaning.trim().length, `SO_FAMILY meaning: ${row.written}`).toBeGreaterThan(0);
      expect(row.ko, `SO_FAMILY ko: ${row.written}`).toMatch(/[가-힣]/);
    }
  });

  it('validates 5–8 clean stacked examples with gloss and breakdown', () => {
    expect(JA_STACKED_EXAMPLES.length).toBeGreaterThanOrEqual(5);
    expect(JA_STACKED_EXAMPLES.length).toBeLessThanOrEqual(8);
    const seen = new Set<string>();
    for (const ex of JA_STACKED_EXAMPLES) {
      expect(isCleanSentence(ex.text), `non-clean stacked example: ${ex.text}`).toBe(true);
      expect(seen.has(ex.text), `duplicate stacked example: ${ex.text}`).toBe(false);
      seen.add(ex.text);
      expect(ex.gloss.trim().length).toBeGreaterThan(0);
      expect(ex.breakdown.trim().length).toBeGreaterThan(0);
    }
  });

  it('every reading passed to the pronunciation engine is fully read (no unread characters)', () => {
    const readings: string[] = [];
    for (const item of JA_FILLERS) readings.push(item.kana ?? item.text, ...(item.spoken ?? []));
    for (const a of AIZUCHI_LIST) readings.push(a.kana ?? a.text);
    for (const row of SO_FAMILY) readings.push(row.kana ?? row.written, ...(row.spoken ?? []));
    for (const r of readings) {
      expect(analyzeJapanese(r).unread, `unread characters in ${r}`).toBeFalsy();
    }
  });

  it('registers the fillers article on the japanese module', () => {
    const article = japanese.articles.find((a) => a.id === 'fillers');
    expect(article).toBeDefined();
    expect(article?.title).toBe('口語填充詞與附和');
    expect(article?.native).toBe('フィラー・相槌');
  });
});
