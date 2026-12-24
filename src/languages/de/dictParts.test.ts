import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { entries, partsLine, partsOf, readPartsLine, type Part } from './breakdown';
import { parseDeDict } from './dict';
import { MORE_PREFIXES, MORE_SUFFIXES, WORD_GLOSS } from './dictGlosses';
import { builtEntry, dictParts, pieceEnglish } from './dictParts';
import { PREFIXES, ROOTS, SUFFIXES } from './focus/pieces';

const read = (f: string) => readFileSync(`public/data/${f}`, 'utf8');
const d = parseDeDict(read('de-dict.tsv'), read('de-forms.tsv'));
const cut = (parts: Part[]) => parts.map((p) => p.text).join('·');
const show = (w: string) => {
  const p = dictParts(d, w);
  return p && p.map((x) => `${x.kind}:${x.text}`).join(' ');
};
const site = new Set(entries().map((e) => e.w.text));
const built = [...d.byLemma.keys()].filter((l) => !site.has(l)).flatMap((lemma) => {
  const parts = dictParts(d, lemma);
  return parts ? [{ lemma, parts }] : [];
});

describe('breakdown from the dictionary', () => {
  it('cuts all the way down, in the spelling the word has', () => {
    expect(show('Fernsehsender')).toBe('pre:fern root:seh root:send suf:er');
    expect(show('Persönlichkeit')).toBe('root:persön suf:lich suf:keit');
    expect(show('Friedensverhandlung')).toBe('root:frieden link:s pre:ver root:handl suf:ung');
    expect(show('Krankenwagen')).toBe('root:kranken root:wagen');
    expect(show('Ausblick')).toBe('pre:aus root:blick');
    expect(show('kurbeln')).toBe('root:kurbel suf:n');
    expect(show('Zuständigkeitsbereich')).toBe('pre:zu root:ständ suf:ig suf:keit link:s root:bereich');
  });

  it('names the word a changed piece comes from', () => {
    expect(dictParts(d, 'Tierärztin')![1]).toMatchObject({ text: 'ärzt', base: 'Arzt', gloss: '醫生' });
    expect(dictParts(d, 'Ausblick')![1]).toMatchObject({ base: 'blicken' });
  });

  it('does not mistake a piece for another word with its spelling', () => {
    const gloss = (w: string, k: number) => dictParts(d, w)![k].gloss;
    expect(gloss('Ehering', 1)).toContain('戒指');
    expect(gloss('Schachspiel', 1)).toContain('遊戲');
    expect(gloss('Einhorn', 0)).toBe('一');
    expect(gloss('einlegen', 0)).toContain('進去');
    expect(gloss('Tankstelle', 1)).toContain('地方');
  });

  it('leaves alone what is not built from German pieces', () => {
    // Zucker is also "someone who twitches", Eis also a musical note: not what people look up.
    for (const w of ['Legende', 'Kater', 'Zucker', 'Eis', 'Haus']) expect(dictParts(d, w), w).toBeNull();
  });

  it('covers thousands of words, each piece spelled as in the word and with a meaning', () => {
    expect(built.length).toBeGreaterThan(9500);
    expect(built.filter((b) => b.parts.map((p) => p.text).join('') !== b.lemma.toLowerCase()).map((b) => b.lemma)).toEqual([]);
    expect(built.filter((b) => b.parts.some((p) => !p.gloss)).map((b) => b.lemma)).toEqual([]);
    const chinese = built.filter((b) => b.parts.every((p) => /\p{Script=Han}/u.test(p.gloss)));
    expect(chinese.length / built.length).toBeGreaterThan(0.85);
  });

  it('agrees with the cuts made by hand for the word lists', () => {
    const ends = (parts: Part[]) => {
      let k = 0;
      return parts.map((p) => (k += p.text.length));
    };
    const clash: string[] = [];
    let compared = 0;
    for (const e of entries()) {
      if (e.parts.length < 2 || !builtEntry(d, e.w.text)) continue;
      const parts = dictParts(d, e.w.text);
      compared++;
      // One may cut finer than the other, but not elsewhere.
      const [a, b] = [ends(e.parts), parts ? ends(parts) : []];
      if (!parts || (!a.every((x) => b.includes(x)) && !b.every((x) => a.includes(x)))) clash.push(`${cut(e.parts)} / ${parts && cut(parts)}`);
    }
    expect(compared).toBeGreaterThan(1100);
    // be·schleun·igen / be·schleunig·en and the like
    expect(clash.length, clash.join('; ')).toBeLessThanOrEqual(12);
  });
});

