import { createEspeak } from '@spelling-creator/spellophone/node';
import { describe, expect, it } from 'vitest';
import { clausesOf, numbersOf, symbolsOf } from './phonemes';
import type { PiperLang } from './voices';

const espeak = await createEspeak({ languages: ['de', 'ko'] });
const read = (text: string, lang: PiperLang = 'de') => numbersOf(text, (c) => espeak.phonemes(c, { voice: lang }), lang).map(symbolsOf);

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

  it.each([
    ['세 시에 만나요.', ['^sˈe sˈiʲemˈɐnnɐjˌo.$']],
    ['가을 단풍이 알록달록하게 물들었어요.', ['^ɡɐˈɯɫ dˈɐnphuŋˌiʲ ɐlˈoqt-ɐlˌokhɐqˌemˈuɫdɯɾˌʌs-ʌjˌo.$']],
    ['비가 와요. 근데 우사니 업써요.', ['^pˈiqɐ wˈɐjo.$', '^ɡˈɯnde usˈɐniʲ ˈʌps-ʌjˌo.$']],
  ])('%s', (text, sounds) => { expect(read(text, 'ko')).toEqual(sounds); });

  it('starts, ends and fills up as Piper does', () => {
    const [ja] = numbersOf('Ja!', () => 'jˈɑː', 'de');
    expect(ja).toEqual([1, 0, 22, 0, 120, 0, 51, 0, 122, 0, 4, 0, 2]);
  });

  it('is nothing for a text without words', () => { expect(read(' – … „“')).toEqual([]); });
});

it('does not cut inside numbers and words', () => {
  expect(clausesOf('Die Bürger:innen zahlen 2,4 Prozent, sagt er').map((c) => c.text)).toEqual(['Die Bürger:innen zahlen 2,4 Prozent', 'sagt er']);
  expect(clausesOf('Überschrift\nText').map((c) => [c.text, c.mark, c.last])).toEqual([['Überschrift', '.', true], ['Text', '', true]]);
});
