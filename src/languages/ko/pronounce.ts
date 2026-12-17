/**
 * Rule-based Korean pronunciation (표준 발음법 subset).
 *
 * The engine runs one pass per rule, in a fixed order, over every syllable
 * boundary inside each word (어절). Each pass that changes the text is
 * recorded as a RuleStep, so the UI can show the derivation:
 *   읽는다 → (겹받침) 익는다 → (비음화) 잉는다
 *
 * Spelling alone cannot reveal morphology, so a few rules (ㄴ 첨가, 한자어
 * 경음화, ...) depend on src/languages/ko/lexicon.ts.
 */
import type { Analysis, RuleStep } from '../../core/types';
import { COMPLEX_FINALS, compose, decompose } from './hangul';
import { LEXICON, type LexKind } from './lexicon';
import { isLEndingBeforeGeJi } from './morph';

interface Syl {
  i: string;
  v: string;
  f: string;
  /** Final as spelled, kept for rules that look at the original 받침. */
  of: string;
  /** Initial was filled by liaison (the 받침 moved here). */
  lz?: boolean;
}

interface Word {
  syls: Syl[];
  spelled: string;
  /** boundary index (left syllable) → lexical flags */
  flags: Map<number, Set<LexKind>>;
}

type Token = { kind: 'word'; w: Word } | { kind: 'other'; s: string };

const TENSE: Record<string, string> = { 'ㄱ': 'ㄲ', 'ㄷ': 'ㄸ', 'ㅂ': 'ㅃ', 'ㅅ': 'ㅆ', 'ㅈ': 'ㅉ' };
const NEUTRAL: Record<string, string> = {
  'ㄱ': 'ㄱ', 'ㄲ': 'ㄱ', 'ㅋ': 'ㄱ',
  'ㄷ': 'ㄷ', 'ㅅ': 'ㄷ', 'ㅆ': 'ㄷ', 'ㅈ': 'ㄷ', 'ㅊ': 'ㄷ', 'ㅌ': 'ㄷ', 'ㅎ': 'ㄷ',
  'ㅂ': 'ㅂ', 'ㅍ': 'ㅂ',
  'ㄴ': 'ㄴ', 'ㄹ': 'ㄹ', 'ㅁ': 'ㅁ', 'ㅇ': 'ㅇ',
};
const COMPLEX_SIMPLE: Record<string, string> = {
  'ㄳ': 'ㄱ', 'ㄵ': 'ㄴ', 'ㄶ': 'ㄴ', 'ㄺ': 'ㄱ', 'ㄻ': 'ㅁ', 'ㄼ': 'ㄹ',
  'ㄽ': 'ㄹ', 'ㄾ': 'ㄹ', 'ㄿ': 'ㅂ', 'ㅀ': 'ㄹ', 'ㅄ': 'ㅂ',
};
const NASAL: Record<string, string> = { 'ㄱ': 'ㅇ', 'ㄷ': 'ㄴ', 'ㅂ': 'ㅁ' };
/** final + ㅎ → [final left behind, aspirated initial] */
const ASP_BEFORE_H: Record<string, [string, string]> = {
  'ㄱ': ['', 'ㅋ'], 'ㄲ': ['', 'ㅋ'], 'ㅋ': ['', 'ㅋ'],
  'ㄷ': ['', 'ㅌ'], 'ㅅ': ['', 'ㅌ'], 'ㅆ': ['', 'ㅌ'], 'ㅌ': ['', 'ㅌ'],
  'ㅈ': ['', 'ㅊ'], 'ㅊ': ['', 'ㅊ'],
  'ㅂ': ['', 'ㅍ'], 'ㅍ': ['', 'ㅍ'],
  'ㄺ': ['ㄹ', 'ㅋ'], 'ㄼ': ['ㄹ', 'ㅍ'], 'ㄵ': ['ㄴ', 'ㅊ'],
};
const ASP_AFTER_H: Record<string, string> = { 'ㄱ': 'ㅋ', 'ㄷ': 'ㅌ', 'ㅈ': 'ㅊ' };
/** ㅎ-containing final → what is left once ㅎ is gone */
const H_REST: Record<string, string> = { 'ㅎ': '', 'ㄶ': 'ㄴ', 'ㅀ': 'ㄹ' };
const OBSTRUENT = new Set(['ㄱ', 'ㄷ', 'ㅂ']);
/** Bound nouns after an -(으)ㄹ modifier get tensed: 할 수 → [할 쑤]. */
const BOUND_NOUN = /^(것|거|수|데|줄|적|바)(이|을|은|도|가|는|를|에|로|예요|야|다|이다|입니다|있|없)?/;

