/**
 * "What is this word" for Japanese text: kuromoji splits the text, tokenizer.ts
 * groups the pieces into words, and each piece after the word's head gets a
 * label and, where the site has one, a grammar page (飲んでいます = 飲ん + で
 * (て形) + い (〜ている) + ます (丁寧)). Meanings come from JMdict (dict.ts).
 *
 * A clickable unit is a 文節: a word with the particles after it (私は, 東京駅で),
 * like a Korean 어절 (나는).
 */
import type { GrammarHit, MorphPart, WordExplanation } from '../../core/types';
import { entryFor, firstGloss, jaDictNow } from './dict';
import { chunkText, rubyOfChunk, type JaChunk, type JaToken, type RubyPart } from './tokenizer';

type Label = { label: string; grammarId?: string };

/** Particles (助詞), by surface; `pos1` picks a meaning where one spelling has two. */
function particleLabel(t: JaToken): Label {
  const s = t.surface;
  if (t.pos1 === '接続助詞') {
    const conj: Record<string, Label> = {
      から: { label: '因為（から）', grammarId: 'reason-kara-node' },
      ので: { label: '因為（ので）', grammarId: 'reason-kara-node' },
      のに: { label: '明明…卻（のに）', grammarId: 'contrast-noni' },
      と: { label: '一…就（條件と）', grammarId: 'conditional-to' },
      ば: { label: '如果（ば）', grammarId: 'conditional-ba' },
      が: { label: '但是（が）' },
      けど: { label: '但是（けど）' },
      けれど: { label: '但是（けれど）' },
      けれども: { label: '但是（けれども）' },
      て: { label: 'て形（連接）' },
      で: { label: 'て形（連接）' },
      ても: { label: '即使（ても）', grammarId: 'te-mo-ii' },
      でも: { label: '即使（でも）', grammarId: 'te-mo-ii' },
      ちゃ: { label: '〜ては 的口語', grammarId: 'te-wa-ikenai' },
      じゃ: { label: '〜では 的口語', grammarId: 'te-wa-ikenai' },
      たり: { label: '列舉動作（たり）' },
      だり: { label: '列舉動作（たり）' },
      し: { label: '而且（し）' },
      ながら: { label: '一邊…一邊（ながら）' },
    };
    if (conj[s]) return conj[s];
  }
  const map: Record<string, Label> = {
    は: { label: '主題（は，讀 wa）', grammarId: 'wa-ga' },
    が: { label: '主語（が）', grammarId: 'wa-ga' },
    を: { label: '受詞（を，讀 o）', grammarId: 'particle-wo' },
    に: { label: '對象・時間・目的地（に）', grammarId: 'particle-ni-e' },
    へ: { label: '方向（へ，讀 e）', grammarId: 'particle-ni-e' },
    で: { label: '地點・手段（で）', grammarId: 'particle-de' },
    と: { label: '和・引用（と）', grammarId: 'particle-to-ya' },
    や: { label: '列舉（や）', grammarId: 'particle-to-ya' },
    も: { label: '也（も）', grammarId: 'particle-mo' },
    から: { label: '從（から）', grammarId: 'particle-kara-made' },
    まで: { label: '到（まで）', grammarId: 'particle-kara-made' },
    より: { label: '比・從（より）', grammarId: 'particle-yori' },
    の: { label: t.pos1 === '終助詞' ? '語氣（の）' : '的（の）' },
    ね: { label: '語氣：徵求同意（ね）' },
    よ: { label: '語氣：告知（よ）' },
    よね: { label: '語氣：確認（よね）' },
    か: { label: t.pos1 === '副助詞／並立助詞／終助詞' || t.pos1 === '終助詞' ? '疑問（か）' : '不確定（か）' },
    な: { label: '語氣：感嘆・禁止（な）' },
    わ: { label: '語氣（わ）' },
    さ: { label: '語氣（さ）' },
    ぞ: { label: '語氣：強調（ぞ）' },
    ぜ: { label: '語氣：強調（ぜ）' },
    だけ: { label: '只（だけ）' },
    しか: { label: '只（しか…ない）' },
    ばかり: { label: '光是・剛（ばかり）' },
    など: { label: '等等（など）' },
    って: { label: '引用・話題（って）' },
    でも: { label: '…之類・即使（でも）' },
    かも: { label: '也許（かも）', grammarId: 'kamo-shirenai' },
    ほど: { label: '程度（ほど）' },
    くらい: { label: '大約・程度（くらい）' },
    ぐらい: { label: '大約・程度（ぐらい）' },
    こそ: { label: '正是（こそ）' },
    さえ: { label: '連（さえ）' },
    なんて: { label: '之類的（なんて）' },
  };
  return map[s] ?? { label: '助詞' };
}

