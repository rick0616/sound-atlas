import { describe, expect, it } from 'vitest';
import { japanese } from '.';
import { LETTER_GROUPS, examplesForLetter } from './letters';
import { analyzeJapanese } from './pronounce';
import { expectUniqueIds } from './testKit';
import { JA_WORDS, WORDS } from './words';

describe('Japanese letter groups', () => {
  it('defines all 7 groups with expected counts and unique ids', () => {
    expect(LETTER_GROUPS.map((g) => [g.id, g.letters.length])).toEqual([
      ['hiragana', 46],
      ['katakana', 46],
      ['dakuon', 20],
      ['handakuon', 5],
      ['yoon', 33],
      ['foreign', 20],
      ['special', 3],
    ]);

    expectUniqueIds(LETTER_GROUPS, 'letter group');
    for (const g of LETTER_GROUPS) {
      expectUniqueIds(g.letters, `group ${g.id}`);
    }

    const hiraN = LETTER_GROUPS[0].letters.find((l) => l.id === 'ん');
    const specialN = LETTER_GROUPS.find((g) => g.id === 'special')!.letters.find((l) => l.id === 'ん');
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

    for (const l of ['dakuon', 'handakuon'].flatMap((gid) => LETTER_GROUPS.find((g) => g.id === gid)!.letters)) {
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

  it('lays every group but the special morae out as a 行 × 段 chart holding each kana once', () => {
    for (const g of LETTER_GROUPS) {
      if (g.id === 'special') {
        expect(g.table).toBeUndefined();
        continue;
      }
      const t = g.table!;
      expect(t, g.id).toBeDefined();
      for (const r of t.rows) expect(r.cells.length, `${g.id} ${r.label}`).toBe(t.cols.length);
      const placed = t.rows.flatMap((r) => r.cells).filter((id): id is string => id !== null);
      expect([...placed].sort(), g.id).toEqual(g.letters.map((l) => l.id).sort());
    }
    const chart = (gid: string) => LETTER_GROUPS.find((g) => g.id === gid)!.table!;
    expect(chart('hiragana').rows.map((r) => r.cells.join(''))).toEqual([
      'あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ',
      'まみむめも', 'やゆよ', 'らりるれろ', 'わを', 'ん',
    ]);
    expect(chart('hiragana').rows.find((r) => r.label === 'や行')!.cells).toEqual(['や', null, 'ゆ', null, 'よ']);
  });

  it('marks the kana whose romaji breaks the row × column pattern', () => {
    const odd = (gid: string) => LETTER_GROUPS.find((g) => g.id === gid)!.table!.irregular ?? [];
    expect(odd('hiragana')).toEqual(['し', 'ち', 'つ', 'ふ']);
    expect(odd('katakana')).toEqual(['シ', 'チ', 'ツ', 'フ']);
    expect(odd('dakuon')).toEqual(['じ', 'ぢ', 'づ']);
    for (const gid of ['handakuon', 'yoon', 'foreign']) expect(odd(gid), gid).toEqual([]);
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

  it('groups っ, ん and ー examples by the realisation the engine gives them', () => {
    const kanaOf = new Map(JA_WORDS.map((w) => [w.text, w.kana]));
    const phonetic = (text: string) => analyzeJapanese(kanaOf.get(text)!).phonetic ?? '';
    const expected: [string, string, RegExp][] = [
      ['っ', '＋か行 [kk]', /kk/],
      ['っ', '＋さ行 [ss]', /ss|ɕɕ/],
      ['っ', '＋た行 [tt]', /tt/],
      ['っ', '＋ぱ行 [pp]', /pp/],
      ['ん', '＋ま・ば・ぱ行 → [m]', /m[mpb]/],
      ['ん', '＋た・だ・な・ら行 → [n]', /n[tdnɾ]/],
      ['ん', '＋か・が行 → [ŋ]', /ŋ[kg]/],
      ['ん', '詞尾 → [ɴ]', /ɴ$/],
      ['ん', '＋母音・や行・わ行・さ行・は行 → 鼻化母音', /\u0303/],
      ['ー', 'おう・おお → [oː]', /oː/],
      ['ー', 'えい → [eː]', /eː/],
      ['ー', 'う段＋う → [uː]', /ɯː/],
    ];
    for (const [id, label, re] of expected) {
      const s = examplesForLetter(id).find((x) => x.label === label)!;
      for (const w of s.words) {
        expect(phonetic(w.text), `${id} ${label}: ${w.text}`).toMatch(re);
      }
    }
  });

  it('keeps hiragana long-vowel groups free of katakana words', () => {
    for (const label of ['おう・おお → [oː]', 'えい → [eː]', 'う段＋う → [uː]']) {
      const s = examplesForLetter('ー').find((x) => x.label === label)!;
      for (const w of s.words) expect(/[ァ-ヺー]/.test(w.text), `${label}: ${w.text}`).toBe(false);
    }
  });
});
