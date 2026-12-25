/**
 * Language-agnostic contracts. Every language (ko, ja, ...) ships one
 * `LanguageModule`; the UI only talks to this interface, so adding a language
 * means adding a folder under src/languages/ and registering it.
 */
import type { ComponentType, ReactNode } from 'react';

export type ModuleStatus = 'ready' | 'preview' | 'planned';

/** A word or phrase the user can click to hear / analyse / look up. */
export interface WordEntry {
  text: string;
  /** Meaning in Traditional Chinese. */
  gloss: string;
  /** Meaning in English, shown beside `gloss` where the language is close to it (German). */
  en?: string;
  /** Optional hand-written pronunciation (overrides the analyser in lists). */
  pron?: string;
  /** What to speak when it differs from `text`: German nouns with their article (die Erfahrung). */
  say?: string;
  /** Short label that tells it from another word with the same `text` and `say`: übersetzen 可分 (擺渡) / 不可分 (翻譯). */
  sense?: string;
  /** How the word is built, one line, kept on cards; words from a dictionary, whose lists have no `CardInfo`. */
  etymology?: string;
  tags?: string[];
  /** Sentence or lyric line the word was clicked in (example sentence for cards). */
  context?: string;
  /** What `context` means in Chinese. */
  translation?: string;
  /** The word as it stands in `context`, when `text` is its dictionary form. */
  form?: string;
  /** Where `context` comes from, e.g. "NMIXX – 노래 제목". */
  source?: string;
  /** The word as read in `context`, when the page worked that out (Japanese lyrics). */
  explain?: WordExplanation;
}

/** What a word tapped in a sentence is there (`LanguageModule.wordIn`), and the other words it could be a form of. */
export interface TappedWord {
  word: WordEntry;
  others: WordEntry[];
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
  /** One or two lines shown under the title: how to read the chart. */
  note?: string;
  letters: Letter[];
  /** Lay the letters out as a chart (五十音: rows 行 × columns 段) instead of a flowing grid. */
  table?: LetterTable;
}

export interface LetterTableHead {
  label: string;
  /** Small line under the label, e.g. the consonant k for か行. */
  sub?: string;
}

