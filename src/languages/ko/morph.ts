/**
 * Best-effort word explanation for running Korean text (lyrics, sentences).
 *
 * Not a full morphological analyser. Instead of guessing stems backwards,
 * it conjugates every verb/adjective in dict.ts FORWARD with ~60 common
 * endings (vowel harmony, contraction, ㄹ/ㅡ/ㅂ/ㄷ/ㅅ/르/ㅎ irregulars) and
 * looks the surface form up. Nouns are matched by stripping particles
 * (allomorph-checked: 책은 / 나는) and lyric contractions (난, 널, 내가…).
 */
import type { GrammarHit, MorphPart, WordExplanation } from '../../core/types';
import { compose, decompose, isSyllable, type Syllable } from './hangul';
import { DICT, POS_LABEL, type DictEntry, type Irregular } from './dict';
import { lemmaCandidates } from './lemma';

// ---------------------------------------------------------------- syllables

const last = (s: string): Syllable => decompose(s[s.length - 1])!;
const setLast = (s: string, syl: Syllable) => s.slice(0, -1) + compose(syl);
const addFinal = (s: string, f: string) => {
  const l = last(s);
  const merged = l.f === 'ㄹ' && f === 'ㅁ' ? 'ㄻ' : f;
  return setLast(s, { ...l, f: merged });
};
const bright = (v: string) => v === 'ㅏ' || v === 'ㅗ';
const JAMO = /^[ㄱ-ㅎ]/;

/** stem + 아/어, fused the way it is written (하 → 해, 보 → 봐, 모르 → 몰라). */
export function aForm(stem: string, irr?: Irregular): string {
  const l = last(stem);
  if (stem.endsWith('하')) return stem.slice(0, -1) + '해';
  switch (irr) {
    case 'b':
      return setLast(stem, { ...l, f: '' }) + (stem === '돕' || stem === '곱' ? '와' : '워');
    case 'd':
      return setLast(stem, { ...l, f: 'ㄹ' }) + (bright(l.v) ? '아' : '어');
    case 's':
      return setLast(stem, { ...l, f: '' }) + (bright(l.v) ? '아' : '어');
    case 'r': {
      const prev = decompose(stem[stem.length - 2])!;
      return stem.slice(0, -2) + compose({ ...prev, f: 'ㄹ' }) + (bright(prev.v) ? '라' : '러');
    }
    case 'h':
      return setLast(stem, { ...l, v: l.v === 'ㅑ' ? 'ㅒ' : 'ㅐ', f: '' });
  }
  if (l.f) return stem + (bright(l.v) ? '아' : '어');
  const fuse = (v: string) => setLast(stem, { ...l, v });
  switch (l.v) {
    case 'ㅏ': case 'ㅓ': case 'ㅐ': case 'ㅔ': case 'ㅕ': return stem;
    case 'ㅗ': return fuse('ㅘ');
    case 'ㅜ': return fuse('ㅝ');
    case 'ㅣ': return fuse('ㅕ');
    case 'ㅚ': return fuse('ㅙ');
    case 'ㅡ': {
      if (stem.length === 1) return fuse('ㅓ');
      return fuse(bright(decompose(stem[stem.length - 2])!.v) ? 'ㅏ' : 'ㅓ');
    }
    default: return stem + '어';
  }
}

/** -(으)X endings: 먹으면 / 가면 / 알면 / 추우면 / 들으면 / 그러면; 먹은 / 간 / 안. */
export function euForm(stem: string, irr: Irregular | undefined, suf: string): string {
  const l = last(stem);
  if (suf.startsWith('ㅂ')) {
    // -(스)ㅂ니다 always looks at the original stem: 먹습니다, 춥습니다, 압니다, 갑니다
    if (l.f && l.f !== 'ㄹ') return stem + '습' + suf.slice(1);
    return addFinal(l.f === 'ㄹ' ? setLast(stem, { ...l, f: '' }) : stem, 'ㅂ') + suf.slice(1);
  }
  let base = stem;
  let needEu = false;
  if (irr === 'b') base = setLast(stem, { ...l, f: '' }) + '우';
  else if (irr === 'd') { base = setLast(stem, { ...l, f: 'ㄹ' }); needEu = true; }
  else if (irr === 's') { base = setLast(stem, { ...l, f: '' }); needEu = true; }
  else if (irr === 'h') base = setLast(stem, { ...l, f: '' });
  else if (l.f === 'ㄹ') {
    // ㄹ 탈락 before ㄴ ㄹ ㅂ ㅅ: 알 + ㄴ → 안, 알 + 세요 → 아세요, 알 + 니까 → 아니까
    const head = JAMO.test(suf) ? suf[0] : decompose(suf[0])!.i;
    if (['ㄴ', 'ㄹ', 'ㅅ'].includes(head)) base = setLast(stem, { ...l, f: '' });
  } else if (l.f) needEu = true;
  if (needEu) base += '으';
  if (JAMO.test(suf)) return addFinal(base, suf[0]) + suf.slice(1);
  return base + suf;
}

