import { describe, expect, it } from 'vitest';
import { IDIOMS } from './idioms';
import { decompose } from '../ko/hangul';

describe('idiom data', () => {
  for (const i of IDIOMS) {
    const name = i.zh ?? i.ko?.hanja ?? i.ja?.kanji ?? '?';
    it(`${name}: readings line up with characters`, () => {
      expect(i.zh || i.ko || i.ja).toBeTruthy();
      if (i.ko) {
        expect([...i.ko.hangul].every((c) => decompose(c))).toBe(true);
        expect([...i.ko.hangul].length).toBe([...i.ko.hanja].length);
      }
      if (i.ja && i.ja.kana.includes(' ')) {
        expect(i.ja.kana.split(' ').length).toBe([...i.ja.kanji].length);
      }
    });
  }
});
