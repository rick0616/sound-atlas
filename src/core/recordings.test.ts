import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const said: string[] = [];
let players: FakeAudio[] = [];
let broken = false;

class FakeAudio {
  src = ''; preload = ''; playbackRate = 1;
  onplaying?: () => void; onerror?: () => void; onended?: () => void;
  played: string[] = [];
  constructor() { players.push(this); }
  pause() {}
  async play() {
    if (broken) throw new Error('404');
    this.played.push(decodeURIComponent(this.src.split('/').at(-2)!));
    this.onplaying?.();
  }
}

async function load(online = true) {
  vi.resetModules();
  vi.stubGlobal('localStorage', { getItem: () => null });
  vi.stubGlobal('navigator', { onLine: online });
  vi.stubGlobal('Audio', FakeAudio);
  vi.stubGlobal('fetch', async (url: string) => new Response(readFileSync(`public/data/${/[a-z]+-audio\.tsv/.exec(url)![0]}`, 'utf8')));
  vi.stubGlobal('SpeechSynthesisUtterance', class { text: string; constructor(text: string) { this.text = text; } });
  vi.stubGlobal('window', { speechSynthesis: { getVoices: () => [], addEventListener: () => {}, cancel: () => {}, speak: (u: { text: string }) => said.push(u.text) } });
  const [recordings, tts] = [await import('./recordings'), await import('./tts')];
  await recordings.loadRecordings('de-DE');
  await recordings.loadRecordings('ja-JP');
  return { ...recordings, ...tts };
}

beforeEach(() => { said.length = 0; players = []; broken = false; });
afterEach(() => { vi.unstubAllGlobals(); });

describe('recordings of German words', () => {
  it('have the address Wikimedia Commons gives them', async () => {
    const { recordingsFor } = await load();
    const base = 'https://upload.wikimedia.org/wikipedia/commons/transcoded/';
    // As in the data of kaikki.org.
    expect(recordingsFor('Haus', 'de-DE')?.map((r) => r.url)).toEqual([`${base}7/7e/De-Haus.ogg/De-Haus.ogg.mp3`]);
    expect(recordingsFor('verzögern', 'de')).toEqual([{ url: `${base}8/8d/De-verz%C3%B6gern.ogg/De-verz%C3%B6gern.ogg.mp3`, page: 'https://commons.wikimedia.org/wiki/File:De-verz%C3%B6gern.ogg', by: 'Wikimedia Commons' }]);
    expect(recordingsFor('wilde', 'de')?.[0].url).toMatch(/\/LL-Q188_\(deu\)-Jeuwre-wilde\.wav\/LL-Q188_\(deu\)-Jeuwre-wilde\.wav\.mp3$/);
  });

  it('are for words, not for sentences, other languages or words stressed in two ways', async () => {
    const { recordingsFor } = await load();
    expect(recordingsFor('die Erfahrung', 'de')).toHaveLength(2);
    expect(recordingsFor('sich verspäten', 'de')).toHaveLength(2);
    for (const text of ['', 'Das Haus brennt.', 'gutes Haus', 'übersetzen', 'über|setzen', 'umfahren', 'die Xyzung']) expect(recordingsFor(text, 'de'), text).toBeUndefined();
    expect(recordingsFor('Haus', 'ko-KR')).toBeUndefined();
  });

  it('are played instead of the voice, a noun after its article', async () => {
    const { speak } = await load();
    speak('die Erfahrung', 'de-DE');
    await Promise.resolve();
    players[0].onended!();
    expect(players[0].played).toEqual(['De-die.ogg', 'De-Erfahrung.ogg']);
    expect(said).toEqual([]);
    speak('Das ist ein Haus.', 'de-DE');
    expect(said).toEqual(['Das ist ein Haus.']);
  });

  it('leave it to the voice when they cannot be played', async () => {
    broken = true;
    const { speak } = await load();
    speak('Haus', 'de-DE');
    await vi.waitFor(() => expect(said).toEqual(['Haus']));
    said.length = 0;
    (await load(false)).speak('Haus', 'de-DE');
    expect(said).toEqual(['Haus']);
  });

  it('do not speak up after something else was started', async () => {
    broken = true;
    const { speak } = await load();
    speak('Haus', 'de-DE');
    speak('Das ist ein Haus.', 'de-DE');
    await new Promise((r) => setTimeout(r, 5));
    expect(said).toEqual(['Das ist ein Haus.']);
  });

  it('are listed with a directory, and a file where the name says less than the word', () => {
    const rows = readFileSync('public/data/de-audio.tsv', 'utf8').trimEnd().split('\n');
    expect(rows.length).toBeGreaterThan(40_000);
    expect(rows.filter((r) => !/^[^\t]+\t[0-9a-f]{2}(?:\t[^\t]+\.(?:ogg|oga|wav))?$/i.test(r))).toEqual([]);
  });
});

describe('recordings of Japanese words', () => {
  it('are the files of Tofugu, which name the word and its reading', async () => {
    const { recordingsFor } = await load();
    const [cat] = recordingsFor('猫', 'ja-JP') ?? [];
    expect(decodeURIComponent(cat.url)).toMatch(/^https:\/\/raw\.githubusercontent\.com\/tofugu\/japanese-vocabulary-pronunciation-audio\/[0-9a-f]{40}\/lib\/mp3\/猫【ねこ】\.mp3$/);
    expect(cat.by).toContain('CC BY-SA 4.0');
  });

  it('are not for sentences, nor for words that are also read another way', async () => {
    const { recordingsFor } = await load();
    for (const text of ['猫がいる。', '猫 犬', '市', '何人', '〜人', 'ねこ']) expect(recordingsFor(text, 'ja'), text).toBeUndefined();
    expect(recordingsFor('猫', 'de')).toBeUndefined();
  });

  it('are for the reading they have', async () => {
    const { recordingsFor, recordedAs } = await load();
    expect(recordedAs(recordingsFor('学校', 'ja'), 'ガッコウ')).toBe(true);
    expect(recordedAs(recordingsFor('学校', 'ja'), 'まなびや')).toBe(false);
    expect(recordedAs(recordingsFor('Haus', 'de'), 'Haus')).toBe(false);
    expect(recordedAs(undefined, 'がっこう')).toBe(false);
  });
});