/** Endings that attach directly: 먹고, 알고, 아는 (ㄹ 탈락 before ㄴ). */
function plainForm(stem: string, suf: string): string {
  const l = last(stem);
  if (l.f === 'ㄹ' && decompose(suf[0])?.i === 'ㄴ') return setLast(stem, { ...l, f: '' }) + suf;
  return stem + suf;
}

// ---------------------------------------------------------------- endings

type Builder = (stem: string, irr?: Irregular) => string;
interface Ending {
  form: string;
  label: string;
  grammarId?: string;
  only?: 'v' | 'a';
  build: Builder;
  /** Label override for adjectives. */
  aLabel?: string;
}

const A = (rest: string): Builder => (s, irr) => aForm(s, irr) + rest;
const P = (rest: string): Builder => (s, irr) => addFinal(aForm(s, irr), 'ㅆ') + rest;
const E = (suf: string): Builder => (s, irr) => euForm(s, irr, suf);
const N = (suf: string): Builder => (s) => plainForm(s, suf);

const ENDINGS: Ending[] = [
  { form: '-다', label: '原形（辭典形）；書面語陳述', build: N('다') },
  { form: '-아/어', label: '半語結尾（對平輩說話，歌詞最常見）；也可接下一個動詞（-아/어 보다、-아/어 주다）', grammarId: 'polite-ayo', build: A('') },
  { form: '-아/어요', label: '해요體（禮貌）', grammarId: 'polite-ayo', build: A('요') },
  { form: '-아/어서', label: '因為…；…然後', grammarId: 'reason-aseo', build: A('서') },
  { form: '-아/어도', label: '即使…也', build: A('도') },
  { form: '-아/어야', label: '要…才', build: A('야') },
  { form: '-아/어라', label: '命令（半語、書面）', build: A('라') },
  { form: '-아/어 줘', label: '幫我…；為我…（歌詞常不空格）', build: A('줘') },
  { form: '-아/어 줘요', label: '請幫我…', build: A('줘요') },
  { form: '-아/어 봐', label: '試試看…（歌詞常不空格）', grammarId: 'try-a-boda', build: A('봐') },
  { form: '-아/어 버려', label: '…掉（強調完全、乾脆）', build: A('버려') },
  { form: '-았/었어', label: '過去式（半語）', grammarId: 'past', build: P('어') },
  { form: '-았/었어요', label: '過去式（禮貌）', grammarId: 'past', build: P('어요') },
  { form: '-았/었다', label: '過去式（書面、自言自語）', grammarId: 'past', build: P('다') },
  { form: '-았/었던', label: '曾經…的（回想過去）', grammarId: 'past', build: P('던') },
  { form: '-았/었지', label: '過去式＋確認（…了吧）', grammarId: 'past', build: P('지') },
  { form: '-았/었는데', label: '過去式＋背景、轉折（…了，可是）', grammarId: 'past', build: P('는데') },
  { form: '-았/었으면', label: '要是…就好了；假如…了', grammarId: 'past', build: P('으면') },
  { form: '-았/었을까', label: '（當時）會不會…了', grammarId: 'past', build: P('을까') },
  { form: '-(으)면', label: '如果…', grammarId: 'condition-myeon', build: E('면') },
  { form: '-(으)니까', label: '因為…（所以）', grammarId: 'reason-nikka', build: E('니까') },
  { form: '-(으)세요', label: '請…；敬語', grammarId: 'honorific-seyo', build: E('세요') },
  { form: '-(으)려고', label: '為了要…；打算…', grammarId: 'intention-ryeogo', build: E('려고') },
  { form: '-(으)며', label: '一邊…一邊；而且', build: E('며') },
  { form: '-(으)러', label: '去／來做…（目的）', only: 'v', build: E('러') },
  { form: '-(으)ㄴ', label: '過去冠形詞形（…過的）', aLabel: '冠形詞形（…的）', grammarId: 'adnominal', build: E('ㄴ') },
  { form: '-(으)ㄹ', label: '未來／推測冠形詞形（要…的）', grammarId: 'adnominal', build: E('ㄹ') },
  { form: '-(으)ㅁ', label: '名詞化（…這件事）', build: E('ㅁ') },
  { form: '-(으)ㄹ게', label: '我會…（承諾、意志）', only: 'v', build: E('ㄹ게') },
  { form: '-(으)ㄹ게요', label: '我會…（禮貌）', only: 'v', build: E('ㄹ게요') },
  { form: '-(으)ㄹ래', label: '我要…；你要不要…？', only: 'v', build: E('ㄹ래') },
  { form: '-(으)ㄹ까', label: '要不要…？；會不會…？', build: E('ㄹ까') },
  { form: '-(으)ㄹ까요', label: '要不要…？（禮貌）', build: E('ㄹ까요') },
  { form: '-(으)ㄹ지', label: '是否會…', build: E('ㄹ지') },
  { form: '-(으)ㄹ수록', label: '越…越…', build: E('ㄹ수록') },
  { form: '-(으)ㄴ데', label: '…呢；可是（背景）', only: 'a', build: E('ㄴ데') },
  { form: '-(스)ㅂ니다', label: '格式體（正式）', grammarId: 'formal-seumnida', build: E('ㅂ니다') },
  { form: '-(스)ㅂ니까', label: '格式體疑問', grammarId: 'formal-seumnida', build: E('ㅂ니까') },
  { form: '-고', label: '…而且；…然後', grammarId: 'and-go', build: N('고') },
  { form: '-고서', label: '…之後；…著（動作先完成）', build: N('고서') },
  { form: '-기에', label: '因為…；要…的話', build: N('기에') },
  { form: '-기엔', label: '要…的話（還太…）（-기에는 縮略）', build: N('기엔') },
  { form: '-지', label: '…吧（確認）；或接 않다／말다（否定、禁止）', grammarId: 'confirm-jiyo', build: N('지') },
  { form: '-죠', label: '…吧（-지요 縮略）', grammarId: 'confirm-jiyo', build: N('죠') },
  { form: '-지요', label: '…吧（確認）', grammarId: 'confirm-jiyo', build: N('지요') },
  { form: '-지만', label: '雖然…但是', grammarId: 'but-jiman', build: N('지만') },
  { form: '-지 마', label: '不要…（歌詞常不空格）', only: 'v', build: N('지마') },
  { form: '-게', label: '得…（副詞化）；讓…（-게 하다）', build: N('게') },
  { form: '-겠어', label: '-겠-：我要…（意志）／應該會…（推測）', build: N('겠어') },
  { form: '-겠다', label: '-겠-：意志／推測', build: N('겠다') },
  { form: '-겠지', label: '應該會…吧', build: N('겠지') },
  { form: '-네', label: '（感嘆）…呢', grammarId: 'exclaim-neyo', build: N('네') },
  { form: '-네요', label: '（感嘆）…呢', grammarId: 'exclaim-neyo', build: N('네요') },
  { form: '-는', label: '現在冠形詞形（正在…的）', only: 'v', grammarId: 'adnominal', build: N('는') },
  { form: '-는데', label: '…呢；可是（背景）', only: 'v', build: N('는데') },
  { form: '-니', label: '…嗎？（半語問句）', build: N('니') },
  { form: '-냐', label: '…嗎？（半語問句，較直接）', build: N('냐') },
  { form: '-나요', label: '…嗎？（委婉問句）', build: N('나요') },
  { form: '-던', label: '以前…的（回想）', build: N('던') },
  { form: '-기', label: '名詞化（…這件事）', build: N('기') },
  { form: '-자', label: '一起…吧', only: 'v', build: N('자') },
  { form: '-잖아', label: '不是…嘛（提醒對方已知的事）', build: N('잖아') },
  { form: '-거든', label: '因為…嘛；如果…的話', build: N('거든') },
  { form: '-도록', label: '直到…；以便…', build: N('도록') },
  {
    form: '-(느)ㄴ다', label: '現在式（書面、自言自語、宣言）', only: 'v',
    build: (s) => {
      const l = last(s);
      if (l.f === 'ㄹ') return addFinal(setLast(s, { ...l, f: '' }), 'ㄴ') + '다';
      return l.f ? s + '는다' : addFinal(s, 'ㄴ') + '다';
    },
  },
];

