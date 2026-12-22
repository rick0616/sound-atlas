import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { WordPanelProvider } from '../../../components/WordPanel';
import Topics from '../../../pages/Topics';
import { WORD_SOURCES } from '../allWords';
import { german } from '../index';
import { verbParts } from '../lexicon';
import { expectUniqueIds, expectVerbIn, expectWord, isCleanSentence } from '../testKit';
import { prepCompound } from './verbPrep';
import NvvTopic from './NvvTopic';
import {
  NVV,
  blankVerbInPhrase,
  buildDeterministicVerbOptions,
  competingVerbsFor,
  nounPartOf,
} from './nvv';

const CJK = /[\u3400-\u9fff]/;
const PHRASE_CHARS = /^[A-Za-zÄÖÜäöüß ]+$/;
const ALWAYS_DAT = new Set(['mit', 'von', 'zu', 'aus', 'bei', 'nach', 'seit']);
const ALWAYS_AKK = new Set(['für', 'um', 'gegen', 'durch', 'ohne']);

const MANDATORY_PHRASES = [
  'zur Verfügung stellen',
  'in Frage kommen',
  'in Kauf nehmen',
  'zum Ausdruck bringen',
  'in Betracht ziehen',
  'in Anspruch nehmen',
  'Rücksicht nehmen auf',
  'eine Rolle spielen',
  'eine Entscheidung treffen',
  'Kritik üben an',
  'in Kraft treten',
  'zur Sprache bringen',
];

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const hasWholeWord = (text: string, word: string) =>
  new RegExp(`(?<![A-Za-zÄÖÜäöüß])${escapeRegExp(word)}(?![A-Za-zÄÖÜäöüß])`, 'i').test(text);

