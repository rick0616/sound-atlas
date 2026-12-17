/**
 * Japanese dictionary panel: meanings and word origin (語種) from JMdict and
 * UniDic, each 漢字 from KANJIDIC2 with its Korean reading, and the Korean
 * 漢字語 written with the same characters (学校 がっこう ↔ 學校 학교), all from
 * the files in public/data. No network beyond those files.
 */
import type { CharGloss, DictEntry, RelatedGroup, WordEntry } from '../../core/types';
import { loadHanja, type HanjaData } from '../ko/dictionary';
import { entryFor, firstGloss, loadJaDict, lookupWord, type JaDict, type JaKanji, type JaWord } from './dict';
import { toHiragana } from './kana';
import { chunkText, HAS_KANJI, loadTokenizer } from './tokenizer';
import { WORDS } from './words';

const LANGS: Record<string, string> = {
  eng: '英語', ger: '德語', fre: '法語', por: '葡萄牙語', dut: '荷蘭語', ita: '義大利語', spa: '西班牙語',
  rus: '俄語', kor: '韓語', chi: '漢語', lat: '拉丁語', gre: '希臘語', ain: '愛奴語', san: '梵語',
};
const langLabel = (code: string) => LANGS[code] ?? code;

const known = new Map(WORDS.map((w) => [w.text, w.gloss]));

const KANJI_CHAR = /[\p{Script=Han}々]/u;

/** Small kana changes inside compounds: がく → がっ (学校), はな → ばな (花火 → 生け花). */
function variants(r: string): string[] {
  const out = [r];
  if (/[くきつち]$/.test(r)) out.push(r.slice(0, -1) + 'っ');
  const voiced: Record<string, string> = { か: 'が', き: 'ぎ', く: 'ぐ', け: 'げ', こ: 'ご', さ: 'ざ', し: 'じ', す: 'ず', せ: 'ぜ', そ: 'ぞ', た: 'だ', ち: 'ぢ', つ: 'づ', て: 'で', と: 'ど', は: 'ば', ひ: 'び', ふ: 'ぶ', へ: 'べ', ほ: 'ぼ' };
  const semi: Record<string, string> = { は: 'ぱ', ひ: 'ぴ', ふ: 'ぷ', へ: 'ぺ', ほ: 'ぽ' };
  for (const x of [...out]) {
    if (voiced[x[0]]) out.push(voiced[x[0]] + x.slice(1));
    if (semi[x[0]]) out.push(semi[x[0]] + x.slice(1));
  }
  return out;
}

/** Candidate readings of one kanji: on readings, kun stems (まな.ぶ → まな), and their compound forms. */
function charReadings(k: JaKanji): string[] {
  const base = [...k.on, ...k.kun.map((x) => toHiragana(x.replace(/^-|-$/g, '').split('.')[0]))].filter(Boolean);
  return [...new Set(base.flatMap(variants))];
}

/** Split a word's reading over its characters: 学校 がっこう → がっ・こう. Null when it does not fit. */
export function alignReading(writing: string, reading: string, kanji: Map<string, JaKanji>): string[] | null {
  const chars = [...writing];
  const r = toHiragana(reading);
  const go = (i: number, pos: number): string[] | null => {
    if (i === chars.length) return pos === r.length ? [] : null;
    const c = chars[i];
    const opts = KANJI_CHAR.test(c) ? (c === '々' && i > 0 ? charReadings(kanji.get(chars[i - 1]) ?? EMPTY) : charReadings(kanji.get(c) ?? EMPTY)) : [toHiragana(c)];
    for (const o of opts.sort((a, b) => b.length - a.length)) {
      if (o && r.startsWith(o, pos)) {
        const rest = go(i + 1, pos + o.length);
        if (rest) return [o, ...rest];
      }
    }
    return null;
  };
  return go(0, 0);
}
const EMPTY: JaKanji = { char: '', on: [], kun: [], meaning: '', korean: [], trad: '' };