const behavesAsVerb = (e: DictEntry) => e.pos === 'v' || e.lemma.endsWith('있다') || e.lemma.endsWith('없다');

interface VerbHit { entry: DictEntry; ending: Ending }

let surfaceIndex: Map<string, VerbHit[]> | null = null;

/** surface form → every (verb, ending) that produces it. Built once, lazily. */
function verbIndex(): Map<string, VerbHit[]> {
  if (surfaceIndex) return surfaceIndex;
  const map = new Map<string, VerbHit[]>();
  for (const entry of DICT) {
    if (entry.pos !== 'v' && entry.pos !== 'a') continue;
    const stem = entry.lemma.slice(0, -1);
    if (!stem || !isSyllable(stem[stem.length - 1])) continue;
    const verbish = behavesAsVerb(entry);
    for (const ending of ENDINGS) {
      if (ending.only === 'v' && !verbish) continue;
      if (ending.only === 'a' && verbish) continue;
      const surface = ending.build(stem, entry.irr);
      const list = map.get(surface) ?? [];
      if (!list.some((h) => h.entry === entry && h.ending.form === ending.form)) list.push({ entry, ending });
      map.set(surface, list);
    }
  }
  // 말다 "don't" is mostly seen in its colloquial forms: 하지 마, 가지 마요
  const malda: DictEntry = { lemma: '말다', gloss: '不要（-지 말다）', pos: 'v' };
  for (const [surface, form, label] of [['마', '-아', '半語命令（말아 的口語）'], ['마요', '-아요', '禮貌命令'], ['말아', '-아', '半語命令'], ['말아요', '-아요', '禮貌命令'], ['마세요', '-(으)세요', '請不要…']]) {
    map.set(surface, [...(map.get(surface) ?? []), { entry: malda, ending: { form, label, build: () => surface } }]);
  }
  surfaceIndex = map;
  return map;
}

