import { describe, expect, it } from 'vitest';
import { analyzeWithReading, cardFields, collectsCards, toAnkiTSV, type Card } from './cards';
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
