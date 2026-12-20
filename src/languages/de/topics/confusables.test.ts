import { createElement as h } from 'react';
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { WordPanelProvider } from '../../../components/WordPanel';
import Topics from '../../../pages/Topics';
import { WORD_SOURCES } from '../allWords';
import { german } from '../index';
import { headword, isSeparable } from '../lexicon';
import { expectUniqueIds, expectVerbIn, expectWord, isCleanSentence } from '../testKit';
import { CONFUSABLES, splitSentenceByPieces } from './confusables';

const CJK = /[\u3400-\u9fff]/;

const MANDATORY_SETS: Record<string, string[]> = {
  halten: ['erhalten', 'behalten', 'enthalten', 'sich verhalten'],
  fahren: ['erfahren', 'sich verfahren', 'das Verfahren'],
  lassen: ['entlassen', 'verlassen', 'erlassen', 'überlassen'],
  kennen: ['erkennen', 'bekennen', 'anerkennen'],
  raten: ['beraten', 'verraten', 'erraten'],
  stellen: ['bestellen', 'erstellen', 'herstellen', 'darstellen', 'feststellen', 'vorstellen'],
  ziehen: ['erziehen', 'beziehen', 'entziehen', 'verziehen', 'verzeihen'],
  setzen: ['ersetzen', 'versetzen', 'besetzen', 'übersetzen'],
  sprechen: ['versprechen', 'besprechen', 'entsprechen', 'widersprechen'],
  tragen: ['ertragen', 'vertragen', 'betragen', 'übertragen', 'beitragen'],
  sorgen: ['besorgen', 'versorgen', 'entsorgen'],
  greifen: ['begreifen', 'ergreifen', 'angreifen', 'eingreifen'],
  richten: ['berichten', 'errichten', 'unterrichten', 'einrichten'],
  kommen: ['bekommen', 'entkommen', 'umkommen', 'ankommen'],
};

