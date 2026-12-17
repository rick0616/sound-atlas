/**
 * Japanese verb and adjective conjugation engine (pure logic, hiragana only).
 * Designed to be reused by future lyrics / morphological analysis.
 */

export type WordClass = 'godan' | 'ichidan' | 'suru' | 'kuru' | 'i-adj' | 'na-adj';

export type FormId =
  | 'dict'
  | 'masu'
  | 'masen'
  | 'mashita'
  | 'nai'
  | 'nakatta'
  | 'ta'
  | 'te'
  | 'potential'
  | 'passive'
  | 'causative'
  | 'causative-passive'
  | 'volitional'
  | 'imperative'
  | 'prohibitive'
  | 'ba'
  | 'tara'
  | 'tai';

export interface FormInfo {
  id: FormId;
  label: string;
  /** 韓語對應，例如 -아요、-지 않다 */
  ko: string;
}

export const FORMS: FormInfo[] = [
  { id: 'dict', label: '辭書形（原形）', ko: '-다' },
  { id: 'masu', label: 'ます形（禮貌）', ko: '-아요 / -어요' },
  { id: 'masen', label: 'ません形（禮貌否定）', ko: '-지 않아요' },
  { id: 'mashita', label: 'ました形（禮貌過去）', ko: '-았어요 / -었어요' },
  { id: 'nai', label: 'ない形（否定）', ko: '-지 않다' },
  { id: 'nakatta', label: 'なかった形（過去否定）', ko: '-지 않았다' },
  { id: 'ta', label: 'た形（過去）', ko: '-았다 / -었다' },
  { id: 'te', label: 'て形（連接）', ko: '-고 / -아서' },
  { id: 'potential', label: '可能形', ko: '-(으)ㄹ 수 있다' },
  { id: 'passive', label: '被動形（受身）', ko: '-이/히/리/기다 / -아지다' },
  { id: 'causative', label: '使役形', ko: '-게 하다' },
  { id: 'causative-passive', label: '使役被動形', ko: '-게 되다（被迫）' },
  { id: 'volitional', label: '意志形（意向）', ko: '-자 / -(으)려고' },
  { id: 'imperative', label: '命令形', ko: '-아라 / -어라' },
  { id: 'prohibitive', label: '禁止形', ko: '-지 마라' },
  { id: 'ba', label: 'ば形（假定）', ko: '-(으)면' },
  { id: 'tara', label: 'たら形（條件）', ko: '-(으)면 / -고 나면' },
  { id: 'tai', label: 'たい形（願望）', ko: '-고 싶다' },
];

/**
 * Common godan verbs ending in い段/え段 + る that look like ichidan by surface form.
 * Leave ambiguous verbs like ねる (寝る/練る) and しめる (閉める/湿る) out so ichidan stays first.
 */
export const GODAN_RU: ReadonlySet<string> = new Set([
  'かえる',
  'はいる',
  'しる',
  'きる',
  'はしる',
  'いる',
  'しゃべる',
  'すべる',
  'へる',
  'ける',
  'まいる',
  'にぎる',
  'かぎる',
  'あせる',
  'ちる',
  'てる',
  'まじる',
  'うらぎる',
  'よこぎる',
  'さえぎる',
  'いじる',
  'かじる',
  'ねじる',
  'しげる',
  'ほてる',
  'かげる',
  'くぎる',
  'たちきる',
]);

const NA_ADJ_I = new Set([
  'きれい',
  'きらい',
  'ゆうめい',
  'ていねい',
  'とくい',
  'しつれい',
  'しんぱい',
  'いがい',
]);

const NA_ADJ_VERB_END = new Set([
  'たいせつ',
  'しんせつ',
  'とくべつ',
  'ふくざつ',
  'だいじょうぶ',
  'じゆう',
  'ふつう',
  'ひつよう',
]);

const GODAN_SURU = new Set(['こする', 'さする', 'ゆする']);

const I_OR_E_ROW = 'いきぎしじちぢにひびぴみりえけげせぜてでねへべぺめれ';

const GODAN_ENDINGS = new Set(['う', 'く', 'ぐ', 'す', 'つ', 'ぬ', 'ぶ', 'む']);

const HIRAGANA = /^[ぁ-ゖー]+$/;

interface GodanRow {
  a: string;
  i: string;
  e: string;
  o: string;
  te: string;
  ta: string;
}

const GODAN_TABLE: Record<string, GodanRow> = {
  う: { a: 'わ', i: 'い', e: 'え', o: 'お', te: 'って', ta: 'った' },
  く: { a: 'か', i: 'き', e: 'け', o: 'こ', te: 'いて', ta: 'いた' },
  ぐ: { a: 'が', i: 'ぎ', e: 'げ', o: 'ご', te: 'いで', ta: 'いだ' },
  す: { a: 'さ', i: 'し', e: 'せ', o: 'そ', te: 'して', ta: 'した' },
  つ: { a: 'た', i: 'ち', e: 'て', o: 'と', te: 'って', ta: 'った' },
  ぬ: { a: 'な', i: 'に', e: 'ね', o: 'の', te: 'んで', ta: 'んだ' },
  ぶ: { a: 'ば', i: 'び', e: 'べ', o: 'ぼ', te: 'んで', ta: 'んだ' },
  む: { a: 'ま', i: 'み', e: 'め', o: 'も', te: 'んで', ta: 'んだ' },
  る: { a: 'ら', i: 'り', e: 'れ', o: 'ろ', te: 'って', ta: 'った' },
};

