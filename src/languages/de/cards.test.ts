import { beforeEach, describe, expect, it, vi } from 'vitest';
import { addCard, addCards, cardFields, cardKey, cardSentence, collectsCards, draftCard, loadCards, wordKey, type CardDraft } from '../../core/cards';
import { getLanguage } from '../../core/registry';
import { queue } from '../../core/srs';
import type { WordEntry } from '../../core/types';
import { allWords } from './allWords';
import { entryKey, germanCard } from './cards';
import { nvvEntry } from './phrases';
import { governedPrep, headword, toEntry, wordId, type DeWord } from './lexicon';
import { CONFUSABLES } from './topics/confusables';
import { NVV } from './topics/nvv';
import { VERB_PREPS } from './topics/verbPrep';

const store = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => store.set(k, v),
  removeItem: (k: string) => store.delete(k),
});
beforeEach(() => store.clear());

const de = getLanguage('de')!;
const find = (morph: string, refl = false): DeWord => {
  const w = allWords().find((x) => x.morph === morph && !!x.refl === refl);
  if (!w) throw new Error(`no ${morph}`);
  return w;
};
const front = (w: WordEntry) => w.say ?? w.text;

describe('which German words share a card', () => {
  it('two different words never do', () => {
    // The same rule as allWords.test.ts for "the same word".
    const wordOf = (w: DeWord) => `${w.pos} ${w.refl ? 'sich ' : ''}${w.morph}${w.hom ? ` ${w.hom}` : ''}`;
    const seen = new Map<string, string>();
    for (const w of allWords()) {
      const key = entryKey(toEntry(w));
      expect(seen.get(key) ?? wordOf(w), `${key}: give one of them a label in senseOf()`).toBe(wordOf(w));
      seen.set(key, wordOf(w));
    }
  });

  it('separable and inseparable, plain and reflexive, verb and adjective are apart', () => {
    const keys = [find('über|setzen'), find('über+setzen'), find('ver+laufen'), find('ver+laufen', true)].map((w) => entryKey(toEntry(w)));
    expect(new Set(keys).size).toBe(4);
    expect(toEntry(find('über|setzen')).sense).toBe('可分');
    expect(toEntry(find('über+setzen')).sense).toBe('不可分');
    expect(toEntry(find('ver+stehen')).sense).toBeUndefined();
  });

  it('a verb with its preposition is a card of its own', () => {
    const entries = VERB_PREPS.map((v) => toEntry(v.word, true));
    for (const [k, v] of VERB_PREPS.entries()) {
      expect(governedPrep(v.word), v.id).toBe(v.prep);
      expect(front(entries[k]), v.id).toBe(`${headword(v.word)} ${v.prep}`);
    }
    expect(new Set(entries.map(entryKey)).size).toBe(VERB_PREPS.length);
    expect(entries.map(front)).toEqual(expect.arrayContaining(['sich freuen auf', 'sich freuen über', 'halten für', 'halten von', 'die Angst vor']));
  });
});

