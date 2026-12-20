import { createElement as h } from 'react';
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { WordPanelProvider } from '../../../components/WordPanel';
import { japanese } from '../index';
import { toHiragana } from '../kana';
import { LETTER_GROUPS } from '../letters';
import { analyzeJapanese } from '../pronounce';
import { expectHeadword, expectUniqueIds, isKana, isKatakana } from '../testKit';
import KanaMemoTopic from './KanaMemoTopic';
import {
  CONTESTED_ORIGINS,
  HANDAKU_PLACES,
  HON_WORDS,
  KANA_PAIRS,
  ORIGINS,
  PA_BA_PAIRS,
  PAIRS,
  STEPS,
  VOICING_ROWS,
  type KanaWord,
} from './kanaMemo';

const CJK_SINGLE_CHAR = /^[\u4E00-\u9FFF]$/;

describe('Japanese kana memorization topic data', () => {
  it('covers all 46 hiragana and 46 katakana from letters.ts with single CJK ideograph sources', () => {
    const hiraGlyphs = LETTER_GROUPS.find((g) => g.id === 'hiragana')?.letters.map((l) => l.glyph) ?? [];
    const kataGlyphs = LETTER_GROUPS.find((g) => g.id === 'katakana')?.letters.map((l) => l.glyph) ?? [];

    expect(hiraGlyphs).toHaveLength(46);
    expect(kataGlyphs).toHaveLength(46);
    expect(ORIGINS).toHaveLength(92);

    const hiraEntries = ORIGINS.filter((o) => o.script === 'hira');
    const kataEntries = ORIGINS.filter((o) => o.script === 'kata');
    expect(hiraEntries).toHaveLength(46);
    expect(kataEntries).toHaveLength(46);

    const hiraSet = new Set(hiraEntries.map((o) => o.kana));
    const kataSet = new Set(kataEntries.map((o) => o.kana));
    expect(hiraSet.size).toBe(46);
    expect(kataSet.size).toBe(46);

    for (const g of hiraGlyphs) {
      expect(hiraSet.has(g), `missing hiragana in ORIGINS: ${g}`).toBe(true);
    }
    for (const g of kataGlyphs) {
      expect(kataSet.has(g), `missing katakana in ORIGINS: ${g}`).toBe(true);
    }

    for (const o of ORIGINS) {
      expect(
        CJK_SINGLE_CHAR.test(o.source),
        `origin source for ${o.kana} must be single CJK character, got ${o.source}`,
      ).toBe(true);
      if (o.script === 'hira') {
        expect(isKana(o.kana), `${o.kana} must be hiragana`).toBe(true);
      } else {
        expect(isKatakana(o.kana), `${o.kana} must be katakana`).toBe(true);
        expect(o.part?.trim().length, `katakana ${o.kana} must specify part`).toBeGreaterThan(0);
      }
    }

    for (const contestedKana of ['ヲ', 'ネ', 'ホ', 'つ', 'ツ', 'ン', 'マ']) {
      const entry = ORIGINS.find((o) => o.kana === contestedKana);
      expect(entry, `missing contested kana ${contestedKana}`).toBeDefined();
      expect(entry?.note?.trim().length, `contested kana ${contestedKana} must have note`).toBeGreaterThan(0);
      expect(entry?.hasAltTheory, `contested kana ${contestedKana} must have hasAltTheory`).toBe(true);
    }
    expect(CONTESTED_ORIGINS.length).toBeGreaterThanOrEqual(7);

    expect(KANA_PAIRS).toHaveLength(46);
    for (const pair of KANA_PAIRS) {
      expect(toHiragana(pair.kata.kana)).toBe(pair.hira.kana);
      expect(pair.sameSource).toBe(pair.hira.source === pair.kata.source);
    }
  });

  it('matches required canonical etymological sources', () => {
    const byKana = new Map(ORIGINS.map((o) => [o.kana, o.source]));

    const expectedHira: [string, string][] = [
      ['あ', '安'],
      ['い', '以'],
      ['う', '宇'],
      ['か', '加'],
      ['さ', '左'],
      ['た', '太'],
      ['ち', '知'],
      ['な', '奈'],
      ['は', '波'],
      ['ま', '末'],
      ['や', '也'],
      ['ら', '良'],
      ['わ', '和'],
      ['ん', '无'],
    ];
    for (const [kana, source] of expectedHira) {
      expect(byKana.get(kana), `hiragana ${kana} source`).toBe(source);
    }

    const expectedKata: [string, string][] = [
      ['ア', '阿'],
      ['イ', '伊'],
      ['カ', '加'],
      ['サ', '散'],
      ['タ', '多'],
      ['チ', '千'],
      ['ナ', '奈'],
      ['ハ', '八'],
      ['マ', '万'],
      ['ヤ', '也'],
      ['ラ', '良'],
      ['ワ', '和'],
    ];
    for (const [kana, source] of expectedKata) {
      expect(byKana.get(kana), `katakana ${kana} source`).toBe(source);
    }
  });

  it('validates confusable kana groups, spec coverage, and clean example words', () => {
    expect(PAIRS.length).toBeGreaterThanOrEqual(12);
    expectUniqueIds(PAIRS, 'confusion pair');

    const requiredGroups = [
      ['シ', 'ツ'],
      ['ソ', 'ン'],
      ['ぬ', 'め'],
      ['わ', 'ね', 'れ'],
      ['る', 'ろ'],
      ['さ', 'ち'],
      ['は', 'ほ'],
      ['ク', 'ケ', 'タ'],
      ['ワ', 'ウ', 'フ'],
      ['コ', 'ユ'],
      ['ノ', 'メ'],
      ['ナ', 'メ'],
      ['チ', 'テ'],
      ['マ', 'ア'],
    ];
    for (const req of requiredGroups) {
      const found = PAIRS.some(
        (p) => req.every((k) => p.kana.includes(k)) && p.kana.length === req.length,
      );
      expect(found, `missing required confusable group: ${req.join('／')}`).toBe(true);
    }

    for (const group of PAIRS) {
      expect(group.kana.length, `${group.id} must have >= 2 kana`).toBeGreaterThanOrEqual(2);
      expect(new Set(group.kana).size, `${group.id} duplicate kana`).toBe(group.kana.length);
      expect(group.tip.trim().length, `${group.id} tip empty`).toBeGreaterThan(0);

      for (const k of group.kana) {
        expect([...k].length, `${group.id} kana ${k} must be 1 char`).toBe(1);
        if (group.script === 'hira') {
          expect(isKana(k), `${group.id} ${k} must be hiragana`).toBe(true);
        } else {
          expect(isKatakana(k), `${group.id} ${k} must be katakana`).toBe(true);
        }
        const hasExample = group.words.some((w) => w.text.includes(k));
        expect(hasExample, `${group.id} missing example word containing ${k}`).toBe(true);
      }

      const wordTexts = new Set(group.words.map((w) => w.text));
      expect(wordTexts.size, `${group.id} duplicate words`).toBe(group.words.length);

      for (const w of group.words) {
        expectHeadword(w.text, w.kana, `pair ${group.id}`);
        expect(w.gloss.trim().length, `pair ${group.id} ${w.text} gloss`).toBeGreaterThan(0);
        expect(toHiragana(w.text), `pair ${group.id} ${w.text} kana`).toBe(w.kana);

        const analyzed = analyzeJapanese(w.text);
        expect(analyzed.unread, `pair ${group.id} ${w.text} unread`).toBeUndefined();
        expect(analyzed.output.length, `pair ${group.id} ${w.text} output`).toBeGreaterThan(0);

        const analyzedKana = analyzeJapanese(w.kana);
        expect(analyzedKana.unread, `pair ${group.id} ${w.kana} unread`).toBeUndefined();
        expect(analyzedKana.output.length, `pair ${group.id} ${w.kana} output`).toBeGreaterThan(0);
      }
    }
  });

  it('validates learning sequence steps, voicing distinction note, and clean example words', () => {
    expect(STEPS.length).toBeGreaterThanOrEqual(4);
    expect(STEPS.length).toBeLessThanOrEqual(6);
    expectUniqueIds(STEPS, 'learning step');

    for (const step of STEPS) {
      expect(step.title.trim().length, `${step.id} title`).toBeGreaterThan(0);
      expect(step.body.trim().length, `${step.id} body`).toBeGreaterThan(0);
      expect(step.words.length, `${step.id} words count`).toBeGreaterThanOrEqual(3);

      for (const w of step.words) {
        expectHeadword(w.text, w.kana, `step ${step.id}`);
        expect(w.gloss.trim().length, `step ${step.id} ${w.text} gloss`).toBeGreaterThan(0);
        expect(toHiragana(w.text), `step ${step.id} ${w.text} kana`).toBe(w.kana);

        const analyzed = analyzeJapanese(w.text);
        expect(analyzed.unread, `step ${step.id} ${w.text} unread`).toBeUndefined();
        expect(analyzed.output.length, `step ${step.id} ${w.text} output`).toBeGreaterThan(0);
      }
    }

    const dakuonStep = STEPS.find((s) => s.id === 'dakuon');
    expect(dakuonStep).toBeDefined();
    for (const token of ['聲帶', '有聲', '無聲', '送氣', '注音']) {
      expect(dakuonStep?.body).toContain(token);
    }
  });

  it('lines up 清音・濁音・半濁音 with the letter groups, row by row', () => {
    const group = (id: string) => LETTER_GROUPS.find((g) => g.id === id)!.letters;
    const check = ([kana, consonant]: [string, string], gid: string) => {
      const letters = new Map(group(gid).map((l) => [l.id, l]));
      for (const k of kana) expect(letters.has(k), `${k} should be in ${gid}`).toBe(true);
      expect(letters.get(kana[0])!.roman, `${kana} consonant`).toBe(`${consonant}a`);
    };
    expect(VOICING_ROWS.map((r) => r.seion[0])).toEqual(['かきくけこ', 'さしすせそ', 'たちつてと', 'はひふへほ']);
    for (const r of VOICING_ROWS) {
      check(r.seion, 'hiragana');
      check(r.dakuon, 'dakuon');
      if (r.handakuon) check(r.handakuon, 'handakuon');
    }
    expect(VOICING_ROWS.filter((r) => r.handakuon)).toHaveLength(1);
  });

  it('gives clean, readable example words for the 清濁 tab', () => {
    const words: [KanaWord, string][] = [
      ...HON_WORDS.map((w): [KanaWord, string] => [w, '本']),
      ...HANDAKU_PLACES.flatMap((p) => p.words.map((w): [KanaWord, string] => [w, p.id])),
      ...PA_BA_PAIRS.flat().map((w): [KanaWord, string] => [w, 'pa-ba']),
    ];
    for (const [w, where] of words) {
      expectHeadword(w.text, w.kana, `voicing ${where}`);
      expect(toHiragana(w.text), `${where} ${w.text} kana`).toBe(w.kana);
      expect(w.gloss.trim().length, `${where} ${w.text} gloss`).toBeGreaterThan(0);
      expect(analyzeJapanese(w.text).unread, `${where} ${w.text} unread`).toBeUndefined();
    }

    expect(HON_WORDS.map((w) => w.kana)).toEqual(['いっぽん', 'にほん', 'さんぼん']);
    expectUniqueIds(HANDAKU_PLACES, 'handaku place');
    for (const p of HANDAKU_PLACES) {
      expect(p.words.some((w) => /[ぱぴぷぺぽ]/.test(w.kana)), `${p.id} needs a ぱ行 word`).toBe(true);
    }

    const toBa = (s: string) => s.replace(/[ぱぴぷぺぽ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 1));
    for (const [pa, ba] of PA_BA_PAIRS) {
      expect(pa.kana, `${pa.text} should differ from ${ba.text}`).not.toBe(ba.kana);
      expect(toBa(pa.kana), `${pa.text} / ${ba.text} should differ only in ぱ行 ↔ ば行`).toBe(ba.kana);
    }
  });

  it('registers kana-memo in japanese module and renders cleanly', () => {
    const article = japanese.articles.find((a) => a.id === 'kana-memo');
    expect(article).toBeDefined();
    expect(article?.title).toBe('假名怎麼記');
    expect(article?.native).toBe('仮名の覚え方');
    expect(article?.summary).toContain(`${KANA_PAIRS.length} 個`);
    expect(article?.summary).toContain(`${PAIRS.length} 組`);
    expect(article?.summary).toContain(`${STEPS.length} 步`);

    const html = renderToString(
      h(
        MemoryRouter,
        null,
        h(WordPanelProvider, null, h(KanaMemoTopic, { lang: japanese })),
      ),
    );
    for (const token of [
      '安',
      '阿',
      '平片字源相同',
      '平片字源不同',
      'ヲ',
      'ネ',
      'ホ',
      'シ',
      'ツ',
      'ソ',
      'ン',
      'シーツ',
      'パソコン',
      '聲帶',
      '清音・濁音・半濁音',
      '聲帶不振動',
      'いっぽん',
      'さんぼん',
      'バス',
    ]) {
      expect(html).toContain(token);
    }
  });
});
