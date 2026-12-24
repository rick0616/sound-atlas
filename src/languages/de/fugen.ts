/**
 * Does a compound take a linking s (Fugen-s)? The word on its left decides: Arbeit gives
 * Arbeitsplatz, Haus gives Haustür. `FUGE_RULES` are what a learner can go by, in the order
 * to ask. `deFugen` is what thousands of compounds really have after each noun, counted by
 * scripts/build_de_fugen.py. The topic (topics/FugenTopic.tsx) shows both next to each
 * other, and fugen.test.ts holds the rules against the counts.
 */
import { entriesOf, lemmasFor, nounOf, type DeDict } from './dict';
import { once } from './more';

export interface LinkUse {
  /** s, es, n, en, er, e, ens, ns or '' for nothing; -e when the noun loses its e (Schulbuch), -es when it takes an s instead (Hilfsmittel); ~ for a plural with another vowel (Länderspiel). */
  link: string;
  /** Different compounds. */
  count: number;
  /** The most usual of them. */
  words: string[];
}

export interface NounLinks {
  /** das Leben, das Essen: also a verb. */
  infinitive: boolean;
  /** Most usual link first. */
  uses: LinkUse[];
}

export const parseFugen = (text: string): Map<string, NounLinks> => new Map(text.split('\n').filter(Boolean).map((l) => {
  const [noun, verb, uses] = l.split('\t');
  return [noun, { infinitive: verb === 'i', uses: uses.split(';').map((u) => {
    const [link, count, words] = u.split(':');
    return { link, count: Number(count), words: words.split(',') };
  }) }];
}));

export const deFugen = once('de-fugen.tsv', parseFugen);

export const hasS = (link: string) => ['s', 'es', '-es', 'ns', 'ens'].includes(link);
export const countOf = (n: NounLinks) => n.uses.reduce((sum, u) => sum + u.count, 0);

export type FugeRuleId = 'sound' | 'suffix' | 'infinitive' | 'e' | 'ending' | 'verbal' | 'plain' | 'last' | 'loan' | 'short' | 'open';

export interface Noun {
  text: string;
  /** das Leben: also a verb. */
  infinitive?: boolean;
}

const VOWELS = /au|äu|eu|ei|ai|ie|aa|ee|oo|[aeiouyäöü]/g;
export const syllables = (s: string) => s.toLowerCase().match(VOWELS)?.length ?? 0;
const PREFIX = '(?:ab|an|auf|aus|bei|be|durch|ein|ent|emp|er|fort|gegen|ge|hinter|hin|miss|mit|nach|rück|über|um|unter|ur|ver|vor|wider|zer|zu|zusammen)';
/** Roots of verbs: with a prefix these take the s (Eingangstür, Vertragspartner). */
export const S_ROOTS = ['gang', 'trieb', 'stieg', 'kunft', 'spruch', 'tritt', 'trag', 'stand', 'griff', 'halt', 'kauf', 'zug', 'ruf', 'sicht', 'schlag', 'kehr', 'fang', 'gleich', 'brauch', 'bruch', 'such', 'bot', 'werb', 'teil', 'richt', 'folg', 'schied', 'band', 'schäft', 'spräch', 'biet'] as const;
/** These do not: Ausbauplan, Unfallort, Einfuhrverbot. */
export const PLAIN_ROOTS = ['bau', 'fall', 'lauf', 'wahl', 'fuhr', 'wehr', 'stoff', 'druck'] as const;
/** At the end of a compound: Menschenrechtslage, Bundestagswahl, Bahnhofsgebäude. */
export const LAST_WORDS = ['recht', 'krieg', 'staat', 'tag', 'rat', 'amt', 'jahr', 'werk', 'hof', 'stück', 'volk'] as const;
const WEEKDAY = /^(?:mon|diens|donners|frei|sams|sonn)tag$/;
const ELEMENT = /(?:alumin|lith|natr|kal|magnes|kalz|calc|hel|ammon|titan|uran|pluton|chrom|kadm|cadm|bar|iridi|palladi|bery|op|siliz)ium$/;
const withPrefix = (roots: readonly string[]) => new RegExp(`(?:^|[a-zäöüß])${PREFIX}(?:${roots.join('|')})$`);
const S_ROOT = withPrefix(S_ROOTS);
const PLAIN_ROOT = withPrefix(PLAIN_ROOTS);
const LAST = new RegExp(`[a-zäöüß]{2}(?:${LAST_WORDS.join('|')})$`);

