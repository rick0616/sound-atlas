import { createElement as h } from 'react';
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { WordPanelProvider } from '../../components/WordPanel';
import { languages } from '../../core/registry';
import { japanese } from '../ja';
import { GRAMMAR_JA } from '../ja/grammar';
import { expectUniqueIds, isCleanSentence } from '../ja/testKit';
import { korean } from '../ko';
import { GRAMMAR as GRAMMAR_KO } from '../ko/grammar';
import GrammarCompareTopic from './GrammarCompareTopic';
import { GRAMMAR_COMPARE, KIND_LABEL, type CompareKind } from './grammarCompare';

const HAS_HANGUL = /[가-힣]/u;
const HAS_KANA = /[ぁ-ゖァ-ヺ]/u;

describe('Japanese–Korean grammar comparison topic data', () => {
  it('has 25 to 35 entries with unique ids, valid kinds, and at least 5 per kind', () => {
    expect(GRAMMAR_COMPARE.length).toBeGreaterThanOrEqual(25);
    expect(GRAMMAR_COMPARE.length).toBeLessThanOrEqual(35);

    expectUniqueIds(GRAMMAR_COMPARE, 'grammar-compare');

    for (const item of GRAMMAR_COMPARE) {
      expect(item.kind in KIND_LABEL, `invalid kind: ${item.kind}`).toBe(true);
    }

    for (const kind of Object.keys(KIND_LABEL) as CompareKind[]) {
      const count = GRAMMAR_COMPARE.filter((item) => item.kind === kind).length;
      expect(count, `kind ${kind} count`).toBeGreaterThanOrEqual(5);
    }
  });

  it('links only to existing ja/ko grammar point ids and valid topic/tool routes', () => {
    const jaIds = new Set(GRAMMAR_JA.map((g) => g.id));
    const koIds = new Set(GRAMMAR_KO.map((g) => g.id));
    const validRoutes = new Set([
      '/ja/tools',
      '/ko/tools',
      ...japanese.tools.map((t) => `/ja/tools?tab=${t.id}`),
      ...japanese.articles.map((a) => `/ja/topics/${a.id}`),
      ...korean.articles.map((a) => `/ko/topics/${a.id}`),
    ]);

    for (const item of GRAMMAR_COMPARE) {
      const linkedCount = (item.jaGrammar?.length ?? 0) + (item.koGrammar?.length ?? 0);
      expect(linkedCount, `${item.id} should link to at least one grammar point`).toBeGreaterThan(0);

      if (item.jaGrammar) {
        expect(new Set(item.jaGrammar).size, `${item.id} duplicate jaGrammar ids`).toBe(item.jaGrammar.length);
        for (const id of item.jaGrammar) {
          expect(jaIds.has(id), `${item.id} unknown jaGrammar id: ${id}`).toBe(true);
        }
      }

      if (item.koGrammar) {
        expect(new Set(item.koGrammar).size, `${item.id} duplicate koGrammar ids`).toBe(item.koGrammar.length);
        for (const id of item.koGrammar) {
          expect(koIds.has(id), `${item.id} unknown koGrammar id: ${id}`).toBe(true);
        }
      }

      for (const topic of item.topics ?? []) {
        expect(topic.label.trim().length, `${item.id} empty topic label`).toBeGreaterThan(0);
        expect(validRoutes.has(topic.to), `${item.id} invalid topic route: ${topic.to}`).toBe(true);
      }
    }
  });

  it('keeps Japanese sentences clean, Korean sentences Hangul-only (no kana), and required text non-empty', () => {
    for (const item of GRAMMAR_COMPARE) {
      expect(item.title.trim().length, `${item.id} empty title`).toBeGreaterThan(0);
      expect(item.ja.pattern.trim().length, `${item.id} empty ja.pattern`).toBeGreaterThan(0);
      expect(item.ko.pattern.trim().length, `${item.id} empty ko.pattern`).toBeGreaterThan(0);

      expect(
        isCleanSentence(item.ja.example.text),
        `${item.id} non-clean ja example: ${item.ja.example.text}`,
      ).toBe(true);
      expect(item.ja.example.zh.trim().length, `${item.id} empty ja.example.zh`).toBeGreaterThan(0);

      expect(item.ko.example.text.trim().length, `${item.id} empty ko example`).toBeGreaterThan(0);
      expect(HAS_HANGUL.test(item.ko.example.text), `${item.id} ko example missing Hangul`).toBe(true);
      expect(HAS_KANA.test(item.ko.example.text), `${item.id} ko example contains Japanese kana`).toBe(false);
      expect(item.ko.example.zh.trim().length, `${item.id} empty ko.example.zh`).toBeGreaterThan(0);

      expect(item.note.trim().length, `${item.id} empty note`).toBeGreaterThan(0);
      if (item.kind === 'trap') {
        expect(item.note, `${item.id} trap note should show wrong transfer example with ×`).toContain('×');
      }
    }
  });

  it('registers grammar-compare in both japanese and korean modules and renders cleanly', () => {
    for (const mod of [japanese, korean]) {
      expect(languages).toContain(mod);
      const article = mod.articles.find((a) => a.id === 'grammar-compare');
      expect(article, `${mod.code} missing grammar-compare article`).toBeDefined();
      expect(article?.title).toBe('日韓文法比較');
      expect(article?.native).toBe('문법 비교 · 文法比較');
      expect(article?.summary, `${mod.code} summary count`).toContain(`收錄 ${GRAMMAR_COMPARE.length} 組`);

      const html = renderToString(
        h(
          MemoryRouter,
          null,
          h(WordPanelProvider, null, h(GrammarCompareTopic, { lang: mod })),
        ),
      );
      for (const token of [
        '可以直接套用',
        '形似但會套錯',
        '日文有、韓文沒有',
        '韓文有、日文沒有',
        '主語 + 受詞 + 動詞',
        '주어 + 목적어 + 동사',
        '/ja/grammar/wa-ga',
        '/ko/grammar/topic-eun-neun',
        '/ja/grammar/te-iru',
        '/ko/grammar/condition-myeon',
        '/ja/topics/keigo',
        '/ko/topics/speech-levels',
      ]) {
        expect(html).toContain(token);
      }
    }
  });
});
