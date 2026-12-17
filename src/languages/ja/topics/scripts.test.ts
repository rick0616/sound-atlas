import fs from 'node:fs';
import path from 'node:path';
import { createElement as h } from 'react';
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { WordPanelProvider } from '../../../components/WordPanel';
import { sinoIssue } from '../../ko/sino';
import { expectHeadword as expectKoHeadword, isCleanKorean } from '../../ko/topics/testKit';
import { japanese } from '../index';
import { toHiragana } from '../kana';
import { analyzeJapanese } from '../pronounce';
import {
  expectHeadword,
  expectUniqueIds,
  isCleanSentence,
  isCleanWritten,
  isKana,
  isKatakana,
} from '../testKit';
import ScriptsTopic from './ScriptsTopic';
import {
  DEMO_SENTENCE,
  KOKUJI,
  RULES,
  SCRIPT_KIND_LABEL,
  WASEI_KANGO,
  WASEI_ORIGIN_LABEL,
  type ScriptKind,
} from './scripts';

const DATA_DIR = path.resolve(process.cwd(), 'public/data');
const HANJA_CHAR = /^\p{Script=Han}$/u;

const loadKoHanjaChars = () => {
  const raw = fs.readFileSync(path.join(DATA_DIR, 'ko-hanja-chars.txt'), 'utf8');
  return new Set(
    raw
      .split(/\r?\n/)
      .filter((line) => line.trim().length > 0)
      .map((line) => line.split('\t')[0]),
  );
};

const loadKoHanjaWords = () => {
  const raw = fs.readFileSync(path.join(DATA_DIR, 'ko-hanja-words.txt'), 'utf8');
  const map = new Map<string, Set<string>>();
  for (const line of raw.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const [hangul, hanja] = line.split('\t');
    if (!hangul || !hanja) continue;
    let set = map.get(hangul);
    if (!set) {
      set = new Set();
      map.set(hangul, set);
    }
    set.add(hanja);
  }
  return map;
};

const SHINJITAI_TO_TRAD: Record<string, string> = {
  学: '學',
  経: '經',
  済: '濟',
  会: '會',
  観: '觀',
  国: '國',
  図: '圖',
};

const toTraditional = (s: string) => [...s].map((ch) => SHINJITAI_TO_TRAD[ch] ?? ch).join('');