describe('what a German card holds', () => {
  it('every listed word finds its own entry', () => {
    for (const w of allWords()) {
      const e = toEntry(w);
      const info = germanCard(e)!;
      expect(info, e.text).toBeDefined();
      expect([info.lemma, info.say, info.sense]).toEqual([e.text, e.say, e.sense]);
      expect(info.related, e.text).not.toContain(headword(w));
      expect(info.related.length).toBeLessThanOrEqual(8);
    }
  });

  it('nouns keep their article, plural, make-up and family', () => {
    const c = draftCard(de, toEntry(find('Um+zug')));
    expect(c).toMatchObject({ lang: 'de', lemma: 'Umzug', say: 'der Umzug', pos: '名詞', writing: 'Um·zug' });
    expect(c.meaning).toContain('複數 Umzüge');
    expect(c.related[0]).toBe('umziehen');
  });

  it('verbs list the words they are confused with first', () => {
    const set = CONFUSABLES.find((s) => s.words.some((w) => w.text === 'erhalten'))!;
    const others = set.words.map(headword).filter((t) => t !== 'erhalten');
    expect(germanCard(toEntry(find('er+halten')))!.related.slice(0, others.length)).toEqual(others);
  });

  it('a verb with two readings names the other one first', () => {
    expect(germanCard(toEntry(find('über|setzen')))!.related[0]).toBe('übersetzen（不可分）');
    expect(germanCard(toEntry(find('über+setzen')))!.related[0]).toBe('übersetzen（可分）');
  });

  it('an analyser is told which of two readings is meant', () => {
    const lang = { ...de, analyze: (input: string) => ({ input, output: input, steps: [], notes: [] }) };
    const pron = (w: DeWord) => draftCard(lang, toEntry(w)).pron;
    expect([pron(find('über|setzen')), pron(find('über+setzen')), pron(find('ver+stehen'))]).toEqual(['über|setzen', 'über+setzen', 'verstehen']);
  });

  it('phrases are one card, with the single verb beside them', () => {
    const n = NVV.find((x) => x.phrase === 'zur Verfügung stellen')!;
    const c = draftCard(de, nvvEntry(n));
    expect(c).toMatchObject({ lemma: 'zur Verfügung stellen', pos: '片語' });
    expect(c.say).toBeUndefined();
    expect(c.related).toEqual([headword(n.simple!)]);
    expect(new Set(NVV.map((x) => entryKey(nvvEntry(x)))).size).toBe(NVV.length);
  });

  it('a word clicked by its spelling is found only when that is enough', () => {
    expect(germanCard({ text: 'Erfahrung', gloss: '' })).toMatchObject({ say: 'die Erfahrung' });
    expect(germanCard({ text: 'übersetzen', gloss: '' })).toBeUndefined();
    expect(germanCard({ text: 'Donaudampfschiff', gloss: '' })).toBeUndefined();
  });

  it('an inflected form is traced to its word, unless two fit equally well', () => {
    const lemma = (text: string, context?: string) => germanCard({ text, gloss: '', context })?.lemma;
    expect(lemma('Maßnahmen')).toBe('Maßnahme');
    expect(lemma('die Maßnahmen')).toBe('Maßnahme');
    expect(lemma('kündigt', 'Er kündigt Reformen an.')).toBe('ankündigen');
    expect(lemma('setzt', 'Sie setzt die Arbeit fort.')).toBe('fortsetzen');
    // Without its prefix in sight a separable verb is only a guess.
    expect(lemma('kündigt')).toBe('kündigen');
    expect(lemma('ruft')).toBeUndefined();
    expect(lemma('anhaltende')).toBe('anhaltend');
    expect(lemma('übersetzt')).toBeUndefined();
    // The article says another word: die Leiter (ladder) is not der Leiter.
    expect(germanCard({ text: 'die Umzug', gloss: '' })).toMatchObject({ lemma: 'Umzug', say: 'die Umzug', meaning: '' });
  });

  it('every listed word is found again by its id', () => {
    for (const w of allWords()) {
      const info = germanCard(toEntry(w))!;
      expect(info.id, w.text).toBe(wordId(w));
      const again = germanCard({ text: info.id!, gloss: '' })!;
      expect([again.id, again.say, again.sense], w.text).toEqual([info.id, info.say, info.sense]);
    }
  });

  it('news and work words bring their breakdown and example', () => {
    const c = draftCard(de, { text: 'Maßnahmen', gloss: '' });
    expect(c).toMatchObject({ lemma: 'Maßnahme', say: 'die Maßnahme', pos: '名詞', pron: 'ˈmaːsˌnaːmə' });
    expect(c.etymology).toContain('nahme（nehmen 拿、取）');
    expect(c.example?.text).toContain(c.example!.form!);
    expect(cardFields({ ...c, id: 'x', createdAt: 0 }).Sentence).toContain(`<b>${c.example!.form}</b>`);
  });

  it('the sentence a word was found in is shown instead of the example, and only it tells cards apart', () => {
    const plain = draftCard(de, toEntry(find('an|kündigen')));
    const found = draftCard(de, { text: 'kündigt', gloss: '', context: 'Er kündigt Reformen an.', source: 'DW' });
    expect(cardSentence({ ...found, id: 'x', createdAt: 0 })).toEqual({ text: 'Er kündigt Reformen an.', word: 'kündigt', translation: undefined });
    expect(wordKey(found)).toBe(wordKey(plain));
    expect(cardKey(found)).not.toBe(cardKey(plain));
    expect(cardKey({ ...plain, example: undefined } as CardDraft)).toBe(cardKey(plain));
  });

  it('a note term that carries its article finds the same card', () => {
    const key = (w: WordEntry) => wordKey(draftCard(de, w));
    expect(key({ text: 'die Erfahrung', gloss: '經驗' })).toBe(key(toEntry(find('Er+fahr+ung'))));
    expect(draftCard(de, { text: 'der Kater', gloss: '公貓' })).toMatchObject({ lemma: 'Kater', say: 'der Kater', meaning: '公貓', related: [] });
  });
});

describe('English beside the Chinese', () => {
  it('goes along with a word and is found for its card, but not kept on it', () => {
    const w = toEntry(find('ver+stehen'));
    expect(w.en).toMatch(/^understand/);
    expect(germanCard({ ...w, en: undefined })?.en).toBe(w.en);
    expect(draftCard(de, w)).not.toHaveProperty('en');
    expect(germanCard(nvvEntry(NVV[0]))?.en).toBe(NVV[0].en);
  });
  it('names the look-alike a word must not be taken for', () => {
    expect(toEntry(find('be+kommen')).en).toMatch(/（≠ become）$/);
  });
});

describe('collecting', () => {
  const drafts = (...ws: DeWord[]): CardDraft[] => ws.map((w) => draftCard(de, toEntry(w)));

  it('German collects cards without a lookup page', () => {
    expect(collectsCards({ ...de, analyze: undefined, dictionary: undefined })).toBe(true);
  });

  it('a group is added once, in order, leaving out words that already have a card', () => {
    const [a, b, c] = drafts(find('ver+stehen'), find('über|setzen'), find('über+setzen'));
    addCard({ ...a, sentence: 'Ich verstehe das.' });
    expect(addCards([a, b, c, b]).map((x) => x.sense)).toEqual(['可分', '不可分']);
    expect(loadCards()).toHaveLength(3);
    expect(addCards([a, b, c])).toEqual([]);
    const fresh = loadCards().filter((x) => x.lemma === 'übersetzen');
    expect(queue(fresh, Date.now() + 1000, 20).next?.sense).toBe('可分');
  });

  it('Anki gets the article, and a label where the spelling is not enough', () => {
    const [noun, sep, insep] = drafts(find('Um+zug'), find('über|setzen'), find('über+setzen')).map((d) => cardFields({ ...d, id: 'x', createdAt: 0 }).Word);
    expect(noun).toBe('der Umzug');
    expect(sep).toContain('可分');
    expect(sep).not.toBe(insep);
  });
});
