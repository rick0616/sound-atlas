import { describe, expect, it } from 'vitest';
import {
  EAST_WEST,
  JA_DIALECT_REGIONS,
  JA_FALSE_FRIENDS,
  PITCH_PAIRS,
  SAME_MEANINGS,
  SAME_SENTENCE,
  type JaDialectRegionId,
} from './dialects';
import { JA_MAP_REGIONS, JA_MAP_VIEWBOX } from './JapanDialectMap';

/** Kana, kanji and the long-vowel mark only: what gets spoken and looked up. */
const isCleanJapanese = (s: string) => /^[\u3041-\u3096\u30a1-\u30fa\u30fc\u4e00-\u9fff々]+$/u.test(s);

const IDS: JaDialectRegionId[] = ['hokkaido', 'tohoku', 'kanto', 'chubu', 'kansai', 'chugoku', 'shikoku', 'kyushu', 'okinawa'];

describe('Japanese dialects data', () => {
  it('covers nine regions, north to south, each with enough content', () => {
    expect(JA_DIALECT_REGIONS.map((r) => r.id)).toEqual(IDS);
    for (const r of JA_DIALECT_REGIONS) {
      expect(r.features.length, `${r.id} features`).toBeGreaterThanOrEqual(3);
      expect(r.examples.length, `${r.id} examples`).toBeGreaterThanOrEqual(3);
      expect(r.vocab.length, `${r.id} vocab`).toBeGreaterThanOrEqual(5);
      expect(r.endings.length, `${r.id} endings`).toBeGreaterThanOrEqual(3);
      for (const ex of r.examples) {
        for (const s of [ex.dialect, ex.standard, ex.gloss]) expect(s.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('keeps clickable words clean so TTS and dictionaries get a plain word', () => {
    const words = [
      ...JA_DIALECT_REGIONS.flatMap((r) => r.vocab.map((v) => v.text)),
      ...SAME_SENTENCE.flatMap((row) => row.cells),
      ...EAST_WEST.flatMap((row) => [...row.east, ...row.west]),
      ...JA_FALSE_FRIENDS.map((ff) => ff.word),
      ...PITCH_PAIRS.map((p) => p.kana),
    ];
    for (const word of words) expect(isCleanJapanese(word), `not clean: ${word}`).toBe(true);
  });

  it('has one same-sentence row per region, one cell per meaning', () => {
    expect(SAME_SENTENCE.map((row) => row.region)).toEqual(IDS);
    for (const row of SAME_SENTENCE) expect(row.cells.length).toBe(SAME_MEANINGS.length);
    expect(JA_FALSE_FRIENDS.length).toBeGreaterThanOrEqual(6);
    expect(EAST_WEST.length).toBeGreaterThanOrEqual(5);
  });

  it('writes one H/L per mora plus the particle が', () => {
    for (const p of PITCH_PAIRS) {
      for (const pattern of [p.tokyo, p.kansai]) {
        expect(pattern).toMatch(/^[HL]+$/);
        expect(pattern.length, `${p.word} ${pattern}`).toBe([...p.kana].length + 1);
      }
    }
    // The textbook contrast: 箸 and 橋 swap between Tokyo and Kansai.
    const hashi = PITCH_PAIRS.find((p) => p.word === '箸')!;
    const bridge = PITCH_PAIRS.find((p) => p.word === '橋')!;
    expect(hashi.tokyo.startsWith('HL')).toBe(true);
    expect(bridge.kansai.startsWith('HL')).toBe(true);
  });

  it('draws every region inside the map', () => {
    expect(JA_MAP_REGIONS.map((r) => r.id).sort()).toEqual([...IDS].sort());
    for (const r of JA_MAP_REGIONS) {
      expect(r.path.startsWith('M'), `${r.id} path`).toBe(true);
      const nums = [...r.path.matchAll(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g)].map((m) => [Number(m[1]), Number(m[2])]);
      expect(nums.length, `${r.id} points`).toBeGreaterThan(5);
      for (const [x, y] of nums) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(JA_MAP_VIEWBOX.width);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(JA_MAP_VIEWBOX.height);
      }
      expect(r.lx).toBeGreaterThan(0);
      expect(r.lx).toBeLessThan(JA_MAP_VIEWBOX.width);
      expect(r.ly).toBeGreaterThan(0);
      expect(r.ly).toBeLessThan(JA_MAP_VIEWBOX.height);
    }
  });
});
