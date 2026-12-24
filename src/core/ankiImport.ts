/**
 * From Anki back into the word cards: a text file Anki exported, or a deck read
 * from a running Anki through AnkiConnect, which also brings the review
 * progress. ankiNotes.ts reads what is in the notes.
 */
import { parseAnkiText, type AnkiWord, type RawNote } from './ankiNotes';
import {
  analyzeWithReading, cardFront, cardSentence, draftCard, invoke, loadCards, removeCards, saveCards, type Card, type CardDraft,
} from './cards';
import { loadPieceMemos } from './pieceMemos';
import { getLanguage } from './registry';
import { fromAnki, lastStudied, type Srs } from './srs';
import { newId } from './store';
import type { LanguageModule, WordExplanation } from './types';

// ------------------------------------------------------------------ reading

/** Notes in a file the learner picked. Throws a readable error for files of another kind. */
export async function readAnkiFile(file: File): Promise<RawNote[]> {
  const head = new TextDecoder('latin1').decode(await file.slice(0, 16).arrayBuffer());
  if (/^PK/.test(head) || /^SQLite/.test(head) || /\.(apkg|colpkg|anki2)$/i.test(file.name)) {
    throw new Error('這是 Anki 的牌組檔（.apkg），這裡讀不了。請在 Anki 匯出時把格式改成「純文字筆記」（Notes in Plain Text），或用「從開著的 Anki 讀取」。');
  }
  const notes = parseAnkiText(await file.text());
  if (!notes.length) throw new Error('這個檔案裡沒有筆記。');
  return notes;
}

export const ankiDecks = async (): Promise<string[]> => ((await invoke('deckNames')) as string[]).sort((a, b) => a.localeCompare(b));

/** Anki's search for a deck and its subdecks; `_` and `*` are wildcards there. */
export const deckQuery = (deck: string) => `deck:"${deck.replace(/[\\"*_]/g, '\\$&')}"`;

const BATCH = 200;

interface NoteInfo { modelName: string; tags: string[]; fields: Record<string, { value: string; order: number }>; cards: number[] }
interface CardInfo { cardId: number; type: number; interval: number; reps: number; lapses: number; mod: number }

/** The notes of a deck with the progress of each note's first card (word → meaning). */
export async function readAnkiDeck(deck: string, onProgress?: (done: number, all: number) => void): Promise<RawNote[]> {
  const ids: number[] = await invoke('findNotes', { query: deckQuery(deck) });
  ids.sort((a, b) => a - b); // ids are creation times
  const out: RawNote[] = [];
  for (let k = 0; k < ids.length; k += BATCH) {
    onProgress?.(k, ids.length);
    const notes = ((await invoke('notesInfo', { notes: ids.slice(k, k + BATCH) })) as NoteInfo[]).filter((n) => n.fields);
    const progress = await ankiProgress(notes.flatMap((n) => n.cards.slice(0, 1)));
    for (const n of notes) {
      const fields = Object.entries(n.fields).sort(([, a], [, b]) => a.order - b.order);
      const srs = progress.get(n.cards[0]);
      out.push({ type: n.modelName, names: fields.map(([name]) => name), fields: fields.map(([, f]) => f.value), tags: n.tags, ...(srs ? { srs } : {}) });
    }
  }
  return out;
}

async function ankiProgress(cards: number[]): Promise<Map<number, Srs>> {
  const out = new Map<number, Srs>();
  if (!cards.length) return out;
  const studied = ((await invoke('cardsInfo', { cards })) as CardInfo[]).filter((c) => c.type);
  if (!studied.length) return out;
  const ids = studied.map((c) => c.cardId);
  const factors: number[] = await invoke('getEaseFactors', { cards: ids });
  const reviews: Record<string, { id: number; ease: number }[]> = await invoke('getReviewsOfCards', { cards: ids });
  studied.forEach((c, k) => {
    // Rescheduling by hand is logged too, with no answer. A deck may come without its log.
    const at = (reviews[c.cardId] ?? []).filter((r) => r.ease > 0).map((r) => r.id);
    const [first, last] = at.length ? [Math.min(...at), Math.max(...at)] : [c.mod * 1000, c.mod * 1000];
    const srs = fromAnki({ ...c, factor: factors[k], first, last });
    if (srs) out.set(c.cardId, srs);
  });
  return out;
}