// ---------------------------------------------------------------- tokenising

function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  let buf = '';
  let other = '';
  const flushWord = () => {
    if (!buf) return;
    tokens.push({ kind: 'word', w: makeWord(buf) });
    buf = '';
  };
  const flushOther = () => {
    if (!other) return;
    tokens.push({ kind: 'other', s: other });
    other = '';
  };
  for (const ch of text) {
    if (decompose(ch)) {
      flushOther();
      buf += ch;
    } else {
      flushWord();
      other += ch;
    }
  }
  flushWord();
  flushOther();
  return tokens;
}

function makeWord(spelled: string): Word {
  const syls = [...spelled].map((ch) => {
    const s = decompose(ch)!;
    return { ...s, of: s.f };
  });
  const flags = new Map<number, Set<LexKind>>();
  for (const e of LEXICON) {
    let from = 0;
    for (;;) {
      const idx = spelled.indexOf(e.pattern, from);
      if (idx < 0) break;
      const b = idx + e.at;
      if (!flags.has(b)) flags.set(b, new Set());
      flags.get(b)!.add(e.kind);
      from = idx + 1;
    }
  }
  return { syls, spelled, flags };
}

function render(tokens: Token[]): string {
  return tokens
    .map((t) => (t.kind === 'other' ? t.s : t.w.syls.map((s) => compose(s)).join('')))
    .join('');
}

function words(tokens: Token[]): Word[] {
  return tokens.flatMap((t) => (t.kind === 'word' ? [t.w] : []));
}

/** Call fn(left, right, boundaryIndex, word) for each syllable boundary in every word. */
function eachBoundary(tokens: Token[], fn: (a: Syl, b: Syl, k: number, w: Word) => void) {
  for (const w of words(tokens)) {
    for (let k = 0; k + 1 < w.syls.length; k++) fn(w.syls[k], w.syls[k + 1], k, w);
  }
}

/** Pairs of words separated by exactly one space (read as one breath group). */
function adjacentWords(tokens: Token[]): [Word, Word][] {
  const out: [Word, Word][] = [];
  for (let k = 0; k + 2 < tokens.length; k++) {
    const a = tokens[k];
    const sp = tokens[k + 1];
    const b = tokens[k + 2];
    if (a.kind === 'word' && sp.kind === 'other' && sp.s === ' ' && b.kind === 'word') out.push([a.w, b.w]);
  }
  return out;
}

const has = (w: Word, k: number, kind: LexKind) => w.flags.get(k)?.has(kind) ?? false;
const hasH = (f: string) => f in H_REST;

// ---------------------------------------------------------------- passes

type Pass = { id: string; note?: string; run: (tokens: Token[]) => void };

/**
 * After -(으)ㄹ, a following ㄱ ㄷ ㅂ ㅅ ㅈ in the same word is tensed
 * (표준 발음법 제27항 붙임): 할게 [할께], 갈까, 올지 [올찌], 할수록 [할쑤록].
 * Unambiguous spellings are tensed outright; bare 게 / 지 could also be an
 * ㄹ-final stem + -게 / -지 (알게, 놀지), so the word explainer decides.
 */
function afterLEnding(w: Word, k: number): boolean {
  const rest = w.spelled.slice(k + 1);
  if (/^(게요|걸|수록|세라|지라도)/.test(rest)) return true;
  return /^[게지]/.test(rest) && isLEndingBeforeGeJi(w.spelled.slice(0, k + 2));
}

