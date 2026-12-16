/**
 * Japanese module — scaffold only. It already renders in the UI (kana grid,
 * TTS, external links) so the plug-in contract is exercised. To build it out,
 * mirror src/languages/ko: words.ts, rules.ts (連濁・促音・撥音同化・長音・
 * 母音無聲化・アクセント), grammar.ts and an analyzer (kana → surface reading).
 */
import type { Letter, LanguageModule } from '../../core/types';

const ROWS: [string, string][] = [
  ['あいうえお', 'a i u e o'],
  ['かきくけこ', 'ka ki ku ke ko'],
  ['さしすせそ', 'sa shi su se so'],
  ['たちつてと', 'ta chi tsu te to'],
  ['なにぬねの', 'na ni nu ne no'],
  ['はひふへほ', 'ha hi fu he ho'],
  ['まみむめも', 'ma mi mu me mo'],
  ['やゆよ', 'ya yu yo'],
  ['らりるれろ', 'ra ri ru re ro'],
  ['わをん', 'wa wo n'],
];

const toKatakana = (s: string) => s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));

function kana(katakana: boolean): Letter[] {
  return ROWS.flatMap(([chars, romaji]) => {
    const rs = romaji.split(' ');
    return [...chars].map((c, k) => {
      const glyph = katakana ? toKatakana(c) : c;
      return { id: glyph, glyph, roman: rs[k], name: katakana ? c : toKatakana(c) };
    });
  });
}

const enc = encodeURIComponent;

export const japanese: LanguageModule = {
  code: 'ja',
  name: '日文',
  nativeName: '日本語',
  ttsLang: 'ja-JP',
  status: 'planned',
  tagline: '規劃中：五十音、連濁、促音、撥音同化、長音、重音。',
  letterGroups: [
    { id: 'hiragana', title: '平假名（清音）', subtitle: '46 個', letters: kana(false) },
    { id: 'katakana', title: '片假名（清音）', subtitle: '46 個', letters: kana(true) },
  ],
  examplesForLetter: () => [],
  words: [],
  rules: [],
  grammar: [],
  vocab: [],
  tools: [],
  articles: [],
  externalLinks: (text) => [
    { label: 'YouGlish', url: `https://youglish.com/pronounce/${enc(text)}/japanese` },
    { label: 'Jisho', url: `https://jisho.org/search/${enc(text)}` },
    { label: 'Forvo', url: `https://forvo.com/word/${enc(text)}/#ja` },
  ],
};
