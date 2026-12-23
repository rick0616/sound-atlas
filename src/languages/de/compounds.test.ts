import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { partsLine, readPartsLine } from './breakdown';
import { HYPHENATED, cheapestCut, cutCompound, knownWord, newWord } from './compounds';
import { entriesOf, lemmasFor, parseDeDict, setDeDictLoader, type DeDict } from './dict';
import { germanDictionary } from './dictionary';

const read = (f: string) => readFileSync(`public/data/${f}`, 'utf8');
const FILES: [string, string] = [read('de-dict.tsv'), read('de-forms.tsv')];
let d: DeDict;
beforeAll(() => {
  d = parseDeDict(...FILES);
  setDeDictLoader(async () => FILES);
});

const cut = (w: string) => cutCompound(d, w)?.words.map((x) => x.lemma + (x.link && x.link !== '-' ? `+${x.link}` : '') + (x.ending ? `+${x.ending}` : '')).join(' ');

describe('words the dictionary lacks', () => {
  it('are cut into words it has', () => {
    const want: Record<string, string> = {
      Haushaltsplanung: 'Haushalt+s Planung', Bundesnetzagentur: 'Bund+es Netz Agentur', Medienkonzern: 'Medium Konzern', Rentenpolitik: 'Rente+n Politik',
      Impfempfehlung: 'impfen Empfehlung', Verteidigungsministerin: 'Verteidigungsminister+in', Kulturschaffende: 'Kultur schaffen+e', Energiesparen: 'Energie sparen',
      Vorsaison: 'vor- Saison', Mindeststeuer: 'mindest- Steuer', Flüchtlingsheim: 'Flüchtling+s Heim', rechtsnational: 'rechts national', ideologiefrei: 'Ideologie frei', Beratungsfirma: 'Beratung+s Firma',
    };
    for (const [w, c] of Object.entries(want)) {
      expect(lemmasFor(d, w), `${w} is new`).toEqual([]);
      expect(cut(w), w).toBe(c);
    }
  });

  it('keep the joints and words of the compounds the dictionary explains', () => {
    // Each compound hidden from the splitter, which then has to find what the etymology says.
    let [same, all] = [0, 0];
    const at = (texts: string[]) => texts.reduce<number[]>((k, t) => [...k, (k.at(-1) ?? 0) + t.length], []).slice(0, -1);
    for (const e of d.entries.filter((_, k) => k % 6 === 0)) {
      if (e.pos !== '名詞' || e.pieces.length < 2 || /-./.test(e.lemma) || e.pieces.some((p) => (p.startsWith('-') && !p.endsWith('-')) || /^[a-zäöü]/.test(p))) continue;
      const c = cheapestCut(d, e.lemma, e.lemma);
      all++;
      const got = c && at(c.words.flatMap((w) => [w.spelled + (w.ending ?? ''), ...(w.link ? [w.link] : [])]));
      if (at(e.pieces.map((p) => p.replace(/^-|-$/g, '').split('=')[0])).every((x) => got?.includes(x))) same++;
    }
    expect(all).toBeGreaterThan(600);
    expect(same / all).toBeGreaterThan(0.93);
  });

  it('take gender and plural from the last word, and lead back from inflected forms', () => {
    const w = newWord(d, 'Haushaltsplanungen')!;
    expect(w.entry).toMatchObject({ lemma: 'Haushaltsplanung', genders: ['f'], plural: ['Haushaltsplanungen'] });
    expect(w).toMatchObject({ head: 'Planung', literal: '預算＋規劃' });
    expect(newWord(d, 'Firmengründern')!.entry.lemma).toBe('Firmengründer');
    expect(newWord(d, 'Energiesparen')!.entry).toMatchObject({ lemma: 'Energiesparen', genders: ['n'], plural: ['-'] });
    // der Projektleiter, not the ladder.
    expect(newWord(d, 'Projektleiter')!.entry.genders[0]).toBe('m');
    expect(newWord(d, 'einzukassieren')!.entry.lemma).toBe('einkassieren');
  });

  it('show whole words first, then the smallest pieces, in the spelling of the word', () => {
    for (const x of ['Haushaltsplanung', 'Sicherheitsbehörde', 'Verteidigungsministerin', 'US-Notenbank', 'Atomkraftwerksbetreiber']) {
      const w = newWord(d, x)!;
      const text = x.toLowerCase().replace(/-/g, '');
      for (const parts of [w.words, w.parts]) expect(parts.map((p) => p.text).join('').toLowerCase()).toBe(text);
      expect(w.parts.length, x).toBeGreaterThan(w.words.length);
      expect(w.parts.every((p) => p.gloss), x).toBe(true);
    }
  });

  it('with a hyphen: names and abbreviations have a meaning, or none is made up', () => {
    expect(newWord(d, 'US-Notenbank')).toMatchObject({ literal: '美國＋央行', entry: { lemma: 'US-Notenbank', genders: ['f'], plural: ['US-Notenbanken'] } });
    expect(newWord(d, 'Sieben-Tage-Inzidenz')!.literal).toBe('七＋日子＋發生率');
    expect(newWord(d, 'Grünen-Politikerin')!.literal).toBe('綠黨＋女政治人物');
    expect(newWord(d, 'Bitkom-Präsident')!.words[0]).toMatchObject({ text: 'Bitkom', gloss: '（專有名詞）' });
    for (const [w, gloss] of Object.entries(HYPHENATED)) expect(gloss, w).toMatch(/\p{Script=Han}|^USB$|^Delta|^BSW/u);
  });

  it('are left alone when nothing fits: names, foreign words, words that are there', () => {
    for (const w of ['Habeck', 'Selenskyj', 'Klingbeil', 'Netanyahu', 'Portland', 'Zimmermann', 'Frank-Walter', 'Karrenbauer', 'xyzzy', 'Government']) expect(newWord(d, w), w).toBeNull();
    for (const w of ['Haushalt', 'Regierungserklärung', 'Ukraine', 'Lauterbach']) expect(newWord(d, w), w).toBeNull();
  });
});

