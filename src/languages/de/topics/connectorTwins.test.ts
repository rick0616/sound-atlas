import { describe, expect, it } from 'vitest';
import { analyzeGerman } from '../pronounce';
import { isCleanSentence } from '../testKit';
import { ENGLISH, ENGLISH_TRAPS, isTwin, NO_TWINS, TWIN_QUIZ, TWIN_RULES, TWINS, WO_OR_WHICH, type Marked } from './connectorTwins';
import { solved } from './connectorPairs';

const HAN = /\p{Script=Han}/u;
const words = (s: string) => s.match(/\p{L}+/gu) ?? [];
/** The clause that begins with the word, up to the next punctuation. */
const clauseFrom = (s: Marked, word: string) => new RegExp(`(?<!\\p{L})${word}(?!\\p{L})[^,.!?]*`, 'iu').exec(s.text)![0];

describe('deshalb and weshalb', () => {
  it('says the same twice, with the verb second and then last', () => {
    expect(TWINS.length).toBeGreaterThan(8);
    for (const t of TWINS) {
      for (const s of [t.two, t.one]) expect(isCleanSentence(s.text) && s.verb !== '', s.text).toBe(true);
      expect(HAN.test(t.zh) && HAN.test(t.gloss) && HAN.test(t.note), t.d).toBe(true);
      // Its own sentence, with the verb right behind; hingegen likes the middle.
      expect(t.two.text, t.d).toContain('. ');
      if (t.d !== 'hingegen') expect(words(clauseFrom(t.two, t.d))[1], t.two.text).toBe(t.two.verb);
      // A comma, and the verb at the end.
      expect(t.one.text, t.w).toContain(`, ${t.w} `);
      expect(words(clauseFrom(t.one, t.w)).at(-1), t.one.text).toBe(t.one.verb);
      // The first half stays as it was.
      expect(t.two.text.startsWith(t.one.text.split(', ')[0]), t.d).toBe(true);
    }
  });
  it('counts both halves, the d- word more often', () => {
    for (const t of TWINS) {
      expect(t.news.every((n) => n > 0), t.d).toBe(true);
      expect(t.news[0], t.d).toBeGreaterThan(t.news[1] * 5);
    }
  });
  it('explains what is no pair, and the rest of the tab', () => {
    for (const n of NO_TWINS) {
      expect(isCleanSentence(n.example.text), n.example.text).toBe(true);
      expect(words(n.example.text), n.word).toContain(n.word);
      expect(HAN.test(n.zh) && HAN.test(n.gloss) && HAN.test(n.instead), n.word).toBe(true);
    }
    for (const x of [...WO_OR_WHICH.map((y) => y.example), ...ENGLISH_TRAPS.map((y) => y.de)]) expect(isCleanSentence(x.text) && x.verb !== '', x.text).toBe(true);
    for (const r of TWIN_RULES) expect(HAN.test(r.d) && HAN.test(r.w), r.what).toBe(true);
    for (const e of ENGLISH) expect(HAN.test(e.now), e.de).toBe(true);
  });
  it('is found from the lookup', () => {
    for (const w of ['deshalb', 'Weshalb', 'wobei', 'dabei', 'daher']) expect(isTwin(w), w).toBe(true);
    for (const w of ['jedoch', 'warum', 'bei']) expect(isTwin(w), w).toBe(false);
  });
  it('is stressed on the second part', () => {
    const got = Object.fromEntries([...new Set(TWINS.flatMap((t) => [t.d, t.w]))].map((w) => [w, analyzeGerman(w).output]));
    for (const w of ['wobei', 'womit', 'wodurch', 'wonach', 'worüber', 'wozu', 'dabei', 'damit', 'dadurch', 'darüber', 'dazu', 'wohingegen']) {
      expect(got[w].indexOf('ˈ'), `${w} ${got[w]}`).toBeGreaterThan(0);
    }
  });
});

describe('practice', () => {
  it('has one right answer among three, each with a reason', () => {
    expect(new Set(TWIN_QUIZ.map((x) => x.id)).size).toBe(TWIN_QUIZ.length);
    for (const x of TWIN_QUIZ) {
      expect(x.sentence.split('_').length, x.id).toBe(2);
      expect(isCleanSentence(solved(x)), solved(x)).toBe(true);
      expect(new Set(x.options.map((o) => o.text)).size, x.id).toBe(3);
      for (const o of x.options) expect(HAN.test(o.why), `${x.id}: ${o.text}`).toBe(true);
      // A capital does not give the answer away.
      const capital = x.options.map((o) => /^\p{Lu}/u.test(o.text));
      expect(new Set(capital).size, x.id).toBe(1);
      expect(capital[0], x.id).toBe(/(^|[.!?] )_/.test(x.sentence));
    }
  });
  it('asks for both halves, in every place', () => {
    const w = TWIN_QUIZ.filter((x) => /^w/i.test(x.answer)).length;
    expect(w).toBeGreaterThan(5);
    expect(TWIN_QUIZ.length - w).toBeGreaterThan(5);
    for (const at of [0, 1, 2]) expect(TWIN_QUIZ.filter((x) => x.options[at].text === x.answer).length, `${at}`).toBeGreaterThan(2);
  });
});
