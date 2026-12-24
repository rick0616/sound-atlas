import { describe, expect, it } from 'vitest';
import { readFileSync } from 'fs';
import { find, formIn, pick } from '../breakdown';
import { germanCard } from '../cards';
import { entriesOf, parseDeDict } from '../dict';
import { headword, toEntry } from '../lexicon';
import { expectUniqueIds, isCleanSentence } from '../testKit';
import { named, nounSets, sameMeaning, synonymGroups, synonymsOf } from './synonyms';
import { SYNONYM_SETS, SYNONYM_WORDS } from './synonymWords';

const CJK = /\p{Script=Han}/u;

describe('sets of near-synonyms', () => {
  it('have an id, a title in Chinese and English, and a line that tells their words apart', () => {
    expectUniqueIds(SYNONYM_SETS, 'synonym set');
    for (const s of SYNONYM_SETS) {
      expect(s.title, s.id).toMatch(CJK);
      expect(s.en, s.id).toMatch(/^[a-z][a-z ,]+$/);
      expect(s.tip.length, s.id).toBeGreaterThan(10);
      expect(s.members.length, s.id).toBeGreaterThanOrEqual(2);
      expect(s.members.length, s.id).toBeLessThanOrEqual(6);
    }
  });
  it('name each word so that it can be no other, once in a set', () => {
    for (const s of SYNONYM_SETS) {
      for (const m of s.members) expect(named(m.name).map((e) => e.key), `${s.id}: ${m.name}`).toHaveLength(1);
      expect(new Set(s.members.map((m) => named(m.name)[0])).size, s.id).toBe(s.members.length);
    }
  });
  it('say what each word is for, with an example that uses it', () => {
    for (const g of synonymGroups()) {
      for (const m of g.members) {
        const at = `${g.id} ${m.name}`;
        expect(m.use, at).toMatch(CJK);
        expect(isCleanSentence(m.ex.de) && /[.!?]$/.test(m.ex.de), `${at}: ${m.ex.de}`).toBe(true);
        expect(m.ex.zh, at).toMatch(/[。！？]$/);
        expect(formIn(m.e, m.ex.de), `${at}: ${m.ex.de}`).toBeDefined();
      }
    }
  });
  it('hold words of one part of speech, adjectives and adverbs together', () => {
    const kind = (pos: string) => (pos === 'Adv' ? 'A' : pos);
    for (const g of synonymGroups()) expect(new Set(g.members.map((m) => kind(m.e.w.pos))).size, g.id).toBe(1);
  });
  it('name nouns the site or the dictionary has, with the right article', () => {
    const d = parseDeDict(readFileSync('public/data/de-dict.tsv', 'utf8'));
    const gender = { der: 'm', die: 'f', das: 'n' } as Record<string, string>;
    for (const g of synonymGroups()) {
      const kind = g.members[0].e.w.pos;
      if (kind === 'V') expect(g.nouns.length, g.id).toBeGreaterThanOrEqual(2);
      if (kind === 'N') expect(g.nouns, g.id).toEqual([]);
      expect(new Set(g.nouns.map((n) => n.name)).size, g.id).toBe(g.nouns.length);
      for (const n of g.nouns) {
        const at = `${g.id}: ${n.name}`;
        expect(n.gloss, at).toMatch(CJK);
        const same = find(n.text).filter((e) => e.w.text === n.text && e.w.pos === 'N');
        // Not a site word with another article by mistake.
        expect(Boolean(n.e), at).toBe(same.length > 0);
        if (!n.e) expect(entriesOf(d, n.text).some((e) => e.pos === '名詞' && (e.genders as string[]).includes(gender[n.name.slice(0, 3)])), at).toBe(true);
      }
    }
  });
  it('use every word that was added for them', () => {
    const used = new Set(synonymGroups().flatMap((g) => [...g.members.map((m) => m.e.w), ...g.nouns.map((n) => n.e?.w)]));
    expect(SYNONYM_WORDS.filter((s) => !used.has(s.w)).map((s) => s.w.text)).toEqual([]);
  });
});

describe('near-synonyms of a word', () => {
  const heads = (w: string) => synonymsOf(find(w)[0]).flatMap((g) => g.members.map((m) => headword(m.e.w)));
  it('are the set it is in', () => {
    expect(heads('verzögern')).toEqual(heads('sich verspäten'));
    expect(heads('verzögern')).toEqual(expect.arrayContaining(['sich verspäten', 'verschieben', 'vertagen']));
  });
  it('are on its card, with an example for words that had none', () => {
    const c = germanCard(toEntry(find('sich verspäten')[0].w))!;
    expect(c.related).toEqual(expect.arrayContaining(['verzögern', 'verschieben']));
    expect(c.example).toMatchObject({ text: 'Der Zug aus Köln verspätet sich um zehn Minuten.', form: 'verspätet' });
  });
  it('are those of its verb for a noun, unless it has a set of its own', () => {
    expect(nounSets('Verzögerung').map((g) => g.id)).toEqual(['delay']);
    expect(nounSets('Verschiebung').map((g) => g.id)).toEqual(['delay']);
    expect(nounSets('Anstieg')).toEqual([]);
    expect(synonymsOf(find('Anstieg')[0]).map((g) => g.id)).toEqual(['growth']);
    expect(germanCard(toEntry(find('Verzögerung')[0].w))!.related).toEqual(expect.arrayContaining(['die Verspätung', 'der Aufschub']));
  });
  it('are found by meaning for words without a set', () => {
    const auto = (key: string) => { const e = pick('', key)!; return sameMeaning(e.w, e).map((x) => x.w.text); };
    expect(auto(find('hervorheben')[0].key)).toContain('betonen');
    // To execute a person or a plan: the same English, another meaning.
    expect(auto(find('hinrichten')[0].key)).toEqual([]);
    expect(sameMeaning({ pos: 'V', en: '(transitive) to attack' }).map((e) => e.w.text)).toEqual(['angreifen']);
  });
});
