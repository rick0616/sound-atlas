/**
 * The German dictionary (Wiktionary via Wiktextract, about 32,000 frequent lemmas) and
 * its form index, built by scripts/build_de_dict.py into public/data/de-dict.tsv and
 * de-forms.tsv and fetched once when the dictionary, the gender tool or a test needs them.
 */
import type { Gender } from './lexicon';

export type DeGender = Gender | 'pl';

export interface DeEntry {
  lemma: string;
  /** Part of speech in Chinese: 名詞, 動詞, 形容詞… */
  pos: string;
  /** Nouns: genders, most usual first (Joghurt: m, n); 'pl' for plural-only nouns (Leute). */
  genders: DeGender[];
  /** Nouns: genitive singular forms (Tages, Tags). */
  genitive: string[];
  /** Nouns: plural forms; empty when the dictionary gives none, ['-'] when there is none. */
  plural: string[];
  /** Verbs: 3rd person singular present (versteht, kommt an), preterite, past participle, auxiliaries. */
  verb?: { present: string; past: string[]; participle: string[]; aux: string[] };
  /** Adjectives: comparative and superlative (größer, am größten). */
  comparison?: { comparative: string[]; superlative: string[] };
  /** IPA from Wiktionary, without slashes. */
  ipa: string;
  /** English senses, most useful first. */
  senses: string[];
  /** First sentence of the etymology (English). */
  etymology: string;
  /** What the word is made of, one level deep, as spelled in it: zuständ=Zustand, -ig (scripts/build_de_dict.py). */
  pieces: string[];
  /** n-Deklination noun (der Kollege, den Kollegen). */
  weak: boolean;
  /** Declined like an adjective (der Angestellte, ein Angestellter). */
  adjectival: boolean;
  separable: boolean;
  strong: boolean;
  irregular: boolean;
  /** Frequency rank of the lemma (1 = most frequent); Infinity when the list does not have it. */
  rank: number;
}

export interface DeDict {
  entries: DeEntry[];
  /** Lemma → its entries (Band: das, der, die). */
  byLemma: Map<string, DeEntry[]>;
  /** Lowercase lemma → lemmas spelled that way (weg → weg, Weg). */
  byLower: Map<string, string[]>;
  /** Inflected form → lemmas, most frequent first (verstand → verstehen, Verstand is its own lemma). */
  forms: Map<string, string[]>;
}

const split = (s: string | undefined, sep: string) => (s ? s.split(sep).filter(Boolean) : []);

export function parseDeDict(dictText: string, formsText = ''): DeDict {
  const entries: DeEntry[] = [];
  const byLemma = new Map<string, DeEntry[]>();
  const byLower = new Map<string, string[]>();
  for (const line of dictText.split('\n')) {
    if (!line) continue;
    const [lemma, pos, gender, inf = '', ipa = '', senses, etym = '', flags, rank, pieces] = line.split('\t');
    const f = new Set(split(flags, ','));
    const parts = inf.split('|');
    const e: DeEntry = {
      lemma,
      pos,
      genders: split(gender, '|') as DeGender[],
      genitive: [],
      plural: [],
      ipa,
      senses: split(senses, '；'),
      etymology: etym,
      pieces: split(pieces, '|'),
      weak: f.has('weak'),
      adjectival: f.has('adj'),
      separable: f.has('sep'),
      strong: f.has('st'),
      irregular: f.has('irr'),
      rank: rank ? Number(rank) : Infinity,
    };
    if (pos === '名詞') {
      e.genitive = split(parts[0], '/');
      e.plural = split(parts[1], '/');
    } else if (pos === '動詞' && inf) {
      e.verb = { present: parts[0] ?? '', past: split(parts[1], '/'), participle: split(parts[2], '/'), aux: split(parts[3], '/') };
    } else if (pos === '形容詞' && inf) {
      e.comparison = { comparative: split(parts[0], '/'), superlative: split(parts[1], '/') };
    }
    entries.push(e);
    const list = byLemma.get(lemma);
    if (list) list.push(e);
    else {
      byLemma.set(lemma, [e]);
      const lower = lemma.toLowerCase();
      byLower.set(lower, [...(byLower.get(lower) ?? []), lemma]);
    }
  }
  const forms = new Map<string, string[]>();
  for (const line of formsText.split('\n')) {
    const [form, lemmas] = line.split('\t');
    if (form && lemmas) forms.set(form, lemmas.split('|'));
  }
  // The index has the forms people use often; the entries themselves name the rest (Tierärztinnen).
  const more = new Map<string, string[]>();
  for (const e of entries) {
    const named = [...e.plural, ...e.genitive, ...(e.verb ? [e.verb.present, ...e.verb.past, ...e.verb.participle] : []), ...(e.comparison?.comparative ?? [])];
    for (const f of named) {
      // geht hervor: hervorgeht at the end of a clause
      const form = e.separable ? f.replace(/^(\S+) (\S+)$/, '$2$1') : f;
      if (!form || form === '-' || /\s/.test(form) || forms.has(form) || byLemma.has(form)) continue;
      const of = more.get(form) ?? [];
      if (!of.includes(e.lemma)) more.set(form, [...of, e.lemma]);
    }
  }
  for (const [form, lemmas] of more) forms.set(form, lemmas);
  return { entries, byLemma, byLower, forms };
}

