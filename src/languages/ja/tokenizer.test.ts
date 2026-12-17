import { beforeAll, describe, expect, it } from 'vitest';
import { useNodeTokenizer } from './nodeTokenizer.node';
import { chunkText, lemmaReadingOf, readingOf, rubyOf, rubyOfChunk, tokenize } from './tokenizer';
import { analyzeJapanese } from './pronounce';

beforeAll(() => useNodeTokenizer(), 30_000);

const words = (text: string) => chunkText(text)!.map((c) => `${c.surface}:${c.kind}`);

describe('kuromoji tokenizer', () => {
  it('loads from node_modules and splits IPADIC short units', () => {
    expect(tokenize('食べられなかった')!.map((t) => t.surface)).toEqual(['食べ', 'られ', 'なかっ', 'た']);
  });

  it('repairs 〜てたんだ／〜ていたんだ', () => {
    expect(tokenize('待ってたんだよ')!.map((t) => t.surface)).toEqual(['待っ', 'て', 'た', 'ん', 'だ', 'よ']);
    expect(tokenize('呼んでいたんだ')!.map((t) => `${t.surface}/${t.basic}`)).toEqual(['呼ん/呼ぶ', 'で/で', 'い/いる', 'た/た', 'ん/ん', 'だ/だ']);
  });
});

describe('chunks: the words a learner clicks', () => {
  it('keeps auxiliaries, て／で and helper verbs on the verb', () => {
    expect(words('飲んでいます')).toEqual(['飲んでいます:word']);
    expect(words('忘れちゃった')).toEqual(['忘れちゃった:word']);
    expect(words('行かなければならない')).toEqual(['行かなければならない:word']);
    expect(words('言わないで')).toEqual(['言わないで:word']);
  });

  it('separates particles and punctuation', () => {
    expect(words('私は毎朝、カフェでコーヒーを飲みます。')).toEqual([
      '私:word', 'は:particle', '毎朝:word', '、:symbol', 'カフェ:word', 'で:particle', 'コーヒー:word', 'を:particle', '飲みます:word', '。:symbol',
    ]);
  });

  it('works out the dictionary form and its reading', () => {
    const [c] = chunkText('呼んでいた')!;
    expect([c.lemma, c.lemmaReading, c.pos]).toEqual(['呼ぶ', 'よぶ', '動詞']);
    const [s] = chunkText('勉強しました')!;
    expect([s.lemma, s.lemmaReading, s.pos]).toEqual(['勉強する', 'べんきょうする', '動詞']);
    const [n] = chunkText('東京駅')!;
    expect([n.lemma, n.lemmaReading]).toEqual(['東京駅', 'とうきょうえき']);
    const [a] = chunkText('静かに')!;
    expect([a.lemma, a.pos]).toEqual(['静か', 'な形容詞']);
    const [k] = chunkText('コーヒー')!;
    expect(k.lemmaReading).toBe('コーヒー');
  });

  it('lemmaReadingOf swaps the kana tail', () => {
    expect(lemmaReadingOf('呼ん', 'よん', '呼ぶ')).toBe('よぶ');
    expect(lemmaReadingOf('食べ', 'たべ', '食べる')).toBe('たべる');
    expect(lemmaReadingOf('来', 'き', '来る')).toBe('くる');
  });
});

describe('readingOf: 漢字 → kana for the pronunciation engine', () => {
  it('keeps particles on the word before them so は／へ read as particles', () => {
    expect(readingOf('私は毎朝、カフェでコーヒーを飲みます。')).toBe('わたしは まいあさ、カフェで コーヒーを のみます。');
    expect(analyzeJapanese(readingOf('私は学生です')!).output).toContain('わ');
  });

  it('reads compounds and numbers', () => {
    expect(readingOf('東京駅で会いたい')).toBe('とうきょうえきで あいたい');
    expect(readingOf('三百円です')).toBe('さんびゃくえんです');
    expect(readingOf('八千円')).toBe('はっせんえん');
  });

  it('keeps て＋いる apart so え＋い is not read as a long vowel', () => {
    expect(readingOf('君の名前を呼んでいたんだ')).toBe('きみの なまえを よんで いた んだ');
    expect(analyzeJapanese(readingOf('呼んでいた')!).output).not.toContain('ー');
    expect(analyzeJapanese(readingOf('先生')!).output).toContain('ー');
  });
});

describe('furigana', () => {
  it('puts the reading over 漢字 only', () => {
    expect(rubyOf('食べ', 'たべ')).toEqual([{ text: '食', rt: 'た' }, { text: 'べ' }]);
    expect(rubyOf('取り返す', 'とりかえす')).toEqual([{ text: '取', rt: 'と' }, { text: 'り' }, { text: '返', rt: 'かえ' }, { text: 'す' }]);
    expect(rubyOf('お茶', 'おちゃ')).toEqual([{ text: 'お' }, { text: '茶', rt: 'ちゃ' }]);
    expect(rubyOf('カフェ', '')).toEqual([{ text: 'カフェ' }]);
  });

  it('merges a word’s tokens', () => {
    const [c] = chunkText('飲んでいます')!;
    expect(rubyOfChunk(c)).toEqual([{ text: '飲', rt: 'の' }, { text: 'んでいます' }]);
  });
});

describe('analyzeWithReading uses the tokenizer for 漢字', () => {
  it('reads 学校 and keeps an explicit reading first', async () => {
    const { analyzeWithReading } = await import('../../core/cards');
    const lang = { analyze: analyzeJapanese, readingOf } as unknown as Parameters<typeof analyzeWithReading>[0];
    expect(analyzeWithReading(lang, '学校')?.input).toBe('がっこう');
    expect(analyzeWithReading(lang, '今日', 'こんにち')?.input).toBe('こんにち');
    expect(analyzeWithReading(lang, 'すし')?.input).toBe('すし');
  });
});
