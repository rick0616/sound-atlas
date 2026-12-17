import { describe, expect, it } from 'vitest';
import { morae, toHiragana } from './kana';
import { LETTER_GROUPS } from './letters';
import { analyzeJapanese } from './pronounce';
import { expectHeadword, isKatakana } from './testKit';
import { JA_WORDS, MINIMAL_SETS, WORDS } from './words';

const KNOWN_MORAE = new Set([
  ...[...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'],
  ...[...'がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ'],
  'きゃ', 'きゅ', 'きょ', 'しゃ', 'しゅ', 'しょ', 'ちゃ', 'ちゅ', 'ちょ',
  'にゃ', 'にゅ', 'にょ', 'ひゃ', 'ひゅ', 'ひょ', 'みゃ', 'みゅ', 'みょ',
  'りゃ', 'りゅ', 'りょ', 'ぎゃ', 'ぎゅ', 'ぎょ', 'じゃ', 'じゅ', 'じょ',
  'びゃ', 'びゅ', 'びょ', 'ぴゃ', 'ぴゅ', 'ぴょ',
  'っ', 'ー', 'ゔ', 'ぁ', 'ぃ', 'ぅ', 'ぇ', 'ぉ',
]);

describe('Japanese words list', () => {
  it('contains 300–400 non-empty entries with unique text', () => {
    expect(JA_WORDS.length).toBeGreaterThanOrEqual(300);
    expect(JA_WORDS.length).toBeLessThanOrEqual(400);

    const seen = new Set<string>();
    for (const w of JA_WORDS) {
      expect(w.text.trim()).toBe(w.text);
      expect(w.kana.trim()).toBe(w.kana);
      expect(w.gloss.trim()).toBe(w.gloss);
      expect(w.text.length).toBeGreaterThan(0);
      expect(w.kana.length).toBeGreaterThan(0);
      expect(w.gloss.length).toBeGreaterThan(0);
      expect(seen.has(w.text), `duplicate text: ${w.text}`).toBe(false);
      seen.add(w.text);
    }
  });

  it('passes headword checks and splits into valid Japanese morae', () => {
    for (const w of JA_WORDS) {
      expectHeadword(w.text, w.kana, 'JA_WORDS');
      for (const m of morae(w.kana)) {
        expect(KNOWN_MORAE.has(m), `${w.text} (${w.kana}): unknown mora "${m}"`).toBe(true);
      }
      if (isKatakana(w.text)) {
        expect(w.kana, `${w.text} katakana reading mismatch`).toBe(toHiragana(w.text));
      }
    }
  });

  it('maps JA_WORDS cleanly to WORDS', () => {
    expect(WORDS.length).toBe(JA_WORDS.length);
    for (let i = 0; i < JA_WORDS.length; i++) {
      const raw = JA_WORDS[i];
      const entry = WORDS[i];
      expect(entry.text).toBe(raw.text);
      expect(entry.gloss).toBe(raw.gloss);
      if (raw.text === raw.kana) {
        expect(entry.pron).toBeUndefined();
      } else {
        expect(entry.pron).toBe(raw.kana);
      }
    }
  });

  it('covers required minimal sets and only references words in JA_WORDS', () => {
    const byText = new Map(JA_WORDS.map((w) => [w.text, w]));
    const allLetterIds = new Set(LETTER_GROUPS.flatMap((g) => g.letters.map((l) => l.id)));

    for (const set of MINIMAL_SETS) {
      expect(set.words.length).toBeGreaterThanOrEqual(2);
      const seenInSet = new Set<string>();
      for (const id of set.letters) {
        expect(allLetterIds.has(id), `unknown letter id in MINIMAL_SETS: ${id}`).toBe(true);
      }
      for (const w of set.words) {
        const found = byText.get(w.text);
        expect(found, `MINIMAL_SETS word missing from JA_WORDS: ${w.text}`).toBeDefined();
        expect(w.gloss).toBe(found!.gloss);
        expect(w.pron).toBe(found!.text === found!.kana ? undefined : found!.kana);
        expect(seenInSet.has(w.text), `duplicate in MINIMAL_SETS: ${w.text}`).toBe(false);
        seenInSet.add(w.text);
      }
    }

    const allTexts = new Set(MINIMAL_SETS.flatMap((s) => s.words.map((w) => w.text)));
    for (const required of [
      '格好', '学校', '朝', '痣', '足す', '出す', '半', '晩', 'パン',
      'おばさん', 'おばあさん', 'ここ', '高校', '雪', '勇気',
      '来て', '切手', '坂', '作家', '病院', '美容院', '今日', '器用',
      '絵', '円',
    ]) {
      expect(allTexts.has(required), `missing minimal contrast word: ${required}`).toBe(true);
    }
  });

  it('every reading is fully read by the pronunciation engine', () => {
    const unread = JA_WORDS.filter((w) => analyzeJapanese(w.kana).unread).map((w) => `${w.text}（${w.kana}）`);
    expect(unread).toEqual([]);
  });
});
