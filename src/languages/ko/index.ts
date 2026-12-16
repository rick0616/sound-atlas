import type { LanguageModule } from '../../core/types';
import { analyzeKorean } from './pronounce';
import { explainKorean, grammarInKorean } from './morph';
import { LETTER_GROUPS, examplesForLetter } from './jamo';
import { WORDS } from './words';
import { RULES } from './rules';
import { GRAMMAR } from './grammar';
import { VOCAB } from './vocab';
import ParticleHelper from './ParticleHelper';
import NorthSouth from './topics/NorthSouth';
import History from './topics/History';
import SinoKorean from './topics/SinoKorean';
import { koreanDictionary } from './dictionary';

const enc = encodeURIComponent;

export const korean: LanguageModule = {
  code: 'ko',
  name: '韓文',
  nativeName: '한국어',
  ttsLang: 'ko-KR',
  status: 'ready',
  tagline: '40 個字母、收音與雙收音、音變規則、發音查詢、漢字詞速記與文法，以及逐字解釋的 K-pop 歌詞。',
  letterGroups: LETTER_GROUPS,
  examplesForLetter,
  words: WORDS,
  analyze: analyzeKorean,
  dictionary: koreanDictionary,
  explain: explainKorean,
  grammarIn: grammarInKorean,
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
  ],
  externalLinks: (text) => [
    { label: 'YouGlish', url: `https://youglish.com/pronounce/${enc(text)}/korean` },
    { label: 'Naver 辭典', url: `https://korean.dict.naver.com/kozhdict/#/search?query=${enc(text)}` },
    { label: 'Forvo', url: `https://forvo.com/word/${enc(text)}/#ko` },
    { label: 'Wiktionary', url: `https://en.wiktionary.org/wiki/${enc(text)}#Korean` },
  ],
};
