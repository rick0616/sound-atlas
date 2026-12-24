import { describe, expect, it } from 'vitest';
import { entries, families, find, findByMeaning, formIn, guess, label, memoPiece, partsLine, partsOf, readPartsLine } from './breakdown';
import { piecesOf } from './Breakdown';
import { FOCUS, FOCUS_THEMES } from './focus';
import { EXAMPLES } from './focus/examples';
import { PREFIXES, SUFFIXES } from './focus/pieces';
import { headword } from './lexicon';
import { expectUniqueIds, isCleanSentence } from './testKit';

const show = (split: string) => partsOf(split).map((p) => `${p.kind}:${p.text}`).join(' ');

describe('cutting a word into pieces', () => {
  it('tells prefixes, roots, suffixes and linking sounds apart', () => {
    expect(show('Un+ab+häng+ig+keit')).toBe('pre:un pre:ab root:häng suf:ig suf:keit');
    expect(show('Arbeit+s+los+ig+keit')).toBe('root:arbeit link:s suf:los suf:ig suf:keit');
    expect(show('Auf+ent+halt+s+er+laub+nis')).toBe('pre:auf pre:ent root:halt link:s pre:er root:laub suf:nis');
    expect(show('Arbeit+geb+er')).toBe('root:arbeit root:geb suf:er');
    expect(show('Vor+sitz+end+er')).toBe('pre:vor root:sitz suf:end suf:er');
    expect(show('er+reich+bar')).toBe('pre:er root:reich suf:bar');
    expect(show('Teil+zeit')).toBe('root:teil root:zeit');
    expect(show('Teil+nahme')).toBe('pre:teil root:nahme');
    expect(show('Haft+strafe')).toBe('root:haft root:strafe');
  });

  it('points a root back to the word it comes from', () => {
    expect(partsOf('Rück+zug')[1]).toMatchObject({ kind: 'root', base: 'ziehen' });
    expect(partsOf('Ver+lust')[1]).toMatchObject({ base: 'verlieren' });
  });

  it('every piece of every word has a meaning', () => {
    const missing = new Set<string>();
    for (const e of entries()) if (e.parts.length > 1) for (const p of e.parts) if (!p.gloss) missing.add(`${p.text} (${e.w.morph})`);
    expect([...missing]).toEqual([]);
  });

  it('every built word has a root', () => {
    expect(entries().filter((e) => !e.parts.some((p) => p.kind === 'root')).map((e) => e.w.morph)).toEqual([]);
  });

  it('affix spellings are listed once', () => {
    for (const list of [PREFIXES, SUFFIXES]) {
      const forms = list.flatMap((a) => a.forms);
      expect(new Set(forms).size).toBe(forms.length);
    }
  });
});

describe('finding a word', () => {
  const first = (q: string) => find(q)[0]?.w.text;
  it('by dictionary form, with or without article', () => {
    expect(first('Voraussetzung')).toBe('Voraussetzung');
    expect(first('die Voraussetzung')).toBe('Voraussetzung');
    expect(first('gewährleisten')).toBe('gewährleisten');
  });
  it('by the forms found in an article', () => {
    expect(first('Maßnahmen')).toBe('Maßnahme');
    expect(first('Abgeordneten')).toBe('Abgeordneter');
    expect(first('angekündigt')).toBe('ankündigen');
    expect(first('einzudämmen')).toBe('eindämmen');
    expect(first('mutmaßlichen')).toBe('mutmaßlich');
    expect(first('Verdächtigen') ?? '').not.toBe('');
    expect(first('Rücktritts')).toBe('Rücktritt');
    expect(first('Lieferanten')).toBe('Lieferant');
    expect(find('weist').map((e) => e.w.text)).toContain('zurückweisen');
  });
  it('keeps words with the same spelling apart', () => {
    expect(find('über|setzen').map((e) => e.w.morph)).toEqual(['über|setzen']);
    const both = find('übersetzen').map(label);
    expect(both).toContain('über|setzen');
    expect(both).toContain('über+setzen');
    expect(find('sich verlaufen')[0].w.refl).toBe(true);
  });
  it('labels lead back to their entry', () => {
    for (const e of entries()) expect(find(e.key)[0], e.key).toBe(e);
  });
  it('by Chinese meaning', () => {
    expect(findByMeaning('前提').map((e) => e.w.text)).toContain('Voraussetzung');
    expect(findByMeaning('措施')[0].w.text).toBe('Maßnahme');
    expect(findByMeaning('xyz')).toEqual([]);
  });
});

