/**
 * Lyrics loading and local storage.
 *
 * Lyrics are never bundled with the site: the visitor's browser fetches them
 * from LRCLIB (https://lrclib.net, a free, open, community lyrics database
 * with CORS enabled) or the visitor pastes them. Songs are kept in
 * localStorage, and synced through GitHub when sync is set up (core/sync.ts).
 */
import { createStore, newId, type Stored } from './store';

export interface LyricsResult {
  id: number;
  trackName: string;
  artistName: string;
  albumName?: string | null;
  duration?: number | null;
  instrumental?: boolean;
  plainLyrics?: string | null;
  syncedLyrics?: string | null;
}

export interface Song extends Stored {
  title: string;
  artist: string;
  lyrics: string;
  source: 'lrclib' | 'paste';
  sourceId?: number;
  /** Language page the song was loaded on; songs saved before Japanese lyrics are Korean. */
  lang?: string;
  /** line index → the learner's own translation / note */
  notes: Record<number, string>;
}

const API = 'https://lrclib.net/api';

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`LRCLIB 回應 ${res.status}`);
  return res.json() as Promise<T>;
}

/**
 * Search LRCLIB. Tries the precise fields first, then a free-text query
 * (catches "NMIXX" vs "엔믹스", featured artists, typos in one field).
 */
export async function searchLyrics(title: string, artist: string, signal?: AbortSignal, script?: RegExp): Promise<LyricsResult[]> {
  const t = title.trim();
  const a = artist.trim();
  const seen = new Map<number, LyricsResult>();
  const add = (list: LyricsResult[]) => list.forEach((r) => seen.has(r.id) || seen.set(r.id, r));
  if (t) {
    const p = new URLSearchParams({ track_name: t });
    if (a) p.set('artist_name', a);
    add(await getJson<LyricsResult[]>(`${API}/search?${p}`, signal));
  }
  if (seen.size < 3) {
    const q = [a, t].filter(Boolean).join(' ');
    if (q) add(await getJson<LyricsResult[]>(`${API}/search?${new URLSearchParams({ q })}`, signal));
  }
  return rankResults([...seen.values()], script);
}

const HANGUL = /[가-힣]/;

/** Results whose lyrics are in the wanted script (default Hangul) first, then those with any lyrics at all. */
export function rankResults(list: LyricsResult[], script: RegExp = HANGUL): LyricsResult[] {
  const score = (r: LyricsResult) => (script.test(lyricsOf(r)) ? 2 : 0) + (lyricsOf(r) ? 1 : 0);
  return [...list].sort((x, y) => score(y) - score(x));
}

export const resultHasHangul = (r: LyricsResult) => HANGUL.test(lyricsOf(r));
export const resultHasScript = (r: LyricsResult, script: RegExp) => script.test(lyricsOf(r));

/** Songs of one language page (songs without `lang` are Korean). */
export const songsFor = (songs: Song[], lang: string) => songs.filter((s) => (s.lang ?? 'ko') === lang);

/** [mm:ss.xx] tags and LRC metadata lines removed. */
export function stripTimestamps(lrc: string): string {
  return lrc
    .split('\n')
    .filter((line) => !/^\s*\[(ar|ti|al|by|offset|length|re|ve):/i.test(line))
    .map((line) => line.replace(/\[\d{1,3}:\d{2}(?:[.:]\d{1,3})?\]/g, '').replace(/<\d{1,3}:\d{2}(?:[.:]\d{1,3})?>/g, '').trim())
    .join('\n');
}

export function lyricsOf(r: LyricsResult): string {
  if (r.plainLyrics?.trim()) return r.plainLyrics.trim();
  if (r.syncedLyrics?.trim()) return stripTimestamps(r.syncedLyrics).trim();
  return '';
}

export type LyricLine =
  | { kind: 'line'; text: string; index: number }
  | { kind: 'blank'; index: number }
  | { kind: 'section'; text: string; index: number };

/** Split lyrics into lines; "[Chorus]" / "(Verse 1)" style headings become sections. */
export function parseLyrics(lyrics: string): LyricLine[] {
  return lyrics.replace(/\r\n?/g, '\n').split('\n').map((raw, index) => {
    const text = raw.trim();
    if (!text) return { kind: 'blank', index };
    if (/^[[(（【].{0,30}[\])）】]$/.test(text) && !/[가-힣]{4,}/.test(text)) return { kind: 'section', text, index };
    return { kind: 'line', text, index };
  });
}

// ---------------------------------------------------------------- storage

const store = createStore<Song>('songs', 'sound-atlas:songs:v1', '歌詞');
export const { load: loadSongs, save: writeSongs, update: updateSong, useItems: useSongs } = store;

export const deleteSong = (id: string) => store.remove([id]);

/** Save a song; the same LRCLIB track saved again returns the copy already kept. */
export function saveSong(song: Omit<Song, 'id' | 'createdAt' | 'updatedAt' | 'notes'> & Partial<Pick<Song, 'notes'>>): Song {
  const songs = loadSongs();
  const existing = song.sourceId != null ? songs.find((s) => s.source === song.source && s.sourceId === song.sourceId) : undefined;
  if (existing) return existing;
  const now = Date.now();
  const full: Song = { ...song, id: newId(), createdAt: now, updatedAt: now, notes: song.notes ?? {} };
  writeSongs([full, ...songs]);
  return full;
}

export function formatDuration(sec?: number | null): string {
  if (!sec) return '';
  const s = Math.round(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
