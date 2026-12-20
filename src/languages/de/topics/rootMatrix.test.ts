import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { WordPanelProvider } from '../../../components/WordPanel';
import Topics from '../../../pages/Topics';
import { german } from '../index';
import { isSeparable, verbParts, type DeWord } from '../lexicon';
import { prefixInfo } from '../prefixes';
import { expectUniqueIds, expectWord } from '../testKit';
import { COLUMNS, ROOT_ROWS } from './rootMatrix';
import RootMatrixTopic from './RootMatrixTopic';

const EXPECTED_ROOTS = [
  'steh', 'halt', 'fall', 'stell', 'leg', 'setz', 'zieh', 'nehm', 'geb', 'komm',
  'fahr', 'trag', 'sprech', 'schreib', 'such', 'lass', 'kenn', 'rat', 'richt', 'greif',
  'sorg', 'deck', 'schlag', 'brech', 'schließ', 'geh', 'seh', 'tret', 'bring', 'bind',
];

function findVerb(rootId: string, text: string, opts: { refl?: boolean; morph?: string } = {}): DeWord | undefined {
  const row = ROOT_ROWS.find((r) => r.id === rootId);
  return row?.verbs.find(
    (w) =>
      w.text === text &&
      (opts.refl === undefined || Boolean(w.refl) === opts.refl) &&
      (opts.morph === undefined || w.morph === opts.morph),
  );
}

