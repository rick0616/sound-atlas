/**
 * Checks shared by the Japanese data tests (words, grammar, topics).
 *
 * Japanese entries keep two strings: `text` as written (漢字かな交じり, what the
 * page shows and TTS reads) and `kana`, its reading in hiragana (what the
 * pronunciation engine reads, since it does not read 漢字). Both must be clean:
 * no romaji, brackets, slashes or notes, so TTS and dictionaries get a plain string.
 */
import { expect } from 'vitest';

const KANA = /^[ぁ-ゖー]+$/u;
const KATAKANA = /^[ァ-ヺー]+$/u;
/** 漢字 (incl. 々), kana and the long-vowel mark. */
const WRITTEN = /^[\p{Script=Han}々〆ヶぁ-ゖァ-ヺー]+$/u;
/** Sentence punctuation allowed in example sentences only. */
const SENTENCE_PUNCT = /[、。？！「」・…〜　 ]/gu;

/** Hiragana only (ー allowed): the reading of one word. */
export const isKana = (s: string) => KANA.test(s);

/** Katakana only: loanwords written in katakana. */
export const isKatakana = (s: string) => KATAKANA.test(s);

/** One word as written: 漢字, hiragana and katakana, nothing else. */
export const isCleanWritten = (s: string) => WRITTEN.test(s);

/** A sentence: written Japanese plus ordinary punctuation and spaces. */
export const isCleanSentence = (s: string) => s.trim().length > 0 && WRITTEN.test(s.replace(SENTENCE_PUNCT, ''));

/**
 * A word the page makes clickable. `kana` is required whenever `text`
 * contains 漢字, and must have no fewer morae than the 漢字 it reads.
 */
export function expectHeadword(text: string, kana: string | undefined, what: string) {
  expect(isCleanWritten(text), `non-clean ${what}: ${text}`).toBe(true);
  const hasKanji = /\p{Script=Han}|々/u.test(text);
  if (hasKanji) expect(kana, `${what} ${text} has 漢字 but no kana reading`).toBeTruthy();
  if (kana !== undefined) {
    expect(isKana(kana), `${what} ${text}: kana reading must be hiragana only, got ${kana}`).toBe(true);
    const kanjiCount = [...text].filter((c) => /\p{Script=Han}|々/u.test(c)).length;
    expect([...kana].length, `${what} ${text}: reading ${kana} is too short`).toBeGreaterThanOrEqual(kanjiCount);
  }
}

/** Ids are unique within one list. */
export function expectUniqueIds(items: { id: string }[], what: string) {
  const seen = new Set<string>();
  for (const { id } of items) {
    expect(seen.has(id), `duplicate ${what} id: ${id}`).toBe(false);
    seen.add(id);
  }
}
