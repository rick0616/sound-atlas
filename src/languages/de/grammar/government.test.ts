import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { WordPanelProvider } from '../../../components/WordPanel';
import Grammar from '../../../pages/Grammar';
import { german } from '../index';
import { expectUniqueIds, isCleanSentence } from '../testKit';
import { GRAMMAR_DECLENSION } from './declension';
import { GRAMMAR_GOVERNMENT } from './government';

const REQUIRED_IDS = [
  'genitive-prepositions',
  'dative-verbs',
  'genitive-verbs',
  'two-way-prepositions',
  'fixed-prepositions',
] as const;

const GENITIVE_PREPS = [
  'wegen',
  'trotz',
  'während',
  'statt',
  'aufgrund',
  'innerhalb',
  'außerhalb',
  'angesichts',
  'hinsichtlich',
  'bezüglich',
  'infolge',
  'mithilfe',
] as const;

const FIXED_PREPS = [
  'aus',
  'bei',
  'mit',
  'nach',
  'seit',
  'von',
  'zu',
  'gegenüber',
  'durch',
  'für',
  'gegen',
  'ohne',
  'um',
  'bis',
] as const;

const DATIVE_VERBS = [
  'helfen',
  'danken',
  'gehören',
  'gefallen',
  'folgen',
  'begegnen',
  'vertrauen',
  'widersprechen',
  'schaden',
  'nützen',
  'gratulieren',
  'antworten',
] as const;

const GENITIVE_VERBS = [
  'bedürfen',
  'gedenken',
  'bedienen',
  'vergewissern',
  'beschuldigen',
  'verdächtigen',
  'berauben',
] as const;

const TWO_WAY_PREPS = [
  'an',
  'auf',
  'hinter',
  'in',
  'neben',
  'über',
  'unter',
  'vor',
  'zwischen',
] as const;

const TWO_WAY_VERBS = [
  'legen',
  'liegen',
  'stellen',
  'stehen',
  'setzen',
  'sitzen',
  'hängen',
] as const;

const CJK = /[\u3400-\u9fff]/;

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Word-boundary match that treats German umlauts and ß as word letters (unlike JS \b). */
function hasGermanWord(text: string, word: string) {
  const re = new RegExp(`(?:^|[^A-Za-zÄÖÜäöüß])${escapeRegex(word)}(?=$|[^A-Za-zÄÖÜäöüß])`, 'i');
  return re.test(text);
}

function pointContent(id: string) {
  const g = GRAMMAR_GOVERNMENT.find((item) => item.id === id)!;
  return [
    g.meaning,
    ...(g.forms ?? []).flatMap((f) => [f.when, f.form, f.example ?? '']),
    ...g.examples.flatMap((e) => [e.text, e.gloss]),
  ].join('\n');
}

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

