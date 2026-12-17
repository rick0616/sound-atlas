/**
 * Tokyo pitch accent (アクセント) from UniDic (public/data/ja-accent.tsv, built by
 * scripts/build_ja_accent.py; BSD license, see public/data/ja-accent.LICENSE.txt).
 *
 * The accent number is the mora after which the pitch falls; 0 means it never
 * falls inside the word. Standard Tokyo patterns, one H/L per mora plus the
 * particle that follows (が):
 *   0      平板  L H H … H  (particle H)   端が はしが LHH
 *   1      頭高  H L L … L  (particle L)   箸が はしが HLL
 *   1<n<N  中高  L H … H(at n) L … L (particle L)   先生が LHHLL
 *   n=N    尾高  L H … H    (particle L)   橋が はしが LHL
 * A word in isolation sounds the same for 平板 and 尾高; only the particle shows
 * the fall. Morae are counted as the pronunciation engine counts them (splitMorae).
 */
import type { PitchCandidate } from '../../core/types';
import { toHiragana } from './kana';
import { splitMorae } from './pronounce';

export interface AccentEntry {
  /** Reading in hiragana, long vowels spelled out (とうきょう; loanwords keep ー: こーひー). */
  reading: string;
  /** Most common spelling first (美味しい・おいしい, 奇麗・綺麗). */
  spellings: string[];
  /** Accent numbers, most common first (おいしい: 0, 3). */
  accents: number[];
  /** 名詞 / 動詞 / 形容詞 / な形容詞 / 副詞 / 感嘆詞 / 代名詞 / 連體詞 / 地名 */
  pos: string;
}

export interface AccentData {
  entries: AccentEntry[];
  byReading: Map<string, AccentEntry[]>;
  /** Readings with long vowels normalised (readingKey). */
  byKey: Map<string, AccentEntry[]>;
  bySpelling: Map<string, AccentEntry[]>;
}

const push = <K, V>(m: Map<K, V[]>, k: K, v: V) => {
  const list = m.get(k);
  if (list) list.push(v);
  else m.set(k, [v]);
};

export function parseAccentTsv(text: string): AccentData {
  const data: AccentData = { entries: [], byReading: new Map(), byKey: new Map(), bySpelling: new Map() };
  for (const line of text.split('\n')) {
    if (!line) continue;
    const [reading, written, accent, pos] = line.split('\t');
    const e: AccentEntry = { reading, spellings: written.split('|'), accents: accent.split(',').map(Number), pos };
    data.entries.push(e);
    push(data.byReading, reading, e);
    push(data.byKey, readingKey(reading), e);
    for (const s of e.spellings) push(data.bySpelling, s, e);
  }
  return data;
}

// ------------------------------------------------------------------ loading

const DATA_URL = `${import.meta.env.BASE_URL}data/ja-accent.tsv`;

let loader: () => Promise<string> = async () => {
  const r = await fetch(DATA_URL);
  if (!r.ok) throw new Error('音調資料載入失敗');
  return r.text();
};
let dataPromise: Promise<AccentData> | null = null;

/** Replace how the TSV is read (tests read it from disk). */
export function setAccentLoader(load: () => Promise<string>) {
  loader = load;
  dataPromise = null;
}

/** Fetches the accent table once (about 1.4 MB, ~0.4 MB gzipped) and keeps it. */
export function loadAccent(): Promise<AccentData> {
  dataPromise ??= loader().then(parseAccentTsv);
  dataPromise.catch(() => (dataPromise = null));
  return dataPromise;
}

// ------------------------------------------------------------------ lookup

const HAN = /[\p{Script=Han}々]/u;
const BARE_VOWEL: Record<string, string> = { あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o' };

/**
 * Reading with long vowels written as ー, so that every way of spelling a long
 * vowel matches: とうきょう・とーきょー・トーキョー → とーきょー, こうひい・コーヒー → こーひー,
 * せんせい → せんせー. A bare あいうえお becomes ー after a mora with the same
 * vowel, う after an お-row mora, い after an え-row mora (the same pairs the
 * engine reads as long vowels). Only used to find words; results show the
 * dictionary's own reading.
 */
export function readingKey(kana: string): string {
  let out = '';
  let prev = '';
  for (const m of splitMorae(toHiragana(kana))) {
    const h = toHiragana(m.text);
    const v = BARE_VOWEL[h];
    if (m.kind === 'long' || (v && prev && (v === prev || (prev === 'o' && v === 'u') || (prev === 'e' && v === 'i')))) {
      out += 'ー';
      continue; // prev stays: ああー is still a long a
    }
    out += h;
    prev = m.kind === 'mora' ? m.vowel : '';
  }
  return out;
}

const clean = (s: string) => s.trim().replace(/[\s、。，,.!?！？「」『』（）()…〜~]/gu, '');

/**
 * Accent entries for a word typed in hiragana, katakana or 漢字 (by its written
 * form: 学校 → がっこう 0). Exact readings come first; spellings of the long vowel
 * that differ from the dictionary's (とーきょー, こうひい) are matched through
 * readingKey when the exact reading finds nothing or the input uses ー.
 */
export async function lookupAccent(text: string): Promise<AccentEntry[]> {
  const q = clean(text);
  if (!q) return [];
  const data = await loadAccent();
  if (HAN.test(q)) {
    // Words whose main spelling this is first, then the rest in reading order (the table
    // only ranks words within one reading, so 端 lists たん before はし).
    const list = data.bySpelling.get(q) ?? [];
    return [...list.filter((e) => e.spellings[0] === q), ...list.filter((e) => e.spellings[0] !== q)];
  }
  const h = toHiragana(q);
  const exact = data.byReading.get(h) ?? [];
  if (exact.length && !h.includes('ー')) return exact;
  const loose = (data.byKey.get(readingKey(h)) ?? []).filter((e) => !exact.includes(e));
  return [...exact, ...loose];
}

// ------------------------------------------------------------------ patterns

/** Morae of a kana word, as the pronunciation engine counts them (ファン = 2, コーヒー = 4). */
export const moraeOf = (kana: string): string[] => splitMorae(kana).map((m) => m.text);
export const moraCount = (kana: string): number => splitMorae(kana).length;

/** One H or L per mora, plus one for the particle after the word. */
export function pitchPattern(kana: string, accent: number): string {
  const n = moraCount(kana);
  let out = '';
  for (let k = 1; k <= n; k++) {
    if (accent === 1) out += k === 1 ? 'H' : 'L';
    else out += k === 1 ? 'L' : accent === 0 || k <= accent ? 'H' : 'L';
  }
  // Particle: high only after 平板 words, where the pitch never fell.
  return out + (accent === 0 ? 'H' : 'L');
}

export type AccentTypeName = '平板' | '頭高' | '中高' | '尾高';

export function accentTypeName(accent: number, morae: number): AccentTypeName {
  if (accent === 0) return '平板';
  if (accent === 1) return '頭高';
  return accent >= morae ? '尾高' : '中高';
}

/** What a learner sees: one candidate per word, with its pattern(s). */
export function toCandidate(e: AccentEntry): PitchCandidate {
  const morae = moraeOf(e.reading);
  return {
    written: e.spellings[0],
    spellings: e.spellings,
    reading: e.reading,
    morae,
    accents: e.accents,
    patterns: e.accents.map((a) => pitchPattern(e.reading, a)),
    types: e.accents.map((a) => accentTypeName(a, morae.length)),
    pos: e.pos,
  };
}

/** LanguageModule.pitch for Japanese. */
export async function pitchJapanese(text: string): Promise<PitchCandidate[]> {
  return (await lookupAccent(text)).map(toCandidate);
}
