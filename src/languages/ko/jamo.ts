import type { Letter, LetterExampleSet, LetterGroup, WordEntry } from '../../core/types';
import { COMPLEX_FINALS, decompose } from './hangul';
import { MINIMAL_SETS, WORDS } from './words';

type L = [glyph: string, name: string, roman: string, ipa: string, note: string, related?: string[], parts?: string[]];

const mk = ([glyph, name, roman, ipa, note, related, parts]: L): Letter => ({
  id: glyph, glyph, name, roman, ipa, note, related, parts,
});

const BASIC_CONSONANTS: L[] = [
  ['ㄱ', '기역', 'g / k', 'k ~ g', '詞首接近不送氣的 [k]，兩個母音之間濁化成 [g]。收音不放開 [k̚]。', ['ㄲ', 'ㅋ']],
  ['ㄴ', '니은', 'n', 'n', '和中文 n 一樣。後面接 ㄹ 時會變 [ㄹ]（流音化）。', ['ㄹ']],
  ['ㄷ', '디귿', 'd / t', 't ~ d', '詞首 [t]、母音間 [d]。收音 [t̚]，代表 ㅅ ㅆ ㅈ ㅊ ㅌ ㅎ 這一整組。', ['ㄸ', 'ㅌ']],
  ['ㄹ', '리을', 'r / l', 'ɾ ~ l', '母音之間是閃音 [ɾ]（像快速的 d）；收音和 ㄹㄹ 是 [l]。', ['ㄴ']],
  ['ㅁ', '미음', 'm', 'm', '和中文 m 一樣。'],
  ['ㅂ', '비읍', 'b / p', 'p ~ b', '詞首 [p]、母音間 [b]。收音 [p̚]，雙唇閉上不放開。', ['ㅃ', 'ㅍ']],
  ['ㅅ', '시옷', 's', 's ~ ɕ', '在 ㅣ ㅑ ㅕ ㅛ ㅠ 前顎化成 [ɕ]（近「西」）。收音唸 [ㄷ]。', ['ㅆ']],
  ['ㅇ', '이응', '— / ng', '∅ ~ ŋ', '初聲不發音（只佔位）；收音是 [ŋ]，像「ang」的 ng。'],
  ['ㅈ', '지읒', 'j', 'tɕ ~ dʑ', '近注音「ㄐ」。詞首不送氣、母音間濁化。收音唸 [ㄷ]。', ['ㅉ', 'ㅊ']],
  ['ㅊ', '치읓', 'ch', 'tɕʰ', '送氣版的 ㅈ，近「ㄑ」。收音唸 [ㄷ]。', ['ㅈ', 'ㅉ']],
  ['ㅋ', '키읔', 'k', 'kʰ', '送氣，近「ㄎ」。收音唸 [ㄱ]。', ['ㄱ', 'ㄲ']],
  ['ㅌ', '티읕', 't', 'tʰ', '送氣，近「ㄊ」。收音唸 [ㄷ]；遇 이 顎化成 [치]。', ['ㄷ', 'ㄸ']],
  ['ㅍ', '피읖', 'p', 'pʰ', '送氣，近「ㄆ」。收音唸 [ㅂ]。', ['ㅂ', 'ㅃ']],
  ['ㅎ', '히읗', 'h', 'h', '收音 ㅎ 很少單獨出現：遇 ㄱㄷㅈ 變送氣音、遇母音脫落、遇 ㄴ 變 [ㄴ]。'],
];

const DOUBLE_CONSONANTS: L[] = [
  ['ㄲ', '쌍기역', 'kk', 'k͈', '緊音：喉嚨收緊、不送氣，像用力說「嘎」。收音唸 [ㄱ]。', ['ㄱ', 'ㅋ']],
  ['ㄸ', '쌍디귿', 'tt', 't͈', '緊音：不送氣、緊張，聲調偏高。不會出現在收音。', ['ㄷ', 'ㅌ']],
  ['ㅃ', '쌍비읍', 'pp', 'p͈', '緊音：雙唇用力閉緊再放開。不會出現在收音。', ['ㅂ', 'ㅍ']],
  ['ㅆ', '쌍시옷', 'ss', 's͈', '緊音的 s，比 ㅅ 尖銳。收音唸 [ㄷ]（있다 [읻따]）。', ['ㅅ']],
  ['ㅉ', '쌍지읒', 'jj', 't͈ɕ', '緊音的 ㅈ。不會出現在收音。', ['ㅈ', 'ㅊ']],
];

