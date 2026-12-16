/**
 * 두음 법칙 (initial sound law), as South Korean spelling applies it and
 * North Korean 문화어 does not. Converts North spelling to South spelling.
 *
 * The reverse (South → North) is not mechanical: 이 may be 李 리 or 二 이,
 * 유 may be 柳 류 or 有 유, so it needs the Hanja.
 */
import { compose, decompose, isSyllable } from './hangul';

export interface DueumStep {
  from: string;
  to: string;
  note: string;
}

export interface DueumResult {
  input: string;
  output: string;
  steps: DueumStep[];
  notes: string[];
}

/** Vowels starting with [i] or [j]: ㄹ and ㄴ before them drop to ㅇ. */
const IY = new Set(['ㅑ', 'ㅒ', 'ㅕ', 'ㅖ', 'ㅛ', 'ㅠ', 'ㅣ']);

/** Words that keep their initial ㄹ/ㄴ in the South: loanwords and a few native words. */
export const DUEUM_EXCEPTIONS = [
  '라디오', '라면', '라이터', '라인', '러시아', '레몬', '레벨', '레스토랑', '로봇', '로마', '로그인',
  '리듬', '리본', '리더', '리스트', '런던', '레이저', '라운드', '링크', '뉴스', '뉴욕', '니코틴',
  '녀석', '냠냠', '니은', '리을',
];

/** Dependent nouns written alone after a number keep ㄴ/ㄹ: 몇 년, 2 리. */
const DEPENDENT = new Set(['년', '냥', '리', '량']);

function initialRule(s: { i: string; v: string; f: string }): { i: string; why: string } | null {
  if (s.i === 'ㄹ') {
    return IY.has(s.v)
      ? { i: 'ㅇ', why: '詞首 ㄹ + ㅣ／半母音 y → ㅇ' }
      : { i: 'ㄴ', why: '詞首 ㄹ → ㄴ' };
  }
  if (s.i === 'ㄴ' && IY.has(s.v)) return { i: 'ㅇ', why: '詞首 ㄴ + ㅣ／半母音 y → ㅇ' };
  return null;
}

function convertWord(word: string, steps: DueumStep[]): string {
  if (DUEUM_EXCEPTIONS.some((e) => word.startsWith(e))) return word;
  const chars = [...word];
  if (chars.length === 1 && DEPENDENT.has(word)) return word;

  // Word-initial ㄹ/ㄴ.
  const first = decompose(chars[0]);
  if (first) {
    const r = initialRule(first);
    if (r) {
      const to = compose({ ...first, i: r.i });
      steps.push({ from: chars[0], to, note: r.why });
      chars[0] = to;
    }
  }

  // 렬/률 (列 烈 裂 劣 律 率) after a vowel or ㄴ → 열/율: 비률 → 비율, 선률 → 선율.
  for (let k = 1; k < chars.length; k++) {
    const s = decompose(chars[k]);
    const prev = decompose(chars[k - 1]);
    if (!s || !prev) continue;
    if (s.i === 'ㄹ' && s.f === 'ㄹ' && (s.v === 'ㅕ' || s.v === 'ㅠ') && (prev.f === '' || prev.f === 'ㄴ')) {
      const to = compose({ ...s, i: 'ㅇ' });
      steps.push({
        from: chars[k],
        to,
        note: `${chars[k - 1]}${prev.f ? '（收音 ㄴ）' : '（無收音）'}後的 렬／률 → 열／율`,
      });
      chars[k] = to;
    }
  }
  return chars.join('');
}

export function northToSouth(input: string): DueumResult {
  const steps: DueumStep[] = [];
  // Split on whitespace and punctuation but keep separators.
  const output = input
    .split(/([^\uAC00-\uD7A3]+)/)
    .map((part, k, all) => {
      if (!part || !isSyllable(part[0])) return part;
      // A Hangul run right after a digit is not word-initial: 2026년, 3량.
      const before = all[k - 1] ?? '';
      if (/[0-9０-９]$/.test(before)) return part;
      return convertWord(part, steps);
    })
    .join('');

  const notes: string[] = [];
  if (!steps.length && /[\uAC00-\uD7A3]/.test(input)) notes.push('沒有需要改的地方：南北寫法相同。');
  notes.push('複合詞的第二個成分也要套用（신녀성 → 신여성），但引擎看不出詞界，只處理詞首。');
  return { input, output, steps, notes };
}
