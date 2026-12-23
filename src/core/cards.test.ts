import { describe, expect, it } from 'vitest';
import { analyzeWithReading, cardFields, cardFromInfo, cardSpeech, collectsCards, explainedPos, sameCard, toAnkiTSV, type Card } from './cards';
import { posOf } from '../languages/ko/dict';
import { getLanguage } from './registry';

const card: Card = {
  id: '1', lang: 'ko', word: '학교에서', lemma: '학교', pron: '학꾜', roman: 'hakkyo', meaning: '學校',
  writing: '學校', etymology: '學 배울 학／校 학교 교', related: ['학생', '교실'],
  sentence: '학교에서 공부해요\t<b>', translation: '在學校讀書', source: 'Video 1:23', createdAt: 0,
};

describe('anki export', () => {
  it('escapes HTML and bolds the clicked form in the sentence', () => {
    const f = cardFields(card);
    expect(f.Sentence).toBe('<b>학교에서</b> 공부해요\t&lt;b&gt;');
    expect(f.Pronunciation).toContain('[학꾜]');
    expect(f.Meaning).toBe('學校');
    expect(cardFields({ ...card, pos: '名詞' }).Meaning).toBe('〔名詞〕學校');
  });
  it('writes Anki file headers and one tab-separated row per card', () => {
    const tsv = toAnkiTSV([card], 'Sound Atlas::韓文');
    const lines = tsv.trim().split('\n');
    expect(lines.slice(0, 5)).toEqual(['#separator:tab', '#html:true', '#notetype:Basic', '#deck:Sound Atlas::韓文', '#tags column:3']);
    expect(lines).toHaveLength(6);
    expect(lines[5].split('\t')).toHaveLength(3);
    expect(lines[5]).toContain('聯想：학생、교실');
  });
});

describe('cards without a dictionary', () => {
  const ja = getLanguage('ja')!;
  const ko = getLanguage('ko')!;

  it('any language with an analyser collects cards', () => {
    expect(collectsCards(ko)).toBe(true);
    expect(collectsCards(ja)).toBe(true);
    expect(collectsCards(undefined)).toBe(false);
    expect(collectsCards({ ...ja, analyze: undefined, dictionary: undefined })).toBe(false);
  });

  it('reads a 漢字 word from its kana reading', () => {
    expect(analyzeWithReading(ja, '学校')?.unread).toBeTruthy();
    const a = analyzeWithReading(ja, '学校', 'がっこう')!;
    expect(a.unread).toBeFalsy();
    expect(a.input).toBe('がっこう');
    expect(a.romanization).toBeTruthy();
  });

  it('ignores the reading when the word itself can be read', () => {
    expect(analyzeWithReading(ja, 'はし', 'ハシ')?.input).toBe('はし');
    expect(analyzeWithReading(ko, '학교', 'hakgyo')?.input).toBe('학교');
  });
});

describe('part of speech', () => {
  it('keeps a confident part of speech from a word explanation, not guesses or origins', () => {
    expect(explainedPos({ pos: '動詞', confidence: 'dict' })).toBe('動詞');
    expect(explainedPos({ pos: '動詞／形容詞？', confidence: 'guess' })).toBeUndefined();
    expect(explainedPos({ pos: '漢字詞', confidence: 'dict' })).toBeUndefined();
    expect(explainedPos(undefined)).toBeUndefined();
  });
  it('the Korean word list labels numbers, answers and polite phrases right', () => {
    expect(posOf('하나')).toEqual(['數詞']);
    expect(posOf('네')).toEqual(['感嘆詞']);
    expect(posOf('학교')).toEqual(['名詞']);
    expect(posOf('괜찮아요')).toEqual([]);
    expect(posOf('괜찮다')).toEqual(['形容詞']);
    expect(posOf('안녕하세요')).toEqual(['感嘆詞']);
  });
});

describe('German cards', () => {
  const de = getLanguage('de')!;
  const make = (text: string, id?: string, ctx?: Parameters<typeof cardFromInfo>[2]) =>
    cardFromInfo(de, de.wordInfo!(text, id, ctx?.sentence)!, ctx);

  it('store the article, breakdown and own example, with the form used there', () => {
    const c = make('Maßnahmen');
    expect(c).toMatchObject({ lemma: 'Maßnahme', head: 'die Maßnahme', word: 'Maßnahmen', pos: '名詞' });
    expect(c.etymology).toContain('nahme（nehmen 拿、取）');
    expect(c.sentence).toContain('Maßnahmen');
    expect(c.pron).toBe('ˈmaːsˌnaːmə');
  });
  it('keep the sentence the word was found in instead', () => {
    const c = make('kündigt', undefined, { word: 'kündigt', sentence: 'Er kündigt Reformen an.', source: 'DW' });
    expect(c).toMatchObject({ lemma: 'ankündigen', word: 'kündigt', sentence: 'Er kündigt Reformen an.', source: 'DW' });
    expect(c.translation).toBeUndefined();
  });
  it('tell words with the same spelling apart', () => {
    const [a, b] = [make('über|setzen'), make('über+setzen')];
    expect(a.lemma).toBe(b.lemma);
    expect(sameCard(a, b)).toBe(false);
    expect(a.pron).not.toBe(b.pron);
    expect(cardSpeech(a)).toBe('übersetzen');
  });
  it('cards without a word id compare as before', () => {
    expect(sameCard({ lemma: '물' }, { lemma: '물', sentence: '' })).toBe(true);
    expect(sameCard({ lemma: '물' }, { lemma: '물', sentence: 'x' })).toBe(false);
  });
});
