/**
 * The Japanese word list (JMdict subset) and kanji table (KANJIDIC2), built by
 * scripts/build_ja_dict.py into public/data/ja-dict.tsv and ja-kanji.tsv and
 * fetched once when the dictionary, the word drawer or the lyrics page needs them.
 */
import { toHiragana } from './kana';

export type JaOrigin = '' | '和' | '漢' | '外' | '混';

export interface JaWord {
  /** Spellings, most common first; empty for kana-only words. */
  writings: string[];
  /** Readings as JMdict writes them (katakana for loanwords). */
  readings: string[];
  /** Part of speech in Chinese; '' when the word has none of the usual ones. */
  pos: string;
  /** English glosses, one string per sense. */
  senses: string[];
  origin: JaOrigin;
  loan?: { lang: string; word: string; wasei: boolean };
  /** Marked common in JMdict (news1, ichi1, spec1/2, gai1). */
  common: boolean;
  /** Usually written in kana alone (珈琲 → コーヒー). */
  uk: boolean;
}

export interface JaKanji {
  char: string;
  /** On readings in hiragana. */
  on: string[];
  /** Kun readings as KANJIDIC writes them (まな.ぶ: okurigana after the dot). */
  kun: string[];
  meaning: string;
  /** Korean readings (학); empty for 國字 such as 込. */
  korean: string[];
  /** The form Korean writes when it differs (学 → 學). */
  trad: string;
}

export interface JaDict {
  words: JaWord[];
  /** Spelling or reading (readings in hiragana) → words. */
  index: Map<string, JaWord[]>;
  kanji: Map<string, JaKanji>;
  /** Kanji → common words written with it, for "related words". */
  byChar: Map<string, JaWord[]>;
}

const PER_CHAR = 30;
const split = (s?: string, sep = '|') => (s ? s.split(sep) : []);

export function parseJaDict(dictText: string, kanjiText: string): JaDict {
  const words: JaWord[] = [];
  const index = new Map<string, JaWord[]>();
  const byChar = new Map<string, JaWord[]>();
  const add = (map: Map<string, JaWord[]>, key: string, w: JaWord) => {
    const list = map.get(key);
    if (!list) map.set(key, [w]);
    else if (list[list.length - 1] !== w) list.push(w);
  };
  for (const line of dictText.split('\n')) {
    if (!line) continue;
    const [wr, rd, pos, gl, origin, loan, flags] = line.split('\t');
    const w: JaWord = {
      writings: split(wr),
      readings: split(rd),
      pos: pos ?? '',
      senses: split(gl, '；'),
      origin: (origin ?? '') as JaOrigin,
      common: split(flags, ',').includes('c'),
      uk: split(flags, ',').includes('uk'),
    };
    if (loan) {
      const [lang, word, wasei] = loan.split(':');
      w.loan = { lang, word: word ?? '', wasei: wasei === 'wasei' };
    }
    words.push(w);
    for (const x of w.writings) add(index, x, w);
    for (const r of w.readings) add(index, toHiragana(r), w);
    if (w.common) {
      for (const c of new Set(w.writings[0] ?? '')) {
        if (!/\p{Script=Han}/u.test(c)) continue;
        const list = byChar.get(c) ?? byChar.set(c, []).get(c)!;
        if (list.length < PER_CHAR) list.push(w);
      }
    }
  }
  const kanji = new Map<string, JaKanji>();
  for (const line of kanjiText.split('\n')) {
    const [char, on, kun, meaning, korean, trad] = line.split('\t');
    if (char) kanji.set(char, { char, on: split(on), kun: split(kun), meaning: meaning ?? '', korean: split(korean), trad: trad ?? '' });
  }
  return { words, index, kanji, byChar };
}

const url = (f: string) => `${import.meta.env.BASE_URL}data/${f}`;

let loader = async (): Promise<[string, string]> => {
  const [d, k] = await Promise.all([fetch(url('ja-dict.tsv')), fetch(url('ja-kanji.tsv'))]);
  if (!d.ok || !k.ok) throw new Error('日文字典載入失敗');
  return [await d.text(), await k.text()];
};
let promise: Promise<JaDict> | null = null;
let loaded: JaDict | null = null;

/** Replace how the two TSV files are read (tests read them from disk). */
export function setJaDictLoader(load: () => Promise<[string, string]>) {
  loader = load;
  promise = null;
  loaded = null;
}

