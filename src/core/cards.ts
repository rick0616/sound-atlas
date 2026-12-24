/**
 * Personal word cards, kept in localStorage and reviewed on the site with
 * spaced repetition (srs.ts); still exportable to Anki as TSV or sent straight
 * to a running Anki through the AnkiConnect add-on.
 */
import { useEffect, useMemo } from 'react';
import { dictionaryForm } from './explain';
import { answer, type Grade, type Srs } from './srs';
import { createStore, newId, type Stored } from './store';
import type { Analysis, CardExample, CardInfo, LanguageModule, WordEntry } from './types';

export interface Card extends Stored {
  lang: string;
  /** As clicked / typed (may be inflected). */
  word: string;
  /** Dictionary form. */
  lemma: string;
  /** Shown and spoken instead of `lemma`: die Erfahrung, sich freuen auf. */
  say?: string;
  /** Tells apart cards whose `lemma` and `say` are the same: übersetzen 可分 / 不可分. */
  sense?: string;
  pron: string;
  roman: string;
  meaning: string;
  /** Part(s) of speech in Chinese, 名詞 or 名詞・動詞; '' when the dictionary had none. */
  pos?: string;
  /** Another spelling, or how the word is built: 學校, 珈琲, ver·stehen. */
  writing?: string;
  etymology?: string;
  related: string[];
  /** The word explained in its own language, from the learner's Anki deck. */
  definition?: string;
  /** 記憶救星: the learner's own line for remembering the word. */
  memo?: string;
  /** What it is about, when the learner says so; else see `cardTopics` (topics.ts). */
  topics?: string[];
  sentence?: string;
  translation?: string;
  source?: string;
  /** The site's own example, for a card without a sentence. Not part of what makes two cards the same. */
  example?: CardExample;
  /** Review progress; absent on a card never studied. */
  srs?: Srs;
}

const store = createStore<Card>('cards', 'sound-atlas:cards', '單字卡');
export const { load: loadCards, save: saveCards, importItems: importCards } = store;

/** A card not yet saved. */
export type CardDraft = Omit<Card, 'id' | 'createdAt' | 'updatedAt'>;

/** The word a card is for, whatever its sentence. sich freuen auf and sich freuen über are two words. */
export const wordKey = (c: Pick<Card, 'lang' | 'lemma' | 'say' | 'sense'>) => [c.lang, c.lemma, c.say ?? '', c.sense ?? ''].join('|');
/** Same key = the same card: the same word with the same example sentence. */
export const cardKey = (c: Pick<Card, 'lang' | 'lemma' | 'say' | 'sense' | 'sentence'>) => `${wordKey(c)}|${c.sentence ?? ''}`;

/** What a card shows and speaks for its word. */
export const cardFront = (c: Pick<Card, 'lemma' | 'say'>) => c.say ?? c.lemma;

/** The sentence a card shows, with the word as it stands there: the one it was collected with, else the site's example. */
export function cardSentence(c: Card): { text: string; translation?: string; word: string } | undefined {
  if (c.sentence) return { text: c.sentence, translation: c.translation, word: c.word };
  return c.example ? { text: c.example.text, translation: c.example.translation, word: c.example.form ?? c.word } : undefined;
}

/** A card's word, as the drawer and `cardFor` take it. */
export const cardWord = (c: Pick<Card, 'lemma' | 'say' | 'sense' | 'meaning'> & Partial<Pick<Card, 'sentence' | 'source'>>): WordEntry =>
  ({ text: c.lemma, gloss: c.meaning, say: c.say, sense: c.sense, context: c.sentence, source: c.source });

/** What the language's lists know about a card's word; its sentence is left out, the card already says which word it is. */
export function cardInfo(lang: LanguageModule, card: Pick<Card, 'lemma' | 'say' | 'sense' | 'meaning' | 'pos'>): CardInfo | undefined {
  const info = lang.cardFor?.(cardWord(card));
  // A card with a part of speech was saved under its dictionary form: enden is not a form of das Ende.
  return info && card.pos && info.lemma !== card.lemma ? undefined : info;
}

