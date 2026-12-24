/**
 * One line per word, fields separated by ｜ (full-width):
 *
 *   split｜type｜root｜gloss｜English｜clarity + memory path｜example｜its translation
 *   Vor+aus+setz+ung｜f -en｜setz｜前提｜prerequisite｜3 先放 (setzen) 在前面 (voraus) 的東西｜…｜…
 *
 * - split: the word cut as finely as helps memory; `|` follows a separable verb
 *   prefix, `+` joins everything else (also the linking -s-/-n-). The coarser
 *   `morph` of the word lists follows from it; when another list has the word
 *   with a different one, add that after `=` (team+fäh+ig=team+fähig).
 * - type: `f -en` gender and plural; `V [sich] [sein] [auf +Akk]`; `A`; `Adv`;
 *   `P +Gen` preposition.
 * - clarity: 3 the parts say it, 2 they help, 1 learn it whole, 0 same as English.
 */
import type { DePos, DeWord, Gender } from '../lexicon';
import { parseMorph } from '../lexicon';
import { prefixAllows } from '../prefixes';

export type FocusArea = 'news' | 'work' | 'talk';

export interface FocusTheme {
  id: string;
  area: FocusArea;
  title: string;
  native: string;
  note?: string;
  lines: string;
}

export type Clarity = 0 | 1 | 2 | 3;

export interface FocusWord {
  w: DeWord;
  split: string;
  clarity: Clarity;
  hint: string;
  ex: { de: string; zh: string };
  theme: string;
  area: FocusArea;
}

/** The verb convention of DeWord.morph (prefixes only) from a finer split: be+auf+tragen → be+auftragen. */
export function verbMorph(split: string): string {
  const { segments, joins } = parseMorph(split);
  let out = '';
  let k = 0;
  for (; k < joins.length && prefixAllows(segments[k], joins[k]); k++) out += segments[k] + joins[k];
  return out + segments.slice(k).join('');
}

/** Pieces the word lists keep with the piece before them: linking sounds and participle endings. */
const KEEP = new Set(['s', 'es', 'n', 'en', 'ens', 'end', 'et', 'iert', 'ier']);

/** The convention of DeWord.morph for nouns and adjectives: Arbeit+s+ver+trag → Arbeits+ver+trag. */
export function coarseMorph(split: string): string {
  const { segments } = parseMorph(split);
  const last = segments.length - 1;
  // A final -en is its own piece (Ab+komm+en), a final -s is not (angesichts).
  return segments.reduce((out, s, i) => (i === 0 ? s : out + (KEEP.has(s) && !(i === last && s === 'en') ? '' : '+') + s), '');
}

function parseType(type: string): Pick<DeWord, 'pos' | 'gender' | 'plural' | 'refl' | 'aux' | 'gov'> {
  const [head, ...rest] = type.split(' ');
  if (head === 'm' || head === 'f' || head === 'n') {
    const gov = rest.slice(1).join(' ');
    return { pos: 'N', gender: head as Gender, plural: rest[0], ...(gov ? { gov } : {}) };
  }
  const out: Pick<DeWord, 'pos' | 'refl' | 'aux' | 'gov'> = { pos: head as DePos };
  if (rest[0] === 'sich') {
    out.refl = true;
    rest.shift();
  }
  if (rest[0] === 'sein' || rest[0] === 'haben/sein') out.aux = rest.shift() as DeWord['aux'];
  if (rest.length) out.gov = rest.join(' ');
  return out;
}

/** A word from the first five fields of a line, with its finer split. */
export function parseWord([form, type, root, gloss, en]: string[]): { w: DeWord; split: string } {
  const [split, given] = form.split('=');
  const t = parseType(type);
  const morph = given ?? (t.pos === 'V' ? verbMorph(split) : coarseMorph(split));
  return { w: { text: split.replace(/[+|]/g, ''), morph, ...t, root, gloss, en }, split };
}

export function parseFocusLine(line: string, theme: FocusTheme): FocusWord {
  const f = line.split('｜');
  if (f.length !== 8) throw new Error(`focus/${theme.id}: expected 8 fields: ${line}`);
  const [path, de, zh] = f.slice(5);
  return {
    ...parseWord(f),
    clarity: Number(path[0]) as Clarity,
    hint: path.slice(2),
    ex: { de, zh },
    theme: theme.id,
    area: theme.area,
  };
}

export const parseTheme = (theme: FocusTheme): FocusWord[] =>
  theme.lines.trim().split('\n').map((line) => parseFocusLine(line, theme));
