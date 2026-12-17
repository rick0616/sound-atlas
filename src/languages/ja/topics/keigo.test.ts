import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { WordPanelProvider } from '../../../components/WordPanel';
import { getLanguage } from '../../../core/registry';
import { expectHeadword, expectUniqueIds, isCleanSentence, isKana } from '../testKit';
import KeigoTopic from './KeigoTopic';
import {
  KEIGO_FORMULAS,
  KEIGO_TYPES,
  KEIGO_VERBS,
  LEVEL_COMPARE,
  PITFALLS,
  SCENARIOS,
  VERB_CATEGORY_LABEL,
  type JaSentence,
  type VerbCategory,
} from './keigo';

const HAS_HANGUL = /[가-힣]/;
const HAS_KANA = /[ぁ-ゖァ-ヺー]/;
const HAS_KANJI = /\p{Script=Han}|々/u;
const CLEAN_KO_WORD = /^[가-힣 ]+$/;

function expectCleanJaSentence(s: JaSentence, what: string) {
  expect(isCleanSentence(s.text), `${what} text not clean: ${s.text}`).toBe(true);
  expect(isCleanSentence(s.kana), `${what} kana not clean: ${s.kana}`).toBe(true);
  expect(HAS_KANJI.test(s.kana), `${what} kana must not contain kanji: ${s.kana}`).toBe(false);
  expect(s.gloss.trim().length, `${what} gloss empty`).toBeGreaterThan(0);
}

function expectKoreanText(text: string, what: string) {
  expect(HAS_HANGUL.test(text), `${what} must contain Hangul: ${text}`).toBe(true);
  expect(HAS_KANA.test(text), `${what} must not contain Japanese kana: ${text}`).toBe(false);
}

