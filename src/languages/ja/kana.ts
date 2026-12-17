/** Kana helpers for the Japanese vocab tables (Hepburn, long vowels spelled out: こう → kou). */

const BASE: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko', が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so', ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to', だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho', ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo', や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro', わ: 'wa', を: 'o', ん: 'n',
};
const SMALL: Record<string, string> = { ゃ: 'a', ゅ: 'u', ょ: 'o' };

export const toHiragana = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

/** Split into morae: きょう → [きょ, う], がっ → [が, っ]. */
export function morae(s: string): string[] {
  const out: string[] = [];
  for (const c of toHiragana(s)) {
    if (SMALL[c] && out.length) out[out.length - 1] += c;
    else out.push(c);
  }
  return out;
}

export function romaji(s: string): string {
  let out = '';
  let gem = false;
  for (const m of morae(s)) {
    if (m === 'っ') { gem = true; continue; }
    let r: string;
    if (m.length === 2 && SMALL[m[1]]) {
      const head = BASE[m[0]] ?? '';
      r = /^(shi|chi|ji)$/.test(head) ? head.slice(0, -1) + SMALL[m[1]] : head.slice(0, -1) + 'y' + SMALL[m[1]];
    } else {
      r = BASE[m] ?? m;
    }
    if (gem) r = (r.startsWith('ch') ? 't' : r[0]) + r;
    gem = false;
    out += r;
  }
  return out;
}

/** The second mora of an on'yomi (音讀) is always one of these. */
const ON_SECOND = new Set(['い', 'う', 'ん', 'き', 'く', 'ち', 'つ', 'っ']);

/** Why a single 漢字's reading cannot be 音讀, or null if its shape allows it. */
export function onIssue(reading: string): string | null {
  const ms = morae(reading.trim());
  if (!ms.length) return '請輸入假名';
  if (ms.some((m) => !/^[ぁ-ゖー]+$/.test(m))) return '請只輸入假名（一個漢字的讀音）';
  if (ms.length > 2) return `${ms.length} 拍：音讀一個字最多兩拍`;
  if (ms.length === 2 && !ON_SECOND.has(ms[1])) return `第二拍是「${ms[1]}」：音讀的第二拍只會是 い う ん き く ち つ（或促音 っ）`;
  return null;
}
