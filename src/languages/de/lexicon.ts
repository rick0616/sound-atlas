/**
 * German word data shared by every German page (prefix map, root matrix,
 * confusable sets, suffix → gender…). `morph` records how a word is built, so
 * pages can group words into families and tests can check every table against
 * its words. Format and conventions: docs/german-plan.md〈核心設計〉.
 */
import type { WordEntry } from '../../core/types';
import { prefixInfo } from './prefixes';
import { FALSE_FRIENDS } from './vocab/english';

export type Gender = 'm' | 'f' | 'n';
/** P: preposition. */
export type DePos = 'V' | 'N' | 'A' | 'Adv' | 'P';

export interface DeWord {
  /** Dictionary form, clean: verstehen, Erfahrung (no article, no sich). */
  text: string;
  /**
   * How the word is built: `+` joins inseparable parts (prefixes and suffixes),
   * `|` follows a separable prefix. Removing `+` and `|` gives `text`.
   * ver+stehen, an|kommen, an|er+kennen, Er+fahr+ung, über|setzen / über+setzen.
   * Verbs mark prefixes only: the last segment is the base verb.
   */
  morph: string;
  pos: DePos;
  /** Nouns: required. */
  gender?: Gender;
  /**
   * Nouns: plural as a code ('-e' '¨-e' '-er' '¨-er' '-n' '-en' '-s' '-' '¨-' '-nen' '-se'),
   * 'ohne' when there is none, or the whole plural when it is irregular (Kaufleute).
   */
  plural?: string;
  /**
   * Homonym number when the same spelling is a different word: der Band 1 (冊),
   * das Band 2 (帶子). Lets lists in different files agree on which one they mean.
   */
  hom?: number;
  /** Reflexive verb: shown and spoken as "sich verlaufen". */
  refl?: boolean;
  /** What the verb governs, shown after the meaning: '+Akk', '+Dat', 'auf +Akk'. */
  gov?: string;
  /** Verbs: perfect auxiliary. Fill it whenever it is sein, or differs from the base verb (kommen sein, bekommen haben). */
  aux?: 'haben' | 'sein' | 'haben/sein';
  /**
   * Family id: the base verb's stem without -(e)n (stehen → steh, tun → tu), or,
   * for words built on an adjective or noun, that word in lowercase (größer → groß).
   * `text` contains it or one of its forms in roots.ts (Verstand → stand).
   */
  root: string;
  /** Meaning in Traditional Chinese. */
  gloss: string;
  /** English, shown beside the Chinese; `englishOf` adds what it must not be taken for. */
  en?: string;
  /** Our own estimate, for reference only (not an official list). */
  level?: 'B1' | 'B2' | 'C1';
}

export const ARTICLE: Record<Gender, string> = { m: 'der', f: 'die', n: 'das' };
export const POS_LABEL: Record<DePos, string> = { V: '動詞', N: '名詞', A: '形容詞', Adv: '副詞', P: '介系詞' };

export type Join = '+' | '|';

/** an|er+kennen → segments [an, er, kennen], joins [|, +]. */
export function parseMorph(morph: string): { segments: string[]; joins: Join[] } {
  const segments: string[] = [];
  const joins: Join[] = [];
  let cur = '';
  for (const ch of morph) {
    if (ch === '+' || ch === '|') {
      segments.push(cur);
      joins.push(ch);
      cur = '';
    } else cur += ch;
  }
  segments.push(cur);
  return { segments, joins };
}

/** The word `morph` spells: ver+stehen → verstehen. */
export const unmorph = (morph: string) => morph.replace(/[+|]/g, '');

/** an|er+kennen → an|er·kennen: · for inseparable joins, | for separable ones. */
export const morphLabel = (morph: string) => morph.replace(/\+/g, '·');

/** A verb's prefixes in order and its base verb: an|er+kennen → an (separable), er; kennen. */
export function verbParts(morph: string): { prefixes: { text: string; sep: boolean }[]; base: string } {
  const { segments, joins } = parseMorph(morph);
  return {
    prefixes: segments.slice(0, -1).map((text, k) => ({ text, sep: joins[k] === '|' })),
    base: segments[segments.length - 1],
  };
}

/** Separable: the first prefix is followed by `|` (an|kommen, über|setzen, an|er+kennen). */
export const isSeparable = (w: DeWord) => w.pos === 'V' && parseMorph(w.morph).joins[0] === '|';

/**
 * A noun made from an adjective or participle, listed as Vorgesetzter: it
 * declines like an adjective, so der Vorgesetzte but ein Vorgesetzter.
 */
export const isAdjNoun = (w: Pick<DeWord, 'text' | 'pos' | 'gender' | 'plural'>) =>
  w.pos === 'N' && w.gender === 'm' && w.text.endsWith('er') && w.plural === w.text.slice(0, -1);

