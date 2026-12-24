/**
 * What German, Chinese and English Wiktionary add to the dictionary: a Chinese
 * meaning, near-synonyms and an example sentence. Built by
 * scripts/build_de_more.py; nobody has proofread it, so pages say where it is
 * from. de-more.tsv goes with the dictionary; de-site.tsv has the synonyms of
 * the site's own words and is small enough to load with any of them.
 */
import { POS_LABEL, type DePos } from './lexicon';

export interface MoreSynonym {
  word: string;
  /** With its article: die Frist. Only in the file for the site's own words, the dictionary has it for the others. */
  say?: string;
  zh: string;
}

export interface More {
  zh: string;
  synonyms: MoreSynonym[];
  /** A German sentence, without translation. */
  example: string;
}

type Table = Map<string, More>;
const key = (lemma: string, pos: string) => `${lemma}\t${pos}`;

export function parseMore(text: string): Table {
  const rows = text.split('\n').filter(Boolean).map((l) => l.split('\t'));
  const meaning = new Map(rows.map(([lemma, pos, zh]) => [key(lemma, pos), zh]));
  return new Map(rows.map(([lemma, pos, zh, synonyms = '', example = '']) => [key(lemma, pos), {
    zh,
    synonyms: synonyms.split('|').filter(Boolean).map((word) => ({ word, zh: meaning.get(key(word, pos)) ?? '' })),
    example,
  }]));
}

export const parseSite = (text: string): Map<string, MoreSynonym[]> =>
  new Map(text.split('\n').filter(Boolean).map((l) => {
    const [lemma, pos, synonyms] = l.split('\t');
    return [key(lemma, pos), synonyms.split('|').map((x) => {
      const [say, zh = ''] = x.split('=');
      const word = say.replace(/^(?:der|die|das) /, '');
      return { word, zh, ...(word === say ? {} : { say }) };
    })];
  }));

const read = async (f: string) => {
  const r = await fetch(`${import.meta.env.BASE_URL}data/${f}`);
  if (!r.ok) throw new Error(`${f}: ${r.status}`);
  return r.text();
};

export interface Once<T> {
  get: () => Promise<T>;
  /** What has arrived so far. */
  now: () => T | null;
  setLoader: (load: () => Promise<string>) => void;
}

/** A file fetched once, when something first needs it; tests read it from disk. */
function once<T>(file: string, parse: (text: string) => T): Once<T> {
  let promise: Promise<T> | null = null;
  let now: T | null = null;
  let load = () => read(file);
  return {
    get: () => {
      promise ??= load().then((t) => (now = parse(t)));
      promise.catch(() => (promise = null));
      return promise;
    },
    now: () => now,
    setLoader: (f: () => Promise<string>) => { load = f; promise = null; now = null; },
  };
}

export const deMore = once('de-more.tsv', parseMore);
export const deSite = once('de-site.tsv', parseSite);

/** What is known of a dictionary word, if the file is there. */
export const moreOf = (lemma: string, pos: string | undefined): More | undefined => (pos ? deMore.now()?.get(key(lemma, pos)) : undefined);

/** Near-synonyms of a word of the site's own. */
export const siteSynonyms = (lemma: string, pos: DePos): MoreSynonym[] => deSite.now()?.get(key(lemma, POS_LABEL[pos])) ?? [];
