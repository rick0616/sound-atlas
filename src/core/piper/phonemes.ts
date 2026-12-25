/**
 * From text to the numbers the Piper voice reads, the way Piper itself does it: eSpeak NG gives the
 * sounds of each clause, the punctuation goes between them, and each symbol has a number.
 */

import type { PiperLang } from './voices';

/** Symbol → number: its place in this list. From the voices' own files (de_DE-thorsten-medium.onnx.json), the same for all. */
const SYMBOLS = [
  ..."_^$ !'(),-.:;?abcdefhijklmnopqrstuvwxyzæçðøħŋœǀǁǂǃɐɑɒɓɔɕɖɗɘəɚɛɜɞɟɠɡɢɣɤɥɦɧɨɪɫɬɭɮɯɰɱɲɳɴɵɶɸɹɺɻɽɾʀʁʂʃʄʈʉʊʋʌʍʎʏʐʑʒʔʕʘʙʛʜʝʟʡʢʲˈˌːˑ˞βθχᵻⱱ0123456789\u0327\u0303\u032a\u032f\u0329ʰˤε↓#\"↑\u033a\u033bgʦX\u031d\u030aɝʷ",
  'aɪ', 'aʊ', 'ɔɪ', 'eɪ', 'oʊ',
];
const NUMBER = new Map(SYMBOLS.map((s, k) => [s, k]));
const PAD = NUMBER.get('_')!;

/**
 * eSpeak NG in the browser (1.52) writes some sounds differently from the one the voices learned from:
 * the r of drei like the r of der, and Asien and 시에 without the glide after the i.
 */
const LEARNED: Record<PiperLang, (ipa: string) => string> = {
  ko: (ipa) => ipa.replace(/i(?= ?[ˈˌ]?[aeiouɐɛɯʌ])/gu, 'iʲ'),
  de: (ipa) => ipa.replace(/(?<=[pbtdkɡ])ɾ(?=[ˈˌ]?[aeiouyøœæɑɐəɛɜɪɔʊʏ])/gu, 'r').replace(/(?<![aɔe])ɪ(?=[ˈˌ]?[aeiouyøœæɑɐəɛɜɔʏ])/gu, 'ɪʲ'),
};

export interface Clause {
  text: string;
  /** What the voice hears at its end; '' for none. */
  mark: string;
  /** A sentence ends here. */
  last: boolean;
}

/** The clauses of a text. A mark inside a number (2,4) or a word (Bürger:innen) is none. */
export function clausesOf(text: string): Clause[] {
  const out: Clause[] = [];
  const quotes = /["„“”»«‚‘’›‹[\]]/gu;
  const add = (raw: string, mark: string, last: boolean) => {
    const t = raw.replace(quotes, ' ').replace(/\s+/g, ' ').trim();
    if (/[\p{L}\p{N}]/u.test(t)) out.push({ text: t, mark, last });
    else if (last && out.length) Object.assign(out.at(-1)!, { mark: mark || out.at(-1)!.mark, last });
  };
  let from = 0;
  for (const m of text.matchAll(/([.!?…]+|[,;:])(?=["“”»«‘’›‹)\]]*(?:\s|$))|(\s[–—-]+\s|—|[()])|\n+/gu)) {
    const mark = m[1] ? m[1].replace(/…/g, '.')[0] : m[2] ? ';' : '';
    add(text.slice(from, m.index), m[0].trim() ? mark : '.', !m[0].trim() || /[.!?]/.test(mark));
    from = m.index + m[0].length;
  }
  add(text.slice(from), '', true);
  return out;
}

/** The numbers for each sentence. `sounds` gives the IPA of a clause. */
export function numbersOf(text: string, sounds: (clause: string) => string, lang: PiperLang): number[][] {
  const out: number[][] = [];
  let sentence = '';
  const end = () => {
    if (sentence.trim()) out.push(toNumbers(sentence));
    sentence = '';
  };
  for (const c of clausesOf(text)) {
    // (en) and (de) are where eSpeak changes to the sounds of another language and back.
    sentence += LEARNED[lang](sounds(c.text).replace(/\([^)]+\)/g, '').replace(/\n/g, ' ')) + c.mark;
    if (c.last) end();
    else sentence += ' ';
  }
  end();
  return out;
}

function toNumbers(ipa: string): number[] {
  const out = [NUMBER.get('^')!, PAD];
  // The two vowels of a diphthong are one symbol.
  for (const s of ipa.normalize('NFD').match(/a[ɪʊ]|ɔɪ|eɪ|oʊ|[^]/gu) ?? []) {
    const n = NUMBER.get(s);
    if (n !== undefined) out.push(n, PAD);
  }
  return [...out, NUMBER.get('$')!];
}

export const symbolsOf = (numbers: number[]) => numbers.filter((n) => n !== PAD).map((n) => SYMBOLS[n]).join('');
