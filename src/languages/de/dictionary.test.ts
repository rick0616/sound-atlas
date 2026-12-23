import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { draftCard } from '../../core/cards';
import { german } from '.';
import { allWords } from './allWords';
import { pick, readPartsLine } from './breakdown';
import { entriesOf, lemmasFor, loadDeDict, parseDeDict, setDeDictLoader, type DeDict } from './dict';
import { baseVerb, borrowed, cleanQuery, dictFirst, germanDictionary, germanPartsOfSpeech, nounLine, originOf, verbLine } from './dictionary';
import { guessGender, hasSuffix, nounGenders, ruleGroups, splitCompound, starsFor, suffixStats } from './gender';
import { isSeparable, pluralOf, toEntry } from './lexicon';
import { DECL_NOUNS } from './tools/declNouns';

let d: DeDict;
beforeAll(async () => {
  setDeDictLoader(async () => [readFileSync('public/data/de-dict.tsv', 'utf8'), readFileSync('public/data/de-forms.tsv', 'utf8')]);
  d = await loadDeDict();
}, 30_000);

describe('de-dict.tsv / de-forms.tsv', () => {
  it('parses rows', () => {
    const p = parseDeDict(
      'Tag\t名詞\tm\tTages/Tags|Tage\ttaːk\tday；daytime\tFrom Middle High German tac.\t\t76\n'
      + 'ankommen\t動詞\t\tkommt an|kam an|angekommen|sein\tˈankɔmən\tto arrive\t\tsep,st\t900\n'
      + 'groß\t形容詞\t\tgrößer|am größten\tɡroːs\tbig\t\t\t100\n',
      'Tage\tTag\nkam\tkommen\n',
    );
    expect(p.entries[0]).toMatchObject({ lemma: 'Tag', genders: ['m'], genitive: ['Tages', 'Tags'], plural: ['Tage'], senses: ['day', 'daytime'], rank: 76 });
    expect(p.entries[1]).toMatchObject({ separable: true, strong: true, verb: { present: 'kommt an', past: ['kam an'], participle: ['angekommen'], aux: ['sein'] } });
    expect(p.entries[2].comparison).toEqual({ comparative: ['größer'], superlative: ['am größten'] });
    expect(p.forms.get('Tage')).toEqual(['Tag']);
  });

  it('is big enough and ranked', () => {
    expect(d.byLemma.size).toBeGreaterThan(20000);
    expect(entriesOf(d, 'sein')[0].rank).toBeLessThan(5);
    expect(entriesOf(d, 'Erfahrung')[0].rank).toBeLessThan(5000);
  });

  it('finds the dictionary form of an inflected word', () => {
    expect(lemmasFor(d, 'Bücher')[0]).toBe('Buch');
    expect(lemmasFor(d, 'ging')[0]).toBe('gehen');
    expect(lemmasFor(d, 'Tierärztinnen')).toEqual(['Tierärztin']);
    expect(lemmasFor(d, 'verstand')).toEqual(expect.arrayContaining(['verstehen', 'Verstand']));
    expect(lemmasFor(d, 'Heute')).toContain('heute');
    expect(lemmasFor(d, 'Weg')).toEqual(expect.arrayContaining(['Weg', 'weg']));
  });
});

