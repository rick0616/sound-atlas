import { createElement as h } from 'react';
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { WordPanelProvider } from '../../../components/WordPanel';
import { japanese } from '../index';
import { morae } from '../kana';
import { expectHeadword, expectUniqueIds, isCleanSentence, isKana } from '../testKit';
import OnomatopoeiaTopic from './OnomatopoeiaTopic';
import {
  FORM_LABEL,
  KIND_LABEL,
  KO_JA_FEATURED_IDS,
  KO_JA_MECHANISMS,
  ONOMATOPOEIA,
  SENSE_LABEL,
  USAGE_PATTERNS,
  VOICING_CONTRASTS,
  VOICING_EXCEPTIONS,
  type OnomatopoeiaForm,
  type OnomatopoeiaKind,
  type OnomatopoeiaSense,
} from './onomatopoeia';

const stripVoicing = (s: string) => s.normalize('NFD').replace(/[\u3099\u309A]/g, '');
const PURE_HANGUL = /^[가-힣]+$/;

describe('Japanese onomatopoeia topic data', () => {
  it('has 45 to 60 entries with unique ids, valid labels, and enough coverage per sense and form', () => {
    expect(ONOMATOPOEIA.length).toBeGreaterThanOrEqual(45);
    expect(ONOMATOPOEIA.length).toBeLessThanOrEqual(60);

    expectUniqueIds(ONOMATOPOEIA, 'onomatopoeia');
    expectUniqueIds(VOICING_CONTRASTS, 'voicing contrast');
    expectUniqueIds(USAGE_PATTERNS, 'usage pattern');

    for (const item of ONOMATOPOEIA) {
      expect(item.kind in KIND_LABEL, `invalid kind: ${item.kind}`).toBe(true);
      expect(item.sense in SENSE_LABEL, `invalid sense: ${item.sense}`).toBe(true);
      expect(item.form in FORM_LABEL, `invalid form: ${item.form}`).toBe(true);
      expect(item.gloss.trim().length, `${item.id} gloss`).toBeGreaterThan(0);
    }

    for (const sense of Object.keys(SENSE_LABEL) as OnomatopoeiaSense[]) {
      const count = ONOMATOPOEIA.filter((item) => item.sense === sense).length;
      expect(count, `sense ${sense} count`).toBeGreaterThanOrEqual(4);
    }

    for (const form of Object.keys(FORM_LABEL) as OnomatopoeiaForm[]) {
      const count = ONOMATOPOEIA.filter((item) => item.form === form).length;
      expect(count, `form ${form} count`).toBeGreaterThanOrEqual(4);
    }

    for (const kind of Object.keys(KIND_LABEL) as OnomatopoeiaKind[]) {
      const count = ONOMATOPOEIA.filter((item) => item.kind === kind).length;
      expect(count, `kind ${kind} count`).toBeGreaterThanOrEqual(4);
    }
  });

  it('keeps headwords and kana readings clean and matching their declared form shape', () => {
    for (const item of ONOMATOPOEIA) {
      expectHeadword(item.text, item.kana, `onomatopoeia ${item.id}`);
      expect(isKana(item.kana), `${item.id} kana must be pure hiragana: ${item.kana}`).toBe(true);

      const ms = morae(item.kana);
      switch (item.form) {
        case 'abab':
          expect(
            ms.length === 4 && ms[0] === ms[2] && ms[1] === ms[3],
            `${item.id} (${item.kana}) is not ABAB`,
          ).toBe(true);
          break;
        case 'a-tsu-b-ri':
          expect(
            ms.length === 4 && ms[1] === 'っ' && ms[3] === 'り',
            `${item.id} (${item.kana}) is not AっBり`,
          ).toBe(true);
          break;
        case 'a-n-b-ri':
          expect(
            ms.length === 4 && ms[1] === 'ん' && ms[3] === 'り',
            `${item.id} (${item.kana}) is not AんBり`,
          ).toBe(true);
          break;
        case 'ab-tsu':
          expect(
            ms.length === 3 && ms[0] !== 'っ' && ms[1] !== 'っ' && ms[2] === 'っ',
            `${item.id} (${item.kana}) is not ABっ`,
          ).toBe(true);
          break;
        case 'a-long':
          expect(
            ms[1] === 'ー' && ms[0] !== 'ー' && (ms.length === 2 || (ms.length === 3 && (ms[2] === 'っ' || ms[2] === 'ん'))),
            `${item.id} (${item.kana}) is not Aー`,
          ).toBe(true);
          break;
      }
    }

    for (const ex of VOICING_EXCEPTIONS) {
      expectHeadword(ex.text, ex.kana, `voicing exception ${ex.text}`);
    }

    for (const row of KO_JA_MECHANISMS) {
      for (const ex of row.jaExamples) {
        expectHeadword(ex.text, ex.kana, `ko-ja mechanism ${ex.text}`);
      }
      for (const ex of row.koExamples) {
        expect(PURE_HANGUL.test(ex.text), `non-Hangul ko example: ${ex.text}`).toBe(true);
      }
    }
  });

  it('has at least 8 voicing contrast pairs, both in ONOMATOPOEIA and differing only by voicing', () => {
    expect(VOICING_CONTRASTS.length).toBeGreaterThanOrEqual(8);
    const byText = new Map(ONOMATOPOEIA.map((item) => [item.text, item]));

    for (const pair of VOICING_CONTRASTS) {
      for (const side of [pair.light, pair.heavy]) {
        expectHeadword(side.text, side.kana, `contrast ${pair.id}`);
        const entry = byText.get(side.text);
        expect(entry, `${pair.id} missing word ${side.text} in ONOMATOPOEIA`).toBeDefined();
        expect(entry?.kana).toBe(side.kana);
        expect(isCleanSentence(side.example), `${pair.id} dirty sentence: ${side.example}`).toBe(true);
        expect(side.example, `${pair.id} example omits ${side.text}`).toContain(side.text);
        expect(side.gloss.trim().length).toBeGreaterThan(0);
      }
      expect(pair.light.kana).not.toBe(pair.heavy.kana);
      expect(
        stripVoicing(pair.light.kana),
        `${pair.id}: ${pair.light.kana} vs ${pair.heavy.kana} differ by more than voicing`,
      ).toBe(stripVoicing(pair.heavy.kana));
      expect(pair.heavy.kana.normalize('NFD').includes('\u3099'), `${pair.id} heavy form has no dakuten`).toBe(true);
    }
  });

  it('has 2 clean example sentences per item containing the word', () => {
    for (const item of ONOMATOPOEIA) {
      expect(item.examples.length).toBe(2);
      for (const ex of item.examples) {
        expect(isCleanSentence(ex.text), `${item.id} non-clean sentence: ${ex.text}`).toBe(true);
        expect(ex.text, `${item.id} example missing ${item.text}`).toContain(item.text);
        expect(ex.gloss.trim().length, `${item.id} empty gloss`).toBeGreaterThan(0);
      }
    }

    for (const u of USAGE_PATTERNS) {
      for (const ex of u.examples) {
        expect(isCleanSentence(ex.text), `usage ${u.id} non-clean sentence: ${ex.text}`).toBe(true);
        expect(ex.gloss.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('provides at least 10 clean Hangul Korean equivalents including key pairs', () => {
    const withKo = ONOMATOPOEIA.filter((item) => item.ko !== undefined);
    expect(withKo.length).toBeGreaterThanOrEqual(10);

    for (const item of withKo) {
      expect(PURE_HANGUL.test(item.ko!), `${item.id} ko must be Hangul: ${item.ko}`).toBe(true);
    }

    const byText = new Map(ONOMATOPOEIA.map((item) => [item.text, item]));
    expect(byText.get('もちもち')?.ko).toBe('쫄깃쫄깃');
    expect(byText.get('ふわふわ')?.ko).toBe('폭신폭신');
    expect(byText.get('ドキドキ')?.ko).toBe('두근두근');

    for (const id of KO_JA_FEATURED_IDS) {
      const found = ONOMATOPOEIA.find((item) => item.id === id);
      expect(found?.ko, `featured id ${id} missing ko`).toBeTruthy();
    }
  });

  it('registers onomatopoeia in japanese module and renders cleanly', () => {
    const article = japanese.articles.find((a) => a.id === 'onomatopoeia');
    expect(article).toBeDefined();
    expect(article?.title).toBe('擬聲擬態語');
    expect(article?.native).toBe('オノマトペ');

    const html = renderToString(
      h(
        MemoryRouter,
        null,
        h(WordPanelProvider, null, h(OnomatopoeiaTopic, { lang: japanese })),
      ),
    );
    for (const token of ['もちもち', 'ころころ', 'ごろごろ', '쫄깃쫄깃', '폭신폭신', '두근두근', '/ko/topics/reduplicated', 'ぴったり合う']) {
      expect(html).toContain(token);
    }
  });
});
