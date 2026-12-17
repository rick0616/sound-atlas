/**
 * Japanese module (preview). The analyser (pronounce.ts) reads kana only;
 * see docs/japanese-plan.md for what is still to come (pitch accent,
 * tokenizer and dictionary, lyrics, cards).
 */
import type { LanguageModule } from '../../core/types';
import KanjiOn from './topics/KanjiOnTopic';
import Idioms from '../shared/IdiomsTopic';
import Dialects from './topics/DialectsTopic';
import { LETTER_GROUPS, examplesForLetter } from './letters';
import { VOCAB_JA } from './vocab';
import { WORDS } from './words';
import { analyzeJapanese } from './pronounce';
import { RULES_JA } from './rules';
import { GRAMMAR_JA } from './grammar';

const enc = encodeURIComponent;

export const japanese: LanguageModule = {
  code: 'ja',
  name: '日文',
  nativeName: '日本語',
  ttsLang: 'ja-JP',
  status: 'preview',
  tagline: '預覽：發音查詢（長音、促音、ん 的同化、母音無聲化）、五十音、漢字音讀（吳音・漢音・唐音）、用中文猜音讀的背單字規則、中日韓四字成語、日本方言地圖。',
  letterGroups: LETTER_GROUPS,
  examplesForLetter,
  words: WORDS,
  analyze: analyzeJapanese,
  lookupSamples: ['がっこう', 'せんせい', 'さんぽ', 'ほんや', 'きって', 'です', 'こんにちは', 'わたしは がくせいです', 'ラーメン', 'きんえん'],
  lookupPlaceholder: '輸入假名，例如 とうきょう、わたしは がくせいです（漢字請改輸入讀音）',
  rules: RULES_JA,
  grammar: GRAMMAR_JA,
  vocab: VOCAB_JA,
  tools: [],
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
  ],
  externalLinks: (text) => [
    { label: 'YouGlish', url: `https://youglish.com/pronounce/${enc(text)}/japanese` },
    { label: 'Jisho', url: `https://jisho.org/search/${enc(text)}` },
    { label: 'Forvo', url: `https://forvo.com/word/${enc(text)}/#ja` },
  ],
};
