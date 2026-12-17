import { describe, expect, it } from 'vitest';
import { japanese } from '.';
import { LETTER_GROUPS, examplesForLetter } from './letters';
import { expectUniqueIds } from './testKit';
import { WORDS } from './words';

describe('Japanese letter groups', () => {
  it('defines all 6 groups with expected counts and unique ids', () => {
    expect(LETTER_GROUPS.map((g) => [g.id, g.letters.length])).toEqual([
      ['hiragana', 46],
      ['katakana', 46],
      ['dakuon', 25],
      ['yoon', 33],
      ['foreign', 20],
      ['special', 3],
    ]);

    expectUniqueIds(LETTER_GROUPS, 'letter group');
    for (const g of LETTER_GROUPS) {
      expectUniqueIds(g.letters, `group ${g.id}`);
    }

    const hiraN = LETTER_GROUPS[0].letters.find((l) => l.id === 'ん');
    const specialN = LETTER_GROUPS[5].letters.find((l) => l.id === 'ん');
    expect(hiraN).toBeDefined();
    expect(specialN).toBe(hiraN);

    const seen = new Set<string>();
    const duplicates: string[] = [];
    for (const l of LETTER_GROUPS.flatMap((g) => g.letters)) {
      if (seen.has(l.id)) duplicates.push(l.id);
      seen.add(l.id);
    }
    expect(duplicates).toEqual(['ん']);
  });

  it('fills roman, ipa, parts, notes and valid related links', () => {
    const allLetters = LETTER_GROUPS.flatMap((g) => g.letters);
    const allIds = new Set(allLetters.map((l) => l.id));
    const seionHiraIds = new Set(LETTER_GROUPS[0].letters.map((l) => l.id));

    for (const l of allLetters) {
      expect(l.roman.length, `${l.id} roman`).toBeGreaterThan(0);
      expect(l.ipa?.length ?? 0, `${l.id} ipa`).toBeGreaterThan(0);
      for (const rel of l.related ?? []) {
        expect(allIds.has(rel), `${l.id} related "${rel}" does not exist`).toBe(true);
      }
    }

    for (const l of LETTER_GROUPS.find((g) => g.id === 'dakuon')!.letters) {
      expect(l.related?.some((r) => seionHiraIds.has(r)), `${l.id} should relate to seion`).toBe(true);
    }

    for (const l of LETTER_GROUPS.find((g) => g.id === 'yoon')!.letters) {
      expect(l.parts?.length, `${l.id} parts`).toBe(2);
    }

    for (const gid of ['foreign', 'special']) {
      for (const l of LETTER_GROUPS.find((g) => g.id === gid)!.letters) {
        expect(l.note?.length ?? 0, `${l.id} note`).toBeGreaterThan(0);
      }
    }
  });

  it('wires letterGroups, examplesForLetter and words on the module', () => {
    expect(japanese.letterGroups).toBe(LETTER_GROUPS);
    expect(japanese.examplesForLetter).toBe(examplesForLetter);
    expect(japanese.words).toBe(WORDS);
  });
});

describe('examplesForLetter', () => {
  it('returns >= 3 scanned examples and <= 12 per group for every letter', () => {
    const uniqueLetters = new Map(LETTER_GROUPS.flatMap((g) => g.letters).map((l) => [l.id, l]));

    for (const id of uniqueLetters.keys()) {
      const sets = examplesForLetter(id);
      const labels = new Set<string>();
      let scannedTotal = 0;

      for (const s of sets) {
        expect(labels.has(s.label), `${id}: duplicate label ${s.label}`).toBe(false);
        labels.add(s.label);
        expect(s.words.length).toBeGreaterThan(0);
        expect(s.words.length).toBeLessThanOrEqual(12);

        const texts = new Set<string>();
        for (const w of s.words) {
          expect(texts.has(w.text), `${id} (${s.label}): duplicate word ${w.text}`).toBe(false);
          texts.add(w.text);
        }

        if (!s.label.startsWith('對比：')) {
          scannedTotal += s.words.length;
        }
      }

      expect(scannedTotal, `letter "${id}" scanned example count`).toBeGreaterThanOrEqual(3);
    }
  });

  it('shows nasal-g hint for が行 in medial/final position', () => {
    for (const id of ['が', 'ぎ', 'ぐ', 'げ', 'ご']) {
      const medial = examplesForLetter(id).find((s) => s.label === '詞中／詞尾');
      expect(medial, `${id} missing 詞中／詞尾`).toBeDefined();
      expect(medial!.words.length).toBeGreaterThanOrEqual(1);
      expect(medial!.hint).toContain('鼻濁音');
      expect(medial!.hint).toContain('[ŋ]');
    }
  });

  it('provides >= 3 examples for every subgroup of っ, ん, and ー', () => {
    const tsu = examplesForLetter('っ');
    for (const label of ['＋か行 [kk]', '＋さ行 [ss]', '＋た行 [tt]', '＋ぱ行 [pp]']) {
      const s = tsu.find((x) => x.label === label);
      expect(s, `っ missing ${label}`).toBeDefined();
      expect(s!.words.length).toBeGreaterThanOrEqual(3);
    }

    const n = examplesForLetter('ん');
    for (const label of [
      '＋ま・ば・ぱ行 → [m]',
      '＋た・だ・な・ら行 → [n]',
      '＋か・が行 → [ŋ]',
      '詞尾 → [ɴ]',
      '＋母音・や行・わ行・さ行・は行 → 鼻化母音',
    ]) {
      const s = n.find((x) => x.label === label);
      expect(s, `ん missing ${label}`).toBeDefined();
      expect(s!.words.length).toBeGreaterThanOrEqual(3);
    }

    const bar = examplesForLetter('ー');
    for (const label of ['片假名長音（ー）', 'おう・おお → [oː]', 'えい → [eː]', 'う段＋う → [uː]']) {
      const s = bar.find((x) => x.label === label);
      expect(s, `ー missing ${label}`).toBeDefined();
      expect(s!.words.length).toBeGreaterThanOrEqual(3);
    }

    const ouOo = bar.find((x) => x.label === 'おう・おお → [oː]')!;
    expect(ouOo.words.some((w) => ['大きい', '多い', '遠い', '氷', '通り'].includes(w.text))).toBe(true);
    expect(ouOo.words.some((w) => ['学校', '高校', '東京', '今日', '病院'].includes(w.text))).toBe(true);
    for (const w of ouOo.words) {
      expect(/\p{Script=Han}う$/u.test(w.text), `unexpected verb -う ending in ou/oo: ${w.text}`).toBe(false);
    }

    const uu = bar.find((x) => x.label === 'う段＋う → [uː]')!;
    for (const w of uu.words) {
      expect(/\p{Script=Han}う$/u.test(w.text), `unexpected verb -う ending in uu: ${w.text}`).toBe(false);
    }
  });
});
