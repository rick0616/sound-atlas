/**
 * Rough dictionary-form candidates for an inflected Korean word (어절):
 * 학교에서 → 학교, 먹었어요 → 먹다, 더워요 → 덥다. It over-generates on
 * purpose. This is only the fallback for words the explainer (morph.ts)
 * cannot read: morph.ts uses it to guess verbs missing from dict.ts, and the
 * lookup page uses it when the explainer has no dictionary-backed reading.
 */
import { compose, decompose, isSyllable } from './hangul';

const PARTICLES = [
  '에서부터', '에게서', '한테서', '에서는', '에서도', '에서의', '으로는', '으로도', '으로서', '으로써', '이라도', '이라고',
  '이었어요', '이에요', '였어요', '입니다', '이었다', '이지만', '이랑은', '에서', '에게', '한테', '께서', '까지', '부터', '처럼',
  '보다', '이랑', '하고', '으로', '이나', '마다', '밖에', '조차', '라도', '라고', '에는', '에도', '예요', '이야', '이다',
  '이고', '인데', '은', '는', '이', '가', '을', '를', '의', '에', '도', '만', '와', '과', '로', '랑', '나', '요',
];

const ENDINGS = [
  '으셨습니다', '으셨어요', '겠습니다', '었습니다', '았습니다', '였습니다', '셨습니다', '었었어요', '셨어요', '습니다', '습니까',
  '었어요', '았어요', '였어요', '겠어요', '으세요', '으시고', '었는데', '았는데', '으려고', '으면서', '으니까', '세요', '시고',
  '었어', '았어', '었다', '았다', '었지', '았지', '는데', '은데', '지만', '니까', '으면', '려고', '면서', '어서', '아서',
  '니다', '니까', '어요', '아요', '어도', '아도', '네요', '지요', '거든요', '잖아요', '는', '은', '고', '지', '게', '면', '네', '죠', '기',
  '던', '요', '어', '아', '다',
];

const syl = (ch: string) => decompose(ch);
const withFinal = (ch: string, f: string) => {
  const s = syl(ch)!;
  return compose({ ...s, f });
};
const withVowel = (ch: string, v: string, i?: string) => {
  const s = syl(ch)!;
  return compose({ i: i ?? s.i, v, f: '' });
};

/** Possible verb/adjective stems for an already-stripped string. */
function stems(stem: string): string[] {
  if (!stem) return [];
  const out = new Set<string>([stem]);
  const head = stem.slice(0, -1);
  const last = stem.at(-1)!;
  const s = syl(last);
  if (!s) return [...out];

  // past tense fused into the syllable: 갔 → 가, 봤 → 봐 → 보, 했 → 해 → 하
  if (s.f === 'ㅆ') {
    if (['었', '았', '였'].includes(last) && head) for (const x of stems(head)) out.add(x);
    for (const x of stems(head + withFinal(last, ''))) out.add(x);
  }
  // final ㅂ of 습니다-less ㅂ니다: 갑 → 가 ; adnominal ㄴ/ㄹ: 간/갈 → 가
  if (['ㅂ', 'ㄴ', 'ㄹ'].includes(s.f)) out.add(head + withFinal(last, ''));
  // ㄹ-deletion (사는 → 살다) and ㄷ-irregular (들어 → 듣다)
  if (!s.f) out.add(head + withFinal(last, 'ㄹ'));
  if (s.f === 'ㄹ') out.add(head + withFinal(last, 'ㄷ'));

  if (!s.f) {
    const contract: Record<string, string[]> = {
      'ㅘ': ['ㅗ'], 'ㅝ': ['ㅜ'], 'ㅙ': ['ㅚ'], 'ㅕ': ['ㅣ'], 'ㅓ': ['ㅡ'], 'ㅏ': ['ㅡ'], 'ㅐ': ['ㅏ'],
    };
    for (const v of contract[s.v] ?? []) out.add(head + withVowel(last, v));
    if (last === '해') out.add(head + '하');
    // ㅂ-irregular: 더워 → 덥, 도와 → 돕
    if ((last === '워' || last === '와' || last === '우') && head) {
      const p = syl(head.at(-1)!);
      if (p && !p.f) out.add(head.slice(0, -1) + withFinal(head.at(-1)!, 'ㅂ'));
    }
    // 르-irregular: 몰라 → 모르, 불러 → 부르
    if ((s.v === 'ㅏ' || s.v === 'ㅓ') && s.i === 'ㄹ' && head) {
      const p = syl(head.at(-1)!);
      if (p?.f === 'ㄹ') out.add(head.slice(0, -1) + withFinal(head.at(-1)!, '') + '르');
    }
  }
  return [...out];
}

export function cleanWord(text: string): string {
  return [...text.normalize('NFC')].filter(isSyllable).join('');
}

export function lemmaCandidates(text: string): string[] {
  const w = cleanWord(text);
  if (!w) return [];
  const verbs: string[] = [];
  for (const e of ENDINGS) {
    if (w.endsWith(e) && w.length > e.length) for (const st of stems(w.slice(0, -e.length))) verbs.push(st + '다');
  }
  // endings fused into the last syllable: 예쁜 → 예쁘다, 갈 → 가다
  for (const st of stems(w)) if (st !== w) verbs.push(st + '다');
  if (w.endsWith('다')) verbs.unshift(w);
  const nouns: string[] = [];
  for (const p of PARTICLES) {
    if (!w.endsWith(p) || w.length <= p.length) continue;
    const n = w.slice(0, -p.length);
    nouns.push(n);
    for (const p2 of PARTICLES) if (n.endsWith(p2) && n.length > p2.length) nouns.push(n.slice(0, -p2.length));
  }
  // 공부하다 → also the noun 공부
  const fromHada = verbs.filter((v) => /(하|되|시키)다$/.test(v) && v.length > 3).map((v) => v.replace(/(하|되|시키)다$/, ''));
  return [...new Set([w, ...verbs, ...nouns, ...fromHada])].slice(0, 40);
}