describe('Japanese scripts usage topic (AG-10)', () => {
  const koHanjaChars = loadKoHanjaChars();
  const koHanjaWords = loadKoHanjaWords();

  it('has 20–30 rules with unique ids, valid kinds, and at least 3 rules per kind', () => {
    expect(RULES.length).toBeGreaterThanOrEqual(20);
    expect(RULES.length).toBeLessThanOrEqual(30);
    expectUniqueIds(RULES, 'script rule');

    for (const rule of RULES) {
      expect(rule.kind in SCRIPT_KIND_LABEL, `invalid kind: ${rule.kind}`).toBe(true);
      expect(rule.title.trim().length, `${rule.id} title`).toBeGreaterThan(0);
      expect(rule.body.trim().length, `${rule.id} body`).toBeGreaterThan(0);
      expect(rule.examples.length, `${rule.id} examples count`).toBeGreaterThanOrEqual(3);
    }

    for (const kind of Object.keys(SCRIPT_KIND_LABEL) as ScriptKind[]) {
      const count = RULES.filter((r) => r.kind === kind).length;
      expect(count, `kind ${kind} count`).toBeGreaterThanOrEqual(3);
    }
  });

  it('keeps all rule examples and sentences clean, script-consistent, and readable by the analyser', () => {
    for (const rule of RULES) {
      for (const ex of rule.examples) {
        expectHeadword(ex.text, ex.kana, `${rule.id} example`);
        expect(ex.gloss.trim().length, `${rule.id}:${ex.text} gloss`).toBeGreaterThan(0);

        const analyzed = analyzeJapanese(ex.kana);
        expect(analyzed.unread, `${rule.id}:${ex.text} kana unread`).toBeUndefined();
        expect(analyzed.output.length, `${rule.id}:${ex.text} empty output`).toBeGreaterThan(0);
        expect(analyzed.phonetic?.length ?? 0, `${rule.id}:${ex.text} empty IPA`).toBeGreaterThan(0);

        if (ex.alt !== undefined) {
          expect(isCleanWritten(ex.alt), `${rule.id}:${ex.text} non-clean alt ${ex.alt}`).toBe(true);
        }

        if (rule.kind === 'katakana') {
          expect(isKatakana(ex.text), `${rule.id}:${ex.text} must be pure katakana`).toBe(true);
          expect(ex.kana, `${rule.id}:${ex.text} kana mismatch`).toBe(toHiragana(ex.text));
        } else if (rule.kind === 'hiragana') {
          expect(/[ァ-ヺ]/u.test(ex.text), `${rule.id}:${ex.text} must not contain katakana`).toBe(false);
        } else if (rule.kind === 'kanji') {
          expect(HANJA_CHAR.test([...ex.text].find((c) => /\p{Script=Han}/u.test(c)) ?? ''), `${rule.id}:${ex.text} should contain kanji`).toBe(true);
        } else if (rule.kind === 'kokuji') {
          const hasKokuji = [...ex.text].some((c) => HANJA_CHAR.test(c) && !koHanjaChars.has(c));
          expect(hasKokuji, `${rule.id}:${ex.text} should contain a kokuji absent from ko-hanja-chars.txt`).toBe(true);
        }
      }

      expect(isCleanSentence(rule.sentence.ja), `${rule.id} non-clean sentence: ${rule.sentence.ja}`).toBe(true);
      expect(rule.sentence.zh.trim().length, `${rule.id} empty sentence zh`).toBeGreaterThan(0);
      expect(
        rule.examples.some((ex) => rule.sentence.ja.includes(ex.text)),
        `${rule.id} sentence "${rule.sentence.ja}" missing any rule example`,
      ).toBe(true);

      const sentAnalyzed = analyzeJapanese(rule.sentence.kana);
      expect(sentAnalyzed.unread, `${rule.id} sentence kana unread`).toBeUndefined();
      expect(sentAnalyzed.output.length, `${rule.id} sentence kana empty output`).toBeGreaterThan(0);
    }
  });

  it('has 10+ kokuji characters absent from ko-hanja-chars.txt with clean words and sentences', () => {
    expect(KOKUJI.length).toBeGreaterThanOrEqual(10);
    expectUniqueIds(KOKUJI, 'kokuji');

    const chars = new Set(KOKUJI.map((item) => item.text));
    expect(chars.size).toBe(KOKUJI.length);
    for (const required of ['働', '峠', '畑', '込', '匂', '枠', '辻', '榊']) {
      expect(chars.has(required), `missing spec kokuji ${required}`).toBe(true);
    }

    for (const item of KOKUJI) {
      expect([...item.text].length, `${item.id} must be single character`).toBe(1);
      expect(HANJA_CHAR.test(item.text), `${item.id} must be Han script`).toBe(true);
      expect(
        koHanjaChars.has(item.text),
        `kokuji ${item.text} must NOT appear in ko-hanja-chars.txt`,
      ).toBe(false);

      expectHeadword(item.text, item.kana, `kokuji ${item.id}`);
      expectHeadword(item.word, item.wordKana, `kokuji word ${item.id}`);
      expect(item.word, `${item.id} word missing ${item.text}`).toContain(item.text);
      expect(item.gloss.trim().length, `${item.id} gloss`).toBeGreaterThan(0);
      expect(item.parts.trim().length, `${item.id} parts`).toBeGreaterThan(0);
      expect(item.note.trim().length, `${item.id} note`).toBeGreaterThan(0);

      for (const reading of [item.kana, item.wordKana, item.sentence.kana]) {
        const analyzed = analyzeJapanese(reading);
        expect(analyzed.unread, `${item.id} unread in ${reading}`).toBeUndefined();
        expect(analyzed.output.length, `${item.id} empty output for ${reading}`).toBeGreaterThan(0);
      }

      expect(isCleanSentence(item.sentence.ja), `${item.id} non-clean sentence: ${item.sentence.ja}`).toBe(true);
      expect(item.sentence.ja, `${item.id} sentence missing ${item.word}`).toContain(item.word);
      expect(item.sentence.zh.trim().length, `${item.id} sentence zh`).toBeGreaterThan(0);
    }
  });

  it('has 10+ wasei-kango terms with valid Korean equivalents matching Hanja length and ko-hanja-words.txt', () => {
    expect(WASEI_KANGO.length).toBeGreaterThanOrEqual(10);
    expectUniqueIds(WASEI_KANGO, 'wasei-kango');

    const jaWords = new Set(WASEI_KANGO.map((item) => item.text));
    expect(jaWords.size).toBe(WASEI_KANGO.length);
    for (const required of ['経済', '哲学', '社会', '電話', '科学']) {
      expect(jaWords.has(required), `missing spec wasei-kango ${required}`).toBe(true);
    }

    for (const item of WASEI_KANGO) {
      expect(item.origin in WASEI_ORIGIN_LABEL, `${item.id} invalid origin ${item.origin}`).toBe(true);
      expectHeadword(item.text, item.kana, `wasei-kango ${item.id}`);
      expect(item.gloss.trim().length, `${item.id} gloss`).toBeGreaterThan(0);
      expect(item.sourceTerm.trim().length, `${item.id} sourceTerm`).toBeGreaterThan(0);
      expect(item.note.trim().length, `${item.id} note`).toBeGreaterThan(0);

      expect(isCleanKorean(item.ko.hangul, false), `${item.id} non-clean Korean ${item.ko.hangul}`).toBe(true);
      expectKoHeadword(item.ko.hangul, `wasei-kango ${item.id}`, false);

      const hanjaChars = [...item.ko.hanja];
      const jaChars = [...item.text];
      const hangulSyllables = [...item.ko.hangul];
      expect(hanjaChars.length, `${item.id} ko.hanja length vs ja text length`).toBe(jaChars.length);
      expect(hangulSyllables.length, `${item.id} ko.hangul length vs ko.hanja length`).toBe(hanjaChars.length);
      expect(toTraditional(item.text), `${item.id} traditional mapping`).toBe(item.ko.hanja);

      for (const ch of hanjaChars) {
        expect(HANJA_CHAR.test(ch), `${item.id} non-Han char in ko.hanja: ${ch}`).toBe(true);
      }

      hangulSyllables.forEach((syl, idx) => {
        expect(sinoIssue(syl, idx === 0), `${item.id} invalid Sino-Korean syllable ${syl}`).toBeNull();
      });

      const dictHanja = koHanjaWords.get(item.ko.hangul);
      expect(
        dictHanja?.has(item.ko.hanja),
        `${item.id} (${item.ko.hangul}, ${item.ko.hanja}) not found in ko-hanja-words.txt`,
      ).toBe(true);

      const jaAnalyzed = analyzeJapanese(item.kana);
      expect(jaAnalyzed.unread, `${item.id} kana unread`).toBeUndefined();
      expect(jaAnalyzed.output.length, `${item.id} empty output`).toBeGreaterThan(0);

      expect(isCleanSentence(item.sentence.ja), `${item.id} non-clean sentence: ${item.sentence.ja}`).toBe(true);
      expect(item.sentence.ja, `${item.id} sentence missing ${item.text}`).toContain(item.text);
      expect(item.sentence.zh.trim().length, `${item.id} sentence zh`).toBeGreaterThan(0);

      const sentAnalyzed = analyzeJapanese(item.sentence.kana);
      expect(sentAnalyzed.unread, `${item.id} sentence kana unread`).toBeUndefined();
    }
  });

  it('has a valid three-script demo sentence and highlight words', () => {
    const joined = DEMO_SENTENCE.segments.map((s) => s.text).join('');
    expect(isCleanSentence(joined)).toBe(true);
    expect(isCleanSentence(DEMO_SENTENCE.allHiragana)).toBe(true);
    expect(isKana(DEMO_SENTENCE.allHiragana.replace(/。$/, ''))).toBe(true);

    for (const seg of DEMO_SENTENCE.segments) {
      if (seg.script === 'kanji') {
        expect([...seg.text].every((c) => HANJA_CHAR.test(c)), `demo kanji seg ${seg.text}`).toBe(true);
      } else if (seg.script === 'hiragana') {
        expect(isKana(seg.text), `demo hiragana seg ${seg.text}`).toBe(true);
      } else if (seg.script === 'katakana') {
        expect(isKatakana(seg.text), `demo katakana seg ${seg.text}`).toBe(true);
      }
    }

    for (const reading of [DEMO_SENTENCE.kana, DEMO_SENTENCE.allHiragana]) {
      const analyzed = analyzeJapanese(reading);
      expect(analyzed.unread).toBeUndefined();
      expect(analyzed.output.length).toBeGreaterThan(0);
    }

    for (const word of DEMO_SENTENCE.highlights) {
      expectHeadword(word.text, word.kana, `demo highlight ${word.text}`);
      const analyzed = analyzeJapanese(word.kana);
      expect(analyzed.unread).toBeUndefined();
    }
  });

  it('registers scripts in japanese module and renders cleanly', () => {
    const article = japanese.articles.find((a) => a.id === 'scripts');
    expect(article).toBeDefined();
    expect(article?.title).toBe('平假名・片假名・漢字的使用時機');
    expect(article?.native).toBe('表記の使い分け');
    expect(article?.summary).toContain(`${RULES.length} 條`);
    expect(article?.summary).toContain(`${KOKUJI.length} 個日本國字`);
    expect(article?.summary).toContain(`${WASEI_KANGO.length} 個和製漢語`);

    const html = renderToString(
      h(
        MemoryRouter,
        null,
        h(WordPanelProvider, null, h(ScriptsTopic, { lang: japanese })),
      ),
    );
    for (const token of [
      'カフェ',
      'こと',
      'ワンワン',
      '働',
      '峠',
      '哲学',
      '철학',
      '酸素',
      '산소',
      '腺',
      '一句話看懂三種文字分工',
    ]) {
      expect(html).toContain(token);
    }
  });
});
