/**
 * Rule-based Japanese pronunciation (standard Tokyo speech), kana in.
 *
 * Text is split into morae; each rule is one pass over them, in a fixed order,
 * and every change is recorded as a RuleStep:
 *   1. 助詞      は／へ／を at the end of a word → わ／え／お
 *   2. 長音      おう・えい・same vowel twice・ー → one long vowel
 *   3. 撥音      ん takes the place of the next sound: [m] [n] [ɲ] [ŋ] [ɴ] [ɰ̃]
 *   4. 促音      っ doubles the next consonant, or is a glottal stop
 *   5. 無聲化    i／u between voiceless consonants (and final す) lose their voice
 *
 * Kana can show 1–2 (`output`: わたしわ、とーきょー); 3–5 only show in the
 * IPA line (`phonetic`). 漢字 cannot be read from their shape, so input with
 * 漢字 is returned unread with a hint to type the reading.
 */
import type { Analysis, RuleStep } from '../../core/types';
import { toHiragana } from './kana';

type Kind = 'mora' | 'N' | 'Q' | 'long';

interface Mora {
  /** As typed (hiragana or katakana). */
  text: string;
  kind: Kind;
  /** Onset in IPA ('' for a bare vowel). */
  on: string;
  /** a i u e o, or '' for ん／っ. For ー: the vowel it lengthens. */
  v: string;
  /** What the mora is written as in `output` (は → わ, う → ー). */
  out: string;
  /** This mora only lengthens the vowel before it. */
  lengthens?: boolean;
  devoiced?: boolean;
  /** Realisation of ん or っ. */
  real?: string;
  /** Romaji override (particles). */
  roman?: string;
}

/** A pause (punctuation, end of text) or a word space between morae. */
type Unit = Mora | { sep: 'space' | 'pause'; text: string };
const isMora = (u: Unit | undefined): u is Mora => !!u && !('sep' in u);

// ------------------------------------------------------------------ kana table

/** Plain morae: kana → [onset, vowel]. */
const BASIC: Record<string, [string, string]> = {};
const row = (kana: string, onsets: string[], vowels = 'aiueo') =>
  [...kana].forEach((k, n) => { BASIC[k] = [onsets[n], vowels[n]]; });
row('あいうえお', ['', '', '', '', '']);
row('かきくけこ', ['k', 'kʲ', 'k', 'k', 'k']);
row('がぎぐげご', ['g', 'gʲ', 'g', 'g', 'g']);
row('さしすせそ', ['s', 'ɕ', 's', 's', 's']);
row('ざじずぜぞ', ['z', 'dʑ', 'z', 'z', 'z']);
row('たちつてと', ['t', 'tɕ', 'ts', 't', 't']);
row('だぢづでど', ['d', 'dʑ', 'z', 'd', 'd']);
row('なにぬねの', ['n', 'ɲ', 'n', 'n', 'n']);
row('はひふへほ', ['h', 'ç', 'ɸ', 'h', 'h']);
row('ばびぶべぼ', ['b', 'bʲ', 'b', 'b', 'b']);
row('ぱぴぷぺぽ', ['p', 'pʲ', 'p', 'p', 'p']);
row('まみむめも', ['m', 'mʲ', 'm', 'm', 'm']);
row('らりるれろ', ['ɾ', 'ɾʲ', 'ɾ', 'ɾ', 'ɾ']);
row('やゆよ', ['j', 'j', 'j'], 'auo');
row('わを', ['w', ''], 'ao');
row('ゔ', ['v'], 'u');
row('ぁぃぅぇぉ', ['', '', '', '', '']);

/** Onset before small ゃ ゅ ょ. */
const PALATAL: Record<string, string> = {
  き: 'kʲ', ぎ: 'gʲ', し: 'ɕ', じ: 'dʑ', ち: 'tɕ', ぢ: 'dʑ', に: 'ɲ', ひ: 'ç',
  び: 'bʲ', ぴ: 'pʲ', み: 'mʲ', り: 'ɾʲ',
};
const SMALL_Y: Record<string, string> = { ゃ: 'a', ゅ: 'u', ょ: 'o' };
/** Loanword combinations with small ゅ (デュ, テュ, フュ, ヴュ: プロデューサー, フュージョン). */
const EXT_PALATAL: Record<string, string> = { て: 'tʲ', で: 'dʲ', ふ: 'ɸʲ', ゔ: 'vʲ' };