const BASIC_VOWELS: L[] = [
  ['ㅏ', '아', 'a', 'a', '張大嘴的「阿」。'],
  ['ㅑ', '야', 'ya', 'ja', 'ㅏ 加一筆 = 前面加 [j]。'],
  ['ㅓ', '어', 'eo', 'ʌ', '嘴型比 ㅏ 小、不圓唇，介於「喔」與「餓」之間。', ['ㅗ']],
  ['ㅕ', '여', 'yeo', 'jʌ', 'ㅓ 加 [j]。'],
  ['ㅗ', '오', 'o', 'o', '圓唇的「喔」，嘴唇要明顯噘起。', ['ㅓ']],
  ['ㅛ', '요', 'yo', 'jo', 'ㅗ 加 [j]。'],
  ['ㅜ', '우', 'u', 'u', '圓唇的「烏」。', ['ㅡ']],
  ['ㅠ', '유', 'yu', 'ju', 'ㅜ 加 [j]。'],
  ['ㅡ', '으', 'eu', 'ɯ', '嘴角往兩邊拉、不圓唇的「烏」（像咬牙說「呃」）。', ['ㅜ']],
  ['ㅣ', '이', 'i', 'i', '「衣」。'],
];

const COMPOUND_VOWELS: L[] = [
  ['ㅐ', '애', 'ae', 'ɛ', '原為開口的 [ɛ]，現代首爾話與 ㅔ 幾乎合流。', ['ㅔ'], ['ㅏ', 'ㅣ']],
  ['ㅒ', '얘', 'yae', 'jɛ', '常見於 얘（這孩子）、얘기（話）。', ['ㅖ'], ['ㅑ', 'ㅣ']],
  ['ㅔ', '에', 'e', 'e', '「欸」。', ['ㅐ'], ['ㅓ', 'ㅣ']],
  ['ㅖ', '예', 'ye', 'je', 'ㅇ、ㄹ 以外的子音後可唸 [ㅔ]：시계 [시게]。', ['ㅒ'], ['ㅕ', 'ㅣ']],
  ['ㅘ', '와', 'wa', 'wa', 'ㅗ + ㅏ =「哇」。', undefined, ['ㅗ', 'ㅏ']],
  ['ㅙ', '왜', 'wae', 'wɛ', 'ㅗ + ㅐ。和 ㅚ ㅞ 實際上都唸 [we]。', ['ㅚ', 'ㅞ'], ['ㅗ', 'ㅐ']],
  ['ㅚ', '외', 'oe', 'ø ~ we', '標準上可唸單母音 [ø]，但口語幾乎都唸 [we]。', ['ㅙ', 'ㅞ'], ['ㅗ', 'ㅣ']],
  ['ㅝ', '워', 'wo', 'wʌ', 'ㅜ + ㅓ。', undefined, ['ㅜ', 'ㅓ']],
  ['ㅞ', '웨', 'we', 'we', 'ㅜ + ㅔ，較少見（웨이터、궤도）。', ['ㅙ', 'ㅚ'], ['ㅜ', 'ㅔ']],
  ['ㅟ', '위', 'wi', 'y ~ wi', 'ㅜ + ㅣ，口語唸 [wi]。'],
  ['ㅢ', '의', 'ui', 'ɯi', '詞首 [의]；子音後 [이]；詞中可 [이]；助詞「的」可 [에]。', undefined, ['ㅡ', 'ㅣ']],
];

const COMPLEX_NOTES: Record<string, string> = {
  'ㄳ': '唸 [ㄱ]。接母音時 ㅅ 移過去變 [ㅆ]：넋이 [넉씨]。',
  'ㄵ': '唸 [ㄴ]，並讓後面的平音變緊音：앉다 [안따]。',
  'ㄶ': '唸 [ㄴ]；後接 ㄱㄷㅈ 變送氣：많다 [만타]；接母音 ㅎ 脫落：많아 [마나]。',
  'ㄺ': '唸 [ㄱ]；用言後接 ㄱ 時唸 [ㄹ]：읽고 [일꼬]。',
  'ㄻ': '唸 [ㅁ]：삶 [삼]、젊다 [점따]。',
  'ㄼ': '唸 [ㄹ]：여덟 [여덜]；밟- 例外唸 [ㅂ]：밟다 [밥따]。',
  'ㄽ': '唸 [ㄹ]，非常少見（외곬）。',
  'ㄾ': '唸 [ㄹ]：핥다 [할따]；接 이 顎化：핥이다 [할치다]。',
  'ㄿ': '唸 [ㅂ]：읊다 [읍따]。',
  'ㅀ': '唸 [ㄹ]；後接 ㄱㄷㅈ 變送氣：싫다 [실타]；接母音 ㅎ 脫落：싫어 [시러]。',
  'ㅄ': '唸 [ㅂ]：값 [갑]、없다 [업따]。',
};

