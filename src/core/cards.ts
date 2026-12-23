/**
 * Personal word cards, kept in localStorage and reviewed on the site with
 * spaced repetition (srs.ts); still exportable to Anki as TSV or sent straight
 * to a running Anki through the AnkiConnect add-on.
 */
import { useEffect } from 'react';
import { answer, type Grade, type Srs } from './srs';
import { createStore, newId, type Stored } from './store';
import type { Analysis, LanguageModule, WordInfo } from './types';

export interface Card extends Stored {
  lang: string;
  /** As clicked / typed (may be inflected). */
  word: string;
  /** Dictionary form. */
  lemma: string;
  /** Which word `lemma` is, when the spelling does not say: über|setzen or über+setzen (`WordInfo.id`). */
  wid?: string;
  /** How the word is shown, when not as `lemma`: die Voraussetzung, sich verlaufen. */
  head?: string;
  pron: string;
  roman: string;
  meaning: string;
  /** Part(s) of speech in Chinese, 名詞 or 名詞・動詞; '' when the dictionary had none. */
  pos?: string;
  writing?: string;
  etymology?: string;
  related: string[];
  sentence?: string;
  translation?: string;
  source?: string;
  /** Review progress; absent on a card never studied. */
  srs?: Srs;
}

const store = createStore<Card>('cards', 'sound-atlas:cards', '單字卡');
export const { load: loadCards, save: saveCards, importItems: importCards } = store;

type CardKey = Pick<Card, 'lemma' | 'sentence' | 'wid'>;
/** The same word with the same example sentence: one card (within one language). */
export const sameCard = (a: CardKey, b: CardKey) =>
  a.lemma === b.lemma && (a.sentence ?? '') === (b.sentence ?? '') && (a.wid ?? '') === (b.wid ?? '');

/** What the front of a card shows, and what 🔊 says (über|setzen is read without the bar). */
export const cardHead = (c: Pick<Card, 'lemma' | 'head'>) => c.head ?? c.lemma;
export const cardSpeech = (c: Pick<Card, 'lemma' | 'head'>) => (c.head ? c.head.replace(/[|+]/g, '') : c.lemma);

/** A card for a word its language module knows (`wordInfo`), with its own example unless `context` gives one. */
export function cardFromInfo(
  lang: LanguageModule, i: WordInfo,
  context?: { word?: string; sentence?: string; translation?: string; source?: string },
): Omit<Card, 'id' | 'createdAt' | 'updatedAt'> {
  const a = lang.analyze?.(i.read);
  const own = !context?.sentence;
  return {
    lang: lang.code, word: (own ? i.form : context.word) ?? i.text, lemma: i.text, wid: i.id,
    ...(i.head !== i.text ? { head: i.head } : {}),
    pron: a && !a.unread ? a.output : '', roman: a && !a.unread ? a.romanization ?? '' : '',
    meaning: i.gloss, pos: i.pos, related: i.related,
    ...(i.etymology ? { etymology: i.etymology } : {}),
    ...(own
      ? { ...(i.sentence ? { sentence: i.sentence, translation: i.translation } : {}) }
      : { sentence: context.sentence, ...(context.translation ? { translation: context.translation } : {}), ...(context.source ? { source: context.source } : {}) }),
  };
}

export function addCard(c: Omit<Card, 'id' | 'createdAt' | 'updatedAt'>): Card {
  const cards = loadCards();
  const dup = cards.find((x) => x.lang === c.lang && sameCard(x, c));
  if (dup) return dup;
  const now = Date.now();
  const card: Card = { ...c, id: newId(), createdAt: now, updatedAt: now };
  saveCards([card, ...cards]);
  return card;
}

/**
 * Cards need only a pronunciation, so any language with an analyser can collect
 * them; the dictionary (etymology, related words) is a bonus, not a requirement.
 */
export const collectsCards = (lang?: LanguageModule): boolean => !!(lang?.dictionary || lang?.analyze);

/**
 * Analyse `text`, or a reading of it when the analyser cannot read `text` (a
 * Japanese word written in 漢字: 学校 is read from がっこう): `reading` if given,
 * else the language's tokenizer reading (`readingOf`), once that has loaded.
 */
export function analyzeWithReading(lang: LanguageModule, text: string, reading?: string): Analysis | undefined {
  const a = lang.analyze?.(text);
  if (!a?.unread) return a;
  const r = reading?.trim() || lang.readingOf?.(text)?.trim();
  return r ? lang.analyze?.(r) : a;
}

