/**
 * Language-agnostic contracts. Every language (ko, ja, ...) ships one
 * `LanguageModule`; the UI only talks to this interface, so adding a language
 * means adding a folder under src/languages/ and registering it.
 */
import type { ComponentType } from 'react';

export type ModuleStatus = 'ready' | 'preview' | 'planned';

/** A word or phrase the user can click to hear / analyse / look up. */
export interface WordEntry {
  text: string;
  /** Meaning in Traditional Chinese. */
  gloss: string;
  /** Optional hand-written pronunciation (overrides the analyser in lists). */
  pron?: string;
  tags?: string[];
}

export interface Letter {
  id: string;
  glyph: string;
  /** Letter name, e.g. 기역 for ㄱ, or あ for a kana. */
  name?: string;
  roman: string;
  ipa?: string;
  /** Short teaching note in Traditional Chinese. */
  note?: string;
  /** Ids of letters worth contrasting (ㄱ ㄲ ㅋ). */
  related?: string[];
  /** For composite letters: what they are made of (ㅘ = ㅗ + ㅏ, ㄺ = ㄹ + ㄱ). */
  parts?: string[];
}

export interface LetterGroup {
  id: string;
  title: string;
  subtitle?: string;
  letters: Letter[];
}

/** Examples for one letter in one position (as initial, as final, ...). */
export interface LetterExampleSet {
  label: string;
  hint?: string;
  words: WordEntry[];
}

export interface RuleStep {
  ruleId: string;
  before: string;
  after: string;
  note?: string;
}

export interface Analysis {
  input: string;
  /** Surface pronunciation, written in the language's own script. */
  output: string;
  romanization?: string;
  steps: RuleStep[];
  /** Extra remarks (allowed variants, limits of the analyser). */
  notes: string[];
}

export interface RuleExample {
  text: string;
  pron: string;
  gloss?: string;
  note?: string;
}

export interface Rule {
  id: string;
  /** Display name in Chinese, e.g. 流音化. */
  name: string;
  /** Native term, e.g. 유음화. */
  native: string;
  summary: string;
  /** Rough order to learn in: 1 = first week. */
  level: 1 | 2 | 3;
  body: string[];
  table?: { head: string[]; rows: string[][] };
  examples: RuleExample[];
  /** True when the analyser applies this rule automatically. */
  automatic: boolean;
  related?: string[];
}

export interface GrammarForm {
  when: string;
  form: string;
  example?: string;
}

export interface GrammarExample {
  text: string;
  gloss: string;
}

export interface GrammarPoint {
  id: string;
  title: string;
  pattern: string;
  level: string;
  category: string;
  meaning: string;
  forms?: GrammarForm[];
  examples: GrammarExample[];
  notes?: string[];
}

/** One word in a vocabulary section; `hanja` is the source spelling (漢字). */
export interface VocabWord {
  text: string;
  hanja?: string;
  gloss?: string;
  /** Part of the word is not Sino (선생님 = 先生 + 님): skip 1-char-per-syllable checks and the quiz. */
  mixed?: boolean;
  /**
   * Reading when `text` is not already phonetic (Japanese), one segment per
   * 漢字 separated by ・: がっ・こう. Shown as the pronunciation and used as the
   * quiz answer and for per-character hints.
   */
  reading?: string;
}

/**
 * A "cue → result" rule of thumb, e.g. 注音 ㄠ → 韓文 ㅗ, with the characters
 * that show it. `pairs` / `except` are space-separated "漢字＋讀音" tokens
 * ("高고 道도"). `check` is language-specific and validated by that
 * language's tests (for Korean: which jamo slot, and the allowed jamo).
 */
export interface VocabGroup {
  cue: string;
  result: string;
  /** 3 = very reliable, 2 = most of the time, 1 = tendency only. */
  stars?: 1 | 2 | 3;
  note?: string;
  pairs?: string;
  except?: string;
  words?: VocabWord[];
  check?: { part: string; allow: string[] };
}

export interface VocabSection {
  id: string;
  title: string;
  summary: string;
  body?: string[];
  groups?: VocabGroup[];
  /** Language-specific widget shown under the body. */
  Component?: ComponentType;
  /** Render the generic "see the 漢字, guess the word" drill. */
  quiz?: boolean;
}

export interface ExternalLink {
  label: string;
  url: string;
}

export interface LanguageTool {
  id: string;
  title: string;
  description: string;
  Component: ComponentType;
}

/** A long-form topic page (history, dialects…) rendered by the language module. */
export interface Article {
  id: string;
  title: string;
  /** Native term, e.g. 두음 법칙. */
  native?: string;
  summary: string;
  Component: ComponentType<{ lang: LanguageModule }>;
}

export type Origin = 'sino' | 'loan' | 'native' | 'hybrid' | 'unknown';

/** One character of a Sino-Korean / kanji word: 學 → 학, 배울 학. */
export interface CharGloss {
  char: string;
  reading: string;
  meaning: string;
}

export interface Sense {
  pos?: string;
  text: string;
}

export interface RelatedGroup {
  title: string;
  words: WordEntry[];
}

/** Dictionary result for a clicked / typed word (may be an inflected form). */
export interface DictEntry {
  query: string;
  /** Dictionary form actually looked up (학교에서 → 학교, 먹었어요 → 먹다). */
  lemma: string;
  /** Other dictionary-form guesses the user can switch to. */
  alternatives: string[];
  origin: Origin;
  originLabel: string;
  /** Hanja / kanji spelling(s), most common first. */
  writings: string[];
  chars: CharGloss[];
  loan?: { lang: string; word: string };
  etymology?: string;
  senses: Sense[];
  /** Short meaning from the site's own word list, if any. */
  gloss?: string;
  related: RelatedGroup[];
  sources: ExternalLink[];
  /** Why parts are missing (offline, not in Wiktionary...). */
  warnings: string[];
}

export interface LanguageModule {
  code: string;
  name: string;
  nativeName: string;
  /** BCP-47 tag for speechSynthesis, e.g. ko-KR. */
  ttsLang: string;
  status: ModuleStatus;
  tagline: string;
  letterGroups: LetterGroup[];
  /** Click-a-letter examples, YouGlish-style. */
  examplesForLetter(letterId: string): LetterExampleSet[];
  words: WordEntry[];
  analyze?: (text: string) => Analysis;
  rules: Rule[];
  grammar: GrammarPoint[];
  /** Vocabulary shortcuts (e.g. 漢字音 correspondences). */
  vocab: VocabSection[];
  tools: LanguageTool[];
  /** Topic pages (專題): history, North/South differences… */
  articles: Article[];
  externalLinks(text: string): ExternalLink[];
  /** Etymology, meanings and related words; loads data lazily. */
  dictionary?: (query: string, lemma?: string) => Promise<DictEntry>;
}