/** 漢字 → 韓文漢字詞 index, built once from ko-hanja-words. */
const byHanja = new WeakMap<HanjaData, Map<string, string[]>>();
function koreanWordsFor(h: HanjaData, hanja: string): string[] {
  let m = byHanja.get(h);
  if (!m) {
    m = new Map();
    for (const [ko, hjs] of h.words) {
      for (const hj of hjs) {
        const list = m.get(hj);
        if (!list) m.set(hj, [ko]);
        else if (!list.includes(ko)) list.push(ko);
      }
    }
    byHanja.set(h, m);
  }
  return m.get(hanja) ?? [];
}

/** The word written the Korean way: 学校 → 學校, 気分 → 氣分. Null if a character has no Korean form. */
export function koreanForm(writing: string, kanji: Map<string, JaKanji>): string | null {
  let out = '';
  for (const c of writing) {
    if (c === '々') {
      out += out[out.length - 1] ?? '';
      continue;
    }
    const k = kanji.get(c);
    if (!k || !k.korean.length) return null;
    out += k.trad || c;
  }
  return out;
}

function originOf(w: JaWord | undefined): Pick<DictEntry, 'origin' | 'originLabel'> {
  switch (w?.origin) {
    case '漢':
      return { origin: 'sino', originLabel: '漢語（音讀，來自漢語或用漢字造的詞）' };
    case '和':
      return { origin: 'native', originLabel: '和語（日本固有詞，多為訓讀）' };
    case '混':
      return { origin: 'hybrid', originLabel: '混種語（漢語、和語、外來語混合）' };
    case '外':
      if (w.loan?.wasei) return { origin: 'loan', originLabel: `和製外來語（借${langLabel(w.loan.lang)}${w.loan.word ? ` ${w.loan.word}` : ''} 的字自己組成）` };
      return { origin: 'loan', originLabel: `外來語${w.loan ? ` ← ${langLabel(w.loan.lang)}${w.loan.word ? ` ${w.loan.word}` : ''}` : ''}` };
    default:
      return { origin: 'unknown', originLabel: w ? '語種不明（UniDic 沒有標記）' : '內建字典沒有這個詞' };
  }
}

const label = (w: JaWord) => w.writings[0] ?? w.readings[0];

function related(d: JaDict, writing: string, self: JaWord | undefined): RelatedGroup[] {
  return [...new Set(writing)].filter((c) => KANJI_CHAR.test(c) && c !== '々').map((c) => {
    const k = d.kanji.get(c);
    const words: WordEntry[] = (d.byChar.get(c) ?? [])
      .filter((w) => w !== self && w.writings[0] !== writing)
      .slice(0, 12)
      .map((w) => ({ text: w.writings[0], gloss: known.get(w.writings[0]) ?? firstGloss(w), pron: toHiragana(w.readings[0]) }));
    return { title: `含「${c}」${k?.meaning ? `（${k.meaning.split(', ')[0]}）` : ''}的詞`, words };
  }).filter((g) => g.words.length);
}

const enc = encodeURIComponent;