/** The word after its article: (die) Erfahrung, (der) Vorgesetzte. */
export const afterArticle = (w: DeWord) => (isAdjNoun(w) ? w.text.slice(0, -1) : w.text);

/** How a word is shown and spoken: die Erfahrung, sich verlaufen, verstehen. */
export function headword(w: DeWord): string {
  if (w.pos === 'N' && w.gender) return `${ARTICLE[w.gender]} ${afterArticle(w)}`;
  if (w.refl) return `sich ${w.text}`;
  return w.text;
}

const UMLAUT: Record<string, string> = { a: 'ä', o: 'ö', u: 'ü', A: 'Ä', O: 'Ö', U: 'Ü' };

/** Umlaut the last a, o, u or au of a word: Haus → Häus, Vater → Väter, Ausgang → Ausgäng. */
export function umlaut(word: string): string {
  const k = Math.max(...['a', 'o', 'u', 'A', 'O', 'U'].map((v) => word.lastIndexOf(v)));
  if (k < 0) return word;
  if ((word[k] === 'u') && (word[k - 1] === 'a' || word[k - 1] === 'A')) {
    return word.slice(0, k - 1) + UMLAUT[word[k - 1]] + 'u' + word.slice(k + 1);
  }
  return word.slice(0, k) + UMLAUT[word[k]] + word.slice(k + 1);
}

/** A plural code or a whole plural form, as `DeWord.plural` takes it. */
export const PLURAL_CODE = /^¨?-[a-zäöüß]*$/;

/** The plural of a noun, or null when it has none ('ohne'); undefined for non-nouns. */
export function pluralOf(w: Pick<DeWord, 'text' | 'plural'>): string | null | undefined {
  const p = w.plural;
  if (p === undefined) return undefined;
  if (p === 'ohne') return null;
  if (!PLURAL_CODE.test(p)) return p;
  const stem = p.startsWith('¨') ? umlaut(w.text) : w.text;
  return stem + p.replace(/^¨?-/, '');
}

/** The short line shown under a word: 經驗｜複數 Erfahrungen, 回答｜auf +Akk. */
export function glossLine(w: DeWord): string {
  const bits = [w.gloss];
  if (w.pos === 'N') {
    const pl = pluralOf(w);
    if (isAdjNoun(w)) bits.push(`ein ${w.text}`);
    bits.push(pl === null ? '無複數' : `複數 ${pl}`);
  }
  if (w.gov) bits.push(w.gov);
  if (w.aux && w.aux !== 'haben') bits.push(`完成式 ${w.aux}`);
  return bits.join('｜');
}

let lookAlikes: Map<string, string> | undefined;

/** The English shown for a word, with the look-alike it is not: receive, get（≠ become）. */
export function englishOf(w: DeWord): string | undefined {
  lookAlikes ??= new Map(FALSE_FRIENDS.map((f) => [f.word.text, f.looksLike]));
  const not = lookAlikes.get(w.text);
  return w.en && not ? `${w.en}（≠ ${not}）` : w.en;
}

/** What makes a word this word: part of speech, morph, reflexive or not, homonym number. Names it in links (V:über|setzen). */
export const wordId = (w: DeWord) => `${w.pos}:${w.refl ? 'sich ' : ''}${w.morph}${w.hom ? ` ${w.hom}` : ''}`;

/** The preposition a word governs: 'auf +Akk' → auf. Undefined for a plain case, or a choice (aus / auf +Dat). */
export const governedPrep = (w: DeWord) => /^([a-zäöüß]+) \+(?:Akk|Dat)$/.exec(w.gov ?? '')?.[1];

/**
 * What tells a word from another one spelled the same when article and sich do
 * not: 可分 or 不可分 for prefixes that can be both (über|setzen, über+setzen),
 * 形容詞 for an adjective that looks like an infinitive (überlegen). It depends on
 * the word alone, so adding words elsewhere never changes a saved card's identity.
 */
export function senseOf(w: DeWord): string | undefined {
  if (w.pos === 'V') {
    const first = verbParts(w.morph).prefixes[0];
    return first && prefixInfo(first.text)?.kind === 'both' ? (first.sep ? '可分' : '不可分') : undefined;
  }
  return w.pos === 'A' && w.text.endsWith('en') ? POS_LABEL.A : undefined;
}

/**
 * The word as the drawer and cards take it; it speaks the article or sich along.
 * `colloc`: together with the preposition it governs (sich freuen auf), so that
 * halten für and halten von become two cards.
 */
export function toEntry(w: DeWord, colloc = false): WordEntry {
  const prep = colloc ? governedPrep(w) : undefined;
  const say = prep ? `${headword(w)} ${prep}` : headword(w);
  const sense = senseOf(w);
  const en = englishOf(w);
  return { text: w.text, gloss: glossLine(w), ...(en ? { en } : {}), ...(say !== w.text ? { say } : {}), ...(sense ? { sense } : {}) };
}
