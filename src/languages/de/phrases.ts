/**
 * Fixed phrases as something to look up: noun + verb (eine Entscheidung treffen,
 * topics/nvv.ts), words learned with their preposition (sich freuen auf,
 * topics/verbPrep.ts), spoken replies (Kein Ding!, topics/replies.ts) and the
 * connectors no word list has (mit Blick auf, hingegen, topics/connectors.ts).
 * Found by German, Chinese or English; each is one card.
 */
import type { CardExample, WordEntry } from '../../core/types';
import { find, inflected, meaningScore, pick, sure, type Entry } from './breakdown';
import { search, type EnglishQuery, type Found } from './byEnglish';
import { ARTICLE, toEntry, unmorph, wordId, type DeWord } from './lexicon';
import { NVV, type Nvv } from './topics/nvv';
import { connectorEntry, connectorOf, CONNECTORS, formOfConnector, type Connector } from './topics/connectors';
import { formOfReply, REPLIES, type Reply } from './topics/replies';
import { VERB_PREPS, type VerbPrep } from './topics/verbPrep';

export interface Phrase {
  /** Names it in links and on cards: P:zur-verfuegung-stellen. */
  id: string;
  /** As cards and the drawer take it. */
  entry: WordEntry;
  /** zur Verfügung stellen; sich freuen auf. */
  text: string;
  gloss: string;
  en: string;
  /** auf +Akk */
  gov?: string;
  /** The word whose pieces are shown: the noun, or the word with the preposition. A reply or connector has none. */
  word?: DeWord;
  examples: CardExample[];
  nvv?: Nvv;
  reply?: Reply;
  connector?: Connector;
  /** Lowercase words of the phrase, without articles and sich. */
  tokens: string[];
}

const CASE = { akk: 'Akk', dat: 'Dat' } as const;
const SKIP = new Set([...Object.values(ARTICLE), 'den', 'dem', 'ein', 'eine', 'einen', 'einem', 'einer', 'sich']);

/** infrage is another way to write in Frage. */
const tokensOf = (s: string) =>
  (s.toLowerCase().replace(/\b(in|zu)(frage|gunsten|lasten)\b/g, '$1 $2').match(/\p{L}+/gu) ?? []).filter((t) => !SKIP.has(t));

/** A noun-verb phrase as one word: zur Verfügung stellen. */
export function nvvEntry(n: Nvv): WordEntry {
  const bits = [n.gloss, n.prep && n.prepCase ? `${n.prep} +${CASE[n.prepCase]}` : '', n.verb.aux === 'sein' ? '完成式 sein' : ''];
  return { text: n.phrase, gloss: bits.filter(Boolean).join('｜'), en: n.en };
}

/** The phrase without its verb and preposition: zur Verfügung, eine Entscheidung. */
const nounPart = (n: Nvv) => n.phrase.split(' ').slice(0, n.phrase.split(' ').indexOf(n.verb.text)).join(' ');

/** What a card marks in the example: as much of the phrase as stands there in one piece. */
const formOf = (n: Nvv) => [n.phrase, nounPart(n), n.noun.text].find((t) => n.example.sentence.includes(t));

function ofNvv(n: Nvv): Phrase {
  const form = formOf(n);
  return {
    id: `P:${n.id}`, entry: nvvEntry(n), text: n.phrase, gloss: n.gloss, en: n.en, word: n.noun, nvv: n,
    ...(n.prep && n.prepCase ? { gov: `${n.prep} +${CASE[n.prepCase]}` } : {}),
    examples: [{ text: n.example.sentence, translation: n.example.gloss, ...(form ? { form } : {}) }],
    tokens: tokensOf(n.phrase).filter((t) => t !== n.prep),
  };
}

function ofVerbPrep(v: VerbPrep): Phrase {
  const entry = toEntry(v.word, true);
  const text = entry.say ?? entry.text;
  return {
    id: `P:${v.id}`, entry, text, gloss: v.gloss, en: v.word.en ?? '', word: v.word, gov: `${v.prep} +${CASE[v.case]}`,
    // One piece, or two for a split verb: hingewiesen; weist … hin.
    examples: v.examples.map((x) => ({ text: x.sentence, translation: x.gloss, ...(x.pieces[0] ? { form: x.pieces[0] } : {}) })),
    tokens: tokensOf(text),
  };
}

export const replyEntry = (r: Reply): WordEntry => ({ text: r.text, gloss: r.gloss, en: r.en });

