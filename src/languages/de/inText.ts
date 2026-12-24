/**
 * A word tapped in a German sentence: which word it is there, and what it
 * means. The site's lists answer first, as on the lookup page (Breakdown.tsx),
 * but two thirds of the words in an ordinary sentence only the dictionary has.
 */
import type { TappedWord, WordEntry } from '../../core/types';
import { beginsSentence, candidates, clauseEnds, find, isBuilt, partsLine, pick, unfinished, type Entry } from './breakdown';
import { newWord } from './compounds';
import { entriesOf, lemmasFor, loadDeDict, type DeDict } from './dict';
import { cleanQuery, dictFirst, dictWord, sayOf } from './dictionary';
import { functionWord } from './functionWords';
import { toEntry } from './lexicon';
import { deMore } from './more';
import { verbsIn } from './participle';
import { connectorPhrase } from './phrases';
import { hasSich, onlySich, verbBySich, withSich } from './reflexive';

/** Other words shown beside the likeliest one. */
const OTHERS = 3;

/** The verb two pieces of a clause make, whichever was tapped: stellt … durch → durchstellen. */
function splitVerb(d: DeDict, form: string, sentence: string): string | undefined {
  for (const { prefix, before } of clauseEnds(sentence)) {
    // The nearest verb is the one the prefix belongs to.
    const verbs = form === prefix ? [...before].reverse() : before.includes(form) ? [form] : [];
    for (const v of verbs) {
      if (/^\p{Lu}/u.test(v) && !beginsSentence(sentence, v)) continue;
      const verb = lemmasFor(d, v).filter((l) => entriesOf(d, l).some((e) => e.pos === '動詞')).map((l) => prefix + l)
        .find((l) => entriesOf(d, l).some((e) => e.pos === '動詞' && e.separable));
      if (verb) return verb;
    }
  }
  return undefined;
}

/** Mostly another word when they stand in a sentence: ein halber Tag, die nahe Stadt. */
const OTHER_WORD = new Set(['halber', 'nahe']);

/**
 * hingegen, mangels: the topic of connectors says it better than the dictionary. A capital only at
 * the beginning: Dank. laut is loud unless a noun phrase follows it: laut Polizei, laut einem Bericht.
 */
function connectorIn(form: string, first: boolean, sentence: string): WordEntry | undefined {
  if (OTHER_WORD.has(form) || (/^\p{Lu}/u.test(form) && !first)) return undefined;
  if (/^laut$/i.test(form)) {
    const next = /(?<!\p{L})laut (\p{L}+|\d)/iu.exec(sentence)?.[1];
    if (!next || !/^[\p{Lu}\d]|e[nmrs]?$/u.test(next)) return undefined;
  }
  return connectorPhrase(first ? form.toLowerCase() : form)?.entry;
}

