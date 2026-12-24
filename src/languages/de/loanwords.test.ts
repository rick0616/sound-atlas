import { readFileSync } from 'fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { entries, find, memoPiece, partsLine, readPartsLine, type Part } from './breakdown';
import { entriesOf, parseDeDict } from './dict';
import { dictParts, foreignFamily, foreignParts, pieceEnglish } from './dictParts';
import { LOAN_ROOTS } from './focus/loanRoots';
import { deMore, deSite, moreOf, siteSynonyms } from './more';

const read = (f: string) => readFileSync(`public/data/${f}`, 'utf8');
const d = parseDeDict(read('de-dict.tsv'), read('de-forms.tsv'));
const CJK = /\p{Script=Han}/u;
const cut = (parts: Part[] | null) => parts?.map((p) => p.text).join('·') ?? null;
const foreign = (w: string) => foreignParts(d, w);
const gloss = (w: string) => foreign(w)!.map((p) => p.gloss);
const en = (w: string) => foreign(w)!.map((p) => pieceEnglish(p, d)?.cognate ?? '');

describe('stems of loanwords', () => {
  it('have a meaning in Chinese and an English word', () => {
    for (const [form, r] of LOAN_ROOTS) {
      expect(form).toMatch(/^[a-zäöüß]{2,}$/);
      expect(r.gloss, form).toMatch(CJK);
      expect(r.en, form).toMatch(/^[A-Za-z][A-Za-z ,'-]+$/);
    }
  });
  it('are cut from their endings', () => {
    expect(['kontinuierlich', 'assistieren', 'identisch', 'Produktion', 'akzeptabel', 'Aktualität', 'instabil', 'Interaktion', 'Spezialist'].map((w) => cut(foreign(w)))).toEqual(
      ['kontinu·ier·lich', 'assist·ieren', 'ident·isch', 'produkt·ion', 'akzept·abel', 'aktual·ität', 'in·stabil', 'inter·akt·ion', 'spezial·ist']);
    expect(gloss('identisch')).toEqual(['同一個', '形容詞：…的（有時帶貶義）']);
    expect(en('Produktivität')).toEqual(['produce', '-ive', '-ity']);
    // An adjective, and somebody.
    expect([gloss('dominant')[1], gloss('Demonstrant')[1]]).toEqual(['…的', '…的人']);
  });
  it('are found in the dictionary when they are not listed, by an English word that starts the same', () => {
    expect([cut(foreign('Halluzination')), en('Halluzination')[0]]).toEqual(['halluzinat·ion', 'hallucination']);
    expect(cut(foreign('kosmisch'))).toBe('kosm·isch');
  });
  it('are not looked for in words that only look like it', () => {
    for (const w of ['Brille', 'informell', 'Markt', 'verlieren', 'Restaurant', 'spazieren', 'Passion', 'Regiment']) expect(cut(foreign(w)), w).toBeNull();
  });
  it('bring their words together, whatever the spelling', () => {
    const kin = (w: string) => foreignFamily(d, foreign(w)!, w)!.words;
    expect(kin('kontinuierlich')).toContain('Kontinuität');
    expect(kin('assistieren')).toEqual(expect.arrayContaining(['Assistent', 'Assistenz']));
    expect(kin('identisch')).toEqual(expect.arrayContaining(['Identität', 'identifizieren']));
    expect(kin('Produktion')).toEqual(expect.arrayContaining(['produzieren', 'Produkt']));
    expect(kin('Produktion')).not.toContain('Produktion');
  });
  it('cut the words of the site that are nothing but a loanword, and keep one memo for a stem', () => {
    const parts = (w: string) => find(w).find((e) => e.w.text === w)!.parts;
    expect(cut(parts('reduzieren'))).toBe('reduz·ieren');
    expect(cut(parts('kontinuierlich'))).toBe('kontinu·ier·lich');
    expect(memoPiece(parts('Produktion')[0])).toMatchObject({ id: 'de:root:produz' });
    for (const e of entries().filter((x) => x.parts.some((p) => p.loan))) {
      expect(readPartsLine(partsLine(e.parts))!.map((p) => memoPiece(p)?.id), e.w.text).toEqual(e.parts.filter((p) => p.kind !== 'link').map((p) => memoPiece(p)?.id));
    }
  });
});

describe('what Wiktionary adds', () => {
  beforeAll(async () => {
    deMore.setLoader(async () => read('de-more.tsv'));
    deSite.setLoader(async () => read('de-site.tsv'));
    await Promise.all([deMore.get(), deSite.get()]);
  });
  it('is a Chinese meaning, synonyms and a sentence', () => {
    const v = moreOf('vertreiben', '動詞')!;
    expect(v.zh).toContain('趕走');
    expect(v.synonyms.map((s) => s.word)).toContain('verjagen');
    expect(v.example).toMatch(/vertreiben/);
    expect(moreOf('vertreiben', '名詞')).toBeUndefined();
    expect(siteSynonyms('Bedingung', 'N')).toEqual([expect.objectContaining({ word: 'Voraussetzung', say: 'die Voraussetzung' })]);
  });
  it('is written in the characters of Taiwan, for words the dictionary has', () => {
    const rows = read('de-more.tsv').split('\n').filter(Boolean).map((l) => l.split('\t'));
    expect(rows.length).toBeGreaterThan(25000);
    for (const [lemma, pos, zh, synonyms] of rows) {
      if (!entriesOf(d, lemma).some((e) => e.pos === pos)) throw new Error(`${lemma} ${pos}`);
      if (/[们这来过时说对动国开长门问间东车书见风马鸟鱼]|信息|軟件|視頻|髮出/.test(zh)) throw new Error(`${lemma}: ${zh}`);
      for (const s of synonyms.split('|')) if (s && !d.byLemma.has(s)) throw new Error(`${lemma}: ${s}`);
    }
  });
  it('gives the pieces of a word a Chinese meaning, too', () => {
    const [cork] = dictParts(d, 'Korkenzieher')!;
    expect(cork.gloss).toMatch(CJK);
    expect(pieceEnglish(cork, d)?.en).toMatch(/cork/);
  });
});
