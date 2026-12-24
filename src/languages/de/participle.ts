/**
 * Is a word in a sentence the participle of a verb there: ist … herangewachsen, wurde abgesagt?
 * The dictionary has 800 participles as adjectives too, and has those first.
 */
import { beginsSentence } from './breakdown';
import { entriesOf, type DeDict } from './dict';

type Aux = 'haben' | 'sein' | 'werden';

export const AUX = new Map<string, Aux>([
  ...'habe hab hast hat haben habt hatte hattest hatten hattet hätte hättest hätten hättet'.split(' ').map((w) => [w, 'haben'] as const),
  ...'bin bist ist sind seid war warst waren wart sei seist seien wäre wärst wären wärt'.split(' ').map((w) => [w, 'sein'] as const),
  ...'werde wirst wird werden werdet wurde wurdest wurden wurdet würde würdest würden würdet'.split(' ').map((w) => [w, 'werden'] as const),
]);
/** After the participle also: gestorben sein, verletzt worden. Before it, sein is his. */
const AFTER = new Map<string, Aux>([...AUX, ['sein', 'sein'], ['worden', 'werden']]);

/** What a clause can go on with after its verb is complete. */
export const JOINS = new Set(['und', 'oder', 'aber', 'sondern', 'denn', 'als', 'wie', 'sowie']);

/** Adjectives of their own beside werden or sein, whatever verb they once came from: wird bekannt, ist erwachsen. */
const ADJECTIVES: Partial<Record<Aux, Set<string>>> = {
  werden: new Set('bekannt beliebt berühmt besoffen betrunken erwachsen gerecht kompliziert umstritten verrückt vertraut verwandt'.split(' ')),
  sein: new Set('abgelegen abgestumpft ausgereift ausgewachsen erwachsen gedrungen gelegen geschieden heruntergekommen umgekehrt unterlegen veraltet verbittert verschieden verschossen verschuldet verschwommen verstopft verwitwet verzweifelt'.split(' ')),
};

/** The words of each clause, as far as the marks in the sentence tell. */
export const clausesOf = (sentence: string): string[][] =>
  sentence.split(/[.!?…:;,–—()„“”"»«]+|\s-\s/).map((c) => c.match(/[\p{L}\p{N}]+/gu) ?? []);

/** The auxiliary that a word at the end of its clause belongs to: hat … gefunden, gefunden wurde. */
export function auxiliaryOf(form: string, sentence: string): Aux | undefined {
  const first = beginsSentence(sentence, form);
  if (!/^\p{L}+[tn]$/u.test(form) || (/^\p{Lu}/u.test(form) && !first)) return undefined;
  const clauses = clausesOf(sentence);
  const at = clauses.findIndex((c) => c.includes(form));
  if (at < 0) return undefined;
  const k = clauses[at].indexOf(form);
  const rest = clauses[at].slice(k + 1);
  const next = AFTER.get(rest[0] === 'zu' ? rest[1] : rest[0]);
  if (next) return next;
  if (rest.length && !JOINS.has(rest[0])) return undefined;
  const nearest = (words: string[]) => words.map((w, i) => AUX.get(i ? w : w.toLowerCase())).filter(Boolean).at(-1);
  const own = nearest(clauses[at].slice(0, k));
  if (own) return own;
  // Er hat das Haus, das er geerbt hatte, verkauft: past the clause in between, which ends with its verb.
  if (k) return undefined;
  for (const c of clauses.slice(0, at).reverse()) {
    const aux = nearest(c.slice(0, -1));
    if (aux) return aux;
  }
  return undefined;
}

/**
 * The verbs a word can be the participle of beside its auxiliary, most frequent first. With sein only
 * those that have their perfect with it: ist verletzt is how someone is, and the adjective says that.
 */
export function verbsIn(d: DeDict, form: string, sentence: string): string[] {
  const aux = auxiliaryOf(form, sentence);
  const word = beginsSentence(sentence, form) ? form.charAt(0).toLowerCase() + form.slice(1) : form;
  if (!aux || ADJECTIVES[aux]?.has(word)) return [];
  const verbs = [word, ...(d.forms.get(word) ?? [])].flatMap((l) => entriesOf(d, l))
    .filter((e) => e.verb?.participle.includes(word) && (aux === 'sein' ? e.verb.aux.includes('sein') : e.verb.aux.includes('haben')));
  return [...new Set(verbs.sort((a, b) => a.rank - b.rank).map((e) => e.lemma))];
}
