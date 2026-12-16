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
  /** Sentence or lyric line the word was clicked in (example sentence for cards). */
  context?: string;
  /** Where `context` comes from, e.g. "NMIXX – 노래 제목". */
  source?: string;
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

/** One piece of a word: 사랑했어 = 사랑하 (stem) + 았어 (ending). */
export interface MorphPart {
  text: string;
  role: 'stem' | 'particle' | 'ending' | 'contraction';
  /** What the piece does, in Traditional Chinese. */
  label: string;
  /** Grammar point that explains this piece. */
  grammarId?: string;
}

/** Best-effort "what is this word" for a surface form found in running text. */
export interface WordExplanation {
  surface: string;
  /** Dictionary form, e.g. 사랑하다 for 사랑했어. */
  lemma: string;
  gloss?: string;
  /** 名詞 / 動詞 / 形容詞 / 副詞 / 代名詞 ... */
  pos?: string;
  parts: MorphPart[];
  /** 'dict': stem found in the built-in dictionary; 'guess': split by pattern only. */
  confidence: 'dict' | 'guess';
  /** Words written together without a space (보고싶어 = 보고 + 싶어). */
  segments?: WordExplanation[];
}

/** A grammar point spotted in a sentence (may span several words). */
export interface GrammarHit {
  grammarId: string;
  /** The words that triggered it, e.g. "보고 싶어". */
  match: string;
}

export interface LanguageTool {
  id: string;
  title: string;
  description: string;
  Component: ComponentType;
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
  /** Split a word from real text (lyrics) into stem + particles/endings, best guess first. */
  explain?: (word: string) => WordExplanation[];
  /** Grammar points used in a sentence (lyrics line). */
  grammarIn?: (sentence: string) => GrammarHit[];
  rules: Rule[];
  grammar: GrammarPoint[];
  tools: LanguageTool[];
  externalLinks(text: string): ExternalLink[];
}