/** The card's word in English, from the language's lists; '' when they have none or the card's own meaning says it. */
export function cardEnglish(lang: LanguageModule, card: Card): string {
  const en = cardInfo(lang, card)?.en ?? '';
  return en && !card.meaning.toLowerCase().includes(en.split('（')[0].toLowerCase()) ? en : '';
}

export function addCard(c: CardDraft): Card {
  const cards = loadCards();
  const key = cardKey(c);
  const dup = cards.find((x) => cardKey(x) === key);
  if (dup) return dup;
  const now = Date.now();
  const card: Card = { ...c, id: newId(), createdAt: now, updatedAt: now };
  saveCards([card, ...cards]);
  return card;
}

/**
 * Add a group of words at once, leaving out those that already have a card with
 * any sentence. Returns the new cards. The first word is studied first: new
 * cards come up oldest first, so each gets a slightly later time.
 */
export function addCards(drafts: CardDraft[]): Card[] {
  const cards = loadCards();
  const have = new Set(cards.map(wordKey));
  const now = Date.now();
  const fresh: Card[] = [];
  for (const d of drafts) {
    if (have.has(wordKey(d))) continue;
    have.add(wordKey(d));
    const at = now + fresh.length;
    fresh.push({ ...d, id: newId(), createdAt: at, updatedAt: at });
  }
  if (fresh.length) saveCards([...[...fresh].reverse(), ...cards]);
  return fresh;
}

/**
 * Cards need only a word and its meaning: any language with an analyser, a
 * dictionary or its own card details can collect them.
 */
export const collectsCards = (lang?: LanguageModule): boolean => !!(lang?.dictionary || lang?.analyze || lang?.cardFor);

/** The card a clicked word makes: its dictionary form, reading, and what the language's word lists add. */
export function draftCard(lang: LanguageModule, word: WordEntry): CardDraft {
  // Lyrics and sentences pass an inflected form (사랑했어): store the dictionary form, keep the line as the example.
  const readings = word.explain ? [word.explain] : lang.explain?.(word.text) ?? [];
  const x = readings[0];
  const info = lang.cardFor?.(word);
  const lemma = info?.lemma ?? dictionaryForm(readings) ?? word.text;
  // Japanese words keep their kana reading in `pron` (学校 → がっこう); it is the reading of the clicked form.
  const a = analyzeWithReading(lang, info?.spelled ?? lemma, lemma === word.text ? word.pron : undefined);
  const read = a && !a.unread ? a : undefined;
  const pos = info ? joinPos(info.pos) : x?.lemma === lemma ? explainedPos(x) : undefined;
  const say = info ? info.say : word.say;
  const sense = info ? info.sense : word.sense;
  return {
    lang: lang.code, word: word.form ?? word.text, lemma,
    ...(say && say !== lemma ? { say } : {}),
    ...(sense ? { sense } : {}),
    pron: read?.output ?? '', roman: read?.romanization ?? '',
    meaning: word.gloss || x?.gloss || info?.meaning || '',
    related: info?.related ?? [],
    ...(pos ? { pos } : {}),
    ...(info?.writing ? { writing: info.writing } : {}),
    ...(info?.etymology ?? word.etymology ? { etymology: info?.etymology ?? word.etymology } : {}),
    ...(info?.example ? { example: info.example } : {}),
    ...(word.context ? { sentence: word.context, ...(word.translation ? { translation: word.translation } : {}) } : {}),
    ...(word.source ? { source: word.source } : {}),
  };
}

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
  return useMemo(() => (lang ? cards.filter((c) => c.lang === lang) : cards), [cards, lang]);
}

// ------------------------------------------------------------------ rendering

