import type { LanguageModule } from '../../core/types';
import { analyzeKorean } from './pronounce';
import { explainKorean, grammarInKorean } from './morph';
import { LETTER_GROUPS, examplesForLetter } from './jamo';
import { WORDS } from './words';
import { RULES } from './rules';
import { GRAMMAR } from './grammar';
import ParticleHelper from './ParticleHelper';

const enc = encodeURIComponent;

export const korean: LanguageModule = {
  code: 'ko',
  name: '韓文',
  nativeName: '한국어',
  ttsLang: 'ko-KR',
  status: 'ready',
  tagline: '40 個字母、收音與雙收音、音變規則、發音查詢、文法，以及逐字解釋的 K-pop 歌詞。',
  letterGroups: LETTER_GROUPS,
  examplesForLetter,
  words: WORDS,
  analyze: analyzeKorean,
  explain: explainKorean,
  grammarIn: grammarInKorean,
  rules: RULES,
  grammar: GRAMMAR,
  tools: [
    {
      id: 'particles',
      title: '助詞選擇器',
      description: '依名詞有沒有收音，自動選 은/는、이/가、을/를、(으)로…',
      Component: ParticleHelper,
    },
  ],
  externalLinks: (text) => [
    { label: 'YouGlish', url: `https://youglish.com/pronounce/${enc(text)}/korean` },
    { label: 'Naver 辭典', url: `https://korean.dict.naver.com/kozhdict/#/search?query=${enc(text)}` },
    { label: 'Forvo', url: `https://forvo.com/word/${enc(text)}/#ko` },
    { label: 'Wiktionary', url: `https://en.wiktionary.org/wiki/${enc(text)}#Korean` },
  ],
};
