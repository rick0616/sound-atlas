/**
 * Personal word cards, kept in localStorage, exported to Anki as TSV or sent
 * straight to a running Anki through the AnkiConnect add-on.
 */
import { useEffect, useState } from 'react';
import { markDirty, recordDeleted } from './tombstones';

export interface Card {
  id: string;
  lang: string;
  /** As clicked / typed (may be inflected). */
  word: string;
  /** Dictionary form. */
  lemma: string;
  pron: string;
  roman: string;
  meaning: string;
  writing?: string;
  etymology?: string;
  related: string[];
  sentence?: string;
  translation?: string;
  source?: string;
  createdAt: number;
  updatedAt?: number;
}

const KEY = 'sound-atlas:cards';
const EVENT = 'sound-atlas:cards-changed';

export function loadCards(): Card[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function saveCards(cards: Card[]) {
  localStorage.setItem(KEY, JSON.stringify(cards));
  markDirty();
  window.dispatchEvent(new Event(EVENT));
}
const save = saveCards;

export function addCard(c: Omit<Card, 'id' | 'createdAt'>): Card {
  const cards = loadCards();
  const dup = cards.find((x) => x.lang === c.lang && x.lemma === c.lemma && (x.sentence ?? '') === (c.sentence ?? ''));
  if (dup) return dup;
  const now = Date.now();
  const card: Card = { ...c, id: crypto.randomUUID(), createdAt: now, updatedAt: now };
  save([card, ...cards]);
  return card;
}

export function updateCard(id: string, patch: Partial<Card>) {
  save(loadCards().map((c) => (c.id === id ? { ...c, ...patch, updatedAt: Date.now() } : c)));
}

export function removeCards(ids: string[]) {
  const drop = new Set(ids);
  recordDeleted('cards', ids);
  save(loadCards().filter((c) => !drop.has(c.id)));
}

export function hasCard(lang: string, lemma: string): boolean {
  return loadCards().some((c) => c.lang === lang && c.lemma === lemma);
}

export function useCards(lang?: string): Card[] {
  const [cards, set] = useState(loadCards);
  useEffect(() => {
    const on = () => set(loadCards());
    window.addEventListener(EVENT, on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener('storage', on);
    };
  }, []);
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
    Word: esc(c.lemma),
    Pronunciation: c.pron ? `[${esc(c.pron)}] <span class=rm>${esc(c.roman)}</span>` : '',
    Meaning: esc(c.meaning),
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