/** Pieces after a word's head: auxiliaries, helper verbs, て／ば, suffixes. */
function endingLabel(t: JaToken, prev?: JaToken): Label {
  const b = t.basic;
  if (t.pos === '助動詞') {
    if (t.surface === 'なきゃ' || t.surface === 'なくちゃ') return { label: '必須（なきゃ＝なければ）', grammarId: 'nakereba-naranai' };
    if (b === 'た' && t.cForm === '仮定形') return { label: '如果…的話（たら）', grammarId: 'conditional-tara' };
    if (b === 'だ' && t.cForm === '仮定形') return { label: '如果是（なら）', grammarId: 'conditional-nara' };
    if (b === 'う' && (prev?.surface === 'でしょ' || prev?.surface === 'だろ')) return { label: '推測（でしょう／だろう）', grammarId: 'deshou-darou' };
    if ((b === 'です' || b === 'だ') && t.cForm.startsWith('未然')) return { label: '推測（でしょう／だろう）', grammarId: 'deshou-darou' };
    const aux: Record<string, Label> = {
      ます: { label: '禮貌（ます）', grammarId: 'desu-masu-plain' },
      です: { label: '禮貌（です）', grammarId: 'desu-masu-plain' },
      だ: { label: '斷定（だ）', grammarId: 'desu-masu-plain' },
      た: { label: '過去・完成（た）', grammarId: 'tense-past-ta' },
      たい: { label: '想要（たい）', grammarId: 'want-tai' },
      ない: { label: '否定（ない）' },
      ぬ: { label: '否定（ん／ぬ）' },
      ん: { label: '否定（ん）' },
      う: { label: '意志・邀約（う／よう）' },
      よう: { label: '意志・邀約（う／よう）' },
      まい: { label: '否定的意志・推測（まい）' },
      らしい: { label: '好像（らしい）', grammarId: 'rashii' },
      れる: { label: '被動・可能・尊敬（れる）' },
      られる: { label: '被動・可能・尊敬（られる）' },
      せる: { label: '使役（せる）' },
      させる: { label: '使役（させる）' },
      べし: { label: '應該（べき）' },
      たがる: { label: '（他人）想要（たがる）' },
    };
    return aux[b] ?? { label: '助動詞' };
  }
  if (t.pos === '動詞') {
    const verbs: Record<string, Label> = {
      いる: { label: '正在・狀態（ている）', grammarId: 'te-iru' },
      てる: { label: '〜ている 的口語（てる）', grammarId: 'te-iru' },
      ある: { label: '（被）放著的狀態（てある）', grammarId: 'te-aru' },
      しまう: { label: '完了・遺憾（てしまう）', grammarId: 'te-shimau' },
      ちゃう: { label: '〜てしまう 的口語（ちゃう）', grammarId: 'te-shimau' },
      じゃう: { label: '〜でしまう 的口語（じゃう）', grammarId: 'te-shimau' },
      みる: { label: '試試看（てみる）', grammarId: 'te-miru' },
      おく: { label: '事先做好（ておく）', grammarId: 'te-oku' },
      とく: { label: '〜ておく 的口語（とく）', grammarId: 'te-oku' },
      あげる: { label: '為別人做（てあげる）', grammarId: 'te-ageru-kureru-morau' },
      くれる: { label: '別人為我做（てくれる）', grammarId: 'te-ageru-kureru-morau' },
      もらう: { label: '請別人做（てもらう）', grammarId: 'te-ageru-kureru-morau' },
      いく: { label: '…下去（ていく）' },
      くる: { label: '…起來・過來（てくる）' },
      れる: { label: '被動・可能・尊敬（れる）' },
      られる: { label: '被動・可能・尊敬（られる）' },
      せる: { label: '使役（せる）' },
      させる: { label: '使役（させる）' },
      すぎる: { label: '太…（すぎる）' },
      がる: { label: '（他人）覺得（がる）' },
      なる: { label: prev?.surface === 'ば' || prev?.surface === 'ね' ? '必須（なければならない）' : '變成（なる）', grammarId: prev?.surface === 'ば' ? 'nakereba-naranai' : undefined },
      いける: { label: '不可以（てはいけない）', grammarId: 'te-wa-ikenai' },
      する: { label: '做（する）' },
    };
    return verbs[b] ?? { label: '補助動詞' };
  }
  if (t.pos === '形容詞') {
    const adj: Record<string, Label> = {
      ない: { label: '否定（ない）' },
      いい: { label: '可以（てもいい）', grammarId: 'te-mo-ii' },
      よい: { label: '可以（てもよい）', grammarId: 'te-mo-ii' },
      やすい: { label: '容易…（やすい）' },
      にくい: { label: '難以…（にくい）' },
      づらい: { label: '難以…（づらい）' },
      たい: { label: '想要（たい）', grammarId: 'want-tai' },
    };
    return adj[b] ?? { label: '補助形容詞' };
  }
  if (t.pos === '助詞') {
    if (t.pos1 === '副詞化') return { label: '變成副詞（に）' };
    if (t.cForm === '*' && (t.surface === 'なきゃ' || t.surface === 'なくちゃ')) return { label: '必須（なきゃ）', grammarId: 'nakereba-naranai' };
    return particleLabel(t);
  }
  if (t.pos === '名詞' && t.surface === 'そう') {
    return t.pos1 === '特殊' ? { label: '聽說（そうだ）', grammarId: 'souda-hearsay' } : { label: '看起來（そうだ）', grammarId: 'souda-appearance' };
  }
  if (t.pos === '名詞' && t.pos1 === '接尾') return { label: '接尾詞' };
  return { label: t.pos };
}

