import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { WordPanelProvider } from '../../components/WordPanel';
import Tools from '../../pages/Tools';
import { allWords } from './allWords';
import { german } from './index';
import { VERB_PREFIXES } from './prefixes';
import PrefixTool from './tools/PrefixTool';
import { TWO_WAY } from './topics/twoWay';
import { STRONG_VERBS, WEAK_VERBS, splitVerb, stammformen } from './verbs';

const CJK = /[\u3400-\u9fff]/;
const INSEP_PREFIXES = VERB_PREFIXES.filter((p) => p.kind === 'insep').map((p) => p.prefix);

describe('German verb engine (AG-DE-10)', () => {
  it('computes Stammformen and zu-Infinitiv for the spec table', () => {
    const cases: [string, string, string, string, string][] = [
      ['kommen', 'kommt', 'kam', 'gekommen', 'zu kommen'],
      ['an|kommen', 'kommt an', 'kam an', 'angekommen', 'anzukommen'],
      ['be+kommen', 'bekommt', 'bekam', 'bekommen', 'zu bekommen'],
      ['ver+stehen', 'versteht', 'verstand', 'verstanden', 'zu verstehen'],
      ['auf|stehen', 'steht auf', 'stand auf', 'aufgestanden', 'aufzustehen'],
      ['über|setzen', 'setzt über', 'setzte über', 'übergesetzt', 'überzusetzen'],
      ['über+setzen', 'übersetzt', 'übersetzte', 'übersetzt', 'zu übersetzen'],
      ['an|er+kennen', 'erkennt an', 'erkannte an', 'anerkannt', 'anzuerkennen'],
      ['ein|laden', 'lädt ein', 'lud ein', 'eingeladen', 'einzuladen'],
      ['studieren', 'studiert', 'studierte', 'studiert', 'zu studieren'],
      ['aus|probieren', 'probiert aus', 'probierte aus', 'ausprobiert', 'auszuprobieren'],
      ['arbeiten', 'arbeitet', 'arbeitete', 'gearbeitet', 'zu arbeiten'],
      ['lächeln', 'lächelt', 'lächelte', 'gelächelt', 'zu lächeln'],
      ['ver+gessen', 'vergisst', 'vergaß', 'vergessen', 'zu vergessen'],
      ['mit|bringen', 'bringt mit', 'brachte mit', 'mitgebracht', 'mitzubringen'],
    ];

    for (const [morph, pres3, praet, p2, zuInf] of cases) {
      const sf = stammformen(morph);
      expect(sf.inf, morph).toBe(morph.replace(/[+|]/g, ''));
      expect(sf.pres3, `${morph} pres3`).toBe(pres3);
      expect(sf.praet, `${morph} praet`).toBe(praet);
      expect(sf.p2, `${morph} p2`).toBe(p2);
      expect(sf.zuInf, `${morph} zuInf`).toBe(zuInf);
    }
  });

  it('handles weak -e- insertion, -ern, -ieren, essen, 2-layer prefixes, and weak compounds', () => {
    // -e- insertion for t/d or consonant + m/n
    for (const [morph, pres3, praet, p2] of [
      ['atmen', 'atmet', 'atmete', 'geatmet'],
      ['öffnen', 'öffnet', 'öffnete', 'geöffnet'],
      ['rechnen', 'rechnet', 'rechnete', 'gerechnet'],
      ['zeichnen', 'zeichnet', 'zeichnete', 'gezeichnet'],
      ['be+gegnen', 'begegnet', 'begegnete', 'begegnet'],
      ['be+waffnen', 'bewaffnet', 'bewaffnete', 'bewaffnet'],
      // No -e- after vowel/h/l/r/m/n + m/n
      ['wohnen', 'wohnt', 'wohnte', 'gewohnt'],
      ['lernen', 'lernt', 'lernte', 'gelernt'],
      ['filmen', 'filmt', 'filmte', 'gefilmt'],
      ['stimmen', 'stimmt', 'stimmte', 'gestimmt'],
      ['trennen', 'trennt', 'trennte', 'getrennt'],
      ['um+armen', 'umarmt', 'umarmte', 'umarmt'],
      // -ern
      ['ändern', 'ändert', 'änderte', 'geändert'],
      ['er+innern', 'erinnert', 'erinnerte', 'erinnert'],
      // Native vs foreign -ieren
      ['schmieren', 'schmiert', 'schmierte', 'geschmiert'],
      ['reparieren', 'repariert', 'reparierte', 'repariert'],
      // essen / gegessen edge case
      ['essen', 'isst', 'aß', 'gegessen'],
      ['auf|essen', 'isst auf', 'aß auf', 'aufgegessen'],
      ['über+essen', 'überisst', 'überaß', 'überessen'],
      // 2-layer bound-stem and double inseparable
      ['weiter|emp+fehlen', 'empfiehlt weiter', 'empfahl weiter', 'weiterempfohlen'],
      ['miss+ver+stehen', 'missversteht', 'missverstand', 'missverstanden'],
      // Weak compound on strong root
      ['vor|be+reiten', 'bereitet vor', 'bereitete vor', 'vorbereitet'],
    ]) {
      const sf = stammformen(morph);
      expect(sf.pres3, `${morph} pres3`).toBe(pres3);
      expect(sf.praet, `${morph} praet`).toBe(praet);
      expect(sf.p2, `${morph} p2`).toBe(p2);
    }

    // Cross-check all two-way pairs' Partizip II forms
    for (const pair of TWO_WAY) {
      expect(stammformen(pair.sep.morph).p2, `${pair.id} sep p2`).toBe(pair.p2Sep);
      expect(stammformen(pair.insep.morph).p2, `${pair.id} insep p2`).toBe(pair.p2Insep);
    }
  });

  it('sets aux only for unprefixed strong verbs', () => {
    expect(stammformen('kommen').aux).toBe('sein');
    expect(stammformen('stehen').aux).toBe('haben');
    expect(stammformen('fahren').aux).toBe('haben/sein');
    expect(stammformen('an|kommen').aux).toBeUndefined();
    expect(stammformen('be+kommen').aux).toBeUndefined();
    expect(stammformen('arbeiten').aux).toBeUndefined();
    expect(stammformen('ver+gessen').aux).toBeUndefined();
  });

  it('validates STRONG_VERBS and WEAK_VERBS integrity', () => {
    expect(STRONG_VERBS.length).toBeGreaterThanOrEqual(150);
    const strongSeen = new Set<string>();
    for (const v of STRONG_VERBS) {
      expect(strongSeen.has(v.inf), `duplicate strong verb: ${v.inf}`).toBe(false);
      strongSeen.add(v.inf);
      expect(/^[a-zäöüß]+$/.test(v.inf), `invalid inf: ${v.inf}`).toBe(true);
      expect(/^[a-zäöüß]+$/.test(v.pres3), `invalid pres3: ${v.inf} -> ${v.pres3}`).toBe(true);
      expect(/^[a-zäöüß]+$/.test(v.praet), `invalid praet: ${v.inf} -> ${v.praet}`).toBe(true);
      expect(/^[a-zäöüß]+$/.test(v.p2), `invalid p2: ${v.inf} -> ${v.p2}`).toBe(true);
      expect(['haben', 'sein', 'haben/sein']).toContain(v.aux);
      expect(v.gloss.trim().length > 0 && CJK.test(v.gloss), `gloss for ${v.inf}`).toBe(true);
      const startsWithInsep = INSEP_PREFIXES.some((p) => v.inf.startsWith(p));
      if (!startsWithInsep) {
        expect(v.p2.startsWith('ge'), `${v.inf} p2 should start with ge: ${v.p2}`).toBe(true);
      }
    }

    expect(WEAK_VERBS.length).toBeGreaterThanOrEqual(300);
    const weakSeen = new Set<string>();
    for (const w of WEAK_VERBS) {
      expect(weakSeen.has(w), `duplicate weak verb: ${w}`).toBe(false);
      weakSeen.add(w);
      expect(/^[a-zäöüß]+n$/.test(w), `invalid weak verb: ${w}`).toBe(true);
      expect(strongSeen.has(w), `overlap between STRONG_VERBS and WEAK_VERBS: ${w}`).toBe(false);
    }
  });

  it('splits verbs into known and fallback prefix analyses', () => {
    expect(splitVerb('verstehen')[0]).toEqual({ morph: 'ver+stehen', known: true });

    const uebersetzen = splitVerb('übersetzen');
    expect(uebersetzen).toContainEqual({ morph: 'über|setzen', known: true });
    expect(uebersetzen).toContainEqual({ morph: 'über+setzen', known: true });

    expect(splitVerb('anerkennen')).toContainEqual({ morph: 'an|er+kennen', known: true });
    expect(splitVerb('studieren')).toEqual([{ morph: 'studieren', known: true }]);
    expect(splitVerb('beantworten')).toContainEqual({ morph: 'be+antworten', known: true });
    expect(splitVerb('sich verfahren')).toContainEqual({ morph: 'ver+fahren', known: true });

    const herausfinden = splitVerb('herausfinden');
    expect(herausfinden).toContainEqual({ morph: 'heraus|finden', known: true });
    expect(herausfinden.some((r) => r.morph === 'her|aus|finden')).toBe(false);

    expect(splitVerb('verblubbern')).toEqual([{ morph: 'ver+blubbern', known: false }]);
    expect(splitVerb('googeln')).toEqual([{ morph: 'googeln', known: false }]);
    expect(splitVerb('')).toEqual([]);
    expect(splitVerb('123')).toEqual([]);
  });

  it('is consistent with every verb in allWords()', () => {
    const verbs = allWords().filter((w) => w.pos === 'V');
    expect(verbs.length).toBeGreaterThan(0);

    for (const w of verbs) {
      const sf = stammformen(w.morph);
      expect(sf.inf, w.morph).toBe(w.text);
      if (sf.aux) {
        const wAux = w.aux ?? 'haben';
        const agree = sf.aux === wAux || sf.aux === 'haben/sein' || wAux === 'haben/sein';
        expect(agree, `${w.morph}: verbs.ts aux=${sf.aux}, allWords aux=${wAux}`).toBe(true);
      }
    }
  });

  it('registers prefix-split in german module and renders /de/tools cleanly', () => {
    const tool = german.tools.find((t) => t.id === 'prefix-split');
    expect(tool).toBeDefined();
    expect(tool?.title).toBe('前綴拆解器');

    const html = renderToString(
      h(
        MemoryRouter,
        { initialEntries: ['/de/tools'] },
        h(
          WordPanelProvider,
          null,
          h(Routes, null, h(Route, { path: ':lang/tools', element: h(Tools) })),
        ),
      ),
    );

    for (const token of [
      '前綴拆解器',
      'anerkennen',
      'erkennt an',
      'erkannte an',
      'anerkannt',
      'anzuerkennen',
      '/de/vocab/separable',
      '/de/vocab/inseparable',
    ]) {
      expect(html, `missing token: ${token}`).toContain(token);
    }
  });

  it('renders PrefixTool standalone without vocab links when useLang() is undefined', () => {
    const html = renderToString(
      h(MemoryRouter, null, h(WordPanelProvider, null, h(PrefixTool))),
    );
    expect(html).toContain('anerkennen');
    expect(html).toContain('anzuerkennen');
    expect(html).not.toContain('/de/vocab/inseparable');
    expect(html).not.toContain('/de/vocab/separable');
  });
});
