import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { WordPanelProvider } from '../../../components/WordPanel';
import Vocab from '../../../pages/Vocab';
import { parseMorph } from '../lexicon';
import { expectUniqueIds, expectVerbIn, expectWord, isCleanSentence } from '../testKit';
import { AFFIXES, ENGLISH_WORDS, FALSE_FRIENDS, SOUND_SHIFTS, type AffixMatch } from './english';
import { ENGLISH_SECTIONS } from './English';

const EN_ONLY = /^[A-Za-z]+(?: [A-Za-z]+)*$/;

function matchesPattern(text: string, pattern: string): boolean {
  const lower = text.toLowerCase();
  if (pattern.startsWith('^')) return lower.startsWith(pattern.slice(1).toLowerCase());
  return lower.includes(pattern.toLowerCase());
}

function renderPath(path: string) {
  return renderToString(
    createElement(
      MemoryRouter,
      { initialEntries: [path] },
      createElement(
        WordPanelProvider,
        null,
        createElement(
          Routes,
          null,
          createElement(Route, { path: ':lang/vocab', element: createElement(Vocab) }),
          createElement(Route, { path: ':lang/vocab/:id', element: createElement(Vocab) }),
        ),
      ),
    ),
  );
}

describe('German from-English and false-friends vocab (AG-DE-9)', () => {
  it('has unique ids across all lists', () => {
    expectUniqueIds(SOUND_SHIFTS, 'sound shift');
    expectUniqueIds(AFFIXES, 'affix match');
    expectUniqueIds(FALSE_FRIENDS, 'false friend');
    expectUniqueIds(ENGLISH_SECTIONS, 'english vocab section');
  });

  it('every word passes expectWord and has clean English letters/spaces only', () => {
    for (const s of SOUND_SHIFTS) {
      for (const w of s.words) {
        expectWord(w, `SOUND_SHIFTS[${s.id}]`);
        expect(w.en, `SOUND_SHIFTS[${s.id}] ${w.text}`).toMatch(EN_ONLY);
      }
      for (const w of s.except ?? []) {
        expectWord(w, `SOUND_SHIFTS[${s.id}].except`);
        expect(w.en, `SOUND_SHIFTS[${s.id}].except ${w.text}`).toMatch(EN_ONLY);
      }
    }
    for (const af of AFFIXES) {
      for (const w of af.words) {
        expectWord(w, `AFFIXES[${af.id}]`);
        expect(w.en, `AFFIXES[${af.id}] ${w.text}`).toMatch(EN_ONLY);
      }
    }
    for (const f of FALSE_FRIENDS) {
      expectWord(f.word, `FALSE_FRIENDS[${f.id}]`);
      expect(f.word.en, `FALSE_FRIENDS[${f.id}] ${f.word.text}`).toMatch(EN_ONLY);
    }
    expect(ENGLISH_WORDS.length).toBeGreaterThan(150);
  });

  it('SOUND_SHIFTS covers all required consonant shifts and matches patterns/exceptions', () => {
    const requiredEn = ['t', 'p', 'k', 'd', 'th', 'v', '^sl', '^sm', '^sn', '^sw'];
    for (const pat of requiredEn) {
      expect(SOUND_SHIFTS.some((s) => s.en === pat), `missing sound shift ${pat}`).toBe(true);
    }

    for (const s of SOUND_SHIFTS) {
      expect(s.words.length, s.id).toBeGreaterThanOrEqual(5);
      for (const w of s.words) {
        expect(
          matchesPattern(w.en!, s.en),
          `${s.id}: English "${w.en}" must match "${s.en}"`,
        ).toBe(true);
        expect(
          s.de.some((d) => matchesPattern(w.text, d)),
          `${s.id}: German "${w.text}" must match one of ${s.de.join(', ')}`,
        ).toBe(true);
      }
      for (const ex of s.except ?? []) {
        expect(
          matchesPattern(ex.en!, s.en),
          `${s.id}.except: English "${ex.en}" must match "${s.en}"`,
        ).toBe(true);
        expect(
          s.de.some((d) => matchesPattern(ex.text, d)),
          `${s.id}.except: German "${ex.text}" must NOT match any of ${s.de.join(', ')}`,
        ).toBe(false);
      }
    }
  });

  it('AFFIXES covers all required suffixes and prefixes with consistent forms and genders', () => {
    const required: [AffixMatch['kind'], string, string][] = [
      ['suffix', 'tion', 'tion'],
      ['suffix', 'ity', 'tät'],
      ['suffix', 'ize', 'isieren'],
      ['suffix', 'ic', 'isch'],
      ['suffix', 'ical', 'isch'],
      ['suffix', 'ism', 'ismus'],
      ['suffix', 'ance', 'anz'],
      ['suffix', 'ence', 'enz'],
      ['suffix', 'ive', 'iv'],
      ['prefix', 'be', 'be'],
      ['prefix', 'for', 'ver'],
      ['prefix', 'with', 'wider'],
      ['prefix', 'over', 'über'],
      ['prefix', 'under', 'unter'],
      ['prefix', 'out', 'aus'],
      ['prefix', 'un', 'un'],
    ];
    for (const [kind, en, de] of required) {
      expect(
        AFFIXES.some((af) => af.kind === kind && af.en === en && af.de === de),
        `missing affix ${kind} ${en} -> ${de}`,
      ).toBe(true);
    }

    for (const af of AFFIXES) {
      expect(af.words.length, af.id).toBeGreaterThanOrEqual(4);
      for (const w of af.words) {
        if (af.kind === 'suffix') {
          expect(
            w.en!.toLowerCase().endsWith(af.en.toLowerCase()),
            `${af.id}: English "${w.en}" should end with "${af.en}"`,
          ).toBe(true);
          expect(
            w.text.toLowerCase().endsWith(af.de.toLowerCase()),
            `${af.id}: German "${w.text}" should end with "${af.de}"`,
          ).toBe(true);
          if (af.gender) {
            expect(w.pos, `${af.id}: ${w.text}`).toBe('N');
            expect(w.gender, `${af.id}: ${w.text}`).toBe(af.gender);
          }
        } else {
          expect(
            w.en!.toLowerCase().startsWith(af.en.toLowerCase()),
            `${af.id}: English "${w.en}" should start with "${af.en}"`,
          ).toBe(true);
          expect(
            parseMorph(w.morph).segments[0].toLowerCase(),
            `${af.id}: morph "${w.morph}" first segment should be "${af.de}"`,
          ).toBe(af.de.toLowerCase());
        }
      }
    }
  });

  it('FALSE_FRIENDS has >= 15 true look-alike traps with valid example sentences', () => {
    expect(FALSE_FRIENDS.length).toBeGreaterThanOrEqual(15);
    for (const f of FALSE_FRIENDS) {
      expect(f.looksLikeGloss.trim().length, f.id).toBeGreaterThan(0);
      expect(f.example.gloss.trim().length, f.id).toBeGreaterThan(0);
      expect(
        f.looksLike.toLowerCase(),
        `${f.id}: looksLike must differ from word.en`,
      ).not.toBe(f.word.en!.toLowerCase());

      // Normalize English hard c -> k (preserving ch digraph as in Chef/chef).
      const looksPrefix = f.looksLike.toLowerCase().replace(/c(?!h)/g, 'k').slice(0, 2);
      const dePrefix = f.word.text.toLowerCase().slice(0, 2);
      expect(
        looksPrefix,
        `${f.id}: ${f.looksLike} vs ${f.word.text} should share first two letters`,
      ).toBe(dePrefix);

      if (f.word.pos === 'V') {
        expectVerbIn(f.example.sentence, f.word, f.example.pieces, `FALSE_FRIENDS[${f.id}]`);
      } else {
        expect(isCleanSentence(f.example.sentence), `${f.id}: unclean sentence`).toBe(true);
        expect(f.example.pieces.length, `${f.id}: pieces`).toBeGreaterThanOrEqual(1);
        expect(
          f.example.pieces[0].startsWith(f.word.text),
          `${f.id}: "${f.example.pieces[0]}" should start with "${f.word.text}"`,
        ).toBe(true);
        const tokens = f.example.sentence.split(/[^A-Za-zÄÖÜäöüß]+/);
        expect(
          tokens.includes(f.example.pieces[0]),
          `${f.id}: "${f.example.pieces[0]}" must appear as a word in "${f.example.sentence}"`,
        ).toBe(true);
      }
    }
  });

  it('renders both English vocab sections and the German vocab index', () => {
    const indexHtml = renderPath('/de/vocab');
    expect(indexHtml).toContain('用英文猜德文：子音對應與同源詞綴');
    expect(indexHtml).toContain('德英假朋友：bekommen 不是 become');

    const fromEnHtml = renderPath('/de/vocab/from-english');
    expect(fromEnHtml).toContain('英文 t');
    expect(fromEnHtml).toContain('德文 z／ss／ß／tz');
    expect(fromEnHtml).toContain('Wasser');
    expect(fromEnHtml).toContain('water');
    expect(fromEnHtml).toContain('Universität');
    expect(fromEnHtml).toContain('vergessen');
    expect(fromEnHtml).toContain('widerstehen');
    expect(fromEnHtml).toContain('例外');
    expect(fromEnHtml).toContain('Stein');

    const ffHtml = renderPath('/de/vocab/false-friends');
    expect(ffHtml).toContain('bekommen');
    expect(ffHtml).toContain('become');
    expect(ffHtml).toContain('Gift');
    expect(ffHtml).toContain('毒藥');
    expect(ffHtml).toContain('Chef');
    expect(ffHtml).toContain('Zusage für die neue Wohnung bekommen');
  });
});
