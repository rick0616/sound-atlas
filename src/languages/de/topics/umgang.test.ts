import { describe, expect, it } from 'vitest';
import { find } from '../breakdown';
import { functionWord, shortForm } from '../functionWords';
import { expectUniqueIds, isCleanSentence } from '../testKit';
import { formOfReply, REPLIES, REPLY_GROUPS } from './replies';
import {
  checkGap, CONTRASTS, GAP_QUIZ, gapParts, PARTICLES, REPLY_QUIZ, RETELLINGS, SOUNDS, SPOKEN_GRAMMAR, SWALLOWED, SWAPS,
} from './umgang';

const CJK = /[\u3400-\u9fff]/;
const german = (s: string, at = s) => expect(isCleanSentence(s) && /[.!?“]$/.test(s), `${at}: ${s}`).toBe(true);
const chinese = (s: string, at = s) => expect(CJK.test(s) && !/[A-Za-z]{12,}/.test(s), `${at}: ${s}`).toBe(true);

describe('replies', () => {
  it('stand in a dialogue: the line before, then a line that contains them', () => {
    expectUniqueIds(REPLIES, 'reply');
    expectUniqueIds(REPLY_GROUPS, 'reply group');
    for (const g of REPLY_GROUPS) expect(REPLIES.filter((r) => r.group === g.id).length, g.id).toBeGreaterThanOrEqual(6);
    for (const r of REPLIES) {
      for (const s of [r.text, r.a.de, r.b.de]) german(s, r.id);
      for (const s of [r.gloss, r.a.zh, r.b.zh]) chinese(s, r.id);
      expect(r.en, r.id).toMatch(/^[A-Za-z(][A-Za-z ,;:.'?!-]+$/);
      expect([1, 2, 3], r.id).toContain(r.register);
      expect(formOfReply(r), `${r.text} is not in: ${r.b.de}`).toBeTruthy();
    }
  });
  it('say so when a reply is addressed to someone one says du to', () => {
    const du = REPLIES.filter((r) => /\b(du|dich|dir)\b/i.test(r.text) && r.register === 1);
    expect(du.map((r) => r.text)).toEqual([]);
  });
});

describe('spoken German data', () => {
  it('sentences are clean and translated', () => {
    for (const x of [...CONTRASTS.flatMap((c) => c.rows), ...PARTICLES.flatMap((p) => p.examples), ...SOUNDS.map((s) => s.ex)]) { german(x.de); chinese(x.zh, x.de); }
    for (const x of SWALLOWED.flatMap((g) => g.examples)) { german(x.said); german(x.full); chinese(x.zh, x.said); }
    for (const x of RETELLINGS) { german(x.news); german(x.talk); chinese(x.zh, x.news); }
    for (const x of SPOKEN_GRAMMAR.flatMap((g) => g.pairs)) { expect(isCleanSentence(x.news) && isCleanSentence(x.talk), x.talk).toBe(true); chinese(x.zh, x.talk); }
  });
  it('a particle is in its examples', () => {
    for (const p of PARTICLES) {
      const words = p.word.split(' / ');
      for (const x of p.examples) expect(x.de.toLowerCase().split(/[^a-zäöüß]+/).some((w) => words.includes(w)), `${p.word}: ${x.de}`).toBe(true);
    }
  });
  it('news and spoken words are not the same, and each is listed once', () => {
    expect(new Set(SWAPS.map((s) => s.news)).size).toBe(SWAPS.length);
    for (const s of SWAPS) for (const w of s.talk.split(', ')) expect(s.news.split(', '), s.news).not.toContain(w);
  });
  it('the everyday words of the table can be looked up', () => {
    for (const w of ['kriegen', 'kapieren', 'mitkriegen', 'klappen', 'hinkriegen', 'gucken', 'quatschen', 'meckern', 'klauen', 'schmeißen', 'pennen', 'abhauen']) {
      expect(find(w)[0]?.w.text, w).toBe(w);
    }
  });
});

describe('swallowed words', () => {
  it('are found by the lookup, as what they are in full', () => {
    // The -e of ich hab is an ordinary form; musste looks like the past; the others are words of their own.
    const other = ['hab', 'geh', 'glaub', 'komm', 'musste', 'ham', 'is', 'sin', 'was', 'rein', 'raus', 'runter', 'rauf', 'rüber', 'rum', 'drauf', 'dran', 'drin', 'drüber', 'fürs'];
    for (const x of SWALLOWED.flatMap((g) => g.rows)) {
      const said = x.said.replace(/^ich /, '');
      if (!other.includes(said)) expect(shortForm(said)?.full.text, said).toBe(x.full);
    }
    for (const g of GAP_QUIZ) {
      const said = gapParts(g).gap.toLowerCase();
      expect((shortForm(said)?.full ?? functionWord(said, false) ?? find(said)[0]?.w)?.gloss, said).toBeTruthy();
    }
    expect(shortForm('Gibt’s?')?.full.text).toBe('gibt es');
    expect(shortForm('hast du')?.form).toBe('haste');
    for (const w of ['rein', 'nichts', 'eine Entscheidung treffen']) expect(shortForm(w), w).toBeUndefined();
  });
});

describe('practice', () => {
  it('a question has three different answers, each with its reason', () => {
    expectUniqueIds(REPLY_QUIZ, 'question');
    for (const x of REPLY_QUIZ) {
      german(x.a.de);
      chinese(x.a.zh, x.id);
      expect(new Set(x.options.map((o) => o.text)).size, x.id).toBe(3);
      expect(x.options[x.answer], x.id).toBeDefined();
      for (const o of x.options) { german(o.text, x.id); chinese(o.why, x.id); }
    }
    // The right one is not always in the same place.
    for (const k of [0, 1, 2]) expect(REPLY_QUIZ.filter((x) => x.answer === k).length).toBeGreaterThanOrEqual(4);
  });
  it('a gap written out in full gives the standard sentence its words', () => {
    expectUniqueIds(GAP_QUIZ, 'gap');
    for (const g of GAP_QUIZ) {
      const { text, gap } = gapParts(g);
      german(text);
      german(g.standard);
      expect(g.standard.toLowerCase(), g.id).toContain(g.full.toLowerCase());
      expect(gap.toLowerCase(), g.id).not.toBe(g.full.toLowerCase());
      // A German voice cannot say a lone 'n.
      expect(text, g.id).not.toMatch(/(^| )'/);
      expect(checkGap(g, g.full), g.id).toBe('full');
      expect(checkGap(g, gap), g.id).toBe('said');
      expect(checkGap(g, ''), g.id).toBe('no');
    }
  });
  it('is not strict about capitals, umlauts and herein or hinein', () => {
    const gap = (id: string) => GAP_QUIZ.find((g) => g.id === id)!;
    expect(checkGap(gap('weisste'), ' weisst  du ')).toBe('full');
    expect(checkGap(gap('rein'), 'hinein')).toBe('full');
    expect(checkGap(gap('raus'), 'heraus')).toBe('full');
    expect(checkGap(gap('haste'), 'hat du')).toBe('no');
  });
});