const PASSES: Pass[] = [
  {
    id: 'n-insertion',
    note: '詞彙標記：複合詞後字以 이/야/여/요/유 開頭',
    run: (tk) =>
      eachBoundary(tk, (a, b, k, w) => {
        if (has(w, k, 'n-insert') && a.f && b.i === 'ㅇ') b.i = 'ㄴ';
      }),
  },
  {
    id: 'palatalization',
    run: (tk) =>
      eachBoundary(tk, (a, b) => {
        if (b.i === 'ㅇ' && b.v === 'ㅣ') {
          if (a.f === 'ㄷ') { a.f = ''; b.i = 'ㅈ'; }
          else if (a.f === 'ㅌ') { a.f = ''; b.i = 'ㅊ'; }
          else if (a.f === 'ㄾ') { a.f = 'ㄹ'; b.i = 'ㅊ'; }
        } else if (a.f === 'ㄷ' && b.i === 'ㅎ' && (b.v === 'ㅣ' || (b.v === 'ㅕ' && !b.f))) {
          a.f = ''; b.i = 'ㅊ';
        }
      }),
  },
  {
    id: 'aspiration',
    run: (tk) => {
      eachBoundary(tk, (a, b) => {
        if (hasH(a.f) && b.i in ASP_AFTER_H) {
          b.i = ASP_AFTER_H[b.i];
          a.f = H_REST[a.f];
        } else if (b.i === 'ㅎ' && a.f in ASP_BEFORE_H) {
          const [rest, init] = ASP_BEFORE_H[a.f];
          a.f = rest;
          b.i = init;
        }
      });
      // 격음화 across a space: 못 해 → [모 태], 책 한 권 → [채 칸 권]
      for (const [w1, w2] of adjacentWords(tk)) {
        const a = w1.syls[w1.syls.length - 1];
        const b = w2.syls[0];
        if (b.i === 'ㅎ' && a.f in ASP_BEFORE_H && !(a.f in COMPLEX_FINALS)) {
          const [rest, init] = ASP_BEFORE_H[a.f];
          a.f = rest;
          b.i = init;
        }
      }
    },
  },
  {
    id: 'tensification',
    note: 'ㅎ + ㅅ → [ㅆ]',
    run: (tk) =>
      eachBoundary(tk, (a, b) => {
        if (hasH(a.f) && b.i === 'ㅅ') {
          b.i = 'ㅆ';
          a.f = H_REST[a.f];
        }
      }),
  },
  {
    id: 'h-deletion',
    run: (tk) =>
      eachBoundary(tk, (a, b) => {
        if (hasH(a.f) && b.i === 'ㅇ') a.f = H_REST[a.f];
      }),
  },
  {
    id: 'liaison',
    run: (tk) =>
      eachBoundary(tk, (a, b, k, w) => {
        if (!a.f || a.f === 'ㅇ' || b.i !== 'ㅇ') return;
        b.lz = true;
        if (has(w, k, 'neutralize-first')) {
          b.i = NEUTRAL[COMPLEX_SIMPLE[a.f] ?? a.f];
          a.f = '';
          return;
        }
        const parts = COMPLEX_FINALS[a.f];
        if (parts) {
          a.f = parts[0];
          b.i = parts[1] === 'ㅅ' ? 'ㅆ' : parts[1];
        } else {
          b.i = a.f;
          a.f = '';
        }
      }),
  },
  {
    id: 'complex-final',
    run: (tk) => {
      for (const w of words(tk)) {
        w.syls.forEach((s, k) => {
          if (!(s.f in COMPLEX_SIMPLE)) return;
          const next = w.syls[k + 1];
          if (s.f === 'ㄺ' && next && (next.i === 'ㄱ' || next.i === 'ㄲ')) s.f = 'ㄹ';
          else if (s.f === 'ㄼ' && s.i === 'ㅂ' && s.v === 'ㅏ') s.f = 'ㅂ'; // 밟-
          else s.f = COMPLEX_SIMPLE[s.f];
        });
      }
    },
  },
  {
    id: 'neutralization',
    run: (tk) => {
      for (const w of words(tk)) for (const s of w.syls) if (s.f) s.f = NEUTRAL[s.f] ?? s.f;
    },
  },
  {
    id: 'tensification',
    run: (tk) => {
      eachBoundary(tk, (a, b, k, w) => {
        if (!(b.i in TENSE) || b.lz) return;
        const nextIsGwa = b.i === 'ㄱ' && b.v === 'ㅘ' && !b.f; // particle 과: 삶과 [삼과]
        const verbStemFinal =
          ['ㄵ', 'ㄻ', 'ㄼ', 'ㄾ'].includes(a.of) || (a.of === 'ㄺ' && a.f === 'ㄹ');
        const endings = a.of === 'ㄹ' && afterLEnding(w, k);
        if (OBSTRUENT.has(a.f) || (verbStemFinal && !nextIsGwa) || has(w, k, 'tense') || endings) {
          b.i = TENSE[b.i];
        }
      });
      for (const [w1, w2] of adjacentWords(tk)) {
        const a = w1.syls[w1.syls.length - 1];
        const b = w2.syls[0];
        if (a.of === 'ㄹ' && a.f === 'ㄹ' && b.i in TENSE && BOUND_NOUN.test(w2.spelled)) b.i = TENSE[b.i];
      }
    },
  },
  {
    id: 'r-nasalization',
    run: (tk) =>
      eachBoundary(tk, (a, b, k, w) => {
        if (b.i !== 'ㄹ') return;
        if (['ㅁ', 'ㅇ', 'ㄱ', 'ㄷ', 'ㅂ'].includes(a.f)) b.i = 'ㄴ';
        else if (a.f === 'ㄴ' && has(w, k, 'no-lateralize')) b.i = 'ㄴ';
      }),
  },
  {
    id: 'nasalization',
    run: (tk) => {
      eachBoundary(tk, (a, b) => {
        if (a.f in NASAL && (b.i === 'ㄴ' || b.i === 'ㅁ')) a.f = NASAL[a.f];
      });
      // also across a space in connected speech: 밥 먹어 → [밤 머거]
      for (const [w1, w2] of adjacentWords(tk)) {
        const a = w1.syls[w1.syls.length - 1];
        const b = w2.syls[0];
        if (a.f in NASAL && (b.i === 'ㄴ' || b.i === 'ㅁ')) a.f = NASAL[a.f];
      }
    },
  },
  {
    id: 'liquidization',
    run: (tk) =>
      eachBoundary(tk, (a, b) => {
        if (a.f === 'ㄴ' && b.i === 'ㄹ') a.f = 'ㄹ';
        else if (a.f === 'ㄹ' && b.i === 'ㄴ') b.i = 'ㄹ';
      }),
  },
  {
    id: 'vowel',
    note: '子音 + ㅢ → [ㅣ]；ㅈ/ㅉ/ㅊ + ㅕ → [ㅓ]',
    run: (tk) => {
      for (const w of words(tk)) {
        for (const s of w.syls) {
          if (s.v === 'ㅢ' && s.i !== 'ㅇ') s.v = 'ㅣ';
          if (s.v === 'ㅕ' && ['ㅈ', 'ㅉ', 'ㅊ'].includes(s.i)) s.v = 'ㅓ';
        }
      }
    },
  },
];

