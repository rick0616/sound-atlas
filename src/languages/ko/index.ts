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
      group: '歷史與地區',
      summary: '頭音法則、사이시옷、字母順序、詞彙與語調，附北→南轉換器。',
      Component: NorthSouth,
    },
    {
      id: 'history',
      title: '韓語發音史',
      native: '국어 음운사',
      group: '歷史與地區',
      summary: '消失的字母和聲調，以及 ㅂ 不規則、햅쌀、암탉 這些化石從哪來。',
      Component: History,
    },
    {
      id: 'sino-korean',
      title: '漢字音與中古漢語',
      native: '한자음과 중고 한어',
      group: '歷史與地區',
      summary: '和中古漢語、日語、台語、粵語的對應，附擬音與查字。',
      Component: SinoKorean,
    },
    {
      id: 'dialects',
      title: '南韓各地區方言與腔調',
      native: '사투리 · 지역 방언',
      group: '歷史與地區',
      summary: '六大方言區的聲調和招牌語尾，同一句話六區對照。',
      Component: Dialects,
    },
    {
      id: 'idioms',
      title: '中日韓四字成語',
      native: '사자성어',
      group: '詞彙',
      summary: '三國通用、字面不同、意思不同和某國特有的成語。',
      Component: Idioms,
    },
    {
      id: 'reduplicated',
      title: '疊字形容詞與擬態詞',
      native: '첩어 형용사 · 의태어',
      group: '詞彙',
      summary: '바삭바삭、쫄깃쫄깃、말랑말랑：口感、觸感、樣子和情緒。',
      Component: Reduplicated,
    },
    {
      id: 'fillers',
      title: '口語填充詞與連接詞',
      native: '담화표지 · 접속부사',
      group: '口語與敬語',
      summary: '근데、그니까、막、약간、있잖아：聊天和韓劇天天聽到的詞。',
      Component: Fillers,
    },
    {
      id: 'speech-levels',
      title: '半語與敬語使用時機',
      native: '반말 · 존댓말 · 높임법',
      group: '口語與敬語',
      summary: '什麼時候用 합니다、해요、반말，怎麼改說半語，何時加 -(으)시-。',
      Component: SpeechLevels,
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
    { label: 'YouGlish', url: `https://youglish.com/pronounce/${enc(text)}/korean` },
    { label: 'Naver 辭典', url: `https://korean.dict.naver.com/kozhdict/#/search?query=${enc(text)}` },
    { label: 'Forvo', url: `https://forvo.com/word/${enc(text)}/#ko` },
    { label: 'Wiktionary', url: `https://en.wiktionary.org/wiki/${enc(text)}#Korean` },
  ],
};
