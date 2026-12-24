/**
 * Verb prefixes: inseparable (never stressed, no ge- in the Partizip II),
 * separable (stressed, split off in main clauses, ge- inside), and the
 * two-way ones whose verbs can be either (ÜBERsetzen / überSETZen).
 * `DeWord.morph` must follow this table: tests check it.
 */
export type PrefixKind = 'insep' | 'sep' | 'both';

export interface VerbPrefix {
  prefix: string;
  kind: PrefixKind;
  note?: string;
}

const insep = (prefix: string, note?: string): VerbPrefix => ({ prefix, kind: 'insep', ...(note ? { note } : {}) });
const both = (prefix: string, note: string): VerbPrefix => ({ prefix, kind: 'both', note });
const sep = (prefixes: string): VerbPrefix[] => prefixes.split(' ').map((prefix) => ({ prefix, kind: 'sep' }));

export const VERB_PREFIXES: VerbPrefix[] = [
  insep('be'), insep('emp', '只在 empfangen、empfehlen、empfinden'), insep('ent'), insep('er'),
  insep('ge'), insep('miss'), insep('ver'), insep('zer'),
  both('durch', '可分時重讀前綴、多為字面義（DURCHlesen）；不可分時重讀詞根、多為轉義（durchSCHAUen 看穿）'),
  both('hinter', '幾乎都不可分（hinterlassen、hinterfragen）'),
  both('über', '可分多為字面的「越過」（ÜBERsetzen 擺渡）；不可分多為轉義（überSETZen 翻譯、überLEGen 考慮）'),
  both('um', '可分多為「翻轉、換、倒下」（UMsteigen、UMfahren 撞倒）；不可分多為「環繞」（umFAHRen 繞過）'),
  both('unter', '可分多為字面的「在下面」（UNTERgehen 沉沒）；不可分多為轉義（unterSCHREIBen、unterRICHTen）'),
  both('voll', '多半可分（VOLLtanken）；vollENDen、vollZIEHen、vollBRINGen 不可分'),
  both('wider', '多半不可分（widerSPRECHen）；WIDERspiegeln 可分'),
  both('wieder', '多半可分（WIEDERsehen）；wiederHOLen「重複」不可分'),
  ...sep('ab an auf aus bei bereit bevor da dar ein empor entgegen fern fest fort frei gegenüber heim her herab heran herauf heraus herbei herein herüber herum herunter hervor hin hinab hinauf hinaus hinein hinüber hinunter hinzu kennen klar los mit nach nieder sicher statt teil voran voraus vorbei vorüber vor wahr weg weiter zu zurecht zurück zusammen zuvor'),
];

const BY_PREFIX = new Map(VERB_PREFIXES.map((p) => [p.prefix, p]));

export const prefixInfo = (prefix: string): VerbPrefix | undefined => BY_PREFIX.get(prefix.toLowerCase());

/** Can this prefix stand before `|` (separable) or `+` (inseparable)? */
export function prefixAllows(prefix: string, join: '+' | '|'): boolean {
  const kind = prefixInfo(prefix)?.kind;
  if (!kind) return false;
  return kind === 'both' || kind === (join === '|' ? 'sep' : 'insep');
}
