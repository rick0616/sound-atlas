/**
 * German module, for learners at B2 and up: built around how words are made
 * (prefix verbs, word families, suffixes and gender, declension) rather than
 * pronunciation first; pronounce.ts reads spelling as IPA. Plan and task split: docs/german-plan.md. Word data:
 * lexicon.ts (format), prefixes.ts, roots.ts; every word list registers in allWords.ts.
 */
import type { LanguageModule } from '../../core/types';
import { ContrastMap, InseparableMap, SeparableMap } from './vocab/PrefixMap';
import RootMatrixTopic from './topics/RootMatrixTopic';
import { CONFUSABLES } from './topics/confusables';
import ConfusablesTopic from './topics/ConfusablesTopic';
import TwoWayTopic from './topics/TwoWayTopic';
import AblautTopic from './topics/AblautTopic';
import { SUFFIX_SECTIONS } from './vocab/Suffixes';
import PrefixTool from './tools/PrefixTool';
import VerbPrepTopic from './topics/VerbPrepTopic';
import DeclensionTool from './tools/DeclensionTool';
import GenderTool from './tools/GenderTool';
import { GRAMMAR_DECLENSION } from './grammar/declension';
import { GRAMMAR_GOVERNMENT } from './grammar/government';
import { ENGLISH_SECTIONS } from './vocab/English';
import NvvTopic from './topics/NvvTopic';
import { analyzeGerman } from './pronounce';
import { RULES_DE } from './rules';
import { germanDictionary, germanPartsOfSpeech } from './dictionary';

const enc = encodeURIComponent;