describe('Japanese keigo topic data', () => {
  it('has unique ids across all collections', () => {
    expectUniqueIds(KEIGO_TYPES, 'keigo type');
    expectUniqueIds(KEIGO_VERBS, 'keigo verb');
    expectUniqueIds(KEIGO_FORMULAS, 'keigo formula');
    expectUniqueIds(LEVEL_COMPARE, 'level compare row');
    expectUniqueIds(SCENARIOS, 'keigo scenario');
    expectUniqueIds(PITFALLS, 'keigo pitfall');
  });

  it('meets minimum item counts and category distribution', () => {
    expect(KEIGO_TYPES.length).toBe(4);
    expect(KEIGO_VERBS.length).toBeGreaterThanOrEqual(15);
    expect(KEIGO_FORMULAS.length).toBeGreaterThanOrEqual(4);
    expect(LEVEL_COMPARE.length).toBeGreaterThanOrEqual(6);
    expect(SCENARIOS.length).toBeGreaterThanOrEqual(8);
    expect(SCENARIOS.length).toBeLessThanOrEqual(12);
    expect(PITFALLS.length).toBeGreaterThanOrEqual(3);

    for (const cat of Object.keys(VERB_CATEGORY_LABEL) as VerbCategory[]) {
      const items = KEIGO_VERBS.filter((v) => v.category === cat);
      expect(items.length, `verb category ${cat} too few`).toBeGreaterThanOrEqual(2);
    }

    for (const v of KEIGO_VERBS) {
      expect(v.category in VERB_CATEGORY_LABEL, `invalid verb category: ${v.category}`).toBe(true);
      if (v.category === 'both') {
        expect(v.sonkeigo.length, `${v.id} missing sonkeigo`).toBeGreaterThan(0);
        expect(v.kenjougo.length, `${v.id} missing kenjougo`).toBeGreaterThan(0);
      } else if (v.category === 'sonkeigo') {
        expect(v.sonkeigo.length, `${v.id} missing sonkeigo`).toBeGreaterThan(0);
        expect(v.kenjougo.length, `${v.id} should not have kenjougo`).toBe(0);
      } else {
        expect(v.kenjougo.length, `${v.id} missing kenjougo`).toBeGreaterThan(0);
        expect(v.sonkeigo.length, `${v.id} should not have sonkeigo`).toBe(0);
      }
    }

    for (const f of KEIGO_FORMULAS) {
      expect(f.examples.length, `formula ${f.id} needs >= 2 examples`).toBeGreaterThanOrEqual(2);
      expect(f.pattern.trim().length).toBeGreaterThan(0);
      expect(f.usage.trim().length).toBeGreaterThan(0);
    }
  });

  it('keeps all clickable Japanese words clean with hiragana kana readings', () => {
    for (const t of KEIGO_TYPES) {
      expect(isKana(t.kana), `type ${t.id} kana`).toBe(true);
      for (const w of t.examples) {
        expectHeadword(w.text, w.kana, `type ${t.id}`);
        expect(isKana(w.kana)).toBe(true);
      }
    }

    for (const v of KEIGO_VERBS) {
      for (const w of [...v.plain, ...v.sonkeigo, ...v.kenjougo]) {
        expectHeadword(w.text, w.kana, `verb ${v.id}`);
        expect(isKana(w.kana)).toBe(true);
      }
    }

    for (const f of KEIGO_FORMULAS) {
      for (const ex of f.examples) {
        expectHeadword(ex.base.text, ex.base.kana, `formula ${f.id} base`);
        expectHeadword(ex.derived.text, ex.derived.kana, `formula ${f.id} derived`);
        expect(isKana(ex.base.kana)).toBe(true);
        expect(isKana(ex.derived.kana)).toBe(true);
        expect(ex.gloss.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('keeps all Japanese example sentences clean with pure-kana readings', () => {
    for (const v of KEIGO_VERBS) {
      expectCleanJaSentence(v.example, `verb ${v.id}`);
    }

    for (const f of KEIGO_FORMULAS) {
      expectCleanJaSentence(f.sentence, `formula ${f.id}`);
    }

    for (const row of LEVEL_COMPARE) {
      for (const [lvl, cell] of [
        ['plain', row.plain],
        ['teinei', row.teinei],
        ['sonkei', row.sonkei],
        ['kenjou', row.kenjou],
      ] as const) {
        expect(isCleanSentence(cell.text), `compare ${row.id}.${lvl} text: ${cell.text}`).toBe(true);
        expect(isCleanSentence(cell.kana), `compare ${row.id}.${lvl} kana: ${cell.kana}`).toBe(true);
        expect(HAS_KANJI.test(cell.kana), `compare ${row.id}.${lvl} kana has kanji: ${cell.kana}`).toBe(false);
      }
    }

    for (const s of SCENARIOS) {
      expect(s.examples.length, `scenario ${s.id} examples`).toBeGreaterThanOrEqual(2);
      for (const ex of s.examples) {
        expectCleanJaSentence(ex, `scenario ${s.id}`);
      }
    }
  });

  it('keeps Korean comparison fields in Hangul without Japanese kana and covers >= 3 koDiffers scenarios', () => {
    for (const t of KEIGO_TYPES) {
      expectKoreanText(t.koEquivalent, `type ${t.id} koEquivalent`);
      expectKoreanText(t.koCompare, `type ${t.id} koCompare`);
    }

    for (const v of KEIGO_VERBS) {
      for (const kw of [...(v.koHonorific ?? []), ...(v.koHumble ?? []), ...v.koPlain]) {
        expectKoreanText(kw, `verb ${v.id} ko word`);
        expect(CLEAN_KO_WORD.test(kw), `verb ${v.id} clickable ko word not clean: ${kw}`).toBe(true);
      }
    }

    for (const row of LEVEL_COMPARE) {
      for (const koCell of [row.koBanmal, row.koHaeyo, row.koFormalHonorific, row.koFormalSelf]) {
        expectKoreanText(koCell, `compare ${row.id} ko`);
      }
    }

    const differs = SCENARIOS.filter((s) => s.koDiffers);
    expect(differs.length).toBeGreaterThanOrEqual(3);

    for (const s of SCENARIOS) {
      expect(s.label.trim().length).toBeGreaterThan(0);
      expect(s.who.trim().length).toBeGreaterThan(0);
      expect(s.recommended.trim().length).toBeGreaterThan(0);
      expect(s.why.trim().length).toBeGreaterThan(0);
      expect(s.caution.trim().length).toBeGreaterThan(0);
      expectKoreanText(s.koCompare, `scenario ${s.id} koCompare`);
      expect(s.koExamples.length, `scenario ${s.id} koExamples`).toBeGreaterThanOrEqual(2);
      for (const kex of s.koExamples) {
        expectKoreanText(kex.text, `scenario ${s.id} koExample`);
        expect(kex.gloss.trim().length).toBeGreaterThan(0);
      }
    }

    for (const pf of PITFALLS) {
      expect(pf.title.trim().length).toBeGreaterThan(0);
      expect(pf.body.trim().length).toBeGreaterThan(0);
    }
  });

  it('registers in Japanese module and renders with Korean speech-levels link', () => {
    const ja = getLanguage('ja');
    expect(ja).toBeDefined();
    expect(ja!.articles.some((a) => a.id === 'keigo')).toBe(true);

    const html = renderToString(
      createElement(MemoryRouter, {
        initialEntries: ['/ja/topics/keigo'],
        children: createElement(WordPanelProvider, {
          children: createElement(KeigoTopic, { lang: ja! }),
        }),
      }),
    );

    for (const token of [
      '/ko/topics/speech-levels',
      'いらっしゃる',
      '召し上がる',
      '拝見する',
      'おっしゃる',
      '差し上げる',
      'お読みになる',
      '二重敬語',
      '계시다',
      '압존법',
    ]) {
      expect(html).toContain(token);
    }
  });
});
