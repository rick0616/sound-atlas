import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { useNodeTokenizer } from './nodeTokenizer.node';
import { firstGloss, loadJaDict, lookupWord, parseJaDict, setJaDictLoader, type JaDict } from './dict';
import { explainJapanese, grammarInJapanese, segmentJapanese } from './explain';
import { GRAMMAR_JA } from './grammar';

vi.mock('../ko/dictionary', () => ({
  loadHanja: async () => {
    const words = new Map<string, string[]>();
    for (const line of readFileSync('public/data/ko-hanja-words.txt', 'utf8').split('\n')) {
      const [ko, hj] = line.split('\t');
      if (ko && hj) words.set(ko, [...(words.get(ko) ?? []), hj]);
    }
    return { words, chars: new Map(), byChar: new Map() };
  },
}));

const { alignReading, japaneseDictionary, japanesePartsOfSpeech, koreanForm } = await import('./dictionary');

let d: JaDict;
beforeAll(async () => {
  setJaDictLoader(async () => [readFileSync('public/data/ja-dict.tsv', 'utf8'), readFileSync('public/data/ja-kanji.tsv', 'utf8')]);
  [d] = await Promise.all([loadJaDict(), useNodeTokenizer()]);
}, 30_000);

describe('ja-dict.tsv / ja-kanji.tsv', () => {
  it('parses rows and flags', () => {
    const p = parseJaDict('珈琲\tコーヒー\t名詞\tcoffee\t外\teng:coffee\tc,uk\n\tサラリーマン\t名詞\toffice worker\t外\teng:salary man:wasei\n', '学\tがく\tまな.ぶ\tstudy\t학\t學\n');
    expect(p.words[0]).toMatchObject({ writings: ['珈琲'], readings: ['コーヒー'], origin: '外', common: true, uk: true, loan: { lang: 'eng', word: 'coffee', wasei: false } });
    expect(p.words[1].loan).toEqual({ lang: 'eng', word: 'salary man', wasei: true });
    expect(p.index.get('こーひー')).toEqual([p.words[0]]);
    expect(p.kanji.get('学')).toEqual({ char: '学', on: ['がく'], kun: ['まな.ぶ'], meaning: 'study', korean: ['학'], trad: '學' });
  });

  it('holds the common words with origin', () => {
    expect(d.words.length).toBeGreaterThan(30_000);
    const school = lookupWord(d, '学校')[0];
    expect(school).toMatchObject({ readings: ['がっこう'], pos: '名詞', origin: '漢', common: true });
    expect(lookupWord(d, '食べる')[0].origin).toBe('和');
    expect(lookupWord(d, 'コーヒー')[0].origin).toBe('外');
  });

  it('kanji table: Korean readings and the form Korean writes', () => {
    expect(d.kanji.get('学')).toMatchObject({ korean: ['학'], trad: '學' });
    expect(d.kanji.get('教')).toMatchObject({ korean: ['교'], trad: '敎' });
    expect(d.kanji.get('毎')?.trad).toBe('每');
    expect(d.kanji.get('込')?.korean).toEqual([]); // 國字
    expect(d.kanji.get('働')?.korean).toEqual([]);
  });

  it('kana lookups rank by reading, then common words', () => {
    const hashi = lookupWord(d, 'はし').map((w) => w.writings[0]);
    expect(hashi).toContain('橋');
    expect(hashi).toContain('箸');
    expect(lookupWord(d, 'のむ', 'のむ')[0].writings[0]).toBe('飲む');
    expect(lookupWord(d, 'いたい', 'いたい', 'い形容詞')[0].writings[0]).toBe('痛い');
    expect(lookupWord(d, 'いたい', 'いたい', '名詞')[0].writings[0]).toBe('遺体');
  });

  it('frequent kana words mean the everyday word', () => {
    const top = (f: string) => lookupWord(d, f, f, '動詞')[0].writings;
    expect(top('いる')).toContain('居る');
    expect(top('くる')).toContain('来る');
    expect(top('いう')).toContain('言う');
    expect(lookupWord(d, 'とき', 'とき')[0].writings).toContain('時');
  });

  it('firstGloss keeps commas inside parentheses', () => {
    expect(firstGloss({ senses: ['to fall (of rain, snow, ash, etc.), to come down'] } as never)).toBe('to fall (of rain, snow, ash, etc.)');
  });
});

