/**
 * Checks shared by the German data tests. Every `DeWord` a page shows goes
 * through `expectWord`; example sentences that practise a verb go through
 * `expectVerbIn`. Conventions: docs/german-plan.md, docs/antigravity/README.md〈德文〉.
 */
import { expect } from 'vitest';
import { PLURAL_CODE, parseMorph, unmorph, verbParts, type DeWord } from './lexicon';
import { prefixAllows, prefixInfo } from './prefixes';
import { rootForms } from './roots';

const WORD = /^[A-Za-zÄÖÜäöüß]+$/;
/** Letters, digits, spaces and ordinary punctuation, including German quotes „…“. */
const SENTENCE = /^[A-Za-zÄÖÜäöüß0-9 .,;:!?„“"'()–—…-]+$/;
const CJK = /[\u3400-\u9fff]/;
const REFLEXIVE = /\b(mich|dich|sich|uns|euch|mir|dir)\b/i;

/** One German word, letters only (ä ö ü ß included): no article, slash, bracket or note. */
export const isCleanWord = (s: string) => WORD.test(s);

/** A German sentence: words plus ordinary punctuation. */
export const isCleanSentence = (s: string) => s.trim().length > 0 && SENTENCE.test(s) && /[A-Za-zÄÖÜäöüß]/.test(s);

/** Ids are unique within one list. */
export function expectUniqueIds(items: { id: string }[], what: string) {
  const seen = new Set<string>();
  for (const { id } of items) {
    expect(seen.has(id), `duplicate ${what} id: ${id}`).toBe(false);
    seen.add(id);
  }
}

/** Everything a word record must get right; `what` names it in failures. */
export function expectWord(w: DeWord, what: string) {
  const at = `${what} ${w.text} (${w.morph})`;
  expect(isCleanWord(w.text), `${at}: text must be one clean word`).toBe(true);
  expect(unmorph(w.morph), `${at}: morph must spell text`).toBe(w.text);
  const { segments, joins } = parseMorph(w.morph);
  expect(segments.every((s) => s.length > 0), `${at}: empty part in morph`).toBe(true);
  expect(w.gloss.trim().length > 0 && CJK.test(w.gloss), `${at}: gloss must be Chinese`).toBe(true);
  expect(w.en, `${at}: English missing or not clean`).toMatch(/^[A-Za-zé][A-Za-zé ,;/'’().:-]*(?:（(?:同源|≠) [a-z]+）)?$/);
  expect(/^[a-zäöüß]+$/.test(w.root), `${at}: root must be lowercase letters`).toBe(true);
  if (w.hom !== undefined) expect(Number.isInteger(w.hom) && w.hom > 0, `${at}: hom is 1, 2, 3…`).toBe(true);
  const lower = w.text.toLowerCase();
  expect(
    rootForms(w.root).some((f) => lower.includes(f)),
    `${at}: text contains neither root "${w.root}" nor one of its forms in roots.ts`,
  ).toBe(true);

  if (w.pos === 'N') {
    expect(/^[A-ZÄÖÜ]/.test(w.text), `${at}: nouns are capitalized`).toBe(true);
    expect(w.gender, `${at}: noun needs a gender`).toBeTruthy();
    expect(w.plural, `${at}: noun needs a plural (code, 'ohne', or the whole form)`).toBeTruthy();
    const p = w.plural!;
    expect(p === 'ohne' || PLURAL_CODE.test(p) || /^[A-ZÄÖÜ][a-zäöüß]+$/.test(p), `${at}: bad plural ${p}`).toBe(true);
    expect(joins.includes('|'), `${at}: nouns have no separable prefix`).toBe(false);
  } else {
    expect(/^[a-zäöüß]/.test(w.text), `${at}: only nouns are capitalized`).toBe(true);
    expect(w.gender ?? w.plural, `${at}: only nouns have gender and plural`).toBeUndefined();
  }

  if (w.pos === 'V') {
    expect(/n$/.test(w.text), `${at}: verbs are given as the infinitive`).toBe(true);
    const { prefixes } = verbParts(w.morph);
    for (const [k, p] of prefixes.entries()) {
      expect(prefixInfo(p.text), `${at}: ${p.text} is not in prefixes.ts`).toBeTruthy();
      expect(prefixAllows(p.text, joins[k]), `${at}: ${p.text} cannot be ${joins[k] === '|' ? 'separable' : 'inseparable'}`).toBe(true);
    }
  } else {
    expect(w.refl ?? w.aux, `${at}: only verbs are reflexive or have an auxiliary`).toBeUndefined();
  }
}

/**
 * `sentence` uses verb `w` as `pieces`: the forms as they stand in the sentence,
 * one piece, or two when a separable prefix is split off (["erkenne", "an"]).
 * Checks that each piece is a word of the sentence and belongs to the verb.
 */
export function expectVerbIn(sentence: string, w: DeWord, pieces: string[], what: string) {
  const at = `${what}: "${sentence}" (${w.text})`;
  expect(isCleanSentence(sentence), `${at}: not a clean sentence`).toBe(true);
  const words = sentence.toLowerCase().split(/[^a-zäöüß]+/);
  for (const p of pieces) expect(words.includes(p.toLowerCase()), `${at}: "${p}" is not a word of the sentence`).toBe(true);
  const { prefixes } = verbParts(w.morph);
  const sep = prefixes[0]?.sep ? prefixes[0].text : undefined;
  const rest = prefixes.slice(sep ? 1 : 0).map((p) => p.text).join('');
  if (pieces.length === 2) {
    expect(sep, `${at}: only a separable verb splits in two`).toBeTruthy();
    expect(pieces[1].toLowerCase(), `${at}: the split-off piece must be the prefix`).toBe(sep);
    if (rest) expect(pieces[0].toLowerCase().startsWith(rest), `${at}: "${pieces[0]}" should start with ${rest}`).toBe(true);
  } else {
    expect(pieces.length, `${at}: give one piece, or two for a split separable verb`).toBe(1);
    const lead = prefixes.map((p) => p.text).join('');
    const piece = pieces[0].toLowerCase();
    // zu goes after a separable prefix: anzurufen, anzuerkennen.
    const ok = piece.startsWith(lead) || (!!sep && piece.startsWith(`${sep}zu${rest}`));
    if (lead) expect(ok, `${at}: "${pieces[0]}" should start with ${lead}`).toBe(true);
  }
  if (w.refl) expect(REFLEXIVE.test(sentence), `${at}: reflexive verb without a reflexive pronoun`).toBe(true);
}
