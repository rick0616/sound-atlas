import { describe, expect, it } from 'vitest';
import { VOCAB_JA } from './vocab';
import { morae, onIssue, romaji } from './kana';
import { parsePairs } from '../../pages/Vocab';
import { answerOf, quizPool, segments } from '../../components/VocabQuiz';
import { japanese } from '.';

const groups = VOCAB_JA.flatMap((s) => (s.groups ?? []).map((g) => ({ section: s.id, ...g })));

describe('kana helpers', () => {
  it.each([
    ['がっこう', 'gakkou'], ['きょう', 'kyou'], ['しゅっぱつ', 'shuppatsu'], ['ちゅう', 'chuu'],
    ['じゃく', 'jaku'], ['いっち', 'itchi'], ['ガッコウ', 'gakkou'], ['ん', 'n'],
  ])('%s → %s', (k, r) => expect(romaji(k)).toBe(r));

  it('counts morae with small kana', () => expect(morae('きょう')).toEqual(['きょ', 'う']));

  it('judges 音讀 shape', () => {
    for (const ok of ['さん', 'がく', 'こう', 'きょう', 'いち', 'がっ', 'か', 'じゅう']) expect(onIssue(ok), ok).toBeNull();
    for (const bad of ['やま', 'かわ', 'はな', 'こころ', 'みず']) expect(onIssue(bad), bad).not.toBeNull();
  });
});

describe('Japanese vocab tables', () => {
  it('section ids are unique', () => {
    const ids = VOCAB_JA.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const g of groups) {
    const pairs = parsePairs(g.pairs);
    const except = parsePairs(g.except);
    if (!pairs.length && !except.length) continue;

    it(`${g.section} · ${g.cue}: pairs are one 漢字 + an 音讀-shaped reading`, () => {
      for (const [h, k] of [...pairs, ...except]) {
        expect(h, `${h}${k}`).toMatch(/^\p{Script=Han}$/u);
        expect(k, `${h}${k}`).toMatch(/^[ぁ-ゖ]+$/);
        expect(onIssue(k), `${h}${k}`).toBeNull();
      }
    });

    if (g.check) {
      const res = g.check.allow.map((a) => new RegExp(a));
      it(`${g.section} · ${g.cue}: every example obeys /${g.check.allow.join('|')}/`, () => {
        for (const [h, k] of pairs) expect(res.some((r) => r.test(romaji(k))), `${h}${k} (${romaji(k)})`).toBe(true);
      });
      it(`${g.section} · ${g.cue}: every listed exception really breaks it`, () => {
        for (const [h, k] of except) expect(res.some((r) => r.test(romaji(k))), `${h}${k} (${romaji(k)})`).toBe(false);
      });
    }
  }
});

describe('Japanese vocab words', () => {
  const words = groups.flatMap((g) => g.words ?? []);

  it('音讀 words have one reading segment per 漢字, each 音讀-shaped', () => {
    for (const wd of words.filter((x) => !x.mixed)) {
      const segs = segments(wd);
      expect(segs.length, wd.text).toBe([...wd.text].length);
      expect([...wd.hanja!].length, wd.text).toBe([...wd.text].length);
      for (const s of segs) expect(onIssue(s), `${wd.text} ${s}`).toBeNull();
    }
  });

  it('a word is read and glossed the same way everywhere', () => {
    const seen = new Map<string, string>();
    for (const wd of words) {
      const key = `${wd.reading}|${wd.gloss ?? ''}`;
      if (seen.has(wd.text)) expect(key, wd.text).toBe(seen.get(wd.text));
      seen.set(wd.text, key);
    }
  });

  it('quiz answers are kana and the pool is non-trivial', () => {
    const pool = quizPool(japanese);
    expect(pool.length).toBeGreaterThan(50);
    for (const p of pool) expect(answerOf(p), p.text).toMatch(/^[ぁ-ゖ]+$/);
  });
});