/** Its example is the whole exchange: a reply means little without the line before it. */
function ofReply(r: Reply): Phrase {
  const form = formOfReply(r);
  return {
    id: `P:${r.id}`, entry: replyEntry(r), text: r.text, gloss: r.gloss, en: r.en, reply: r,
    examples: [{ text: `„${r.a.de}“ – „${r.b.de}“`, translation: `「${r.a.zh}」「${r.b.zh}」`, ...(form ? { form } : {}) }],
    tokens: tokensOf(r.text),
  };
}

function ofConnector(c: Connector): Phrase {
  return {
    id: `P:c-${c.id}`, entry: connectorEntry(c), text: c.text, gloss: c.gloss, en: c.en, connector: c, ...(c.gov ? { gov: c.gov } : {}),
    examples: c.examples.map((x) => { const form = formOfConnector(c, x.de); return { text: x.de, translation: x.zh, ...(form ? { form } : {}) }; }),
    tokens: tokensOf(c.text),
  };
}

const CONNECTING = ['Adv', 'P', 'A'];

/** The entry of a connector that is in the word lists, too: jedoch, angesichts, entsprechend. */
const listed = (c: Connector): Entry | undefined => find(c.text).find((e) => e.w.text === c.text && CONNECTING.includes(e.w.pos));

/** The other way round: what the topic of connectors has on a word of the lists. */
export const connectorAt = (e: Entry): Connector | undefined => (CONNECTING.includes(e.w.pos) ? CONNECTORS.find((c) => c.text === e.w.text) : undefined);

/** A connector as cards take it: the word of the lists if there is one, so that nobody collects it twice. */
export const connectorWord = (c: Connector): WordEntry => { const e = listed(c); return e ? toEntry(e.w) : connectorEntry(c); };

let list: Phrase[] | null = null;
export const phrases = (): Phrase[] =>
  (list ??= [...NVV.map(ofNvv), ...VERB_PREPS.map(ofVerbPrep), ...REPLIES.map(ofReply), ...CONNECTORS.filter((c) => !listed(c)).map(ofConnector)]);

/** The connector typed or tapped, by any of its spellings, unless it is in the word lists. */
export const connectorPhrase = (typed: string): Phrase | undefined => { const c = connectorOf(typed); return c && phraseById(`P:c-${c.id}`); };

let byId: Map<string, Phrase> | null = null;
export const phraseById = (id: string): Phrase | undefined =>
  id.startsWith('P:') ? (byId ??= new Map(phrases().map((p) => [p.id, p]))).get(id) : undefined;

/** With or without sich: verlassen is worth seeing next to sich verlassen auf. */
const wordKey = (w: DeWord) => `${w.pos} ${w.text}`;

let byWord: Map<string, Phrase[]> | null = null;
/** The words of a reply worth coming from: a noun inside it (Kein Problem) or an everyday spoken word (Quatsch, mitgekriegt). */
function wordsOfReply(text: string): DeWord[] {
  const tokens: string[] = text.match(/\p{L}{4,}/gu) ?? [];
  return tokens.flatMap((t) => {
    const e = sure(text.startsWith(t) ? t.toLowerCase() : t) ?? sure(t);
    // Macht nichts has nothing to do with die Macht.
    return e && (e.focus?.area === 'talk' || (e.w.pos === 'N' && !text.startsWith(t) && /^\p{Lu}/u.test(t))) ? [e.w] : [];
  });
}

/** Phrases with a word in them: Entscheidung, treffen and entscheiden all lead to eine Entscheidung treffen. */
export function phrasesWith(e: Entry): Phrase[] {
  if (!byWord) {
    byWord = new Map();
    for (const p of phrases()) {
      const words = p.nvv ? [p.nvv.noun, p.nvv.verb, ...(p.nvv.simple ? [p.nvv.simple] : [])] : p.word ? [p.word] : wordsOfReply(p.text);
      for (const k of new Set(words.map(wordKey))) byWord.set(k, [...(byWord.get(k) ?? []), p]);
    }
  }
  return byWord.get(wordKey(e.w)) ?? [];
}

const NOUN_LIKE = /^\p{L}{4,}$/u;