describe('dictionary panel', () => {
  it('shows gender, genitive and plural', () => {
    expect(nounLine(entriesOf(d, 'Tag').find((e) => e.pos === '名詞')!)).toBe('der Tag · des Tages／Tags · die Tage');
    expect(nounLine(entriesOf(d, 'Erfahrung')[0])).toBe('die Erfahrung · der Erfahrung · die Erfahrungen');
    expect(nounLine(entriesOf(d, 'Leute')[0])).toBe('die Leute（只有複數）');
  });

  it('shows principal parts, auxiliary and separability', () => {
    const an = entriesOf(d, 'ankommen')[0];
    expect(verbLine(an)).toBe('ankommen – kam an – ist angekommen（er kommt an）');
    expect(an.separable).toBe(true);
    expect(entriesOf(d, 'verstehen')[0].separable).toBe(false);
  });

  it('builds an entry for an inflected form', async () => {
    const e = await germanDictionary('Kollegen');
    expect(e.lemma).toBe('Kollege');
    expect(e.pos).toEqual(['名詞']);
    expect(e.facts?.[0]).toMatchObject({ label: '名詞', text: 'der Kollege · des Kollegen · die Kollegen' });
    expect(e.facts?.[0].note).toContain('n-Deklination');
    expect(e.senses[0].text).toMatch(/colleague/);
    expect(e.warnings.join()).toContain('變化形');
    expect(await germanPartsOfSpeech('Kollege')).toEqual(['名詞']);
  });

  it('declines nouns made from adjectives like adjectives', () => {
    expect(nounLine(entriesOf(d, 'Vorgesetzter')[0])).toBe('der Vorgesetzte · ein Vorgesetzter · des Vorgesetzten · die Vorgesetzten');
    expect(nounLine(entriesOf(d, 'Angestellte')[0])).toBe('die Angestellte · eine Angestellte · der Angestellten · die Angestellten');
    expect(nounLine(entriesOf(d, 'Neues')[0])).toBe('das Neue · ein Neues · des Neuen · 沒有複數');
  });

  it('a word from the dictionary makes the same card as from the word lists or a note', async () => {
    const e = await germanDictionary('Kater');
    expect(e).toMatchObject({ say: 'der Kater', pron: 'ˈkaːtɐ' });
    for (const text of ['Erfahrung', 'Vorgesetzter', 'Maßnahme']) {
      const w = allWords().find((x) => x.text === text)!;
      expect((await germanDictionary(text)).say).toBe(toEntry(w).say);
    }
    const comp = (await germanDictionary('Tag')).related.flatMap((g) => g.words).find((w) => w.text === 'Geburtstag')!;
    expect(comp.say).toBe('der Geburtstag');
  });

  it('knows loanwords, which are not cut into German pieces', () => {
    expect(['Legende', 'Partner'].map((w) => borrowed(d, w))).toEqual([true, true]);
    expect(['Krankenhaus', 'Kaufhaus', 'Handwerk'].map((w) => borrowed(d, w))).toEqual([false, false, false]);
  });

  it('cleans what the pronunciation lookup accepts', () => {
    expect(cleanQuery('über|setzen')).toBe('übersetzen');
    expect(cleanQuery('Tag.')).toBe('Tag');
  });

  it('labels the origin from the etymology', () => {
    expect(originOf('Borrowed from English computer.').originLabel).toBe('外來語 ← 英語');
    expect(originOf('From Latin collēga.').originLabel).toBe('外來語 ← 拉丁語');
    expect(originOf('From Middle High German legende (“story of a saint”), from Late Latin legenda.').originLabel).toBe('早年借進德語的字 ← 晚期拉丁語');
    expect(originOf('From Middle High German tac.').originLabel).toBe('德語固有詞');
    expect(originOf('From Geburt + -s- + Tag.').originLabel).toBe('德語構詞（複合或派生）');
  });

  it('relates verbs on the same base verb and compounds of a noun', async () => {
    expect(baseVerb(d, 'verstehen')).toBe('stehen');
    expect(baseVerb(d, 'anerkennen')).toBe('kennen');
    const v = await germanDictionary('verstehen');
    const verbs = v.related.flatMap((g) => g.words.map((w) => w.text));
    expect(verbs).toEqual(expect.arrayContaining(['bestehen', 'entstehen', 'aufstehen', 'stehen']));
    expect(new Set(verbs).size).toBe(verbs.length);
    expect(v.related.some((g) => g.title === '同一個基本動詞 stehen 的前綴動詞')).toBe(true);
    const t = await germanDictionary('Tag');
    const comp = t.related.flatMap((g) => g.words.map((w) => w.text));
    expect(comp).toContain('Geburtstag');
  });
});

