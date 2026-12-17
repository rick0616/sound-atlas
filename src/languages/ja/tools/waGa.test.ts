import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { WordPanelProvider } from '../../../components/WordPanel';
import Tools from '../../../pages/Tools';
import { expectUniqueIds, isCleanSentence } from '../testKit';
import { WA_GA_CATEGORY_LABEL, WA_GA_QUESTIONS, fullSentence, type WaGaCategory } from './waGa';

if (typeof globalThis.localStorage === 'undefined') {
  const store = new Map<string, string>();
  Object.assign(globalThis, {
    location: { origin: 'http://localhost' },
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    },
  });
}

describe('Japanese は／が tool data', () => {
  it('has 15 to 25 questions with unique ids', () => {
    expect(WA_GA_QUESTIONS.length).toBeGreaterThanOrEqual(15);
    expect(WA_GA_QUESTIONS.length).toBeLessThanOrEqual(25);
    expectUniqueIds(WA_GA_QUESTIONS, 'waGa');
  });

  it('uses only は or が as answers, with both well represented', () => {
    for (const q of WA_GA_QUESTIONS) {
      expect(q.answer === 'は' || q.answer === 'が', `${q.id} answer`).toBe(true);
    }
    const waCount = WA_GA_QUESTIONS.filter((q) => q.answer === 'は').length;
    const gaCount = WA_GA_QUESTIONS.filter((q) => q.answer === 'が').length;
    expect(waCount).toBeGreaterThanOrEqual(5);
    expect(gaCount).toBeGreaterThanOrEqual(5);
  });

  it('has clean Japanese sentences, non-empty explanations, and Korean comparisons', () => {
    for (const q of WA_GA_QUESTIONS) {
      const sentence = fullSentence(q);
      expect(isCleanSentence(sentence), `${q.id} clean sentence: ${sentence}`).toBe(true);
      expect(q.context.trim().length, `${q.id} context`).toBeGreaterThan(0);
      expect(q.gloss.trim().length, `${q.id} gloss`).toBeGreaterThan(0);
      expect(q.reason.trim().length, `${q.id} reason`).toBeGreaterThan(0);
      expect(q.ko.trim().length, `${q.id} ko`).toBeGreaterThan(0);
      expect(q.koNote.trim().length, `${q.id} koNote`).toBeGreaterThan(0);
      expect(/[가-힣]/.test(q.ko), `${q.id} ko contains Hangul: ${q.ko}`).toBe(true);
    }
  });

  it('has at least 2 questions for every rule category', () => {
    for (const cat of Object.keys(WA_GA_CATEGORY_LABEL) as WaGaCategory[]) {
      const count = WA_GA_QUESTIONS.filter((q) => q.category === cat).length;
      expect(count, `category ${cat}`).toBeGreaterThanOrEqual(2);
    }
  });

  it('renders /ja/tools without crashing and shows both tools', () => {
    const html = renderToString(
      createElement(
        MemoryRouter,
        { initialEntries: ['/ja/tools'] },
        createElement(
          WordPanelProvider,
          null,
          createElement(
            Routes,
            null,
            createElement(Route, { path: ':lang/tools', element: createElement(Tools) }),
          ),
        ),
      ),
    );
    expect(html).toContain('動詞・形容詞活用表');
    expect(html).toContain('かきます');
    expect(html).toContain('かいて');
    expect(html).toContain('は／が 選擇器');
    expect(html).toContain('新資訊 vs 已知主題');
    expect(html).toContain('むかしむかし');
  });
});
