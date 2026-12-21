import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { WordPanelProvider } from '../../../components/WordPanel';
import Topics from '../../../pages/Topics';
import { german } from '../index';
import { parseMorph, verbParts } from '../lexicon';
import { expectUniqueIds, expectWord } from '../testKit';
import { ABLAUT, ABLAUT_WORDS, baseSpellingOf, isDeWordBase } from './ablaut';

const REQUIRED_PLAN_2A_IDS = [
  'zieh', 'steh', 'fall', 'schließ', 'greif', 'sprech', 'trag', 'nehm', 'komm', 'geb',
];

function renderTopic(path: string): string {
  return renderToString(
    h(
      MemoryRouter,
      { initialEntries: [path] },
      h(
        WordPanelProvider,
        null,
        h(Routes, null, h(Route, { path: ':lang/topics/:id', element: h(Topics) })),
      ),
    ),
  );
}

describe('German ablaut noun families topic data (AG-DE-6)', () => {
  it('contains >= 15 unique families including all 10 from plan 2a and all words pass expectWord', () => {
    expect(ABLAUT.length).toBeGreaterThanOrEqual(15);
    expectUniqueIds(ABLAUT, 'ablaut family');

    const ids = new Set(ABLAUT.map((f) => f.id));
    for (const id of REQUIRED_PLAN_2A_IDS) {
      expect(ids.has(id), `missing required plan 2a family: ${id}`).toBe(true);
    }

    for (const w of ABLAUT_WORDS) {
      expectWord(w, 'ablaut');
    }
  });

  it('keeps each verb, principal forms, base noun, and prefixed nouns well formed', () => {
    for (const f of ABLAUT) {
      expect(f.verb.pos, `${f.id} verb pos`).toBe('V');
      expect(f.verb.root, `${f.id} verb root`).toBe(f.id);
      expect(verbParts(f.verb.morph).prefixes, `${f.id} verb should have no prefix`).toEqual([]);

      const principalParts = f.principal.split(' – ');
      expect(principalParts, `${f.id} principal should have 3 parts separated by " – "`).toHaveLength(3);
      expect(principalParts.every((p) => p.trim().length > 0), `${f.id} principal parts non-empty`).toBe(true);
      expect(principalParts[0], `${f.id} principal starts with verb.text`).toBe(f.verb.text);

      if (isDeWordBase(f.base)) {
        expect(f.base.pos, `${f.id} base pos`).toBe('N');
        expect(f.base.root, `${f.id} base root`).toBe(f.id);
        expect(f.base.gender, `${f.id} base gender`).toBeTruthy();
      } else {
        expect(f.base.bound.trim().length, `${f.id} bound stem non-empty`).toBeGreaterThan(0);
        expect(['m', 'f', 'n']).toContain(f.base.gender);
      }

      const baseSpell = baseSpellingOf(f.base).toLowerCase();
      expect(f.nouns.length, `${f.id} nouns count`).toBeGreaterThanOrEqual(4);
      const seenNouns = new Set<string>();
      for (const noun of f.nouns) {
        expect(noun.pos, `${f.id}:${noun.text} pos`).toBe('N');
        expect(noun.root, `${f.id}:${noun.text} root`).toBe(f.id);
        expect(seenNouns.has(noun.text), `duplicate noun in ${f.id}: ${noun.text}`).toBe(false);
        seenNouns.add(noun.text);
        expect(
          noun.text.toLowerCase().endsWith(baseSpell),
          `${f.id}:${noun.text} should end with "${baseSpell}"`,
        ).toBe(true);
        expect(noun.gender, `${f.id}:${noun.text} gender`).toBe(f.base.gender);
        expect(parseMorph(noun.morph).segments.length, `${f.id}:${noun.text} morph segments`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('aligns noun/verb pairs by family root and first prefix with enough diverged pairs', () => {
    let divergedFamilies = 0;
    for (const f of ABLAUT) {
      expect(f.pairs.length, `${f.id} pairs count`).toBeGreaterThanOrEqual(2);
      let hasDiverged = false;
      for (const p of f.pairs) {
        expect(p.noun.pos, `${f.id} pair noun pos`).toBe('N');
        expect(p.verb.pos, `${f.id} pair verb pos`).toBe('V');
        expect(p.noun.root, `${f.id}:${p.noun.text} noun root`).toBe(f.id);
        expect(p.verb.root, `${f.id}:${p.verb.text} verb root`).toBe(f.id);

        const verbPrefixes = verbParts(p.verb.morph).prefixes;
        expect(verbPrefixes.length, `${f.id}:${p.verb.text} should have a prefix`).toBeGreaterThanOrEqual(1);
        const nounFirstSeg = parseMorph(p.noun.morph).segments[0].toLowerCase();
        expect(
          verbPrefixes[0].text.toLowerCase(),
          `${f.id}: ${p.verb.morph} prefix vs ${p.noun.morph} first segment`,
        ).toBe(nounFirstSeg);

        if (!p.same) hasDiverged = true;
      }
      if (hasDiverged) divergedFamilies += 1;
    }

    expect(divergedFamilies).toBeGreaterThanOrEqual(ABLAUT.length / 2);
  });

  it('satisfies fixed family assertions from AG-DE-6 spec', () => {
    const byId = new Map(ABLAUT.map((f) => [f.id, f]));
    expect(byId.get('zieh')?.nouns.map((w) => w.text)).toEqual(expect.arrayContaining(['Anzug', 'Umzug']));
    expect(byId.get('steh')?.nouns.map((w) => w.text)).toContain('Verstand');
    expect(byId.get('schließ')?.nouns.map((w) => w.text)).toContain('Abschluss');
    expect(byId.get('komm')?.base).toEqual({ bound: 'kunft', gender: 'f' });
  });

  it('registers ablaut in german module and renders /de/topics/ablaut cleanly', () => {
    const article = german.articles.find((a) => a.id === 'ablaut');
    expect(article).toBeDefined();
    expect(article?.title).toBe('母音交替名詞：Zug、Stand、Fall 一整族');
    expect(article?.native).toBe('Ablaut');

    const html = renderTopic('/de/topics/ablaut');
    for (const token of [
      '母音交替名詞：Zug、Stand、Fall 一整族',
      'Ablaut',
      '詞族',
      '猜猜看',
      'ziehen – zog – gezogen',
      'An·zug',
      'Ver·stand',
      'Ab·schluss',
      '-trag',
      '-kunft',
      '不單獨用',
      '意思已分開',
    ]) {
      expect(html).toContain(token);
    }
  });

  it('starts collapsed, and opens only the family or root a link names', () => {
    const open = (html: string) => html.match(/aria-expanded="true"/g)?.length ?? 0;
    expect(open(renderTopic('/de/topics/ablaut'))).toBe(0);
    expect(open(renderTopic('/de/topics/ablaut?family=zieh'))).toBe(1);
    expect(open(renderTopic('/de/topics/root-matrix'))).toBe(0);
    expect(open(renderTopic('/de/topics/root-matrix?root=zieh'))).toBe(1);
  });

  it('renders ablaut noun rows and link inside /de/topics/root-matrix', () => {
    const html = renderTopic('/de/topics/root-matrix');
    for (const token of [
      '名詞',
      'An·zug',
      'Ver·stand',
      'Ab·schluss',
      '-kunft',
      '/de/topics/ablaut',
    ]) {
      expect(html).toContain(token);
    }
  });
});