describe('words the dictionary has without their pieces', () => {
  it('are cut the same way, but not where the history says otherwise', () => {
    expect(entriesOf(d, 'Regierungssprecher')[0].pieces).toEqual([]);
    expect(knownWord(d, 'Regierungssprecher')).toMatchObject({ literal: '政府＋發言人' });
    for (const w of ['Beispiel', 'Urlaub', 'Lauterbach', 'Reisende', 'Verbrauch']) expect(knownWord(d, w), w).toBeNull();
  });
});

describe('dictionary and cards', () => {
  it('says that it is a guess and keeps the pieces for the card', async () => {
    const x = await germanDictionary('Haushaltsplanungen');
    expect(x).toMatchObject({ lemma: 'Haushaltsplanung', say: 'die Haushaltsplanung', gloss: '字面：預算＋規劃', pos: ['名詞'] });
    expect(x.originLabel).toContain('推測');
    expect(x.facts![0].text).toBe('die Haushaltsplanung · der Haushaltsplanung · die Haushaltsplanungen');
    expect(x.warnings.join()).toContain('變化形');
    expect(readPartsLine(x.built!)!.map((p) => p.text)).toEqual(['haushalt', 'planung']);
    expect((await germanDictionary('Regierungssprecher')).built).toContain('政府');
  });

  it('gives every piece back from the card line', () => {
    for (const w of ['US-Notenbank', 'E-Ladesäule', 'Kulturschaffende', 'Vorsaison', 'Grünen-Politikerin', 'Bitkom-Präsident']) {
      const { words } = newWord(d, w)!;
      expect(readPartsLine(partsLine(words))?.map((p) => p.text), w).toEqual(words.filter((p) => p.kind !== 'link').map((p) => p.text));
    }
  });
});

describe('inflected forms no list names', () => {
  it('are read by their ending', () => {
    const want: Record<string, string> = {
      ukrainischen: 'ukrainisch', gestiegenen: 'gestiegen', Russlands: 'Russland', Anlegern: 'Anleger', parlamentarischer: 'parlamentarisch', Möglicherweise: 'möglicherweise',
    };
    for (const [form, lemma] of Object.entries(want)) expect(lemmasFor(d, form), form).toContain(lemma);
    for (const w of ['Program', 'Question', 'Klingbeil']) expect(lemmasFor(d, w), w).toEqual([]);
  });
});
