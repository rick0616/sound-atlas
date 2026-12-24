import { describe, expect, it } from 'vitest';
import { analyzeGerman, germanIpa } from './pronounce';
import { RULES_DE } from './rules';
import { allWords } from './allWords';

const ipa = (s: string) => analyzeGerman(s).output;

/** [word, IPA] per rule. */
const cases: Record<string, [string, string][]> = {
  letters: [['Sonne', 'ˈzɔnə'], ['Vase', 'ˈvaːzə'], ['Vater', 'ˈfaːtɐ'], ['Wasser', 'ˈvasɐ'], ['Zeit', 'tsaɪ̯t'], ['Quelle', 'ˈkvɛlə'], ['Häuser', 'ˈhɔʏ̯zɐ'], ['Freund', 'fʁɔʏ̯nt']],
  vowelLength: [['Tag', 'taːk'], ['Tage', 'ˈtaːɡə'], ['Stadt', 'ʃtat'], ['sehen', 'ˈzeːən'], ['Boot', 'boːt'], ['Bett', 'bɛt'], ['Fuß', 'fuːs'], ['Fluss', 'flʊs'], ['Mond', 'moːnt'], ['Liebe', 'ˈliːbə'], ['Adler', 'ˈaːdlɐ'], ['regnen', 'ˈʁeːɡnən'], ['nächste', 'ˈnɛːçstə']],
  schwa: [['Name', 'ˈnaːmə'], ['bekommen', 'bəˈkɔmən'], ['gegangen', 'ɡəˈɡaŋən'], ['Apfel', 'ˈapfəl']],
  r: [['Lehrer', 'ˈleːʁɐ'], ['Tür', 'tyːɐ̯'], ['Uhr', 'uːɐ̯'], ['Herz', 'hɛʁts'], ['verstehen', 'fɛɐ̯ˈʃteːən'], ['Erde', 'ˈeːɐ̯də']],
  devoicing: [['Hund', 'hʊnt'], ['Hunde', 'ˈhʊndə'], ['Kind', 'kɪnt'], ['Kinder', 'ˈkɪndɐ'], ['lebt', 'leːpt'], ['Erlebnis', 'ɛɐ̯ˈleːpnɪs'], ['Mädchen', 'ˈmɛːtçən']],
  ichAch: [['Buch', 'buːx'], ['Bücher', 'ˈbyːçɐ'], ['Nacht', 'naxt'], ['Milch', 'mɪlç'], ['Kirche', 'ˈkɪʁçə'], ['Kuchen', 'ˈkuːxən'], ['sechs', 'zɛks'], ['wachsen', 'ˈvaksən'], ['höchste', 'ˈhøːçstə'], ['brachte', 'ˈbʁaxtə']],
  ig: [['König', 'ˈkøːnɪç'], ['Könige', 'ˈkøːnɪɡə'], ['königlich', 'ˈkøːnɪklɪç'], ['wichtig', 'ˈvɪçtɪç'], ['übrig', 'ˈyːbʁɪç']],
  spSt: [['Spiel', 'ʃpiːl'], ['Straße', 'ˈʃtʁaːsə'], ['Fenster', 'ˈfɛnstɐ'], ['bestellen', 'bəˈʃtɛlən'], ['Hauptstadt', 'ˈhaʊ̯ptˌʃtat']],
  glottal: [['bearbeiten', 'bəˈʔaʁbaɪ̯tən'], ['beobachten', 'bəˈʔoːbaxtən'], ['Verein', 'fɛɐ̯ˈʔaɪ̯n'], ['Handarbeit', 'ˈhantˌʔaʁbaɪ̯t']],
  stress: [
    ['ankommen', 'ˈanˌkɔmən'], ['angekommen', 'ˈanɡəˌkɔmən'], ['anzukommen', 'ˈantsuːˌkɔmən'], ['vorbereiten', 'ˈfoːɐ̯bəˌʁaɪ̯tən'],
    ['Haustür', 'ˈhaʊ̯sˌtyːɐ̯'], ['Unglück', 'ˈʊnɡlʏk'], ['Freundlichkeit', 'ˈfʁɔʏ̯ntlɪçkaɪ̯t'], ['zuverlässig', 'ˈtsuːfɛɐ̯ˌlɛsɪç'],
    ['überrascht', 'yːbɐˈʁaʃt'], ['Überfall', 'ˈyːbɐˌfal'], ['zurückkommen', 'tsuˈʁʏkˌkɔmən'], ['Kopfschmerzen', 'ˈkɔpfˌʃmɛʁtsən'],
  ],
  loanwords: [
    ['Universität', 'univɛʁziˈtɛːt'], ['Information', 'ɪnfɔʁmaˈtsi̯oːn'], ['studieren', 'ʃtuˈdiːʁən'], ['Musik', 'muˈziːk'],
    ['Polizei', 'poliˈtsaɪ̯'], ['Bäckerei', 'bɛkəˈʁaɪ̯'], ['Patient', 'paˈtsi̯ɛnt'], ['Tourist', 'tuˈʁɪst'], ['Emigrant', 'emiˈɡʁant'],
    ['elektrisch', 'eˈlɛktʁɪʃ'], ['fantastisch', 'fanˈtastɪʃ'], ['politisch', 'poˈliːtɪʃ'], ['funktionsfähig', 'fʊŋkˈtsi̯oːnsˌfɛːɪç'],
    ['geistig', 'ˈɡaɪ̯stɪç'], ['Auto', 'ˈaʊ̯to'],
  ],
};

