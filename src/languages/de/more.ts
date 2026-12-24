/**
 * What does not come from the English Wiktionary, for the dictionary and the site's own words. Nobody has
 * proofread the texts, so pages say where they are from.
 *
 *   de-more.tsv      Chinese meaning, near-synonyms, how often a word is used; goes with the dictionary
 *   de-site.tsv      synonyms and frequency of the site's own words, small enough to load with any of them
 *   de-examples.tsv  a sentence with its translation for words that are only in the dictionary
 *
 * Built by scripts/build_de_more.py, build_de_freq.py and build_de_examples.py.
 */
import { useEffect, useState } from 'react';
import { dataUrl } from '../../core/dataUrl';
import { POS_LABEL, type DePos } from './lexicon';

export interface MoreSynonym {
  word: string;
  /** With its article: die Frist. Only in the file for the site's own words, the dictionary has it for the others. */
  say?: string;
  zh: string;
}

/** How often a word is used; 0 = never. */
export interface Often {
  /** News reports that have it, out of worth.ts REPORTS. */
  reports: number;
  /** Place among the words of film subtitles, 1 the most frequent. */
  rank: number;
}

export interface More {
  zh: string;
  synonyms: MoreSynonym[];
  often?: Often;
}

export interface DictExample {
  de: string;
  /** Chinese or English, '' when there is none. */
  translation: string;
  /** Number of the sentence in Tatoeba. Without one it was written for this site or, if it has no translation, is from Wiktionary. */
  tatoeba: string;
}

type Table = Map<string, More>;
const key = (lemma: string, pos: string) => `${lemma}\t${pos}`;
const often = (reports = '', rank = ''): { often?: Often } => (reports || rank ? { often: { reports: Number(reports), rank: Number(rank) } } : {});
const cells = (text: string) => text.split('\n').filter(Boolean).map((l) => l.split('\t'));

export function parseMore(text: string): Table {
  const rows = cells(text);
  const meaning = new Map(rows.map(([lemma, pos, zh]) => [key(lemma, pos), zh]));
  return new Map(rows.map(([lemma, pos, zh, synonyms = '', reports, rank]) => [key(lemma, pos), {
    zh,
    synonyms: synonyms.split('|').filter(Boolean).map((word) => ({ word, zh: meaning.get(key(word, pos)) ?? '' })),
    ...often(reports, rank),
  }]));
}

export interface Site {
  synonyms: Map<string, MoreSynonym[]>;
  /** By spelling: the counts do not tell der Verdienst from das Verdienst. */
  often: Map<string, Often>;
}

export function parseSite(text: string): Site {
  const site: Site = { synonyms: new Map(), often: new Map() };
  for (const [lemma, pos, synonyms, reports, rank] of cells(text)) {
    const n = often(reports, rank).often;
    if (n) site.often.set(lemma, n);
    if (!synonyms) continue;
    site.synonyms.set(key(lemma, pos), synonyms.split('|').map((x) => {
      const [say, zh = ''] = x.split('=');
      const word = say.replace(/^(?:der|die|das) /, '');
      return { word, zh, ...(word === say ? {} : { say }) };
    }));
  }
  return site;
}

export const parseExamples = (text: string): Map<string, DictExample> =>
  new Map(cells(text).map(([lemma, pos, de, translation = '', tatoeba = '']) => [key(lemma, pos), { de, translation, tatoeba }]));

const read = async (f: string) => {
  const r = await fetch(dataUrl(f));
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
export function once<T>(file: string, parse: (text: string) => T): Once<T> {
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
export const deExamples = once('de-examples.tsv', parseExamples);

/** What is known of a dictionary word, if the file is there. */
export const moreOf = (lemma: string, pos: string | undefined): More | undefined => (pos ? deMore.now()?.get(key(lemma, pos)) : undefined);

/** Near-synonyms of a word of the site's own. */
export const siteSynonyms = (lemma: string, pos: DePos): MoreSynonym[] => deSite.now()?.synonyms.get(key(lemma, POS_LABEL[pos])) ?? [];

export const exampleOf = (lemma: string, pos: string | undefined): DictExample | undefined => (pos ? deExamples.now()?.get(key(lemma, pos)) : undefined);

/** A data file that is fetched when a page needs it; null until it is there, and for good when it cannot be had. */
export function useOnce<T>(file: Once<T>): T | null {
  const [data, setData] = useState(file.now);
  useEffect(() => {
    let live = true;
    file.get().then((d) => live && setData(d), () => undefined);
    return () => { live = false; };
  }, [file]);
  return data;
}