export const updateCard = (id: string, patch: Partial<Card>) => store.update(id, patch);
export const removeCards = (ids: string[]) => store.remove(ids);

/** Record an answer in review; returns the card's previous progress, for undo. */
export function reviewCard(card: Card, grade: Grade, now = Date.now()): Srs | undefined {
  updateCard(card.id, { srs: answer(card.srs, grade, now) });
  return card.srs;
}

/** Put review progress back (undo), or clear it so the card is new again. */
export const setProgress = (id: string, srs: Srs | undefined) => updateCard(id, { srs });

/** Parts of speech as stored on a card: 名詞・動詞. */
export const joinPos = (list?: string[]) => (list ?? []).join('・');

/**
 * A part of speech from a word's explanation (the drawer), when it is one:
 * not a guess (動詞／形容詞？) or an origin or phrase label (漢字詞, 詞組).
 */
export function explainedPos(x?: { pos?: string; confidence: string }): string | undefined {
  const p = x?.confidence === 'dict' ? x.pos : undefined;
  return p && !/[？?]|漢字詞|詞組/.test(p) ? p : undefined;
}

const posPending = new Set<string>();

/**
 * Look up the part of speech of cards saved before cards had one, one card at
 * a time, while a card page is open. A lookup that fails is tried again next time.
 */
export function useCardPos(lang: LanguageModule | undefined, cards: Card[]) {
  const missing = cards.filter((c) => c.pos === undefined && !posPending.has(c.id));
  const key = missing.map((c) => c.id).join();
  useEffect(() => {
    const find = lang?.partsOfSpeech;
    if (!find || !missing.length) return;
    // Not cancelled when the list changes (each answer changes it); `posPending` keeps runs apart.
    for (const c of missing) posPending.add(c.id);
    (async () => {
      for (const c of missing) {
        try {
          updateCard(c.id, { pos: joinPos(await find(c.lemma, c.pron || undefined)) });
        } catch {
          // offline or data failed to load: leave it for next time
        }
        posPending.delete(c.id);
      }
    })();
  }, [lang, key]);
}

/** How many never-studied cards review introduces per day, per language (Anki's default is 20). */
const newPerDayKey = (lang: string) => `sound-atlas:new-per-day:${lang}`;
export function getNewPerDay(lang: string): number {
  const v = localStorage.getItem(newPerDayKey(lang));
  const n = v ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.max(0, Math.round(n)) : 20;
}
export const setNewPerDay = (lang: string, n: number) => localStorage.setItem(newPerDayKey(lang), String(Math.max(0, Math.round(n))));

export function useCards(lang?: string): Card[] {
  const cards = store.useItems();
  return lang ? cards.filter((c) => c.lang === lang) : cards;
}

// ------------------------------------------------------------------ rendering

const esc = (s = '') => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Bold every occurrence of the clicked form inside the sentence. */
function markSentence(c: Card): string {
  if (!c.sentence) return '';
  const s = esc(c.sentence);
  return c.word ? s.split(esc(c.word)).join(`<b>${esc(c.word)}</b>`) : s;
}

export function cardFields(c: Card) {
  return {
    Word: esc(cardHead(c)),
    Pronunciation: c.pron ? `[${esc(c.pron)}] <span class=rm>${esc(c.roman)}</span>` : '',
    // The Anki note type has no part-of-speech field: it goes in front of the meaning.
    Meaning: [c.pos ? `〔${esc(c.pos)}〕` : '', esc(c.meaning)].join(''),
    Etymology: [c.writing ? `<span class=hj>${esc(c.writing)}</span>` : '', esc(c.etymology ?? '')].filter(Boolean).join(' '),
    Related: esc(c.related.join('、')),
    Sentence: markSentence(c),
    Translation: esc(c.translation ?? ''),
    Source: esc(c.source ?? ''),
  };
}

const tsvCell = (s: string) => s.replace(/[\t\r\n]+/g, ' ');