// The site's word lists against Wiktionary. A word the dictionary lacks is skipped; one
// it has must agree on gender, plural and separability.
describe('word lists agree with the dictionary', () => {
  const words = allWords();

  it('nouns have a gender the dictionary gives', () => {
    const bad = words.filter((w) => w.pos === 'N' && w.gender && nounGenders(d, w.text).length && !nounGenders(d, w.text).includes(w.gender))
      .map((w) => `${w.text} ${w.gender} (Wiktionary: ${nounGenders(d, w.text).join('/')})`);
    expect([...new Set(bad)]).toEqual([]);
  });

  // 'ohne' means no plural in everyday use; Wiktionary also lists rare ones (Musiken), so
  // only a plural the site gives is checked. der Rat (advice) borrows die Ratschläge.
  const SUPPLETIVE = new Set(['Rat']);
  it('nouns have a plural the dictionary gives', () => {
    const bad: string[] = [];
    for (const w of words) {
      const mine = w.pos === 'N' && w.plural ? pluralOf(w) : null;
      if (!mine || SUPPLETIVE.has(w.text)) continue;
      const es = entriesOf(d, w.text).filter((e) => e.pos === '名詞' && (!w.gender || e.genders.includes(w.gender)));
      const plurals = es.flatMap((e) => e.plural);
      if (plurals.length && !plurals.includes(mine)) bad.push(`${w.text}: ${mine} (Wiktionary: ${plurals.join('/')})`);
    }
    expect([...new Set(bad)]).toEqual([]);
  });

  it('verbs are separable exactly when the dictionary says so', () => {
    const bad = words.filter((w) => {
      if (w.pos !== 'V') return false;
      const v = entriesOf(d, w.text).find((e) => e.pos === '動詞' && e.verb?.present);
      // Two-way prefixes are both (übersetzen); the morph says which one is meant.
      return v && !/^(durch|hinter|über|um|unter|voll|wider|wieder)/.test(w.text) && v.separable !== isSeparable(w);
    }).map((w) => `${w.morph} (Wiktionary: ${entriesOf(d, w.text).find((e) => e.verb)?.verb?.present})`);
    expect([...new Set(bad)]).toEqual([]);
  });
});

// docs/german-plan.md〈2b〉: ★★★ ≥ 95 %, ★★ ≥ 80 %, ★ only a tendency, counted over the
// dictionary's nouns that really carry the suffix (gender.ts says which). A rating may sit
// up to 3 points past a boundary, so a rebuilt dictionary does not flip it.
describe('2b suffix stars match the dictionary', () => {
  it.each(ruleGroups().map((g) => [g.id, g] as const))('%s', (_id, g) => {
    const s = suffixStats(d, g.suffix, g.gender);
    expect(s.total, `${g.suffix}: too few nouns to judge`).toBeGreaterThanOrEqual(4);
    const lo = starsFor(Math.max(0, s.ratio - 0.03));
    const hi = starsFor(Math.min(1, s.ratio + 0.03));
    const info = `-${g.suffix} → ${g.gender}: ${s.matching}/${s.total} = ${(s.ratio * 100).toFixed(1)}%, exceptions ${s.exceptions.slice(0, 8).map((e) => e.lemma).join(', ')}`;
    expect(g.stars! >= lo && g.stars! <= hi, info).toBe(true);
  });

  it('tells a suffix from letters that only look like one', () => {
    expect(hasSuffix(d, 'Zeitung', 'ung')).toBe(true);
    expect(hasSuffix(d, 'Tanz', 'anz')).toBe(false);
    expect(hasSuffix(d, 'Baum', 'um')).toBe(false);
    expect(hasSuffix(d, 'Kuchen', 'chen')).toBe(false);
    expect(hasSuffix(d, 'Mädchen', 'chen')).toBe(true);
    expect(hasSuffix(d, 'Freundschaft', 'schaft')).toBe(true);
    expect(hasSuffix(d, 'Mutter', 'er')).toBe(false); // not from a verb
    expect(hasSuffix(d, 'Lehrer', 'er')).toBe(true);
    expect(hasSuffix(d, 'Talent', 'ent')).toBe(false); // not a person
  });
});

