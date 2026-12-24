import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadDeDict, setDeDictLoader } from './dict';
import { germanWordIn } from './inText';
import { deMore } from './more';
import { auxiliaryOf, verbsIn } from './participle';

const file = (f: string) => readFileSync(`public/data/${f}`, 'utf8');
beforeAll(() => {
  setDeDictLoader(async () => [file('de-dict.tsv'), file('de-forms.tsv')]);
  deMore.setLoader(async () => file('de-more.tsv'));
});

const lemma = async (form: string, sentence: string) => (await germanWordIn(form, sentence))?.word.text;

describe('a participle in a sentence', () => {
  const city = 'Kinshasa war einst ein Fischerdorf am Ufer des Flusses Kongo und ist inzwischen zu einer der größten Städte Afrikas herangewachsen. Die Bevölkerung umfasst heute mehr als 15 Millionen Menschen.';

  it('is its verb, and the adjective is named as well', async () => {
    const { word, others } = (await germanWordIn('herangewachsen', city))!;
    expect([word.text, word.gloss]).toEqual(['heranwachsen', '成長']);
    expect(others.map((w) => w.text)).toEqual(['herangewachsen']);
  });

  it('is the verb of a perfect and of a passive, wherever the auxiliary is', async () => {
    for (const [form, sentence, verb] of [
      ['gewonnen', 'Das Team hat das Halbfinale gewonnen und fährt nach Berlin.', 'gewinnen'],
      ['abgesagt', 'Das Konzert wurde wegen des Regens abgesagt.', 'absagen'],
      ['verletzt', 'Bei dem Unfall wurden vier Menschen verletzt.', 'verletzen'],
      ['Verletzt', 'Verletzt wurde niemand.', 'verletzen'],
      ['verletzt', 'Er ist schwer verletzt worden.', 'verletzen'],
      ['angewendet', 'Die Regel muss angewendet werden.', 'anwenden'],
      ['genannt', 'Er hasst es, ein Feigling genannt zu werden.', 'nennen'],
      ['verschwunden', 'Es ist kein Zufall, dass die Daten verschwunden sind.', 'verschwinden'],
      ['verkauft', 'Er hat das Haus, das er geerbt hatte, verkauft.', 'verkaufen'],
      // Which verb it is, the auxiliary tells.
      ['gefallen', 'Der Ölpreis ist auf unter 30 Dollar gefallen.', 'fallen'],
      ['gefallen', 'Der Film hat mir gefallen.', 'gefallen'],
    ]) expect(await lemma(form, sentence), sentence).toBe(verb);
  });

  it('is an adjective where it says how something is', async () => {
    const d = await loadDeDict();
    for (const [form, sentence] of [
      ['ausgezeichnet', 'Das Essen hat ausgezeichnet geschmeckt.'],
      ['ausgezeichnet', 'Das Essen ist ausgezeichnet.'],
      ['verzweifelt', 'Er hat verzweifelt nach ihr gesucht.'],
      ['überzeugt', 'Ich bin davon überzeugt.'],
      ['verheiratet', 'Er ist 50, verheiratet und hat zwei Kinder.'],
      ['bekannt', 'Der Vorfall wurde erst gestern bekannt.'],
      ['erwachsen', 'Seine Kinder sind schon erwachsen.'],
      ['umgekehrt', 'Bei uns ist es genau umgekehrt.'],
      ['Verletzten', 'Er hat die Verletzten.'],
    ]) expect(verbsIn(d, form, sentence), sentence).toEqual([]);
    expect(await lemma('ausgezeichnet', 'Das Essen ist ausgezeichnet.')).toBe('ausgezeichnet');
    expect(await lemma('bekannt', 'Der Vorfall wurde erst gestern bekannt.')).toBe('bekannt');
  });

  it('belongs to the auxiliary of its own clause', () => {
    expect(auxiliaryOf('entlassen', 'Er ist krank und wurde entlassen.')).toBe('werden');
    expect(auxiliaryOf('verkauft', 'Er sieht sein Haus, bald verkauft, noch einmal.')).toBeUndefined();
    // Sein before it is a pronoun.
    expect(auxiliaryOf('gefunden', 'Sein Hund gefunden!')).toBeUndefined();
  });
});
