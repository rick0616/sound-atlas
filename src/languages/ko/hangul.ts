/** Hangul syllable arithmetic (Unicode block AC00–D7A3). */

export const INITIALS = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
export const VOWELS = ['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'];
export const FINALS = ['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];

/** Complex finals (겹받침) and their two parts. */
export const COMPLEX_FINALS: Record<string, [string, string]> = {
  'ㄳ': ['ㄱ', 'ㅅ'], 'ㄵ': ['ㄴ', 'ㅈ'], 'ㄶ': ['ㄴ', 'ㅎ'], 'ㄺ': ['ㄹ', 'ㄱ'],
  'ㄻ': ['ㄹ', 'ㅁ'], 'ㄼ': ['ㄹ', 'ㅂ'], 'ㄽ': ['ㄹ', 'ㅅ'], 'ㄾ': ['ㄹ', 'ㅌ'],
  'ㄿ': ['ㄹ', 'ㅍ'], 'ㅀ': ['ㄹ', 'ㅎ'], 'ㅄ': ['ㅂ', 'ㅅ'],
};

export interface Syllable {
  i: string;
  v: string;
  f: string;
}

const BASE = 0xac00;
const LAST = 0xd7a3;

export function isSyllable(ch: string): boolean {
  const c = ch.charCodeAt(0);
  return ch.length === 1 && c >= BASE && c <= LAST;
}

export function decompose(ch: string): Syllable | null {
  if (!isSyllable(ch)) return null;
  const code = ch.charCodeAt(0) - BASE;
  return {
    i: INITIALS[Math.floor(code / 588)],
    v: VOWELS[Math.floor((code % 588) / 28)],
    f: FINALS[code % 28],
  };
}

export function compose(s: Syllable): string {
  const i = INITIALS.indexOf(s.i);
  const v = VOWELS.indexOf(s.v);
  const f = FINALS.indexOf(s.f);
  if (i < 0 || v < 0 || f < 0) throw new Error(`Cannot compose ${s.i}+${s.v}+${s.f}`);
  return String.fromCharCode(BASE + i * 588 + v * 28 + f);
}

/** Last Hangul syllable's final consonant, or '' if none. */
export function lastFinal(word: string): string {
  for (let k = word.length - 1; k >= 0; k--) {
    const s = decompose(word[k]);
    if (s) return s.f;
  }
  return '';
}

export function hasBatchim(word: string): boolean {
  return lastFinal(word) !== '';
}

export function containsHangul(text: string): boolean {
  return [...text].some(isSyllable);
}