export async function japaneseDictionary(query: string, lemmaIn?: string): Promise<DictEntry> {
  const warnings: string[] = [];
  const word = query.trim().replace(/[。、！？!?…「」『』（）()]/g, '');
  const [tokRes, dictRes] = await Promise.allSettled([loadTokenizer(), loadJaDict()]);
  if (dictRes.status === 'rejected') throw new Error('日文字典載入失敗，請稍後再試。');
  const d = dictRes.value;
  if (tokRes.status === 'rejected') warnings.push('斷詞字典載入失敗，只能照原樣查詢。');

  // Dictionary form and reading of what was clicked: 飲んでいます → 飲む のむ.
  const words = chunkText(word)?.filter((c) => c.kind === 'word') ?? [];
  const head = words.length === 1 ? words[0] : undefined;
  const lemma = lemmaIn ?? head?.lemma ?? word;
  const hintReading = head && head.lemma === lemma ? head.lemmaReading : undefined;
  const hintPos = head && head.lemma === lemma ? head.pos : undefined;

  const entries = lookupWord(d, lemma, hintReading, hintPos);
  const entry = entries[0] ?? entryFor(d, lemma, hintReading, hintPos);
  const reading = entry
    ? toHiragana(entry.readings.find((r) => !hintReading || toHiragana(r) === toHiragana(hintReading)) ?? entry.readings[0])
    : hintReading || (HAS_KANJI.test(lemma) ? undefined : toHiragana(lemma));
  if (!entry) warnings.push('內建字典（JMdict 常用詞）沒有這個詞；可以用下方的 Jisho 或 Weblio 查。');

  const alternatives = [...new Set(entries.slice(1).map(label))].filter((x) => x !== lemma).slice(0, 6);
  const writing = HAS_KANJI.test(lemma) ? lemma : entry?.writings[0] ?? '';
  const writingsOther = (entry?.writings ?? []).filter((x) => x !== lemma);

  const { origin, originLabel } = originOf(entry);

  // The Korean word written with the same 漢字.
  const see: NonNullable<DictEntry['see']> = [];
  const hj = writing ? koreanForm(writing, d.kanji) : null;
  let koWord = '';
  if (hj && [...writing].every((c) => KANJI_CHAR.test(c))) {
    try {
      const h = await loadHanja();
      const ko = koreanWordsFor(h, hj).slice(0, 3);
      koWord = ko[0] ?? '';
      for (const k of ko) see.push({ label: `韓文漢字詞 ${hj}`, text: k, to: `/ko/lookup?q=${enc(k)}` });
    } catch {
      warnings.push('韓文漢字資料載入失敗，暫時無法對照韓文漢字詞。');
    }
  }

  const chars: CharGloss[] = [];
  if (writing) {
    const parts = reading && entry?.writings.includes(writing) ? alignReading(writing, reading, d.kanji) : null;
    // The Korean word, one syllable per 漢字, says which Korean reading is meant (校 교, not 효).
    const koSyl = koWord.length === [...writing].length ? [...koWord] : null;
    [...writing].forEach((c, i) => {
      if (!KANJI_CHAR.test(c) || c === '々') return;
      const k = d.kanji.get(c);
      const ja = parts?.[i] ?? k?.on.join('・') ?? '';
      const ko = koSyl?.[i] ?? (k?.korean.length ? k.korean.join('·') : '');
      chars.push({ char: k?.trad && k.trad !== c ? `${c}（${k.trad}）` : c, reading: [ja, ko].filter(Boolean).join('／'), meaning: k?.meaning.split(', ').slice(0, 2).join(', ') ?? '' });
    });
  }

  const sources = [
    { label: 'Jisho', url: `https://jisho.org/search/${enc(lemma)}` },
    { label: 'Weblio 日中', url: `https://cjjc.weblio.jp/content/${enc(lemma)}` },
    { label: 'Wiktionary', url: `https://en.wiktionary.org/wiki/${enc(lemma)}#Japanese` },
    ...(chars.length ? [{ label: 'Jisho 漢字', url: `https://jisho.org/search/${enc(writing)}%20%23kanji` }] : []),
  ];

  return {
    query: word,
    lemma,
    reading,
    alternatives,
    origin,
    originLabel,
    writings: writingsOther,
    writingsLabel: '其他寫法',
    chars,
    showChars: chars.length > 0,
    loan: entry?.loan ? { lang: langLabel(entry.loan.lang), word: entry.loan.word } : undefined,
    senses: (entry?.senses ?? []).map((text, k) => ({ pos: k === 0 ? entry?.pos || undefined : undefined, text })),
    sensesLabel: '釋義（英文 JMdict）',
    gloss: known.get(lemma),
    pos: entry?.pos ? [entry.pos] : hintPos ? [hintPos] : undefined,
    related: writing ? related(d, writing, entry) : [],
    see,
    sources,
    warnings,
  };
}

/** The part of speech JMdict gives the word (名詞, 動詞, な形容詞…). */
export async function japanesePartsOfSpeech(lemma: string, reading?: string): Promise<string[]> {
  const pos = entryFor(await loadJaDict(), lemma, reading ? toHiragana(reading) : undefined)?.pos;
  return pos ? [pos] : [];
}
