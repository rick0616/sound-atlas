import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { dictionaryForm } from '../../core/explain';
import { koreanDictionary } from './dictionary';
import { explainKorean } from './morph';

// Stub pages standing in for Wiktionary (written for the test, not copied).
const WIKI: Record<string, string> = {
  학교: '==Korean==\n===Etymology===\n{{ko-etym-sino|學|learn|校|school}}\n===Noun===\n{{ko-noun|hanja=學校}}\n# [[school]]\n====Related terms====\n* {{l|ko|학생}}',
  컴퓨터: '==Korean==\n===Etymology===\n{{bor+|ko|en|computer}}\n===Noun===\n# [[computer]]',
  먹다: '==Korean==\n===Etymology===\n{{ko-etym-native|ws|먹다}}\n===Verb===\n# to [[eat]]',
};

beforeAll(() => {
  vi.stubGlobal('document', { baseURI: 'http://test/' });
  vi.stubGlobal('fetch', async (input: string) => {
    const url = new URL(input);
    if (url.host === 'test') {
      return new Response(readFileSync(`public${url.pathname}`, 'utf8'));
    }
    const p = url.searchParams;
    if (p.get('action') === 'query') {
      const pages = p.get('titles')!.split('|').map((t) => (WIKI[t] ? { title: t } : { title: t, missing: true }));
      return Response.json({ query: { pages } });
    }
    const title = p.get('page')!;
    return Response.json({ parse: { wikitext: WIKI[title] } });
  });
});

describe('dictionary flow', () => {
  it('학교에서 → 학교, Sino-Korean, per-hanja glosses and words sharing each hanja', async () => {
    const e = await koreanDictionary('학교에서');
    expect(e.lemma).toBe('학교');
    expect(e.origin).toBe('sino');
    expect(e.chars.map((c) => `${c.char}${c.reading}`)).toEqual(['學학', '校교']);
    expect(e.related[0].title).toContain('學');
    expect(e.related[0].words.length).toBeGreaterThan(5);
    expect(e.senses[0].text).toBe('school');
    expect(e.pos).toEqual(['名詞']);
  });
  it('컴퓨터를 → loanword from English', async () => {
    const e = await koreanDictionary('컴퓨터를');
    expect(e.lemma).toBe('컴퓨터');
    expect(e.originLabel).toBe('外來語 ← 英語 computer');
  });
  it('먹었어요 → 먹다, native', async () => {
    const e = await koreanDictionary('먹었어요');
    expect(e.lemma).toBe('먹다');
    expect(e.origin).toBe('native');
    expect(e.pos).toEqual(['動詞']);
  });
  it('공부했어요 → hanja of the noun part (not on the stub wiki)', async () => {
    const e = await koreanDictionary('공부했어요');
    expect(['공부하다', '공부']).toContain(e.lemma);
    expect(e.writings[0]).toBe('工夫');
  });
  it('picks the same dictionary form as the word drawer and word cards', async () => {
    for (const q of ['사랑했어', '갈게요', '예뻐서', '들었어', '몰라', '해']) {
      const drawer = dictionaryForm(explainKorean(q));
      expect(drawer, q).toBeTruthy();
      expect((await koreanDictionary(q)).lemma, q).toBe(drawer);
    }
  });
  it('still answers from local data when Wiktionary is down', async () => {
    vi.stubGlobal('fetch', async (input: string) => {
      const url = new URL(input);
      if (url.host === 'test') return new Response(readFileSync(`public${url.pathname}`, 'utf8'));
      throw new TypeError('offline');
    });
    const e = await koreanDictionary('대통령은');
    expect(e.lemma).toBe('대통령');
    expect(e.writings[0]).toBe('大統領');
    expect(e.warnings.join()).toContain('Wiktionary');
    // part of speech from the built-in word list when Wiktionary is out of reach
    expect((await koreanDictionary('사랑했어')).pos).toEqual(['動詞']);
  });
});