/** Loanword combinations with a small vowel (ファ ティ ウィ ヴァ シェ…): onset per base kana. */
const SMALL_V: Record<string, string> = { ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o' };
const EXT_ONSET: Record<string, string> = {
  ふ: 'ɸ', て: 't', で: 'd', と: 't', ど: 'd', う: 'w', ゔ: 'v', し: 'ɕ', じ: 'dʑ', ち: 'tɕ',
  つ: 'ts', い: 'j', く: 'kw', ぐ: 'gw',
};

const IPA_V: Record<string, string> = { a: 'a', i: 'i', u: 'ɯ', e: 'e', o: 'o' };
const VOICELESS = new Set(['k', 'kʲ', 'kw', 's', 'ɕ', 't', 'tʲ', 'tɕ', 'ts', 'h', 'ç', 'ɸ', 'ɸʲ', 'p', 'pʲ']);

// ---------------------------------------------------------------- romaji

const R_ONSET: Record<string, string> = {
  '': '', k: 'k', kʲ: 'k', kw: 'kw', g: 'g', gʲ: 'g', gw: 'gw', s: 's', ɕ: 'sh', z: 'z', dʑ: 'j',
  t: 't', tɕ: 'ch', ts: 'ts', d: 'd', n: 'n', ɲ: 'n', h: 'h', ç: 'h', ɸ: 'f',
  b: 'b', bʲ: 'b', p: 'p', pʲ: 'p', m: 'm', mʲ: 'm', ɾ: 'r', ɾʲ: 'r', j: 'y', w: 'w', v: 'v',
  tʲ: 't', dʲ: 'd', ɸʲ: 'f', vʲ: 'v',
};
/** Onsets that take a y before a/u/o in romaji (kya, nya; not sha, cha, ja). */
const R_Y = new Set(['kʲ', 'gʲ', 'ɲ', 'ç', 'bʲ', 'pʲ', 'mʲ', 'ɾʲ', 'tʲ', 'dʲ', 'ɸʲ', 'vʲ']);
const MACRON: Record<string, string> = { a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' };

function moraRoman(m: Mora): string {
  if (m.roman !== undefined) return m.roman;
  let on = R_ONSET[m.on] ?? '';
  if (R_Y.has(m.on) && m.v !== 'i' && m.v !== 'e') on += 'y';
  if (m.on === 'j' && (m.v === 'i' || m.v === 'e')) on = 'y';
  return on + m.v;
}

// -------------------------------------------------------------- tokenising

const PUNCT = /[\s、。，,.!?！？・「」『』（）()…〜~：:;；"'“”‘’]/u;
const KANA = /[ぁ-ゖァ-ヺー]/u;

function parse(text: string): { units: Unit[]; unread: string } {
  const units: Unit[] = [];
  let unread = '';
  const chars = [...text];
  for (let k = 0; k < chars.length; k++) {
    const c = chars[k];
    if (/\s/u.test(c)) { units.push({ sep: 'space', text: c }); continue; }
    if (PUNCT.test(c)) { units.push({ sep: 'pause', text: c }); continue; }
    if (!KANA.test(c)) { unread += c; continue; }
    const h = toHiragana(c);
    if (c === 'ー') {
      const prev = [...units].reverse().find(isMora);
      units.push({ text: c, kind: 'long', on: '', v: prev?.v ?? '', out: c, lengthens: true });
      continue;
    }
    if (h === 'ん') { units.push({ text: c, kind: 'N', on: '', v: '', out: c }); continue; }
    if (h === 'っ') { units.push({ text: c, kind: 'Q', on: '', v: '', out: c }); continue; }
    const next = chars[k + 1] ? toHiragana(chars[k + 1]) : '';
    if (SMALL_Y[next] && (PALATAL[h] || (next === 'ゅ' && EXT_PALATAL[h]))) {
      units.push({ text: c + chars[k + 1], kind: 'mora', on: PALATAL[h] ?? EXT_PALATAL[h], v: SMALL_Y[next], out: c + chars[k + 1] });
      k++;
      continue;
    }
    if (SMALL_V[next] && EXT_ONSET[h]) {
      units.push({ text: c + chars[k + 1], kind: 'mora', on: EXT_ONSET[h], v: SMALL_V[next], out: c + chars[k + 1] });
      k++;
      continue;
    }
    const b = BASIC[h];
    if (!b) { unread += c; continue; }
    units.push({ text: c, kind: 'mora', on: b[0], v: b[1], out: c });
  }
  return { units, unread };
}

/** One mora as the engine counts it: ん, っ, ー and the second vowel of a long vowel each count. */
export interface MoraInfo {
  /** As typed: きょ, ファ, ん, ー. */
  text: string;
  kind: 'mora' | 'N' | 'Q' | 'long';
  /** a i u e o; for ー the vowel it lengthens; '' for ん and っ. */
  vowel: string;
}

/**
 * Split kana into morae the way the analyser does: small ゃゅょ and small vowels
 * (ファ, ティ) join the kana before them. Characters that are not kana are skipped.
 */
export function splitMorae(text: string): MoraInfo[] {
  return parse(text).units.filter(isMora).map((m) => ({ text: m.text, kind: m.kind, vowel: m.v }));
}

/** The next mora, looking across word spaces but stopping at a pause. */
function nextMora(units: Unit[], k: number): Mora | undefined {
  for (let j = k + 1; j < units.length; j++) {
    const u = units[j];
    if (isMora(u)) return u;
    if (u.sep === 'pause') return undefined;
  }
  return undefined;
}

/** Index ranges of words: runs of morae between spaces or pauses. */
function words(units: Unit[]): [number, number][] {
  const out: [number, number][] = [];
  let start = -1;
  units.forEach((u, k) => {
    if (isMora(u)) { if (start < 0) start = k; }
    else if (start >= 0) { out.push([start, k]); start = -1; }
  });
  if (start >= 0) out.push([start, units.length]);
  return out;
}

const wordText = (units: Unit[], [a, b]: [number, number]) =>
  toHiragana(units.slice(a, b).map((u) => (isMora(u) ? u.text : '')).join(''));

// -------------------------------------------------------------------- rules

/** Words that end in は／へ but are not a particle. */
const NOT_PARTICLE = new Set(['はは', 'ちちはは']);
/** お段＋う that is two vowels, not a long vowel: the う is a verb ending. */
const OU_SPLIT = ['おもう', 'まよう', 'かよう', 'ひろう', 'におう', 'そろう', 'さそう', 'もう'];
/** …except where the whole word is something else (もう "already" is long). */
const OU_LONG_WORDS = new Set(['もう']);

const SMALL_KANA = (s: string) => /[ぁぃぅぇぉゃゅょゎァィゥェォャュョヮ]/u.test(s);
const toScript = (like: string, hira: string) =>
  /[ァ-ヺ]/u.test(like) ? hira.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60)) : hira;

function particles(units: Unit[], steps: RuleStep[]) {
  for (const range of words(units)) {
    const [a, b] = range;
    const word = wordText(units, range);
    for (let k = a; k < b; k++) {
      const m = units[k] as Mora;
      const h = toHiragana(m.text);
      if (h === 'を') {
        m.out = toScript(m.text, 'お');
        m.roman = 'o';
        steps.push({ ruleId: 'particles', before: m.text, after: m.out, note: '助詞 を 唸 [o]，和 お 同音。' });
      }
    }
    const last = units[b - 1] as Mora;
    const h = toHiragana(last.text);
    if ((h === 'は' || h === 'へ') && !NOT_PARTICLE.has(word)) {
      const wa = h === 'は';
      last.on = wa ? 'w' : '';
      last.out = toScript(last.text, wa ? 'わ' : 'え');
      last.roman = wa ? 'wa' : 'e';
      steps.push({
        ruleId: 'particles',
        before: last.text,
        after: last.out,
        note: wa ? '詞尾的 は 是主題助詞，唸 [wa]（こんにちは、こんばんは 也是）。' : '詞尾的 へ 是方向助詞，唸 [e]。',
      });
    }
  }
}

function longVowels(units: Unit[], steps: RuleStep[], notes: Set<string>) {
  for (const range of words(units)) {
    const [a, b] = range;
    const word = wordText(units, range);
    /** Positions (in the word's hiragana) of う that end a verb in OU_SPLIT. */
    const split = new Set<number>();
    if (!OU_LONG_WORDS.has(word)) {
      for (const w of OU_SPLIT) {
        for (let at = word.indexOf(w); at >= 0; at = word.indexOf(w, at + 1)) split.add(at + w.length - 1);
      }
    }
    let pos = 0;
    const posOf = new Map<number, number>();
    for (let k = a; k < b; k++) {
      posOf.set(k, pos);
      pos += [...(units[k] as Mora).text].length;
    }
    for (let k = a + 1; k < b; k++) {
      const prev = units[k - 1] as Mora;
      const m = units[k] as Mora;
      if (prev.kind !== 'mora' || prev.lengthens) {
        if (m.kind === 'long' && prev.lengthens) m.v = prev.v;
        continue;
      }
      if (m.kind === 'long') {
        m.v = prev.v;
        continue; // already spelled long
      }
      if (m.kind !== 'mora' || m.on !== '' || m.roman !== undefined || SMALL_KANA(m.text)) continue;
      const pair = prev.v + m.v;
      const same = prev.v === m.v;
      const ou = pair === 'ou';
      const ei = pair === 'ei';
      if (!same && !ou && !ei) continue;
      if (ou && split.has(posOf.get(k)!)) {
        notes.add(`${word} 的 う 是動詞詞尾，和前面的 お段 分開唸 [o.ɯ]，不是長音。`);
        continue;
      }
      m.lengthens = true;
      m.v = prev.v;
      m.out = 'ー';
      if (ei) notes.add('えい 平常說話唸成長音 [eː]（えいが [eːga]）；慢慢唸、唱歌時也可以唸 [ei]。');
      steps.push({
        ruleId: 'long-vowels',
        before: prev.text + m.text,
        after: prev.out + 'ー',
        note: `${prev.text}${m.text} 唸成一個長母音 [${IPA_V[prev.v]}ː]，佔兩拍。`,
      });
    }
  }
}

function nasalFor(next: Mora | undefined): [string, string] {
  if (!next) return ['ɴ', '在詞尾（停頓前）唸小舌鼻音 [ɴ]，舌根往後、嘴不閉。'];
  const on = next.kind === 'mora' ? next.on : '';
  if (/^[pbm]/.test(on)) return ['m', `在 ${next.text}（${on[0]}）前唸雙唇鼻音 [m]，嘴唇閉上。`];
  if (/^(tɕ|dʑ|ɲ)/.test(on)) return ['ɲ', `在 ${next.text} 前唸 [ɲ]，舌面貼上顎。`];
  if (/^[tdnɾ]|^ts|^z/.test(on)) return ['n', `在 ${next.text}（${on.replace('ʲ', '')}）前唸舌尖鼻音 [n]。`];
  if (/^[kg]/.test(on)) return ['ŋ', `在 ${next.text}（${on[0]}）前唸舌根鼻音 [ŋ]，像「ㄤ」的尾巴。`];
  return ['ɰ̃', `在 ${next.text} 前舌頭不碰任何地方，前一個母音變成鼻化母音 [ɰ̃]。`];
}

function hatsuon(units: Unit[], steps: RuleStep[]) {
  units.forEach((u, k) => {
    if (!isMora(u) || u.kind !== 'N') return;
    const next = nextMora(units, k);
    const [real, note] = nasalFor(next && next.kind !== 'Q' && next.kind !== 'long' ? next : undefined);
    u.real = real;
    steps.push({ ruleId: 'hatsuon', before: u.text + (next?.text ?? ''), after: `[${real}${next ? ipaOf(next, true) : ''}]`, note: `ん ${note}` });
  });
}

function sokuon(units: Unit[], steps: RuleStep[]) {
  units.forEach((u, k) => {
    if (!isMora(u) || u.kind !== 'Q') return;
    const next = nextMora(units, k);
    if (next && next.kind === 'mora' && next.on && !/^[nmɲjwɾ]/.test(next.on)) {
      // ち・ちゃ → [ttɕ], つ → [tts], きゃ → [kkʲ]
      u.real = next.on.replace(/ʲ$/, '').replace(/^(t)(ɕ|s)$/, '$1').replace(/^(d)ʑ$/, '$1').replace(/w$/, '');
      if (next.on === 'z') u.real = 'd';
      const voiced = !VOICELESS.has(next.on);
      steps.push({
        ruleId: 'sokuon',
        before: u.text + next.text,
        after: `[${u.real}${ipaOf(next, true)}]`,
        note: voiced
          ? `っ 讓 ${next.text} 的子音變長（外來語才有的濁音促音）。`
          : `っ 是停一拍：嘴巴先擺好 ${next.text} 的子音，停住一拍再發出來。`,
      });
    } else {
      u.real = 'ʔ';
      steps.push({ ruleId: 'sokuon', before: u.text, after: '[ʔ]', note: 'っ 後面沒有子音（句尾、母音前）時是喉塞音 [ʔ]，聲音突然斷掉。' });
    }
  });
}

function devoicing(units: Unit[], steps: RuleStep[], notes: Set<string>) {
  let prevDevoiced = false;
  units.forEach((u, k) => {
    if (!isMora(u)) { if (u.sep === 'pause') prevDevoiced = false; return; }
    const can = u.kind === 'mora' && (u.v === 'i' || u.v === 'u') && VOICELESS.has(u.on) && u.roman === undefined;
    if (!can || prevDevoiced) { prevDevoiced = false; return; }
    let next = nextMora(units, k);
    if (next?.lengthens) { prevDevoiced = false; return; }
    if (next?.kind === 'Q') next = nextMora(units, units.indexOf(next));
    const final = !next && toHiragana(u.text) === 'す';
    if (!final && !(next && next.kind === 'mora' && VOICELESS.has(next.on))) { prevDevoiced = false; return; }
    u.devoiced = true;
    prevDevoiced = true;
    steps.push({
      ruleId: 'devoicing',
      before: u.text,
      after: `[${ipaOf(u)}]`,
      note: final ? '句尾的 す（です、ます）母音幾乎不出聲。' : `${u.text} 的母音夾在無聲子音之間，只剩氣音。`,
    });
  });
  if (steps.some((s) => s.ruleId === 'devoicing')) {
    notes.add('母音無聲化是傾向：東京話很普遍，關西話很少；連續好幾拍、或有重音的拍可能不無聲化。');
  }
}

// --------------------------------------------------------------------- IPA

function ipaOf(m: Mora, bare = false): string {
  if (m.kind === 'N') return bare ? '' : m.real ?? 'ɴ';
  if (m.kind === 'Q') return bare ? '' : m.real ?? 'ʔ';
  if (m.lengthens) return 'ː';
  const v = IPA_V[m.v] ?? '';
  return m.on + v + (m.devoiced ? '\u0325' : '');
}

function render(units: Unit[]) {
  let output = '';
  let ipa = '';
  let roman = '';
  units.forEach((u, k) => {
    if (!isMora(u)) {
      output += u.text;
      if (u.sep === 'space' || /[、。，,.!?！？]/u.test(u.text)) {
        if (!ipa.endsWith(' ')) ipa += ' ';
        if (!roman.endsWith(' ')) roman += ' ';
      }
      return;
    }
    output += u.out;
    ipa += ipaOf(u);
    if (u.kind === 'N') {
      const next = nextMora(units, k);
      const nextIsWord = next && units.indexOf(next) === k + 1;
      roman += nextIsWord && next.kind === 'mora' && (next.on === '' || next.on === 'j') ? "n'" : 'n';
    } else if (u.kind === 'Q') {
      const next = units[k + 1];
      if (isMora(next) && next.kind === 'mora' && next.on) {
        const r = moraRoman(next);
        roman += r.startsWith('ch') ? 't' : r[0];
      }
    } else if (u.lengthens) {
      const prev = units[k - 1];
      // えい・いい stay spelled out in Hepburn (sensei, oniisan); ー and the rest take a macron.
      if (u.kind === 'mora' && (toHiragana(u.text) === 'い')) roman += 'i';
      else if (isMora(prev) && roman.endsWith(prev.v)) roman = roman.slice(0, -1) + MACRON[prev.v];
      else roman += prev && isMora(prev) ? prev.v : '';
    } else {
      roman += moraRoman(u);
    }
  });
  return { output, ipa: ipa.trim(), roman: roman.trim() };
}

// --------------------------------------------------------------------- main

/** Dedupe identical steps (the same ん → [n] twice in one sentence). */
function uniqSteps(steps: RuleStep[]): RuleStep[] {
  const seen = new Set<string>();
  return steps.filter((s) => {
    const key = `${s.ruleId}|${s.before}|${s.after}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function analyzeJapanese(input: string): Analysis {
  const text = input.trim();
  const { units, unread } = parse(text);
  if (unread) {
    const kanji = [...new Set([...unread])].join(' ');
    return {
      input: text,
      output: text,
      steps: [],
      unread: kanji,
      notes: [/\p{Script=Han}/u.test(unread)
        ? '漢字的讀音看字形無法判斷（同一個字有音讀、訓讀好幾種），請改輸入假名，例如 学校 → がっこう。'
        : '請輸入平假名或片假名。'],
    };
  }

  const steps: RuleStep[] = [];
  const notes = new Set<string>();
  particles(units, steps);
  longVowels(units, steps, notes);
  hatsuon(units, steps);
  sokuon(units, steps);
  devoicing(units, steps, notes);

  for (const range of words(units)) {
    const [a, b] = range;
    const word = wordText(units, range);
    if (units.slice(a + 1, b).some((u) => isMora(u) && u.on.startsWith('g'))) {
      notes.add('詞中的 が行 傳統（NHK 式）唸鼻濁音 [ŋ]：かがみ [kaŋamʲi]；現在多數人唸 [g]，兩種都對。');
    }
    if ([...word].length > 4 && word.slice(1, -1).includes('は')) {
      notes.add('句中的 は 如果是助詞，請用空格隔開才會唸成 [wa]：わたしは がくせい。');
    }
  }

  const { output, ipa, roman } = render(units);
  return { input: text, output, phonetic: ipa, romanization: roman, steps: uniqSteps(steps), notes: [...notes] };
}
