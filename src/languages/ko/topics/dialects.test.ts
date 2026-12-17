import { describe, expect, it } from 'vitest';
import { pronounce } from '../pronounce';
import {
  DIALECT_FALSE_FRIENDS,
  DIALECT_REGIONS,
  GYEONGSANG_Q,
  SAME_SENTENCE,
  type DialectRegionId,
} from './dialects';
import { expectHeadword } from './testKit';
import { MAP_REGIONS, MAP_VIEWBOX } from './KoreaDialectMap';

describe('Korean regional dialects data', () => {
  it('covers all 6 regions with unique ids, features, examples, and vocab', () => {
    const ids = DIALECT_REGIONS.map((r) => r.id);
    expect(new Set(ids).size).toBe(6);
    const expectedIds: DialectRegionId[] = ['seoul', 'gyeongsang', 'jeolla', 'chungcheong', 'gangwon', 'jeju'];
    expect(ids).toEqual(expectedIds);

    for (const r of DIALECT_REGIONS) {
      expect(r.features.length, `${r.id} features`).toBeGreaterThanOrEqual(3);
      expect(r.examples.length, `${r.id} examples`).toBeGreaterThanOrEqual(3);
      expect(r.vocab.length, `${r.id} vocab`).toBeGreaterThanOrEqual(5);
      for (const ex of r.examples) {
        expect(ex.dialect.trim().length).toBeGreaterThan(0);
        expect(ex.standard.trim().length).toBeGreaterThan(0);
        expect(ex.gloss.trim().length).toBeGreaterThan(0);
      }
    }

    expect(GYEONGSANG_Q.yesNo.items.length).toBeGreaterThanOrEqual(3);
    expect(GYEONGSANG_Q.wh.items.length).toBeGreaterThanOrEqual(3);
    expect(SAME_SENTENCE.length).toBeGreaterThanOrEqual(6);
    expect(DIALECT_FALSE_FRIENDS.length).toBeGreaterThanOrEqual(7);
  });

  it('keeps clickable dialect headwords as clean Hangul without punctuation', () => {
    for (const r of DIALECT_REGIONS) {
      for (const v of r.vocab) {
        expectHeadword(v.text, 'vocab');
      }
    }

    for (const row of SAME_SENTENCE) {
      for (const cell of [row.seoul, row.gyeongsang, row.jeolla, row.chungcheong, row.gangwon, row.jeju]) {
        expectHeadword(cell, 'cell');
      }
    }

    for (const ff of DIALECT_FALSE_FRIENDS) {
      expectHeadword(ff.word, 'false-friend word');
    }
  });

  it('derives expected sound changes for key dialect phrases', () => {
    const expected: [string, string][] = [
      ['억수로', '억쑤로'],
      ['허벌나게', '허벌라게'],
      ['괜찮아유', '괜차나유'],
      ['혼저 옵서예', '혼저 옵써예'],
      ['폭싹 속았수다', '폭싹 소갇쑤다'],
    ];
    for (const [phrase, pron] of expected) {
      expect(pronounce(phrase), `${phrase} → ${pron}`).toBe(pron);
    }
  });

  it('defines SVG map geometry for every dialect region inside viewBox bounds', () => {
    const dataIds = new Set(DIALECT_REGIONS.map((r) => r.id));
    const mapIds = new Set(MAP_REGIONS.map((r) => r.id));
    expect(mapIds).toEqual(dataIds);
    expect(MAP_REGIONS.length).toBe(6);

    for (const r of MAP_REGIONS) {
      expect(r.path.trim().startsWith('M '), `${r.id} path start`).toBe(true);
      expect(r.lines.length, `${r.id} label lines`).toBeGreaterThanOrEqual(1);
      expect(r.lx).toBeGreaterThan(0);
      expect(r.lx).toBeLessThan(MAP_VIEWBOX.width);
      expect(r.ly).toBeGreaterThan(0);
      expect(r.ly).toBeLessThan(MAP_VIEWBOX.height);
    }
  });
});