/** Index of the first token after the word's head (prefix + noun run, or prefix + verb). */
function headEnd(c: JaChunk): number {
  const ts = c.tokens;
  let k = ts[0].pos === '接頭詞' && ts.length > 1 ? 1 : 0;
  if (ts[k].pos === '名詞') {
    while (k < ts.length && ts[k].pos === '名詞' && !(ts[k].surface === 'そう' && k > 0)) k++;
    if (ts[k]?.basic === 'する' && ts[k - 1].pos1 === 'サ変接続') k++;
    return Math.max(k, 1);
  }
  return k + 1;
}

/** A 文節: one word (or none, for a lone particle) and the particles after it. */
interface Phrase {
  word?: JaChunk;
  particles: JaChunk[];
}

function phrases(chunks: JaChunk[]): Phrase[] {
  const out: Phrase[] = [];
  for (const c of chunks) {
    if (c.kind === 'word') out.push({ word: c, particles: [] });
    else if (c.kind === 'particle') {
      const last = out[out.length - 1];
      if (last) last.particles.push(c);
      else out.push({ particles: [c] });
    }
  }
  return out;
}

/** Meanings of 形式名詞, which JMdict glosses by their full-noun sense (ほう "direction"). */
const FORMAL_GLOSS: Record<string, string> = {
  ん: '說明・強調語氣（んだ）',
  の: '…的事・…的（名詞化）',
  こと: '…這件事',
  もの: '…的東西・本來就…',
  ほう: '…那一方（比較）',
  よう: '好像・為了（よう）',
  みたい: '好像（みたい）',
  ため: '為了・因為',
  とき: '…的時候',
  ところ: '正要・剛剛（ところ）',
  わけ: '原因・道理',
  はず: '應該（はず）',
  つもり: '打算（つもり）',
  まま: '保持原樣（まま）',
  うち: '趁…・…之中',
  ほど: '…的程度',
  かぎり: '只要…・盡…',
  たび: '每次…',
};

