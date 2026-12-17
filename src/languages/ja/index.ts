/**
 * Japanese module (preview). The analyser (pronounce.ts) reads kana only;
 * see docs/japanese-plan.md for what is still to come (pitch accent,
 * tokenizer and dictionary, lyrics, cards).
 */
import type { Letter, LanguageModule } from '../../core/types';
import KanjiOn from './topics/KanjiOnTopic';
import Idioms from '../shared/IdiomsTopic';
import Dialects from './topics/DialectsTopic';
import Onomatopoeia from './topics/OnomatopoeiaTopic';
import FalseFriends from '../shared/FalseFriendsTopic';
import { VOCAB_JA } from './vocab';
import { analyzeJapanese } from './pronounce';
import { RULES_JA } from './rules';
import { GRAMMAR_JA } from './grammar';
import ConjugationTool from './tools/ConjugationTool';
import WaGaTool from './tools/WaGaTool';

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
  status: 'preview',
  tagline: '預覽：發音查詢（長音、促音、ん 的同化、母音無聲化）、五十音、漢字音讀（吳音・漢音・唐音）、用中文猜音讀的背單字規則、中日韓四字成語、日本方言地圖。',
  letterGroups: [
    { id: 'hiragana', title: '平假名（清音）', subtitle: '46 個', letters: kana(false) },
    { id: 'katakana', title: '片假名（清音）', subtitle: '46 個', letters: kana(true) },
  ],
  examplesForLetter: () => [],
  words: [],
  analyze: analyzeJapanese,
  lookupSamples: ['がっこう', 'せんせい', 'さんぽ', 'ほんや', 'きって', 'です', 'こんにちは', 'わたしは がくせいです', 'ラーメン', 'きんえん'],
  lookupPlaceholder: '輸入假名，例如 とうきょう、わたしは がくせいです（漢字請改輸入讀音）',
  rules: RULES_JA,
  grammar: GRAMMAR_JA,
  vocab: VOCAB_JA,
  tools: [
    {
      id: 'conjugation',
      title: '動詞・形容詞活用表',
      description: '輸入平假名辭書形，自動判斷詞類並列出ます形、て形、た形、ない形、可能、被動、使役等常用活用形與韓語對應。',
      Component: ConjugationTool,
    },
    {
      id: 'wa-ga',
      title: 'は／が 選擇器',
      description: '用 21 個情境題練習區分主題「は」與主語「が」，依規則分類並附韓語 은/는・이/가 對照。',
      Component: WaGaTool,
    },
  ],
  articles: [
    {
      id: 'kanji-on',
      title: '漢字音讀：吳音・漢音・唐音',
      native: '音読み',
      summary: '同一個漢字為什麼有好幾種音讀？對照中古漢語與韓國漢字音，看韻尾 -p -t -k -m -ŋ 在日語變成什麼，以及韓語 → 日語的猜讀規則。',
      Component: KanjiOn,
    },
    {
      id: 'idioms',
      title: '中日韓四字成語',
      native: '四字熟語',
      summary: '同一個成語在中、韓、日怎麼說：三國通用、字面不同、意思不同的「假朋友」、某國特有。附逐字讀音對照。',
      Component: Idioms,
    },
    {
      id: 'dialects',
      title: '日本方言',
      native: '方言・〜弁',
      summary: '可點擊的九區互動地圖：北海道到沖繩的音調類型、招牌語尾（〜べ、〜へん、〜じゃけえ、〜ばい）、東西對立、東京 vs 關西音調、同句九區對照與方言假朋友。',
      Component: Dialects,
    },
    {
      id: 'onomatopoeia',
      title: '擬聲擬態語',
      native: 'オノマトペ',
      summary: '56 個高頻日語擬聲語、擬態語與擬情語：清濁對比（ころころ／ごろごろ、さらさら／ざらざら）、構詞篩選、日韓強弱表達對照與句型用法。',
      Component: Onomatopoeia,
    },
    {
      id: 'false-friends',
      title: '日韓同形異義漢字詞',
      native: '동형이의어 · 同形異義語',
      summary: '收錄 58 組日韓漢字詞差異：同形異義（工夫、大丈夫、愛人、點心）、部分重疊（氣分、適當、自慢）、同義不同詞（勉強／공부、手紙／편지）與日韓相同但中文不同的常見地雷（新聞、汽車、暗算）。',
      Component: FalseFriends,
    },
  ],
  externalLinks: (text) => [
    { label: 'YouGlish', url: `https://youglish.com/pronounce/${enc(text)}/japanese` },
    { label: 'Jisho', url: `https://jisho.org/search/${enc(text)}` },
    { label: 'Forvo', url: `https://forvo.com/word/${enc(text)}/#ja` },
  ],
};
