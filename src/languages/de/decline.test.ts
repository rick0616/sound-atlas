import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { WordPanelProvider } from '../../components/WordPanel';
import Tools from '../../pages/Tools';
import {
  CASES,
  CASE_LABEL,
  adjEnding,
  adjStem,
  declineNP,
  declineNoun,
  determiner,
  nominalized,
  nounInfo,
  type Case,
  type Det,
  type Ending,
  type NP,
  type NounInfo,
  type Num,
} from './decline';
import type { Gender } from './lexicon';
import { expectWord } from './testKit';
import { DECL_NOUNS } from './tools/declNouns';

const byName = (name: string): NounInfo => {
  const found = DECL_NOUNS.find((d) => d.word.text === name);
  if (!found) throw new Error(`Missing noun in DECL_NOUNS: ${name}`);
  return found.info;
};

const joinNP = (np: NP | null) => (np ? [np.det, np.adj, np.noun].filter(Boolean).join(' ') : null);

function renderTools(path: string) {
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
          createElement(Route, { path: ':lang/tools', element: createElement(Tools) }),
        ),
      ),
    ),
  );
}

describe('German declension engine (AG-DE-7)', () => {
  it('exports CASES and CASE_LABEL in standard order', () => {
    expect(CASES).toEqual(['nom', 'akk', 'dat', 'gen']);
    for (const c of CASES) expect(CASE_LABEL[c].trim().length).toBeGreaterThan(0);
  });

  it('declines nouns accurately across regular, n-Deklination, and irregular cases', () => {
    const cases: [string, Case, Num, string | null][] = [
      ['Mann', 'gen', 'sg', 'Mannes'],
      ['Mann', 'dat', 'pl', 'Männern'],
      ['Frau', 'gen', 'sg', 'Frau'],
      ['Frau', 'dat', 'pl', 'Frauen'],
      ['Kind', 'dat', 'pl', 'Kindern'],
      ['Auto', 'gen', 'sg', 'Autos'],
      ['Auto', 'dat', 'pl', 'Autos'],
      ['Haus', 'gen', 'sg', 'Hauses'],
      ['Vater', 'gen', 'sg', 'Vaters'],
      ['Kollege', 'akk', 'sg', 'Kollegen'],
      ['Student', 'dat', 'sg', 'Studenten'],
      ['Herr', 'akk', 'sg', 'Herrn'],
      ['Herr', 'nom', 'pl', 'Herren'],
      ['Nachbar', 'akk', 'sg', 'Nachbarn'],
      ['Nachbar', 'dat', 'pl', 'Nachbarn'],
      ['Name', 'gen', 'sg', 'Namens'],
      ['Name', 'dat', 'sg', 'Namen'],
      ['Gedanke', 'gen', 'sg', 'Gedankens'],
      ['Herz', 'akk', 'sg', 'Herz'],
      ['Herz', 'dat', 'sg', 'Herzen'],
      ['Herz', 'gen', 'sg', 'Herzens'],
      ['Herz', 'nom', 'pl', 'Herzen'],
      ['Film', 'gen', 'sg', 'Films'],
      ['Ergebnis', 'gen', 'sg', 'Ergebnisses'],
      ['Wasser', 'gen', 'sg', 'Wassers'],
      ['Wasser', 'nom', 'pl', null],
    ];
    for (const [name, c, num, expected] of cases) {
      expect(declineNoun(byName(name), c, num), `${name} ${c} ${num}`).toBe(expected);
    }
  });

  it('computes determiners including indef plural omission and euer stem drop', () => {
    const cases: [Det, Gender, Case, Num, string | undefined, string][] = [
      ['def', 'm', 'nom', 'sg', undefined, 'der'],
      ['def', 'n', 'dat', 'pl', undefined, 'den'],
      ['dies', 'f', 'dat', 'sg', undefined, 'dieser'],
      ['dies', 'm', 'akk', 'sg', undefined, 'diesen'],
      ['indef', 'm', 'nom', 'sg', undefined, 'ein'],
      ['indef', 'n', 'akk', 'sg', undefined, 'ein'],
      ['indef', 'm', 'nom', 'pl', undefined, ''],
      ['indef', 'm', 'dat', 'pl', undefined, ''],
      ['kein', 'm', 'nom', 'pl', undefined, 'keine'],
      ['poss', 'f', 'nom', 'sg', 'mein', 'meine'],
      ['poss', 'n', 'akk', 'sg', 'unser', 'unser'],
      ['poss', 'm', 'dat', 'sg', 'unser', 'unserem'],
      ['poss', 'f', 'nom', 'sg', 'euer', 'eure'],
      ['poss', 'm', 'dat', 'sg', 'euer', 'eurem'],
      ['poss', 'f', 'dat', 'sg', 'euer', 'eurer'],
      ['poss', 'm', 'nom', 'sg', 'euer', 'euer'],
      ['poss', 'f', 'nom', 'sg', 'Ihr', 'Ihre'],
      ['none', 'm', 'nom', 'sg', undefined, ''],
    ];
    for (const [det, gender, c, num, poss, expected] of cases) {
      expect(determiner(det, gender, c, num, poss), `${det} ${poss ?? ''} ${gender} ${c} ${num}`).toBe(expected);
    }
  });

  it('computes adjective stems before adding endings', () => {
    const cases: [string, string][] = [
      ['hoch', 'hoh'],
      ['dunkel', 'dunkl'],
      ['teuer', 'teur'],
      ['sauer', 'saur'],
      ['sensibel', 'sensibl'],
      ['leise', 'leis'],
      ['müde', 'müd'],
      ['gut', 'gut'],
      ['viel', 'viel'],
      ['sicher', 'sicher'],
      ['neuer', 'neuer'],
      ['', ''],
    ];
    for (const [input, expected] of cases) {
      expect(adjStem(input), input).toBe(expected);
    }
  });

  it('computes adjective endings across weak, mixed, and strong patterns', () => {
    const cases: [Det, Gender, Case, Num, Ending][] = [
      ['def', 'm', 'nom', 'sg', 'e'],
      ['def', 'f', 'akk', 'sg', 'e'],
      ['def', 'n', 'akk', 'sg', 'e'],
      ['def', 'm', 'akk', 'sg', 'en'],
      ['def', 'f', 'nom', 'pl', 'en'],
      ['dies', 'f', 'dat', 'sg', 'en'],
      ['indef', 'm', 'nom', 'sg', 'er'],
      ['indef', 'n', 'nom', 'sg', 'es'],
      ['indef', 'n', 'akk', 'sg', 'es'],
      ['indef', 'm', 'akk', 'sg', 'en'],
      ['indef', 'm', 'nom', 'pl', 'e'],
      ['indef', 'm', 'dat', 'pl', 'en'],
      ['none', 'm', 'gen', 'sg', 'en'],
      ['none', 'n', 'gen', 'sg', 'en'],
      ['none', 'f', 'gen', 'sg', 'er'],
      ['none', 'm', 'dat', 'sg', 'em'],
      ['none', 'f', 'nom', 'pl', 'e'],
      ['none', 'n', 'gen', 'pl', 'er'],
    ];
    for (const [det, gender, c, num, expected] of cases) {
      expect(adjEnding(det, gender, c, num), `${det} ${gender} ${c} ${num}`).toBe(expected);
    }
  });

  it('declines all 15 spec noun phrases with the expected signal word', () => {
    const cases: [string, Det, string | undefined, string | null, Case, Num, string, NP['signal']][] = [
      ['Mann', 'indef', undefined, 'gut', 'nom', 'sg', 'ein guter Mann', 'adj'],
      ['Mann', 'def', undefined, 'gut', 'akk', 'sg', 'den guten Mann', 'det'],
      ['Kind', 'def', undefined, 'klein', 'nom', 'sg', 'das kleine Kind', 'det'],
      ['Frau', 'dies', undefined, 'jung', 'dat', 'sg', 'dieser jungen Frau', 'det'],
      ['Haus', 'poss', 'unser', 'alt', 'akk', 'sg', 'unser altes Haus', 'adj'],
      ['Wohnung', 'poss', 'euer', 'neu', 'dat', 'sg', 'eurer neuen Wohnung', 'det'],
      ['Wein', 'none', undefined, 'gut', 'gen', 'sg', 'guten Weines', 'noun'],
      ['Wasser', 'none', undefined, 'kalt', 'dat', 'sg', 'kaltem Wasser', 'adj'],
      ['Freund', 'kein', undefined, 'gut', 'nom', 'pl', 'keine guten Freunde', 'det'],
      ['Freund', 'none', undefined, 'gut', 'nom', 'pl', 'gute Freunde', 'adj'],
      ['Freund', 'indef', undefined, 'gut', 'dat', 'pl', 'guten Freunden', 'adj'],
      ['Berg', 'def', undefined, 'hoch', 'nom', 'sg', 'der hohe Berg', 'det'],
      ['Zimmer', 'indef', undefined, 'dunkel', 'nom', 'sg', 'ein dunkles Zimmer', 'adj'],
      ['Auto', 'none', undefined, 'teuer', 'nom', 'pl', 'teure Autos', 'adj'],
      ['Mann', 'indef', undefined, null, 'nom', 'sg', 'ein Mann', 'none'],
    ];
    for (const [name, det, poss, adj, c, num, expectedPhrase, expectedSignal] of cases) {
      const res = declineNP(byName(name), det, adj, c, num, poss);
      expect(joinNP(res), `${name} ${det} ${poss ?? ''} ${adj ?? ''} ${c} ${num}`).toBe(expectedPhrase);
      expect(res?.signal, `${name} ${det} signal`).toBe(expectedSignal);
    }
    expect(declineNP(byName('Wasser'), 'def', 'kalt', 'nom', 'pl')).toBeNull();
  });

  it('declines nominalized adjectives', () => {
    const cases: [string, Det, Gender, Case, Num, string][] = [
      ['bekannt', 'def', 'm', 'nom', 'sg', 'Bekannte'],
      ['bekannt', 'indef', 'm', 'nom', 'sg', 'Bekannter'],
      ['bekannt', 'none', 'm', 'nom', 'pl', 'Bekannte'],
      ['bekannt', 'def', 'm', 'dat', 'sg', 'Bekannten'],
      ['deutsch', 'def', 'f', 'nom', 'sg', 'Deutsche'],
      ['neu', 'none', 'n', 'nom', 'sg', 'Neues'],
      ['besonder', 'none', 'n', 'nom', 'sg', 'Besonderes'],
      ['gut', 'def', 'n', 'nom', 'sg', 'Gute'],
      ['beamt', 'indef', 'm', 'nom', 'sg', 'Beamter'],
    ];
    for (const [adj, det, gender, c, num, expected] of cases) {
      expect(nominalized(adj, det, gender, c, num), `${adj} ${det} ${gender} ${c} ${num}`).toBe(expected);
    }
  });

  it('maintains full-table consistency across DECL_NOUNS × all determiners × adjectives × cases × numbers', () => {
    const dets: Det[] = ['def', 'dies', 'indef', 'kein', 'poss', 'none'];
    const adjs: (string | null)[] = [null, 'gut', 'hoch', 'dunkel', 'teuer'];
    for (const { info } of DECL_NOUNS) {
      for (const det of dets) {
        for (const adj of adjs) {
          for (const c of CASES) {
            for (const num of ['sg', 'pl'] as const) {
              const res = declineNP(info, det, adj, c, num, det === 'poss' ? 'euer' : undefined);
              if (num === 'pl' && info.plural === null) {
                expect(res).toBeNull();
                continue;
              }
              expect(res).not.toBeNull();
              const np = res!;
              if (np.signal !== 'none') {
                expect(np[np.signal], `${info.text} ${det} ${adj ?? ''} ${c} ${num} (${np.signal})`).toMatch(/[rsmne]$/);
              }
            }
          }
        }
      }
    }
  });

  it('validates DECL_NOUNS coverage, word records, and nounInfo agreement', () => {
    expect(DECL_NOUNS.length).toBeGreaterThanOrEqual(40);
    const genders = new Set(DECL_NOUNS.map((d) => d.info.gender));
    expect(genders).toEqual(new Set(['m', 'f', 'n']));

    const nDekls = DECL_NOUNS.filter((d) => d.info.nDekl).map((d) => d.word.text);
    expect(nDekls.length).toBeGreaterThanOrEqual(10);
    for (const required of ['Kollege', 'Junge', 'Student', 'Präsident', 'Mensch', 'Nachbar', 'Herr', 'Name', 'Gedanke', 'Löwe']) {
      expect(nDekls, `missing n-Deklination noun: ${required}`).toContain(required);
    }
    expect(DECL_NOUNS.some((d) => d.word.text === 'Herz' && d.info.sg?.dat === 'Herzen' && d.info.sg?.gen === 'Herzens')).toBe(true);

    const seen = new Set<string>();
    for (const { word, info } of DECL_NOUNS) {
      expect(seen.has(word.text), `duplicate DECL_NOUNS word: ${word.text}`).toBe(false);
      seen.add(word.text);
      expectWord(word, 'tools/declNouns');
      const built = nounInfo(word);
      expect(info.text).toBe(built.text);
      expect(info.gender).toBe(built.gender);
      expect(info.plural).toBe(built.plural);
    }
  });

  it('renders /de/tools with the declension table and signal highlights', () => {
    const html = renderTools('/de/tools');
    for (const token of ['變格表', '主格 Nominativ', '屬格 Genitiv', 'de-signal', '規則', '練習模式']) {
      expect(html).toContain(token);
    }
  });
});