describe('German confusable verb sets (AG-DE-3)', () => {
  it('contains at least 40 sets with unique IDs and valid DeWord entries', () => {
    expect(CONFUSABLES.length).toBeGreaterThanOrEqual(40);
    expectUniqueIds(CONFUSABLES, 'confusable set');

    for (const set of CONFUSABLES) {
      expect(set.title.trim().length, `${set.id}: empty title`).toBeGreaterThan(0);
      expect(set.tip.trim().length > 0 && CJK.test(set.tip), `${set.id}: tip must be Chinese`).toBe(true);
      expect(set.words.length, `${set.id}: must have at least 2 words`).toBeGreaterThanOrEqual(2);
      for (const w of set.words) expectWord(w, `confusables/${set.id}`);
    }
  });

  it('includes all 14 mandatory sets and their exact required words', () => {
    const byId = new Map(CONFUSABLES.map((s) => [s.id, s]));
    for (const [id, required] of Object.entries(MANDATORY_SETS)) {
      const set = byId.get(id);
      expect(set, `missing mandatory set: ${id}`).toBeDefined();
      const heads = set!.words.map((w) => headword(w));
      for (const expectedWord of required) {
        expect(heads, `${id} missing ${expectedWord}`).toContain(expectedWord);
      }
    }

    const setzen = byId.get('setzen')!;
    const uebersetzen = setzen.words.find((w) => w.text === 'übersetzen');
    expect(uebersetzen?.morph, 'übersetzen in setzen must be inseparable (翻譯)').toBe('über+setzen');
  });

  it('validates every cloze item, unique whole-word pieces, and coverage of every word', () => {
    for (const set of CONFUSABLES) {
      const covered = new Set<number>();

      for (const [idx, item] of set.items.entries()) {
        const at = `${set.id}[${idx}]`;
        expect(Number.isInteger(item.answer), `${at}: answer must be integer`).toBe(true);
        expect(item.answer >= 0 && item.answer < set.words.length, `${at}: answer out of range`).toBe(true);
        covered.add(item.answer);

        expect(isCleanSentence(item.sentence), `${at}: unclean sentence`).toBe(true);
        expect(item.gloss.trim().length > 0 && CJK.test(item.gloss), `${at}: gloss must be Chinese`).toBe(true);
        expect(item.pieces.length, `${at}: pieces must not be empty`).toBeGreaterThan(0);
        expect(new Set(item.pieces).size, `${at}: duplicate pieces`).toBe(item.pieces.length);

        const target = set.words[item.answer];
        if (target.pos === 'V') {
          expectVerbIn(item.sentence, target, item.pieces, at);
        } else if (target.pos === 'N') {
          expect(item.pieces.length, `${at}: noun must have exactly 1 piece`).toBe(1);
          expect(item.pieces[0].startsWith(target.text), `${at}: noun piece must start with ${target.text}`).toBe(true);
        }

        const tokens = item.sentence.split(/[^A-Za-zÄÖÜäöüß]+/).filter(Boolean);
        const lowerTokens = tokens.map((t) => t.toLowerCase());
        for (const piece of item.pieces) {
          const exactCount = tokens.filter((t) => t === piece).length;
          const lowerCount = lowerTokens.filter((t) => t === piece.toLowerCase()).length;
          expect(exactCount, `${at}: "${piece}" must appear exactly once (exact case) in "${item.sentence}"`).toBe(1);
          expect(lowerCount, `${at}: "${piece}" must appear exactly once (case-insensitive) in "${item.sentence}"`).toBe(1);
        }
      }

      for (let wi = 0; wi < set.words.length; wi++) {
        expect(covered.has(wi), `${set.id}: word #${wi} (${headword(set.words[wi])}) has no cloze item`).toBe(true);
      }
    }
  });

  it('splits at least half of separable verb cloze items', () => {
    const sepItems = CONFUSABLES.flatMap((set) =>
      set.items.filter((item) => isSeparable(set.words[item.answer])),
    );
    const splitItems = sepItems.filter((item) => item.pieces.length === 2);
    expect(sepItems.length).toBeGreaterThan(0);
    expect(splitItems.length * 2, `only ${splitItems.length}/${sepItems.length} separable items are split`).toBeGreaterThanOrEqual(
      sepItems.length,
    );
  });

  it('splitSentenceByPieces matches only whole target words', () => {
    expect(splitSentenceByPieces('Er hat es erhalten.', ['erhalten'])).toEqual([
      { text: 'Er', matched: false },
      { text: ' ', matched: false },
      { text: 'hat', matched: false },
      { text: ' ', matched: false },
      { text: 'es', matched: false },
      { text: ' ', matched: false },
      { text: 'erhalten', matched: true },
      { text: '.', matched: false },
    ]);

    expect(splitSentenceByPieces('Ich erkenne das Land an.', ['erkenne', 'an'])).toEqual([
      { text: 'Ich', matched: false },
      { text: ' ', matched: false },
      { text: 'erkenne', matched: true },
      { text: ' ', matched: false },
      { text: 'das', matched: false },
      { text: ' ', matched: false },
      { text: 'Land', matched: false },
      { text: ' ', matched: false },
      { text: 'an', matched: true },
      { text: '.', matched: false },
    ]);

    const onlyAn = splitSentenceByPieces('Man kann das an der Wand sehen.', ['an']);
    expect(onlyAn.filter((t) => t.matched).map((t) => t.text)).toEqual(['an']);
  });

  it('registers confusables in german module and word sources, and renders /de/topics/confusables', () => {
    const article = german.articles.find((a) => a.id === 'confusables');
    expect(article).toBeDefined();
    expect(article?.title).toBe('易混淆動詞：一組一組分清楚');
    expect(article?.native).toBe('Verwechslungsgefahr');

    const src = WORD_SOURCES.find((s) => s.source === 'topics/confusables');
    expect(src).toBeDefined();
    expect(src!.words.length).toBe(CONFUSABLES.flatMap((s) => s.words).length);

    const html = renderToString(
      h(
        MemoryRouter,
        { initialEntries: ['/de/topics/confusables'] },
        h(
          WordPanelProvider,
          null,
          h(Routes, null, h(Route, { path: ':lang/topics/:id', element: h(Topics) })),
        ),
      ),
    );
    const normalized = html.replace(/<!-- -->/g, '');
    for (const token of [
      '易混淆動詞：一組一組分清楚',
      'Verwechslungsgefahr',
      'erhalten',
      'sich </span>verhalten',
      'das </span>Verfahren',
      'verzeihen',
      '填空練習',
      '＿＿＿',
    ]) {
      expect(normalized, `rendered HTML missing token: ${token}`).toContain(token);
    }
  });
});
