import { describe, expect, it } from 'vitest';
import { expectHeadword, isCleanSentence, isCleanWritten, isKana, isKatakana } from './testKit';

describe('Japanese test kit', () => {
  it('tells kana, katakana and written words apart', () => {
    expect(isKana('がっこう')).toBe(true);
    expect(isKana('ラーメン')).toBe(false);
    expect(isKatakana('ラーメン')).toBe(true);
    expect(isCleanWritten('学校')).toBe(true);
    expect(isCleanWritten('人々')).toBe(true);
    expect(isCleanWritten('食べる')).toBe(true);
    expect(isCleanWritten('食べる（たべる）')).toBe(false);
    expect(isCleanWritten('taberu')).toBe(false);
  });

  it('accepts sentences with ordinary punctuation only', () => {
    expect(isCleanSentence('今日は暑いですね。')).toBe(true);
    expect(isCleanSentence('「はい」と言った。')).toBe(true);
    expect(isCleanSentence('today です')).toBe(false);
  });

  it('requires a kana reading for words with 漢字', () => {
    expectHeadword('学校', 'がっこう', 'test');
    expectHeadword('ありがとう', undefined, 'test');
    expect(() => expectHeadword('学校', undefined, 'test')).toThrow();
    expect(() => expectHeadword('学校', 'ガッコウ', 'test')).toThrow();
  });
});