const esc = (s = '') => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Bold every occurrence of the clicked form inside the sentence. */
function markSentence(c: Card): string {
  const ex = cardSentence(c);
  if (!ex) return '';
  const s = esc(ex.text);
  return ex.word ? s.split(esc(ex.word)).join(`<b>${esc(ex.word)}</b>`) : s;
}

export function cardFields(c: Card) {
  return {
    // Anki skips a note whose first field it already has, so words spelled alike need the label here.
    Word: esc(cardFront(c)) + (c.sense ? ` <small>（${esc(c.sense)}）</small>` : ''),
    Pronunciation: c.pron ? `[${esc(c.pron)}] <span class=rm>${esc(c.roman)}</span>` : '',
    // The Anki note type has no field for the part of speech, the definition or the memo: they go before and after the meaning.
    Meaning: [
      c.pos ? `〔${esc(c.pos)}〕` : '', esc(c.meaning),
      c.definition ? `<div style="font-size:16px;font-weight:400">解釋：${esc(c.definition)}</div>` : '',
      c.memo ? `<div style="font-size:16px;font-weight:400">記憶救星：${esc(c.memo).replace(/\n/g, '<br>')}</div>` : '',
    ].join(''),
    Etymology: [c.writing ? `<span class=hj>${esc(c.writing)}</span>` : '', esc(c.etymology ?? '')].filter(Boolean).join(' '),
    Related: esc(c.related.join('、')),
    Sentence: markSentence(c),
    Translation: esc(cardSentence(c)?.translation ?? c.translation ?? ''),
    Source: esc(c.source ?? ''),
  };
}

/** A card on its way to Anki, with the article it is from (`sortArticles`). */
export type AnkiCard = Card & { article?: string };

/** Tags of a note: the site, the language, the card's topics (主題::政治與選舉) and its article; a tag has no spaces, and :: in one starts a level. */
export const TOPIC_TAG = '主題::';
const ARTICLE_TAG = '文章::';
export const ankiTags = (c: Pick<AnkiCard, 'lang' | 'topics' | 'article'>) => [
  'sound-atlas', c.lang,
  ...(c.topics ?? []).map((t) => TOPIC_TAG + t.replace(/\s+/g, '_')),
  ...(c.article ? [ARTICLE_TAG + c.article.replace(/::+/g, ':').replace(/\s+/g, '_')] : []),
];

const tsvCell = (s: string) => s.replace(/[\t\r\n]+/g, ' ');

/** Anki "Notes in Plain Text" with file headers (Anki ≥ 2.1.55), Basic note type. */
export function toAnkiTSV(cards: AnkiCard[], deck: string): string {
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
    return [front, back, ankiTags(c).join(' ')].map(tsvCell).join('\t');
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
export const ANKI_FIELDS = ['Word', 'Pronunciation', 'Meaning', 'Etymology', 'Related', 'Sentence', 'Translation', 'Source'] as const;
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

export async function invoke(action: string, params: object = {}): Promise<any> {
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
export async function sendToAnki(cards: AnkiCard[], deck: string): Promise<{ added: number; skipped: number }> {
  await invoke('version');
  const models: string[] = await invoke('modelNames');
  if (!models.includes(ANKI_MODEL)) {
    await invoke('createModel', {
      modelName: ANKI_MODEL, inOrderFields: ANKI_FIELDS, css: CSS, isCloze: false,
      cardTemplates: [{ Name: '單字', Front: FRONT, Back: BACK }],
    });
  }
  await invoke('createDeck', { deck });
  const notes = cards.map((c) => ({
    deckName: deck, modelName: ANKI_MODEL, fields: cardFields(c), tags: ankiTags(c),
    options: { allowDuplicate: false, duplicateScope: 'deck' },
  }));
  const ok: boolean[] = await invoke('canAddNotes', { notes });
  const fresh = notes.filter((_, k) => ok[k]);
  if (fresh.length) await invoke('addNotes', { notes: fresh });
  return { added: fresh.length, skipped: notes.length - fresh.length };
}
