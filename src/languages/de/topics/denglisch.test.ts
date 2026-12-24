import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { entriesOf, parseDeDict } from '../dict';
import { nounGenders } from '../gender';
import { isCleanSentence } from '../testKit';
import { stammformen } from '../verbs';
import { CALQUES, DENG_NOUNS, DENG_VERBS, NOUN_GROUPS, OFFICE, PSEUDO, VERB_RULES } from './denglisch';

const read = (f: string) => readFileSync(`public/data/${f}`, 'utf8');
const d = parseDeDict(read('de-dict.tsv'), read('de-forms.tsv'));

describe('Denglisch verbs', () => {
  it('have the forms the dictionary gives', () => {
    const bad: string[] = [];
    let seen = 0;
    for (const v of DENG_VERBS) {
      const e = entriesOf(d, v.inf).find((x) => x.verb);
      if (!e?.verb) continue;
      seen++;
      const p2 = e.verb.participle;
      if (e.verb.present !== v.pres3) bad.push(`${v.inf}: er ${v.pres3} (Wiktionary: ${e.verb.present})`);
      for (const p of [v.p2, v.p2b]) if (p && !p2.includes(p)) bad.push(`${v.inf}: ${p} (Wiktionary: ${p2.join('/')})`);
      for (const w of v.wrong) if (p2.includes(w)) bad.push(`${v.inf}: ${w} is right too`);
    }
    expect(bad).toEqual([]);
    expect(seen).toBeGreaterThan(15);
  });
  it('follow the rule they are listed under', () => {
    for (const v of DENG_VERBS) {
      expect(VERB_RULES[v.rule], v.inf).toBeDefined();
      expect(v.p2.startsWith('ge'), v.inf).toBe(v.rule !== 'noge');
      if (v.rule !== 'noge') expect(stammformen(v.inf).p2, v.inf).toBe(v.p2);
      expect(new Set([v.p2, v.p2b, ...v.wrong]).size, v.inf).toBe(4);
      expect(isCleanSentence(v.ex.de) && /[.!?]$/.test(v.ex.de), v.ex.de).toBe(true);
      const forms = [v.inf, v.pres3, v.p2];
      expect(forms.some((f) => new RegExp(`\\b${f}\\b`).test(v.ex.de)), v.ex.de).toBe(true);
    }
  });
});

describe('Denglisch nouns', () => {
  it('agree with the dictionary on gender and plural', () => {
    const bad: string[] = [];
    let seen = 0;
    for (const n of DENG_NOUNS) {
      expect(NOUN_GROUPS.some((g) => g.id === n.group), n.text).toBe(true);
      const g = nounGenders(d, n.text);
      if (!g.length) continue;
      seen++;
      for (const x of n.genders) if (!g.includes(x)) bad.push(`${n.text} ${x} (Wiktionary: ${g.join('/')})`);
      const pl = entriesOf(d, n.text).filter((e) => e.genders.some((x) => n.genders.includes(x as never))).flatMap((e) => e.plural);
      if (n.plural && pl.length && !pl.includes(n.plural)) bad.push(`${n.text}: ${n.plural} (Wiktionary: ${pl.join('/')})`);
    }
    expect(bad).toEqual([]);
    expect(seen).toBeGreaterThan(25);
  });
  it('that only look English have the gender the dictionary gives', () => {
    const bad = PSEUDO.filter((p) => {
      const [art, ...word] = p.de.split(' ');
      const g = nounGenders(d, word.join(' '));
      return g.length && !g.includes(({ der: 'm', die: 'f', das: 'n' } as const)[art as 'der']);
    });
    expect(bad.map((p) => p.de)).toEqual([]);
  });
});

it('phrases and office lines are clean and explained', () => {
  for (const c of CALQUES) for (const s of [c.zh, c.better, c.from, c.note]) expect(s.trim(), c.text).not.toBe('');
  for (const o of OFFICE) for (const s of [o.deng, o.de]) expect(isCleanSentence(s) && /[.!?]$/.test(s), s).toBe(true);
});
