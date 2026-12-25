/**
 * German module, for learners at B2 and up: built around how words are made
 * (prefix verbs, word families, suffixes and gender, declension) rather than
 * pronunciation first; pronounce.ts reads spelling as IPA. Plan and task split: docs/german-plan.md. Word data:
 * lexicon.ts (format), prefixes.ts, roots.ts; every word list registers in allWords.ts.
 */
import type { LanguageModule } from '../../core/types';
import { germanCard } from './cards';
import { germanWordIn } from './inText';
import { germanSentences } from './sentences';
import { quizGerman } from './quiz';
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
import SynonymsTopic from './topics/SynonymsTopic';
import ConnectorsTopic from './topics/ConnectorsTopic';
import { CONNECTORS } from './topics/connectors';
import FugenTopic from './topics/FugenTopic';
import DenglischTopic from './topics/DenglischTopic';
import UmgangTopic from './topics/UmgangTopic';
import { REPLIES } from './topics/replies';
import { SYNONYM_SETS } from './topics/synonymWords';
import { analyzeGerman } from './pronounce';
import { RULES_DE } from './rules';
import { piecesOf, WordBrief, WordDetail } from './Breakdown';
import { FocusNews, FocusTalk, FocusWork } from './vocab/FocusWords';
import AffixTable from './vocab/AffixTable';
import { FOCUS } from './focus';
import { germanDictionary, germanPartsOfSpeech } from './dictionary';

const enc = encodeURIComponent;