// 3c and the declension tool: every n-Deklination noun is weak in Wiktionary, the -ns
// group has a genitive in -ns, and the tool's ordinary masculine nouns are not weak.
describe('n-Deklination lists match the dictionary', () => {
  const weak = (w: string) => entriesOf(d, w).some((e) => e.pos === '名詞' && e.weak);
  it('3c names', () => {
    for (const w of ['Kollege', 'Junge', 'Löwe', 'Kunde', 'Student', 'Präsident', 'Journalist', 'Biologe', 'Soldat', 'Herr', 'Nachbar', 'Mensch', 'Held', 'Bär']) {
      expect(weak(w), w).toBe(true);
    }
    // der Friede is listed as a form of der Frieden; both have the genitive des Friedens.
    for (const w of ['Name', 'Gedanke', 'Glaube', 'Wille', 'Buchstabe', 'Friede', 'Funke', 'Same']) {
      const lemma = lemmasFor(d, w)[0];
      expect(entriesOf(d, lemma).flatMap((e) => (e.pos === '名詞' ? e.genitive : [])), w).toContain(`${w}ns`);
    }
    expect(entriesOf(d, 'Herz').find((e) => e.pos === '名詞')?.genitive).toContain('Herzens');
  });

  it('declension tool nouns', () => {
    for (const { word, info } of DECL_NOUNS) {
      if (word.gender !== 'm' || !entriesOf(d, word.text).length) continue;
      expect(weak(word.text), word.text).toBe(!!info.nDekl);
      if (info.genSg) expect(entriesOf(d, word.text).flatMap((e) => e.genitive), word.text).toContain(info.genSg);
    }
  });
});

describe('gender tool', () => {
  it('splits compounds and names the joint', () => {
    expect(splitCompound(d, 'Haustür')).toMatchObject({ first: 'Haus', fuge: '', head: 'Tür' });
    expect(splitCompound(d, 'Arbeitszeit')).toMatchObject({ first: 'Arbeit', fuge: 's', head: 'Zeit' });
    expect(splitCompound(d, 'Freundschaft', 8)).toBeNull();
  });

  it('guesses from the suffix and knows the answer', () => {
    const g = guessGender(d, 'Erfahrung');
    expect(g.known?.genders).toEqual(['f']);
    expect(g.suffix?.group.suffix).toBe('ung');
    expect(g.suffix?.stats.ratio).toBeGreaterThan(0.95);
    expect(guessGender(d, 'Schreibtischlampe').compound).toMatchObject({ head: 'Lampe', genders: ['f'] });
    // The letters match but the rule does not: die Mutter is no -er of a verb, das Talent no person.
    expect(guessGender(d, 'Mutter').suffix).toMatchObject({ applies: false });
    expect(guessGender(d, 'Talent').suffix).toMatchObject({ applies: false });
    expect(guessGender(d, 'Lehrer').suffix).toMatchObject({ applies: true });
    // A word the dictionary lacks still gets the rule.
    expect(guessGender(d, 'Quarkung').suffix).toMatchObject({ applies: true, group: { gender: 'f' } });
  });
});

describe('words the lists only have as a form of another', () => {
  const first = (word: string, sentence?: string) => dictFirst(d, word, pick(word, undefined, sentence), sentence);
  it('are looked up as themselves when the dictionary has them', () => {
    for (const w of ['Macht', 'Leben', 'enden', 'gewinnen', 'gelangen', 'bekannt', 'falls', 'Legende']) expect(first(w), w).toBe(true);
    for (const w of ['gefunden', 'brachte', 'suchten', 'zeit', 'Maßnahmen', 'ankündigen']) expect(first(w), w).toBe(false);
  });
  it('are read from their sentence when there is one', () => {
    expect(first('Macht', 'Die Macht liegt beim Volk.')).toBe(true);
    expect(first('Macht', 'Macht euch keine Sorgen.')).toBe(false);
    expect(first('sagt', 'Sie sagt die Reise ab.')).toBe(false);
  });
});

describe('breakdown on cards', () => {
  it('comes with the dictionary entry and with the words it lists', async () => {
    const x = await germanDictionary('Tierärztinnen');
    expect(x).toMatchObject({ lemma: 'Tierärztin', say: 'die Tierärztin' });
    expect(readPartsLine(x.built!)!.map((p) => p.text)).toEqual(['tier', 'ärzt', 'in']);
    expect((await germanDictionary('Legende')).built).toBeUndefined();
    const listed = x.related.flatMap((g) => g.words).find((w) => w.etymology);
    if (listed) expect(readPartsLine(listed.etymology!)).not.toBeNull();
  });
  it('is kept in the card made from a clicked word', () => {
    const line = 'tier（動物） ＋ ärzt（Arzt 醫生） ＋ -in（女性）';
    expect(draftCard(german, { text: 'Tierärztin', say: 'die Tierärztin', gloss: 'vet', etymology: line }).etymology).toBe(line);
  });
});
