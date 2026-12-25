/**
 * Japanese module. The analyser (pronounce.ts) reads kana only; text with 漢字
 * is read through the kuromoji tokenizer (tokenizer.ts), loaded on demand with
 * the JMdict dictionary (dict.ts, explain.ts, dictionary.ts). Pitch accent
 * (accent.ts) comes from UniDic and also finds words by their written form.
 */
import type { LanguageModule } from '../../core/types';
import KanjiOn from './topics/KanjiOnTopic';
import Idioms from '../shared/IdiomsTopic';
import Dialects from './topics/DialectsTopic';
import Keigo from './topics/KeigoTopic';
import { LETTER_GROUPS, examplesForLetter } from './letters';
import Onomatopoeia from './topics/OnomatopoeiaTopic';
import Fillers from './topics/FillersTopic';
import Loanwords from './topics/LoanwordsTopic';
import FalseFriends from '../shared/FalseFriendsTopic';
import KanaMemo from './topics/KanaMemoTopic';
import Scripts from './topics/ScriptsTopic';
import GrammarCompare from '../shared/GrammarCompareTopic';
import SoundCompare from '../shared/SoundCompareTopic';
import { VOCAB_JA } from './vocab';
import { WORDS } from './words';
import { analyzeJapanese } from './pronounce';
import { pitchJapanese } from './accent';
import { quizJapanese } from './quiz';
import { loadTokenizer, readingOf } from './tokenizer';
import { loadJaDict } from './dict';
import { explainJapanese, grammarInJapanese, segmentJapanese } from './explain';
import { japaneseDictionary, japanesePartsOfSpeech } from './dictionary';
import { RULES_JA } from './rules';
import { GRAMMAR_JA } from './grammar';
import ConjugationTool from './tools/ConjugationTool';
import WaGaTool from './tools/WaGaTool';

const enc = encodeURIComponent;

export const japanese: LanguageModule = {
  code: 'ja',
  name: '日文',
  nativeName: '日本語',
  ttsLang: 'ja-JP',
  status: 'ready',
  tagline: '假名與例字、發音查詢（長音、促音、ん 的同化、母音無聲化）與單詞的東京式音調、N5～N3 文法與活用表（附韓語對照）、用中文猜音讀，以及敬語、擬聲擬態語、口語填充詞、外來語、日韓同形異義詞、漢字音讀、方言等專題；漢字句子自動斷詞標讀音，內建 JMdict 字典（和語／漢語／外來語、漢字的韓國漢字音、對應的韓文漢字詞），可讀 J-pop 歌詞並收集單字卡匯出到 Anki。',
  letterGroups: LETTER_GROUPS,
  examplesForLetter,
  words: WORDS,
  analyze: analyzeJapanese,
  pitch: pitchJapanese,
  explain: explainJapanese,
  grammarIn: grammarInJapanese,
  dictionary: japaneseDictionary,
  partsOfSpeech: japanesePartsOfSpeech,
  loadExplainData: () => Promise.all([loadTokenizer(), loadJaDict()]).then(() => undefined),
  readingOf,
  quiz: quizJapanese,
  segment: segmentJapanese,
  explainDataSize: '約 20 MB',
  lookupSamples: ['はし', 'がっこう', 'せんせい', 'さんぽ', 'ほんや', 'きって', 'です', 'こんにちは', 'わたしは がくせいです', 'ラーメン', 'きんえん', '学校', '飲んでいます', '私は毎朝コーヒーを飲みます'],
  lookupPlaceholder: '輸入日文，例如 とうきょう、はし、学校、私は学生です（含漢字時會先載入斷詞字典）',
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
      group: '文字與讀音',
      summary: '為什麼有好幾種音讀，以及從中古漢語和韓語猜音讀的規則。',
      Component: KanjiOn,
    },
    {
      id: 'kana-memo',
      title: '假名怎麼記',
      native: '仮名の覚え方',
      group: '文字與讀音',
      summary: '用漢字字源記 46 個清音，分清 15 組易混淆的字形，照 5 步學完。',
      Component: KanaMemo,
    },
    {
      id: 'scripts',
      title: '平假名・片假名・漢字的使用時機',
      native: '表記の使い分け',
      group: '文字與讀音',
      summary: '22 條選字時機，附 14 個日本國字與 14 個和製漢語。',
      Component: Scripts,
    },
    {
      id: 'idioms',
      title: '中日韓四字成語',
      native: '四字熟語',
      group: '詞彙',
      summary: '三國通用、字面不同、意思不同和某國特有的成語。',
      Component: Idioms,
    },
    {
      id: 'onomatopoeia',
      title: '擬聲擬態語',
      native: 'オノマトペ',
      group: '詞彙',
      summary: '56 個高頻詞：清濁對比、構詞、句型和韓語對照。',
      Component: Onomatopoeia,
    },
    {
      id: 'loanwords',
      title: '外來語與和製英語',
      native: 'カタカナ語・和製英語',
      group: '詞彙',
      summary: '12 條英語 → 片假名的規則、縮略詞和 30 個和製英語。',
      Component: Loanwords,
    },
    {
      id: 'fillers',
      title: '口語填充詞與附和',
      native: 'フィラー・相槌',
      group: '口語與敬語',
      summary: 'えっと、なんか、ていうか、なるほど：語氣詞、連接詞和附和。',
      Component: Fillers,
    },
    {
      id: 'keigo',
      title: '敬語：尊敬語・謙讓語・丁寧語',
      native: '敬語',
      group: '口語與敬語',
      summary: '特殊敬語動詞、一般公式，以及內外關係怎麼判斷。',
      Component: Keigo,
    },
    {
      id: 'dialects',
      title: '日本方言',
      native: '方言・〜弁',
      group: '口語與敬語',
      summary: '九區互動地圖：音調、招牌語尾，同一句話九區對照。',
      Component: Dialects,
    },
    {
      id: 'false-friends',
      title: '日韓同形異義漢字詞',
      native: '동형이의어 · 同形異義語',
      group: '日韓比較',
      summary: '收錄 56 組日韓漢字詞：同形異義、部分重疊、同義不同詞，和中文不同的地雷。',
      Component: FalseFriends,
    },
    {
      id: 'grammar-compare',
      title: '日韓文法比較',
      native: '문법 비교 · 文法比較',
      group: '日韓比較',
      summary: '收錄 32 組文法對照：哪些可以直接套用、哪些形似但會套錯、哪些只有一邊有。',
      Component: GrammarCompare,
    },
    {
      id: 'sound-compare',
      title: '日韓發音比較',
      native: '발음 비교 · 発音比較',
      group: '日韓比較',
      summary: '24 個發音對照，和 56 個漢字音的收音對應，附猜音讀練習。',
      Component: SoundCompare,
    },
  ],
  externalLinks: (text) => [
    { label: 'YouGlish', url: `https://youglish.com/pronounce/${enc(text)}/japanese` },
    { label: 'Jisho', url: `https://jisho.org/search/${enc(text)}` },
    { label: 'Forvo', url: `https://forvo.com/word/${enc(text)}/#ja` },
  ],
};