/** Anki "Notes in Plain Text" with file headers (Anki ≥ 2.1.55), Basic note type. */
export function toAnkiTSV(cards: Card[], deck: string): string {
  const rows = cards.map((c) => {
    const f = cardFields(c);
    const front = `<div style="font-size:2em">${f.Word}</div>${f.Sentence ? `<div>${f.Sentence}</div>` : ''}`;
    const back = [
      f.Pronunciation && `<div>${f.Pronunciation}</div>`,
      f.Meaning && `<div><b>${f.Meaning}</b></div>`,
      f.Etymology && `<div>詞源：${f.Etymology}</div>`,
      f.Related && `<div>聯想：${f.Related}</div>`,
      f.Translation && `<div style="color:#777">${f.Translation}</div>`,
      f.Source && `<div style="color:#999;font-size:.8em">${f.Source}</div>`,
    ].filter(Boolean).join('');
    return [front, back, `sound-atlas ${c.lang}`].map(tsvCell).join('\t');
  });
  return ['#separator:tab', '#html:true', '#notetype:Basic', `#deck:${deck}`, '#tags column:3', ...rows].join('\n') + '\n';
}

export function download(name: string, text: string, type = 'text/tab-separated-values') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// ------------------------------------------------------------------ AnkiConnect

export const ANKI_MODEL = 'Sound Atlas 單字';
const FIELDS = ['Word', 'Pronunciation', 'Meaning', 'Etymology', 'Related', 'Sentence', 'Translation', 'Source'] as const;
const FRONT = '<div class=word>{{Word}}</div>{{#Sentence}}<div class=sentence>{{Sentence}}</div>{{/Sentence}}';
const BACK = `{{FrontSide}}<hr id=answer>
<div class=pron>{{Pronunciation}}</div><div class=meaning>{{Meaning}}</div>
{{#Etymology}}<div class=etym>詞源：{{Etymology}}</div>{{/Etymology}}
{{#Related}}<div class=rel>聯想：{{Related}}</div>{{/Related}}
{{#Translation}}<div class=tr>{{Translation}}</div>{{/Translation}}
<div class=src>{{Source}}</div>`;
const CSS = `.card{font:20px/1.6 -apple-system,"Apple SD Gothic Neo","PingFang TC",sans-serif;text-align:center;padding:12px}
.word{font-size:36px;font-weight:600}.sentence{margin:8px auto;max-width:640px}.sentence b{color:#b4442c}
.pron{color:#b4442c;font-size:22px}.rm{color:#888;font-size:15px}.meaning{font-size:22px;font-weight:600;margin:6px 0}
.etym,.rel{font-size:16px;color:#555}.hj{font-size:20px;color:#1f4e8c}.tr{color:#777;font-size:16px}.src{color:#aaa;font-size:12px;margin-top:10px}
.nightMode .etym,.nightMode .rel{color:#bbb}.nightMode .hj{color:#8db4ec}`;

export const ANKI_URL_KEY = 'sound-atlas:anki-url';
export const ankiUrl = () => localStorage.getItem(ANKI_URL_KEY) || 'http://127.0.0.1:8765';

async function invoke(action: string, params: object = {}): Promise<any> {
  let res: Response;
  try {
    res = await fetch(ankiUrl(), { method: 'POST', body: JSON.stringify({ action, version: 6, params }) });
  } catch {
    throw new Error('連不上 AnkiConnect：請確認 Anki 已開啟、裝了 AnkiConnect，並把這個網站加進 webCorsOriginList。');
  }
  const data = await res.json();
  if (data.error) throw new Error(`AnkiConnect：${data.error}`);
  return data.result;
}

/** Create note type + deck if missing, then add the cards. Returns how many were added. */
export async function sendToAnki(cards: Card[], deck: string): Promise<{ added: number; skipped: number }> {
  await invoke('version');
  const models: string[] = await invoke('modelNames');
  if (!models.includes(ANKI_MODEL)) {
    await invoke('createModel', {
      modelName: ANKI_MODEL, inOrderFields: FIELDS, css: CSS, isCloze: false,
      cardTemplates: [{ Name: '單字', Front: FRONT, Back: BACK }],
    });
  }
  await invoke('createDeck', { deck });
  const notes = cards.map((c) => ({
    deckName: deck, modelName: ANKI_MODEL, fields: cardFields(c), tags: ['sound-atlas', c.lang],
    options: { allowDuplicate: false, duplicateScope: 'deck' },
  }));
  const ok: boolean[] = await invoke('canAddNotes', { notes });
  const fresh = notes.filter((_, k) => ok[k]);
  if (fresh.length) await invoke('addNotes', { notes: fresh });
  return { added: fresh.length, skipped: notes.length - fresh.length };
}
