import { createElement as h } from 'react';
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { WordPanelProvider } from '../../../components/WordPanel';
import { analyzeKorean } from '../../ko/pronounce';
import { japanese } from '../index';
import { toHiragana } from '../kana';
import { analyzeJapanese } from '../pronounce';
import { expectHeadword, expectUniqueIds, isKana, isKatakana } from '../testKit';
import LoanwordsTopic from './LoanwordsTopic';
import {
  ABBREVIATIONS,
  LOANWORD_RULES,
  RULE_QUIZ_ITEMS,
  WASEI_CATEGORY_LABEL,
  WASEI_EIGO,
  type WaseiCategory,
} from './loanwords';

const ASCII_EN = /^[A-Za-z -]+$/;
const PURE_HANGUL = /^[가-힣]+$/;

describe('Japanese loanwords & wasei-eigo topic data', () => {
  it('has 10–14 transcription rules (4–6 examples each), 8–12 abbreviations, and 25–35 wasei-eigo items', () => {
    expect(LOANWORD_RULES.length).toBeGreaterThanOrEqual(10);
    expect(LOANWORD_RULES.length).toBeLessThanOrEqual(14);
    expectUniqueIds(LOANWORD_RULES, 'loanword rule');

    for (const rule of LOANWORD_RULES) {
      expect(rule.title.trim().length, `${rule.id} title`).toBeGreaterThan(0);
      expect(rule.cue.trim().length, `${rule.id} cue`).toBeGreaterThan(0);
      expect(rule.result.trim().length, `${rule.id} result`).toBeGreaterThan(0);
      expect(rule.note.trim().length, `${rule.id} note`).toBeGreaterThan(0);
      expect(rule.examples.length, `${rule.id} examples count`).toBeGreaterThanOrEqual(4);
      expect(rule.examples.length, `${rule.id} examples count`).toBeLessThanOrEqual(6);
      for (const item of rule.examples) {
        expect(item.gloss.trim().length, `${rule.id}:${item.text} gloss`).toBeGreaterThan(0);
      }
    }

    expect(ABBREVIATIONS.length).toBeGreaterThanOrEqual(8);
    expect(ABBREVIATIONS.length).toBeLessThanOrEqual(12);
    expectUniqueIds(ABBREVIATIONS, 'abbreviation');
    for (const abbr of ABBREVIATIONS) {
      expect(abbr.gloss.trim().length, `${abbr.id} gloss`).toBeGreaterThan(0);
      expect(abbr.note.trim().length, `${abbr.id} note`).toBeGreaterThan(0);
    }

    expect(WASEI_EIGO.length).toBeGreaterThanOrEqual(25);
    expect(WASEI_EIGO.length).toBeLessThanOrEqual(35);
    expectUniqueIds(WASEI_EIGO, 'wasei-eigo');
    for (const item of WASEI_EIGO) {
      expect(item.category in WASEI_CATEGORY_LABEL, `invalid category: ${item.category}`).toBe(true);
      expect(item.gloss.trim().length, `${item.id} gloss`).toBeGreaterThan(0);
      expect(item.note.trim().length, `${item.id} note`).toBeGreaterThan(0);
    }

    for (const cat of Object.keys(WASEI_CATEGORY_LABEL) as WaseiCategory[]) {
      const count = WASEI_EIGO.filter((item) => item.category === cat).length;
      expect(count, `category ${cat} count`).toBeGreaterThanOrEqual(4);
    }
  });

  it('has no duplicate headwords within rules quiz, abbreviations, or wasei-eigo', () => {
    const ruleTexts = new Set(RULE_QUIZ_ITEMS.map((item) => item.text));
    expect(ruleTexts.size).toBe(RULE_QUIZ_ITEMS.length);

    const abbrTexts = new Set(ABBREVIATIONS.map((item) => item.text));
    expect(abbrTexts.size).toBe(ABBREVIATIONS.length);

    const waseiTexts = new Set(WASEI_EIGO.map((item) => item.text));
    expect(waseiTexts.size).toBe(WASEI_EIGO.length);
  });

  it('keeps all Japanese headwords as clean katakana readable by the pronunciation engine', () => {
    const checkJa = (text: string, kana: string, label: string) => {
      expect(isKatakana(text), `${label} must be katakana: ${text}`).toBe(true);
      expectHeadword(text, kana, label);
      expect(isKana(kana), `${label} kana must be hiragana: ${kana}`).toBe(true);
      expect(kana, `${label} kana mismatch for ${text}`).toBe(toHiragana(text));
      const analyzed = analyzeJapanese(text);
      expect(analyzed.unread, `${label} ${text} has unread chars: ${analyzed.unread}`).toBeUndefined();
      expect(analyzed.output.length, `${label} ${text} output empty`).toBeGreaterThan(0);
      const hira = analyzeJapanese(toHiragana(text));
      expect(hira.unread, `${label} ${toHiragana(text)} (hiragana) has unread chars: ${hira.unread}`).toBeUndefined();
      expect(hira.output.length, `${label} ${toHiragana(text)} (hiragana) output empty`).toBeGreaterThan(0);
    };

    for (const rule of LOANWORD_RULES) {
      for (const item of rule.examples) {
        checkJa(item.text, item.kana, `rule ${rule.id}`);
      }
    }

    for (const abbr of ABBREVIATIONS) {
      checkJa(abbr.text, abbr.kana, `abbr ${abbr.id}`);
      checkJa(abbr.full, abbr.fullKana, `abbr full ${abbr.id}`);
    }

    for (const item of WASEI_EIGO) {
      checkJa(item.text, item.kana, `wasei ${item.id}`);
    }
  });

  it('keeps English fields strictly ASCII letters, spaces, and hyphens', () => {
    const checkEn = (s: string, label: string) => {
      expect(s.trim(), `${label} leading/trailing whitespace: "${s}"`).toBe(s);
      expect(s.length, `${label} empty`).toBeGreaterThan(0);
      expect(ASCII_EN.test(s), `${label} non-ASCII English: "${s}"`).toBe(true);
    };

    for (const rule of LOANWORD_RULES) {
      for (const item of rule.examples) {
        checkEn(item.en, `rule ${rule.id} ${item.text}`);
      }
    }

    for (const abbr of ABBREVIATIONS) {
      checkEn(abbr.en, `abbr ${abbr.id}`);
    }

    for (const item of WASEI_EIGO) {
      checkEn(item.looksLike, `wasei ${item.id} looksLike`);
      checkEn(item.actual, `wasei ${item.id} actual`);
      expect(item.looksLike.toLowerCase()).not.toBe(item.actual.toLowerCase());
    }
  });

  it('validates Korean equivalents as clean Hangul with at least 6 shared wasei-eigo terms', () => {
    for (const abbr of ABBREVIATIONS) {
      expect(PURE_HANGUL.test(abbr.ko), `abbr ${abbr.id} non-Hangul ko: ${abbr.ko}`).toBe(true);
      expect(analyzeKorean(abbr.ko).output.length, `abbr ${abbr.id} ko analyze`).toBeGreaterThan(0);
    }

    const koSameItems = WASEI_EIGO.filter((item) => item.koSame);
    expect(koSameItems.length).toBeGreaterThanOrEqual(6);

    for (const item of WASEI_EIGO) {
      if (item.koSame) {
        expect(item.ko, `wasei ${item.id} has koSame=true without ko`).toBeTruthy();
      }
      if (item.ko !== undefined) {
        expect(PURE_HANGUL.test(item.ko), `wasei ${item.id} non-Hangul ko: ${item.ko}`).toBe(true);
        expect(analyzeKorean(item.ko).output.length, `wasei ${item.id} ko analyze`).toBeGreaterThan(0);
      }
    }
  });

  it('covers key words highlighted in the AG-7 specification', () => {
    const ruleWords = new Set(LOANWORD_RULES.flatMap((r) => r.examples.map((e) => e.text)));
    for (const word of ['コーヒー', 'コンピューター', 'ベッド', 'テスト', 'サンキュー', 'バッグ', 'キック', 'コピー', 'パーティー']) {
      expect(ruleWords.has(word), `missing rule word ${word}`).toBe(true);
    }

    const abbrWords = new Set(ABBREVIATIONS.map((a) => a.text));
    for (const word of ['パソコン', 'エアコン', 'スマホ', 'コンビニ', 'リモコン', 'デパート', 'アニメ']) {
      expect(abbrWords.has(word), `missing abbreviation ${word}`).toBe(true);
    }

    const waseiWords = new Set(WASEI_EIGO.map((w) => w.text));
    for (const word of [
      'サラリーマン',
      'ノートパソコン',
      'マンション',
      'コンセント',
      'ガソリンスタンド',
      'ワンピース',
      'ホッチキス',
      'シャープペンシル',
      'バイク',
      'クーラー',
      'フライドポテト',
      'オーダーメイド',
      'ペットボトル',
      'サイン',
      'ナイーブ',
      'テンション',
    ]) {
      expect(waseiWords.has(word), `missing wasei-eigo ${word}`).toBe(true);
    }
  });

  it('registers loanwords in japanese module and renders cleanly', () => {
    const article = japanese.articles.find((a) => a.id === 'loanwords');
    expect(article).toBeDefined();
    expect(article?.title).toBe('外來語與和製英語');
    expect(article?.native).toBe('カタカナ語・和製英語');

    const html = renderToString(
      h(
        MemoryRouter,
        null,
        h(WordPanelProvider, null, h(LoanwordsTopic, { lang: japanese })),
      ),
    );
    for (const token of [
      'コーヒー',
      'コンピューター',
      'パソコン',
      '편의점',
      'サラリーマン',
      '샐러리맨',
      'ホッチキス',
      '호치키스',
      '揭曉英文與規則',
    ]) {
      expect(html).toContain(token);
    }
  });
});
