import { decompose } from './hangul';

/*
 * Shape of Sino-Korean (漢字音) syllables. A syllable outside the set cannot
 * be a Hanja reading, so the word (or that part of it) is native or a
 * loanword. Passing does NOT prove a word is Sino-Korean (고기, 나무 pass too).
 */

/**
 * Every syllable that is a 漢字音 reading in `public/data/ko-hanja-chars.txt`
 * (one reading per character), plus readings used in at least 10 words of
 * `ko-hanja-words.txt` (北 is 배 there but 북 in 북부), plus the ㄹ／ㄴ forms
 * 頭音法則 hides (冷 is listed as 냉, but is 랭 in 한랭). 串 곶 (a place-name reading) is left out on purpose: it is
 * the only reading with another final, and teaching "no ㅈ final" is worth more.
 * `sino.test.ts` rebuilds this set from the data file and checks it matches.
 */
export const SINO_SYLLABLES = new Set([
  ...'가각간갈감갑강개객갱갹거건걸검겁게격견결겸경계고곡곤골공과곽관괄광괘괴굉교구국군굴궁권궐궤귀규균귤극근글금급긍기긴길끽나',
  ...'낙난날남납낭내냉냐냑냥녀녁년녈념녑녕녜노녹논농뇌뇨뇩뇽누눌뉴뉵뉸뉼늉늑능니닉닌닐님닙닝다단달담답당대댁덕도독돈돌동두둔득',
  ...'등라락란랄람랍랑래랭랴략량려력련렬렴렵령례로록론롱뢰료룍룡루룰류륙륜률륭륵릉리릭린릴림립링마막만말망매맥맹멱면멸명몌모목',
  ...'몰몽묘무묵문물미민밀박반발방배백번벌범법벽변별병보복본봉부북분불붕비빈빙사삭산살삼삽상새색생서석선설섬섭성세소속손솔송쇄',
  ...'쇠수숙순술숭슬습승시식신실심십쌍씨아악안알암압앙애액앵야약양어억언얼엄업여역연열염엽영예오옥온올옹와완왈왕왜외요욕용우욱',
  ...'운울웅원월위유육윤율융은을음읍응의이익인일임입잉자작잔잠잡장재쟁저적전절점접정제조족존졸종좌죄주죽준줄중즉즐즙증지직진질',
  ...'짐집징차착찬찰참창채책처척천철첨첩청체초촉촌총촬최추축춘출충췌취측츰층치칙친칠침칩칭쾌타탁탄탈탐탑탕태택탱터토통퇴투특파',
  ...'판팔패팽퍅편폄평폐포폭표품풍피필핍하학한할함합항해핵행향허헌헐험혁현혈혐협형혜호혹혼홀홍화확환활황회획횡효후훈훤훼휘휴휼',
  ...'흉흑흔흘흠흡흥희힐',
]);

const SINO_FINALS = new Set(['', 'ㄱ', 'ㄴ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅇ']);
const TENSE = new Set(['ㄲ', 'ㄸ', 'ㅃ', 'ㅉ', 'ㅆ']);

/** Vowels that occur in only a handful of 漢字音 (all listed). */
const RARE_VOWELS: Record<string, string> = { ㅢ: '의 희', ㅖ: '예 례 계 폐 혜 몌（녜）', ㅙ: '왜 쇄 괘 쾌', ㅞ: '훼 췌 궤', ㅔ: '세 제 체 게' };

export function sinoIssue(syl: string, wordInitial = false): string | null {
  const s = decompose(syl);
  if (!s) return '不是韓文音節';
  if (SINO_SYLLABLES.has(syl)) {
    return wordInitial && s.i === 'ㄹ' ? '詞首 ㄹ：漢字詞會套頭音法則（료→요、로→노），詞首 ㄹ 多半是外來語' : null;
  }
  // Not a 漢字音: say why, most telling reason first.
  if (!SINO_FINALS.has(s.f)) return `收音 ${s.f}：漢字音只有 ㄱ ㄴ ㄹ ㅁ ㅂ ㅇ 六種收音`;
  if (TENSE.has(s.i)) return `緊音 ${s.i} 開頭：漢字音只有 雙 쌍、氏 씨、喫 끽 例外`;
  if (s.i === 'ㅋ') return 'ㅋ 開頭：漢字音只有 快 쾌';
  if (s.v === 'ㅡ' && s.f === '') return '沒有收音的 ㅡ（그 드 스 으…）不是漢字音';
  if (s.v === 'ㅒ') return 'ㅒ 不出現在漢字音';
  if (RARE_VOWELS[s.v]) return `${s.v} 在漢字音裡只有 ${RARE_VOWELS[s.v]}`;
  return `${syl} 不在漢字音的 ${SINO_SYLLABLES.size} 個音節裡`;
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
