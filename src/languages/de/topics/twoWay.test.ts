import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { WordPanelProvider } from '../../../components/WordPanel';
import { getLanguage } from '../../../core/registry';
import Topics from '../../../pages/Topics';
import { isSeparable, parseMorph, verbParts } from '../lexicon';
import { prefixInfo } from '../prefixes';
import { expectUniqueIds, expectVerbIn, expectWord } from '../testKit';
import { ONLY_ONE, TWO_WAY } from './twoWay';

const CJK = /[\u3400-\u9fff]/;

const REQUIRED_VERBS = [
  'übersetzen',
  'umfahren',
  'wiederholen',
  'umgehen',
  'durchschauen',
  'unterhalten',
  'überlegen',
  'umstellen',
  'durchbrechen',
  'übergehen',
];

describe('German two-way prefixes topic data (AG-DE-4)', () => {
  it('has unique ASCII ids, >= 15 pairs, and all required verb pairs', () => {
    expectUniqueIds(TWO_WAY, 'two-way pair');
    expect(TWO_WAY.length).toBeGreaterThanOrEqual(15);
    for (const pair of TWO_WAY) {
      expect(/^[a-z-]+$/.test(pair.id), `invalid id: ${pair.id}`).toBe(true);
    }
    const texts = new Set(TWO_WAY.map((p) => p.sep.text));
    for (const verb of REQUIRED_VERBS) {
      expect(texts.has(verb), `missing required pair: ${verb}`).toBe(true);
    }
  });

  it('validates every DeWord, morph contrast, stress marking, and Partizip II rule', () => {
    for (const pair of TWO_WAY) {
      expectWord(pair.sep, `twoWay ${pair.id} sep`);
      expectWord(pair.insep, `twoWay ${pair.id} insep`);

      expect(pair.sep.pos, pair.id).toBe('V');
      expect(pair.insep.pos, pair.id).toBe('V');
      expect(pair.sep.text, pair.id).toBe(pair.insep.text);

      const sepMorph = parseMorph(pair.sep.morph);
      const insepMorph = parseMorph(pair.insep.morph);
      expect(sepMorph.segments, `${pair.id} segments`).toEqual(insepMorph.segments);
      expect(sepMorph.joins[0], `${pair.id} sep join`).toBe('|');
      expect(insepMorph.joins[0], `${pair.id} insep join`).toBe('+');
      expect(sepMorph.joins.slice(1), `${pair.id} rest joins`).toEqual(insepMorph.joins.slice(1));

      const prefix = sepMorph.segments[0];
      expect(prefixInfo(prefix)?.kind, `${pair.id} prefix ${prefix}`).toBe('both');

      // Stress markings match spelling and mark prefix vs. root correctly.
      expect(pair.stressSep.toLowerCase(), `${pair.id} stressSep lower`).toBe(pair.sep.text.toLowerCase());
      expect(pair.stressSep.slice(0, prefix.length), `${pair.id} stressSep prefix upper`).toBe(prefix.toUpperCase());
      expect(pair.stressSep.slice(prefix.length), `${pair.id} stressSep rest lower`).toBe(
        pair.sep.text.slice(prefix.length).toLowerCase(),
      );

      expect(pair.stressInsep.toLowerCase(), `${pair.id} stressInsep lower`).toBe(pair.insep.text.toLowerCase());
      expect(pair.stressInsep.slice(0, prefix.length), `${pair.id} stressInsep prefix lower`).toBe(prefix.toLowerCase());
      const stemRuns = pair.stressInsep.slice(prefix.length).match(/[A-ZÄÖÜ]+/g) ?? [];
      expect(stemRuns.length, `${pair.id} stressInsep must have one stressed run in root`).toBe(1);

      // Partizip II rule: inseparable has no ge-, separable inserts ge after prefix.
      expect(pair.p2Insep.startsWith(prefix), `${pair.id} p2Insep starts with ${prefix}`).toBe(true);
      expect(pair.p2Sep, `${pair.id} p2Sep`).toBe(`${prefix}ge${pair.p2Insep.slice(prefix.length)}`);
    }
  });

  it('checks key auxiliary differences and all example sentences', () => {
    const byText = new Map(TWO_WAY.map((p) => [p.sep.text, p]));
    expect(byText.get('umgehen')?.sep.aux).toBe('sein');
    expect(byText.get('umgehen')?.insep.aux).toBe('haben');
    expect(byText.get('übergehen')?.sep.aux).toBe('sein');
    expect(byText.get('übergehen')?.insep.aux).toBe('haben');

    for (const pair of TWO_WAY) {
      expect(pair.examples.sep.length, `${pair.id} sep examples`).toBeGreaterThanOrEqual(2);
      expect(pair.examples.insep.length, `${pair.id} insep examples`).toBeGreaterThanOrEqual(2);

      for (const ex of pair.examples.sep) {
        expectVerbIn(ex.sentence, pair.sep, ex.pieces, `${pair.id} sep`);
        expect(ex.gloss.trim().length > 0 && CJK.test(ex.gloss), `${pair.id} sep gloss`).toBe(true);
      }
      for (const ex of pair.examples.insep) {
        expectVerbIn(ex.sentence, pair.insep, ex.pieces, `${pair.id} insep`);
        expect(ex.gloss.trim().length > 0 && CJK.test(ex.gloss), `${pair.id} insep gloss`).toBe(true);
      }

      expect(
        pair.examples.sep.some((ex) => ex.pieces.length === 2),
        `${pair.id} needs >= 1 split separable example`,
      ).toBe(true);
      expect(
        pair.examples.insep.some((ex) => ex.pieces.length === 1 && ex.pieces[0] === pair.p2Insep),
        `${pair.id} needs >= 1 inseparable Perfekt example`,
      ).toBe(true);
    }
  });

  it('validates ONLY_ONE groups and required one-way verbs', () => {
    const seenPrefixes = new Set<string>();
    const pairTexts = new Set(TWO_WAY.map((p) => p.sep.text));
    const allOnlyOne = ONLY_ONE.flatMap((g) => g.words);

    for (const group of ONLY_ONE) {
      expect(seenPrefixes.has(group.prefix), `duplicate prefix: ${group.prefix}`).toBe(false);
      seenPrefixes.add(group.prefix);
      expect(prefixInfo(group.prefix)?.kind, `${group.prefix} must be both`).toBe('both');
      expect(group.words.length, `${group.prefix} needs >= 3 words`).toBeGreaterThanOrEqual(3);

      for (const w of group.words) {
        expectWord(w, `ONLY_ONE ${group.prefix}`);
        expect(w.pos, `${w.text} must be verb`).toBe('V');
        expect(verbParts(w.morph).prefixes[0]?.text, `${w.text} prefix`).toBe(group.prefix);
        expect(pairTexts.has(w.text), `${w.text} duplicates a TWO_WAY pair`).toBe(false);
      }
    }

    const sepOnly = allOnlyOne.filter((w) => isSeparable(w)).map((w) => w.text);
    const insepOnly = allOnlyOne.filter((w) => !isSeparable(w)).map((w) => w.text);
    expect(sepOnly.length).toBeGreaterThanOrEqual(3);
    expect(insepOnly.length).toBeGreaterThanOrEqual(3);
    for (const w of ['umsteigen', 'wiederkommen']) {
      expect(sepOnly.includes(w), `missing separable-only verb: ${w}`).toBe(true);
    }
    for (const w of ['unterschreiben', 'widersprechen']) {
      expect(insepOnly.includes(w), `missing inseparable-only verb: ${w}`).toBe(true);
    }
  });

  it('registers in the German module and renders /de/topics/two-way cleanly', () => {
    const de = getLanguage('de');
    expect(de).toBeDefined();
    expect(de!.articles.some((a) => a.id === 'two-way')).toBe(true);

    const html = renderToString(
      createElement(MemoryRouter, {
        initialEntries: ['/de/topics/two-way'],
        children: createElement(WordPanelProvider, {
          children: createElement(Routes, {
            children: createElement(Route, {
              path: ':lang/topics/:id',
              element: createElement(Topics),
            }),
          }),
        }),
      }),
    );

    for (const token of [
      '兩用前綴：重音決定可不可分',
      'trennbar oder untrennbar',
      'übergesetzt',
      'übersetzt',
      'umgefahren',
      'unterschreiben',
      'widersprechen',
      'umsteigen',
      'wiederkommen',
      '成對動詞',
      '聽重音練習',
    ]) {
      expect(html, `missing token: ${token}`).toContain(token);
    }
    expect(html).toMatch(/<strong[^>]*>ÜBER<\/strong>setzen/);
    expect(html).toMatch(/über<strong[^>]*>SETZ<\/strong>en/);
  });
});
