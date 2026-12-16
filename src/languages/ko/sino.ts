import { decompose } from './hangul';

/**
 * Shape constraints of Sino-Korean (漢字音) syllables. A syllable that breaks
 * one cannot be a Hanja reading, so the word (or that part of it) is native or
 * a loanword. Passing every check does NOT prove a word is Sino-Korean
 * (고기, 나무 pass too).
 */
const SINO_FINALS = new Set(['', 'ㄱ', 'ㄴ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅇ']);
const TENSE = new Set(['ㄲ', 'ㄸ', 'ㅃ', 'ㅉ', 'ㅆ']);
/** The few Hanja readings that do use a tense initial. */
const TENSE_OK = new Set(['쌍', '씨', '끽']);
const E_OK = new Set(['세', '제', '체', '게']);

export function sinoIssue(syl: string, wordInitial = false): string | null {
  const s = decompose(syl);
  if (!s) return '不是韓文音節';
  if (!SINO_FINALS.has(s.f)) return `收音 ${s.f}：漢字音只有 ㄱ ㄴ ㄹ ㅁ ㅂ ㅇ 六種收音`;
  if (TENSE.has(s.i) && !TENSE_OK.has(syl)) return `緊音 ${s.i} 開頭：漢字音只有 雙 쌍、氏 씨、喫 끽 例外`;
  if (s.i === 'ㅋ' && syl !== '쾌') return 'ㅋ 開頭：漢字音幾乎沒有 ㅋ（只有 快 쾌）';
  if (s.v === 'ㅡ' && s.f === '') return '沒有收音的 ㅡ（그 드 스 으…）不是漢字音';
  if (s.v === 'ㅒ') return 'ㅒ 不出現在漢字音';
  if (s.v === 'ㅔ' && !E_OK.has(syl)) return 'ㅔ 在漢字音裡幾乎只有 세 제 체 게';
  if (wordInitial && s.i === 'ㄹ') return '詞首 ㄹ：漢字詞會套頭音法則（료→요、로→노），詞首 ㄹ 多半是外來語';
  return null;
}

const ENDINGS = ['했어요', '합니다', '하세요', '하는', '하다', '해요', '됩니다', '되다', '돼요', '다'];

export interface SinoReport {
  stem: string;
  ending: string;
  syllables: { syl: string; issue: string | null }[];
  verdict: 'native' | 'partly' | 'maybe';
}

/** Per-syllable report; strips 하다／되다 (공부하다 → 공부) and a verb's 다 (있다 → 있). */
export function sinoReport(word: string): SinoReport {
  const w = word.replace(/\s+/g, '');
  const ending = ENDINGS.find((e) => w.endsWith(e) && w.length > e.length) ?? '';
  const stem = ending ? w.slice(0, -ending.length) : w;
  const syllables = [...stem].map((syl, k) => ({ syl, issue: sinoIssue(syl, k === 0) }));
  const bad = syllables.filter((s) => s.issue).length;
  const verdict = bad === 0 ? 'maybe' : bad === syllables.length ? 'native' : 'partly';
  return { stem, ending, syllables, verdict };
}
