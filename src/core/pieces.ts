/** Splitting a sentence or lyric line into the words a reader can tap. */
import type { LanguageModule, WordExplanation } from './types';

/** What a word worth explaining has, by language: Latin letters in a Korean line are not Korean. */
export const WORD: Record<string, RegExp> = {
  ko: /[가-힣]/,
  ja: /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u,
};
const ANY_WORD = /\p{L}/u;

export interface Piece {
  /** As shown. */
  tok: string;
  /** The word to explain, when the piece is one: `tok` without the punctuation around it. */
  w?: string;
  ruby?: { text: string; rt?: string }[];
  /** The word explained in its line, where the splitter did that (Japanese). */
  x?: WordExplanation;
}

/** Strip quotes/punctuation around a word but keep the word itself. */
export const core = (token: string) => token.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');

/** A line split into words by the language's own splitter (Japanese; null until its data is loaded), else at spaces. */
export function piecesOf(lang: LanguageModule, text: string): Piece[] | null {
  const word = WORD[lang.code] ?? ANY_WORD;
  if (lang.segment) {
    return lang.segment(text)?.map((x) => ({ tok: x.text, w: x.word && word.test(x.text) ? core(x.text) : undefined, ruby: x.ruby, x: x.explain })) ?? null;
  }
  return text.split(/(\s+)/).filter(Boolean).map((tok) => {
    const w = core(tok);
    return { tok, w: word.test(w) ? w : undefined };
  });
}