describe('German root matrix topic data (AG-DE-2)', () => {
  it('contains exactly the 30 required roots with unique IDs and valid words', () => {
    expect(ROOT_ROWS).toHaveLength(30);
    expectUniqueIds(ROOT_ROWS, 'root row');
    expect(new Set(ROOT_ROWS.map((r) => r.id))).toEqual(new Set(EXPECTED_ROOTS));

    for (const row of ROOT_ROWS) {
      expectWord(row.verb, `root ${row.id} base`);
      for (const w of row.verbs) expectWord(w, `root ${row.id}`);
    }
  });

  it('keeps each row well formed, duplicate-free, and above minimum counts', () => {
    for (const row of ROOT_ROWS) {
      expect(row.verb.pos, `${row.id} base pos`).toBe('V');
      expect(row.verb.root, `${row.id} base root`).toBe(row.id);
      expect(verbParts(row.verb.morph).prefixes, `${row.id} base should have no prefix`).toEqual([]);

      const seen = new Set<string>();
      let insepCount = 0;
      let sepCount = 0;

      for (const w of row.verbs) {
        expect(w.pos, `${row.id}:${w.text} pos`).toBe('V');
        expect(w.root, `${row.id}:${w.text} root`).toBe(row.id);
        const parts = verbParts(w.morph);
        expect(parts.prefixes.length, `${row.id}:${w.text} prefix count`).toBeGreaterThanOrEqual(1);
        expect(parts.base, `${row.id}:${w.text} base verb`).toBe(row.verb.text);

        const key = `${w.morph}:${Boolean(w.refl)}`;
        expect(seen.has(key), `duplicate in ${row.id}: ${key}`).toBe(false);
        seen.add(key);

        if (isSeparable(w)) sepCount += 1;
        else insepCount += 1;
      }

      expect(row.verbs.length, `${row.id} total verbs`).toBeGreaterThanOrEqual(6);
      expect(insepCount, `${row.id} inseparable verbs`).toBeGreaterThanOrEqual(3);
      expect(sepCount, `${row.id} separable verbs`).toBeGreaterThanOrEqual(2);
    }
  });

  it('orders COLUMNS as insep → both → sep and covers every prefix used', () => {
    expect(new Set(COLUMNS).size).toBe(COLUMNS.length);

    const rank = { insep: 0, both: 1, sep: 2 } as const;
    let maxRank = -1;
    for (const p of COLUMNS) {
      const info = prefixInfo(p);
      expect(info, `column ${p} must exist in prefixes.ts`).toBeDefined();
      const r = rank[info!.kind];
      expect(r, `column ${p} (${info!.kind}) out of order`).toBeGreaterThanOrEqual(maxRank);
      maxRank = r;
    }

    const colSet = new Set(COLUMNS);
    const leadingUsed = new Set<string>();
    for (const row of ROOT_ROWS) {
      for (const w of row.verbs) {
        const prefixes = verbParts(w.morph).prefixes;
        leadingUsed.add(prefixes[0].text);
        for (const p of prefixes) {
          expect(colSet.has(p.text), `prefix "${p.text}" in ${w.morph} missing from COLUMNS`).toBe(true);
        }
      }
    }

    for (const p of COLUMNS) {
      expect(leadingUsed.has(p), `column "${p}" is never used as a leading prefix`).toBe(true);
    }
  });

  it('includes every required verb from the AG-DE-2 specification with accurate morph/refl/aux', () => {
    for (const text of ['verstehen', 'bestehen', 'entstehen', 'gestehen', 'aufstehen', 'widerstehen']) {
      expect(findVerb('steh', text), `steh: ${text}`).toBeDefined();
    }

    for (const text of ['behalten', 'erhalten', 'enthalten']) {
      expect(findVerb('halt', text), `halt: ${text}`).toBeDefined();
    }
    expect(findVerb('halt', 'verhalten', { refl: true }), 'halt: sich verhalten').toBeDefined();
    expect(findVerb('halt', 'unterhalten', { morph: 'unter+halten' }), 'halt: unter+halten').toBeDefined();

    for (const text of ['besorgen', 'versorgen', 'entsorgen']) {
      expect(findVerb('sorg', text), `sorg: ${text}`).toBeDefined();
    }

    for (const text of ['erziehen', 'beziehen', 'entziehen', 'anziehen']) {
      expect(findVerb('zieh', text), `zieh: ${text}`).toBeDefined();
    }
    const umziehen = findVerb('zieh', 'umziehen', { morph: 'um|ziehen', refl: false });
    expect(umziehen, 'zieh: um|ziehen (搬家)').toBeDefined();
    expect(umziehen?.aux).toBe('sein');

    expect(findVerb('nehm', 'unternehmen', { morph: 'unter+nehmen' }), 'nehm: unter+nehmen').toBeDefined();
    expect(findVerb('nehm', 'übernehmen', { morph: 'über+nehmen' }), 'nehm: über+nehmen').toBeDefined();
    for (const text of ['annehmen', 'teilnehmen', 'wahrnehmen']) {
      expect(findVerb('nehm', text), `nehm: ${text}`).toBeDefined();
    }

    const bekommen = findVerb('komm', 'bekommen');
    expect(bekommen, 'komm: bekommen').toBeDefined();
    expect(bekommen?.aux).not.toBe('sein');
    expect(bekommen?.aux).toBe('haben');
    for (const text of ['entkommen', 'ankommen', 'umkommen']) {
      expect(findVerb('komm', text)?.aux, `komm: ${text} aux`).toBe('sein');
    }

    expect(findVerb('fahr', 'erfahren')?.aux, 'fahr: erfahren aux').toBe('haben');
    expect(findVerb('fahr', 'verfahren', { refl: true })?.aux, 'fahr: sich verfahren aux').toBe('haben');
    expect(findVerb('fahr', 'abfahren')?.aux, 'fahr: abfahren aux').toBe('sein');

    expect(findVerb('such', 'besuchen'), 'such: besuchen').toBeDefined();
    expect(findVerb('such', 'versuchen'), 'such: versuchen').toBeDefined();
    expect(findVerb('such', 'untersuchen', { morph: 'unter+suchen' }), 'such: unter+suchen').toBeDefined();

    expect(findVerb('kenn', 'erkennen'), 'kenn: erkennen').toBeDefined();
    expect(findVerb('kenn', 'bekennen'), 'kenn: bekennen').toBeDefined();
    expect(findVerb('kenn', 'anerkennen', { morph: 'an|er+kennen' }), 'kenn: an|er+kennen').toBeDefined();
  });

  it('registers root-matrix in german module and renders /de/topics/root-matrix cleanly', () => {
    const article = german.articles.find((a) => a.id === 'root-matrix');
    expect(article).toBeDefined();
    expect(article?.title).toBe('詞根矩陣：一個詞根，一整排前綴動詞');
    expect(article?.native).toBe('Wortfamilien');

    const html = renderToString(
      h(
        MemoryRouter,
        { initialEntries: ['/de/topics/root-matrix'] },
        h(
          WordPanelProvider,
          null,
          h(Routes, null, h(Route, { path: ':lang/topics/:id', element: h(Topics) })),
        ),
      ),
    );

    for (const token of [
      '詞根矩陣：一個詞根，一整排前綴動詞',
      'Wortfamilien',
      '依詞根（30）',
      '依前綴',
      'ver·stehen',
      'unter·halten',
      'um|ziehen',
      'an|er·kennen',
      'entsorgen',
    ]) {
      expect(html).toContain(token);
    }
    // The link appears only once the inseparable vocab section (AG-DE-1) is registered; see the next test.
    if (!german.vocab.some((s) => s.id === 'inseparable')) expect(html).not.toContain('/de/vocab/inseparable');
  });

  it('links to /de/vocab/inseparable only when the inseparable vocab section exists', () => {
    const mockLang = {
      ...german,
      vocab: [{ id: 'inseparable', title: '不可分前綴', summary: 'test' }],
    };
    const html = renderToString(
      h(
        MemoryRouter,
        null,
        h(WordPanelProvider, null, h(RootMatrixTopic, { lang: mockLang })),
      ),
    );
    expect(html).toContain('/de/vocab/inseparable');
  });
});