/** Fetches the word list (about 2.8 MB, ~1 MB gzipped) and kanji table once. */
export function loadJaDict(): Promise<JaDict> {
  promise ??= loader().then(([d, k]) => (loaded = parseJaDict(d, k)));
  promise.catch(() => (promise = null));
  return promise;
}

/** The dictionary if it has finished loading. */
export const jaDictNow = () => loaded;

const HAS_KANJI = /[\p{Script=Han}々〆ヶ]/u;

/**
 * The word meant by the most frequent kana forms in running text, where JMdict has
 * several common words with that reading and nothing else tells them apart
 * (いる: 居る "to be", not 要る "to need").
 */
const PREFERRED: Record<string, string> = {
  いる: '居る', ある: '有る', くる: '来る', みる: '見る', いう: '言う', いく: '行く', おく: '置く',
  なる: '成る', やる: '遣る', くれる: '呉れる', ない: '無い', こと: '事', もの: '物', とき: '時',
  ところ: '所', ひと: '人', いま: '今', まえ: '前', あと: '後', なか: '中', うえ: '上', した: '下',
  よる: '夜', きみ: '君', ぼく: '僕', わたし: '私', あなた: '貴方', こころ: '心', ゆめ: '夢',
  そら: '空', あい: '愛', こえ: '声', め: '目', て: '手', かお: '顔', なみだ: '涙', はな: '花',
  ほし: '星', つき: '月', ひ: '日', みち: '道', まち: '町', いえ: '家', き: '気', うた: '歌',
  あう: '会う', きく: '聞く', まつ: '待つ', かえる: '帰る', わかる: '分かる', しる: '知る',
  おもう: '思う', いきる: '生きる', きえる: '消える', みえる: '見える', できる: '出来る',
  わすれる: '忘れる', はなす: '話す', よぶ: '呼ぶ', とぶ: '飛ぶ', なく: '泣く', わらう: '笑う',
  あめ: '雨', すき: '好き', やさしい: '優しい', さびしい: '寂しい',
};

/**
 * Words for a dictionary form, best first: 学校; はし (with reading はし: 橋, 箸, 端…);
 * 飲む with reading のむ. Kana forms rank common words, then words usually written
 * in kana (こと, コーヒー), first. `pos` (い形容詞, 動詞…) prefers that part of speech:
 * いたい as an adjective is 痛い, not 遺体.
 */
export function lookupWord(d: JaDict, form: string, reading?: string, pos?: string): JaWord[] {
  const found = [...new Set([...(d.index.get(form) ?? []), ...(d.index.get(toHiragana(form)) ?? [])])];
  const r = reading ? toHiragana(reading) : '';
  const kana = !HAS_KANJI.test(form);
  const prefer = kana ? PREFERRED[toHiragana(form)] : undefined;
  const score = (w: JaWord) =>
    (r && w.readings.some((x) => toHiragana(x) === r) ? 8 : 0) +
    (!kana && w.writings[0] === form ? 4 : 0) +
    (w.common ? 2 : 0) +
    // Usually written in kana: a strong hint only for common words (居る, not 抉る for くる).
    (kana && (w.uk || !w.writings.length) ? (w.common ? 3 : 1) : 0) +
    (pos && w.pos === pos ? 4 : 0) +
    (prefer && w.writings.includes(prefer) ? 6 : 0);
  return found
    .map((w, k) => ({ w, k, s: score(w) }))
    .filter((x) => !r || !kana || x.s >= 8 || x.w.writings.includes(form))
    .sort((a, b) => b.s - a.s || a.k - b.k)
    .map((x) => x.w);
}

/** Short meaning: the first gloss of the first sense (school; to drink). */
export function firstGloss(w: JaWord): string {
  const sense = w.senses[0] ?? '';
  let depth = 0;
  for (let k = 0; k < sense.length; k++) {
    const ch = sense[k];
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    else if (ch === ',' && depth === 0) return sense.slice(0, k);
  }
  return sense;
}

/** Best entry for a word from running text; する verbs fall back to their noun (勉強する → 勉強). */
export function entryFor(d: JaDict, lemma: string, reading?: string, pos?: string): JaWord | undefined {
  const hit = lookupWord(d, lemma, reading, pos)[0];
  if (hit || !lemma.endsWith('する') || lemma.length < 3) return hit;
  return lookupWord(d, lemma.slice(0, -2), reading?.endsWith('する') ? reading.slice(0, -2) : undefined)[0];
}