const surfaceOf = (p: Phrase) => (p.word?.surface ?? '') + p.particles.map((c) => c.surface).join('');

function explainPhrase(p: Phrase): WordExplanation {
  const parts: MorphPart[] = [];
  const w = p.word;
  const afterTe = w && ['て', 'で'].includes(w.tokens[w.tokens.length - 1].surface);
  const particleParts = p.particles.flatMap((c, i) =>
    c.tokens.map((t, k) => {
      let l = particleLabel(t);
      if (afterTe && i === 0 && k === 0 && t.surface === 'も') l = { label: '即使（ても）', grammarId: 'te-mo-ii' };
      if (afterTe && i === 0 && k === 0 && t.surface === 'は') l = { label: '〜ては（條件・對比）' };
      return { text: t.surface, role: 'particle' as const, ...l };
    }),
  );
  if (!w) {
    const t = p.particles[0].tokens[0];
    return { surface: surfaceOf(p), lemma: t.surface, pos: '助詞', parts: particleParts, confidence: 'dict' };
  }
  const end = headEnd(w);
  const head = w.tokens.slice(0, end);
  const dict = jaDictNow();
  const formal = w.pos === '形式名詞';
  const entry = dict && !formal ? entryFor(dict, w.lemma, w.lemmaReading, w.pos) : undefined;
  const gloss = entry ? firstGloss(entry) : formal ? FORMAL_GLOSS[w.lemma] : undefined;
  parts.push({ text: head.map((t) => t.surface).join(''), role: 'stem', label: gloss || w.pos || '詞幹' });
  for (let k = end; k < w.tokens.length; k++) {
    const t = w.tokens[k];
    const l = endingLabel(t, w.tokens[k - 1]);
    parts.push({ text: t.surface, role: t.pos === '助詞' && t.pos1 !== '接続助詞' ? 'particle' : 'ending', ...l });
  }
  parts.push(...particleParts);
  const known = head.every((t) => t.known) && (!dict || !!entry || formal || w.pos === '專有名詞');
  return {
    surface: surfaceOf(p),
    lemma: w.lemma,
    gloss,
    pos: w.pos || entry?.pos,
    parts,
    confidence: known ? 'dict' : 'guess',
  };
}

/** Readings of a word or phrase from running text; [] while the tokenizer is not loaded. */
export function explainJapanese(text: string): WordExplanation[] {
  const cs = chunkText(text.trim());
  if (!cs) return [];
  const ps = phrases(cs);
  if (!ps.length) return [];
  if (ps.length === 1) return [explainPhrase(ps[0])];
  const segs = ps.map(explainPhrase);
  return [{
    surface: ps.map(surfaceOf).join(''),
    lemma: segs.map((s) => s.lemma).join(' + '),
    gloss: segs.map((s) => s.gloss).filter(Boolean).join(' ＋ ') || undefined,
    pos: '詞組',
    parts: segs.flatMap((s) => s.parts),
    confidence: segs.every((s) => s.confidence === 'dict') ? 'dict' : 'guess',
    segments: segs,
  }];
}

export interface JaSegment {
  text: string;
  word: boolean;
  ruby: RubyPart[];
  /** The 文節 explained in its sentence. */
  explain?: WordExplanation;
}

