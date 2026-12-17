/**
 * Lyrics loading and local storage.
 *
 * Lyrics are never bundled with the site: the visitor's browser fetches them
 * from LRCLIB (https://lrclib.net, a free, open, community lyrics database
 * with CORS enabled) or the visitor pastes them. Songs are kept in
 * localStorage, and synced through GitHub when sync is set up (core/sync.ts).
 */
import { markDirty, recordDeleted } from './tombstones';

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

export interface Song {
  id: string;
  title: string;
  artist: string;
  lyrics: string;
  source: 'lrclib' | 'paste';
  sourceId?: number;
  addedAt: number;
  updatedAt?: number;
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
export async function searchLyrics(title: string, artist: string, signal?: AbortSignal): Promise<LyricsResult[]> {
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
  return rankResults([...seen.values()]);
}

const hangul = (s: string | null | undefined) => !!s && /[가-힣]/.test(s);

/** Results with Korean (Hangul) lyrics first, then those with any lyrics at all. */
export function rankResults(list: LyricsResult[]): LyricsResult[] {
  const score = (r: LyricsResult) => (hangul(lyricsOf(r)) ? 2 : 0) + (lyricsOf(r) ? 1 : 0);
  return [...list].sort((x, y) => score(y) - score(x));
}

export const resultHasHangul = (r: LyricsResult) => hangul(lyricsOf(r));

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

const KEY = 'sound-atlas:songs:v1';

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function loadSongs(): Song[] {
  try {
    const raw = storage()?.getItem(KEY);
    return raw ? (JSON.parse(raw) as Song[]) : [];
  } catch {
    return [];
  }
}

export const SONGS_EVENT = 'sound-atlas:songs-changed';

export function writeSongs(songs: Song[]) {
  const st = storage();
  if (!st) return;
  st.setItem(KEY, JSON.stringify(songs));
  markDirty();
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(SONGS_EVENT));
}

export function getSong(id: string): Song | undefined {
  return loadSongs().find((s) => s.id === id);
}

export function saveSong(song: Omit<Song, 'id' | 'addedAt' | 'notes'> & Partial<Pick<Song, 'notes'>>): Song {
  const songs = loadSongs();
  const existing = song.sourceId != null ? songs.find((s) => s.source === song.source && s.sourceId === song.sourceId) : undefined;
  if (existing) return existing;
  const full: Song = {
    ...song,
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    addedAt: Date.now(),
    updatedAt: Date.now(),
    notes: song.notes ?? {},
  };
  writeSongs([full, ...songs]);
  return full;
}

export function updateSong(id: string, patch: Partial<Omit<Song, 'id'>>): Song | undefined {
  const songs = loadSongs();
  const k = songs.findIndex((s) => s.id === id);
  if (k < 0) return undefined;
  songs[k] = { ...songs[k], ...patch, updatedAt: Date.now() };
  writeSongs(songs);
  return songs[k];
}

export function deleteSong(id: string) {
  recordDeleted('songs', [id]);
  writeSongs(loadSongs().filter((s) => s.id !== id));
}

export function formatDuration(sec?: number | null): string {
  if (!sec) return '';
  const s = Math.round(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
