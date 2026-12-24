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
      id: 'keigo',
      title: '敬語：尊敬語・謙讓語・丁寧語',
      native: '敬語',
      summary: '對照韓文〈半語與敬語〉：拆解尊敬語、謙讓語、丁寧語與美化語，整理特殊敬語動詞、一般公式、同句四級對照、內外（ウチ・ソト）情境判斷器與常見錯誤。',
      Component: Keigo,
    },
    {
      id: 'onomatopoeia',
      title: '擬聲擬態語',
      native: 'オノマトペ',
      summary: '56 個高頻日語擬聲語、擬態語與擬情語：清濁對比（ころころ／ごろごろ、さらさら／ざらざら）、構詞篩選、日韓強弱表達對照與句型用法。',
      Component: Onomatopoeia,
    },
    {
      id: 'fillers',
      title: '口語填充詞與附和',
      native: 'フィラー・相槌',
      summary: '日劇和綜藝天天聽到的語氣詞、緩衝詞、連接詞與相槌：えっと、なんか、やっぱ、ていうか、じゃん、とりあえず、なるほど、まじで…附口語縮約、韓語對照、對上司能不能用的相槌指南與「そ-」家族表。',
      Component: Fillers,
    },
    {
      id: 'loanwords',
      title: '外來語與和製英語',
      native: 'カタカナ語・和製英語',
      summary: '12 條英語 → 片假名轉寫規則、10 個常見縮略詞與 30 個和製英語（附英語原說法與韓語對照），加上看片假名猜英文小練習。',
      Component: Loanwords,
    },
    {
      id: 'false-friends',
      title: '日韓同形異義漢字詞',
      native: '동형이의어 · 同形異義語',
      summary: '收錄 56 組日韓漢字詞差異：同形異義（工夫、大丈夫、愛人、點心）、部分重疊（氣分、適當、自慢）、同義不同詞（勉強／공부、手紙／편지）與日韓相同但中文不同的常見地雷（新聞、汽車、暗算）。',
      Component: FalseFriends,
    },
    {
      id: 'kana-memo',
      title: '假名怎麼記',
      native: '仮名の覚え方',
      summary: '用台灣人熟悉的漢字學五十音：46 個清音平片假名字源對照（可篩選同源／異源）、15 組易混淆字形分辨法、從清音、濁音、拗音到片假名的 5 步學習順序，以及清音・濁音・半濁音差在哪（ぱ 其實是清音、は行為什麼有 h b p 三種音）。',
      Component: KanaMemo,
    },
    {
      id: 'scripts',
      title: '平假名・片假名・漢字的使用時機',
      native: '表記の使い分け',
      summary: '一句日文為什麼同時混用三種文字？整理 22 條漢字、平假名、片假名的選字時機，對比「慣用寫法 vs 另一種寫法」，並收錄 14 個日本國字（和製漢字）與 14 個和製漢語（附韓語對照）。',
      Component: Scripts,
    },
    {
      id: 'grammar-compare',
      title: '日韓文法比較',
      native: '문법 비교 · 文法比較',
      summary: '收錄 32 組日韓文法結構總覽：可以直接套用（SOV 語序、後置助詞、〜たい／-고 싶다、〜てもいい／-아도 되다）、形似但會套錯（は／が、〜ている、に、で、から、條件四分）、日文獨有（謙讓語、授受三分、な形容詞、自他動詞）與韓文獨有（多層語體、-(으)시-、陰陽母音縮約、不規則活用），每筆直連兩邊文法點。',
      Component: GrammarCompare,
    },
    {
      id: 'sound-compare',
      title: '日韓發音比較',
      native: '발음 비교 · 発音比較',
      summary: '24 個日韓發音系統對照（可以通用、只有日文要注意、只有韓文要注意、方言例外）與 56 個漢字音收音對應（ㄱ↔く・き、ㄹ↔つ・ち、ㅂ↔う、ㅇ↔う・い、ㄴ／ㅁ↔ん），附四選一猜音讀練習。',
      Component: SoundCompare,
    },
  ],
  externalLinks: (text) => [
    { label: 'YouGlish', url: `https://youglish.com/pronounce/${enc(text)}/japanese` },
    { label: 'Jisho', url: `https://jisho.org/search/${enc(text)}` },
    { label: 'Forvo', url: `https://forvo.com/word/${enc(text)}/#ja` },
  ],
};
