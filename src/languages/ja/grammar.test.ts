import { describe, expect, it } from 'vitest';
import { GRAMMAR_JA } from './grammar';
import { japanese } from './index';
import { expectUniqueIds, isCleanSentence } from './testKit';

const VALID_LEVELS = ['N5', 'N4', 'N3'] as const;
const VALID_CATEGORIES = [
  '助詞',
  '時態・語體',
  '動詞形',
  '願望・意志',
  '許可・義務',
  '推測・傳聞',
  '條件',
  '授受',
  '比較',
  '其他',
] as const;

describe('Japanese grammar data', () => {
  it('has at least 30 points with unique kebab-case ids', () => {
    expect(GRAMMAR_JA.length).toBeGreaterThanOrEqual(30);
    expectUniqueIds(GRAMMAR_JA, 'ja grammar');
    for (const g of GRAMMAR_JA) {
      expect(g.id, `id must be kebab-case: ${g.id}`).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });

  it('uses only N5/N4/N3 levels and covers all three', () => {
    const levelSet = new Set<string>(VALID_LEVELS);
    const seen = new Set<string>();
    for (const g of GRAMMAR_JA) {
      expect(levelSet.has(g.level), `${g.id} unexpected level: ${g.level}`).toBe(true);
      seen.add(g.level);
    }
    for (const lv of VALID_LEVELS) {
      expect(seen.has(lv), `missing level: ${lv}`).toBe(true);
    }
  });

  it('covers every required category and has at least 5 particles', () => {
    const categorySet = new Set<string>(VALID_CATEGORIES);
    for (const g of GRAMMAR_JA) {
      expect(categorySet.has(g.category), `${g.id} unexpected category: ${g.category}`).toBe(true);
    }
    for (const cat of VALID_CATEGORIES) {
      const count = GRAMMAR_JA.filter((g) => g.category === cat).length;
      expect(count, `category ${cat} needs at least 1 point`).toBeGreaterThanOrEqual(1);
    }
    const particleCount = GRAMMAR_JA.filter((g) => g.category === '助詞').length;
    expect(particleCount).toBeGreaterThanOrEqual(5);
  });

  it('has non-empty required text fields', () => {
    for (const g of GRAMMAR_JA) {
      expect(g.title.trim().length, `${g.id} title`).toBeGreaterThan(0);
      expect(g.pattern.trim().length, `${g.id} pattern`).toBeGreaterThan(0);
      expect(g.meaning.trim().length, `${g.id} meaning`).toBeGreaterThan(0);
    }
  });

  it('keeps at least 2 clean, unique examples with non-empty gloss per point', () => {
    for (const g of GRAMMAR_JA) {
      expect(g.examples.length, `${g.id} examples count`).toBeGreaterThanOrEqual(2);
      const seenTexts = new Set<string>();
      for (const ex of g.examples) {
        expect(isCleanSentence(ex.text), `${g.id} example not clean: ${ex.text}`).toBe(true);
        expect(seenTexts.has(ex.text), `${g.id} duplicate example text: ${ex.text}`).toBe(false);
        seenTexts.add(ex.text);
        expect(ex.gloss.trim().length, `${g.id} example gloss`).toBeGreaterThan(0);
      }
    }
  });

  it('starts notes[0] with 韓語： containing Hangul and keeps notes unique', () => {
    for (const g of GRAMMAR_JA) {
      expect(g.notes?.length ?? 0, `${g.id} missing notes`).toBeGreaterThanOrEqual(1);
      const notes = g.notes!;
      expect(notes[0].startsWith('韓語：'), `${g.id} notes[0] must start with 韓語：`).toBe(true);
      expect(notes[0], `${g.id} notes[0] must include Hangul`).toMatch(/[가-힣]/);
      const seenNotes = new Set<string>();
      for (const n of notes) {
        expect(n.trim().length, `${g.id} empty note`).toBeGreaterThan(0);
        expect(seenNotes.has(n), `${g.id} duplicate note in ${g.id}`).toBe(false);
        seenNotes.add(n);
      }
    }
  });

  it('validates forms with unique when labels and clean Japanese examples', () => {
    for (const g of GRAMMAR_JA) {
      if (!g.forms) continue;
      expect(g.forms.length, `${g.id} forms`).toBeGreaterThanOrEqual(1);
      const seenWhen = new Set<string>();
      for (const f of g.forms) {
        expect(f.when.trim().length, `${g.id} form.when`).toBeGreaterThan(0);
        expect(f.form.trim().length, `${g.id} form.form`).toBeGreaterThan(0);
        expect(seenWhen.has(f.when), `${g.id} duplicate form.when: ${f.when}`).toBe(false);
        seenWhen.add(f.when);
        if (f.example !== undefined) {
          expect(isCleanSentence(f.example), `${g.id} form.example not clean: ${f.example}`).toBe(true);
        }
      }
    }
  });

  it('registers GRAMMAR_JA on the japanese module', () => {
    expect(japanese.grammar).toBe(GRAMMAR_JA);
  });
});
