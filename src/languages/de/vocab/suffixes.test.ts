import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { WordPanelProvider } from '../../../components/WordPanel';
import Vocab from '../../../pages/Vocab';
import { parseMorph } from '../lexicon';
import { expectUniqueIds, expectWord } from '../testKit';
import { ADJ_CONTRASTS, ADJ_SUFFIXES, NOUN_SUFFIXES, SUFFIX_WORDS, VERB_FORMATION } from './suffixes';
import { SUFFIX_SECTIONS } from './Suffixes';

const NATIVE_NOUN_SUFFIXES = new Set(['ung', 'heit', 'keit', 'schaft', 'chen', 'lein', 'ling', 'nis', 'er', 'ei', 'e']);
const FOREIGN_NOUN_SUFFIXES = new Set(['ion', 'tät', 'enz', 'anz', 'ie', 'ik', 'ur', 'ment', 'um', 'ismus', 'ist', 'ant', 'ent']);

function renderPath(path: string) {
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

describe('German suffix vocab data (AG-DE-5)', () => {
  it('has unique ids across all lists', () => {
    expectUniqueIds(NOUN_SUFFIXES, 'noun suffix group');
    expectUniqueIds(ADJ_SUFFIXES, 'adjective suffix group');
    expectUniqueIds(ADJ_CONTRASTS, 'adjective contrast');
    expectUniqueIds(VERB_FORMATION, 'verb formation group');
    expectUniqueIds(SUFFIX_SECTIONS, 'suffix vocab section');
  });

  it('every word passes expectWord', () => {
    for (const g of NOUN_SUFFIXES) {
      for (const w of g.words) expectWord(w, `NOUN_SUFFIXES[${g.id}]`);
      for (const w of g.except ?? []) expectWord(w, `NOUN_SUFFIXES[${g.id}].except`);
    }
    for (const g of ADJ_SUFFIXES) {
      for (const w of g.words) expectWord(w, `ADJ_SUFFIXES[${g.id}]`);
      for (const w of g.except ?? []) expectWord(w, `ADJ_SUFFIXES[${g.id}].except`);
    }
    for (const c of ADJ_CONTRASTS) {
      for (const p of c.pairs) {
        for (const w of p.words) expectWord(w, `ADJ_CONTRASTS[${c.id}]`);
      }
    }
    for (const g of VERB_FORMATION) {
      for (const w of g.words) expectWord(w, `VERB_FORMATION[${g.id}]`);
      for (const w of g.except ?? []) expectWord(w, `VERB_FORMATION[${g.id}].except`);
    }
    expect(SUFFIX_WORDS.length).toBeGreaterThan(150);
  });

  it('NOUN_SUFFIXES follows gender, morph splitting, and exception rules', () => {
    expect(NOUN_SUFFIXES.length).toBeGreaterThanOrEqual(12);
    for (const g of NOUN_SUFFIXES) {
      expect(g.words.length, g.id).toBeGreaterThanOrEqual(5);

      if (g.suffix) {
        for (const w of g.words) {
          expect(w.pos, `${g.id}: ${w.text}`).toBe('N');
          expect(w.text.toLowerCase().endsWith(g.suffix), `${g.id}: ${w.text} should end with ${g.suffix}`).toBe(true);
          if (g.gender) expect(w.gender, `${g.id}: ${w.text}`).toBe(g.gender);

          if (NATIVE_NOUN_SUFFIXES.has(g.suffix)) {
            const segs = parseMorph(w.morph).segments;
            expect(segs[segs.length - 1].toLowerCase(), `${g.id}: ${w.text} (${w.morph})`).toBe(g.suffix);
          }
          if (FOREIGN_NOUN_SUFFIXES.has(g.suffix)) {
            expect(w.morph.includes('+'), `${g.id}: foreign suffix ${w.text} (${w.morph}) must not split with +`).toBe(false);
          }
        }
        if (g.id === 'nis') {
          const genders = new Set(g.words.map((w) => w.gender));
          expect(genders.has('n') && genders.has('f')).toBe(true);
        }
      } else if (g.gender) {
        // Ge-…(-e) collective nouns
        for (const w of g.words) {
          expect(w.pos, `${g.id}: ${w.text}`).toBe('N');
          expect(w.gender, `${g.id}: ${w.text}`).toBe(g.gender);
          expect(w.text.startsWith('Ge'), `${g.id}: ${w.text}`).toBe(true);
        }
      } else {
        for (const w of g.words) expect(w.pos, `${g.id}: ${w.text}`).toBe('N');
      }

      for (const ex of g.except ?? []) {
        expect(ex.pos, `${g.id}.except: ${ex.text}`).toBe('N');
        if (g.gender) {
          const genderDiffers = ex.gender !== g.gender;
          const nativeLast = g.suffix && NATIVE_NOUN_SUFFIXES.has(g.suffix)
            ? parseMorph(ex.morph).segments.at(-1)?.toLowerCase()
            : undefined;
          const notSuffix = nativeLast !== undefined && nativeLast !== g.suffix;
          expect(genderDiffers || notSuffix, `${g.id}.except: ${ex.text} must differ in gender or not end with suffix`).toBe(true);
        }
      }
    }
  });

  it('includes required fixed noun entries and exceptions', () => {
    const byId = new Map(NOUN_SUFFIXES.map((g) => [g.id, g]));

    const ung = byId.get('ung')!;
    expect(ung.except?.find((w) => w.text === 'Sprung')).toMatchObject({ morph: 'Sprung', gender: 'm' });
    expect(ung.except?.some((w) => w.text === 'Schwung')).toBe(true);

    const ment = byId.get('ment')!;
    expect(ment.except?.find((w) => w.text === 'Moment')).toMatchObject({ gender: 'm' });

    const compound = byId.get('compound')!;
    expect(compound.suffix).toBeUndefined();
    expect(compound.gender).toBeUndefined();
    expect(compound.note).toContain('最後一個詞');
    expect(compound.words.some((w) => w.text === 'Haustür')).toBe(true);
    expect(compound.words.some((w) => w.text === 'Bahnhof')).toBe(true);
    expect(compound.except?.find((w) => w.text === 'Demut')).toMatchObject({ gender: 'f' });
    expect(compound.except?.find((w) => w.text === 'Anmut')).toMatchObject({ gender: 'f' });

    const chen = byId.get('chen')!;
    expect(chen.except).toBeUndefined();
    expect(chen.words.some((w) => w.text === 'Häuschen')).toBe(true);
    expect(chen.words.some((w) => w.text === 'Mädchen')).toBe(false);
    expect(chen.note).toContain('動詞原形當名詞也是 das');

    const lein = byId.get('lein')!;
    expect(lein.except).toBeUndefined();

    const eGroup = byId.get('e')!;
    expect(eGroup.words.some((w) => w.text === 'Lampe')).toBe(false);
  });

  it('ADJ_SUFFIXES covers all productive suffixes and ADJ_CONTRASTS includes required pairs', () => {
    const wanted = ['bar', 'los', 'voll', 'reich', 'arm', 'mäßig', 'wert', 'würdig', 'fähig', 'sam'];
    for (const s of wanted) {
      const g = ADJ_SUFFIXES.find((x) => x.suffix === s);
      expect(g, `missing adjective suffix -${s}`).toBeTruthy();
      expect(g!.words.length, `-${s}`).toBeGreaterThanOrEqual(4);
      for (const w of g!.words) {
        expect(w.pos, `-${s}: ${w.text}`).toBe('A');
        const segs = parseMorph(w.morph).segments;
        expect(segs[segs.length - 1].toLowerCase(), `-${s}: ${w.text} (${w.morph})`).toBe(s);
      }
    }

    const allPairSets = ADJ_CONTRASTS.flatMap((c) => c.pairs.map((p) => p.words.map((w) => w.text)));
    const hasSet = (words: string[]) => allPairSets.some((set) => words.every((w) => set.includes(w)));
    expect(hasSet(['kindlich', 'kindisch'])).toBe(true);
    expect(hasSet(['geistlich', 'geistig'])).toBe(true);
    expect(hasSet(['verständlich', 'verständig'])).toBe(true);
    expect(hasSet(['zweitäglich', 'zweitägig'])).toBe(true);
    expect(hasSet(['schmerzlich', 'schmerzhaft'])).toBe(true);
    expect(hasSet(['ehrlich', 'ehrbar', 'ehrenhaft', 'ehrgeizig'])).toBe(true);
    for (const c of ADJ_CONTRASTS) {
      for (const p of c.pairs) {
        for (const w of p.words) expect(w.pos, `${c.id}: ${w.text}`).toBe('A');
      }
    }
  });

  it('VERB_FORMATION covers -ieren, -eln, -igen with valid infinitives', () => {
    for (const s of ['ieren', 'eln', 'igen']) {
      const g = VERB_FORMATION.find((x) => x.suffix === s);
      expect(g, `missing verb suffix -${s}`).toBeTruthy();
      expect(g!.words.length, `-${s}`).toBeGreaterThanOrEqual(4);
      for (const w of g!.words) {
        expect(w.pos, `-${s}: ${w.text}`).toBe('V');
        expect(w.text.endsWith(s), `-${s}: ${w.text}`).toBe(true);
      }
    }
    const verbs = new Set(VERB_FORMATION.flatMap((g) => g.words.map((w) => w.text)));
    for (const v of ['studieren', 'reparieren', 'lächeln', 'streicheln', 'reinigen', 'beschädigen']) {
      expect(verbs.has(v), v).toBe(true);
    }
  });

  it('renders all three German vocab pages and the vocab index', () => {
    const indexHtml = renderPath('/de/vocab');
    expect(indexHtml).toContain('名詞的性：看後綴');
    expect(indexHtml).toContain('形容詞後綴：-lich、-isch、-ig、-bar…');
    expect(indexHtml).toContain('動詞化：-ieren、-eln、-igen');

    const nounHtml = renderPath('/de/vocab/noun-gender');
    expect(nounHtml).toContain('Erfahrung');
    expect(nounHtml).toContain('Sprung');
    expect(nounHtml).toContain('Moment');
    expect(nounHtml).toContain('Demut');
    expect(nounHtml).toContain('g-f');
    expect(nounHtml).toContain('g-n');
    expect(nounHtml).toContain('g-m');

    const adjHtml = renderPath('/de/vocab/adjective-suffixes');
    expect(adjHtml).toContain('kindlich');
    expect(adjHtml).toContain('kindisch');
    expect(adjHtml).toContain('ehrlich');
    expect(adjHtml).toContain('machbar');

    const verbHtml = renderPath('/de/vocab/verb-formation');
    expect(verbHtml).toContain('studieren');
    expect(verbHtml).toContain('lächeln');
    expect(verbHtml).toContain('reinigen');
    expect(verbHtml).toContain('/de/vocab/inseparable');
  });
});