// ---------------------------------------------------------------- romanisation

const RR_I: Record<string, string> = {
  'ㄱ': 'g', 'ㄲ': 'kk', 'ㄴ': 'n', 'ㄷ': 'd', 'ㄸ': 'tt', 'ㄹ': 'r', 'ㅁ': 'm', 'ㅂ': 'b', 'ㅃ': 'pp',
  'ㅅ': 's', 'ㅆ': 'ss', 'ㅇ': '', 'ㅈ': 'j', 'ㅉ': 'jj', 'ㅊ': 'ch', 'ㅋ': 'k', 'ㅌ': 't', 'ㅍ': 'p', 'ㅎ': 'h',
};
const RR_V: Record<string, string> = {
  'ㅏ': 'a', 'ㅐ': 'ae', 'ㅑ': 'ya', 'ㅒ': 'yae', 'ㅓ': 'eo', 'ㅔ': 'e', 'ㅕ': 'yeo', 'ㅖ': 'ye',
  'ㅗ': 'o', 'ㅘ': 'wa', 'ㅙ': 'wae', 'ㅚ': 'oe', 'ㅛ': 'yo', 'ㅜ': 'u', 'ㅝ': 'wo', 'ㅞ': 'we',
  'ㅟ': 'wi', 'ㅠ': 'yu', 'ㅡ': 'eu', 'ㅢ': 'ui', 'ㅣ': 'i',
};
const RR_F: Record<string, string> = {
  '': '', 'ㄱ': 'k', 'ㄴ': 'n', 'ㄷ': 't', 'ㄹ': 'l', 'ㅁ': 'm', 'ㅂ': 'p', 'ㅇ': 'ng',
};

