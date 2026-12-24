import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseDeDict } from '../dict';
import { adviseFuge, countOf, cutCompound, fugeRule, fugeStats, hasS, join, nounFor, parseFugen } from '../fugen';
import { isCleanWord } from '../testKit';
import { ADJECTIVES, BOTH, compound, FUGE_QUIZ, FUGE_STEPS, LEARN, MEANINGS, RIGHT, VERB_COMPOUNDS, type Compound } from './fugenWords';

const read = (f: string) => readFileSync(`public/data/${f}`, 'utf8');
const all = parseFugen(read('de-fugen.tsv'));
const d = parseDeDict(read('de-dict.tsv'), read('de-forms.tsv'));
const HAN = /\p{Script=Han}/u;
const learnt = LEARN.flatMap((g) => g.words);
const withS = (text: string) => all.get(text)!.uses.reduce((n, u) => n + (hasS(u.link) ? u.count : 0), 0);
const ruleOf = (text: string) => fugeRule({ text, infinitive: all.get(text)?.infinitive });
/** The link as the counts write it. */
const linkOf = (c: Compound) => (c.link !== '~' && c.stem.length < c.first.length ? `-e${c.link}` : c.link);
const usesOf = (word: string) => all.get(word)?.uses.map((u) => u.link) ?? [];

const compounds = [
  ...FUGE_STEPS.flatMap((s) => [...s.examples, ...s.but.flatMap((b) => b.words)]),
  ...learnt.flatMap((w) => [...w.examples, ...(w.but?.words ?? [])]),
  ...VERB_COMPOUNDS.flatMap((v) => [v.plain, v.linked]),
  ...BOTH.flatMap((b) => [b.s, b.plain]),
  ...MEANINGS.flatMap((m) => m.words),
  ...FUGE_QUIZ.map((q) => q.right),
];

describe('the counts', () => {
  it('have thousands of compounds, most first', () => {
    const counts = [...all.values()].map(countOf);
    expect(counts.reduce((a, b) => a + b)).toBeGreaterThan(20000);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
    expect(all.get('Arbeit')!.uses.map((u) => u.link)).toEqual(['s', '']);
    expect(all.get('Leben')!.infinitive).toBe(true);
    expect(all.get('Daten')!.infinitive).toBe(false);
  });
});

describe('the questions', () => {
  it('hold as often as the page says', () => {
    const stats = fugeStats(all);
    for (const step of FUGE_STEPS) {
      const of = step.rules.map((r) => stats.get(r)!);
      const total = of.reduce((n, s) => n + s.total, 0);
      const s = of.reduce((n, x) => n + x.withS, 0);
      expect(Math.round((100 * (step.s ? s : total - s)) / total), step.ask).toBe(step.share);
    }
  });
  it('get as many compounds right as the page says, alone and with the words to learn', () => {
    const known = new Set(learnt.map((w) => w.noun));
    let [total, rules, learned] = [0, 0, 0];
    for (const [text, n] of all) {
      const s = withS(text);
      const right = ruleOf(text).s ? s : countOf(n) - s;
      total += countOf(n);
      rules += right;
      learned += known.has(text) ? s : right;
    }
    expect(Math.floor((100 * rules) / total)).toBe(RIGHT.rules);
    expect(Math.floor((100 * learned) / total)).toBe(RIGHT.learned);
  });
  it('fit their own examples, and cover every rule once', () => {
    for (const s of FUGE_STEPS) for (const c of s.examples) expect(s.rules, c.word).toContain(ruleOf(c.first).id);
    const rules = FUGE_STEPS.flatMap((s) => s.rules);
    expect(new Set(rules).size).toBe(rules.length);
    // „plain“ is told as an exception of the prefixed verbs.
    for (const id of fugeStats(all).keys()) if (id !== 'plain') expect(rules).toContain(id);
  });
  it('say about half n, a third nothing, the rest without its e for nouns in -e', () => {
    const e = new Map<string, number>();
    for (const [text, n] of all) if (text.endsWith('e')) for (const u of n.uses) e.set(u.link, (e.get(u.link) ?? 0) + u.count);
    const total = [...e.values()].reduce((a, b) => a + b);
    expect(e.get('n')! / total).toBeCloseTo(0.46, 1);
    expect(e.get('')! / total).toBeCloseTo(0.34, 1);
  });
  it('keep words that only look alike apart', () => {
    for (const [word, id] of [
      ['Sprung', 'short'], ['Schwung', 'short'], ['Dung', 'short'], ['Aluminium', 'open'], ['Museum', 'suffix'], ['Nachricht', 'open'], ['Unterricht', 'verbal'],
      ['Ausbau', 'plain'], ['Montag', 'open'], ['Feiertag', 'last'], ['Fahrrad', 'open'], ['Boden', 'open'], ['Leben', 'infinitive'], ['Konferenz', 'sound'],
    ] as const) expect(ruleOf(word).id, word).toBe(id);
  });
});

describe('the words to learn', () => {
  it('are the ones the questions get wrong', () => {
    expect(new Set(learnt.map((w) => w.noun)).size).toBe(learnt.length);
    for (const w of learnt) {
      expect(ruleOf(w.noun).s, w.noun).toBe(false);
      expect(withS(w.noun) / countOf(all.get(w.noun)!), w.noun).toBeGreaterThan(0.5);
      for (const c of w.examples) expect([c.first, c.link], c.word).toEqual([w.noun, w.link]);
      for (const c of w.but?.words ?? []) expect(c.link, c.word).not.toBe(w.link);
    }
  });
});

