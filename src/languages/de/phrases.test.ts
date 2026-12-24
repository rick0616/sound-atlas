import { describe, expect, it } from 'vitest';
import { find, pick } from './breakdown';
import { englishQuery } from './byEnglish';
import { germanCard } from './cards';
import { FOCUS } from './focus';
import { wordId } from './lexicon';
import { findPhrases, phraseById, phrases, phrasesByEnglish, phrasesByMeaning, phrasesIn, phrasesWith } from './phrases';

const texts = (l: { text: string }[]) => l.map((p) => p.text);
const english = (q: string) => phrasesByEnglish(englishQuery(q)!).filter((x) => x.exact).map((x) => x.hit.text);

describe('phrases', () => {
  it('each has its own id, a meaning, English and an example with the marked form in it', () => {
    expect(new Set(phrases().map((p) => p.id)).size).toBe(phrases().length);
    for (const p of phrases()) {
      expect(phraseById(p.id)).toBe(p);
      expect(p.gloss && p.en, p.text).toBeTruthy();
      expect(p.reply ?? p.connector ?? pick('', wordId(p.word!)), p.text).toBeDefined();
      const [x] = p.examples;
      expect(x.form && x.text.includes(x.form), `${p.text}: ${x.text}`).toBe(true);
    }
  });
  it('make a card with the example, found again by its id', () => {
    for (const p of phrases()) {
      const info = germanCard(p.entry)!;
      expect(info, p.text).toMatchObject({ id: p.id, example: p.examples[0] });
      expect(germanCard({ text: p.id, gloss: '' }), p.text).toBe(info);
    }
    expect(germanCard({ text: 'zur Verfügung stellen', gloss: '' })).toMatchObject({ id: 'P:zur-verfuegung-stellen', pos: ['片語'] });
    // The word without its preposition stays a word.
    expect(germanCard({ text: 'warten', gloss: '' })?.id).toBe('V:warten');
  });
});

describe('looking up a phrase', () => {
  it('by the phrase itself, whatever its article', () => {
    for (const p of phrases()) expect(findPhrases(p.text).exact, p.text).toBe(p);
    for (const [q, text] of Object.entries({
      'Entscheidung treffen': 'eine Entscheidung treffen', 'freuen auf': 'sich freuen auf', 'Infrage stellen': 'in Frage stellen',
      'Kritik üben': 'Kritik üben an', 'die Rolle spielen': 'eine Rolle spielen',
    })) expect(findPhrases(q).exact?.text, q).toBe(text);
  });
  it('by a part of it', () => {
    expect(findPhrases('zur Verfügung').exact).toBeUndefined();
    expect(texts(findPhrases('zur Verfügung').list)).toEqual(['zur Verfügung stellen', 'zur Verfügung stehen']);
    for (const q of ['der Kater', 'neue Regierung', 'sich freuen', 'in der', 'Verfügung']) expect(findPhrases(q).list, q).toEqual([]);
  });
  it('a reply however it is typed, even as one word', () => {
    for (const [q, text] of Object.entries({
      'kein ding': 'Kein Ding!', 'Das gibts doch nicht': "Das gibt's doch nicht!", 'Ich habe keinen Bock': 'Ich hab keinen Bock.',
      jein: 'Jein.', 'Na ja': 'Na ja.', 'Kommt drauf an!': 'Kommt drauf an.', 'ich verstehe nur Bahnhof': 'Ich versteh nur Bahnhof.',
    })) expect(findPhrases(q).exact?.text, q).toBe(text);
    expect(findPhrases('Haus')).toEqual({ list: [] });
  });
  it('a connector by any of its spellings, but not one the word lists have', () => {
    for (const [q, text] of Object.entries({
      hingegen: 'hingegen', 'mit hilfe': 'mithilfe', 'so dass': 'sodass', andererseits: 'einerseits … andererseits', 'mit Blick auf': 'mit Blick auf',
    })) expect(findPhrases(q).exact?.text, q).toBe(text);
    // Dank is thanks, jedoch and entsprechend are words of the lists.
    for (const q of ['Dank', 'Laut', 'jedoch', 'entsprechend']) expect(findPhrases(q).exact?.connector, q).toBeUndefined();
    expect(findPhrases('doch').list.map((p) => p.text)).toEqual(['doch', 'Doch!']);
    expect(findPhrases('Doch').exact?.reply).toBeDefined();
  });
  it('a reply inside a sentence, only when it is long enough to be one', () => {
    expect(texts(phrasesIn('Mensch, das geht mir auf den Keks!'))).toEqual(['Das geht mir auf den Keks.']);
    expect(texts(phrasesIn('Ach, kein Ding, mache ich gern.'))).toEqual(['Kein Ding!']);
    expect(phrasesIn('Er kam nach Hause, und dann regnete es.')).toEqual([]);
  });
  it('by a sentence that uses it', () => {
    for (const p of phrases()) if (p.nvv) expect(phrasesIn(p.examples[0].text), p.text).toContain(p);
    expect(texts(phrasesIn('Sie hat zwei wichtige Entscheidungen getroffen.'))).toEqual(['eine Entscheidung treffen']);
    expect(phrasesIn('Die Regierung kündigt neue Maßnahmen an.')).toEqual([]);
    expect(phrasesIn('In der Frage der Rente kommt Bewegung auf.')).toEqual([]);
    const seen = FOCUS.filter((f) => phrasesIn(f.ex.de).length).length;
    expect(seen).toBeLessThan(FOCUS.length / 20);
  });
  it('by Chinese and English meaning', () => {
    expect(texts(phrasesByMeaning('生效'))).toContain('in Kraft treten');
    expect(texts(phrasesByMeaning('期待'))[0]).toBe('sich freuen auf');
    expect(english('make a decision')).toEqual(['eine Entscheidung treffen']);
    expect(english('look forward to')).toEqual(['sich freuen auf']);
    expect(english('to come into force')).toEqual(['in Kraft treten']);
    expect(english('butterfly')).toEqual([]);
  });
  it('from the words in it', () => {
    for (const w of ['die Entscheidung', 'treffen', 'entscheiden']) expect(texts(phrasesWith(find(w)[0])), w).toContain('eine Entscheidung treffen');
    expect(texts(phrasesWith(find('verlassen')[0]))).toContain('sich verlassen auf');
    expect(phrasesWith(find('Bürger')[0])).toEqual([]);
    expect(texts(phrasesWith(find('mitkriegen')[0]))).toEqual(['Das hab ich nicht mitgekriegt.']);
    expect(texts(phrasesWith(find('Bock')[0]))).toEqual(['Ich hab keinen Bock.']);
    expect(texts(phrasesWith(find('die Macht')[0]))).not.toContain('Macht nichts.');
  });
});
