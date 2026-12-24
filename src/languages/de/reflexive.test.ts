import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { cardKey, draftCard } from '../../core/cards';
import { german } from '.';
import { entries } from './breakdown';
import { entriesOf, loadDeDict, setDeDictLoader } from './dict';
import { germanWordIn } from './inText';
import { deMore } from './more';
import { REFLEXIVE, withSich } from './reflexive';

const file = (f: string) => readFileSync(`public/data/${f}`, 'utf8');
beforeAll(() => {
  setDeDictLoader(async () => [file('de-dict.tsv'), file('de-forms.tsv')]);
  deMore.setLoader(async () => file('de-more.tsv'));
});

const said = async (form: string, sentence: string) => { const w = (await germanWordIn(form, sentence))?.word; return w && (w.say ?? w.text); };

describe('a verb with sich', () => {
  const flood = 'In den südamerikanischen Flutgebieten zeichnet sich keine Entspannung ab. Vielerorts werden weitere Regenfälle erwartet.';

  it('means what it means with sich, and the plain verb is named as well', async () => {
    for (const form of ['zeichnet', 'ab']) {
      const { word, others } = (await germanWordIn(form, flood))!;
      expect([word.text, word.say], form).toEqual(['abzeichnen', 'sich abzeichnen']);
      expect(word.gloss).toContain('看得出來');
      expect(others[0]).toMatchObject({ text: 'abzeichnen', gloss: expect.stringContaining('畫') });
    }
    expect((await germanWordIn('zeichnet', 'Er zeichnet das Bild ab.'))!.word.say ?? 'abzeichnen').toBe('abzeichnen');
  });

  it('is found wherever its sich is', async () => {
    for (const [form, sentence, verb] of [
      ['trafen', 'Die Delegationen trafen sich in Genf.', 'treffen'],
      ['treffen', 'Wir treffen uns um acht.', 'treffen'],
      ['abgezeichnet', 'Die Krise hat sich in Berlin und Hamburg abgezeichnet.', 'abzeichnen'],
      ['beruhigt', 'Die Lage hat sich, so die Polizei, beruhigt.', 'beruhigen'],
      ['Beruhige', 'Beruhige dich, es ist nichts.', 'beruhigen'],
      ['leisten', 'Das kann ich mir nicht leisten.', 'leisten'],
      ['bewegt', 'Die Erde bewegt sich um die Sonne.', 'bewegen'],
      ['unterscheiden', 'Die Modelle unterscheiden sich im Preis.', 'unterscheiden'],
      ['schützen', 'Er tut alles, um sich zu schützen.', 'schützen'],
      ['lässt', 'Das lässt sich nicht ändern.', 'lassen'],
    ]) expect(await said(form, sentence), sentence).toBe(`sich ${verb}`);
  });

  it('is the plain verb when the sich is of another one', async () => {
    for (const [form, sentence, verb] of [
      ['zeichnet', 'Er freut sich und zeichnet das Bild ab.', 'abzeichnen'],
      ['zog', 'Sie zog alle Blicke auf sich.', 'ziehen'],
      ['öffnen', 'Die Tür lässt sich nicht öffnen.', 'öffnen'],
      ['trifft', 'Er trifft mich morgen.', 'treffen'],
      ['fragen', 'Wir fragen euch.', 'fragen'],
      ['legte', 'Mit Schwung legte sie sich die Stola über.', 'überlegen'],
    ]) expect(await said(form, sentence), sentence).not.toBe(`sich ${verb}`);
    expect(await said('niedergeschlagen', 'Er fühlt sich niedergeschlagen.')).toBe('niedergeschlagen');
    expect(await said('verbreiteten', 'Dabei handelt es sich um einen weit verbreiteten Irrtum.')).not.toBe('sich verbreiten');
  });

  it('makes a card of its own', async () => {
    const { word, others } = (await germanWordIn('zeichnet', flood))!;
    const [sich, plain] = [word, others[0]].map((w) => draftCard(german, w));
    expect([sich.say, sich.meaning]).toEqual(['sich abzeichnen', word.gloss]);
    expect(cardKey(sich)).not.toBe(cardKey(plain));
    // Of a verb the site has: not the meaning of the plain one.
    const meet = (await germanWordIn('treffen', 'Wir treffen uns um acht.'))!.word;
    expect(draftCard(german, meet)).toMatchObject({ say: 'sich treffen', meaning: REFLEXIVE.get('treffen') });
  });
});

describe('the verbs with sich', () => {
  it('are verbs of the dictionary, with English, and not in the word lists with sich already', async () => {
    const d = await loadDeDict();
    const listed = new Set(entries().filter((e) => e.w.refl).map((e) => e.w.text));
    expect(REFLEXIVE.size).toBeGreaterThan(400);
    for (const [lemma, gloss] of REFLEXIVE) {
      expect(gloss, lemma).toMatch(/\p{Script=Han}/u);
      expect(entriesOf(d, lemma).some((e) => e.pos === '動詞'), lemma).toBe(true);
      expect(withSich(d, lemma)?.en, lemma).toMatch(/^[a-z(][^[\]()”]*(?:\([^()]*\)[^()]*)*$/);
      expect(listed.has(lemma), lemma).toBe(false);
    }
  });
});