describe('explainJapanese', () => {
  it('splits a verb into stem, て and helpers with grammar links', () => {
    const [x] = explainJapanese('飲んでいます');
    expect(x).toMatchObject({ lemma: '飲む', pos: '動詞', gloss: 'to drink', confidence: 'dict' });
    expect(x.parts.map((p) => [p.text, p.grammarId])).toEqual([['飲ん', undefined], ['で', undefined], ['い', 'te-iru'], ['ます', 'desu-masu-plain']]);
  });

  it('a word with its particles is one unit (文節)', () => {
    const [x] = explainJapanese('私は');
    expect(x.lemma).toBe('私');
    expect(x.parts[1]).toMatchObject({ text: 'は', role: 'particle', grammarId: 'wa-ga' });
  });

  it('several 文節 become segments', () => {
    const [x] = explainJapanese('雨が降る');
    expect(x.segments?.map((s) => s.lemma)).toEqual(['雨', '降る']);
  });

  it('every grammarId points at a grammar page', () => {
    const ids = new Set(GRAMMAR_JA.map((g) => g.id));
    const texts = ['食べてもいい', '行かなきゃ', '行ったら', '行けば', '君なら', '寒いので', '高いのに', '忘れちゃった', '書いとく', '見せてあげる', '雨が降りそうだ', '明日は晴れるでしょう', '入ってはいけない'];
    for (const t of texts) for (const p of explainJapanese(t)[0].parts) if (p.grammarId) expect(ids, `${t} ${p.text}`).toContain(p.grammarId);
  });

  it('dictionary form for する verbs and their gloss from the noun', () => {
    expect(explainJapanese('勉強しました')[0]).toMatchObject({ lemma: '勉強する', gloss: 'study', confidence: 'dict' });
  });
});

describe('grammarInJapanese', () => {
  const ids = (s: string) => grammarInJapanese(s).map((h) => h.grammarId);
  it('finds patterns over several words', () => {
    expect(ids('食べてもいい')).toEqual(['te-mo-ii']);
    expect(ids('雨が降るかもしれない')).toContain('kamo-shirenai');
    expect(ids('来るはずだ')).toContain('hazu-da');
    expect(ids('バスより電車のほうが速い')).toContain('compare-yori-houga');
    expect(ids('行かなければならない')).toContain('nakereba-naranai');
  });
  it('and pieces inside words', () => {
    expect(ids('忘れちゃった')).toEqual(['te-shimau', 'tense-past-ta']);
    expect(ids('友達にもらった')).toContain('ageru-kureru-morau');
  });
});

describe('segmentJapanese (lyrics)', () => {
  it('groups particles with their word and punctuation apart, with furigana', () => {
    const s = segmentJapanese('君の名前を、呼んでいた')!;
    expect(s.map((x) => [x.text, x.word])).toEqual([['君の', true], ['名前を', true], ['、', false], ['呼んでいた', true]]);
    expect(s[1].ruby).toEqual([{ text: '名前', rt: 'なまえ' }, { text: 'を' }]);
  });

  it('explains each 文節 in its line: いたい is いる＋たい, not 遺体', () => {
    const s = segmentJapanese('ずっと一緒にいたいんだ')!;
    const itai = s.find((x) => x.text === 'いたい')!;
    expect(itai.explain).toMatchObject({ lemma: 'いる', confidence: 'dict' });
    expect(itai.explain!.gloss).not.toMatch(/corpse/);
    const nda = s.find((x) => x.text === 'んだ')!;
    expect(nda.explain).toMatchObject({ lemma: 'ん', pos: '形式名詞' });
    expect(nda.explain!.gloss).toContain('んだ');
  });
});

describe('japaneseDictionary', () => {
  it('学校: 漢語, per-character readings with Korean, and the Korean word', async () => {
    const e = await japaneseDictionary('学校');
    expect(e).toMatchObject({ lemma: '学校', reading: 'がっこう', origin: 'sino' });
    expect(e.chars.map((c) => [c.char, c.reading])).toEqual([['学（學）', 'がっ／학'], ['校', 'こう／교']]);
    expect(e.see?.map((x) => x.text)).toContain('학교');
    expect(e.senses[0].text).toMatch(/school/);
    expect(e.pos).toEqual(['名詞']);
  });

  it('an inflected form looks up its dictionary form', async () => {
    const e = await japaneseDictionary('飲んでいます');
    expect([e.lemma, e.reading, e.origin]).toEqual(['飲む', 'のむ', 'native']);
    expect(e.pos).toEqual(['動詞']);
    expect(await japanesePartsOfSpeech('静か', 'しずか')).toEqual(['な形容詞']);
  });

  it('loanwords name their source; 和製英語 says so', async () => {
    expect((await japaneseDictionary('コーヒー')).originLabel).toMatch(/英語 coffee/);
    expect((await japaneseDictionary('サラリーマン')).originLabel).toMatch(/和製/);
  });

  it('a kana word lists the other words it could be', async () => {
    const e = await japaneseDictionary('はし');
    expect([e.lemma, ...e.alternatives]).toEqual(expect.arrayContaining(['はし', '橋', '箸']));
  });

  it('alignReading and koreanForm', () => {
    expect(alignReading('学校', 'がっこう', d.kanji)).toEqual(['がっ', 'こう']);
    expect(alignReading('学生', 'がくせい', d.kanji)).toEqual(['がく', 'せい']);
    expect(alignReading('日本', 'にほん', d.kanji)).toBeNull(); // 日 に is not in KANJIDIC: the panel then shows the on readings
    expect(alignReading('時々', 'ときどき', d.kanji)).toEqual(['とき', 'どき']);
    expect(koreanForm('気分', d.kanji)).toBe('氣分');
    expect(koreanForm('込む', d.kanji)).toBeNull();
  });
});