function verbExplanation(surface: string, hit: VerbHit): WordExplanation {
  const { entry, ending } = hit;
  const parts: MorphPart[] = [
    { text: entry.lemma.slice(0, -1) + '-', role: 'stem', label: entry.gloss },
  ];
  if (ending.form !== '-다' || surface !== entry.lemma) {
    parts.push({
      text: ending.form, role: 'ending',
      label: entry.pos === 'a' && ending.aLabel ? ending.aLabel : ending.label,
      ...(ending.grammarId ? { grammarId: ending.grammarId } : {}),
    });
  }
  return { surface, lemma: entry.lemma, gloss: entry.gloss, pos: POS_LABEL[entry.pos], parts, confidence: 'dict' };
}

// ---------------------------------------------------------------- nouns

interface Particle {
  /** after a 받침 / after a vowel (same when invariant) */
  c: string;
  v: string;
  form: string;
  label: string;
  grammarId?: string;
}
const pt = (c: string, v: string, form: string, label: string, grammarId?: string): Particle => ({ c, v, form, label, grammarId });
const inv = (p: string, label: string, grammarId?: string) => pt(p, p, p, label, grammarId);

const PARTICLES: Particle[] = [
  pt('은', '는', '은/는', '主題（至於…）；對比', 'topic-eun-neun'),
  pt('이', '가', '이/가', '主語', 'subject-i-ga'),
  pt('을', '를', '을/를', '受詞', 'object-eul-reul'),
  pt('과', '와', '과/와', '和'),
  pt('이랑', '랑', '(이)랑', '和（口語）'),
  pt('으로', '로', '(으)로', '往；用；作為', 'instrument-ro'),
  pt('이야', '야', '(이)야', '是…（半語）'),
  pt('아', '야', '아/야', '呼喚（喂，…）'),
  pt('이에요', '예요', '이에요/예요', '是…（禮貌）'),
  pt('이었어', '였어', '이었/였어', '曾是…'),
  pt('이라서', '라서', '(이)라서', '因為是…'),
  pt('이라면', '라면', '(이)라면', '如果是…'),
  pt('이라고', '라고', '(이)라고', '說是…；叫做…'),
  pt('이지', '지', '(이)지', '是…吧'),
  pt('인', '인', '인', '是…的（이다 的冠形詞形）'),
  pt('이나', '나', '(이)나', '或；…之類'),
  pt('이라도', '라도', '(이)라도', '即使是…也'),
  pt('이여', '여', '(이)여', '啊！（詩意的呼喚）'),
  pt('이고', '고', '(이)고', '是…而且'),
  inv('의', '的'),
  inv('에', '在；到；（時間）', 'location-e-eseo'),
  inv('에서', '在（動作地點）；從', 'location-e-eseo'),
  inv('에게', '給（人）；對'),
  inv('에게서', '從（人）'),
  inv('한테', '給（人，口語）；對'),
  inv('한테서', '從（人，口語）'),
  inv('께', '給（敬語）'),
  inv('께서', '主語（敬語）'),
  inv('도', '也'),
  inv('만', '只'),
  inv('까지', '到…為止；連…'),
  inv('부터', '從…'),
  inv('보다', '比…'),
  inv('처럼', '像…一樣'),
  inv('같이', '像…一樣'),
  inv('마다', '每…'),
  inv('밖에', '只有（後接否定）'),
  inv('뿐', '只有'),
  inv('조차', '連…都'),
  inv('마저', '連…也'),
  inv('하고', '和'),
  inv('만큼', '像…那樣'),
  inv('대로', '按照'),
  inv('들', '們（複數）'),
  inv('서', '在；從（에서 的縮略）'),
  inv('엔', '在…（에는 的縮略）'),
];

/** Does `p` fit after `base`? (은 after 받침, 는 after a vowel; 로 also after ㄹ) */
function particleFits(base: string, p: Particle, written: string): boolean {
  if (p.c === p.v) return true;
  const f = last(base).f;
  if (p.form === '(으)로') return written === (f && f !== 'ㄹ' ? p.c : p.v);
  return written === (f ? p.c : p.v);
}

interface Strip { base: string; particles: { written: string; p: Particle }[] }

/** All ways to read `word` as base + up to two particles. */
function stripParticles(word: string, depth = 2): Strip[] {
  const out: Strip[] = [];
  if (depth === 0) return out;
  for (const p of PARTICLES) {
    for (const written of new Set([p.c, p.v])) {
      if (!word.endsWith(written) || word.length <= written.length) continue;
      const base = word.slice(0, -written.length);
      if (!particleFits(base, p, written)) continue;
      const here = { written, p };
      out.push({ base, particles: [here] });
      for (const inner of stripParticles(base, depth - 1)) out.push({ base: inner.base, particles: [...inner.particles, here] });
    }
  }
  return out;
}

const particlePart = ({ written, p }: { written: string; p: Particle }): MorphPart => ({
  text: written, role: 'particle', label: `${p.form}：${p.label}`, ...(p.grammarId ? { grammarId: p.grammarId } : {}),
});