/** Verbs a reply cuts short; written out they are the same reply: Ich habe keinen Bock. */
const CUT = /\b(hab|find|glaub|sag|schaff|versteh|kenn|drück|meld|geh)e\b/g;
/** A reply as it may be typed: no punctuation, gibt's or gibts, hab or habe. */
const said = (s: string) =>
  (s.toLowerCase().replace(/['’]/g, '').match(/\p{L}+/gu) ?? []).join(' ').replace(CUT, '$1');

let bySaid: Map<string, Phrase> | null = null;
const replyFor = (query: string): Phrase | undefined =>
  (bySaid ??= new Map(phrases().filter((p) => p.reply).map((p) => [said(p.text), p]))).get(said(query));

/**
 * Phrases for something typed in German with more than one word. `exact`: the
 * query is the phrase, whatever its article (Entscheidung treffen, freuen auf);
 * otherwise phrases that have every word of it (zur Verfügung).
 */
export function findPhrases(query: string): { exact?: Phrase; list: Phrase[] } {
  // doch is „aber“, Doch! a reply.
  const fixed = [connectorPhrase(query), replyFor(query)].filter((p) => p !== undefined);
  if (fixed.length) return { exact: fixed.find((p) => p.text === query.trim()) ?? fixed[fixed.length - 1], list: fixed };
  const q = tokensOf(query);
  if (q.length < 2 || !q.some((t) => NOUN_LIKE.test(t))) return { list: [] };
  const hits = phrases().filter((p) => q.every((t) => p.tokens.includes(t) || p.nvv?.prep === t));
  const whole = hits.filter((p) => p.tokens.every((t) => q.includes(t)));
  // sich erinnern an and erinnern an are two phrases.
  const refl = /\bsich\b/i.test(query);
  return { exact: whole.find((p) => refl === p.text.startsWith('sich ')) ?? whole[0], list: hits };
}

const verbForms = new Map<string, Set<string>>();
/** Is `token` a form of the verb of a noun-verb phrase? */
function isForm(verb: DeWord, token: string): boolean {
  const key = wordId(verb);
  if (!verbForms.has(key)) verbForms.set(key, new Set([unmorph(verb.morph), ...inflected(verb)].map((f) => f.toLowerCase())));
  return verbForms.get(key)!.has(token) || find(token).some((e) => e.key === key);
}

/** Long enough to be the reply and not two words that happen to meet, like und dann: three words, or a noun in second place (Kein Ding). */
const telling = (text: string) => text.split(' ').length > 2 || / \p{Lu}/u.test(text);

/**
 * Phrases a sentence uses: Er stellt uns das Auto zur Verfügung. The noun of a noun-verb
 * phrase must stand there, and a form of its verb; a reply or connector must stand there word for word.
 */
export function phrasesIn(sentence: string): Phrase[] {
  const tokens: string[] = sentence.toLowerCase().match(/\p{L}+/gu) ?? [];
  const whole = ` ${said(sentence)} `;
  return phrases().filter(({ nvv, reply, connector, text }) => {
    if (connector) return / /.test(text) && !text.includes('…') && Boolean(formOfConnector(connector, sentence));
    if (reply) return telling(reply.text) && whole.includes(` ${said(reply.text)} `);
    if (!nvv) return false;
    const part = nounPart(nvv).toLowerCase().split(' ');
    const noun = part[part.length - 1];
    // eine Entscheidung treffen is also keine or zwei Entscheidungen; zur Verfügung stays as it is, zu einem Ergebnis may take an adjective.
    const free = part.length === 1 || /^eine?n?$/.test(part[0]);
    const forms = free ? [noun, ...inflected(nvv.noun).map((f) => f.toLowerCase())] : [noun];
    const there = tokens.some((t, i) => forms.includes(t) && (free || tokens.slice(Math.max(0, i - (part.length > 2 ? 3 : 1)), i).includes(part[0])));
    return there && tokens.some((t) => isForm(nvv.verb, t));
  });
}

/** By Chinese meaning, whole meanings first. */
export function phrasesByMeaning(zh: string, limit = 12): Phrase[] {
  const q = zh.trim();
  return phrases()
    .map((p) => ({ p, s: meaningScore(p.gloss, q) }))
    .filter((x) => x.s)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.p);
}

/** By English meaning, best first: make a decision, look forward to. */
export const phrasesByEnglish = ({ text, asks }: EnglishQuery): Found<Phrase>[] =>
  search(phrases(), (p) => (p.en ? [p.en] : []), (p) => (asks === 'V' && (p.nvv || p.word?.pos === 'V') ? 20 : 0), text);

/** The single verb that says the same: bereitstellen for zur Verfügung stellen. */
export const simpleOf = (p: Phrase): Entry | undefined => (p.nvv?.simple ? pick('', wordId(p.nvv.simple)) : undefined);