describe('German case-government grammar data (AG-DE-12)', () => {
  it('has unique ids across the module, required ids, category 格的支配, and B1/B2/C1 levels', () => {
    expectUniqueIds(GRAMMAR_GOVERNMENT, 'de grammar government');
    expectUniqueIds(german.grammar, 'de grammar all');
    const ids = new Set(GRAMMAR_GOVERNMENT.map((g) => g.id));
    for (const id of REQUIRED_IDS) {
      expect(ids.has(id), `missing grammar id: ${id}`).toBe(true);
    }
    for (const g of GRAMMAR_GOVERNMENT) {
      expect(g.category).toBe('格的支配');
      expect(['B1', 'B2', 'C1']).toContain(g.level);
      expect(g.title.trim().length).toBeGreaterThan(0);
      expect(g.pattern.trim().length).toBeGreaterThan(0);
      expect(g.meaning.trim().length).toBeGreaterThan(0);
    }
  });

  it('keeps ≥ 3 clean unique examples with Chinese gloss and unique form conditions per point', () => {
    const seenExAll = new Set<string>();
    for (const g of GRAMMAR_GOVERNMENT) {
      expect(g.examples.length, `${g.id} examples count`).toBeGreaterThanOrEqual(3);
      for (const ex of g.examples) {
        expect(isCleanSentence(ex.text), `${g.id} example not clean: ${ex.text}`).toBe(true);
        expect(seenExAll.has(ex.text), `${g.id} duplicate example: ${ex.text}`).toBe(false);
        seenExAll.add(ex.text);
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

  it('covers all 12 genitive prepositions and notes colloquial wegen/trotz + Dativ', () => {
    const content = pointContent('genitive-prepositions');
    for (const prep of GENITIVE_PREPS) {
      expect(hasGermanWord(content, prep), `genitive-prepositions missing ${prep}`).toBe(true);
    }
    const g = GRAMMAR_GOVERNMENT.find((item) => item.id === 'genitive-prepositions')!;
    const fullText = [content, ...(g.notes ?? [])].join('\n');
    expect(fullText).toContain('口語');
    expect(fullText).toMatch(/wegen.*Dat/);
    expect(fullText).toMatch(/trotz.*Dat/);
  });

  it('covers all 14 fixed dative and accusative prepositions', () => {
    const content = pointContent('fixed-prepositions');
    for (const prep of FIXED_PREPS) {
      expect(hasGermanWord(content, prep), `fixed-prepositions missing ${prep}`).toBe(true);
    }
  });

  it('covers required dative verbs, genitive verbs, and two-way prepositions/verb pairs', () => {
    const datContent = pointContent('dative-verbs');
    for (const verb of DATIVE_VERBS) {
      expect(hasGermanWord(datContent, verb), `dative-verbs missing ${verb}`).toBe(true);
    }
    expect(hasGermanWord(datContent, 'sein'), 'dative-verbs should mention sein').toBe(true);
    const datPoint = GRAMMAR_GOVERNMENT.find((item) => item.id === 'dative-verbs')!;
    expect((datPoint.notes ?? []).join('\n')).toContain('/de/topics/verb-prep');

    const genContent = pointContent('genitive-verbs');
    for (const verb of GENITIVE_VERBS) {
      expect(hasGermanWord(genContent, verb), `genitive-verbs missing ${verb}`).toBe(true);
    }

    const twoWayContent = pointContent('two-way-prepositions');
    for (const prep of TWO_WAY_PREPS) {
      expect(hasGermanWord(twoWayContent, prep), `two-way-prepositions missing ${prep}`).toBe(true);
    }
    for (const verb of TWO_WAY_VERBS) {
      expect(hasGermanWord(twoWayContent, verb), `two-way-prepositions missing ${verb}`).toBe(true);
    }
  });

  it('registers GRAMMAR_GOVERNMENT right after GRAMMAR_DECLENSION and renders pages', () => {
    const tail = german.grammar.slice(GRAMMAR_DECLENSION.length, GRAMMAR_DECLENSION.length + GRAMMAR_GOVERNMENT.length);
    expect(tail.map((g) => g.id)).toEqual(GRAMMAR_GOVERNMENT.map((g) => g.id));

    const overview = renderGrammar('/de/grammar');
    expect(overview).toContain('格的支配');
    for (const g of GRAMMAR_GOVERNMENT) {
      expect(overview).toContain(g.title);
    }

    const samples: Record<string, string[]> = {
      'genitive-prepositions': ['mithilfe'],
      'dative-verbs': ['/de/topics/verb-prep'],
      'genitive-verbs': ['Urkundenfälschung'],
      'two-way-prepositions': ['gehängt', 'gehangen'],
      'fixed-prepositions': ['gegenüber'],
    };

    for (const g of GRAMMAR_GOVERNMENT) {
      const html = renderGrammar(`/de/grammar/${g.id}`);
      expect(html).toContain(g.title);
      expect(html).toContain(g.pattern);
      for (const token of samples[g.id] ?? []) {
        expect(html, `${g.id} rendered page missing ${token}`).toContain(token);
      }
    }
  });
});