const NON_VERB = new Map<string, DictEntry[]>();
for (const e of DICT) {
  if (e.pos === 'v' || e.pos === 'a') continue;
  NON_VERB.set(e.lemma, [...(NON_VERB.get(e.lemma) ?? []), e]);
}

const nounExplanation = (surface: string, e: DictEntry, extra: MorphPart[] = []): WordExplanation => ({
  surface, lemma: e.lemma, gloss: e.gloss, pos: POS_LABEL[e.pos],
  parts: [{ text: e.lemma, role: 'stem', label: e.gloss }, ...extra], confidence: 'dict',
});

// ---------------------------------------------------------------- contractions

const c = (text: string, label: string): MorphPart => ({ text, role: 'contraction', label });
const CONTRACTIONS: Record<string, { lemma: string; gloss: string; parts: MorphPart[] }> = {
  난: { lemma: '나', gloss: '我（나는 的縮略）', parts: [c('나', '我'), c('ㄴ', '은/는：主題（縮略）')] },
  날: { lemma: '나', gloss: '我（나를 的縮略，受詞）', parts: [c('나', '我'), c('ㄹ', '을/를：受詞（縮略）')] },
  내: { lemma: '나', gloss: '我的（나의）；我（後接 가 時）', parts: [c('내', '나의 的縮略／나 在 가 前的形態')] },
  내가: { lemma: '나', gloss: '我（主語）', parts: [c('내', '나 在 가 前變 내'), c('가', '이/가：主語')] },
  내게: { lemma: '나', gloss: '對我；給我（나에게）', parts: [c('내', '나'), c('게', '에게 的縮略')] },
  넌: { lemma: '너', gloss: '你（너는 的縮略）', parts: [c('너', '你'), c('ㄴ', '은/는：主題（縮略）')] },
  널: { lemma: '너', gloss: '你（너를 的縮略，受詞）', parts: [c('너', '你'), c('ㄹ', '을/를：受詞（縮略）')] },
  네: { lemma: '너', gloss: '你的（너의）；是（應答）', parts: [c('네', '너의 的縮略；也可能是「是」')] },
  네가: { lemma: '너', gloss: '你（主語，口語常唸 [니가]）', parts: [c('네', '너 在 가 前變 네'), c('가', '이/가：主語')] },
  니가: { lemma: '너', gloss: '你（主語，네가 的口語寫法）', parts: [c('니', '네 的口語'), c('가', '이/가：主語')] },
  니: { lemma: '너', gloss: '你的（네 的口語）', parts: [c('니', '네（너의）的口語')] },
  네게: { lemma: '너', gloss: '對你；給你（너에게）', parts: [c('네', '너'), c('게', '에게 的縮略')] },
  전: { lemma: '저', gloss: '我（저는 的縮略，謙稱）', parts: [c('저', '我（謙稱）'), c('ㄴ', '은/는：主題（縮略）')] },
  절: { lemma: '저', gloss: '我（저를 的縮略，謙稱）', parts: [c('저', '我（謙稱）'), c('ㄹ', '을/를：受詞（縮略）')] },
  제: { lemma: '저', gloss: '我的（저의，謙稱）', parts: [c('제', '저의 的縮略')] },
  제가: { lemma: '저', gloss: '我（主語，謙稱）', parts: [c('제', '저 在 가 前變 제'), c('가', '이/가：主語')] },
  우린: { lemma: '우리', gloss: '我們（우리는）', parts: [c('우리', '我們'), c('ㄴ', '은/는：主題（縮略）')] },
  우릴: { lemma: '우리', gloss: '我們（우리를，受詞）', parts: [c('우리', '我們'), c('ㄹ', '을/를：受詞（縮略）')] },
  그댄: { lemma: '그대', gloss: '你（그대는）', parts: [c('그대', '你（詩意）'), c('ㄴ', '은/는：主題（縮略）')] },
  그댈: { lemma: '그대', gloss: '你（그대를，受詞）', parts: [c('그대', '你（詩意）'), c('ㄹ', '을/를：受詞（縮略）')] },
  이건: { lemma: '이것', gloss: '這個（이것은）', parts: [c('이거', '這個'), c('ㄴ', '은/는（縮略）')] },
  그건: { lemma: '그것', gloss: '那個（그것은）', parts: [c('그거', '那個'), c('ㄴ', '은/는（縮略）')] },
  저건: { lemma: '저것', gloss: '那個（저것은）', parts: [c('저거', '那個'), c('ㄴ', '은/는（縮略）')] },
  이걸: { lemma: '이것', gloss: '這個（이것을）', parts: [c('이거', '這個'), c('ㄹ', '을/를（縮略）')] },
  그걸: { lemma: '그것', gloss: '那個（그것을）', parts: [c('그거', '那個'), c('ㄹ', '을/를（縮略）')] },
  뭘: { lemma: '뭐', gloss: '什麼（뭐를，受詞）', parts: [c('뭐', '什麼'), c('ㄹ', '을/를（縮略）')] },
  뭐랄까: { lemma: '뭐', gloss: '該怎麼說呢（뭐라고 할까）', parts: [c('뭐라', '뭐라고：說是什麼'), c('ㄹ까', '할까：要不要…（縮略）')] },
  뭔: { lemma: '뭐', gloss: '什麼（뭐인／무슨 的口語）', parts: [c('뭔', '뭐인 的縮略')] },
  건: { lemma: '것', gloss: '…的事（것은）', parts: [c('거', '것 的口語'), c('ㄴ', '은/는（縮略）')] },
  걸: { lemma: '것', gloss: '…的事（것을）；也可能是 -(으)ㄹ걸（…才對、…吧）', parts: [c('거', '것 的口語'), c('ㄹ', '을/를（縮略）')] },
  게: { lemma: '것', gloss: '…的事（것이）', parts: [c('게', '것이 的縮略')] },
};