const HONORIFIC_RA = new Set(['いらっしゃる', 'くださる', 'なさる', 'おっしゃる', 'ござる']);

function conjugateGodan(w: string, form: FormId): string | null {
  const last = w.slice(-1);
  const row = GODAN_TABLE[last];
  if (!row) return null;
  const stem = w.slice(0, -1);

  if (w === 'ある') {
    if (form === 'nai') return 'ない';
    if (form === 'nakatta') return 'なかった';
    if (form === 'potential' || form === 'passive' || form === 'causative' || form === 'causative-passive') {
      return null;
    }
  }

  if (HONORIFIC_RA.has(w)) {
    if (form === 'masu') return `${stem}います`;
    if (form === 'masen') return `${stem}いません`;
    if (form === 'mashita') return `${stem}いました`;
    if (form === 'imperative') return w === 'ござる' ? null : `${stem}い`;
    if (w === 'ござる') {
      if (
        form === 'potential' ||
        form === 'passive' ||
        form === 'causative' ||
        form === 'causative-passive' ||
        form === 'tai'
      ) {
        return null;
      }
    }
  }

  let taForm = `${stem}${row.ta}`;
  let teForm = `${stem}${row.te}`;

  if (w === 'いく' || w.endsWith('ていく') || w.endsWith('でいく')) {
    taForm = `${stem}った`;
    teForm = `${stem}って`;
  } else if (w === 'とう' || w === 'こう') {
    taForm = `${w}た`;
    teForm = `${w}て`;
  }

  switch (form) {
    case 'dict':
      return w;
    case 'masu':
      return `${stem}${row.i}ます`;
    case 'masen':
      return `${stem}${row.i}ません`;
    case 'mashita':
      return `${stem}${row.i}ました`;
    case 'nai':
      return `${stem}${row.a}ない`;
    case 'nakatta':
      return `${stem}${row.a}なかった`;
    case 'ta':
      return taForm;
    case 'te':
      return teForm;
    case 'potential':
      return `${stem}${row.e}る`;
    case 'passive':
      return `${stem}${row.a}れる`;
    case 'causative':
      return `${stem}${row.a}せる`;
    case 'causative-passive':
      return `${stem}${row.a}せられる`;
    case 'volitional':
      return `${stem}${row.o}う`;
    case 'imperative':
      return `${stem}${row.e}`;
    case 'prohibitive':
      return `${w}な`;
    case 'ba':
      return `${stem}${row.e}ば`;
    case 'tara':
      return `${taForm}ら`;
    case 'tai':
      return `${stem}${row.i}たい`;
  }
}

function conjugateIchidan(w: string, form: FormId): string | null {
  if (!w.endsWith('る')) return null;
  const stem = w.slice(0, -1);
  switch (form) {
    case 'dict':
      return w;
    case 'masu':
      return `${stem}ます`;
    case 'masen':
      return `${stem}ません`;
    case 'mashita':
      return `${stem}ました`;
    case 'nai':
      return `${stem}ない`;
    case 'nakatta':
      return `${stem}なかった`;
    case 'ta':
      return `${stem}た`;
    case 'te':
      return `${stem}て`;
    case 'potential':
      return `${stem}られる`;
    case 'passive':
      return `${stem}られる`;
    case 'causative':
      return `${stem}させる`;
    case 'causative-passive':
      return `${stem}させられる`;
    case 'volitional':
      return `${stem}よう`;
    case 'imperative':
      return w === 'くれる' ? 'くれ' : `${stem}ろ`;
    case 'prohibitive':
      return `${w}な`;
    case 'ba':
      return `${stem}れば`;
    case 'tara':
      return `${stem}たら`;
    case 'tai':
      return `${stem}たい`;
  }
}

function conjugateSuru(w: string, form: FormId): string | null {
  if (!w.endsWith('する')) return null;
  const p = w.slice(0, -2);
  switch (form) {
    case 'dict':
      return `${p}する`;
    case 'masu':
      return `${p}します`;
    case 'masen':
      return `${p}しません`;
    case 'mashita':
      return `${p}しました`;
    case 'nai':
      return `${p}しない`;
    case 'nakatta':
      return `${p}しなかった`;
    case 'ta':
      return `${p}した`;
    case 'te':
      return `${p}して`;
    case 'potential':
      return `${p}できる`;
    case 'passive':
      return `${p}される`;
    case 'causative':
      return `${p}させる`;
    case 'causative-passive':
      return `${p}させられる`;
    case 'volitional':
      return `${p}しよう`;
    case 'imperative':
      return `${p}しろ`;
    case 'prohibitive':
      return `${p}するな`;
    case 'ba':
      return `${p}すれば`;
    case 'tara':
      return `${p}したら`;
    case 'tai':
      return `${p}したい`;
  }
}

