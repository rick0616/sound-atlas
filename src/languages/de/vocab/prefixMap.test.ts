import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { WordPanelProvider } from '../../../components/WordPanel';
import Vocab from '../../../pages/Vocab';
import { parseMorph, verbParts, type DeWord } from '../lexicon';
import { prefixInfo } from '../prefixes';
import { expectUniqueIds, expectWord } from '../testKit';
import {
  CONTRASTS,
  INSEPARABLE,
  PREFIX_MAP_WORDS,
  SEPARABLE,
} from './prefixMap';

const CLEAN_FROM = /^[A-Za-zÄÖÜäöüß]+(?: [A-Za-zÄÖÜäöüß]+)*$/;

function renderVocab(path: string) {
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
          createElement(Route, { path: ':lang/vocab', element: createElement(Vocab) }),
          createElement(Route, { path: ':lang/vocab/:id', element: createElement(Vocab) }),
        ),
      ),
    ),
  );
}

describe('German prefix map data (AG-DE-1)', () => {
  it('has unique IDs across all three tables', () => {
    expectUniqueIds(INSEPARABLE, 'INSEPARABLE');
    expectUniqueIds(CONTRASTS, 'CONTRASTS');
    expectUniqueIds(SEPARABLE, 'SEPARABLE');
  });

  it('every word passes expectWord and is included in PREFIX_MAP_WORDS', () => {
    const collected: DeWord[] = [
      ...INSEPARABLE.flatMap((s) => [...s.examples.map((e) => e.word), ...(s.except ?? [])]),
      ...CONTRASTS.flatMap((c) => c.pairs.flat()),
      ...SEPARABLE.flatMap((chain) => chain.steps.flatMap((st) => st.words)),
    ];
    for (const w of collected) expectWord(w, 'prefixMap');
    for (const w of PREFIX_MAP_WORDS) expectWord(w, 'PREFIX_MAP_WORDS');
    expect(PREFIX_MAP_WORDS).toHaveLength(collected.length);
    const registered = new Set(PREFIX_MAP_WORDS);
    for (const w of collected) {
      expect(registered.has(w), `${w.text} missing from PREFIX_MAP_WORDS`).toBe(true);
    }
  });

  it('INSEPARABLE satisfies prefix, join, count, and clean-from rules', () => {
    for (const prefix of ['be', 'er', 'ver', 'ent', 'zer', 'miss', 'ge']) {
      expect(INSEPARABLE.some((s) => s.prefix === prefix), `missing prefix ${prefix}`).toBe(true);
    }
    expect(INSEPARABLE.filter((s) => s.prefix === 'be').length).toBeGreaterThanOrEqual(2);
    expect(INSEPARABLE.filter((s) => s.prefix === 'er').length).toBeGreaterThanOrEqual(3);
    expect(INSEPARABLE.filter((s) => s.prefix === 'ver').length).toBeGreaterThanOrEqual(4);
    expect(INSEPARABLE.filter((s) => s.prefix === 'ent').length).toBeGreaterThanOrEqual(2);

    for (const sense of INSEPARABLE) {
      expect(prefixInfo(sense.prefix)?.kind, `${sense.id}: prefix kind`).toBe('insep');
      const min = sense.prefix === 'ge' ? 3 : 4;
      expect(sense.examples.length, `${sense.id}: example count`).toBeGreaterThanOrEqual(min);

      const seen = new Set<string>();
      for (const ex of sense.examples) {
        const key = `${ex.word.morph}:${ex.word.pos}`;
        expect(seen.has(key), `${sense.id}: duplicate ${key}`).toBe(false);
        seen.add(key);

        const first = verbParts(ex.word.morph).prefixes[0];
        expect(first?.text, `${sense.id} ${ex.word.text}: first prefix`).toBe(sense.prefix);
        expect(first?.sep, `${sense.id} ${ex.word.text}: inseparable`).toBe(false);
        expect(parseMorph(ex.word.morph).joins[0], `${sense.id} ${ex.word.text}: join`).toBe('+');

        if (ex.from !== undefined) {
          expect(CLEAN_FROM.test(ex.from), `${sense.id}: dirty from "${ex.from}"`).toBe(true);
        }
      }

      for (const exWord of sense.except ?? []) {
        const first = verbParts(exWord.morph).prefixes[0];
        expect(first?.text, `${sense.id} except ${exWord.text}: first prefix`).toBe(sense.prefix);
        expect(first?.sep, `${sense.id} except ${exWord.text}: inseparable`).toBe(false);
      }
    }
  });

  it('INSEPARABLE contains all required examples under the right prefixes and flags', () => {
    const byPrefix = (prefix: string) =>
      INSEPARABLE.filter((s) => s.prefix === prefix).flatMap((s) => s.examples);
    const find = (prefix: string, text: string) => {
      const hit = byPrefix(prefix).find((e) => e.word.text === text);
      expect(hit, `missing ${text} under ${prefix}-`).toBeDefined();
      return hit!;
    };

    expect(find('be', 'beantworten').from).toBe('antworten auf');
    expect(find('be', 'bewohnen').from).toBe('wohnen in');
    expect(find('be', 'befreien').from).toBe('frei');

    find('er', 'erreichen');
    expect(find('er', 'erröten').from).toBe('rot');
    find('er', 'erkranken');
    find('er', 'erschießen');
    expect(find('er', 'ertrinken').word.aux).toBe('sein');

    expect(find('ver', 'verlaufen').word.refl).toBe(true);
    expect(find('ver', 'verrechnen').word.refl).toBe(true);
    find('ver', 'verbrauchen');
    expect(find('ver', 'verhungern').word.aux).toBe('sein');
    find('ver', 'verbessern');
    expect(find('ver', 'vergrößern').word.root).toBe('groß');
    expect(find('ver', 'verkaufen').from).toBe('kaufen');
    find('ver', 'vermieten');

    find('ent', 'entfernen');
    find('ent', 'entdecken');
    expect(find('ent', 'entstehen').word.aux).toBe('sein');

    find('zer', 'zerstören');
    find('miss', 'missverstehen');
    find('ge', 'gehören');
    find('ge', 'gefallen');
  });

  it('SEPARABLE has required prefixes, steps, counts, and separable joins', () => {
    expect(SEPARABLE.length).toBeGreaterThanOrEqual(10);
    const prefixes = SEPARABLE.map((c) => c.prefix);
    expect(new Set(prefixes).size).toBe(prefixes.length);
    for (const p of ['an', 'auf', 'aus', 'ab', 'ein', 'mit', 'nach', 'vor', 'zu', 'weg']) {
      expect(prefixes, `missing separable prefix ${p}`).toContain(p);
    }

    for (const chain of SEPARABLE) {
      expect(prefixInfo(chain.prefix)?.kind, `${chain.id}: prefix kind`).toBe('sep');
      expect(chain.steps.length, `${chain.id}: steps`).toBeGreaterThanOrEqual(3);
      const seen = new Set<string>();
      for (const step of chain.steps) {
        expect(step.meaning.trim().length, `${chain.id}: empty step meaning`).toBeGreaterThan(0);
        expect(step.words.length, `${chain.id} ${step.meaning}: words`).toBeGreaterThanOrEqual(2);
        for (const w of step.words) {
          const key = `${w.morph}:${Boolean(w.refl)}`;
          expect(seen.has(key), `${chain.id}: duplicate ${key}`).toBe(false);
          seen.add(key);

          const first = verbParts(w.morph).prefixes[0];
          expect(first?.text, `${chain.id} ${w.text}: first prefix`).toBe(chain.prefix);
          expect(first?.sep, `${chain.id} ${w.text}: separable`).toBe(true);
          expect(parseMorph(w.morph).joins[0], `${chain.id} ${w.text}: join`).toBe('|');
        }
      }
    }
  });

  it('CONTRASTS has at least 3 groups including the required pairs', () => {
    expect(CONTRASTS.length).toBeGreaterThanOrEqual(3);
    for (const c of CONTRASTS) {
      expect(c.title.trim().length).toBeGreaterThan(0);
      expect(c.body.trim().length).toBeGreaterThan(0);
      expect(c.pairs.length).toBeGreaterThanOrEqual(1);
    }
    const allPairs = CONTRASTS.flatMap((c) => c.pairs);
    expect(
      allPairs.some(([a, b]) => a.text === 'errechnen' && b.text === 'verrechnen' && b.refl === true),
    ).toBe(true);
    expect(
      allPairs.some(([a, b]) => a.text === 'erfrieren' && b.text === 'verhungern'),
    ).toBe(true);
    expect(
      allPairs.some(([a, b]) => a.text === 'beantworten' && b.text === 'antworten' && b.gov?.includes('auf')),
    ).toBe(true);
  });

  it('renders /de/vocab and all three AG-DE-1 subsections', () => {
    const overview = renderVocab('/de/vocab');
    expect(overview).toContain('不可分前綴');
    expect(overview).toContain('對比：er- 和 ver-、be- 和介系詞');
    expect(overview).toContain('可分前綴：從空間到抽象');

    const insep = renderVocab('/de/vocab/inseparable');
    for (const token of ['antworten auf → beantworten', 'be·antworten', 'sich ', 'ver·laufen', 'ent·stehen', 'zer·stören', 'miss·ver·stehen']) {
      expect(insep).toContain(token);
    }

    const contrast = renderVocab('/de/vocab/er-ver-be');
    for (const token of ['errechnen', 'verrechnen', 'erfrieren', 'verhungern', 'beantworten', 'antworten', 'auf +Akk']) {
      expect(contrast).toContain(token);
    }

    const sep = renderVocab('/de/vocab/separable');
    for (const token of ['ausgehen', 'austrinken', 'aussuchen', 'ausmachen', '→']) {
      expect(sep).toContain(token);
    }
  });
});
