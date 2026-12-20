/**
 * German module, for learners at B2 and up: built around how words are made
 * (prefix verbs, word families, suffixes and gender, declension) rather than
 * pronunciation first. Plan and task split: docs/german-plan.md. Word data:
 * lexicon.ts (format), prefixes.ts, roots.ts; every word list registers in allWords.ts.
 */
import type { LanguageModule } from '../../core/types';
import { CONFUSABLES } from './topics/confusables';
import ConfusablesTopic from './topics/ConfusablesTopic';

const enc = encodeURIComponent;

export const german: LanguageModule = {
  code: 'de',
  name: '德文',
  nativeName: 'Deutsch',
  ttsLang: 'de-DE',
  status: 'planned',
  tagline: '給 B2 以上的學習者：前綴動詞（be-／er-／ver-／ent-、可分與不可分）、詞根與詞族、構詞與名詞的性、變格，讓相似的詞一組一組記。',
  letterGroups: [],
  examplesForLetter: () => [],
  words: [],
  rules: [],
  grammar: [],
  vocab: [],
  vocabIntro: {
    title: '背單字：用構詞背德文',
    lead: 'B2 以後的生詞，大多是「認識的詞根＋前綴或後綴」。這裡整理前綴的用法、後綴決定的詞類與名詞的性，以及英文和德文的對應，讓相似的詞一組一組記。',
    summary: '前綴的用法（be-／er-／ver-／ent-…）、後綴決定詞類與名詞的性、用英文猜德文。',
  },
  tools: [],
  articles: [
    {
      id: 'confusables',
      title: '易混淆動詞：一組一組分清楚',
      native: 'Verwechslungsgefahr',
      summary: `整理 ${CONFUSABLES.length} 組 B2 常混淆的前綴與近義動詞，抓住每組差別並附填空例句練習。`,
      Component: ConfusablesTopic,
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