// ---------------------------------------------------------------- public API

const HADA_FORMS = (): string[] => {
  const forms = new Set<string>();
  for (const e of ENDINGS) forms.add(e.build('하'));
  return [...forms].sort((a, b) => b.length - a.length);
};
let hadaForms: string[] | null = null;

function clean(word: string): string {
  const s = word.normalize('NFC');
  let a = 0;
  let b = s.length;
  while (a < b && !isSyllable(s[a])) a++;
  while (b > a && !isSyllable(s[b - 1])) b--;
  return s.slice(a, b);
}

let hanjaOf: ((word: string) => string | undefined) | null = null;

/**
 * Plug in the Sino-Korean word list (loaded asynchronously). Nouns missing
 * from dict.ts are then shown with their 漢字, which a Chinese reader
 * understands directly: 배경 → 背景, 우주 → 宇宙.
 */
export function setHanjaLookup(fn: ((word: string) => string | undefined) | null) {
  hanjaOf = fn;
}

const hanjaNoun = (word: string) => (word.length >= 2 ? hanjaOf?.(word) : undefined);

function hanjaExplanation(surface: string, base: string, hanja: string, extra: MorphPart[] = []): WordExplanation {
  return {
    surface, lemma: base, gloss: hanja, pos: '漢字詞', confidence: 'dict',
    parts: [{ text: base, role: 'stem', label: `漢字 ${hanja}` }, ...extra],
  };
}

const IRREGULARS: (Irregular | undefined)[] = [undefined, 'b', 'd', 's', 'r', 'h'];

/** A verb/adjective missing from the dictionary: find the stem + ending that produce `word` (사라지는 → 사라지다 + -는). */
function guessVerb(word: string): WordExplanation | undefined {
  // Prefer stems spelled out unchanged in the word (놀지 → 놀다 + -지, not 노다 + -(으)ㄹ지).
  const cands = lemmaCandidates(word);
  const ordered = [...cands.filter((l) => word.startsWith(l.slice(0, -1))), ...cands.filter((l) => !word.startsWith(l.slice(0, -1)))];
  for (const lemma of ordered) {
    if (!lemma.endsWith('다') || lemma.length < 2 || lemma === word) continue;
    const stem = lemma.slice(0, -1);
    for (const irr of IRREGULARS) {
      for (const ending of ENDINGS) {
        let built: string;
        try {
          built = ending.build(stem, irr);
        } catch {
          continue;
        }
        if (built !== word || ending.form === '-다') continue;
        const x = verbExplanation(word, { entry: { lemma, gloss: '', pos: 'v', ...(irr ? { irr } : {}) }, ending });
        return { ...x, gloss: undefined, pos: '動詞／形容詞？', confidence: 'guess', parts: [{ ...x.parts[0], label: '字典未收錄' }, ...x.parts.slice(1)] };
      }
    }
  }
  return undefined;
}