/**
 * Dictionary forms a word can be, most likely first: the word itself if it is a lemma,
 * then what it is a form of (Bücher → Buch, ging → gehen), then the same word with
 * other capitals (sentence-initial Heute → heute; weg → Weg).
 */
export function lemmasFor(d: DeDict, word: string): string[] {
  const w = word.trim();
  const out: string[] = [];
  const push = (l: string) => { if (!out.includes(l)) out.push(l); };
  if (d.byLemma.has(w)) push(w);
  for (const l of d.forms.get(w) ?? []) push(l);
  const lower = w.toLowerCase();
  const cap = lower.charAt(0).toUpperCase() + lower.slice(1);
  for (const v of [lower, cap]) {
    if (v === w) continue;
    if (d.byLemma.has(v)) push(v);
    for (const l of d.forms.get(v) ?? []) push(l);
  }
  for (const l of d.byLower.get(lower) ?? []) push(l);
  return out.length ? out : byEnding(d, w);
}

/** Forms no list names, by their ending: ukrainischen, gestiegenen, drohender, (in) Medienberichten, einzusparen. */
function byEnding(d: DeDict, w: string): string[] {
  const has = (l: string, ...pos: string[]) => (d.byLemma.get(l) ?? []).some((e) => pos.includes(e.pos));
  const of = (f: string, ...pos: string[]) => [...(has(f, ...pos) ? [f] : []), ...(d.forms.get(f) ?? []).filter((l) => has(l, ...pos))];
  if (/^\p{Lu}/u.test(w)) {
    if (/[^sn]n$/.test(w)) {
      const plural = of(w.slice(0, -1), '名詞').filter((l) => (d.byLemma.get(l) ?? []).some((e) => e.plural.includes(w.slice(0, -1))));
      if (plural.length) return plural;
    }
    // Russlands; Wirtschafts- und Finanzpolitik
    if (w.endsWith('s') && has(w.slice(0, -1), '專有名詞')) return [w.slice(0, -1)];
    if (/(ung|heit|keit|schaft|ion|tät)s$/.test(w) && has(w.slice(0, -1), '名詞')) return [w.slice(0, -1)];
    // Ukrainische Truppen; die Flüchtenden
    return w === w.toUpperCase() ? [] : byEnding(d, w.toLowerCase());
  }
  const adj = /^(.{3,}?)e[nrsm]?$/.exec(w)?.[1];
  for (const a of [adj, w]) {
    if (!a) continue;
    if (has(a, '形容詞')) return [a];
    const participle = of(a, '動詞', '形容詞');
    if (participle.length) return participle;
    if (/(en|rn|ln)d$/.test(a) && has(a.slice(0, -1), '動詞')) return [a.slice(0, -1)];
  }
  const zu = /^(\p{L}{2,})zu(\p{L}{4,}n)$/u.exec(w);
  return zu && has(zu[1] + zu[2], '動詞') ? [zu[1] + zu[2]] : [];
}

/** Entries of a lemma in dictionary order (Band: das Band, der Band, die Band). */
export const entriesOf = (d: DeDict, lemma: string): DeEntry[] => d.byLemma.get(lemma) ?? [];

/** The first noun entry of a lemma (Band → das Band, ribbon). */
export const nounOf = (d: DeDict, lemma: string): DeEntry | undefined => entriesOf(d, lemma).find((e) => e.pos === '名詞');

const url = (f: string) => `${import.meta.env.BASE_URL}data/${f}`;

let loader = async (): Promise<[string, string]> => {
  const [d, f] = await Promise.all([fetch(url('de-dict.tsv')), fetch(url('de-forms.tsv'))]);
  if (!d.ok || !f.ok) throw new Error('德文字典載入失敗');
  return [await d.text(), await f.text()];
};
let promise: Promise<DeDict> | null = null;
let loaded: DeDict | null = null;

/** Replace how the two TSV files are read (tests read them from disk). */
export function setDeDictLoader(load: () => Promise<[string, string]>) {
  loader = load;
  promise = null;
  loaded = null;
}

/** Fetches the dictionary (about 5.5 MB, 2 MB gzipped) and the form index once. */
export function loadDeDict(): Promise<DeDict> {
  promise ??= loader().then(([d, f]) => (loaded = parseDeDict(d, f)));
  promise.catch(() => (promise = null));
  return promise;
}

/** The dictionary if it has finished loading. */
export const deDictNow = () => loaded;
