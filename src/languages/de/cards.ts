/**
 * Word cards from the site's own German word lists: a clicked word (text plus
 * article, sich, preposition or 可分／不可分) finds its entry here, which adds the
 * part of speech, how it is built and its word family. Words the lists do not
 * have still make a card, without these. An inflected form is traced back to its
 * word, and words with a breakdown (breakdown.ts) bring it and their example.
 */
import type { CardInfo, WordEntry } from '../../core/types';
import { allWords } from './allWords';
import { formIn, isBuilt, partsLine, pick, sure } from './breakdown';
import { glossLine, headword, morphLabel, POS_LABEL, senseOf, toEntry, unmorph, verbParts, wordId, type DeWord } from './lexicon';
import { CONFUSABLES } from './topics/confusables';
import { NVV, type Nvv } from './topics/nvv';
import { VERB_PREPS } from './topics/verbPrep';

const MAX_RELATED = 8;

/** How a card tells words apart (core/cards.ts wordKey). */
export const entryKey = (e: Pick<WordEntry, 'text' | 'say' | 'sense'>) => `${e.text}|${e.say ?? ''}|${e.sense ?? ''}`;

const CASE = { akk: 'Akk', dat: 'Dat' } as const;

/** A fixed phrase as one word: zur Verfügung stellen. */
export function nvvEntry(n: Nvv): WordEntry {
  const bits = [n.gloss, n.prep && n.prepCase ? `${n.prep} +${CASE[n.prepCase]}` : '', n.verb.aux === 'sein' ? '完成式 sein' : ''];
  return { text: n.phrase, gloss: bits.filter(Boolean).join('｜'), en: n.en };
}

/** The part before the base: Um in der Umzug, ver in verstehen. */
const firstPrefix = (w: DeWord) => {
  const parts = w.pos === 'V' ? verbParts(w.morph).prefixes.map((p) => p.text) : w.morph.split(/[+|]/).slice(0, -1);
  return parts[0]?.toLowerCase();
};

interface Index {
  words: Map<string, DeWord>;
  /** Entries by spelling alone, for words clicked in tables and sentences. */
  byText: Map<string, Set<string>>;
  /** Entries by what their card shows, for words read back from Anki: sich freuen auf, der Betroffene. */
  bySay: Map<string, WordEntry[]>;
  info: Map<string, CardInfo>;
  byRoot: Map<string, DeWord[]>;
  confusable: Map<string, DeWord[]>;
}

let cache: Index | undefined;

function build(): Index {
  const said = (e: WordEntry) => { if (e.say) ix.bySay.set(e.say, [...(ix.bySay.get(e.say) ?? []), e]); };
  const ix: Index = { words: new Map(), byText: new Map(), bySay: new Map(), info: new Map(), byRoot: new Map(), confusable: new Map() };
  for (const w of allWords()) {
    const key = entryKey(toEntry(w));
    if (ix.words.has(key)) continue;
    ix.words.set(key, w);
    ix.byText.set(w.text, (ix.byText.get(w.text) ?? new Set()).add(key));
    ix.byRoot.set(w.root, [...(ix.byRoot.get(w.root) ?? []), w]);
    said(toEntry(w));
  }
  for (const set of CONFUSABLES) {
    for (const w of set.words) {
      const key = entryKey(toEntry(w));
      ix.confusable.set(key, [...(ix.confusable.get(key) ?? []), ...set.words]);
    }
  }
  const byId = new Map(VERB_PREPS.map((v) => [v.id, v]));
  for (const v of VERB_PREPS) {
    const e = toEntry(v.word, true);
    const others = (v.contrast ?? []).flatMap((id) => byId.get(id) ?? []).map((x) => toEntry(x.word, true));
    const related = [...others, ...(v.related ?? []).map((w) => toEntry(w, true))].map((x) => x.say ?? x.text);
    // The site's example shows the verb, not always this preposition.
    const { example: _, ...rest } = describe(v.word, e);
    ix.info.set(entryKey(e), { ...rest, related: unique(related, e.say) });
    said(e);
  }
  for (const n of NVV) {
    const e = nvvEntry(n);
    ix.info.set(entryKey(e), { lemma: e.text, pos: ['片語'], meaning: e.gloss, en: e.en, related: n.simple ? [headword(n.simple)] : [] });
  }
  return ix;
}

