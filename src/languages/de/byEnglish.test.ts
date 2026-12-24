import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { entries } from './breakdown';
import { best, dictByEnglish, englishQuery, findByEnglish, germanFirst, LOOK_ALIKES, shortSense, translations } from './byEnglish';
import { parseDeDict } from './dict';

const read = (f: string) => readFileSync(`public/data/${f}`, 'utf8');
const d = parseDeDict(read('de-dict.tsv'), read('de-forms.tsv'));
const site = (q: string) => findByEnglish(englishQuery(q)!).filter((x) => x.exact).map((x) => x.hit.w.text);
const dict = (q: string) => dictByEnglish(d, englishQuery(q)!).filter((x) => x.exact).map((x) => x.hit.lemma);

describe('an English query', () => {
  it('is told from what cannot be English', () => {
    for (const q of ['Maßnahme', '前提', 'über|setzen', '', '123']) expect(englishQuery(q), q).toBeUndefined();
    expect(englishQuery('Announce')).toEqual({ text: 'announce' });
    expect(englishQuery('to support')).toEqual({ text: 'support', asks: 'V' });
    expect(englishQuery('the support')).toEqual({ text: 'support', asks: 'N' });
  });
  it('goes by translations, not by remarks', () => {
    expect(translations('(transitive) to support, to hold up')).toEqual(['support', 'hold up']);
    expect(translations('throw, hurl（同源 smite）')).toEqual(['throw', 'hurl']);
    expect(translations('(obsolete) gift')).toEqual([]);
    expect(shortSense('(law) to announce [with dative ‘to someone’] (formally (in court)), declare')).toBe('(law) to announce, declare');
  });
});

describe('site words by English meaning', () => {
  it('finds the word, whole translations before parts of one', () => {
    expect(site('announce')).toContain('ankündigen');
    expect(site('to support')).toContain('unterstützen');
    expect(findByEnglish(englishQuery('interest rate')!)[0]).toMatchObject({ exact: false, hit: { w: { text: 'Leitzins' } } });
  });
  it('does not take a cognate or a look-alike for a translation', () => {
    expect(site('beloved')).toEqual([]);
    expect(site('become')).toEqual([]);
  });
  it('finds every word by the first translation it is given', () => {
    for (const e of entries()) {
      const en = translations(e.w.en ?? '')[0];
      const q = englishQuery(en);
      if (q) expect(findByEnglish(q).some((x) => x.exact && x.hit === e), `${e.w.text}: ${en}`).toBe(true);
    }
  }, 120_000);
});

describe('dictionary words by English meaning', () => {
  it('frequent words first', () => {
    expect(dict('butterfly')).toEqual(['Schmetterling']);
    expect(dict('interest rate')[0]).toBe('Zinssatz');
    expect(dict('government')[0]).toBe('Regierung');
    expect(dict('gift').slice(0, 2)).toContain('Geschenk');
    expect(dict('gift')).not.toContain('Gift');
    expect(dict('become')[0]).toBe('werden');
  });
  it('puts verbs first after to, nouns after the', () => {
    expect(dict('to support')[0]).toBe('unterstützen');
    expect(dict('the support')[0]).toBe('Unterstützung');
  });
  it('takes British spelling and inflected words', () => {
    expect(dict('labour')).toEqual(dict('labor'));
    expect(dict('defence')).toContain('Verteidigung');
    expect(dict('rise')).toContain('Anstieg');
    expect(dict('elections')).toContain('Wahl');
    expect(dict('studies').length).toBeGreaterThan(0);
  });
  it('lists parts of translations only when whole ones are few', () => {
    expect(best(dictByEnglish(d, englishQuery('make')!)).every((x) => x.exact)).toBe(true);
    expect(best(dictByEnglish(d, englishQuery('unemployment')!)).length).toBeGreaterThan(1);
  });
});

describe('words both languages have', () => {
  const german = (w: string) => germanFirst(d, w, dictByEnglish(d, englishQuery(w)!)[0].hit);
  it('are German when that is the usual reading, or a noun written like one', () => {
    for (const w of ['war', 'so', 'fast', 'minister', 'Police', 'Brief']) expect(german(w), w).toBe(true);
    for (const w of ['police', 'quick', 'office', 'butterfly', 'Butterfly', 'walk']) expect(german(w), w).toBe(false);
  });
  it('are all listed when the site has the German one', () => {
    const english = new Map<string, Set<string>>();
    for (const e of d.entries) {
      if (e.rank > 12000) continue;
      for (const t of e.senses.slice(0, 2).flatMap(translations)) if (/^[a-z]{2,}$/.test(t)) english.set(t, (english.get(t) ?? new Set()).add(e.lemma));
    }
    const found = new Set<string>();
    for (const { w } of entries()) {
      const t = w.text.toLowerCase();
      const others = [...(english.get(t) ?? [])].filter((l) => l.toLowerCase() !== t);
      const same = [w.en ?? '', ...(d.byLemma.get(w.text) ?? []).flatMap((e) => e.senses)].flatMap(translations).includes(t);
      if (others.length && !same) found.add(t);
    }
    found.delete('dick'); // nobody means the English one here
    expect([...found].sort()).toEqual([...LOOK_ALIKES].sort());
  });
});
