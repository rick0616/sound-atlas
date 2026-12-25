import { createEspeak } from '@spelling-creator/spellophone/node';
import { describe, expect, it } from 'vitest';
import { clausesOf, numbersOf, symbolsOf } from './phonemes';

const espeak = await createEspeak({ languages: ['de'] });
const read = (text: string) => numbersOf(text, (c) => espeak.phonemes(c, { voice: 'de' })).map(symbolsOf);

describe('what the voice is given', () => {
  // The right side is what piper-tts 1.9.2 makes of the sentence.
  it.each([
    ['Die unterste Reihe Fenster sollte undurchsichtig sein.', ['^diː ˈʊntˌeːɾstə rˈaɪə fˈɛnstɜ zˌɔltə ˈʊndˌʊɐçzˌɪçtɪç zaɪn.$']],
    ['Es hieß, er sei ein geschwätziger, lärmender Orientale.', ['^ɛs hˈiːs, ɛɾ zˈaɪ aɪn ɡəʃvˈɛtsɪɡɜ, lˈɛɾməndɜ ˌoːrɪʲɛntˈɑːlə.$']],
    ['Das Dorf ist voller Reicher. Das sind alles Mafiosi.', ['^das dˈɔɾf ɪst fˈɔlɜ rˈaɪçɜ.$', '^das zɪnt ˈaləs mˈɑfɪʲˌoːziː.$']],
    ['Warum nicht? Weil es regnet; außerdem ist es kalt.', ['^vɑːrˈʊm nˈɪçt?$', '^vˌaɪl ɛs rˈɛɡnət; ˈaʊsɜdˌeːm ɪst ɛs kˈalt.$']],
    ['Er sagte: "Komm!" und ging.', ['^ɛɾ zˈɑːɡtə: kˈɔm!$', '^ʊnt ɡˈɪŋ.$']],
    ['Das ist – ehrlich gesagt – Unsinn.', ['^das ɪst; ˈeːɾlɪç ɡəzˈɑːkt; ˈʊnzˌɪn.$']],
  ])('%s', (text, sounds) => { expect(read(text)).toEqual(sounds.map((s) => s.normalize('NFD'))); });

  it('starts, ends and fills up as Piper does', () => {
    const [ja] = numbersOf('Ja!', () => 'jˈɑː');
    expect(ja).toEqual([1, 0, 22, 0, 120, 0, 51, 0, 122, 0, 4, 0, 2]);
  });

  it('is nothing for a text without words', () => { expect(read(' – … „“')).toEqual([]); });
});

it('does not cut inside numbers and words', () => {
  expect(clausesOf('Die Bürger:innen zahlen 2,4 Prozent, sagt er').map((c) => c.text)).toEqual(['Die Bürger:innen zahlen 2,4 Prozent', 'sagt er']);
  expect(clausesOf('Überschrift\nText').map((c) => [c.text, c.mark, c.last])).toEqual([['Überschrift', '.', true], ['Text', '', true]]);
});
