import { readFileSync } from 'fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { entries, find } from './breakdown';
import { entriesOf, parseDeDict } from './dict';
import { dictionaryEntry } from './dictionary';
import { deExamples, deMore, deSite, exampleOf } from './more';
import { isCleanSentence } from './testKit';
import { byWorth, dictWorth, inNews, inSpeech, levelOf, NEEDED, REPORTS, worthOf } from './worth';

const read = (f: string) => readFileSync(`public/data/${f}`, 'utf8');
const word = (w: string) => find(w).find((e) => e.w.text === w)!;

beforeAll(async () => {
  deMore.setLoader(async () => read('de-more.tsv'));
  deSite.setLoader(async () => read('de-site.tsv'));
  deExamples.setLoader(async () => read('de-examples.tsv'));
  await Promise.all([deMore.get(), deSite.get(), deExamples.get()]);
});

describe('how much a word is worth learning', () => {
  it('goes by the better of news and speech', () => {
    expect(levelOf({ reports: 0, rank: 900 })).toBe('basic');
    expect(levelOf({ reports: 3000, rank: 0 })).toBe('first');
    expect(levelOf({ reports: 5, rank: 5000 })).toBe('good');
    expect(levelOf({ reports: 30, rank: 0 })).toBe('read');
    expect(levelOf({ reports: 3, rank: 0 })).toBe('rare');
  });
  it('fits words one knows', () => {
    expect(worthOf(word('machen'))?.level).toBe('basic');
    expect(worthOf(word('ankündigen'))?.level).toBe('first');
    expect(worthOf(word('Verzögerung'))?.level).toBe('good');
    expect(worthOf(word('Kündigungsfrist'))?.level).toBe('work');
    expect(worthOf(word('Quatsch'))?.level).toBe('first');
    expect(worthOf(word('Zoff'))?.level).toBe('talk');
    expect(dictWorth('Schuldenbremse', '名詞')?.level).toBe('good');
    expect(dictWorth('Berlin', '專有名詞')).toBeUndefined();
  });
  it('does not tell anyone to skip what an office needs', () => {
    for (const w of NEEDED) expect(word(w) && worthOf(word(w))?.level, w).toBe('work');
  });
  it('is known for nearly every word of the site, and never above what was counted', () => {
    const none = entries().filter((e) => !worthOf(e));
    expect(none.length).toBeLessThan(40);
    for (const { reports } of deSite.now()!.often.values()) expect(reports).toBeLessThanOrEqual(REPORTS);
  });
  it('says so in words', () => {
    expect([inNews(3615), inNews(398), inNews(9), inNews(0), inNews(20000)]).toEqual(['約每 6 篇有 1 篇', '約每 55 篇有 1 篇', '約每 2,430 篇有 1 篇', '沒出現', '幾乎每篇都有']);
    expect([inSpeech(1200), inSpeech(6742), inSpeech(0)]).toEqual(['很常用（第 1,200 名）', '偶爾用（第 6,742 名）', '幾乎沒有']);
  });
  it('sorts the most useful first', () => {
    expect(['Kündigungsfrist', 'Verzögerung', 'machen', 'ankündigen'].map(word).sort(byWorth).map((e) => e.w.text)).toEqual(['machen', 'ankündigen', 'Verzögerung', 'Kündigungsfrist']);
  });
});

describe('spoken words', () => {
  it('are never called rare: subtitles have few of them', () => {
    for (const e of entries().filter((x) => x.focus?.area === 'talk')) expect(['read', 'rare', 'plain'], e.w.text).not.toContain(worthOf(e)?.level);
  });
});

describe('examples of dictionary words', () => {
  const d = parseDeDict(read('de-dict.tsv'), read('de-forms.tsv'));
  it('belong to a word and are clean', () => {
    const all = [...deExamples.now()!];
    expect(all.length).toBeGreaterThan(25000);
    for (const [key, x] of all) {
      const [lemma, pos] = key.split('\t');
      if (!entriesOf(d, lemma).some((e) => e.pos === pos)) throw new Error(key);
      if (!/^[A-ZÄÖÜ].*[.!?]$/.test(x.de) || /\b(nigger|schwuchtel|fotze|fick)/i.test(x.de)) throw new Error(`${key}: ${x.de}`);
      if (x.tatoeba && !/^\d+$/.test(x.tatoeba)) throw new Error(`${key}: ${x.tatoeba}`);
    }
  });
  it('are written for the site where the news needs a word, with Chinese', () => {
    const lines = readFileSync('scripts/de_examples.txt', 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('｜'));
    for (const [lemma, de, zh] of lines) {
      expect(isCleanSentence(de), de).toBe(true);
      expect(zh, lemma).toMatch(/[。！？]$/);
    }
    expect(exampleOf('Schuldenbremse', '名詞')).toEqual({ de: 'Die Koalition streitet über die Schuldenbremse.', translation: '執政聯盟為了舉債上限爭論不休。', tatoeba: '' });
  });
  it('go onto the card, with the word as it stands there', () => {
    expect(dictionaryEntry(d, 'Sicherheitskraft').example).toEqual({ text: 'Sicherheitskräfte haben das Gebäude umstellt.', translation: '維安人員包圍了那棟建築。', form: 'Sicherheitskräfte' });
  });
});
