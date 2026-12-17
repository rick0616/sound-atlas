import { describe, expect, it } from 'vitest';
import { afterEach, beforeEach } from 'vitest';
import { aForm, euForm, explainKorean, grammarInKorean, setHanjaLookup } from './morph';
import { DICT, LYRIC_DICT } from './dict';

const best = (w: string) => explainKorean(w)[0];
const lemmas = (w: string) => explainKorean(w).map((x) => x.lemma);

describe('conjugation', () => {
  it.each([
    ['하', undefined, '해'], ['가', undefined, '가'], ['보', undefined, '봐'], ['먹', undefined, '먹어'],
    ['마시', undefined, '마셔'], ['기다리', undefined, '기다려'], ['배우', undefined, '배워'], ['되', undefined, '돼'],
    ['쓰', undefined, '써'], ['아프', undefined, '아파'], ['슬프', undefined, '슬퍼'], ['모르', 'r', '몰라'],
    ['부르', 'r', '불러'], ['듣', 'd', '들어'], ['춥', 'b', '추워'], ['아름답', 'b', '아름다워'], ['낫', 's', '나아'],
    ['그렇', 'h', '그래'], ['하얗', 'h', '하얘'],
  ] as const)('%s + 아/어 → %s', (stem, irr, out) => expect(aForm(stem, irr)).toBe(out));

  it.each([
    ['먹', undefined, '면', '먹으면'], ['가', undefined, '면', '가면'], ['알', undefined, '면', '알면'],
    ['알', undefined, 'ㄴ', '안'], ['알', undefined, '세요', '아세요'], ['알', undefined, 'ㅂ니다', '압니다'],
    ['먹', undefined, 'ㅂ니다', '먹습니다'], ['춥', 'b', 'ㄴ', '추운'], ['듣', 'd', '면', '들으면'],
    ['그렇', 'h', 'ㄴ', '그런'], ['하', undefined, 'ㄹ게', '할게'], ['기다리', undefined, 'ㄹ게', '기다릴게'],
    ['춥', 'b', 'ㅂ니다', '춥습니다'],
  ] as const)('%s + (으)%s', (stem, irr, suf, out) => expect(euForm(stem, irr, suf)).toBe(out));
});

describe('explainKorean', () => {
  it('finds dictionary forms of conjugated verbs', () => {
    expect(best('사랑해').lemma).toBe('사랑하다');
    expect(best('사랑했어').parts.map((p) => p.text)).toEqual(['사랑하-', '-았/었어']);
    expect(best('몰라').lemma).toBe('모르다');
    expect(best('아름다운').lemma).toBe('아름답다');
    expect(best('빛나는').lemma).toBe('빛나다');
    expect(best('기다릴게').lemma).toBe('기다리다');
    expect(best('아는').lemma).toBe('알다');
  });

  it('splits nouns and particles, checking the allomorph', () => {
    expect(best('하늘을').parts.map((p) => p.text)).toEqual(['하늘', '을']);
    expect(best('밤에').lemma).toBe('밤');
    expect(best('꿈속에서').lemma).toBe('꿈속');
    expect(lemmas('하늘를')).not.toContain('하늘');
  });

  it('knows lyric contractions', () => {
    expect(best('난').gloss).toContain('나는');
    expect(best('널').gloss).toContain('너를');
    expect(best('내가').lemma).toBe('나');
  });

  it('reads noun + ㄴ/ㄹ contractions and 에서 → 서', () => {
    expect(best('소릴').parts.map((p) => p.text)).toEqual(['소리', 'ㄹ']);
    expect(best('아래서').lemma).toBe('아래');
    expect(best('안고서').lemma).toBe('안다');
  });

  it('handles X하다 verbs outside the dictionary', () => {
    const x = best('고백했어');
    expect(x.lemma).toBe('고백하다');
    expect(x.confidence).toBe('guess');
  });

  it('splits words written without a space', () => {
    const x = best('보고싶어');
    expect(x.segments?.map((s) => s.lemma)).toEqual(['보다', '싶다']);
  });

  it('prefers the adverb reading of 안 and leaves English alone', () => {
    expect(best('안').lemma).toBe('안');
    expect(best('단').lemma).toBe('단');
    expect(best('서툴러도').lemma).toBe('서투르다');
    expect(explainKorean('Heavy')).toEqual([]);
    expect(best('"널,').lemma).toBe('너');
  });
});

describe('words missing from dict.ts', () => {
  beforeEach(() => setHanjaLookup((w) => ({ 배경: '背景', 고백: '告白' } as Record<string, string>)[w]));
  afterEach(() => setHanjaLookup(null));

  it('reads Sino-Korean nouns through their 漢字', () => {
    expect(best('배경').gloss).toBe('背景');
    expect(best('배경을').parts.map((p) => p.text)).toEqual(['배경', '을']);
    expect(best('고백했어').gloss).toBe('告白＋하다');
  });

  it('guesses the dictionary form of an unknown verb instead of calling it a noun', () => {
    const x = best('흥얼거리는');
    expect(x.lemma).toBe('흥얼거리다');
    expect(x.confidence).toBe('guess');
    expect(x.parts.map((p) => p.text)).toEqual(['흥얼거리-', '-는']);
  });

  it('knows common lyric verbs and adverbs', () => {
    expect(best('사라지는').lemma).toBe('사라지다');
    expect(best('짙은').lemma).toBe('짙다');
    expect(best('잠겨').lemma).toBe('잠기다');
    expect(best('괴롭히던').lemma).toBe('괴롭히다');
    expect(best('잊어버려').parts.map((p) => p.text)).toEqual(['잊-', '-아/어 버려']);
    expect(best('놀지').lemma).toBe('놀다');
    expect(best('어느새').gloss).toBe('不知不覺間');
    expect(best('단둘인').lemma).toBe('단둘');
    expect(best('말들이').parts.map((p) => p.text)).toEqual(['말', '들', '이']);
  });
});

describe('grammarInKorean', () => {
  const ids = (s: string) => grammarInKorean(s).map((h) => h.grammarId);
  it('spots multi-word patterns', () => {
    expect(ids('보고 싶어')).toContain('want-go-sipda');
    expect(ids('보고 싶어')).not.toContain('and-go');
    expect(ids('할 수 있어')).toContain('can-l-su-itda');
    expect(ids('사랑할 거야')).toContain('future-l-geoyeyo');
    expect(ids('가지 않아')).toContain('negation');
    expect(ids('못 자')).toContain('negation');
    expect(ids('한번 해 봐')).toContain('try-a-boda');
    expect(ids('너 때문에')).toContain('because-gi-ttaemune');
  });
  it('reports particles and endings', () => {
    expect(ids('하늘을 봐요')).toEqual(expect.arrayContaining(['object-eul-reul', 'polite-ayo']));
  });
});

describe('dictionary', () => {
  it('every line parses', () => {
    for (const e of LYRIC_DICT) {
      expect(e.lemma).toMatch(/^[가-힣]+$/);
      expect(e.gloss.length).toBeGreaterThan(0);
      expect(['n', 'pron', 'adv', 'det', 'intj', 'v', 'a']).toContain(e.pos);
      if (e.pos === 'v' || e.pos === 'a') expect(e.lemma.endsWith('다')).toBe(true);
    }
  });
  it('includes words.ts vocabulary', () => {
    expect(DICT.some((e) => e.lemma === '학교')).toBe(true);
  });
});
