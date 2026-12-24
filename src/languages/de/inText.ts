/**
 * A word tapped in a German sentence: which word it is there, and what it
 * means. The site's lists answer first, as on the lookup page (Breakdown.tsx),
 * but two thirds of the words in an ordinary sentence only the dictionary has.
 */
import type { TappedWord, WordEntry } from '../../core/types';
import { beginsSentence, candidates, clauseEnds, find, partsLine, pick, unfinished, type Entry } from './breakdown';
import { newWord } from './compounds';
import { entriesOf, lemmasFor, loadDeDict, type DeDict } from './dict';
import { cleanQuery, dictFirst, dictWord, sayOf } from './dictionary';
import { functionWord } from './functionWords';
import { toEntry } from './lexicon';
import { deMore } from './more';
import { connectorPhrase } from './phrases';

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

/** Rarely what is meant by a form that has another reading: das Zahlen beside die Zahl, die Pläne (dated), die Angeklagte beside der. */
const RARE = /^gerund of|^\([^)]*\b(?:obsolete|dated|archaic)\b|female equivalent of \p{L}+er\b.*: female/u;

/** Dictionary forms of a word in a sentence, likeliest first; a noun only for a capital letter, and the other way round. */
function lemmasIn(d: DeDict, form: string, first: boolean): string[] {
  const all = lemmasFor(d, form);
  const noun = (l: string) => /^\p{Lu}/u.test(l);
  const fit = first ? all : all.filter((l) => noun(l) === noun(form));
  // The word as it stands before what it could be a form of; a capital that begins a sentence says nothing: Gegen, Forscher.
  const stands = (l: string) => l === form || (first && l === form.charAt(0).toLowerCase() + form.slice(1));
  const cost = (l: string) => {
    const [e] = entriesOf(d, l);
    return [Number(RARE.test(e?.senses[0] ?? '')), Number(!stands(l)), e?.rank ?? Infinity];
  };
  const by = new Map(all.map((l) => [l, cost(l)]));
  return (fit.length ? fit : all).sort((a, b) => {
    const [x, y] = [by.get(a)!, by.get(b)!];
    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
  });
}

/** Worth naming as what else a form could be: verletzen beside verletzt, not die Trainerin beside der Trainer, nor von beside davon. */
const worth = (d: DeDict, lemma: string, form: string) =>
  lemma !== `${form}in` && form !== `${lemma}in` && entriesOf(d, lemma).some((e) => ['名詞', '動詞', '形容詞'].includes(e.pos) && !RARE.test(e.senses[0] ?? ''));

export async function germanWordIn(text: string, sentence = ''): Promise<TappedWord | undefined> {
  // Without the second file there is only no Chinese for words the site does not have.
  const [d] = await Promise.all([loadDeDict(), deMore.get().catch(() => null)]);
  const form = cleanQuery(text).replace(/’/g, "'");
  const first = beginsSentence(sentence, form);
  const site = (e: Entry): WordEntry => toEntry(e.w);
  const word = (lemma: string): WordEntry => {
    const e = find(lemma).find((x) => x.w.text === lemma);
    // With `say` it is this word and no form of another: falls is not der Fall.
    return e ? site(e) : { say: lemma, ...dictWord(d, lemma) };
  };

  const verb = splitVerb(d, form, sentence);
  if (verb) return { word: word(verb), others: [] };
  // A tap leaves out the apostrophe: Hast du 'ne Idee?
  const small = (/^n(?:e|en|em|er)?$/.test(form) && /'n/.test(sentence.replace(/’/g, "'")) ? functionWord(`'${form}`, false) : undefined) ?? functionWord(form, first);
  if (small) return { word: small, others: [] };

  // entscheidet is sich entscheiden only beside a pronoun.
  const refl = /\b(?:mich|dich|sich|uns|euch|mir|dir)\b/i.test(sentence);
  const own = candidates(form, sentence).sort((a, b) => Number(!!b.w.refl === refl) - Number(!!a.w.refl === refl));
  const e = unfinished(form, sentence).length ? undefined : own[0] ?? pick(form, undefined, sentence);
  const connector = e?.w.text === form ? undefined : connectorIn(form, first, sentence);
  if (connector) return { word: connector, others: [] };
  if (e && (e.w.text === form || !dictFirst(d, form, e, sentence))) return { word: site(e), others: own.slice(1, 1 + OTHERS).map(site) };

  const [lemma, ...rest] = lemmasIn(d, form, first);
  if (lemma) return { word: word(lemma), others: rest.filter((l) => worth(d, l, form)).slice(0, OTHERS).map(word) };
  const made = newWord(d, form);
  return made ? {
    word: { text: made.entry.lemma, gloss: `字面：${made.literal}`, say: sayOf(made.entry) ?? made.entry.lemma, etymology: partsLine(made.words) },
    others: [],
  } : undefined;
}