describe('families and guesses', () => {
  it('groups words by root, across vowel changes', () => {
    const e = find('Rücktritt')[0];
    const words = families(e.parts, e)[0].words.map((x) => x.w.text);
    expect(words).toContain('Beitritt');
    expect(words).toContain('betreten');
    expect(words).not.toContain('Rücktritt');
  });
  it('cuts unlisted compounds only when it knows every part', () => {
    expect(guess('Krankenversicherung')?.map((p) => p.text)).toEqual(['kranken', 'ver', 'sicher', 'ung']);
    expect(guess('Klimaschutzmaßnahme')?.map((p) => p.text).slice(-2)).toEqual(['maß', 'nahme']);
    expect(guess('Schmetterling')).toBeNull();
    expect(guess('plötzlich')).toBeNull();
  });
  it('writes a breakdown on one line', () => {
    expect(partsLine(partsOf('Rück+tritt'))).toBe('rück-（往回） ＋ tritt（treten 踏）');
  });
});

describe('news and work words', () => {
  it('themes are complete', () => {
    expectUniqueIds(FOCUS_THEMES, 'theme');
    for (const t of FOCUS_THEMES) expect(FOCUS.filter((f) => f.theme === t.id).length, t.id).toBeGreaterThanOrEqual(10);
  });
  it('no word appears twice', () => {
    const seen = new Set<string>();
    for (const { w } of FOCUS) {
      const k = `${headword(w)}|${w.morph}`;
      expect(seen.has(k), k).toBe(false);
      seen.add(k);
    }
  });
  it('has a clarity mark, a memory path and a clean example with a translation', () => {
    for (const f of FOCUS) {
      expect([0, 1, 2, 3], f.w.text).toContain(f.clarity);
      expect(f.hint.trim().length, f.w.text).toBeGreaterThan(3);
      expect(isCleanSentence(f.ex.de), `${f.w.text}: ${f.ex.de}`).toBe(true);
      expect(/[.!?]$/.test(f.ex.de), f.ex.de).toBe(true);
      expect(/[。！？]$/.test(f.ex.zh), f.ex.zh).toBe(true);
    }
  });
  it('the example uses the word', () => {
    const bad = FOCUS.filter((f) => {
      const tokens = f.ex.de.match(/[A-Za-zÄÖÜäöüß]+/g) ?? [];
      return !tokens.some((t) => find(t).some((e) => e.focus === f));
    });
    expect(bad.map((f) => `${f.w.text}: ${f.ex.de}`)).toEqual([]);
  });
});

describe('examples', () => {
  it('every word has one, with a translation, that uses it', () => {
    const bad = entries().flatMap((e) => {
      const { de = '', zh = '' } = e.ex ?? {};
      const ok = isCleanSentence(de) && /[.!?]$/.test(de) && /[。！？]$/.test(zh) && formIn(e, de);
      return ok ? [] : [`${e.key}: ${de} ${zh}`];
    });
    expect(bad).toEqual([]);
  });
  it('the ones written for the other lists belong to a word, and none is there twice', () => {
    const own = new Map(entries().map((e) => [e.key, e.ex]));
    expect([...EXAMPLES].filter(([key, ex]) => own.get(key) !== ex).map(([key]) => key)).toEqual([]);
    expect(new Set([...EXAMPLES.values()].map((x) => x.de)).size).toBe(EXAMPLES.size);
  });
});

describe('the piece a memo belongs to', () => {
  const ids = (split: string) => partsOf(split).flatMap((p) => memoPiece(p)?.id ?? []);
  it('is one for all spellings of a root, and none for a linking sound', () => {
    expect(ids('Vor+wurf')).toEqual(['de:pre:vor', 'de:root:werfen']);
    expect(ids('vor|werfen')).toEqual(['de:pre:vor', 'de:root:werfen']);
    expect(ids('Arbeit+s+los+ig+keit')).toEqual(['de:root:arbeit', 'de:suf:los', 'de:suf:ig', 'de:suf:heit']);
    // The dictionary calls it Stand, the site stehen.
    expect(memoPiece({ text: 'ständ', kind: 'root', gloss: '', base: 'Stand' })).toEqual({ id: 'de:root:stehen', piece: 'stehen' });
    expect(memoPiece({ text: 'haus', kind: 'root', gloss: '' })).toEqual({ id: 'de:root:haus', piece: 'haus' });
  });
  it('is shown as it stands in the word', () => {
    expect(partsOf('Un+ab+häng+ig+keit').map((p) => memoPiece(p)!.piece)).toEqual(['un-', 'ab-', 'hängen', '-ig', '-keit']);
  });
  it('is the same on a card, read back from its line', () => {
    for (const e of entries().filter((_, k) => k % 7 === 0 && _.parts.length > 1)) {
      const back = readPartsLine(partsLine(e.parts));
      expect(back?.flatMap((p) => memoPiece(p)?.id ?? []), e.w.text).toEqual(e.parts.flatMap((p) => memoPiece(p)?.id ?? []));
    }
  });
  it('comes with a card for its export', () => {
    expect(piecesOf({ etymology: 'zer-（弄碎） ＋ stör（stören 打擾） ＋ -ung（名詞）' }).map((p) => p.piece)).toEqual(['zer-', 'stören', '-ung']);
    expect(piecesOf({ etymology: '外來語' })).toEqual([]);
    expect(piecesOf({})).toEqual([]);
  });
});
