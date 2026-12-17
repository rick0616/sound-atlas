/**
 * Lexical exceptions the rule engine cannot infer from spelling alone,
 * because they depend on morphology (compound boundaries, Sino-Korean
 * vocabulary). `at` = index, inside `pattern`, of the syllable LEFT of the
 * boundary the flag applies to. Add entries freely; tests cover the format.
 */
export type LexKind =
  /** ㄴ 첨가: compound + 이/야/여/요/유 (솜이불 → 솜니불). */
  | 'n-insert'
  /** ㄴ+ㄹ → ㄴㄴ instead of ㄹㄹ (생산량 → 생산냥). */
  | 'no-lateralize'
  /** Tensification not visible in spelling (인기 → 인끼, 발전 → 발쩐). */
  | 'tense'
  /** Final neutralises BEFORE moving to a vowel-initial content word (겉옷 → 거돋). */
  | 'neutralize-first';

export interface LexEntry {
  pattern: string;
  at: number;
  kind: LexKind;
}

const n = (pattern: string, at = 0): LexEntry => ({ pattern, at, kind: 'n-insert' });
const nl = (pattern: string, at = 1): LexEntry => ({ pattern, at, kind: 'no-lateralize' });
const t = (pattern: string, at = 0): LexEntry => ({ pattern, at, kind: 'tense' });
const nf = (pattern: string, at = 0): LexEntry => ({ pattern, at, kind: 'neutralize-first' });

export const LEXICON: LexEntry[] = [
  // ㄴ 첨가
  n('솜이불'), n('맨입'), n('꽃잎'), n('내복약', 1), n('한여름'), n('신여성'), n('색연필'),
  n('직행열차', 1), n('늑막염', 1), n('콩엿'), n('담요'), n('눈요기'), n('영업용', 1),
  n('식용유', 1), n('밤윷'), n('물약'), n('서울역', 1), n('휘발유', 1), n('솔잎'), n('알약'),
  n('들일'), n('불여우'), n('볼일'), n('한입'), n('나뭇잎', 1), n('깻잎'), n('막일'),
  n('앞일'), n('부엌일', 1), n('옛이야기'), n('강남역', 1), n('시청역', 1), n('홑이불'),
  n('집안일', 1),
  // ㄴ+ㄹ → [ㄴㄴ] in Sino-Korean compounds
  nl('의견란'), nl('생산량'), nl('결단력'), nl('공권력'), nl('동원령'), nl('상견례'),
  nl('횡단로'), nl('이원론'), nl('입원료'), nl('음운론'), nl('보존료'), nl('판단력'),
  nl('정신력'), nl('생산력'),
  // Hidden tensification (한자어 ㄹ+ㄷㅅㅈ, compounds without 사이시옷, 관용)
  t('인기'), t('문법'), t('사건'), t('조건'), t('성격'), t('가능성', 1), t('발전'), t('갈등'),
  t('발달'), t('절대'), t('출석'), t('일시'), t('열심'), t('실수'), t('결정'), t('발생'),
  t('물질'), t('갈증'), t('실제'), t('문자'), t('한자'), t('손등'), t('눈동자'), t('산새'),
  t('길가'), t('술잔'), t('발바닥'), t('강가'), t('등불'), t('아침밥', 1), t('비빔밥', 1),
  t('김밥'), t('물고기'), t('그믐달', 1), t('초승달', 1), t('안과'), t('문고리'),
  t('발동'), t('절도'), t('말살'), t('불소'), t('몰상식'), t('글자'), t('물가'), t('여권'),
  t('인권'), t('용돈'), t('촛불'), t('솔직'), t('일단'), t('높임법', 1), t('압존법', 1),
  t('맘속'), t('마음속', 1), t('꿈속'), t('눈빛'), t('밤길'), t('별빛'),
  // Neutralise before liaison across a content-word boundary
  nf('겉옷'), nf('헛웃음'), nf('첫인상'), nf('맛없'), nf('멋없'), nf('값어치'), nf('넋없'),
  nf('몇월'), nf('밭아래'),
];