export const german: LanguageModule = {
  code: 'de',
  name: '德文',
  nativeName: 'Deutsch',
  ttsLang: 'de-DE',
  status: 'ready',
  tagline: '給 B2 以上的學習者：前綴動詞（be-／er-／ver-／ent-、可分與不可分）、詞根與詞族、構詞與名詞的性、變格，讓相似的詞一組一組記；也能查發音（IPA、長短母音與重音）。',
  letterGroups: [],
  examplesForLetter: () => [],
  words: [],
  analyze: analyzeGerman,
  dictionary: germanDictionary,
  partsOfSpeech: germanPartsOfSpeech,
  lookupSamples: ['Tag', 'Tage', 'Stadt', 'König', 'Kirche', 'Bücher', 'verstehen', 'ankommen', 'über|setzen', 'über+setzen', 'beobachten', 'Universität', 'elektrisch', 'Ich verstehe das nicht.'],
  lookupPlaceholder: '輸入德文，例如 Tag、verstehen、Universität；兩用前綴可用 | 標可分、+ 標不可分（über|setzen、über+setzen）',
  rules: RULES_DE,
  grammar: [...GRAMMAR_DECLENSION, ...GRAMMAR_GOVERNMENT],
  vocab: [
    {
      id: 'inseparable',
      title: '不可分前綴：be-、er-、ver-、ent-、zer-…',
      summary: '整理七個不可分前綴的常見用法與傾向，標出可靠度星等、原說法轉換與例外。',
      Component: InseparableMap,
    },
    {
      id: 'er-ver-be',
      title: '對比：er- 和 ver-、be- 和介系詞',
      summary: '把最容易搞混的前綴並排對照：做到／做錯、死法／缺什麼而死、及物化／介系詞與封閉／揭開。',
      Component: ContrastMap,
    },
    {
      id: 'separable',
      title: '可分前綴：從空間到抽象',
      summary: '用延伸鏈看懂 12 個常見可分前綴，怎麼從具體的空間方向演變成抽象動詞義。',
      Component: SeparableMap,
    },
    ...SUFFIX_SECTIONS,
    ...ENGLISH_SECTIONS,
  ],
  vocabIntro: {
    title: '背單字：用構詞背德文',
    lead: 'B2 以後的生詞，大多是「認識的詞根＋前綴或後綴」。這裡整理前綴的用法、後綴決定的詞類與名詞的性，以及英文和德文的對應，讓相似的詞一組一組記。',
    summary: '前綴的用法（be-／er-／ver-／ent-…）、後綴決定詞類與名詞的性、用英文猜德文。',
  },
  tools: [
    {
      id: 'prefix-split',
      title: '前綴拆解器',
      description: '輸入德文動詞原形，拆出可分／不可分前綴、重音與三態（Stammformen）、zu 不定式，並列出同詞族動詞。',
      Component: PrefixTool,
    },
    {
      id: 'declension',
      title: '變格表',
      description: '輸入或選取名詞、冠詞與形容詞，一次列出四格單複數並標出訊號詞尾，附詞尾填空練習。',
      Component: DeclensionTool,
    },
    {
      id: 'gender',
      title: '名詞性別預測',
      description: '輸入名詞，看後綴規則或複合詞的最後一個詞預測 der／die／das、這條規則在字典裡有多準與有哪些例外，再對照字典的答案與複數。',
      Component: GenderTool,
    },
  ],
  articles: [
    {
      id: 'root-matrix',
      title: '詞根矩陣：一個詞根，一整排前綴動詞',
      native: 'Wortfamilien',
      summary: '30 個高頻德文詞根 × 前綴動詞，可依詞根看整個家族，也能依前綴跨詞根看出用法規律。',
      Component: RootMatrixTopic,
    },
    {
      id: 'confusables',
      title: '易混淆動詞：一組一組分清楚',
      native: 'Verwechslungsgefahr',
      summary: `整理 ${CONFUSABLES.length} 組 B2 常混淆的前綴與近義動詞，抓住每組差別並附填空例句練習。`,
      Component: ConfusablesTopic,
    },
    {
      id: 'two-way',
      title: '兩用前綴：重音決定可不可分',
      native: 'trennbar oder untrennbar',
      summary: 'über-、um-、durch-、unter- 等兩用前綴靠重音區分可分與不可分：17 組同拼法對照、只能一種用法的動詞，以及聽重音練習。',
      Component: TwoWayTopic,
    },
    {
      id: 'ablaut',
      title: '母音交替名詞：Zug、Stand、Fall 一整族',
      native: 'Ablaut',
      summary: '19 個強變化動詞的母音交替名詞詞族，從 ziehen → Zug → Anzug、Bezug、Umzug 一次串起動詞與名詞，並標出意思已分開的陷阱。',
      Component: AblautTopic,
    },
    {
      id: 'verb-prep',
      title: '動詞＋介系詞：sich freuen auf 還是 über',
      native: 'Verben mit Präpositionen',
      summary: '依介系詞的傾向分組記憶 B1～B2 常用搭配，附易混對照、da-／wo- 複合詞與三種互動練習。',
      Component: VerbPrepTopic,
    },
    {
      id: 'nvv',
      title: 'Nomen-Verb-Verbindungen：名詞＋功能動詞',
      native: 'Funktionsverbgefüge',
      summary: '整理 48 組 B2～C1 常用名詞＋功能動詞固定搭配（zur Verfügung stellen、in Betracht ziehen…），依功能動詞分組並附單一動詞對照與選擇題練習。',
      Component: NvvTopic,
    },
  ],
  externalLinks: (text) => [
    { label: 'YouGlish', url: `https://youglish.com/pronounce/${enc(text)}/german` },
    { label: 'DWDS', url: `https://www.dwds.de/wb/${enc(text)}` },
    { label: 'Duden', url: `https://www.duden.de/suchen/dudenonline/${enc(text)}` },
    { label: 'Wiktionary', url: `https://de.wiktionary.org/wiki/${enc(text)}` },
    { label: 'Verbformen', url: `https://www.verbformen.de/?w=${enc(text)}` },
    { label: 'Forvo', url: `https://forvo.com/word/${enc(text)}/#de` },
  ],
};
