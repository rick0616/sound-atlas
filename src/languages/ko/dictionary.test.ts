import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lemmaCandidates } from './lemma';
import { hanjaFor, parseHanja, relatedByHanja } from './dictionary';
import { cleanWikitext, languageSection, parseSection } from '../../core/wiktionary';

describe('lemmaCandidates', () => {
  const has = (q: string, lemma: string) => it(`${q} → ${lemma}`, () => expect(lemmaCandidates(q)).toContain(lemma));
  has('학교에서', '학교');
  has('학교에서는', '학교');
  has('먹었어요', '먹다');
  has('갔어요', '가다');
  has('봤어요', '보다');
  has('공부했어요', '공부하다');
  has('공부했어요', '공부');
  has('마셔요', '마시다');
  has('더워요', '덥다');
  has('몰라요', '모르다');
  has('갑니다', '가다');
  has('먹습니다', '먹다');
  has('사는', '살다');
  has('예쁜', '예쁘다');
  has('친구가', '친구');
  has('사람들이', '사람들');
  has('좋아요!', '좋다');
  it('keeps the exact word first and strips punctuation', () => expect(lemmaCandidates('“사랑,”')[0]).toBe('사랑'));
});

describe('hanja data', () => {
  const h = parseHanja(readFileSync('public/data/ko-hanja-words.txt', 'utf8'), readFileSync('public/data/ko-hanja-chars.txt', 'utf8'));
  it('maps words to hanja', () => {
    expect(h.words.get('학교')?.[0]).toBe('學校');
    expect(hanjaFor(h, '공부하다')).toEqual({ base: '공부', writings: expect.arrayContaining(['工夫']) });
  });
  it('glosses characters', () => expect(h.chars.get('學')).toEqual({ reading: '학', meaning: expect.stringContaining('배울') }));
  it('finds related words sharing a hanja', () => {
    const groups = relatedByHanja(h, '學校', '학교');
    expect(groups).toHaveLength(2);
    expect(groups[0].words.some((w) => w.gloss.includes('學'))).toBe(true);
    expect(groups[0].words.every((w) => w.text !== '학교')).toBe(true);
  });
});

describe('wiktionary parser', () => {
  const page = `==Chinese==
stuff
==Korean==
===Etymology===
{{ko-etym-sino|學|learn|校|school}}.

===Noun===
{{ko-noun|hanja=學校}}

# [[school]]
#: {{ko-usex|학교에 가다}}
# {{lb|ko|dated}} an [[academy]]

====Derived terms====
* {{l|ko|학교생활}}, {{l|ko|초등학교}}
==Japanese==
other`;
  it('cuts the Korean section and reads hanja, senses, related', () => {
    const sec = languageSection(page, 'Korean')!;
    expect(sec).not.toContain('Japanese');
    const p = parseSection('학교', sec, /[가-힣]{1,8}/g);
    expect(p.hanja).toEqual(['學校']);
    expect(p.sinoChars.map((c) => c.char)).toEqual(['學', '校']);
    expect(p.senses.map((s) => s.text)).toEqual(['school', '(dated) an academy']);
    expect(p.senses[0].pos).toBe('名詞');
    expect(p.related[0]).toEqual({ title: '衍生詞', words: ['학교생활', '초등학교'] });
  });
  it('reads loanword origins', () => {
    const p = parseSection('컴퓨터', '==Korean==\n===Etymology===\n{{bor+|ko|en|computer}}.\n===Noun===\n# [[computer]]', /[가-힣]+/g);
    expect(p.loan).toEqual({ lang: 'en', word: 'computer' });
    expect(cleanWikitext('{{bor+|ko|en|computer}}')).toBe('英語 computer');
  });
});
