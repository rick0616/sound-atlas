import { describe, expect, it } from 'vitest';
import { GRAMMAR } from '../grammar';
import { decompose } from '../hangul';
import { analyzeKorean, pronounce } from '../pronounce';
import {
  HONORIFIC_KIND_LABEL,
  HONORIFIC_PAIRS,
  LEVEL_COMPARE,
  PITFALLS,
  SCENARIOS,
  SPEECH_LEVELS,
  SWITCH_PHRASES,
} from './speechLevels';

const isCleanKorean = (s: string) =>
  s.trim().length > 0 && [...s].every((ch) => ch === ' ' || !!decompose(ch));

describe('Korean speech levels & honorifics data', () => {
  it('has unique ids and complete scenarios/pitfalls', () => {
    const levelIds = new Set(SPEECH_LEVELS.map((l) => l.id));
    expect(levelIds.size).toBe(SPEECH_LEVELS.length);

    const scenarioIds = new Set(SCENARIOS.map((s) => s.id));
    expect(scenarioIds.size).toBe(SCENARIOS.length);
    for (const s of SCENARIOS) {
      expect(s.why.trim().length).toBeGreaterThan(0);
      expect(s.caution.trim().length).toBeGreaterThan(0);
      expect(s.examples.length).toBeGreaterThanOrEqual(2);
      for (const ex of s.examples) {
        expect(ex.text.trim().length).toBeGreaterThan(0);
        expect(ex.gloss.trim().length).toBeGreaterThan(0);
      }
    }

    const pitfallIds = new Set(PITFALLS.map((p) => p.id));
    expect(pitfallIds.size).toBe(PITFALLS.length);
    for (const pf of PITFALLS) {
      expect(pf.body.trim().length).toBeGreaterThan(0);
    }

    expect(SWITCH_PHRASES.length).toBeGreaterThanOrEqual(5);
  });

  it('keeps LEVEL_COMPARE cells and HONORIFIC_PAIRS headwords as clean Hangul without punctuation', () => {
    for (const row of LEVEL_COMPARE) {
      for (const form of [row.hapsyo, row.haeyo, row.banmal, row.haera]) {
        expect(isCleanKorean(form), `non-clean compare cell: ${form}`).toBe(true);
        expect(analyzeKorean(form).output.length).toBeGreaterThan(0);
      }
    }
    for (const pair of HONORIFIC_PAIRS) {
      expect(pair.kind in HONORIFIC_KIND_LABEL, `invalid kind: ${pair.kind}`).toBe(true);
      for (const word of [...pair.plain, ...pair.honorific]) {
        expect(isCleanKorean(word), `non-clean honorific pair word: ${word}`).toBe(true);
        expect(analyzeKorean(word).output.length).toBeGreaterThan(0);
      }
    }
  });

  it('links SPEECH_LEVELS grammarId references to existing grammar points', () => {
    const grammarIds = new Set(GRAMMAR.map((g) => g.id));
    for (const l of SPEECH_LEVELS) {
      if (l.grammarId) {
        expect(grammarIds.has(l.grammarId), `missing grammarId: ${l.grammarId}`).toBe(true);
      }
    }
  });

  it('covers every HonorificKind with at least 2 entries', () => {
    for (const k of Object.keys(HONORIFIC_KIND_LABEL)) {
      const count = HONORIFIC_PAIRS.filter((p) => p.kind === k).length;
      expect(count, `honorific kind ${k} has too few entries`).toBeGreaterThanOrEqual(2);
    }
  });

  it('produces expected pronunciations for key honorific terms', () => {
    const expected: [string, string][] = [
      ['존댓말', '존댄말'],
      ['높임법', '노핌뻡'],
      ['압존법', '압쫀뻡'],
      ['감사합니다', '감사함니다'],
      ['알겠습니다', '알겓씀니다'],
      ['괜찮습니다', '괜찬씀니다'],
      ['괜찮아요', '괜차나요'],
      ['뵙겠습니다', '뵙껟씀니다'],
      ['말 놓기', '말 노키'],
      ['편찮으시다', '편차느시다'],
    ];
    for (const [word, pron] of expected) {
      expect(pronounce(word), `${word} → ${pron}`).toBe(pron);
    }
  });
});
