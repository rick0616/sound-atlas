import { createElement as h } from 'react';
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { WordPanelProvider } from '../../components/WordPanel';
import { languages } from '../../core/registry';
import { japanese } from '../ja';
import { analyzeJapanese } from '../ja/pronounce';
import { expectHeadword, expectUniqueIds, isCleanSentence, isKana } from '../ja/testKit';
import { korean } from '../ko';
import { sinoIssue } from '../ko/sino';
import { expectHeadword as expectKoHeadword, isCleanKorean } from '../ko/topics/testKit';
import FalseFriendsTopic from './FalseFriendsTopic';
import { FALSE_FRIENDS, KIND_LABEL, type FalseFriendKind } from './falseFriends';

const HANJA_CHAR = /^\p{Script=Han}$/u;

describe('Japanese–Korean false friends topic data', () => {
  it('has 40 to 60 entries with unique ids, valid kinds, and at least 5 per kind', () => {
    expect(FALSE_FRIENDS.length).toBeGreaterThanOrEqual(40);
    expect(FALSE_FRIENDS.length).toBeLessThanOrEqual(60);

    expectUniqueIds(FALSE_FRIENDS, 'false-friends');

    for (const item of FALSE_FRIENDS) {
      expect(item.kind in KIND_LABEL, `invalid kind: ${item.kind}`).toBe(true);
    }

    for (const kind of Object.keys(KIND_LABEL) as FalseFriendKind[]) {
      const count = FALSE_FRIENDS.filter((item) => item.kind === kind).length;
      expect(count, `kind ${kind} count`).toBeGreaterThanOrEqual(5);
    }
  });

  it('keeps Japanese headwords, hiragana readings, alignments, and analyser output valid', () => {
    for (const item of FALSE_FRIENDS) {
      expectHeadword(item.ja.kanji, item.ja.kana, `ja ${item.id}`);

      const analyzed = analyzeJapanese(item.ja.kana);
      expect(analyzed.unread, `${item.id} kana has unread chars`).toBeFalsy();
      expect(analyzed.output.length, `${item.id} empty output`).toBeGreaterThan(0);
      expect(analyzed.phonetic?.length ?? 0, `${item.id} empty phonetic IPA`).toBeGreaterThan(0);

      if (item.ja.align) {
        expect(item.ja.align.join(''), `${item.id} align join mismatch`).toBe(item.ja.kana);
        expect(item.ja.align.length, `${item.id} align length mismatch`).toBe([...item.ja.kanji].length);
        for (const chunk of item.ja.align) {
          expect(isKana(chunk), `${item.id} non-kana align chunk: ${chunk}`).toBe(true);
        }
        expect([...item.ja.kanji].length, `${item.id} ja/ko Hanzi length mismatch`).toBe([...item.ko.hanja].length);
      }
    }
  });

  it('keeps Korean headwords clean Hangul with 1-to-1 Sino-Korean Hanja and valid syllables', () => {
    for (const item of FALSE_FRIENDS) {
      expect(isCleanKorean(item.ko.hangul, false), `${item.id} non-clean Korean: ${item.ko.hangul}`).toBe(true);
      expectKoHeadword(item.ko.hangul, `ko ${item.id}`, false);

      const hanjaChars = [...item.ko.hanja];
      const hangulSyllables = [...item.ko.hangul];
      expect(hanjaChars.length, `${item.id} hanja/hangul length mismatch`).toBe(hangulSyllables.length);

      for (const ch of hanjaChars) {
        expect(HANJA_CHAR.test(ch), `${item.id} non-Han character in ko.hanja: ${ch}`).toBe(true);
      }

      hangulSyllables.forEach((syl, idx) => {
        expect(sinoIssue(syl, idx === 0), `${item.id} unexpected Sino-Korean syllable ${syl}`).toBeNull();
      });
    }
  });

  it('has clean example sentences containing the headword and non-empty glosses and notes', () => {
    for (const item of FALSE_FRIENDS) {
      expect(
        isCleanSentence(item.ja.example.text),
        `${item.id} non-clean ja example: ${item.ja.example.text}`,
      ).toBe(true);
      expect(item.ja.example.text, `${item.id} ja example missing ${item.ja.kanji}`).toContain(item.ja.kanji);

      expect(item.ko.example.text.trim().length, `${item.id} empty ko example`).toBeGreaterThan(0);
      expect(item.ko.example.text, `${item.id} ko example missing ${item.ko.hangul}`).toContain(item.ko.hangul);

      expect(item.ja.gloss.trim().length, `${item.id} empty ja.gloss`).toBeGreaterThan(0);
      expect(item.ko.gloss.trim().length, `${item.id} empty ko.gloss`).toBeGreaterThan(0);
      expect(item.ja.example.gloss.trim().length, `${item.id} empty ja.example.gloss`).toBeGreaterThan(0);
      expect(item.ko.example.gloss.trim().length, `${item.id} empty ko.example.gloss`).toBeGreaterThan(0);
      expect(item.note.trim().length, `${item.id} empty note`).toBeGreaterThan(0);

      if (item.zh !== undefined) {
        expect(item.zh.trim().length, `${item.id} empty zh`).toBeGreaterThan(0);
      }
      if (item.kind === 'zh-diff') {
        expect(item.zh?.trim().length ?? 0, `${item.id} zh-diff requires zh`).toBeGreaterThan(0);
      }
      if (item.kind === 'diff-word') {
        expect(item.concept?.trim().length ?? 0, `${item.id} diff-word requires concept`).toBeGreaterThan(0);
        expect(item.ja.kanji, `${item.id} diff-word should differ in Hanzi`).not.toBe(item.ko.hanja);
      } else {
        expect([...item.ja.kanji].length, `${item.id} same-word length mismatch`).toBe([...item.ko.hanja].length);
      }
    }
  });

  it('registers false-friends in both japanese and korean modules and renders cleanly', () => {
    for (const mod of [japanese, korean]) {
      expect(languages).toContain(mod);
      const article = mod.articles.find((a) => a.id === 'false-friends');
      expect(article, `${mod.code} missing false-friends article`).toBeDefined();
      expect(article?.title).toBe('日韓同形異義漢字詞');
      expect(article?.native).toBe('동형이의어 · 同形異義語');
      expect(article?.summary, `${mod.code} summary count`).toContain(`收錄 ${FALSE_FRIENDS.length} 組`);

      const html = renderToString(
        h(
          MemoryRouter,
          null,
          h(WordPanelProvider, null, h(FalseFriendsTopic, { lang: mod })),
        ),
      );
      for (const token of [
        '工夫',
        '공부',
        '大丈夫',
        '대장부',
        '愛人',
        '애인',
        '新聞',
        '신문',
        '暗算',
        '암산',
        '日韓意思不同',
        '部分重疊',
        '同義不同詞',
        '日韓相同、中文不同',
      ]) {
        expect(html).toContain(token);
      }
    }
  });
});