describe('the compounds', () => {
  it('are spelled right, with a joint the counts know', () => {
    // What the counts do not have: a word the news never uses, and a second part that is no noun.
    const missing = new Set(['Abfahrtszeit', 'Rechtsprechung']);
    for (const c of compounds) {
      expect(isCleanWord(c.word) && /^[A-ZÄÖÜ][a-zäöüß]+$/.test(c.word), c.word).toBe(true);
      expect(HAN.test(c.zh) || BOTH.some((b) => b.plain === c), c.word).toBe(true);
      expect(nounFor(d, c.first), c.word).toBe(c.first);
      if (!missing.has(c.word)) expect(usesOf(c.first), c.word).toContain(linkOf(c));
    }
    for (const a of ADJECTIVES) expect(/^[a-zäöüß]+$/.test(a.word) && HAN.test(a.zh), a.word).toBe(true);
  });
  it('are cut where the page cuts them', () => {
    for (const c of compounds) {
      if (c.word === 'Tagebuch') continue; // die Tage, or an old -e-
      const cut = cutCompound(d, all, c.word);
      expect([cut?.first, cut?.link], c.word).toEqual([c.first, linkOf(c)]);
    }
  });
  it('reads the notation', () => {
    expect(compound('Hilf(e)+s+mittel｜工具')).toEqual({ word: 'Hilfsmittel', first: 'Hilfe', stem: 'Hilf', link: 's', rest: 'mittel', zh: '工具' });
    expect(compound('Volk+~Völker+recht｜國際法')).toMatchObject({ word: 'Völkerrecht', first: 'Volk', link: '~' });
    expect(compound('Haus+tür｜家門')).toMatchObject({ word: 'Haustür', link: '' });
  });
});

describe('the practice', () => {
  it('has one right answer and no real word among the wrong ones', () => {
    for (const q of FUGE_QUIZ) {
      expect(q.right.word.toLowerCase().endsWith(q.second.toLowerCase()), q.right.word).toBe(true);
      expect(new Set([q.right.word, ...q.wrong]).size, q.right.word).toBe(q.wrong.length + 1);
      for (const w of q.wrong) {
        expect(isCleanWord(w), w).toBe(true);
        expect(d.byLower.has(w.toLowerCase()), w).toBe(false);
      }
      expect(HAN.test(q.why), q.right.word).toBe(true);
    }
    expect(new Set(FUGE_QUIZ.map((q) => q.right.word)).size).toBe(FUGE_QUIZ.length);
  });
});

describe('looking a word up', () => {
  const advise = (text: string) => adviseFuge(d, all, text);
  it('takes a noun, a compound, two words, or a compound as the first word', () => {
    expect(advise('die Regierung')).toMatchObject({ first: 'Regierung', rule: 'suffix', link: 's', known: true });
    expect(advise('arbeitsplätze')).toMatchObject({ first: 'Arbeit', second: 'Platz', link: 's', typed: 'Arbeitsplätze', typedLink: 's' });
    expect(advise('Verkehr Mittel')).toMatchObject({ first: 'Verkehr', second: 'Mittel', built: 'Verkehrsmittel' });
    expect(advise('Hilfe + Mittel')).toMatchObject({ built: 'Hilfsmittel' });
    expect(advise('Schule Buch')).toMatchObject({ built: 'Schulbuch' });
    expect(advise('Arbeitsmarktpolitik')).toMatchObject({ first: 'Arbeitsmarkt', link: '' });
    expect(advise('Arbeitsmarkt')).toMatchObject({ first: 'Arbeit' });
    expect(advise('Arbeitsmarkt-')).toMatchObject({ first: 'Arbeitsmarkt', link: '' });
    expect(advise('Arbeitsmarkt-')!.typed).toBeUndefined();
  });
  it('finds the joint in words that can be read two ways', () => {
    for (const [word, first, link] of [
      ['Arbeitsamt', 'Arbeit', 's'], ['Staatsangehörigkeit', 'Staat', 's'], ['Landwirtschaft', 'Land', ''], ['Wörterbuch', 'Wort', '~'], ['Hilfsmittel', 'Hilfe', '-es'],
    ]) expect(cutCompound(d, all, word), word).toMatchObject({ first, link });
    for (const word of ['Hochzeit', 'Wirtschaft', 'Regierung', 'Tisch', 'Vertrag', 'Zukunft', 'Ausland', 'Interesse', 'Schmetterling']) expect(cutCompound(d, all, word), word).toBeUndefined();
  });
  it('points out a spelling nobody uses, and leaves real words alone', () => {
    expect(advise('Umweltsschutz')).toMatchObject({ odd: 's', built: 'Umweltschutz' });
    expect(advise('Arbeitgeber')).toMatchObject({ link: 's', typedLink: '' });
    expect(advise('Regierungkrise')).toMatchObject({ odd: '', built: 'Regierungskrise' });
    for (const word of ['Arbeitgeber', 'Landwirtschaft', 'Königreich', 'Stellungnahme', 'Rathaus', 'Mitgliederversammlung']) expect(advise(word)!.odd, word).toBeUndefined();
  });
  it('goes by the rule where there are no examples, and refuses what is no noun', () => {
    expect(advise('Verfügbarmachung')).toMatchObject({ known: false, rule: 'suffix', link: 's' });
    for (const bad of ['', '   ', '123', 'eins zwei drei', '政府']) expect(advise(bad), bad).toBeUndefined();
  });
  it('joins', () => {
    expect([join('Hilfe', '-es', 'Mittel'), join('Schule', '-e', 'Buch'), join('Name', 'ns', 'Tag'), join('Haus', '', 'Tür'), join('Land', '~', 'Spiel')])
      .toEqual(['Hilfsmittel', 'Schulbuch', 'Namenstag', 'Haustür', undefined]);
  });
});
