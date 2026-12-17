import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  accentTypeName,
  loadAccent,
  lookupAccent,
  moraCount,
  moraeOf,
  pitchJapanese,
  pitchPattern,
  readingKey,
  setAccentLoader,
  type AccentData,
} from './accent';
import { analyzeJapanese } from './pronounce';
import { ACCENT_EXAMPLES } from './AccentDemo';
import { RULES_JA } from './rules';

const TSV = 'public/data/ja-accent.tsv';

beforeAll(() => setAccentLoader(async () => readFileSync(TSV, 'utf8')));

describe('pitch patterns (Tokyo)', () => {
  it('平板 0: low, then high, particle stays high', () => {
    expect(pitchPattern('はし', 0)).toBe('LHH'); // 端が
    expect(pitchPattern('がっこう', 0)).toBe('LHHHH');
    expect(pitchPattern('ひ', 0)).toBe('LH');
  });

  it('頭高 1: first mora high, the rest and the particle low', () => {
    expect(pitchPattern('はし', 1)).toBe('HLL'); // 箸が
    expect(pitchPattern('あめ', 1)).toBe('HLL');
    expect(pitchPattern('き', 1)).toBe('HL');
  });

  it('中高: rises after the first mora, falls after mora n', () => {
    expect(pitchPattern('せんせい', 3)).toBe('LHHLL');
    expect(pitchPattern('たべる', 2)).toBe('LHLL');
  });

  it('尾高: high to the end of the word, the particle falls', () => {
    expect(pitchPattern('はし', 2)).toBe('LHL'); // 橋が
    expect(pitchPattern('おとうと', 4)).toBe('LHHHL');
  });

  it('names the four types', () => {
    expect(accentTypeName(0, 2)).toBe('平板');
    expect(accentTypeName(1, 2)).toBe('頭高');
    expect(accentTypeName(1, 1)).toBe('頭高');
    expect(accentTypeName(3, 4)).toBe('中高');
    expect(accentTypeName(2, 2)).toBe('尾高');
  });
});

describe('mora counting matches the engine', () => {
  it('joins small kana, counts っ ん ー and long vowels', () => {
    expect(moraeOf('きょう')).toEqual(['きょ', 'う']);
    expect(moraeOf('がっこう')).toEqual(['が', 'っ', 'こ', 'う']);
    expect(moraeOf('ファン')).toEqual(['ファ', 'ン']);
    expect(moraeOf('コーヒー')).toEqual(['コ', 'ー', 'ヒ', 'ー']);
    expect(moraCount('ティッシュ')).toBe(3);
  });

  it('normalises long vowels for lookup', () => {
    expect(readingKey('とうきょう')).toBe('とーきょー');
    expect(readingKey('トーキョー')).toBe('とーきょー');
    expect(readingKey('こうひい')).toBe(readingKey('コーヒー'));
    expect(readingKey('せんせい')).toBe('せんせー');
    expect(readingKey('おもう')).toBe('おもー');
    expect(readingKey('はし')).toBe('はし');
  });
});

describe('UniDic accent data', () => {
  const find = async (kana: string, written: string) => (await lookupAccent(kana)).find((e) => e.spellings.includes(written));

  it('tells the three はし apart', async () => {
    expect((await find('はし', '箸'))?.accents).toEqual([1]);
    expect((await find('はし', '橋'))?.accents).toEqual([2]);
    expect((await find('はし', '端'))?.accents).toEqual([0]);
  });

  it('has 雨 1 and 飴 0', async () => {
    expect((await find('あめ', '雨'))?.accents).toEqual([1]);
    expect((await find('あめ', '飴'))?.accents).toEqual([0]);
  });

  it('has common words with their dictionary accent', async () => {
    expect((await find('がっこう', '学校'))?.accents).toEqual([0]);
    expect((await find('せんせい', '先生'))?.accents).toEqual([3]);
    expect((await find('たべる', '食べる'))?.accents).toEqual([2]);
    expect((await find('おいしい', 'おいしい'))?.accents).toEqual([0, 3]);
    expect((await find('とうきょう', '東京'))?.accents).toEqual([0]);
  });

  it('accepts katakana, ー and 漢字', async () => {
    expect((await lookupAccent('ハシ')).length).toBeGreaterThanOrEqual(3);
    expect((await lookupAccent('コーヒー'))[0].accents).toEqual([3]);
    expect((await lookupAccent('とーきょー')).some((e) => e.spellings.includes('東京'))).toBe(true);
    const school = await lookupAccent('学校');
    expect(school.map((e) => [e.reading, e.accents])).toEqual([['がっこう', [0]]]);
    expect(await lookupAccent('ぬぬぬぬ')).toEqual([]);
  });

  it('builds candidates with patterns', async () => {
    const c = (await pitchJapanese('はし')).find((x) => x.written === '箸');
    expect(c).toMatchObject({ reading: 'はし', morae: ['は', 'し'], patterns: ['HLL'], types: ['頭高'], pos: '名詞' });
  });

  it('the アクセント rule page agrees with the data', async () => {
    for (const [word, kana, n] of ACCENT_EXAMPLES) {
      expect((await find(kana, word))?.accents[0], word).toBe(n);
    }
    const rule = RULES_JA.find((r) => r.id === 'accent')!;
    expect(rule.automatic).toBe(false);
    for (const ex of rule.examples) {
      const kana = ACCENT_EXAMPLES.find(([w]) => w === ex.text)?.[1];
      expect(kana, `${ex.text} is in ACCENT_EXAMPLES`).toBeDefined();
      const e = (await find(kana!, ex.text))!;
      const n = e.accents[0];
      // IPA with ꜜ after the mora where the pitch falls: count morae before ꜜ in the engine's IPA.
      const ipa = analyzeJapanese(e.reading).phonetic!;
      expect(ex.pron.replace('ꜜ', ''), ex.text).toBe(ipa);
      expect(ex.pron.includes('ꜜ'), ex.text).toBe(n > 0);
      expect(ex.gloss, ex.text).toContain(`[${n}]`);
    }
  });

  it('every row is well formed', async () => {
    const data: AccentData = await loadAccent();
    expect(data.entries.length).toBeGreaterThan(20000);
    const seen = new Set<string>();
    for (const e of data.entries) {
      const where = `${e.reading} ${e.spellings.join('|')}`;
      expect(e.reading, where).toMatch(/^[ぁ-ゖー]+$/u);
      expect(analyzeJapanese(e.reading).unread, where).toBeUndefined();
      const n = moraCount(e.reading);
      expect(e.accents.length, where).toBeGreaterThan(0);
      for (const a of e.accents) {
        expect(Number.isInteger(a) && a >= 0 && a <= n, where).toBe(true);
      }
      expect(e.spellings.every((s) => s.length > 0 && !/[\s|,\t]/u.test(s)), where).toBe(true);
      expect(e.pos, where).toMatch(/^(名詞|代名詞|動詞|形容詞|な形容詞|副詞|感嘆詞|連體詞|地名)$/u);
      const key = `${e.reading}\t${e.spellings[0]}\t${e.accents.join(',')}`;
      expect(seen.has(key), `duplicate ${where}`).toBe(false);
      seen.add(key);
    }
  });
});