export const LETTER_GROUPS: LetterGroup[] = [
  { id: 'consonants', title: '基本子音', subtitle: '14 個', letters: BASIC_CONSONANTS.map(mk) },
  { id: 'doubles', title: '雙子音（緊音）', subtitle: '5 個', letters: DOUBLE_CONSONANTS.map(mk) },
  { id: 'vowels', title: '基本母音', subtitle: '10 個', letters: BASIC_VOWELS.map(mk) },
  { id: 'compound-vowels', title: '複合母音', subtitle: '11 個', letters: COMPOUND_VOWELS.map(mk) },
  {
    id: 'complex-finals',
    title: '雙收音（겹받침）',
    subtitle: '11 個，只出現在詞尾／收音',
    letters: Object.entries(COMPLEX_FINALS).map(([glyph, parts]) => ({
      id: glyph, glyph, roman: '', note: COMPLEX_NOTES[glyph], parts,
    })),
  },
];

const ALL = LETTER_GROUPS.flatMap((g) => g.letters);
export const getLetter = (id: string) => ALL.find((l) => l.id === id);

/** Representative sound of a single 받침 (for the "as final" hint). */
const FINAL_SOUND: Record<string, string> = {
  'ㄱ': 'ㄱ', 'ㄲ': 'ㄱ', 'ㅋ': 'ㄱ', 'ㄴ': 'ㄴ', 'ㄷ': 'ㄷ', 'ㅅ': 'ㄷ', 'ㅆ': 'ㄷ', 'ㅈ': 'ㄷ',
  'ㅊ': 'ㄷ', 'ㅌ': 'ㄷ', 'ㅎ': 'ㄷ', 'ㄹ': 'ㄹ', 'ㅁ': 'ㅁ', 'ㅂ': 'ㅂ', 'ㅍ': 'ㅂ', 'ㅇ': 'ㅇ',
};

const LIMIT = 12;

function scan(pred: (s: ReturnType<typeof decompose> & object, k: number) => boolean): WordEntry[] {
  return WORDS.filter((w) => [...w.text].some((ch, k) => {
    const s = decompose(ch);
    return s ? pred(s, k) : false;
  })).slice(0, LIMIT);
}

export function examplesForLetter(id: string): LetterExampleSet[] {
  const sets: LetterExampleSet[] = [];
  const push = (label: string, words: WordEntry[], hint?: string) => {
    if (words.length) sets.push({ label, words, hint });
  };

  if (id in COMPLEX_FINALS) {
    push('雙收音', scan((s) => s.f === id), COMPLEX_NOTES[id]);
  } else if (/[ㅏ-ㅣ]/.test(id)) {
    push('詞首', scan((s, k) => k === 0 && s.v === id));
    push('詞中／詞尾', scan((s, k) => k > 0 && s.v === id));
  } else {
    push(id === 'ㅇ' ? '初聲（不發音）' : '初聲 · 詞首', scan((s, k) => k === 0 && s.i === id));
    push('初聲 · 詞中', scan((s, k) => k > 0 && s.i === id), id === 'ㄱ' || id === 'ㄷ' || id === 'ㅂ' || id === 'ㅈ' ? '母音之間會濁化。' : undefined);
    if (FINAL_SOUND[id]) {
      const sound = FINAL_SOUND[id];
      push('收音（받침）', scan((s) => s.f === id), sound === id ? `收音唸 [${sound}]。` : `收音一律唸成代表音 [${sound}]。`);
    }
    const inComplex = Object.entries(COMPLEX_FINALS).filter(([, p]) => p.includes(id)).map(([c]) => c);
    if (inComplex.length) push(`出現在雙收音 ${inComplex.join(' ')}`, scan((s) => inComplex.includes(s.f)));
  }

  for (const m of MINIMAL_SETS.filter((m) => m.letters.includes(id))) {
    sets.push({ label: `對比：${m.letters.join(' / ')}`, hint: m.title, words: m.words });
  }
  return sets;
}
