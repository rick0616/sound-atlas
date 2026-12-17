import { describe, expect, it } from 'vitest';
import { lyricsOf, parseLyrics, rankResults, stripTimestamps, type LyricsResult } from './lyrics';

describe('lyrics helpers', () => {
  it('strips LRC timestamps and metadata', () => {
    expect(stripTimestamps('[ar:X]\n[00:12.34]안녕 <00:13.00>하세요\n[01:02.3][02:03.40]다시')).toBe('안녕 하세요\n다시');
  });
  it('prefers plain lyrics, falls back to synced', () => {
    const r: LyricsResult = { id: 1, trackName: 't', artistName: 'a', plainLyrics: null, syncedLyrics: '[00:01.00]너를' };
    expect(lyricsOf(r)).toBe('너를');
  });
  it('ranks Hangul lyrics first', () => {
    const rom: LyricsResult = { id: 1, trackName: 't', artistName: 'a', plainLyrics: 'saranghae' };
    const ko: LyricsResult = { id: 2, trackName: 't', artistName: 'a', plainLyrics: '사랑해' };
    const none: LyricsResult = { id: 3, trackName: 't', artistName: 'a' };
    expect(rankResults([none, rom, ko]).map((r) => r.id)).toEqual([2, 1, 3]);
  });
  it('parses sections, blanks and lines', () => {
    const lines = parseLyrics('[Chorus]\n보고 싶어\n\n(Yeah)\n(너를 기다리고 있어 오늘도)');
    expect(lines.map((l) => l.kind)).toEqual(['section', 'line', 'blank', 'section', 'line']);
  });
});