function explainOne(word: string, allowGuess: boolean): WordExplanation[] {
  const out: WordExplanation[] = [];
  const con = CONTRACTIONS[word];
  if (con) out.push({ surface: word, lemma: con.lemma, gloss: con.gloss, pos: '代名詞（縮略）', parts: con.parts, confidence: 'dict' });

  // Adverbs like 안 / 못 / 잘 beat verb readings (안 = 알다 + -ㄴ is rarer); nouns come after verbs (해 = 하다 more often than 太陽).
  const exact = NON_VERB.get(word) ?? [];
  for (const e of exact) if (e.pos === 'adv') out.push(nounExplanation(word, e));
  for (const hit of verbIndex().get(word) ?? []) out.push(verbExplanation(word, hit));
  for (const e of exact) if (e.pos !== 'adv') out.push(nounExplanation(word, e));

  for (const s of stripParticles(word)) {
    for (const e of NON_VERB.get(s.base) ?? []) out.push(nounExplanation(word, e, s.particles.map(particlePart)));
  }

  // Vowel-final noun + ㄴ / ㄹ written into the last syllable: 소릴 = 소리를, 꿈속엔 handled above
  const lastSyl = decompose(word[word.length - 1]);
  if (lastSyl && (lastSyl.f === 'ㄴ' || lastSyl.f === 'ㄹ') && !CONTRACTIONS[word]) {
    const base = setLast(word, { ...lastSyl, f: '' });
    for (const e of NON_VERB.get(base) ?? []) {
      if (e.pos !== 'n' && e.pos !== 'pron') continue;
      const p = lastSyl.f === 'ㄴ' ? '은/는：主題（縮略）' : '을/를：受詞（縮略）';
      out.push({ ...nounExplanation(word, e), gloss: `${e.gloss}（${base}${lastSyl.f === 'ㄴ' ? '는' : '를'}）`, parts: [{ text: base, role: 'stem', label: e.gloss }, { text: lastSyl.f, role: 'contraction', label: p }] });
    }
  }

  // Sino-Korean nouns outside dict.ts, read through their 漢字: 배경 → 背景, 배경을 → 背景 + 을
  if (!out.length) {
    const h = hanjaNoun(word);
    if (h) out.push(hanjaExplanation(word, word, h));
    else {
      for (const s of stripParticles(word)) {
        const hb = hanjaNoun(s.base);
        if (hb) out.push(hanjaExplanation(word, s.base, hb, s.particles.map(particlePart)));
      }
    }
  }

  // X하다 verbs not in the dictionary: 고백했어 → 고백하다
  hadaForms ??= HADA_FORMS();
  for (const f of hadaForms) {
    if (!word.endsWith(f) || word.length === f.length) continue;
    const noun = word.slice(0, -f.length);
    const lemma = noun + '하다';
    if (out.some((x) => x.lemma === lemma)) continue;
    const hit = verbIndex().get(f)?.find((h) => h.entry.lemma === '하다');
    if (!hit) continue;
    const n = NON_VERB.get(noun)?.[0];
    const nh = n ? undefined : hanjaNoun(noun);
    if (!n && !nh && !allowGuess) continue;
    const nounGloss = n?.gloss ?? (nh ? `漢字 ${nh}` : undefined);
    out.push({
      surface: word, lemma, gloss: n ? `${n.gloss}（動詞化）` : nh ? `${nh}＋하다` : undefined, pos: '動詞',
      parts: [
        { text: noun, role: 'stem', label: nounGloss ?? '名詞（字典未收錄）' },
        { text: '하-', role: 'stem', label: '做；把名詞變成動詞' },
        ...verbExplanation(f, hit).parts.slice(1),
      ],
      confidence: n || nh ? 'dict' : 'guess',
    });
  }

  if (!out.length && allowGuess) {
    const v = guessVerb(word);
    if (v) return [v];
  }

  if (!out.length && allowGuess) {
    // Unknown noun + a common particle, checked by allomorph only.
    // 도 / 만 / 서 left out: -아/어도, -아/어서 verb forms would be misread as nouns.
    const common = new Set(['은/는', '이/가', '을/를', '의', '에', '에서', '(으)로', '과/와', '처럼']);
    const s = stripParticles(word, 1).find((x) => common.has(x.particles[0].p.form) && x.base.length >= 2);
    if (s) {
      out.push({
        surface: word, lemma: s.base, pos: '名詞？', confidence: 'guess',
        parts: [{ text: s.base, role: 'stem', label: '字典未收錄' }, ...s.particles.map(particlePart)],
      });
    }
  }
  return dedupe(out);
}