describe('German pronunciation', () => {
  for (const [name, pairs] of Object.entries(cases)) {
    it(name, () => {
      for (const [w, expected] of pairs) expect(ipa(w), w).toBe(expected);
    });
  }

  it('reads two-way prefixes by the + and | marks', () => {
    expect(ipa('über|setzen')).toBe('ˈyːbɐˌzɛtsən');
    expect(ipa('über+setzen')).toBe('yːbɐˈzɛtsən');
    expect(ipa('übersetzen')).toBe('yːbɐˈzɛtsən');
    expect(analyzeGerman('umfahren').notes.join('')).toContain('2 種讀法');
  });

  it('reads function words and the noun der Weg apart from weg', () => {
    expect(ipa('Ich verstehe das nicht.')).toBe('ɪç fɛɐ̯ˈʃteːə das nɪçt');
    expect(ipa('Der Weg ist weg.')).toBe('deːɐ̯ veːk ɪst vɛk');
    expect(ipa('darauf')).toBe('daˈʁaʊ̯f');
  });

  it('flags words outside the word lists', () => {
    expect(analyzeGerman('Tag').notes.some((n) => n.includes('不在詞庫'))).toBe(false);
    expect(analyzeGerman('Blumenkohlsuppe').notes.some((n) => n.includes('不在詞庫'))).toBe(true);
    expect(analyzeGerman('').notes).toEqual(['請輸入德文。']);
  });

  it('records the rule behind each change', () => {
    const steps = analyzeGerman('Tag').steps;
    expect(steps).toEqual(expect.arrayContaining([
      expect.objectContaining({ ruleId: 'final-devoicing', after: '[k]' }),
      expect.objectContaining({ ruleId: 'vowel-length', after: '[aː]' }),
    ]));
    expect(analyzeGerman('ankommen').steps).toContainEqual(expect.objectContaining({ ruleId: 'stress', before: 'an|komm' }));
  });

  it('every rule id used by the engine has teaching content', () => {
    const ids = new Set(RULES_DE.map((r) => r.id));
    for (const pairs of Object.values(cases)) {
      for (const [w] of pairs) for (const s of analyzeGerman(w).steps) expect(ids.has(s.ruleId), s.ruleId).toBe(true);
    }
  });

  it('every rule example matches the engine', () => {
    for (const r of RULES_DE.filter((r) => r.automatic)) {
      for (const ex of r.examples.filter((e) => !e.note?.startsWith('!'))) {
        expect(ipa(ex.text), `${r.id}: ${ex.text}`).toBe(ex.pron);
        expect(analyzeGerman(ex.text).steps.some((s) => s.ruleId === r.id), `${r.id}: ${ex.text} does not use the rule`).toBe(true);
      }
      for (const ex of r.examples.filter((e) => e.note?.startsWith('!'))) expect(ipa(ex.text), `${r.id}: ${ex.text}`).toBe(ex.pron);
    }
  });

  it('reads every listed word with stress marks only on words of two syllables or more', () => {
    for (const w of allWords()) {
      const out = germanIpa(w.text);
      expect(out, w.text).toMatch(/^[^\s]+$/);
      const syllables = (out.match(/aɪ̯|aʊ̯|ɔʏ̯|[aɛeiɪoɔuʊyʏøœəɐɑ](?!\u032F)/g) ?? []).length;
      if (syllables < 2) expect(out, w.text).not.toMatch(/[ˈˌ]/);
      else expect(out, w.text).toMatch(/ˈ/);
    }
  });

  it('reads news words whose prefix or linking -s- hides inside a longer piece', () => {
    const cases: Record<string, string> = {
      Führungskraft: 'ˈfyːʁʊŋsˌkʁaft', Berufserfahrung: 'bəˈʁuːfsʔɛɐ̯ˌfaːʁʊŋ', Rechtsstaat: 'ˈʁɛçtsˌʃtaːt',
      Staatsanwaltschaft: 'ˈʃtaːtsˌʔanvaltʃaft', Verletzung: 'fɛɐ̯ˈlɛtsʊŋ', Gewinn: 'ɡəˈvɪn', Zwischenfall: 'ˈtsvɪʃənˌfal',
      überraschend: 'yːbɐˈʁaʃənt', umfassend: 'ʊmˈfasənt', umgehend: 'ˈʊmˌɡeːənt', bevorstehen: 'bəˈfoːɐ̯ˌʃteːən',
    };
    for (const [w, ipa] of Object.entries(cases)) expect(germanIpa(w), w).toBe(ipa);
  });
});

describe('abbreviations', () => {
  it('are spelled out, unless they are read as a word', () => {
    const ipa = (w: string) => analyzeGerman(w).output;
    expect(ipa('EU')).toBe('eːˈʔuː');
    expect(ipa('USA')).toBe('uːʔɛsˈʔaː');
    expect(ipa('SPD')).toBe('ɛspeːˈdeː');
    expect(ipa('US-Präsident')).toMatch(/^uːˈʔɛs pʁ/);
    expect(ipa('NATO')).toBe('ˈnaːto');
    // Words in capitals stay words.
    for (const w of ['TAG', 'WEG', 'DIE', 'HAUS']) expect(ipa(w), w).toBe(ipa(w === 'DIE' ? 'die' : w[0] + w.slice(1).toLowerCase()));
  });
});