function romanize(tokens: Token[]): string {
  return tokens
    .map((t) => {
      if (t.kind === 'other') return t.s;
      return t.w.syls
        .map((s, k) => {
          const prev = t.w.syls[k - 1];
          const init = s.i === 'ㄹ' && prev?.f === 'ㄹ' ? 'l' : RR_I[s.i];
          return init + RR_V[s.v] + (RR_F[s.f] ?? '');
        })
        .join('');
    })
    .join('');
}

/** Romanise text as written (no sound changes applied except final neutralisation). */
export function romanizeSpelling(text: string): string {
  const tk = tokenize(text);
  for (const w of words(tk)) for (const s of w.syls) s.f = NEUTRAL[COMPLEX_SIMPLE[s.f] ?? s.f] ?? '';
  return romanize(tk);
}

// ---------------------------------------------------------------- hints

function hints(input: string, tokens: Token[]): string[] {
  const notes: string[] = [];
  const ws = words(tokens);
  const original = ws.map((w) => w.spelled);
  if (original.some((w) => w.slice(1).includes('의'))) {
    notes.push('非詞首的「의」也可唸 [이]（주의 [주의/주이]）；當助詞「的」時也可唸 [에]（나의 [나의/나에]）。');
  }
  for (const w of ws) {
    for (let k = 0; k + 1 < w.syls.length; k++) {
      const a = decompose(w.spelled[k])!;
      const b = decompose(w.spelled[k + 1])!;
      const yLike = ['ㅑ', 'ㅕ', 'ㅛ', 'ㅠ'].includes(b.v) || (b.v === 'ㅣ' && b.f !== '');
      if (a.f && a.f !== 'ㅇ' && b.i === 'ㅇ' && yLike && !has(w, k, 'n-insert')) {
        notes.push(`「${w.spelled[k]}${w.spelled[k + 1]}」若是複合詞的邊界，可能發生 ㄴ 添加（如 색연필 [생년필]），引擎目前照一般連音處理。`);
      }
      if (a.f === 'ㄹ' && ['ㄷ', 'ㅅ', 'ㅈ'].includes(b.i) && !has(w, k, 'tense')) {
        notes.push(`「${w.spelled[k]}${w.spelled[k + 1]}」若是漢字詞，ㄹ 後的 ㄷ/ㅅ/ㅈ 會變緊音（如 발전 [발쩐]）。`);
      }
    }
  }
  if (/[ㄱ-ㅎㅏ-ㅣ]/.test(input)) notes.push('單獨的字母（ㄱ、ㅏ…）不分析，請輸入完整音節。');
  return [...new Set(notes)];
}

// ---------------------------------------------------------------- public API

export const PASS_ORDER = PASSES.map((p) => p.id);

export function analyzeKorean(input: string): Analysis {
  const text = input.normalize('NFC');
  const tokens = tokenize(text);
  const notes = hints(text, tokens);
  const steps: RuleStep[] = [];
  let prev = render(tokens);
  for (const pass of PASSES) {
    pass.run(tokens);
    const now = render(tokens);
    if (now !== prev) {
      steps.push({ ruleId: pass.id, before: prev, after: now, note: pass.note });
      prev = now;
    }
  }
  return { input: text, output: prev, romanization: romanize(tokens), steps, notes };
}

export function pronounce(input: string): string {
  return analyzeKorean(input).output;
}