describe('the line kept on cards', () => {
  it('gives the same pieces back, without the linking sounds', () => {
    const back = (parts: Part[]) => readPartsLine(partsLine(parts))?.map((p) => `${p.kind}:${p.text}:${p.base && /\p{Script=Han}/u.test(p.gloss) ? p.base : ''}`);
    for (const { parts } of built) {
      const want = parts.filter((p) => p.kind !== 'link').map((p) => `${p.kind}:${p.text}:${p.base && /\p{Script=Han}/u.test(p.gloss) ? p.base : ''}`);
      expect(back(parts), partsLine(parts)).toEqual(want);
    }
  });
  it('leaves other etymologies as text', () => {
    for (const t of ['德語固有詞', '外來語 ← 英語', `${partsLine(partsOf('Vor+aus|setz+ung'))}｜事先放好的東西`]) expect(readPartsLine(t)).toBeNull();
  });
});

describe('meanings of the pieces', () => {
  it('are Chinese, and affixes are not listed twice', () => {
    for (const m of [WORD_GLOSS, MORE_PREFIXES, MORE_SUFFIXES]) for (const [k, v] of m) expect(v, k).toMatch(/\p{Script=Han}/u);
    const known = { pre: PREFIXES.flatMap((a) => a.forms), suf: SUFFIXES.flatMap((a) => a.forms) };
    expect([...MORE_PREFIXES.keys()].filter((k) => known.pre.includes(k))).toEqual([]);
    expect([...MORE_SUFFIXES.keys()].filter((k) => known.suf.includes(k))).toEqual([]);
  });
});

describe('a piece in English', () => {
  const en = (parts: Part[], dict: typeof d | null = null) => parts.map((p) => pieceEnglish(p, dict)?.en ?? '');
  it('every listed root, prefix and suffix has one', () => {
    for (const x of [...ROOTS.values(), ...PREFIXES, ...SUFFIXES]) expect(x.en, x.gloss).toMatch(/^[A-Za-z(-][A-Za-zü ,;:.()-]*$/);
  });
  it('comes with the English word of the same origin, translation or not', () => {
    expect(partsOf('weg|werfen', 'V').map((p) => pieceEnglish(p, null)?.cognate)).toEqual(['away', 'warp']);
    expect(pieceEnglish(partsOf('Frei+heit')[1], null)).toMatchObject({ en: '-ness, -ity', cognate: '-hood' });
  });
  it('goes by the word a root comes from, and leaves out linking sounds and verb endings', () => {
    expect(en(partsOf('Rück+zug'))).toEqual(['back', 'pull, move']);
    expect(en(partsOf('Arbeit+s+zeit'))).toEqual(['work', '', 'time']);
    expect(en([{ text: 'en', kind: 'suf', gloss: '動詞字尾' }, { text: 'in', kind: 'pre', gloss: '不、非' }])).toEqual(['', 'in-']);
  });
  it('is the same on a card, read back from its line', () => {
    for (const e of entries().filter((_, k) => k % 7 === 0 && _.parts.length > 1)) {
      expect(en(readPartsLine(partsLine(e.parts))!), e.w.text).toEqual(en(e.parts.filter((p) => p.kind !== 'link')));
    }
  });
  it('asks the dictionary for words the lists do not have', () => {
    const notenbank: Part = { text: 'notenbank', kind: 'root', gloss: '央行' };
    expect(en([notenbank])).toEqual(['']);
    expect(en([notenbank], d)[0]).toMatch(/bank/);
    expect(en([{ ...notenbank, gloss: 'central bank' }], d)).toEqual(['']);
  });
});
