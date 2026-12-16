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
  tools: LanguageTool[];
  /** Topic pages (專題): history, North/South differences… */
  articles: Article[];
  externalLinks(text: string): ExternalLink[];
}