export const german: LanguageModule = {
  code: 'de',
  name: '德文',
  nativeName: 'Deutsch',
  ttsLang: 'de-DE',
  status: 'ready',
  tagline: '給 B2 以上的學習者：前綴動詞（be-／er-／ver-／ent-、可分與不可分）、詞根與詞族、構詞與名詞的性、變格，讓相似的詞一組一組記；也整理口語怎麼接話；查一個字就看到首・根・尾的拆解、詞族和發音（IPA、重音）。',
  letterGroups: [],
  examplesForLetter: () => [],
  words: [],
  analyze: analyzeGerman,
  WordDetail,
  WordBrief,
  piecesOf,
  lookupSamples: ['Voraussetzung', 'Unabhängigkeit', 'verzögern', 'zur Verfügung stellen', 'make a decision', 'gewährleisten', 'mitkriegen', 'Kein Ding!', 'Maßnahmen', 'angekündigt', 'über|setzen', 'über+setzen', '前提', '協商', 'announce', 'Die Regierung kündigt neue Maßnahmen an.', 'Bücher', 'Kater', 'Universität'],
  lookupPlaceholder: '輸入德文單字、片語、句子，或中英文意思：Voraussetzung、前提、announce',
  dictionary: germanDictionary,
  partsOfSpeech: germanPartsOfSpeech,
  rules: RULES_DE,
  grammar: [...GRAMMAR_DECLENSION, ...GRAMMAR_GOVERNMENT],
  vocab: [
    {
      id: 'news',
      title: '新聞單字：Tagesschau、Deutsche Welle 常見的 B2～C1 詞',
      summary: `${FOCUS.filter((f) => f.area === 'news').length} 個新聞常用詞，依政治、司法、經濟、氣候等主題分組，每個字都拆成首・根・尾，附記憶路徑和例句。`,
      Component: FocusNews,
    },
    {
      id: 'work',
      title: '職場單字：應徵、合約、開會、寫信',
      summary: `${FOCUS.filter((f) => f.area === 'work').length} 個上班用得到的 B2～C1 詞，依應徵、合約、會議、信件、專案分組，一樣有拆解、記憶路徑和例句。`,
      Component: FocusWork,
    },
    {
      id: 'talk',
      title: '口語單字：聊天、吐槽、Denglisch',
      summary: `${FOCUS.filter((f) => f.area === 'talk').length} 個新聞裡看不到、說話卻天天用的字：quatschen、krass、klappen、Kohle、checken…，標出哪些粗、哪些只跟朋友說。`,
      Component: FocusTalk,
    },
    {
      id: 'affixes',
      title: '前綴後綴中文意思表',
      summary: '所有前綴和後綴的中文意思一覽，點一個就列出用到它的單字，新聞和職場的詞排前面。',
      Component: AffixTable,
    },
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
    lead: 'B2 以後的生詞，大多是「認識的詞根＋前綴或後綴」。先從新聞和職場單字開始，每個字都拆開來記；聊天會用到的在口語單字。這裡整理前綴的用法、後綴決定的詞類與名詞的性，以及英文和德文的對應，讓相似的詞一組一組記。',
    summary: '新聞與職場的 B2～C1 單字和口語單字（附拆解與記憶路徑）、前綴的用法（be-／er-／ver-／ent-…）、後綴決定詞類與名詞的性、用英文猜德文。',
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
      id: 'fugen-s',
      title: '複合名詞：中間什麼時候加 s',
      native: 'Fugen-s',
      group: '構詞',
      summary: 'Arbeitsplatz 有 s、Haustür 沒有：照順序問幾題就知道。',
      Component: FugenTopic,
    },
    {
      id: 'root-matrix',
      title: '詞根矩陣：一個詞根，一整排前綴動詞',
      native: 'Wortfamilien',
      group: '構詞',
      summary: '30 個高頻詞根配上前綴，看整個家族，也能依前綴橫著看。',
      Component: RootMatrixTopic,
    },
    {
      id: 'two-way',
      title: '兩用前綴：重音決定可不可分',
      native: 'trennbar oder untrennbar',
      group: '構詞',
      summary: 'über-、um-、durch-、unter-：17 組同拼法的對照和聽重音練習。',
      Component: TwoWayTopic,
    },
    {
      id: 'ablaut',
      title: '母音交替名詞：Zug、Stand、Fall 一整族',
      native: 'Ablaut',
      group: '構詞',
      summary: '19 個強變化動詞和它們的名詞：ziehen → Zug → Anzug、Umzug。',
      Component: AblautTopic,
    },
    {
      id: 'connectors',
      title: '連接詞：jedoch、dennoch、hingegen 怎麼分',
      native: 'Konnektoren',
      group: '容易搞混',
      summary: `新聞和書面德文的 ${CONNECTORS.length} 個連接詞與介系詞：差在哪、動詞放哪裡、接第幾格。`,
      Component: ConnectorsTopic,
    },
    {
      id: 'confusables',
      title: '易混淆動詞：一組一組分清楚',
      native: 'Verwechslungsgefahr',
      group: '容易搞混',
      summary: `${CONFUSABLES.length} 組 B2 常混淆的前綴與近義動詞，附填空練習。`,
      Component: ConfusablesTopic,
    },
    {
      id: 'synonyms',
      title: '近義詞：verzögern、sich verspäten、verschieben 怎麼分',
      native: 'Synonyme',
      group: '容易搞混',
      summary: `新聞和職場常見的 ${SYNONYM_SETS.length} 組近義詞，每組一句話講怎麼分。`,
      Component: SynonymsTopic,
    },
    {
      id: 'umgangssprache',
      title: '口語德文：怎麼接話、聽出被吞掉的字',
      native: 'Umgangssprache',
      group: '口語',
      summary: `${REPLIES.length} 句接話、doch 和 mal 等語氣詞，以及 haste、nix、aufm 這些縮短的字。`,
      Component: UmgangTopic,
    },
    {
      id: 'denglisch',
      title: 'Denglisch：英文進了德文以後',
      native: 'Denglisch',
      group: '口語',
      summary: 'gecheckt、recycelt 怎麼變化，das Meeting、der Job 的性怎麼猜。',
      Component: DenglischTopic,
    },
    {
      id: 'verb-prep',
      title: '動詞＋介系詞：sich freuen auf 還是 über',
      native: 'Verben mit Präpositionen',
      group: '固定搭配',
      summary: 'B1～B2 的常用搭配，依介系詞的傾向分組，附三種練習。',
      Component: VerbPrepTopic,
    },
    {
      id: 'nvv',
      title: 'Nomen-Verb-Verbindungen：名詞＋功能動詞',
      native: 'Funktionsverbgefüge',
      group: '固定搭配',
      summary: '48 組 B2～C1 的名詞＋功能動詞，附單一動詞對照。',
      Component: NvvTopic,
    },
  ],
  // Word cards from the lists in allWords.ts, with their breakdown.
  cardFor: germanCard,
  wordIn: germanWordIn,
  sentences: germanSentences,
  quiz: quizGerman,
  externalLinks: (text) => [
    { label: 'YouGlish', url: `https://youglish.com/pronounce/${enc(text)}/german` },
    { label: 'DWDS', url: `https://www.dwds.de/wb/${enc(text)}` },
    { label: 'Duden', url: `https://www.duden.de/suchen/dudenonline/${enc(text)}` },
    { label: 'Wiktionary', url: `https://de.wiktionary.org/wiki/${enc(text)}` },
    { label: 'Verbformen', url: `https://www.verbformen.de/?w=${enc(text)}` },
    { label: 'Forvo', url: `https://forvo.com/word/${enc(text)}/#de` },
  ],
};