function dedupe(list: WordExplanation[]): WordExplanation[] {
  const seen = new Set<string>();
  return list.filter((x) => {
    const key = x.lemma + '|' + x.parts.map((p) => p.text).join('+');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Explain one word as it appears in text. Best guess first; empty when
 * nothing matches (the UI then points to Naver). Words written together
 * (보고싶어, 할수있어) are split into `segments`.
 */
export function explainKorean(word: string): WordExplanation[] {
  const w = clean(word);
  if (!w) return [];
  const direct = explainOne(w, false);
  if (direct.length) return direct;
  // Two words written without a space: pick the split with the longest dictionary-backed left part.
  for (let k = w.length - 1; k >= 1; k--) {
    const left = explainOne(w.slice(0, k), false)[0];
    const right = left && explainOne(w.slice(k), false)[0];
    if (left && right) {
      return [{
        surface: w, lemma: `${left.lemma} + ${right.lemma}`,
        gloss: [left.gloss, right.gloss].filter(Boolean).join(' ＋ '),
        pos: '詞組', parts: [...left.parts, ...right.parts], confidence: 'dict', segments: [left, right],
      }];
    }
  }
  return explainOne(w, true);
}

// ---------------------------------------------------------------- -(으)ㄹ게 / -(으)ㄹ지: for 緊音化

/** -(으)ㄹX endings after which 게 / 지 / 까 are tensed (표준 발음법 제27항 붙임). */
const L_ENDINGS = new Set(['-(으)ㄹ게', '-(으)ㄹ게요', '-(으)ㄹ까', '-(으)ㄹ까요', '-(으)ㄹ지']);
/** The plain endings an ㄹ-final stem shares its spelling with: 알게 = 알- + -게 or 알- + -(으)ㄹ게. */
const PLAIN_ENDINGS = new Set(['-게', '-지']);

let verbLemmas: Set<string> | null = null;
const isVerbLemma = (lemma: string) =>
  (verbLemmas ??= new Set(DICT.filter((e) => e.pos === 'v' || e.pos === 'a').map((e) => e.lemma))).has(lemma);

const lastEnding = (x: WordExplanation) => x.parts.filter((p) => p.role === 'ending').at(-1)?.text;

/**
 * Is `word`, which ends in an ㄹ syllable + 게 / 지 (할게, 올지, 알게, 놀지),
 * the -(으)ㄹ게 / -(으)ㄹ지 ending, so that 게 / 지 are tensed?
 *
 * Spelling alone cannot tell: 할게 [할께] is 하- + -(으)ㄹ게, but 알게 [알게]
 * is 알- + -게. Uses the explainer's readings:
 *  - best reading ends in -(으)ㄹX → yes, unless another reading splits it as
 *    stem + -게 / -지. That happens only for ㄹ-final stems (알게, 멀지, 살게),
 *    where the plain ending is far more common; those stay untensed.
 *  - best reading is something else (a noun, -았/었지 …) → no.
 *  - no reading (stem not in the dictionary, or more follows: 할지도) → look at
 *    the ㄹ syllable: tensed if it is a vowel stem the dictionary knows + ㄹ
 *    (오 + ㄹ → 올, X하 + ㄹ → X할) or 을 after a consonant stem (먹을지).
 */
export function isLEndingBeforeGeJi(word: string): boolean {
  const w = clean(word);
  if (w.length < 2) return false;
  // Guessed readings (unknown stems) are not evidence either way; let the spelling heuristic below decide.
  const readings = explainKorean(w).filter((x) => x.confidence === 'dict' && lastEnding(x));
  const best = readings[0];
  if (best) {
    if (!L_ENDINGS.has(lastEnding(best)!)) return false;
    return !readings.some((x) => PLAIN_ENDINGS.has(lastEnding(x)!));
  }
  const head = w.slice(0, -2);
  const syl = decompose(w[w.length - 2]);
  if (!syl || syl.f !== 'ㄹ') return false;
  if (isVerbLemma(head + w[w.length - 2] + '다')) return false; // 알지도: an ㄹ-final stem
  const open = compose({ ...syl, f: '' });
  if (open === '을') return head.length > 0;
  return open === '하' || isVerbLemma(head + open + '다');
}

// ---------------------------------------------------------------- grammar in a sentence

const hasPart = (x: WordExplanation | undefined, form: string) => !!x?.parts.some((p) => p.text === form);
const isLemma = (x: WordExplanation | undefined, lemma: string) => x?.lemma === lemma;
const startsWithWord = (s: string | undefined, ...heads: string[]) => !!s && heads.some((h) => s.startsWith(h));

/** Grammar points used in a sentence, including ones spread over two or three words. */
export function grammarInKorean(sentence: string): GrammarHit[] {
  const units: { text: string; x?: WordExplanation }[] = [];
  for (const raw of sentence.split(/\s+/)) {
    const w = clean(raw);
    if (!w) continue;
    const x = explainKorean(w)[0];
    if (x?.segments) for (const s of x.segments) units.push({ text: s.surface, x: s });
    else units.push({ text: w, x });
  }
  const hits: GrammarHit[] = [];
  const used = new Set<number>();
  const add = (grammarId: string, ...idx: number[]) => {
    const match = idx.map((i) => units[i].text).join(' ');
    idx.forEach((i) => used.add(i));
    if (!hits.some((h) => h.grammarId === grammarId && h.match === match)) hits.push({ grammarId, match });
  };
  units.forEach((u, k) => {
    const next = units[k + 1];
    const next2 = units[k + 2];
    if (hasPart(u.x, '-고') && isLemma(next?.x, '싶다')) add('want-go-sipda', k, k + 1);
    if (hasPart(u.x, '-지') && isLemma(next?.x, '않다')) add('negation', k, k + 1);
    if ((u.text === '안' || u.text === '못') && ['動詞', '形容詞'].includes(next?.x?.pos ?? '')) add('negation', k, k + 1);
    if (hasPart(u.x, '-(으)ㄹ') && startsWithWord(next?.text, '수')) {
      if (/있|없/.test(next.text.slice(1))) add('can-l-su-itda', k, k + 1);
      else if (isLemma(next2?.x, '있다') || isLemma(next2?.x, '없다')) add('can-l-su-itda', k, k + 1, k + 2);
    }
    if (hasPart(u.x, '-(으)ㄹ') && startsWithWord(next?.text, '거', '것', '게')) add('future-l-geoyeyo', k, k + 1);
    if (hasPart(u.x, '-아/어') && isLemma(next?.x, '보다')) add('try-a-boda', k, k + 1);
    if (startsWithWord(next?.text, '때문')) add('because-gi-ttaemune', k, k + 1);
  });
  units.forEach((u, k) => {
    if (used.has(k)) return;
    for (const p of u.x?.parts ?? []) if (p.grammarId) add(p.grammarId, k);
  });
  return hits;
}