/** In the order to ask: the first that fits decides. `s` is what it says. */
export const FUGE_RULES: { id: FugeRuleId; s: boolean; test: (lower: string, n: Noun) => boolean }[] = [
  { id: 'sound', s: false, test: (w) => /(?:s|ß|z|x|sch)$/.test(w) },
  { id: 'suffix', s: true, test: (w) => syllables(w) > 1 && !/(?:sprung|schwung)$/.test(w) && (/(?:heit|keit|schaft|tät|ion|tum|ung|ling)$/.test(w) || (/[ieä]um$/.test(w) && !ELEMENT.test(w))) },
  { id: 'infinitive', s: true, test: (_, n) => !!n.infinitive },
  { id: 'e', s: false, test: (w) => /e$/.test(w) },
  { id: 'ending', s: false, test: (w) => syllables(w) > 1 && /(?:er|el|or|ik|ie|ei|ur|enz|anz|ma|[^aeä][aouiy])$/.test(w) },
  { id: 'verbal', s: true, test: (w) => S_ROOT.test(w) && !/nachricht$/.test(w) },
  { id: 'plain', s: false, test: (w) => PLAIN_ROOT.test(w) },
  { id: 'last', s: true, test: (w) => LAST.test(w) && !WEEKDAY.test(w) && !/(?:quad|nit|pi|inse|refe)rat$/.test(w) },
  { id: 'loan', s: false, test: (w) => syllables(w) > 1 && !/^ge|(?:arbeit|zeit|sein|verein)$/.test(w) && /(?:em|om|amm|[aeiu]kt|ell|il|on|ar|är|[^i]et|it|iv|in|ol|al|an|og|port|form|zern|ord|test|if|ent|ist|ant)$/.test(w) },
  { id: 'short', s: false, test: (w) => syllables(w) === 1 },
  { id: 'open', s: false, test: () => true },
];

export const fugeRule = (n: Noun) => FUGE_RULES.find((r) => r.test(n.text.toLowerCase(), n))!;

export interface RuleStats {
  /** Compounds the rule is about, and how many of them have an s. */
  total: number;
  withS: number;
  /** Nouns that do not do what it says, with how many compounds. */
  against: [string, number][];
}

/** How far each rule holds in the counts. */
export function fugeStats(all: Map<string, NounLinks>): Map<FugeRuleId, RuleStats> {
  const out = new Map<FugeRuleId, RuleStats>(FUGE_RULES.map((r) => [r.id, { total: 0, withS: 0, against: [] }]));
  for (const [text, n] of all) {
    const rule = fugeRule({ text, infinitive: n.infinitive });
    const stats = out.get(rule.id)!;
    const total = countOf(n);
    const withS = n.uses.reduce((sum, u) => sum + (hasS(u.link) ? u.count : 0), 0);
    stats.total += total;
    stats.withS += withS;
    const wrong = rule.s ? total - withS : withS;
    if (wrong) stats.against.push([text, wrong]);
  }
  for (const s of out.values()) s.against.sort((a, b) => b[1] - a[1]);
  return out;
}

const LINKS = ['', 's', 'es', 'n', 'en', 'er', 'e', 'ns', 'ens'];
/** der/die/das left out, first letter capital; undefined when it is not one word. */
export function cleanNoun(typed: string): string | undefined {
  const word = typed.trim().replace(/^(?:der|die|das)\s+/i, '').replace(/-$/, '');
  return /^[A-Za-zÄÖÜäöüß]{2,}$/.test(word) ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() : undefined;
}

/** Nouns that look like the first or last word of a compound but are not: Hoch+zeit, Wirt+schaft, Antrags+teller. */
const NOT_FIRST = new Set(['Aus', 'Herzen', 'Hoch', 'Tage', 'Vor', 'Lande']);
const NOT_LAST = new Set(['Schaft', 'Teller', 'Ion']);
/** Last words that are no nouns of their own: Antragsteller, Rechtsprechung. */
const ONLY_LAST = ['steller', 'sprechung'];

const nounText = (d: DeDict, word: string) => (d.byLower.get(word.toLowerCase()) ?? []).find((l) => nounOf(d, l));
/** The dictionary's noun for a word as typed: Häuser → Haus. */
export const nounFor = (d: DeDict, word: string): string | undefined => nounText(d, word) ?? lemmasFor(d, word).find((l) => nounOf(d, l));

export interface Cut {
  /** The noun left of the last joint: Arbeit, in Arbeitsmarktpolitik Arbeitsmarkt. */
  first: string;
  /** As in LinkUse. */
  link: string;
  second: string;
}

/**
 * Cuts a compound before its last word. Of the ways that give two nouns it takes the longest first noun, and for
 * the same place in the word what that noun usually has: Arbeit+s+amt, not Arbeit+samt. Undefined for a word in one piece.
 */
