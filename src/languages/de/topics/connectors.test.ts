import { describe, expect, it } from 'vitest';
import { find } from '../breakdown';
import { isCleanSentence } from '../testKit';
import { connectorAt, connectorWord } from '../phrases';
import { analyzeGerman } from '../pronounce';
import { CONNECTOR_NEWS } from './connectorNews';
import { CONNECTOR_QUIZ, CONNECTOR_SETS, CONVERSIONS, setsOf, solved, TOGETHER } from './connectorPairs';
import { caseLabel, connectorKey, connectorOf, CONNECTOR_GROUPS, CONNECTORS, formOfConnector, kindLabel, KINDS } from './connectors';

const HAN = /\p{Script=Han}/u;
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** The word itself in the sentence, not as a part of another. */
const has = (text: string, word: string) => new RegExp(`(?<!\\p{L})${escape(word)}(?!\\p{L})`, 'iu').test(text);

describe('the list of connectors', () => {
  it('has each one once, with everything a card shows', () => {
    expect(CONNECTORS.length).toBeGreaterThan(200);
    expect(new Set(CONNECTORS.map((c) => c.id)).size).toBe(CONNECTORS.length);
    const names = CONNECTORS.flatMap((c) => [c.text, ...c.also].map(connectorKey));
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
    for (const c of CONNECTORS) {
      expect(HAN.test(c.gloss) && HAN.test(c.use) && c.en, c.text).toBeTruthy();
      expect(c.examples.length, c.text).toBeGreaterThan(0);
      expect(kindLabel(c) && KINDS[c.kind].order, c.text).toBeTruthy();
    }
  });
  it('uses the connector in each example', () => {
    for (const c of CONNECTORS) for (const x of c.examples) {
      expect(isCleanSentence(x.de), x.de).toBe(true);
      expect(HAN.test(x.zh), x.zh).toBe(true);
      expect(formOfConnector(c, x.de), `${c.text}: ${x.de}`).toBeTruthy();
    }
  });
  it('gives prepositions their case, and nothing else', () => {
    for (const c of CONNECTORS) {
      if (['P', 'N', 'PN'].includes(c.kind) && c.text !== 'qua') expect(c.gov && caseLabel(c.gov), c.text).toBeTruthy();
      if (['K', 'Adv', 'Sub'].includes(c.kind)) expect(c.gov, c.text).toBeUndefined();
    }
  });
  it('fills every group', () => {
    for (const g of CONNECTOR_GROUPS) {
      expect(CONNECTORS.filter((c) => c.group === g.id).length, g.id).toBeGreaterThan(3);
      expect(HAN.test(g.intro), g.id).toBe(true);
    }
  });
  it('counts only what is in the list', () => {
    const names = new Set(CONNECTORS.map((c) => c.text));
    expect(Object.keys(CONNECTOR_NEWS).filter((n) => !names.has(n))).toEqual([]);
    expect(CONNECTORS.find((c) => c.text === 'jenseits')!.news).toBeGreaterThan(100);
  });
  it('is stressed where Germans stress it, mostly on the second part', () => {
    for (const [word, ipa] of Object.entries({
      jedoch: 'jeˈdɔx', hingegen: 'hɪnˈɡeːɡən', infolge: 'ɪnˈfɔlɡə', zudem: 'tsuˈdeːm', dennoch: 'ˈdɛnɔx', jenseits: 'ˈjeːnˌzaɪ̯ts', dagegen: 'daˈɡeːɡən',
      'im Vorfeld': 'ɪm ˈfoːɐ̯ˌfɛlt', 'zwar … jedoch': 'tsvaːɐ̯ jeˈdɔx',
    })) expect(analyzeGerman(word).output, word).toBe(ipa);
  });
  it('makes one card with the word of the lists, if there is one', () => {
    expect(connectorWord(connectorOf('jedoch')!).text).toBe('jedoch');
    expect(connectorAt(find('jedoch')[0])?.text).toBe('jedoch');
    expect(connectorAt(find('Haus')[0])).toBeUndefined();
  });
});

describe('telling them apart', () => {
  it('compares connectors of the list, each in its own sentence', () => {
    expect(new Set(CONNECTOR_SETS.map((s) => s.id)).size).toBe(CONNECTOR_SETS.length);
    for (const s of CONNECTOR_SETS) {
      expect(HAN.test(s.tip), s.id).toBe(true);
      expect(s.rows.length, s.id).toBeGreaterThan(2);
      for (const r of s.rows) {
        expect(isCleanSentence(r.de), r.de).toBe(true);
        expect(HAN.test(r.when) && HAN.test(r.zh), r.de).toBe(true);
        for (const part of r.word.split(' … ')) expect(has(r.de, part), `${r.word}: ${r.de}`).toBe(true);
      }
    }
  });
  it('knows the sets of a connector', () => {
    expect(setsOf(connectorOf('jedoch')!).map((s) => s.id)).toEqual(['jedoch']);
    expect(setsOf(connectorOf('jenseits')!).map((s) => s.id)).toEqual(['jenseits']);
    expect(setsOf(connectorOf('infolge')!).length).toBeGreaterThan(1);
  });
  it('has clean sentences in the tables', () => {
    for (const x of TOGETHER) {
      expect(has(x.ex1.de, x.one) && has(x.ex2.de, x.two), x.one).toBe(true);
      expect(isCleanSentence(x.ex1.de) && isCleanSentence(x.ex2.de), x.one).toBe(true);
    }
    for (const c of CONVERSIONS) for (const t of [c.sub, c.adv, c.prep]) expect(isCleanSentence(t), t).toBe(true);
  });
});

describe('practice', () => {
  it('has one right answer among three, each with a reason', () => {
    expect(new Set(CONNECTOR_QUIZ.map((x) => x.id)).size).toBe(CONNECTOR_QUIZ.length);
    for (const x of CONNECTOR_QUIZ) {
      expect(x.sentence.split('_').length, x.id).toBe(2);
      expect(isCleanSentence(solved(x)), solved(x)).toBe(true);
      expect(new Set(x.options.map((o) => o.text)).size, x.id).toBe(3);
      expect(x.options.filter((o) => o.text === x.answer).length, x.id).toBe(1);
      for (const o of x.options) expect(HAN.test(o.why), `${x.id}: ${o.text}`).toBe(true);
      // A capital does not give the answer away.
      const capital = x.options.map((o) => /^\p{Lu}/u.test(o.text));
      expect(new Set(capital).size, x.id).toBe(1);
      expect(capital[0], x.id).toBe(/(^|[.!?] )_/.test(x.sentence));
    }
  });
  it('does not always have the answer in the same place', () => {
    for (const at of [0, 1, 2]) expect(CONNECTOR_QUIZ.filter((x) => x.options[at].text === x.answer).length).toBeGreaterThan(4);
  });
});
