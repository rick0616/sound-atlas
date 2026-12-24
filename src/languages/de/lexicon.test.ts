import { describe, expect, it } from 'vitest';
import { glossLine, headword, isSeparable, parseMorph, pluralOf, toEntry, umlaut, unmorph, verbParts, type DeWord } from './lexicon';
import { VERB_PREFIXES, prefixAllows, prefixInfo } from './prefixes';
import { ROOT_FORMS, rootForms } from './roots';
import { expectUniqueIds, expectVerbIn, expectWord, isCleanSentence, isCleanWord } from './testKit';

const v = (text: string, morph: string, root: string, gloss: string, extra: Partial<DeWord> = {}): DeWord =>
  ({ text, morph, pos: 'V', root, gloss, ...extra });
const n = (text: string, morph: string, gender: 'm' | 'f' | 'n', plural: string, root: string, gloss: string): DeWord =>
  ({ text, morph, pos: 'N', gender, plural, root, gloss });

const anerkennen = v('anerkennen', 'an|er+kennen', 'kenn', '承認、認可');
const verlaufen = v('verlaufen', 'ver+laufen', 'lauf', '迷路', { refl: true });
const uebersetzen = v('übersetzen', 'über+setzen', 'setz', '翻譯');
const uebersetzenSep = v('übersetzen', 'über|setzen', 'setz', '擺渡', { aux: 'haben/sein' });
const erfahrung = n('Erfahrung', 'Er+fahr+ung', 'f', '-en', 'fahr', '經驗');
const verstand = n('Verstand', 'Ver+stand', 'm', 'ohne', 'steh', '理智');

describe('morph', () => {
  it('splits into parts and joins', () => {
    expect(parseMorph('an|er+kennen')).toEqual({ segments: ['an', 'er', 'kennen'], joins: ['|', '+'] });
    expect(unmorph('Er+fahr+ung')).toBe('Erfahrung');
    expect(verbParts('an|er+kennen')).toEqual({ prefixes: [{ text: 'an', sep: true }, { text: 'er', sep: false }], base: 'kennen' });
    expect(verbParts('gehen')).toEqual({ prefixes: [], base: 'gehen' });
  });

  it('tells separable from inseparable by the first join', () => {
    expect(isSeparable(anerkennen)).toBe(true);
    expect(isSeparable(uebersetzen)).toBe(false);
    expect(isSeparable(uebersetzenSep)).toBe(true);
    expect(isSeparable(erfahrung)).toBe(false);
  });
});

describe('plural', () => {
  const cases: [string, string, string | null][] = [
    ['Haus', '¨-er', 'Häuser'], ['Zug', '¨-e', 'Züge'], ['Vater', '¨-', 'Väter'], ['Apfel', '¨-', 'Äpfel'],
    ['Ausgang', '¨-e', 'Ausgänge'], ['Raum', '¨-e', 'Räume'], ['Erfahrung', '-en', 'Erfahrungen'],
    ['Auto', '-s', 'Autos'], ['Lehrer', '-', 'Lehrer'], ['Lehrerin', '-nen', 'Lehrerinnen'],
    ['Ergebnis', '-se', 'Ergebnisse'], ['Kaufmann', 'Kaufleute', 'Kaufleute'], ['Verstand', 'ohne', null],
  ];
  for (const [text, plural, want] of cases) it(`${text} ${plural}`, () => expect(pluralOf({ text, plural })).toBe(want));
  it('umlauts the last a, o, u or au', () => {
    expect(umlaut('Mutter')).toBe('Mütter');
    expect(umlaut('Baum')).toBe('Bäum');
    expect(umlaut('Bett')).toBe('Bett');
  });
});

describe('display', () => {
  it('adds the article or sich, and speaks it along', () => {
    expect(headword(erfahrung)).toBe('die Erfahrung');
    expect(headword(verlaufen)).toBe('sich verlaufen');
    expect(headword(uebersetzen)).toBe('übersetzen');
    expect(toEntry(erfahrung)).toMatchObject({ text: 'Erfahrung', say: 'die Erfahrung' });
    expect(toEntry(uebersetzen).say).toBeUndefined();
  });
  it('gloss line has plural, government and a non-haben auxiliary', () => {
    expect(glossLine(erfahrung)).toBe('經驗｜複數 Erfahrungen');
    expect(glossLine(verstand)).toBe('理智｜無複數');
    expect(glossLine(v('antworten', 'antworten', 'antwort', '回答', { gov: 'auf +Akk' }))).toBe('回答｜auf +Akk');
    expect(glossLine(uebersetzenSep)).toBe('擺渡｜完成式 haben/sein');
  });
});