export function cutCompound(d: DeDict, all: Map<string, NounLinks>, word: string): Cut | undefined {
  const lower = word.toLowerCase();
  let best: (Cut & { score: number }) | undefined;
  const consider = (first: string | undefined, link: string, second: string) => {
    if (!first || NOT_FIRST.has(first)) return;
    const n = all.get(first);
    const use = n?.uses.find((u) => u.link === link)?.count ?? 0;
    // A joint nobody uses after this noun is worth less than a noun a little shorter.
    const score = first.length + (n ? (use / countOf(n)) * 3 : 1) - (n && !use ? 4 : 0);
    if (!best || score > best.score) best = { first, link, second, score };
  };
  for (let at = 3; at <= lower.length - 3; at++) {
    const end = lower.charAt(at).toUpperCase() + lower.slice(at + 1);
    const second = ONLY_LAST.includes(end.toLowerCase()) ? end : nounFor(d, end);
    if (!second || NOT_LAST.has(second)) continue;
    const head = lower.slice(0, at);
    for (const link of LINKS) if (head.endsWith(link) && head.length - link.length >= 3) consider(nounText(d, head.slice(0, head.length - link.length)), link, second);
    if (!nounText(d, head)) {
      consider(nounText(d, `${head}e`), '-e', second);
      const plural = /[äöü]/.test(head) ? lemmasFor(d, head.charAt(0).toUpperCase() + head.slice(1)).find((l) => nounOf(d, l)) : undefined;
      if (plural && !/[äöü]/i.test(plural)) consider(plural, '~', second);
    }
    if (head.endsWith('s') && !nounText(d, head.slice(0, -1))) consider(nounText(d, `${head.slice(0, -1)}e`), '-es', second);
  }
  if (!best) return undefined;
  const { first, link, second } = best;
  return { first, link, second };
}

/** Is this noun also a verb (das Leben)? For nouns the counts do not have. */
const isInfinitive = (d: DeDict, noun: string) =>
  /n$/.test(noun) && nounOf(d, noun)?.genders[0] === 'n' && entriesOf(d, noun.toLowerCase()).some((e) => e.pos === '動詞');

/** first + link + second as one word; undefined for a plural with another vowel, which the link does not spell. */
export function join(first: string, link: string, second: string): string | undefined {
  if (link === '~') return undefined;
  const stem = link.startsWith('-') ? first.slice(0, -1) : first;
  return stem + link.replace('-e', '') + second.toLowerCase();
}

export interface Advice {
  /** The word that decides. */
  first: string;
  /** In the dictionary? Otherwise only its ending can say something. */
  known: boolean;
  second?: string;
  /** The compound as typed, when it was one, and its link. */
  typed?: string;
  typedLink?: string;
  rule: FugeRuleId;
  /** What the rule says about the s. */
  ruleS: boolean;
  links?: NounLinks;
  /** What to put after the first word: the most usual link, or without examples what the rule says. */
  link: string;
  /** The compound with that link. */
  built?: string;
  /** The link typed, if hardly anything with this noun has it: Regierungkrise. */
  odd?: string;
}

/**
 * What to put after a noun. Takes the noun (Regierung), a compound (Regierungskrise), two words to join
 * (Regierung Krise), or a compound as the first word of a longer one (Arbeitsmarkt-).
 */
export function adviseFuge(d: DeDict, all: Map<string, NounLinks>, typed: string): Advice | undefined {
  const words = typed.trim().replace(/^(?:der|die|das)\s+/i, '').split(/[\s+]+/).filter(Boolean);
  if (!words.length || words.length > 2) return undefined;
  const [one, two] = words.map(cleanNoun);
  if (!one || (words.length === 2 && !two)) return undefined;
  const cut = two || typed.trim().endsWith('-') ? undefined : cutCompound(d, all, one);
  const first = cut?.first ?? nounFor(d, one) ?? one;
  const links = all.get(first);
  const rule = fugeRule({ text: first, infinitive: links?.infinitive ?? isInfinitive(d, first) });
  const link = links?.uses[0].link ?? (rule.s ? 's' : '');
  const second = cut?.second ?? two;
  const share = links && cut ? (links.uses.find((u) => u.link === cut.link)?.count ?? 0) / countOf(links) : 1;
  // A word of the dictionary is right as it is, however rare its joint: Arbeitgeber.
  const odd = links && cut && countOf(links) >= 5 && share < 0.02 && !nounFor(d, one) ? cut.link : undefined;
  return {
    first, known: !!nounFor(d, first), second, ...(cut ? { typed: one, typedLink: cut.link } : {}), rule: rule.id, ruleS: rule.s, links, link,
    ...(second ? { built: join(first, link, second) } : {}), ...(odd === undefined ? {} : { odd }),
  };
}