/** The words and marks before and after a word in its sentence. */
function around(sentence: string, form: string): { before: string[]; after: string[] } {
  const all: string[] = sentence.match(/\p{L}[\p{L}'’-]*|[^\s\p{L}„“”"»«]/gu) ?? [];
  const at = all.indexOf(form);
  return at < 0 ? { before: [], after: [] } : { before: all.slice(0, at), after: all.slice(at + 1) };
}

const isA = (d: DeDict, lemma: string, pos: string) => entriesOf(d, lemma).some((e) => e.pos === pos);

/** The adjective a word would be a form of by its ending: breite → breit, achten → achte. */
function adjectiveOf(d: DeDict, form: string): string | undefined {
  const stem = /^(\p{Ll}+?)e[nrsm]?$/u.exec(form)?.[1];
  return stem && !functionWord(form, false) ? [stem, `${stem}e`].find((a) => isA(d, a, '形容詞')) : undefined;
}

/** Hardly ever before a noun, where the verb is likelier: Der Konzern plane Entlassungen, die Lage bereite Sorgen. */
const SELDOM_BEFORE_NOUN = new Set(['bereit', 'gar', 'lass', 'leid', 'plan', 'schade', 'schuld', 'weh', 'wett']);
/** An adjective in -en can follow these; the verb would follow its subject: die leeren Flaschen, wir leeren Flaschen. */
const BEFORE_EN = new RegExp(`^(?:${[
  'die|de[nrms]|(?:dies|jed|jen|welch|solch|all|beid)e[nrms]?|(?:[mds]?ein|kein|ihr|unse?r|eue?r)e[nrms]?',
  'im|am|vom|beim|zu[mr]|(?:an|auf|durch|für|in|um)s',
  'an|auf|aus|bei|durch|für|gegen|in|mit|nach|ohne|seit|trotz|über|unter|von|vor|wegen|zwischen',
].join('|')})$`, 'i');

/**
 * The adjective that a form shared with a verb is before its noun: breite Zustimmung, eine breite
 * gesellschaftliche Debatte, not ich breite die Decke aus. The dictionary has the verb first.
 */
function adjectiveIn(d: DeDict, form: string, sentence: string): string | undefined {
  const adj = adjectiveOf(d, form);
  // In -er it is no verb's, and may be an adverb: lieber Tee, lauter Lügen, weiter Verluste.
  if (!adj || /er$/.test(form) || SELDOM_BEFORE_NOUN.has(adj) || ![`${adj.replace(/e$/, '')}en`, `${adj}n`].some((v) => isA(d, v, '動詞'))) return undefined;
  const { before, after } = around(sentence, form);
  const [prior, prev] = [before.at(-2), before.at(-1) ?? ''];
  // Ich leere Flaschen, but: weil ich leere Flaschen sammle.
  if (/e$/.test(form) && /^(?:ich|er|sie|es|man)$/i.test(prev) && (!prior || /^(?:\P{L}|und|oder|aber|denn|sondern)$/u.test(prior))) return undefined;
  if (/en$/.test(form) && !BEFORE_EN.test(prev) && !(/e[nm]$/.test(prev) && adjectiveOf(d, prev))) return undefined;
  // Alle lieben Musik, die beiden lieben Eis.
  if (form === 'lieben' && /^(?:alle|diese|beiden?)$/i.test(prev)) return undefined;
  let joined = false;
  for (const w of after) {
    if (!joined && /^(?:,|und|oder)$/.test(w)) joined = true;
    else if (/^\p{Lu}/u.test(w)) return joined || /^(?:Sie|Ihnen)$/.test(w) ? undefined : adj;
    else if (adjectiveOf(d, w)) joined = false;
    else return undefined;
  }
  return undefined;
}

/** Neuter singular, which no plural and no person follows: das Fragen, sein Fragen, ständiges Fragen. */
const NEUTER = /^(?:das|(?:dies|jed|jen|welch)es|k?ein|[mds]ein|unser|euer|(?:an|auf|durch|für|in|über|um)s)$/i;
const DATIVE = /^(?:dem|(?:dies|jed|jen|k?ein|[mds]ein|ihr|unser|eur)em|im|am|beim|vom|zum)$/i;

/**
 * Is a word with a capital a verb made into a noun: das Zahlen, beim Lesen, das ständige Fragen?
 * Not after the das of a relative clause: ein Thema, das Fragen aufwirft.
 */
function madeOfVerb(d: DeDict, form: string, sentence: string): boolean {
  const verb = form.toLowerCase();
  if (!isA(d, verb, '動詞')) return false;
  const { before } = around(sentence, form);
  let k = before.length - 1;
  while (k > 0 && /en?$/.test(before[k]) && adjectiveOf(d, before[k])) k--;
  const word = before[k] ?? '';
  if (/^(?:das|dem)$/.test(word) && before[k - 1] === ',') return false;
  // Das sind alles Fragen, die …
  const ending = word !== 'alles' && adjectiveOf(d, word) ? word.slice(-2) : '';
  if (NEUTER.test(word) || ending === 'es') return true;
  if (!DATIVE.test(word) && ending !== 'em') return false;
  // im Namen, dem Kranken are nouns of their own; im Stillen is the adjective, beim Planen the verb.
  return !lemmasFor(d, form).some((l) => entriesOf(d, l).some((e) => e.pos === '名詞' && (e.weak || e.adjectival)))
    && (/^(?:am|beim|vom|zum)$/i.test(word) || !adjectiveOf(d, verb));
}

/** Rarely what is meant by a form that has another reading: das Zahlen beside die Zahl, die Pläne (dated), die Angeklagte beside der. */
const RARE = /^gerund of|^\([^)]*\b(?:obsolete|dated|archaic)\b|female equivalent of \p{L}+er\b.*: female/u;

/**
 * Dictionary forms of a word in a sentence, likeliest first; a noun only for a capital letter, and the
 * other way round. `made`: it is a verb made into a noun, das Zahlen and not die Zahl.
 */
function lemmasIn(d: DeDict, form: string, first: boolean, made = false): string[] {
  const all = lemmasFor(d, form);
  const noun = (l: string) => /^\p{Lu}/u.test(l);
  const own = made ? all.filter((l) => l === form) : [];
  const fit = made ? (own.length ? own : [form.toLowerCase()]) : first ? all : all.filter((l) => noun(l) === noun(form));
  // The word as it stands before what it could be a form of; a capital that begins a sentence says nothing: Gegen, Forscher.
  const stands = (l: string) => l === form || (first && l === form.charAt(0).toLowerCase() + form.slice(1));
  const cost = (l: string) => {
    const es = entriesOf(d, l);
    // Decken are more often die Decken than den Decken: die Decke before das Deck.
    const named = l === form || es.some((e) => e.pos !== '名詞' || e.plural.includes(form) || e.genitive.includes(form));
    return [Number(RARE.test(es[0]?.senses[0] ?? '')), Number(!stands(l)), Number(!named), es[0]?.rank ?? Infinity];
  };
  const by = new Map(all.map((l) => [l, cost(l)]));
  return (fit.length ? fit : all).sort((a, b) => {
    const [x, y] = [by.get(a)!, by.get(b)!];
    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2] || x[3] - y[3];
  });
}

/** Worth naming as what else a form could be: verletzen beside verletzt, not die Trainerin beside der Trainer, nor von beside davon. */
const worth = (d: DeDict, lemma: string, form: string) =>
  lemma !== `${form}in` && form !== `${lemma}in` && entriesOf(d, lemma).some((e) => ['名詞', '動詞', '形容詞'].includes(e.pos) && !RARE.test(e.senses[0] ?? ''));

export async function germanWordIn(text: string, sentence = ''): Promise<TappedWord | undefined> {
  // Without the second file there is only no Chinese for words the site does not have.
  const [d] = await Promise.all([loadDeDict(), deMore.get().catch(() => null)]);
  const found = verbIn(d, text, sentence);
  // zeichnet sich ab is no drawing.
  const { text: lemma = '', say = lemma, sense, etymology } = found?.word ?? {};
  const sich = say === lemma ? withSich(d, lemma, sense) : undefined;
  const only = !!sich && onlySich(d, lemma);
  if (!found || !sich || !(only || hasSich(d, lemma, sentence))) return found;
  const parts = find(lemma).find((x) => x.w.text === lemma && x.w.pos === 'V')?.parts ?? [];
  const built = etymology ?? (isBuilt(parts) ? partsLine(parts) : undefined);
  return { word: { ...sich, ...(built ? { etymology: built } : {}) }, others: [...(only ? [] : [found.word]), ...found.others].slice(0, OTHERS) };
}

function verbIn(d: DeDict, text: string, sentence: string): TappedWord | undefined {
  const found = wordOf(d, text, sentence);
  const form = cleanQuery(text);
  const own = found?.word.text === form ? verbBySich(d, form, sentence) : undefined;
  const [verb, ...more] = own ? [own] : verbsIn(d, form, sentence);
  if (!verb || (found && [verb, ...more].includes(found.word.text))) return found;
  const others = [...more.map((l) => wordFor(d, l)), ...(found ? [found.word, ...found.others] : [])].filter((w) => w.text !== verb);
  return { word: wordFor(d, verb), others: others.slice(0, OTHERS) };
}

const site = (e: Entry): WordEntry => toEntry(e.w);

function wordFor(d: DeDict, lemma: string): WordEntry {
  const e = find(lemma).find((x) => x.w.text === lemma);
  // With `say` it is this word and no form of another: falls is not der Fall.
  return e ? site(e) : { say: lemma, ...dictWord(d, lemma) };
}

function wordOf(d: DeDict, text: string, sentence: string): TappedWord | undefined {
  const form = cleanQuery(text).replace(/’/g, "'");
  const first = beginsSentence(sentence, form);
  const word = (lemma: string) => wordFor(d, lemma);

  const verb = splitVerb(d, form, sentence);
  if (verb) return { word: word(verb), others: [] };
  // A tap leaves out the apostrophe: Hast du 'ne Idee?
  const small = (/^n(?:e|en|em|er)?$/.test(form) && /'n/.test(sentence.replace(/’/g, "'")) ? functionWord(`'${form}`, false) : undefined) ?? functionWord(form, first);
  if (small) return { word: small, others: [] };

  const adj = adjectiveIn(d, form, sentence);
  if (adj) return { word: word(adj), others: lemmasIn(d, form, first).filter((l) => l !== adj && worth(d, l, form)).slice(0, OTHERS).map(word) };

  // A capital inside a sentence is a noun's, though the lists have the verb in just that spelling: viele Fragen.
  const inside = /^\p{Lu}/u.test(form) && !first && sentence.includes(form);
  const gerund = inside && madeOfVerb(d, form, sentence);

  // entscheidet is sich entscheiden only beside a pronoun.
  const refl = /\b(?:mich|dich|sich|uns|euch|mir|dir)\b/i.test(sentence);
  const own = candidates(form, sentence).sort((a, b) => Number(!!b.w.refl === refl) - Number(!!a.w.refl === refl));
  const listed = unfinished(form, sentence).length ? undefined : own[0] ?? pick(form, undefined, sentence);
  const noVerb = inside && !gerund && listed?.w.pos === 'V';
  const noun = noVerb ? find(form, sentence).find((x) => x.w.pos === 'N') : undefined;
  // Without a noun in the lists, the dictionary's; the verb only when neither has one.
  const e = noun ?? (noVerb && lemmasIn(d, form, first).some((l) => isA(d, l, '名詞')) ? undefined : listed);
  const connector = e?.w.text === form ? undefined : connectorIn(form, first, sentence);
  if (connector) return { word: connector, others: [] };
  if (e && (e.w.text === form || !dictFirst(d, form, e, sentence))) return { word: site(e), others: noun ? [] : own.slice(1, 1 + OTHERS).map(site) };

  const [lemma, ...rest] = lemmasIn(d, form, first, gerund);
  if (lemma) return { word: word(lemma), others: rest.filter((l) => worth(d, l, form)).slice(0, OTHERS).map(word) };
  const made = newWord(d, form);
  return made ? {
    word: { text: made.entry.lemma, gloss: `字面：${made.literal}`, say: sayOf(made.entry) ?? made.entry.lemma, etymology: partsLine(made.words) },
    others: [],
  } : undefined;
}