describe('prefix table', () => {
  it('is unique, lowercase and has all three kinds', () => {
    expectUniqueIds(VERB_PREFIXES.map((p) => ({ id: p.prefix })), 'prefix');
    for (const p of VERB_PREFIXES) expect(/^[a-zäöü]+$/.test(p.prefix), p.prefix).toBe(true);
    for (const kind of ['insep', 'sep', 'both'] as const) expect(VERB_PREFIXES.some((p) => p.kind === kind)).toBe(true);
    for (const p of VERB_PREFIXES.filter((x) => x.kind === 'both')) expect(p.note, p.prefix).toBeTruthy();
  });
  it('knows which joins each prefix allows', () => {
    for (const p of ['be', 'er', 'ver', 'ent', 'zer']) expect(prefixInfo(p)?.kind).toBe('insep');
    for (const p of ['an', 'auf', 'aus', 'mit', 'zurück']) expect(prefixInfo(p)?.kind).toBe('sep');
    for (const p of ['über', 'um', 'durch', 'unter']) expect(prefixInfo(p)?.kind).toBe('both');
    expect(prefixAllows('ver', '|')).toBe(false);
    expect(prefixAllows('an', '+')).toBe(false);
    expect(prefixAllows('über', '|') && prefixAllows('über', '+')).toBe(true);
  });
});

describe('root forms', () => {
  it('are lowercase and new', () => {
    for (const [root, forms] of Object.entries(ROOT_FORMS)) {
      expect(/^[a-zäöüß]+$/.test(root), root).toBe(true);
      for (const f of forms) {
        expect(/^[a-zäöüß]+$/.test(f), `${root}: ${f}`).toBe(true);
        expect(f, `${root}: the root itself need not be listed`).not.toBe(root);
      }
    }
    expect(rootForms('steh')).toEqual(['steh', 'stand', 'ständ']);
    expect(rootForms('nix')).toEqual(['nix']);
  });
});

describe('test kit', () => {
  // The words above are written without English, which every listed word needs.
  const check = (w: DeWord, where: string) => expectWord({ en: 'sample', ...w }, where);
  it('accepts good words', () => {
    for (const w of [anerkennen, verlaufen, uebersetzen, uebersetzenSep, erfahrung, verstand]) check(w, 'sample');
    check({ text: 'verständlich', morph: 'ver+ständ+lich', pos: 'A', root: 'steh', gloss: '可理解的' }, 'sample');
  });
  it('rejects broken words', () => {
    const bad: DeWord[] = [
      v('verstehen', 'ver|stehen', 'steh', '理解'), // ver- is never separable
      v('ankommen', 'an+kommen', 'komm', '抵達'), // an- is never inseparable
      v('verstehen', 'ver+stehn', 'steh', '理解'), // morph does not spell text
      v('verstehen', 'ver+stehen', 'steh', 'understand'), // gloss not Chinese
      v('verstehen', 'ver+stehen', 'geh', '理解'), // wrong family
      { ...erfahrung, gender: undefined }, // noun without gender
      { ...erfahrung, text: 'erfahrung', morph: 'er+fahr+ung' }, // noun not capitalized
      { ...erfahrung, plural: 'Erfahrung-en' }, // bad plural
      { ...erfahrung, refl: true }, // only verbs are reflexive
      { text: 'die Erfahrung', morph: 'die Erfahrung', pos: 'N', gender: 'f', plural: '-en', root: 'fahr', gloss: '經驗' },
    ];
    for (const w of bad) expect(() => check(w, 'bad'), w.morph).toThrow();
    expect(() => expectWord(erfahrung, 'bad'), 'without English').toThrow();
    expect(() => expectWord({ ...erfahrung, en: '經驗' }, 'bad'), 'English in Chinese').toThrow();
  });
  it('checks clean words and sentences', () => {
    expect(isCleanWord('Straße')).toBe(true);
    expect(isCleanWord('die Straße')).toBe(false);
    expect(isCleanWord('sich/verlaufen')).toBe(false);
    expect(isCleanSentence('„Kommst du mit?“, fragte sie.')).toBe(true);
    expect(isCleanSentence('Ich komme mit（我也去）.')).toBe(false);
  });
  it('finds a verb in a sentence, split or not', () => {
    expectVerbIn('Ich erkenne deine Leistung an.', anerkennen, ['erkenne', 'an'], 'ok');
    expectVerbIn('Die Leistung wurde nicht anerkannt.', anerkennen, ['anerkannt'], 'ok');
    expectVerbIn('Es ist schwer, Fehler anzuerkennen.', anerkennen, ['anzuerkennen'], 'ok');
    expectVerbIn('Wir haben uns im Wald verlaufen.', verlaufen, ['verlaufen'], 'ok');
    expectVerbIn('Er hat den Roman übersetzt.', uebersetzen, ['übersetzt'], 'ok');
    expectVerbIn('Die Fähre setzt uns über.', uebersetzenSep, ['setzt', 'über'], 'ok');
    expect(() => expectVerbIn('Er übersetzt den Roman.', uebersetzen, ['setzt', 'über'], 'bad')).toThrow();
    expect(() => expectVerbIn('Ich erkenne dich.', anerkennen, ['erkenne', 'an'], 'bad')).toThrow();
    expect(() => expectVerbIn('Wir haben im Wald verlaufen.', verlaufen, ['verlaufen'], 'bad')).toThrow();
    expect(() => expectVerbIn('Ich verstehe.', anerkennen, ['verstehe'], 'bad')).toThrow();
  });
});