const index = () => (cache ??= build());

const unique = (list: string[], self?: string) => [...new Set(list)].filter((t) => t !== self).slice(0, MAX_RELATED);

/** How the word is built, its memory path and its example. */
function built(w: DeWord): Pick<CardInfo, 'id' | 'etymology' | 'example'> {
  const id = wordId(w);
  const b = pick('', id);
  if (!b) return {};
  const line = [isBuilt(b.parts) ? partsLine(b.parts) : '', b.focus?.hint ?? ''].filter(Boolean).join('｜');
  const ex = b.focus?.ex;
  return {
    id,
    ...(line ? { etymology: line } : {}),
    ...(ex ? { example: { text: ex.de, translation: ex.zh, form: formIn(b, ex.de) } } : {}),
  };
}

const describe = (w: DeWord, e: WordEntry): Omit<CardInfo, 'related'> => ({
  ...built(w),
  lemma: w.text,
  ...(e.say ? { say: e.say } : {}),
  ...(e.sense ? { sense: e.sense } : {}),
  ...(e.sense && w.pos === 'V' ? { spelled: w.morph } : {}),
  pos: [POS_LABEL[w.pos]],
  ...(w.morph !== unmorph(w.morph) ? { writing: morphLabel(w.morph) } : {}),
  meaning: glossLine(w),
  ...(e.en ? { en: e.en } : {}),
});

/**
 * The words worth seeing next to this one, nearest first: its twin spelled the
 * same (übersetzen（不可分）), those it is easily confused with, the same prefix in another word class (umziehen – der Umzug),
 * the same word class, then the rest of the family.
 */
function family(w: DeWord): string[] {
  const { byRoot, confusable } = index();
  const kin = byRoot.get(w.root) ?? [];
  const prefix = firstPrefix(w);
  const self = headword(w);
  const sense = senseOf(w);
  const twins = kin.filter((k) => headword(k) === self && senseOf(k) !== sense).map((k) => `${self}（${senseOf(k) ?? POS_LABEL[k.pos]}）`);
  const nearest = [
    ...(confusable.get(entryKey(toEntry(w))) ?? []),
    ...(prefix ? kin.filter((k) => k.pos !== w.pos && firstPrefix(k) === prefix) : []),
    ...kin.filter((k) => k.pos === w.pos),
    ...kin,
  ];
  return unique([...twins, ...nearest.map(headword)], self);
}

/** die Erfahrung → Erfahrung, for words that arrive with their article or sich in the text (notes). */
const bare = (text: string) => /^(?:der|die|das|sich) (\S+)$/.exec(text)?.[1];

export function germanCard(word: WordEntry): CardInfo | undefined {
  const { words, byText, bySay, info } = index();
  const known = info.get(entryKey(word));
  if (known) return known;
  const plain = !word.say && !word.sense;
  const cardOf = (w: DeWord): CardInfo => ({ ...describe(w, toEntry(w)), related: family(w) });
  const said = word.say ? [] : (bySay.get(word.text) ?? []).filter((e) => !word.sense || e.sense === word.sense);
  if (said.length === 1) return germanCard(said[0]);
  const inner = bare(word.text);
  if (inner) {
    const hit = germanCard({ ...word, text: inner, say: word.text });
    if (hit) return hit;
    // die Maßnahmen; but die Leiter is not der Leiter.
    const form = plain ? sure(word.text)?.w : undefined;
    return form && form.text !== inner ? cardOf(form) : { lemma: inner, say: word.text, pos: [], related: [], meaning: '' };
  }
  if (plain && word.context) {
    // Er setzt die Arbeit fort: the word is fortsetzen, not setzen.
    const verb = sure(word.text, word.context)?.w;
    if (verb && verb.text !== word.text) return cardOf(verb);
  }
  let w = words.get(entryKey(word));
  if (!w && !word.sense) {
    // Clicked by its spelling, or from a note: only when the lists have one such word.
    const same = [...(byText.get(word.text) ?? [])].filter((k) => !word.say || k.split('|')[1] === word.say);
    if (same.length === 1) w = words.get(same[0]);
  }
  if (!w && plain && !byText.has(word.text)) w = sure(word.text)?.w;
  return w && cardOf(w);
}
