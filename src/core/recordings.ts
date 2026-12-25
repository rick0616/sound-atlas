/**
 * Recordings of single words by people: German from Wikimedia Commons, Japanese from Tofugu and
 * WaniKani. public/data/<language>-audio.tsv says which words have one (scripts/build_de_audio.py,
 * build_ja_audio.py); the sound itself is played from where it was published.
 */
import { useSyncExternalStore } from 'react';
import { dataUrl } from './dataUrl';

const COMMONS = 'https://upload.wikimedia.org/wikipedia/commons/transcoded';
const TOFUGU = 'tofugu/japanese-vocabulary-pronunciation-audio';

interface Source {
  file: string;
  /** The first of two words that are played one after the other. */
  pair?: RegExp;
  recording: (word: string, row: string) => Recording;
}

const SOURCES: Record<string, Source> = {
  de: {
    file: 'de-audio.tsv',
    pair: /^(?:der|die|das|sich)$/,
    recording(word, row) {
      const [folder, name = `De-${word}.ogg`] = row.split('\t');
      const file = encodeURIComponent(name.replace(/ /g, '_'));
      return { url: `${COMMONS}/${folder[0]}/${folder}/${file}/${file}.mp3`, page: `https://commons.wikimedia.org/wiki/File:${file}`, by: 'Wikimedia Commons' };
    },
  },
  ja: {
    file: 'ja-audio.tsv',
    recording: (word, reading) => ({
      url: `https://raw.githubusercontent.com/${TOFUGU}/9725e0e7d628ab616e8b14e126d3daa33eba8d36/lib/mp3/${encodeURIComponent(`${word}【${reading}】.mp3`)}`,
      page: `https://github.com/${TOFUGU}`,
      by: 'Tofugu／WaniKani（CC BY-SA 4.0）',
      reading,
    }),
  },
};
/** Longer than this without a sound, and the voice of the browser says it. */
const PATIENCE = 3000;

export interface Recording {
  url: string;
  /** The page with who made it and the licence. */
  page: string;
  /** Where it is from. */
  by: string;
  /** How the word is read in it, where the spelling does not say (学校: がっこう). */
  reading?: string;
}

const lists = new Map<string, Map<string, string>>();
const loading = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();
const codeOf = (lang: string) => lang.toLowerCase().split(/[-_]/)[0];

export const parseRecordings = (tsv: string) =>
  new Map(tsv.split('\n').filter(Boolean).map((line): [string, string] => {
    const tab = line.indexOf('\t');
    return [line.slice(0, tab), line.slice(tab + 1)];
  }));

/** Once per language; after a failure the next call tries again. */
export function loadRecordings(lang: string): Promise<void> {
  const code = codeOf(lang);
  if (!SOURCES[code]) return Promise.resolve();
  let p = loading.get(code);
  if (!p) {
    p = fetch(dataUrl(SOURCES[code].file))
      .then((r) => { if (!r.ok) throw new Error(`${r.status}`); return r.text(); })
      .then((t) => { lists.set(code, parseRecordings(t)); listeners.forEach((f) => f()); })
      .catch(() => { loading.delete(code); });
    loading.set(code, p);
  }
  return p;
}

/**
 * What to play for a word, one after the other: a noun with its article (die Erfahrung) and a
 * verb with sich are two recordings. Undefined for anything longer, and when a part has none.
 */
export function recordingsFor(text: string, lang: string): Recording[] | undefined {
  const code = codeOf(lang);
  const list = lists.get(code);
  const words = text.trim().split(/\s+/);
  if (!list || words.length > 2 || (words.length === 2 && !SOURCES[code].pair?.test(words[0]))) return undefined;
  const found = words.map((w) => { const row = list.get(w); return row ? SOURCES[code].recording(w, row) : undefined; });
  return found.every((r) => r !== undefined) ? found : undefined;
}

const hiragana = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
/** Whether a word is recorded with this reading: 工場 as こうじょう is not the one for こうば. */
export const recordedAs = (recordings: Recording[] | undefined, reading: string) =>
  !!recordings?.length && recordings.every((r) => r.reading !== undefined && hiragana(r.reading) === hiragana(reading));

/** The recordings of a text, also when the list arrives later. */
export function useRecordings(text: string, lang: string): Recording[] | undefined {
  useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, () => lists.get(codeOf(lang)), () => undefined);
  return recordingsFor(text, lang);
}

// One element for all: iOS lets it play again later once a tap has started it.
let player: HTMLAudioElement | undefined;
let turn = 0;

export function stopRecording(): void {
  turn++;
  player?.pause();
}

/** `instead` runs when a recording cannot be played, unless something else was started meanwhile. */
export function playRecordings(recordings: Recording[], speed: number, instead: () => void): void {
  stopRecording();
  const mine = turn;
  const el = (player ??= new Audio());
  const [first, ...rest] = recordings;
  // Fetched now, so that die Erfahrung does not stop to load in the middle.
  for (const r of rest) { const next = new Audio(); next.preload = 'auto'; next.src = r.url; }

  const start = ({ url }: Recording) => {
    let over = false;
    const fail = () => {
      if (over || mine !== turn) return;
      over = true;
      clearTimeout(timer);
      stopRecording();
      instead();
    };
    const timer = setTimeout(fail, PATIENCE);
    el.onplaying = () => clearTimeout(timer);
    el.onerror = fail;
    el.onended = () => { const next = rest.shift(); if (next && mine === turn) start(next); };
    el.src = url;
    // After src, which puts it back to normal.
    el.playbackRate = Math.min(1.5, Math.max(0.5, speed));
    el.play().catch(fail);
  };
  start(first);
}