// ------------------------------------------------------------------ cards

/** A word from Anki as a card of the site. */
export type AnkiDraft = CardDraft & { srs?: Srs };

const squeeze = (s = '') => s.replace(/\s+/g, ' ').trim();

/** The card for a word read from Anki: what Anki says, and what the site knows about the word where Anki says nothing. */
export function draftFromAnki(lang: LanguageModule, w: AnkiWord, pieceLines: Set<string> = new Set()): AnkiDraft {
  const entry = { text: w.word, gloss: w.meaning, sense: w.sense, pron: w.pron };
  // The front stays as it is in Anki: a form is not traced back to another word (가지 → 갖다, ging → gehen), only its article may be added.
  const info = lang.cardFor?.(entry);
  const known = info && (info.lemma === w.word || info.say === w.word || w.word.endsWith(` ${info.lemma}`));
  const read = lang.explain?.(w.word)?.[0];
  const explain: WordExplanation = read?.lemma === w.word ? read : { surface: w.word, lemma: w.word, parts: [], confidence: 'guess' };
  const d: AnkiDraft = draftCard(known ? lang : { ...lang, cardFor: undefined }, { ...entry, explain });

  if (w.own) {
    // cardFields' own layout: nothing to guess, except what the Cards page added for Anki.
    if (w.pron) Object.assign(d, { pron: w.pron, roman: w.roman ?? '' });
    if (w.related?.length) d.related = w.related;
    for (const k of ['pos', 'writing', 'etymology', 'source'] as const) if (w[k]) d[k] = w[k];
    if (info?.en && d.meaning.endsWith(`｜${info.en}`)) d.meaning = d.meaning.slice(0, -info.en.length - 1);
  } else if (!d.pron && w.pron) d.pron = w.pron;

  const memo = w.memo?.split('\n').filter((l) => !(w.own && pieceLines.has(l))).join('\n');
  if (memo) d.memo = memo;
  if (w.definition) d.definition = w.definition;
  // Topics the site sorts the word under are looked up, not kept.
  if (w.topics && w.topics.join() !== (known ? info.topics : undefined)?.join()) d.topics = w.topics;
  // The site's example went to Anki as the sentence: it is still the site's.
  if (w.sentence && squeeze(w.sentence) !== squeeze(d.example?.text)) {
    d.sentence = w.sentence;
    if (w.form) d.word = w.form;
    if (w.translation) d.translation = w.translation;
  }
  if (w.srs) d.srs = w.srs;
  return d;
}

/** The language a word goes to: the one its tags name, for cards sent from this site, else `code`. */
export const wordLang = (w: AnkiWord, code: string) => (w.own && w.tags.find((t) => getLanguage(t))) || code;

/** Cards beyond this many are not looked up one by one afterwards for their part of speech (`useCardPos`), which asks Wiktionary for Korean. */
const LOOK_UP_POS = 100;

/** Cards for `words`, loading what their languages need to read them; a word that data cannot be loaded for still gets its card. */
export async function draftsFromAnki(words: AnkiWord[], code: string, onLoad?: (what: string) => void): Promise<AnkiDraft[]> {
  const langs = new Map([...new Set(words.map((w) => wordLang(w, code)))].map((c) => [c, getLanguage(c)!]));
  for (const [c, lang] of langs) {
    // Large data (the Japanese tokenizer) only for 漢字 that come without a reading.
    const needs = !lang.explainDataSize || words.some((w) => wordLang(w, code) === c && !(w.own && w.pron) && analyzeWithReading(lang, w.word, w.pron)?.unread);
    if (!lang.loadExplainData || !needs) continue;
    if (lang.explainDataSize) onLoad?.(`下載${lang.name}斷詞字典（${lang.explainDataSize}）…`);
    await lang.loadExplainData().catch(() => {});
  }
  const lines = new Set(loadPieceMemos().flatMap((m) => m.memo.split('\n').map((l, k) => (k ? l : `${m.piece} ${l}`))));
  const drafts = words.map((w) => draftFromAnki(langs.get(wordLang(w, code))!, w, lines));
  return drafts.length > LOOK_UP_POS ? drafts.map((d) => ({ ...d, pos: d.pos ?? '' })) : drafts;
}