export interface LetterTable {
  cols: LetterTableHead[];
  /** `cells` holds letter ids from the group, one per column; null is an empty slot (や行 has no yi/ye). */
  rows: (LetterTableHead & { cells: (string | null)[] })[];
  /** Ids whose romanization breaks the row's consonant + column's vowel pattern (し shi, not si). */
  irregular?: string[];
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
  /**
   * IPA, for scripts that cannot show every sound change: Japanese kana
   * write ん the same before p and k, but it is [m] in さんぽ and [ŋ] in てんき.
   */
  phonetic?: string;
  /** Characters the analyser cannot read (漢字 typed into the Japanese analyser). */
  unread?: string;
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
  /** Extra illustration shown under the body (e.g. pitch drawings). */
  Component?: ComponentType<{ lang: LanguageModule }>;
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

/** A long-form topic page (history, dialects…) rendered by the language module. */
export interface Article {
  id: string;
  title: string;
  /** Native term, e.g. 두음 법칙. */
  native?: string;
  /** Heading it stands under in the list of topics, e.g. 詞彙. */
  group: string;
  /** One line for the list of topics; the page itself starts with its own introduction. */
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

/** What a language's own word lists know about a word, for its card (`LanguageModule.cardFor`). */
export interface CardInfo {
  /** Dictionary form. */
  lemma: string;
  /** Shown and spoken instead of `lemma` (die Erfahrung, sich freuen auf). */
  say?: string;
  sense?: string;
  /** Given to `analyze` instead of `lemma` where the spelling has two readings: über|setzen, über+setzen. */
  spelled?: string;
  /** Parts of speech in Chinese. */
  pos: string[];
  /** How the word is built or otherwise written: ver·stehen. */
  writing?: string;
  /** Words of the same family. */
  related: string[];
  /** Meaning, for words added without one. */
  meaning: string;
  /** The same in English; looked up for every card shown, not kept on it. */
  en?: string;
  /** Which word of the lists it is, for its lookup page (`lemma=`) and `WordBrief`. */
  id?: string;
  /** How the word is built with the meaning of each piece, on one line. */
  etymology?: string;
  /** The site's own example sentence. */
  example?: CardExample;
  /** What the word is about, for sorting cards: 政治與選舉. */
  topics?: string[];
}

/** An example sentence of the site's or a dictionary's; `form` is the word as it stands there (Maßnahmen). */
export interface CardExample {
  text: string;
  /** '' when there is none. */
  translation: string;
  form?: string;
}

/** Dictionary result for a clicked / typed word (may be an inflected form). */
export interface DictEntry {
  query: string;
  /** Dictionary form actually looked up (학교에서 → 학교, 먹었어요 → 먹다). */
  lemma: string;
  /** Reading of `lemma` in the language's phonetic script, when it is not phonetic itself (学校 → がっこう). */
  reading?: string;
  /** Other dictionary-form guesses the user can switch to. */
  alternatives: string[];
  origin: Origin;
  originLabel: string;
  /** Hanja / kanji spelling(s), most common first. */
  writings: string[];
  /** Heading for `writings` (default: 同音漢字詞, for Korean homophones). */
  writingsLabel?: string;
  chars: CharGloss[];
  /** Show `chars` whatever the origin (Japanese 和語 are written in 漢字 too). Default: Sino words only. */
  showChars?: boolean;
  loan?: { lang: string; word: string };
  etymology?: string;
  senses: Sense[];
  /** Heading for `senses` (default: 釋義（英文 Wiktionary）). */
  sensesLabel?: string;
  /** Short meaning from the site's own word list, if any. */
  gloss?: string;
  /** Shown and spoken on a card instead of `lemma`: der Kater. */
  say?: string;
  /** How the word is built, one line, kept on cards as its etymology. */
  built?: string;
  /** An example sentence for cards whose word was not clicked in one. */
  example?: CardExample;
  /** Pronunciation the dictionary gives, kept on cards in place of the analyser's. */
  pron?: string;
  /** Parts of speech of `lemma` in Chinese (名詞, 動詞, な形容詞…), most likely first. */
  pos?: string[];
  /** Grammar at a glance, one line each: German 名詞 der Tag · des Tages · die Tage, 三態 verstehen – verstand – hat verstanden. */
  facts?: { label: string; text: string; note?: string }[];
  related: RelatedGroup[];
  /** Pages of this site in another language: the Korean 漢字語 for a Japanese 漢語. */
  see?: { label: string; text: string; to: string }[];
  sources: ExternalLink[];
  /** Why parts are missing (offline, not in Wiktionary...). */
  warnings: string[];
}

/**
 * Pitch accent of one dictionary word (Japanese 箸 はし [1]). `patterns` has one
 * H/L per mora of `reading` plus one for a following particle (箸が HLL).
 */
export interface PitchCandidate {
  /** Most common spelling, e.g. 箸. */
  written: string;
  /** All spellings, most common first. */
  spellings: string[];
  /** Reading in the language's phonetic script (hiragana). */
  reading: string;
  /** `reading` split into morae (きょ・う). */
  morae: string[];
  /** Accent numbers, most common first: the mora after which the pitch falls, 0 = no fall. */
  accents: number[];
  /** H/L per mora + particle, one per accent. */
  patterns: string[];
  /** 平板 / 頭高 / 中高 / 尾高, one per accent. */
  types: string[];
  /** Part of speech in Chinese (名詞, 動詞, な形容詞…). */
  pos?: string;
}

export interface WordDetailProps {
  lang: LanguageModule;
  /** As typed or clicked: may be inflected, or a Chinese or English meaning. */
  query: string;
  /** Picks one word when several fit (`CardInfo.id`). */
  id?: string;
  /** Called when the reader picks another word; absent in the drawer. */
  onPick?: (id: string) => void;
  /** The sentence the word was clicked in. */
  context?: { sentence?: string; translation?: string; source?: string };
  /** The query is several words, not one word with its article. */
  phrase?: boolean;
  /** The page's own parts on the query as a text of this language (pronunciation, links): left out when it is only a meaning. */
  children?: ReactNode;
}

/** What 填空 (core/quiz.ts) has to know about a language. */
export interface QuizLang {
  /** Letters offered beside the answer field, for keyboards without them. */
  keys?: string[];
  /** Spelling to compare by, where one letter can be typed as others: ä as ae. */
  plain?(text: string): string;
  /** What may stand before the word and be left out of an answer: an article, sich. */
  lead?: RegExp;
  /** A card's meaning without the parts that give the word away: 複數 Erfahrungen. */
  hint?(meaning: string): string;
  /** The card's word as it stands in a sentence. */
  formIn?(card: QuizWord, sentence: string): string | undefined;
  /** How an answer is read, where that may be typed instead: 行きます → いきます. */
  readings?(answer: string, card: { lemma: string; pron: string }): string[];
  /** Are both forms of one word? Tells another word from a slip; undefined when `typed` is no word. */
  sameWord?(typed: string, answer: string): boolean | undefined;
  /** Gender and plural to ask for; undefined for other words and nouns nothing is known about. */
  noun?(card: QuizWord): NounForms | undefined;
  /** Load what `formIn`, `sameWord` and `noun` look up for words outside the site's lists. */
  load?(): Promise<unknown>;
}

/** The parts of a card that name its word. */
export type QuizWord = { lemma: string; say?: string; sense?: string; meaning: string; pos?: string };

export interface NounForms {
  /** The noun as asked, without its article. */
  text: string;
  /** Articles that are right: das; der and das for Joghurt. */
  articles: string[];
  /** Plurals that are right; '' when it may have none. */
  plurals: string[];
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
  /** Words offered on the empty lookup page, and its input placeholder. */
  lookupSamples?: string[];
  lookupPlaceholder?: string;
  /** Split a word from real text (lyrics) into stem + particles/endings, best guess first. */
  explain?: (word: string) => WordExplanation[];
  /** Grammar points used in a sentence (lyrics line). */
  grammarIn?: (sentence: string) => GrammarHit[];
  rules: Rule[];
  grammar: GrammarPoint[];
  /** Vocabulary shortcuts (e.g. 漢字音 correspondences). */
  vocab: VocabSection[];
  /** Heading and intro of the 背單字 page, and its line on the language home; default: guess from Chinese. */
  vocabIntro?: { title: string; lead: string; summary: string };
  tools: LanguageTool[];
  /** Topic pages (專題): history, North/South differences… */
  articles: Article[];
  externalLinks(text: string): ExternalLink[];
  /** How the word is built, shown on the lookup page and, shorter (`WordBrief`), in the drawer and on cards. `id`: `CardInfo.id`; a word without one is read from `etymology`. */
  WordDetail?: ComponentType<WordDetailProps>;
  WordBrief?: ComponentType<{ id?: string; etymology?: string }>;
  /** The pieces of that word that can have a line of the learner's own (core/pieceMemos.ts). */
  piecesOf?(word: { id?: string; etymology?: string }): { id: string; piece: string }[];
  /** Etymology, meanings and related words; loads data lazily. */
  dictionary?: (query: string, lemma?: string) => Promise<DictEntry>;
  /**
   * Card details from the site's own word lists (German), undefined for a word they
   * do not have or cannot tell apart. `text` may be inflected, or a `CardInfo.id`. With it a language collects cards even
   * without `analyze` or `dictionary`.
   */
  cardFor?: (word: WordEntry) => CardInfo | undefined;
  /**
   * The word behind a form tapped in a sentence, from data too large to load with the page:
   * for a language whose words are not explained otherwise (`explain`). Undefined when it is not known.
   */
  wordIn?: (form: string, sentence?: string) => Promise<TappedWord | undefined>;
  /** Splits pasted text into sentences. A language with it has the 句子本 (core/quotes.ts), whose words are set apart by spaces. */
  sentences?: (text: string) => string[];
  /** Lets cards be answered by typing; any language can without it. */
  quiz?: QuizLang;
  /** Parts of speech of a dictionary form, for cards saved without one; loads data lazily. */
  partsOfSpeech?: (lemma: string, reading?: string) => Promise<string[]>;
  /** Load extra data `explain` can use (e.g. the 漢字 word list); resolves once it is in use. */
  loadExplainData?: () => Promise<void>;
  /**
   * Phonetic spelling of text the analyser cannot read (Japanese 漢字: 私は学生です →
   * わたしは がくせいです), as the tokenizer reads it. Undefined until `loadExplainData` has
   * loaded what it needs; `explain` and `grammarIn` likewise return nothing until then.
   */
  readingOf?: (text: string) => string | undefined;
  /**
   * Download size of `loadExplainData` when it is large (Japanese: about 20 MB of
   * tokenizer dictionary). Pages then load it only when they cannot do without it
   * (漢字 to read) or the user asks.
   */
  explainDataSize?: string;
  /**
   * Split running text (a lyric line) into clickable words; null until loaded. Default:
   * split on spaces. `explain` is the word read in its sentence, which can differ from
   * the word looked up alone.
   */
  segment?: (text: string) => { text: string; word: boolean; ruby?: { text: string; rt?: string }[]; explain?: WordExplanation }[] | null;
  /** Pitch accent of a single word (kana or written form); loads its data lazily. */
  pitch?: (text: string) => Promise<PitchCandidate[]>;
}