/**
 * The 文節 of a text, as the lyrics page shows them (私は／毎朝／、／カフェで…), with
 * furigana over 漢字; null until the tokenizer is loaded.
 */
export function segmentJapanese(text: string): JaSegment[] | null {
  const cs = chunkText(text);
  if (!cs) return null;
  // Each 文節 explained where it stands, keyed by its first chunk: alone, いたい would
  // read as an adjective; in ここにいたい it is いる + たい.
  const byFirst = new Map<JaChunk, Phrase>();
  for (const p of phrases(cs)) byFirst.set(p.word ?? p.particles[0], p);
  const out: JaSegment[] = [];
  for (const c of cs) {
    const last = out[out.length - 1];
    const word = c.kind === 'word' || c.kind === 'particle';
    const ruby = word ? rubyOfChunk(c) : [{ text: c.surface }];
    const phrase = byFirst.get(c);
    if (!phrase && ((c.kind === 'particle' && last?.word) || (!word && last && !last.word))) {
      last.text += c.surface;
      for (const p of ruby) {
        const tail = last.ruby[last.ruby.length - 1];
        if (tail && !tail.rt && !p.rt) tail.text += p.text;
        else last.ruby.push(p);
      }
    } else out.push({ text: c.surface, word, ruby, ...(phrase ? { explain: explainPhrase(phrase) } : {}) });
  }
  return out;
}

/** Grammar points used in a sentence, in order, each with the 文節 that show it. */
export function grammarInJapanese(sentence: string): GrammarHit[] {
  const cs = chunkText(sentence);
  if (!cs) return [];
  const ps = phrases(cs);
  const hits: GrammarHit[] = [];
  const add = (grammarId: string, match: string) => {
    if (!hits.some((h) => h.grammarId === grammarId && h.match === match)) hits.push({ grammarId, match });
  };
  // Patterns over several 文節.
  ps.forEach((p, k) => {
    const text = surfaceOf(p);
    const next = ps[k + 1];
    const lem = (q?: Phrase) => q?.word?.lemma;
    const ends = (q: Phrase | undefined, ...xs: string[]) => !!q && xs.some((x) => surfaceOf(q).endsWith(x));
    if (ends(p, 'ても', 'でも') && ['いい', 'よい', '良い', 'かまう', '構う', '大丈夫'].includes(lem(next) ?? '')) add('te-mo-ii', `${text} ${surfaceOf(next!)}`);
    if (ends(p, 'ては', 'では', 'ちゃ', 'じゃ') && ['いける', 'だめ', '駄目', 'なる'].includes(lem(next) ?? '')) add('te-wa-ikenai', `${text} ${surfaceOf(next!)}`);
    if (ends(p, 'かも') && ['しれる', '知れる'].includes(lem(next) ?? '')) add('kamo-shirenai', `${text} ${surfaceOf(next!)}`);
    if (['はず', '筈'].includes(lem(next) ?? '')) add('hazu-da', `${text} ${surfaceOf(next!)}`);
    if (['つもり', '積もり'].includes(lem(next) ?? '')) add('volitional-tsumori', `${text} ${surfaceOf(next!)}`);
    if (ends(p, 'より') && ps.slice(k + 1).some((q) => ['ほう', '方'].includes(lem(q) ?? ''))) add('compare-yori-houga', text);
    if (p.word && ['あげる', 'くれる', 'もらう', 'やる', 'さしあげる', 'いただく', 'くださる'].includes(p.word.lemma) && p.word.tokens[0].pos1 === '自立') add('ageru-kureru-morau', text);
  });
  // Pieces of each 文節.
  for (const x of ps.map(explainPhrase)) {
    for (const part of x.parts) {
      if (!part.grammarId || part.role === 'stem') continue;
      // Already found as part of a longer pattern (食べても いい).
      if (hits.some((h) => h.grammarId === part.grammarId && h.match.split(' ').includes(x.surface))) continue;
      add(part.grammarId, x.surface);
    }
  }
  return hits;
}