function conjugateKuru(w: string, form: FormId): string | null {
  if (!w.endsWith('くる')) return null;
  const p = w.slice(0, -2);
  switch (form) {
    case 'dict':
      return `${p}くる`;
    case 'masu':
      return `${p}きます`;
    case 'masen':
      return `${p}きません`;
    case 'mashita':
      return `${p}きました`;
    case 'nai':
      return `${p}こない`;
    case 'nakatta':
      return `${p}こなかった`;
    case 'ta':
      return `${p}きた`;
    case 'te':
      return `${p}きて`;
    case 'potential':
      return `${p}こられる`;
    case 'passive':
      return `${p}こられる`;
    case 'causative':
      return `${p}こさせる`;
    case 'causative-passive':
      return `${p}こさせられる`;
    case 'volitional':
      return `${p}こよう`;
    case 'imperative':
      return `${p}こい`;
    case 'prohibitive':
      return `${p}くるな`;
    case 'ba':
      return `${p}くれば`;
    case 'tara':
      return `${p}きたら`;
    case 'tai':
      return `${p}きたい`;
  }
}

function conjugateIAdj(w: string, form: FormId): string | null {
  if (!w.endsWith('い')) return null;
  const stem = w === 'いい' ? 'よ' : w === 'かっこいい' ? 'かっこよ' : w.slice(0, -1);
  switch (form) {
    case 'dict':
      return w;
    case 'masu':
      return `${w}です`;
    case 'masen':
      return `${stem}くないです`;
    case 'mashita':
      return `${stem}かったです`;
    case 'nai':
      return `${stem}くない`;
    case 'nakatta':
      return `${stem}くなかった`;
    case 'ta':
      return `${stem}かった`;
    case 'te':
      return `${stem}くて`;
    case 'ba':
      return `${stem}ければ`;
    case 'tara':
      return `${stem}かったら`;
    default:
      return null;
  }
}

function conjugateNaAdj(w: string, form: FormId): string | null {
  switch (form) {
    case 'dict':
      return `${w}だ`;
    case 'masu':
      return `${w}です`;
    case 'masen':
      return `${w}じゃないです`;
    case 'mashita':
      return `${w}でした`;
    case 'nai':
      return `${w}じゃない`;
    case 'nakatta':
      return `${w}じゃなかった`;
    case 'ta':
      return `${w}だった`;
    case 'te':
      return `${w}で`;
    case 'ba':
      return `${w}なら`;
    case 'tara':
      return `${w}だったら`;
    default:
      return null;
  }
}

/** 輸入、輸出都是平假名。不適用的形（形容詞的使役等）回傳 null。 */
export function conjugate(dict: string, cls: WordClass, form: FormId): string | null {
  const w = dict.trim();
  if (!w || w.length < 2 || !HIRAGANA.test(w)) return null;

  switch (cls) {
    case 'godan':
      return conjugateGodan(w, form);
    case 'ichidan':
      return conjugateIchidan(w, form);
    case 'suru':
      return conjugateSuru(w, form);
    case 'kuru':
      return conjugateKuru(w, form);
    case 'i-adj':
      return conjugateIAdj(w, form);
    case 'na-adj':
      return conjugateNaAdj(w, form);
  }
}

/** 從字形猜類別，可能有多個（かえる：帰る godan／変える ichidan），最可能的在前。 */
/**
 * In GODAN_RU but the ichidan verb is the one learners mean far more often:
 * いる (居る, to be) over 要る, きる (着る, to wear) over 切る.
 */
const ICHIDAN_FIRST: ReadonlySet<string> = new Set(['いる', 'きる']);

export function guessClass(dict: string): WordClass[] {
  const w = dict.trim();
  if (!w || w.length < 2 || !HIRAGANA.test(w)) return [];

  if (w === 'する') return ['suru'];
  if (w === 'くる' || w.endsWith('てくる') || w.endsWith('でくる')) return ['kuru'];
  if (w.endsWith('する')) return GODAN_SURU.has(w) ? ['godan', 'suru'] : ['suru', 'godan'];
  if (NA_ADJ_I.has(w)) return ['na-adj', 'i-adj'];
  if (NA_ADJ_VERB_END.has(w)) return ['na-adj', 'godan'];

  if (w.endsWith('る')) {
    if (ICHIDAN_FIRST.has(w)) return ['ichidan', 'godan'];
    if (GODAN_RU.has(w)) return ['godan', 'ichidan'];
    if (I_OR_E_ROW.includes(w.slice(-2, -1))) return ['ichidan', 'godan'];
    return ['godan'];
  }

  if (w.endsWith('い')) return ['i-adj'];
  if (GODAN_ENDINGS.has(w.slice(-1))) return ['godan'];
  return ['na-adj'];
}
