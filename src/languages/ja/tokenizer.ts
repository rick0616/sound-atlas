/**
 * Japanese word splitting with kuromoji.js (IPADIC, Apache-2.0). The dictionary
 * (12 gzipped files, about 18 MB) is fetched only when a page needs it: lyrics,
 * a lookup with 漢字, the dictionary panel. vite.config.ts copies the files from
 * node_modules/kuromoji/dict to `kuromoji/` in the build.
 *
 * kuromoji's tokens are short units (食べ／られ／なかっ／た). `chunks` groups
 * them into the words a learner clicks: a content word with its auxiliaries and
 * て／ば (食べられなかった, 見ていた, 勉強した, 静かに), particles on their own.
 */
import type DynamicDictionaries from 'kuromoji/src/dict/DynamicDictionaries';
import type Tokenizer from 'kuromoji/src/Tokenizer';
import type { IpadicToken } from 'kuromoji/src/Tokenizer';
import { toHiragana } from './kana';

export const DICT_FILES = [
  'base', 'check', 'tid', 'tid_pos', 'tid_map', 'cc',
  'unk', 'unk_pos', 'unk_map', 'unk_char', 'unk_compat', 'unk_invoke',
] as const;
export type DictFile = (typeof DICT_FILES)[number];

/**
 * Served as `kuromoji/<name>.gz.bin`: a name no host takes for "already compressed",
 * so the bytes arrive as stored. If a host decompressed them anyway, they are used as is.
 */
const fileUrl = (name: DictFile) => `${import.meta.env.BASE_URL}kuromoji/${name}.gz.bin`;

