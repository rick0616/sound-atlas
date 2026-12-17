import { readFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { WordPanelProvider } from '../../components/WordPanel';
import { languages } from '../../core/registry';
import { japanese } from '../ja';
import { onIssue } from '../ja/kana';
import { analyzeJapanese } from '../ja/pronounce';
import { RULES_JA } from '../ja/rules';
import { expectHeadword, expectUniqueIds, isKana } from '../ja/testKit';
import { korean } from '../ko';
import { decompose, isSyllable } from '../ko/hangul';
import { analyzeKorean } from '../ko/pronounce';
import { RULES } from '../ko/rules';
import { sinoIssue } from '../ko/sino';
import { expectHeadword as expectKoHeadword, isCleanKorean } from '../ko/topics/testKit';
import SoundCompareTopic from './SoundCompareTopic';
import {
  buildQuizQuestion,
  CONTRASTS,
  FINALS,
  getFinalMapping,
  GO_KAN_DUALS,
  INITIAL_HINTS,
  jaOnEnding,
  KIND_LABEL,
  matchesFinalRule,
  PAIRS,
  SOKUON_COMPOUNDS,
  type ContrastKind,
  type KoFinal,
} from './soundCompare';

const HANJA_CHAR = /^\p{Script=Han}$/u;

function loadHanjaChars(): Map<string, Set<string>> {
  const raw = readFileSync(new URL('../../../public/data/ko-hanja-chars.txt', import.meta.url), 'utf8');
  const map = new Map<string, Set<string>>();
  for (const line of raw.split('\n')) {
    const [ch, reading] = line.split('\t');
    if (!ch || !reading) continue;
    const set = map.get(ch) ?? new Set<string>();
    set.add(reading);
    map.set(ch, set);
  }
  return map;
}

describe('Japanese–Korean sound comparison topic (AG-12)', () => {
  it('has 20 to 30 contrasts with unique ids, valid kinds, sufficient counts, and valid rule refs', () => {
    expect(CONTRASTS.length).toBeGreaterThanOrEqual(20);
    expect(CONTRASTS.length).toBeLessThanOrEqual(30);

    expectUniqueIds(CONTRASTS, 'sound-compare');

    const jaRuleIds = new Set(RULES_JA.map((r) => r.id));
    const koRuleIds = new Set(RULES.map((r) => r.id));

    for (const item of CONTRASTS) {
      expect(item.kind in KIND_LABEL, `invalid kind: ${item.kind}`).toBe(true);
      expect(item.title.trim().length, `${item.id} empty title`).toBeGreaterThan(0);
      expect(item.body.trim().length, `${item.id} empty body`).toBeGreaterThan(0);
      expect(item.ja?.length ?? 0, `${item.id} needs ja examples`).toBeGreaterThan(0);
      expect(item.ko?.length ?? 0, `${item.id} needs ko examples`).toBeGreaterThan(0);

      if (item.jaRule) {
        expect(jaRuleIds.has(item.jaRule), `${item.id} unknown jaRule ${item.jaRule}`).toBe(true);
      }
      if (item.koRule) {
        expect(koRuleIds.has(item.koRule), `${item.id} unknown koRule ${item.koRule}`).toBe(true);
      }
    }

    for (const kind of Object.keys(KIND_LABEL) as ContrastKind[]) {
      const count = CONTRASTS.filter((c) => c.kind === kind).length;
      if (kind === 'dialect') {
        expect(count, 'dialect count').toBeGreaterThanOrEqual(1);
      } else {
        expect(count, `kind ${kind} count`).toBeGreaterThanOrEqual(4);
      }
    }
  });

  it('keeps all contrast examples clean and readable by ja and ko pronunciation engines', () => {
    for (const item of CONTRASTS) {
      for (const ex of item.ja ?? []) {
        expectHeadword(ex.text, ex.kana, `${item.id} ja`);
        expect(ex.gloss.trim().length, `${item.id} empty ja gloss`).toBeGreaterThan(0);
        const analyzed = analyzeJapanese(ex.kana);
        expect(analyzed.unread, `${item.id} ${ex.kana} has unread chars`).toBeFalsy();
        expect(analyzed.output.length, `${item.id} ${ex.kana} empty output`).toBeGreaterThan(0);
        expect(analyzed.phonetic?.length ?? 0, `${item.id} ${ex.kana} empty IPA`).toBeGreaterThan(0);
      }

      for (const ex of item.ko ?? []) {
        expect(isCleanKorean(ex.text), `${item.id} non-clean ko: ${ex.text}`).toBe(true);
        expectKoHeadword(ex.text, `${item.id} ko`);
        expect(ex.gloss.trim().length, `${item.id} empty ko gloss`).toBeGreaterThan(0);
        expect(analyzeKorean(ex.text).output.length, `${item.id} ${ex.text} empty ko output`).toBeGreaterThan(0);
      }
    }
  });

  it('defines FINALS covering all six Sino-Korean codas plus open syllables', () => {
    const expectedFinals: KoFinal[] = ['ㄱ', 'ㄹ', 'ㅂ', 'ㅇ', 'ㄴ', 'ㅁ', ''];
    const actualFinals = FINALS.map((f) => f.koFinal);
    expect(new Set(actualFinals).size).toBe(expectedFinals.length);
    for (const f of expectedFinals) {
      expect(actualFinals, `missing koFinal ${f || 'empty'}`).toContain(f);
    }

    for (const row of FINALS) {
      expect(row.jaEndings.length, `${row.label} empty jaEndings`).toBeGreaterThan(0);
      expect(row.jaLabel.trim().length, `${row.label} empty jaLabel`).toBeGreaterThan(0);
      expect(row.mcCoda.trim().length, `${row.label} empty mcCoda`).toBeGreaterThan(0);
      expect(row.note.trim().length, `${row.label} empty note`).toBeGreaterThan(0);
    }
  });

  it('validates 40 to 60 PAIRS against ko-hanja-chars.txt, sinoIssue, onIssue, and FINALS rules', () => {
    expect(PAIRS.length).toBeGreaterThanOrEqual(40);
    expect(PAIRS.length).toBeLessThanOrEqual(60);

    const hanjaMap = loadHanjaChars();
    const seenHanja = new Set<string>();

    for (const pair of PAIRS) {
      expect(seenHanja.has(pair.hanja), `duplicate hanja: ${pair.hanja}`).toBe(false);
      seenHanja.add(pair.hanja);

      expect(HANJA_CHAR.test(pair.hanja), `invalid hanja: ${pair.hanja}`).toBe(true);
      if (pair.jaKanji !== undefined) {
        expect(HANJA_CHAR.test(pair.jaKanji), `invalid jaKanji: ${pair.jaKanji}`).toBe(true);
        expect(pair.jaKanji, `${pair.hanja} redundant jaKanji`).not.toBe(pair.hanja);
      }

      expect([...pair.ko].length, `${pair.hanja} ko must be 1 syllable`).toBe(1);
      expect(isSyllable(pair.ko), `${pair.hanja} ko not Hangul syllable: ${pair.ko}`).toBe(true);
      expect(sinoIssue(pair.ko), `${pair.hanja} (${pair.ko}) sinoIssue`).toBeNull();

      const validReadings = hanjaMap.get(pair.hanja);
      expect(validReadings, `${pair.hanja} missing from ko-hanja-chars.txt`).toBeDefined();
      expect(
        validReadings?.has(pair.ko),
        `${pair.hanja}: ${pair.ko} not in ko-hanja-chars.txt (${[...(validReadings ?? [])].join(', ')})`,
      ).toBe(true);

      expect(isKana(pair.ja), `${pair.hanja} ja must be hiragana: ${pair.ja}`).toBe(true);
      expect(onIssue(pair.ja), `${pair.hanja} (${pair.ja}) onIssue`).toBeNull();
      expect(analyzeJapanese(pair.ja).unread, `${pair.hanja} (${pair.ja}) unread`).toBeFalsy();

      if (pair.jaAlt !== undefined) {
        expect(isKana(pair.jaAlt), `${pair.hanja} jaAlt must be hiragana: ${pair.jaAlt}`).toBe(true);
        expect(onIssue(pair.jaAlt), `${pair.hanja} (${pair.jaAlt}) jaAlt onIssue`).toBeNull();
        expect(analyzeJapanese(pair.jaAlt).unread, `${pair.hanja} (${pair.jaAlt}) jaAlt unread`).toBeFalsy();
      }

      expect(pair.gloss.trim().length, `${pair.hanja} empty gloss`).toBeGreaterThan(0);

      if (pair.exception === undefined) {
        expect(
          matchesFinalRule(pair),
          `regular pair ${pair.hanja} (${pair.ko} -> ${pair.ja}, ending="${jaOnEnding(pair.ja)}") failed FINALS rule`,
        ).toBe(true);
      } else {
        expect(pair.exception.trim().length, `${pair.hanja} empty exception`).toBeGreaterThan(0);
        expect(
          matchesFinalRule(pair),
          `exception pair ${pair.hanja} (${pair.ko} -> ${pair.ja}) unexpectedly matched FINALS rule`,
        ).toBe(false);
      }
    }

    for (const row of FINALS) {
      const regularMatches = PAIRS.filter(
        (p) => !p.exception && decompose(p.ko)?.f === row.koFinal,
      );
      expect(
        regularMatches.length,
        `FINALS row ${row.label} regular examples count`,
      ).toBeGreaterThanOrEqual(5);
    }
  });

  it('validates INITIAL_HINTS, compounds, dual readings, and 4-choice quiz builder', () => {
    const hanjaMap = loadHanjaChars();

    for (const hint of INITIAL_HINTS) {
      expect(hint.note.trim().length, `${hint.id} empty note`).toBeGreaterThan(0);
      expect(hint.examples.length, `${hint.id} needs examples`).toBeGreaterThan(0);
      for (const ex of hint.examples) {
        expect(HANJA_CHAR.test(ex.hanja), `${hint.id} invalid hanja ${ex.hanja}`).toBe(true);
        expect(hanjaMap.get(ex.hanja)?.has(ex.ko), `${hint.id} ${ex.hanja} ${ex.ko} mismatch`).toBe(true);
        expect(sinoIssue(ex.ko), `${hint.id} ${ex.ko} sinoIssue`).toBeNull();
        expect(isKana(ex.ja), `${hint.id} ${ex.ja} not hiragana`).toBe(true);
        expect(onIssue(ex.ja), `${hint.id} ${ex.ja} onIssue`).toBeNull();
      }
    }

    for (const c of SOKUON_COMPOUNDS) {
      expectKoHeadword(c.ko, `sokuon ${c.hanja}`, false);
      expectHeadword(c.jaText, c.jaKana, `sokuon ${c.hanja}`);
      expect(analyzeJapanese(c.jaKana).unread).toBeFalsy();
    }

    for (const d of GO_KAN_DUALS) {
      expectKoHeadword(d.ko, `dual ${d.hanja}`, false);
      expectHeadword(d.kan.word, d.kan.kana, `dual kan ${d.hanja}`);
      expectHeadword(d.go.word, d.go.kana, `dual go ${d.hanja}`);
      expect(analyzeJapanese(d.kan.kana).unread).toBeFalsy();
      expect(analyzeJapanese(d.go.kana).unread).toBeFalsy();
    }

    for (const pair of PAIRS) {
      const q = buildQuizQuestion(pair, PAIRS);
      expect(q.options.length, `${pair.hanja} quiz option count`).toBe(4);
      expect(new Set(q.options).size, `${pair.hanja} duplicate quiz options`).toBe(4);
      expect(q.options, `${pair.hanja} quiz missing answer`).toContain(pair.ja);
      for (const opt of q.options) {
        expect(isKana(opt), `${pair.hanja} non-kana quiz option ${opt}`).toBe(true);
      }
      expect(q.rule).toEqual(getFinalMapping(pair.ko));
    }
  });

  it('registers sound-compare in both japanese and korean modules and renders cleanly', () => {
    for (const mod of [japanese, korean]) {
      expect(languages).toContain(mod);
      const article = mod.articles.find((a) => a.id === 'sound-compare');
      expect(article, `${mod.code} missing sound-compare article`).toBeDefined();
      expect(article?.title).toBe('日韓發音比較');
      expect(article?.native).toBe('발음 비교 · 発音比較');
      expect(article?.summary).toContain(`${CONTRASTS.length} 個`);
      expect(article?.summary).toContain(`${PAIRS.length} 個`);

      const html = renderToString(
        h(
          MemoryRouter,
          null,
          h(WordPanelProvider, null, h(SoundCompareTopic, { lang: mod })),
        ),
      );

      for (const token of [
        '發音系統比較',
        '漢字音對應：從韓文收音猜日文音讀',
        '可以通用',
        '只有日文要注意',
        '只有韓文要注意',
        '方言的例外',
        'おばあさん',
        'がっこう',
        '학교',
        'く／き',
        'つ／ち',
        'う（舊假名 ふ，常合成長音）',
        'う／い（長音）',
        '小練習：看韓文漢字音猜日文音讀',
        '學',
      ]) {
        expect(html).toContain(token);
      }
    }
  });
});