// ------------------------------------------------------------------ into the list

export interface ImportResult {
  added: Card[];
  /** Cards that were here and got something from Anki, as they were before. */
  before: Card[];
  /** Notes whose card was here already, with nothing new. */
  same: number;
}

/** What a card that is already here takes from Anki: what it has none of, and the progress when it was studied there on a later day. */
function fill(c: Card, d: AnkiDraft): Partial<Card> {
  const out: Partial<Card> = {};
  if (!c.meaning && d.meaning) out.meaning = d.meaning;
  if (!c.memo && d.memo) out.memo = d.memo;
  if (!c.definition && d.definition) out.definition = d.definition;
  if (!c.topics && d.topics) out.topics = d.topics;
  if (!c.sentence && d.sentence && squeeze(d.sentence) !== squeeze(c.example?.text)) Object.assign(out, { sentence: d.sentence, word: d.word });
  if (d.translation && !c.translation && squeeze(out.sentence ?? c.sentence) === squeeze(d.sentence)) out.translation = d.translation;
  if (d.srs && (!c.srs || lastStudied(d.srs) > lastStudied(c.srs))) out.srs = c.srs ? { ...d.srs, first: Math.min(c.srs.first, d.srs.first) } : d.srs;
  return out;
}

/**
 * Put cards from Anki into a list of cards. The same word with the same
 * sentence is the same card (as in `addCard`); a word without a sentence is
 * any card of that word.
 */
export function mergeDrafts(cards: Card[], drafts: AnkiDraft[], now = Date.now()): ImportResult & { cards: Card[] } {
  const list = [...cards];
  const old = new Map(cards.map((c) => [c.id, c]));
  const key = (c: Pick<Card, 'lang' | 'lemma' | 'say'>) => `${c.lang}|${cardFront(c)}`;
  const at = new Map<string, number[]>();
  list.forEach((c, k) => at.set(key(c), [...(at.get(key(c)) ?? []), k]));
  const touched = new Set<string>();
  let same = 0;

  const fresh: number[] = [];
  for (const d of drafts) {
    const twins = (at.get(key(d)) ?? []).filter((k) => !d.sense || list[k].sense === d.sense);
    const bare = twins.find((k) => !list[k].sentence);
    const hit = d.sentence ? twins.find((k) => squeeze(cardSentence(list[k])?.text) === squeeze(d.sentence)) ?? bare : bare ?? twins[0];
    if (hit === undefined) {
      // As in addCards: the first is studied first, and the list shows the newest first.
      const t = now + fresh.length;
      fresh.push(list.length);
      at.set(key(d), [...(at.get(key(d)) ?? []), list.length]);
      list.push({ ...d, id: newId(), createdAt: t, updatedAt: t });
      continue;
    }
    const c = list[hit];
    const patch = fill(c, d);
    if (Object.keys(patch).length) {
      list[hit] = { ...c, ...patch, updatedAt: now };
      if (old.has(c.id)) touched.add(c.id);
    } else same++;
  }
  const added = fresh.map((k) => list[k]);
  return {
    cards: [...[...added].reverse(), ...list.slice(0, cards.length)],
    added, before: [...touched].map((id) => old.get(id)!), same,
  };
}

/** Save cards from Anki. Throws a readable error, changing nothing, when the browser's storage is full. */
export function importDrafts(drafts: AnkiDraft[]): ImportResult {
  const { cards, ...result } = mergeDrafts(loadCards(), drafts);
  if (result.added.length || result.before.length) saveCards(cards);
  return result;
}

export function undoImport({ added, before }: ImportResult) {
  if (added.length) removeCards(added.map((c) => c.id));
  if (!before.length) return;
  const old = new Map(before.map((c) => [c.id, c]));
  saveCards(loadCards().map((c) => (old.has(c.id) ? { ...old.get(c.id)!, updatedAt: Date.now() } : c)));
}
