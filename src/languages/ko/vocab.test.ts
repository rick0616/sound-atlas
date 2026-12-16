import { describe, expect, it } from 'vitest';
import { VOCAB } from './vocab';
import { decompose } from './hangul';
import { sinoIssue, sinoReport } from './sino';
import { parsePairs } from '../../pages/Vocab';
import { charReadings, quizPool } from '../../components/VocabQuiz';
import { korean } from '.';

const groups = VOCAB.flatMap((s) => (s.groups ?? []).map((g) => ({ section: s.id, ...g })));
const slot = (syl: string, part: string) => {
  const d = decompose(syl)!;
  return part === 'i' ? d.i : part === 'v' ? d.v : d.f;
};

describe('vocab tables', () => {
  it('section ids are unique', () => {
    const ids = VOCAB.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const g of groups) {
    const pairs = parsePairs(g.pairs);
    const except = parsePairs(g.except);
    if (!pairs.length && !except.length) continue;

    it(`${g.section} · ${g.cue}: pairs are one 漢字 + one 漢字音 syllable`, () => {
      for (const [h, k] of [...pairs, ...except]) {
        expect(h, `${h}${k}`).toMatch(/^\p{Script=Han}$/u);
        expect([...k], `${h}${k}`).toHaveLength(1);
        expect(sinoIssue(k), `${h}${k}`).toBeNull();
      }
    });

    if (g.check) {
      const { part, allow } = g.check;
      it(`${g.section} · ${g.cue}: every example obeys → ${allow.join(' ')}`, () => {
        for (const [h, k] of pairs) expect(allow, `${h}${k}`).toContain(slot(k, part));
      });
      it(`${g.section} · ${g.cue}: every listed exception really breaks it`, () => {
        for (const [h, k] of except) expect(allow, `${h}${k}`).not.toContain(slot(k, part));
      });
    }
  }

  it('a 漢字 never gets two readings except via 頭音法則', () => {
    const readings = charReadings(korean);
    const initialLaw = (a: string, b: string) => {
      const [x, y] = [decompose(a)!, decompose(b)!];
      return x.f === y.f && ['ㄹ', 'ㄴ', 'ㅇ'].includes(x.i) && ['ㄹ', 'ㄴ', 'ㅇ'].includes(y.i);
    };
    for (const [h, set] of readings) {
      const rs = [...set];
      for (const r of rs.slice(1)) expect(initialLaw(rs[0], r), `${h}: ${rs.join('/')}`).toBe(true);
    }
  });
});

describe('vocab words', () => {
  const words = groups.flatMap((g) => g.words ?? []);

  it('pure 漢字詞 have one 漢字 per syllable and only 漢字音 shapes', () => {
    for (const wd of words.filter((x) => x.hanja && !x.mixed)) {
      expect([...wd.hanja!].length, wd.text).toBe([...wd.text].length);
      [...wd.text].forEach((syl, k) => expect(sinoIssue(syl, k === 0), `${wd.text} ${syl}`).toBeNull());
    }
  });

  it('a word is glossed the same way everywhere it appears', () => {
    const seen = new Map<string, string>();
    for (const wd of words) {
      const key = `${wd.hanja ?? ''}|${wd.gloss ?? ''}`;
      if (seen.has(wd.text)) expect(key, wd.text).toBe(seen.get(wd.text));
      seen.set(wd.text, key);
    }
  });

  it('quiz pool is deduplicated and non-trivial', () => {
    const pool = quizPool(korean);
    expect(pool.length).toBeGreaterThan(60);
    expect(new Set(pool.map((p) => p.text)).size).toBe(pool.length);
  });
});

describe('漢字詞 checker', () => {
  it.each([
    ['꽃', 'native'], ['있다', 'native'], ['학교', 'maybe'], ['공부하다', 'maybe'],
    ['의사', 'maybe'], ['라디오', 'partly'], ['빨래', 'partly'], ['그림', 'partly'],
  ])('%s → %s', (word, verdict) => expect(sinoReport(word).verdict).toBe(verdict));

  it('strips 하다 before checking', () => {
    const r = sinoReport('운동하다');
    expect(r.stem).toBe('운동');
    expect(r.ending).toBe('하다');
  });

  it('allows the known tense / ㅋ exceptions', () => {
    for (const s of ['쌍', '씨', '끽', '쾌']) expect(sinoIssue(s)).toBeNull();
    for (const s of ['까', '떡', '빵', '짜', '쓰', '커']) expect(sinoIssue(s)).not.toBeNull();
  });
});
