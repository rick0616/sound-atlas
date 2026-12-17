import type { LanguageModule } from '../../core/types';
import { analyzeKorean } from './pronounce';
import { explainKorean, grammarInKorean, setHanjaLookup } from './morph';
import { LETTER_GROUPS, examplesForLetter } from './jamo';
import { WORDS } from './words';
import { RULES } from './rules';
import { GRAMMAR } from './grammar';
import { VOCAB } from './vocab';
import ParticleHelper from './ParticleHelper';
import NorthSouth from './topics/NorthSouth';
import History from './topics/History';
import SinoKorean from './topics/SinoKorean';
import Fillers from './topics/FillersTopic';
import SpeechLevels from './topics/SpeechLevelsTopic';
import Reduplicated from './topics/ReduplicatedTopic';
import Dialects from './topics/DialectsTopic';
import Idioms from '../shared/IdiomsTopic';
import FalseFriends from '../shared/FalseFriendsTopic';
import GrammarCompare from '../shared/GrammarCompareTopic';
import SoundCompare from '../shared/SoundCompareTopic';
import { koreanDictionary, loadHanja } from './dictionary';

const enc = encodeURIComponent;

export const korean: LanguageModule = {
  code: 'ko',
  name: '韓文',
  nativeName: '한국어',
  ttsLang: 'ko-KR',
  status: 'ready',
  tagline: '40 個字母、收音與雙收音、音變規則、發音查詢、漢字詞速記、文法，以及逐字解釋的 K-pop 歌詞。',
  letterGroups: LETTER_GROUPS,
  examplesForLetter,
  words: WORDS,
  analyze: analyzeKorean,
  lookupSamples: ['읽는다', '신라', '같이', '좋아요', '국물', '할 수 있다', '색연필', '감사합니다', '없어요', '맛있어요'],
  lookupPlaceholder: '輸入韓文單字或句子，例如 읽는다、할 수 있어요',
  explain: explainKorean,
  grammarIn: grammarInKorean,
  dictionary: koreanDictionary,
  partsOfSpeech: async (lemma) => {
    const e = await koreanDictionary(lemma, lemma);
    if (!e.pos && e.warnings.some((w) => /連不上 Wiktionary|Wiktionary 讀取失敗/.test(w))) throw new Error('offline'); // try again later
    return e.pos ?? [];
  },
  loadExplainData: () => loadHanja().then((h) => setHanjaLookup((w) => h.words.get(w)?.[0])),
  rules: RULES,
  grammar: GRAMMAR,
  vocab: VOCAB,
  tools: [
    {
      id: 'particles',
      title: '助詞選擇器',
      description: '依名詞有沒有收音，自動選 은/는、이/가、을/를、(으)로…',
      Component: ParticleHelper,
    },
  ],
  articles: [
    {
      id: 'north-south',
      title: '南北韓差異',
      native: '남북한 언어 차이',
      summary: '頭音法則（로동／노동、력사／역사）、사이시옷、-여／-어、字母名稱與順序、外來語、詞彙與語調。附北→南轉換器。',
      Component: NorthSouth,
    },
    {
      id: 'history',
      title: '韓語發音史',
      native: '국어 음운사',
      summary: '訓民正音、消失的字母（ㆍ ㅿ ㅸ）、中世韓語的聲調，以及 ㅂ 不規則、햅쌀、암탉 這些「化石」從哪來。',
      Component: History,
    },
    {
      id: 'sino-korean',
      title: '漢字音與中古漢語',
      native: '한자음과 중고 한어',
      summary: '韓國漢字音和中古漢語、日語音讀、台語文讀、粵語的對應：-t → ㄹ、-m 保留、見組不顎化、疑母脫落…附擬音與查字。',
      Component: SinoKorean,
    },
    {
      id: 'idioms',
      title: '中日韓四字成語',
      native: '사자성어',
      summary: '同一個成語在中、韓、日怎麼說：三國通用、字面不同、意思不同的「假朋友」、某國特有。附逐字讀音對照。',
      Component: Idioms,
    },
    {
      id: 'fillers',
      title: '口語填充詞與連接詞',
      native: '담화표지 · 접속부사',
      summary: '韓國人聊天、看韓劇和綜藝天天聽到的語氣詞、緩衝詞與連接詞：근데、그니까、막、약간、있잖아、어쨌든、진짜…附書面／口語縮約、語氣差異、實際發音與例句。',
      Component: Fillers,
    },
    {
      id: 'speech-levels',
      title: '半語與敬語使用時機',
      native: '반말 · 존댓말 · 높임법',
      summary: '什麼時候用 합니다／해요／반말？怎麼切換半語（말 놓기）、何時加 -(으)시- 與敬語詞彙（드시다、주무시다、계시다），以及職場、長輩、同齡、陌生人與網路留言的實戰判斷與地雷。',
      Component: SpeechLevels,
    },
    {
      id: 'reduplicated',
      title: '疊字形容詞與擬態詞',
      native: '첩어 형용사 · 의태어',
      summary: '韓文最傳神的感官疊字：바삭바삭하다、쫄깃쫄깃하다、촉촉하다、말랑말랑하다、울퉁불퉁하다、알록달록하다、두근두근하다…從母音陰陽調和、子音三階強弱到吃播口感、觸感、視覺與情緒一次掌握。',
      Component: Reduplicated,
    },
    {
      id: 'dialects',
      title: '南韓各地區方言與腔調',
      native: '사투리 · 지역 방언',
      summary: '首爾、慶尚（釜山・大邱）、全羅、忠清、江原與濟州語六大方言區：中世聲調、-나/-노 疑問分工、招牌語尾（-유、-잉、-드래요、-마씸）、同句六區對照與方言假朋友。',
      Component: Dialects,
    },
    {
      id: 'false-friends',
      title: '日韓同形異義漢字詞',
      native: '동형이의어 · 同形異義語',
      summary: '收錄 56 組日韓漢字詞差異：同形異義（工夫、大丈夫、愛人、點心）、部分重疊（氣分、適當、自慢）、同義不同詞（勉強／공부、手紙／편지）與日韓相同但中文不同的常見地雷（新聞、汽車、暗算）。',
      Component: FalseFriends,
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
    { label: 'YouGlish', url: `https://youglish.com/pronounce/${enc(text)}/korean` },
    { label: 'Naver 辭典', url: `https://korean.dict.naver.com/kozhdict/#/search?query=${enc(text)}` },
    { label: 'Forvo', url: `https://forvo.com/word/${enc(text)}/#ko` },
    { label: 'Wiktionary', url: `https://en.wiktionary.org/wiki/${enc(text)}#Korean` },
  ],
};