describe('German Nomen-Verb-Verbindungen topic (AG-DE-11)', () => {
  it('has unique IDs, >= 30 entries, valid DeWord records, and all mandatory phrases', () => {
    expectUniqueIds(NVV, 'Nvv');
    expect(NVV.length).toBeGreaterThanOrEqual(30);

    const phrases = new Set(NVV.map((item) => item.phrase));
    for (const mandatory of MANDATORY_PHRASES) {
      expect(phrases.has(mandatory), `missing mandatory phrase: ${mandatory}`).toBe(true);
    }

    for (const item of NVV) {
      const at = `nvv/${item.id}`;
      expectWord(item.noun, `${at} noun`);
      expectWord(item.verb, `${at} verb`);
      expect(item.noun.pos, `${at}: noun must be N`).toBe('N');
      expect(item.verb.pos, `${at}: verb must be V`).toBe('V');
      expect(verbParts(item.verb.morph).prefixes.length, `${at}: verb must be a base verb`).toBe(0);

      if (item.verb.text === 'kommen' || item.verb.text === 'treten') {
        expect(item.verb.aux, `${at}: ${item.verb.text} must use aux sein`).toBe('sein');
      }

      if (item.simple) {
        expectWord(item.simple, `${at} simple`);
        expect(item.simple.pos, `${at}: simple must be V`).toBe('V');
      }

      expect(item.gloss.trim().length > 0 && CJK.test(item.gloss), `${at}: gloss must be Chinese`).toBe(true);
      expect(item.register === '書面' || item.register === '中性', `${at}: invalid register ${item.register}`).toBe(true);
    }
  });

  it('validates phrase shape, trailing verb/prep, preposition case, and blanking helper', () => {
    for (const item of NVV) {
      const at = `nvv/${item.id}`;
      expect(isCleanSentence(item.phrase), `${at}: phrase is not clean`).toBe(true);
      expect(PHRASE_CHARS.test(item.phrase), `${at}: phrase must contain only letters and spaces`).toBe(true);
      expect(hasWholeWord(item.phrase, item.noun.text), `${at}: phrase missing noun ${item.noun.text}`).toBe(true);

      const expectedEnding = item.prep ? `${item.verb.text} ${item.prep}` : item.verb.text;
      expect(item.phrase.endsWith(` ${expectedEnding}`), `${at}: phrase "${item.phrase}" must end with " ${expectedEnding}"`).toBe(true);

      if (item.prep) {
        expect(item.prepCase === 'akk' || item.prepCase === 'dat', `${at}: prep ${item.prep} needs prepCase`).toBe(true);
        if (ALWAYS_DAT.has(item.prep)) expect(item.prepCase, `${at}: ${item.prep} must take dat`).toBe('dat');
        if (ALWAYS_AKK.has(item.prep)) expect(item.prepCase, `${at}: ${item.prep} must take akk`).toBe('akk');
      } else {
        expect(item.prepCase, `${at}: prepCase without prep`).toBeUndefined();
      }

      const blanked = blankVerbInPhrase(item);
      expect(blanked.split('＿＿').length, `${at}: blankVerbInPhrase must have one blank: ${blanked}`).toBe(2);
      expect(nounPartOf(item).length, `${at}: empty nounPart`).toBeGreaterThan(0);
    }

    expect(blankVerbInPhrase(NVV.find((x) => x.id === 'zur-verfuegung-stellen')!)).toBe('zur Verfügung ＿＿');
    expect(blankVerbInPhrase(NVV.find((x) => x.id === 'ruecksicht-nehmen-auf')!)).toBe('Rücksicht ＿＿ auf');
  });

  it('validates example sentences, verb pieces, nouns, prepositions/compounds, and Chinese glosses', () => {
    for (const item of NVV) {
      const at = `nvv/${item.id} example`;
      const { sentence, pieces, gloss } = item.example;
      expectVerbIn(sentence, item.verb, pieces, at);
      expect(pieces.length, `${at}: base functional verb uses 1 piece`).toBe(1);

      const tokens = sentence.split(/[^A-Za-zÄÖÜäöüß]+/).filter(Boolean);
      const exactCount = tokens.filter((t) => t === pieces[0]).length;
      expect(exactCount, `${at}: "${pieces[0]}" must appear exactly once (exact case) in "${sentence}"`).toBe(1);

      expect(hasWholeWord(sentence, item.noun.text), `${at}: sentence missing noun ${item.noun.text}`).toBe(true);
      expect(gloss.trim().length > 0 && CJK.test(gloss), `${at}: example gloss must be Chinese`).toBe(true);

      if (item.prep) {
        const da = prepCompound(item.prep, 'da');
        const wo = prepCompound(item.prep, 'wo');
        const hasPrep = hasWholeWord(sentence, item.prep) || hasWholeWord(sentence, da) || hasWholeWord(sentence, wo);
        expect(hasPrep, `${at}: sentence missing ${item.prep} / ${da} / ${wo}`).toBe(true);
      }
    }
  });

  it('has at least 6 functional verbs with 2 or more entries', () => {
    const counts = new Map<string, number>();
    for (const item of NVV) {
      counts.set(item.verb.text, (counts.get(item.verb.text) ?? 0) + 1);
    }
    const multiVerbs = Array.from(counts.values()).filter((c) => c >= 2).length;
    expect(multiVerbs).toBeGreaterThanOrEqual(6);
  });

  it('builds unambiguous 4-choice quiz options for every item', () => {
    for (let i = 0; i < NVV.length; i++) {
      const item = NVV[i];
      const options = buildDeterministicVerbOptions(i);
      expect(options.length, `${item.id}: must have 4 options`).toBe(4);
      expect(new Set(options).size, `${item.id}: options must be unique`).toBe(4);
      expect(options, `${item.id}: options must contain answer ${item.verb.text}`).toContain(item.verb.text);

      const competing = competingVerbsFor(item);
      for (const opt of options) {
        if (opt !== item.verb.text) {
          expect(competing.has(opt), `${item.id}: distractor ${opt} also validly pairs with "${nounPartOf(item)}"`).toBe(false);
        }
      }
    }
  });

  it('registers nvv in german module and word sources and renders /de/topics/nvv', () => {
    const article = german.articles.find((a) => a.id === 'nvv');
    expect(article).toBeDefined();
    expect(article?.title).toBe('Nomen-Verb-Verbindungen：名詞＋功能動詞');
    expect(article?.native).toBe('Funktionsverbgefüge');

    const src = WORD_SOURCES.find((s) => s.source === 'topics/nvv');
    expect(src).toBeDefined();
    const expectedLen = NVV.flatMap((n) => [n.noun, n.verb, ...(n.simple ? [n.simple] : [])]).length;
    expect(src!.words.length).toBe(expectedLen);

    const html = renderToString(
      h(
        MemoryRouter,
        { initialEntries: ['/de/topics/nvv'] },
        h(
          WordPanelProvider,
          null,
          h(Routes, null, h(Route, { path: ':lang/topics/:id', element: h(Topics) })),
        ),
      ),
    );
    const normalized = html.replace(/<!-- -->/g, '');
    for (const token of [
      'Nomen-Verb-Verbindungen：名詞＋功能動詞',
      'Funktionsverbgefüge',
      '依動詞',
      '練習',
      'zur Verfügung stellen',
      'in Betracht ziehen',
      'Rücksicht nehmen auf',
      'in Kraft treten',
      'zur Verfügung ＿＿',
      '/de/topics/ablaut?family=sprech',
      '/de/topics/root-matrix?root=sprech',
    ]) {
      expect(normalized, `rendered HTML missing token: ${token}`).toContain(token);
    }
  });

  it('omits cross-links when target articles are absent', () => {
    const mockLang = { ...german, articles: [] };
    const html = renderToString(
      h(
        MemoryRouter,
        null,
        h(WordPanelProvider, null, h(NvvTopic, { lang: mockLang })),
      ),
    );
    expect(html).not.toContain('/de/topics/ablaut');
    expect(html).not.toContain('/de/topics/root-matrix');
  });
});