async function gunzip(buf: ArrayBuffer): Promise<ArrayBuffer> {
  const b = new Uint8Array(buf, 0, 2);
  if (b[0] !== 0x1f || b[1] !== 0x8b) return buf;
  return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

let fileLoader = async (name: DictFile): Promise<ArrayBuffer> => {
  const r = await fetch(fileUrl(name));
  if (!r.ok) throw new Error('斷詞字典載入失敗');
  return gunzip(await r.arrayBuffer());
};

let promise: Promise<Tokenizer> | null = null;
let tokenizer: Tokenizer | null = null;

/** Replace how the dictionary files are read (tests read them from node_modules). */
export function setTokenizerFiles(load: (name: DictFile) => Promise<ArrayBuffer>) {
  fileLoader = load;
  promise = null;
  tokenizer = null;
}

export function loadTokenizer(): Promise<Tokenizer> {
  promise ??= (async () => {
    const [{ default: Dict }, { default: Tok }, buffers] = await Promise.all([
      import('kuromoji/src/dict/DynamicDictionaries'),
      import('kuromoji/src/Tokenizer'),
      Promise.all(DICT_FILES.map((f) => fileLoader(f))),
    ]);
    const b = Object.fromEntries(DICT_FILES.map((f, k) => [f, buffers[k]])) as Record<DictFile, ArrayBuffer>;
    const dic: DynamicDictionaries = new Dict();
    dic.loadTrie(new Int32Array(b.base), new Int32Array(b.check));
    dic.loadTokenInfoDictionaries(new Uint8Array(b.tid), new Uint8Array(b.tid_pos), new Uint8Array(b.tid_map));
    dic.loadConnectionCosts(new Int16Array(b.cc));
    dic.loadUnknownDictionaries(
      new Uint8Array(b.unk), new Uint8Array(b.unk_pos), new Uint8Array(b.unk_map), new Uint8Array(b.unk_char),
      new Uint32Array(b.unk_compat), new Uint8Array(b.unk_invoke),
    );
    tokenizer = new Tok(dic);
    return tokenizer;
  })();
  promise.catch(() => (promise = null));
  return promise;
}

export const tokenizerReady = () => tokenizer !== null;

// ------------------------------------------------------------------ tokens

export interface JaToken {
  surface: string;
  /** Dictionary form (食べる for 食べ); the surface when there is none. */
  basic: string;
  /** Reading of the surface in hiragana; '' for unknown words. */
  reading: string;
  pos: string;
  pos1: string;
  cType: string;
  cForm: string;
  known: boolean;
}

export const HAS_KANJI = /[\p{Script=Han}々〆ヶ]/u;

function toToken(t: IpadicToken): JaToken {
  return {
    surface: t.surface_form,
    basic: t.basic_form && t.basic_form !== '*' ? t.basic_form : t.surface_form,
    reading: t.reading && t.reading !== '*' ? toHiragana(t.reading) : '',
    pos: t.pos,
    pos1: t.pos_detail_1,
    cType: t.conjugated_type,
    cForm: t.conjugated_form,
    known: t.word_type === 'KNOWN',
  };
}

const tok = (surface: string, basic: string, reading: string, pos: string, pos1: string, cType = '*', cForm = '*'): JaToken =>
  ({ surface, basic, reading, pos, pos1, cType, cForm, known: true });

/**
 * IPADIC misreads the spoken 〜てたんだ／〜ていたんだ: 待ってたんだ → 待っ て たん(名詞) だ,
 * 呼んでいたんだ → 呼ん で いたん(痛む) だ. Split them back into た + ん (and い).
 */
function repair(tokens: JaToken[]): JaToken[] {
  const out: JaToken[] = [];
  for (const t of tokens) {
    const prev = out[out.length - 1];
    const afterTe = prev && (prev.surface === 'て' || prev.surface === 'で');
    if (afterTe && t.surface === 'たん') {
      out.push(tok('た', 'た', 'た', '助動詞', '*', '特殊・タ', '基本形'), tok('ん', 'ん', 'ん', '名詞', '非自立'));
    } else if (afterTe && t.surface === 'いたん' && t.basic === 'いたむ') {
      out.push(
        tok('い', 'いる', 'い', '動詞', '非自立', '一段', '連用形'),
        tok('た', 'た', 'た', '助動詞', '*', '特殊・タ', '基本形'),
        tok('ん', 'ん', 'ん', '名詞', '非自立'),
      );
    } else {
      out.push(t);
    }
  }
  return out;
}

/** Sound changes IPADIC does not make in numbers: 三百 さんびゃく, 六百 ろっぴゃく, 八千 はっせん. */
const NUMBER_SANDHI: Record<string, [string, string]> = {
  三百: ['さん', 'びゃく'], 六百: ['ろっ', 'ぴゃく'], 八百: ['はっ', 'ぴゃく'], 何百: ['なん', 'びゃく'],
  三千: ['さん', 'ぜん'], 八千: ['はっ', 'せん'], 何千: ['なん', 'ぜん'],
};

function numbers(tokens: JaToken[]): JaToken[] {
  return tokens.map((t, k) => {
    const prev = tokens[k - 1];
    const fix = prev && NUMBER_SANDHI[prev.surface + t.surface];
    if (!fix) return t;
    prev.reading = fix[0];
    return { ...t, reading: fix[1] };
  });
}

/** Tokens of `text`, or null while the dictionary is not loaded. */
export function tokenize(text: string): JaToken[] | null {
  if (!tokenizer) return null;
  return numbers(repair(tokenizer.tokenize(text).map(toToken)));
}

// ------------------------------------------------------------------ chunks

export type ChunkKind = 'word' | 'particle' | 'symbol' | 'space';

export interface JaChunk {
  surface: string;
  /** Reading in hiragana; kana in the surface is kept as written (コーヒー stays katakana). */
  reading: string;
  kind: ChunkKind;
  /** Dictionary form of the whole word: 食べる, 勉強する, 静か. */
  lemma: string;
  /** Reading of `lemma` in hiragana, when it can be worked out. */
  lemmaReading: string;
  /** Part of speech of the head word, in Chinese. */
  pos: string;
  tokens: JaToken[];
}

const TE = new Set(['て', 'で', 'ば', 'ちゃ', 'じゃ', 'たり', 'だり']);

const isPredicate = (c: JaChunk) => {
  const last = c.tokens[c.tokens.length - 1];
  return last.pos === '動詞' || last.pos === '形容詞' || last.pos === '助動詞';
};

function attaches(c: JaChunk, t: JaToken): boolean {
  const last = c.tokens[c.tokens.length - 1];
  if (c.kind === 'particle') {
    // には、では、でも、よね: particles written together.
    return t.pos === '助詞' && ['係助詞', '副助詞', '終助詞'].includes(t.pos1) && c.tokens.length < 3;
  }
  if (c.kind !== 'word') return false;
  if (c.tokens.length === 1 && last.pos === '接頭詞') return ['名詞', '動詞', '形容詞'].includes(t.pos);
  switch (t.pos) {
    case '助動詞':
      return true;
    case '動詞':
      return t.pos1 === '非自立' || t.pos1 === '接尾' || (t.basic === 'する' && last.pos1 === 'サ変接続');
    case '形容詞':
      return (t.pos1 === '非自立' || t.pos1 === '接尾') && isPredicate(c);
    case '名詞':
      // 降りそうだ／降るそうだ: そう (様態・伝聞) stays with the verb.
      if (t.surface === 'そう' && (t.pos1 === '接尾' || t.pos1 === '特殊')) return isPredicate(c);
      return (t.pos1 === '接尾' && last.pos === '名詞') || (t.pos1 === '数' && last.pos1 === '数');
    case '助詞':
      return (t.pos1 === '接続助詞' && TE.has(t.surface) && isPredicate(c)) || (t.pos1 === '副詞化' && last.pos1 === '形容動詞語幹');
    default:
      return false;
  }
}

const POS_ZH: Record<string, string> = {
  名詞: '名詞', 動詞: '動詞', 形容詞: 'い形容詞', 副詞: '副詞', 連体詞: '連體詞', 接続詞: '接續詞',
  感動詞: '感嘆詞', 助詞: '助詞', 助動詞: '助動詞', 接頭詞: '接頭詞', フィラー: '填充詞',
};
const NOUN_ZH: Record<string, string> = {
  代名詞: '代名詞', 形容動詞語幹: 'な形容詞', 固有名詞: '專有名詞', 数: '數詞', 非自立: '形式名詞', 副詞可能: '名詞',
};

/** Reading of a word's dictionary form from the reading of the form seen: 呼ん (よん) → 呼ぶ (よぶ). */
export function lemmaReadingOf(surface: string, reading: string, basic: string): string {
  if (!reading) return HAS_KANJI.test(basic) ? '' : toHiragana(basic);
  if (surface === basic) return reading;
  // 来る is the one verb whose 漢字 changes reading (来ない こ, 来ます き).
  if (basic === '来る' || basic === '來る') return 'くる';
  let k = 0;
  while (k < surface.length && k < basic.length && surface[k] === basic[k]) k++;
  const tailSeen = toHiragana(surface.slice(k));
  const tailBase = basic.slice(k);
  if (HAS_KANJI.test(tailSeen) || HAS_KANJI.test(tailBase) || !reading.endsWith(tailSeen)) return '';
  return reading.slice(0, reading.length - tailSeen.length) + toHiragana(tailBase);
}

function finish(c: JaChunk): JaChunk {
  const ts = c.tokens;
  c.surface = ts.map((t) => t.surface).join('');
  c.reading = ts.map((t) => (HAS_KANJI.test(t.surface) && t.reading ? t.reading : t.surface)).join('');
  if (c.kind !== 'word' && c.kind !== 'particle') {
    c.lemma = c.surface;
    return c;
  }
  const prefix = ts[0].pos === '接頭詞' && ts.length > 1 ? ts[0] : null;
  const head = prefix ? ts[1] : ts[0];
  const readingOfToken = (t: JaToken) => (HAS_KANJI.test(t.surface) ? t.reading : toHiragana(t.surface));
  if (head.pos === '名詞') {
    // Nouns do not inflect: the lemma is the run of nouns (東京駅, 三百円, お茶), plus する
    // for サ変 verbs (勉強した → 勉強する).
    let n = prefix ? 1 : 0;
    while (n < ts.length && ts[n].pos === '名詞') n++;
    const nouns = ts.slice(0, Math.max(n, 1));
    const suru = ts[n]?.basic === 'する' && ts[n - 1].pos1 === 'サ変接続';
    c.lemma = nouns.map((t) => t.surface).join('') + (suru ? 'する' : '');
    c.lemmaReading = nouns.every((t) => readingOfToken(t)) ? nouns.map(readingOfToken).join('') + (suru ? 'する' : '') : '';
    c.pos = suru ? '動詞' : NOUN_ZH[head.pos1] ?? '名詞';
  } else {
    const headReading = lemmaReadingOf(head.surface, head.reading, head.basic);
    c.lemma = (prefix?.surface ?? '') + head.basic;
    c.lemmaReading = headReading && (!prefix || readingOfToken(prefix)) ? (prefix ? readingOfToken(prefix) : '') + headReading : '';
    c.pos = POS_ZH[head.pos] ?? head.pos;
  }
  if (!HAS_KANJI.test(c.lemma)) c.lemmaReading = c.lemma;
  return c;
}

/** Group tokens into clickable words, particles, symbols and spaces. */
export function chunks(tokens: JaToken[]): JaChunk[] {
  const out: JaChunk[] = [];
  for (const t of tokens) {
    const last = out[out.length - 1];
    if (/^\s+$/u.test(t.surface)) {
      out.push({ surface: t.surface, reading: t.surface, kind: 'space', lemma: '', lemmaReading: '', pos: '', tokens: [t] });
      continue;
    }
    if (t.pos === '記号' && !HAS_KANJI.test(t.surface) && !/[\p{L}\p{N}]/u.test(t.surface)) {
      out.push({ surface: t.surface, reading: t.surface, kind: 'symbol', lemma: '', lemmaReading: '', pos: '', tokens: [t] });
      continue;
    }
    if (last && attaches(last, t)) {
      last.tokens.push(t);
      continue;
    }
    out.push({ surface: '', reading: '', kind: t.pos === '助詞' ? 'particle' : 'word', lemma: '', lemmaReading: '', pos: '', tokens: [t] });
  }
  return out.map(finish);
}

/** Words of `text`, or null while the dictionary is not loaded. */
export function chunkText(text: string): JaChunk[] | null {
  const ts = tokenize(text);
  return ts ? chunks(ts) : null;
}

/**
 * A chunk's reading with a space where two morphemes meet across a vowel pair the
 * engine would otherwise merge: 呼んで＋いた is [jondeita], not a long [eː].
 */
function spokenReading(c: JaChunk): string {
  let out = '';
  c.tokens.forEach((t, k) => {
    const r = HAS_KANJI.test(t.surface) && t.reading ? t.reading : t.surface;
    const prev = c.tokens[k - 1];
    if (prev && prev.pos === '助詞' && /^[てで]$/u.test(prev.surface) && /^[いイえエ]/u.test(r)) out += ' ';
    out += r;
  });
  return out;
}

/**
 * Reading of a phrase or sentence for the pronunciation engine: 漢字 replaced by
 * their reading, words separated by spaces, particles kept on the word before
 * them (わたしは まいあさ、 カフェで) so the engine reads は／へ as particles.
 * Undefined while the dictionary is not loaded.
 */
export function readingOf(text: string): string | undefined {
  const cs = chunkText(text);
  if (!cs) return undefined;
  let out = '';
  let prev: ChunkKind | null = null;
  for (const c of cs) {
    if (c.kind === 'space') {
      if (out && !out.endsWith(' ')) out += ' ';
    } else if (c.kind === 'symbol') {
      out += c.surface;
    } else {
      if (c.kind === 'word' && prev === 'word' || c.kind === 'word' && prev === 'particle') out += ' ';
      out += spokenReading(c);
    }
    prev = c.kind === 'space' ? null : c.kind;
  }
  return out.trim();
}

// ------------------------------------------------------------------ furigana

export interface RubyPart {
  text: string;
  /** Reading over 漢字; absent for kana. */
  rt?: string;
}

/** Furigana for one token: 食べ + たべ → 食(た)べ; 取り返す + とりかえす → 取(と)り返(かえ)す. */
export function rubyOf(surface: string, reading: string): RubyPart[] {
  if (!HAS_KANJI.test(surface) || !reading) return [{ text: surface }];
  const runs = surface.match(/[\p{Script=Han}々〆ヶ]+|[^\p{Script=Han}々〆ヶ]+/gu) ?? [surface];
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`^${runs.map((r) => (HAS_KANJI.test(r) ? '(.+?)' : `(${esc(toHiragana(r))})`)).join('')}$`, 'u');
  const m = toHiragana(reading).match(re);
  if (!m) return [{ text: surface, rt: reading }];
  return runs.map((r, k) => (HAS_KANJI.test(r) ? { text: r, rt: m[k + 1] } : { text: r }));
}

/** Furigana for a whole word: the parts of its tokens, kana runs merged. */
export function rubyOfChunk(c: JaChunk): RubyPart[] {
  const out: RubyPart[] = [];
  for (const t of c.tokens) {
    for (const p of rubyOf(t.surface, t.reading)) {
      const last = out[out.length - 1];
      if (last && !last.rt && !p.rt) last.text += p.text;
      else out.push({ ...p });
    }
  }
  return out;
}
