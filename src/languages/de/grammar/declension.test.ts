import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { WordPanelProvider } from '../../../components/WordPanel';
import Grammar from '../../../pages/Grammar';
import { german } from '../index';
import { expectUniqueIds, isCleanSentence } from '../testKit';
import { GRAMMAR_DECLENSION } from './declension';

const REQUIRED_IDS = [
  'signal-rule',
  'adj-after-der',
  'adj-after-ein',
  'adj-no-article',
  'n-deklination',
  'nominalized-adj',
  'genitive-s',
  'dative-plural',
] as const;

const CJK = /[\u3400-\u9fff]/;

function renderGrammar(path: string) {
  return renderToString(
    createElement(
      MemoryRouter,
      { initialEntries: [path] },
      createElement(
        WordPanelProvider,
        null,
        createElement(
          Routes,
          null,
          createElement(Route, { path: ':lang/grammar', element: createElement(Grammar) }),
          createElement(Route, { path: ':lang/grammar/:id', element: createElement(Grammar) }),
        ),
      ),
    ),
  );
}

describe('German declension grammar data (AG-DE-7)', () => {
  it('has unique ids, all required ids, category 變格, and B1/B2 levels', () => {
    expectUniqueIds(GRAMMAR_DECLENSION, 'de grammar declension');
    const ids = new Set(GRAMMAR_DECLENSION.map((g) => g.id));
    for (const id of REQUIRED_IDS) {
      expect(ids.has(id), `missing grammar id: ${id}`).toBe(true);
    }
    for (const g of GRAMMAR_DECLENSION) {
      expect(g.category).toBe('變格');
      expect(['B1', 'B2']).toContain(g.level);
      expect(g.title.trim().length).toBeGreaterThan(0);
      expect(g.pattern.trim().length).toBeGreaterThan(0);
      expect(g.meaning.trim().length).toBeGreaterThan(0);
    }
  });

  it('keeps ≥ 3 clean unique examples with Chinese gloss and unique form conditions per point', () => {
    for (const g of GRAMMAR_DECLENSION) {
      expect(g.examples.length, `${g.id} examples count`).toBeGreaterThanOrEqual(3);
      const seenEx = new Set<string>();
      for (const ex of g.examples) {
        expect(isCleanSentence(ex.text), `${g.id} example not clean: ${ex.text}`).toBe(true);
        expect(seenEx.has(ex.text), `${g.id} duplicate example: ${ex.text}`).toBe(false);
        seenEx.add(ex.text);
        expect(CJK.test(ex.gloss), `${g.id} gloss must be Chinese: ${ex.gloss}`).toBe(true);
      }

      expect(g.forms?.length ?? 0, `${g.id} needs forms`).toBeGreaterThanOrEqual(1);
      const seenWhen = new Set<string>();
      for (const f of g.forms!) {
        expect(f.when.trim().length, `${g.id} empty form.when`).toBeGreaterThan(0);
        expect(f.form.trim().length, `${g.id} empty form.form`).toBeGreaterThan(0);
        expect(seenWhen.has(f.when), `${g.id} duplicate form.when: ${f.when}`).toBe(false);
        seenWhen.add(f.when);
      }
    }
  });

  it('covers required examples in nominalized-adj and n-deklination', () => {
    const nomAdj = GRAMMAR_DECLENSION.find((g) => g.id === 'nominalized-adj')!;
    const nomBlob = JSON.stringify(nomAdj);
    for (const tok of ['Bekannte', 'Bekannter', 'Deutsche', 'Beamte', 'Beamtin', 'Neues', 'Besonderes', 'Gute']) {
      expect(nomBlob, `nominalized-adj missing ${tok}`).toContain(tok);
    }

    const nDekl = GRAMMAR_DECLENSION.find((g) => g.id === 'n-deklination')!;
    const nDeklBlob = JSON.stringify(nDekl);
    for (const tok of ['Herr', 'Name', 'Herz']) {
      expect(nDeklBlob, `n-deklination missing ${tok}`).toContain(tok);
    }
  });

  it('registers all declension grammar points on the german module and renders pages', () => {
    const registered = new Set(german.grammar.map((g) => g.id));
    for (const g of GRAMMAR_DECLENSION) {
      expect(registered.has(g.id), `german.grammar missing ${g.id}`).toBe(true);
    }

    const overview = renderGrammar('/de/grammar');
    for (const g of GRAMMAR_DECLENSION) {
      expect(overview).toContain(g.title);
    }

    const signal = renderGrammar('/de/grammar/signal-rule');
    expect(signal).toContain('訊號規則');
    expect(signal).toContain('guten Weines');

    const nDekl = renderGrammar('/de/grammar/n-deklination');
    expect(nDekl).toContain('Herzens');
    expect(nDekl).toContain('Namens');

    const nomAdj = renderGrammar('/de/grammar/nominalized-adj');
    expect(nomAdj).toContain('Beamtin');
    expect(nomAdj).toContain('etwas Neues');
  });
});
