import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { draftCard } from '../../core/cards';
import { german } from '.';
import { beginsSentence, clauseEnds, entries, pick } from './breakdown';
import { setDeDictLoader } from './dict';
import { germanWordIn } from './inText';
import { deMore } from './more';
import { connectorEntry, connectorOf } from './topics/connectors';

const file = (f: string) => readFileSync(`public/data/${f}`, 'utf8');
beforeAll(() => {
  setDeDictLoader(async () => [file('de-dict.tsv'), file('de-forms.tsv')]);
  deMore.setLoader(async () => file('de-more.tsv'));
});

const said = async (text: string, sentence?: string) => { const r = await germanWordIn(text, sentence); return r && (r.word.say ?? r.word.text); };
const zh = async (text: string, sentence?: string) => (await germanWordIn(text, sentence))?.word.gloss;

describe('a word tapped in a German sentence', () => {
  it('is a word of the site or of the dictionary, in its dictionary form', async () => {
    expect(await said('Maßnahmen', 'Die Regierung hat neue Maßnahmen angekündigt.')).toBe('die Maßnahme');
    expect(await said('helllichten', 'Es geschah am helllichten Tag.')).toBe('helllicht');
    expect(await zh('Katar', 'Er flog nach Katar.')).toContain('卡達');
    expect(await germanWordIn('Xqzt', 'Xqzt ist da.')).toBeUndefined();
  });

  it('is its own word before a rarer form of another', async () => {
    expect(await said('Betrug', 'Er steht wegen Betrug vor Gericht.')).toBe('der Betrug');
    expect(await said('Zahlen', 'Die Zahlen sind gestiegen.')).toBe('die Zahl');
    expect(await said('Lager', 'Das Lager sieht leer aus.')).toBe('das Lager');
    // The capital of a first word says nothing.
    expect(await said('Gegen', 'Gegen ihn wird ermittelt.')).toBe('gegen');
    expect(await said('Forscher', 'Forscher warnen davor.')).toBe('der Forscher');
  });

  const vote = 'Der Vorschlag stößt zwar auf breite Zustimmung, lässt aber entscheidende Fragen offen.';

  it('is a noun and no verb when it has a capital inside the sentence', async () => {
    for (const s of [vote, 'Er stellt viele Fragen.', 'Gibt es Fragen?', 'Habt ihr Fragen?', 'Das ist ein Thema, das Fragen aufwirft.', 'Das sind alles Fragen, die offen bleiben.', 'Seine ständigen Fragen nerven.'])
      expect(await said('Fragen', s), s).toBe('die Frage');
    expect(await zh('Fragen', vote)).toContain('問題');
    expect(await said('Folgen', 'Der Streik hat schwere Folgen.')).toBe('die Folge');
    expect(await said('Sorgen', 'Sie macht sich Sorgen.')).toBe('die Sorge');
    // The noun is only in the dictionary; its own plural before the dative of das Deck.
    expect(await said('Decken', 'Wir brauchen Decken.')).toBe('die Decke');
    // The verb with its small letter, and where a capital says nothing.
    expect(await said('fragen', 'Wir fragen den Lehrer.')).toBe('fragen');
    expect(await said('Fragen', 'Fragen kostet nichts.')).toBe('fragen');
  });

  it('is the verb when that was made into a noun', async () => {
    for (const s of ['Das Fragen fällt ihm schwer.', 'Das ständige Fragen nervt.', 'Beim Fragen wurde er rot.', 'Nach langem Fragen fand er den Weg.'])
      expect(await said('Fragen', s), s).toBe('fragen');
    expect(await said('Zahlen', 'Das Zahlen mit Karte ist einfach.')).toBe('das Zahlen');
    expect(await said('Lesen', 'Das Lesen macht Spaß.')).toBe('das Lesen');
    expect(await said('Lesen', 'Beim Lesen schlief er ein.')).toBe('das Lesen');
    // Nouns of their own after the same words.
    expect(await said('Namen', 'Er sprach im Namen der Firma.')).toBe('der Name');
    expect(await said('Glauben', 'Er handelte im Glauben, das Richtige zu tun.')).toBe('der Glaube');
  });

  it('is an adjective before its noun, not the verb with the same letters', async () => {
    for (const s of [vote, 'Es war eine breite Mehrheit.', 'Es gab eine breite gesellschaftliche Debatte.', 'Er will eine breite, offene Debatte.'])
      expect(await said('breite', s), s).toBe('breit');
    expect(await zh('breite', vote)).toContain('寬');
    expect(await said('breiten', 'Der Plan fand einen breiten Konsens.')).toBe('breit');
    expect(await said('laute', 'Er mag laute Musik.')).toBe('laut');
    expect(await said('leeren', 'Wir sammeln die leeren Flaschen.')).toBe('leer');
    // Verbs, and an adverb, before a noun.
    expect(await said('breite', 'Ich breite Decken über das Sofa.')).toBe('breiten');
    expect(await said('breiten', 'Sie breiten die Decke aus.')).toBe('ausbreiten');
    expect(await said('leeren', 'Wir leeren Flaschen.')).toBe('leeren');
    expect(await said('plane', 'Der Konzern plane Entlassungen.')).toBe('planen');
    expect(await said('lieben', 'Alle lieben Musik.')).toBe('lieben');
    expect(await said('lieber', 'Ich trinke lieber Tee.')).toBe('gern');
  });

  it('is one verb with its prefix at the end of the clause, whichever part is tapped', async () => {
    const s = 'Die Regierung kündigt neue Maßnahmen an.';
    expect(await said('kündigt', s)).toBe('ankündigen');
    expect(await said('an', s)).toBe('ankündigen');
    // A verb only the dictionary has, and a clause that goes on.
    expect(await said('schlief', 'Er schlief sofort ein und träumte.')).toBe('einschlafen');
    expect(await said('ein', 'Er schlief sofort ein und träumte.')).toBe('einschlafen');
    // Before its noun it is a preposition.
    expect(await said('an', 'Sie nimmt an der Sitzung teil.')).toBe('an');
    expect(await said('nimmt', 'Sie nimmt an der Sitzung teil.')).toBe('teilnehmen');
  });

  it('is explained as what it does there when it is a small word', async () => {
    const s = 'Eine Firma will ihre Preise im Mai senken und seine Kunden informieren sich.';
    expect(await zh('Eine', s)).toContain('一個');
    expect(await zh('will', s)).toContain('想要');
    expect(await zh('seine', s)).toContain('他的');
    expect(await zh('im', s)).toContain('在…裡');
    expect(await zh('sich', s)).toContain('自己');
    expect(await zh('Bitte', 'Bitte rufen Sie mich an.')).toContain('請');
    expect(await said('Bitte', 'Ich habe eine Bitte.')).toBe('die Bitte');
  });

  it('is known when speech has shortened it, and particles are not what the dictionary says first', async () => {
    expect(await said('Haste', 'Haste mal Feuer?')).toBe('hast du');
    expect(await said('mitm', 'Ich fahr mitm Rad.')).toBe('mit dem');
    expect(await said("gibt's", "Das gibt's doch nicht!")).toBe('gibt es');
    // The apostrophe is not part of what is tapped; ne? is another word.
    expect(await said('ne', "Hast du 'ne Idee?")).toBe('eine');
    expect(await zh('ne', 'Du kommst auch, ne?')).toContain('對吧');
    expect(await zh('halt', 'So ist er halt.')).toContain('就是這樣');
    expect(await said('Weiß', 'Weiß ich nicht.')).toBe('wissen');
  });

  it('is a connector where it stands as one', async () => {
    expect(await zh('hingegen', 'Im Osten hingegen steigen die Mieten.')).toBe(connectorOf('hingegen')!.gloss);
    expect(await said('Mangels', 'Mangels Beweisen wurde er freigesprochen.')).toBe('mangels');
    expect(await said('jenseits', 'Das Dorf liegt jenseits der Grenze.')).toBe('jenseits');
    const laut = connectorEntry(connectorOf('laut')!).gloss;
    for (const s of ['Es gab laut Polizei keine Verletzten.', 'Es gab laut einem Bericht keine Verletzten.']) expect(await zh('laut', s), s).toBe(laut);
    for (const s of ['Er spricht laut.', 'Die Musik ist sehr laut und schnell.']) expect(await zh('laut', s), s).not.toBe(laut);
    // A noun, an adjective.
    expect(await said('Dank', 'Vielen Dank für alles.')).toBe('der Dank');
    expect(await said('halber', 'Es dauert ein halber Tag.')).toBe('halb');
    expect(await said('jedoch', 'Er kam jedoch zu spät.')).toBe('jedoch');
  });

  it('is reflexive only beside a pronoun, and names the other words it could be', async () => {
    expect(await said('entscheidet', 'Das Gericht entscheidet morgen.')).toBe('entscheiden');
    const both = (await germanWordIn('gestanden', 'Er hat die Tat gestanden.'))!;
    expect([both.word, ...both.others].map((w) => w.text).sort()).toEqual(['gestehen', 'stehen']);
  });

  it('makes a card of the dictionary form, with the sentence, its Chinese and the form in it', async () => {
    const context = 'Es geschah am helllichten Tag.';
    const { word } = (await germanWordIn('helllichten', context))!;
    expect(draftCard(german, { ...word, form: 'helllichten', context, translation: '事情發生在光天化日之下。' })).toMatchObject({
      word: 'helllichten', lemma: 'helllicht', sentence: context, translation: '事情發生在光天化日之下。', meaning: word.gloss,
    });
    // The same card as one made from the lists.
    const listed = (await germanWordIn('Maßnahmen'))!.word;
    expect(draftCard(german, listed)).toMatchObject({ lemma: 'Maßnahme', say: 'die Maßnahme' });
  });

  it('almost every word of the site\'s own examples is known', async () => {
    let all = 0;
    const unknown: string[] = [];
    for (const s of new Set(entries().flatMap((e) => (e.ex ? [e.ex.de] : [])))) {
      for (const w of s.match(/\p{L}[\p{L}-]*\p{L}/gu) ?? []) {
        all++;
        if (!(await germanWordIn(w, s))?.word.gloss) unknown.push(w);
      }
    }
    expect(all).toBeGreaterThan(4000);
    expect(new Set(unknown).size, [...new Set(unknown)].join(' ')).toBeLessThan(12);
  });
});

describe('clauses', () => {
  it('end with a prefix or before und, als…', () => {
    expect(clauseEnds('Er ruft an und fragt, ob sie mitkommt.').map((c) => c.prefix)).toEqual(['an', 'fragt', 'mitkommt']);
    expect(clauseEnds('Das sieht besser aus als gestern.').map((c) => c.prefix)).toEqual(['aus', 'gestern']);
    expect(pick('nimmt', undefined, 'Sie nimmt an der Sitzung teil.')?.w.text).toBe('teilnehmen');
  });
  it('know which capital belongs to the sentence', () => {
    expect(beginsSentence('Kosten sparen', 'Kosten')).toBe(true);
    expect(beginsSentence('Er sagte: „Gegen wen?“', 'Gegen')).toBe(true);
    expect(beginsSentence('Die Kosten steigen.', 'Kosten')).toBe(false);
  });
});
