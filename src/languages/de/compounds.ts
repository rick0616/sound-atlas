/**
 * Words no list and no dictionary has (Regierungserklärung, EU-Haushaltspolitik),
 * cut into words the dictionary knows. Every way to cut the word is weighed and
 * the cheapest one wins: few words, common words, and joints of the kind the
 * dictionary's own compounds show (Regierung takes -s-, Straße -n-).
 */
import { PREFIX_BY_FORM, SUFFIX_BY_FORM, type Part } from './breakdown';
import { entriesOf, lemmasFor, type DeDict, type DeEntry, type DeGender } from './dict';
import { MORE_PREFIXES, MORE_SUFFIXES } from './dictGlosses';
import { partsWithin, shortGloss } from './dictParts';
import { VERB_PREFIXES } from './prefixes';

export interface CompoundWord {
  /** As written in the compound: schul, länder, regierung; the last word in its dictionary form. */
  spelled: string;
  /** The dictionary's word: Schule, Land, Regierung; verhängen in Verhängung. */
  lemma: string;
  /** Linking sound after it: s in Regierungserklärung. */
  link: string;
  /** Not a word: a prefix (Vize-, Sonder-) or a suffix (-los). */
  affix?: 'pre' | 'suf';
  /** Ending that makes `lemma` the word meant: ung in Verhängung, in in Senatorin, e in Kulturschaffende. */
  ending?: string;
}

export interface Compound {
  /** Dictionary form of the whole: Regierungserklärung for Regierungserklärungen. */
  lemma: string;
  words: CompoundWord[];
  /** What the last word says about the whole: part of speech, gender, plural. */
  head: DeEntry;
  /** Average over the words: under 4.5 as sure as a cut gets. */
  cost: number;
}

const LINKS = ['s', 'es', 'n', 'en', 'e', 'er', 'ens', 'ns'];
/** Nouns with these endings always take -s- before another word. */
const TAKES_S = /(ung|heit|keit|schaft|ion|tät|ling|tum)$/;
const VOWEL = /[aeiouyäöü]/;
/** Feasts, whose name loses its ending: Weihnachtsmarkt, Ostermarsch. */
const FEASTS: Record<string, string> = { weihnacht: 'Weihnachten', oster: 'Ostern', pfingst: 'Pfingsten' };
/** A cut dearer than this per word is a coincidence: Karton is not Kar + Ton. */
const MAX_COST = 5.8;
/** Prefixes nouns and adjectives take; be-, ver- and the like only make verbs. */
const NOUN_PREFIX = new Map(
  [...[...PREFIX_BY_FORM].map(([f, p]) => [f, p.gloss] as const), ...MORE_PREFIXES]
    .filter(([f]) => f.length > 1 && !/^(be|er|ver|ge|ent|emp|zer|de|dis|dr|in|im|all|bi|ana|hex|ob|re|ran|rum|stein|hunde|stock|blitz|die?s|jen|ein|dran|sau|kon|kom|ad|ab|an|um|zu|da|her|hin|bei|weg|los|auto|post)$/.test(f)),
);
/** Suffixes that are written like words; Kontakt + los is not the noun das Los. */
const SUFFIXES = ['bar', 'los', 'haft', 'erweise', 'weise'];
/** Never a word of its own at the end: -schaft, and letters that happen to spell a rare one. */
const NOT_LAST = new Set(['schaft', 'ich', 'ger', 'ara', 'ion', 'ster', 'eck', 'gen', 'ale', 'gram', 'thie', 'rinne', 'eins', 'ries', 'simse', 'graf', 'arier', 'arisch', 'holm', 'hausen', 'burg']);
/** Words that only look like a first piece: Lokalpolitik is not about a pub, er- is no pronoun. */
const NOT_FIRST = new Set(['personal', 'Des', 'so', 'Media', 'er', 'Er', 'ge', 'ver', 'ent', 'zer', 'emp', 'Lokal', 'Radikal', 'Ente', 'Be', 'Gros', 'Sonde', 'Mine', 'Ger', 'Uni', 'Schaff', 'Geg', 'Ass', 'Verb', 'Extrem', 'Hans', 'Sog', 'Lade']);
/** Names in the news that fall apart into words by chance. */
const NAMES = /^(Bachmut|Klingbeil|Buschmann|Hebestreit|Eurostat|Drinhausen|Nieding|Gelbhaar|Lindmeier|Rottweil|Primaries|Rosenergoatom|Eurowings|Rheinmetall|Karrenbauer|Zimmermann|Buchenwald|Euronews|Moderationen|Moderation|Pinterest|Niering|Tristesse|Schönenborn|Wortberg|Windreich|Edersee|Portland|(Rosen|Mann|Hildes|Pforz|Ingel|Rüssels|Sins|Wein|Hocken|Blumen|Müll|Kirch|Berg|Bietig|Oppen|Heiden)heim|[Ii]nfratest)s?$/;
const DIRECTION = new Set(['nord', 'süd', 'ost', 'west', 'zentral', 'mittel', 'nordost', 'nordwest', 'südost', 'südwest']);
const BEFORE_VERB = new Set(VERB_PREFIXES.filter((p) => p.kind !== 'insep').map((p) => p.prefix));

interface Learned {
  /** lemma → joints seen after it. */
  joints: Map<string, Set<string>>;
  /** How many of the dictionary's compounds start or end with the lemma. */
  first: Map<string, number>;
  last: Map<string, number>;
  /** Genders of the compounds that end with it: der Schulleiter, so not the Leiter one climbs. */
  genders: Map<string, Map<DeGender, number>>;
}
const learnedOf = new WeakMap<DeDict, Learned>();
function learn(d: DeDict): Learned {
  const old = learnedOf.get(d);
  if (old) return old;
  const out: Learned = { joints: new Map(), first: new Map(), last: new Map(), genders: new Map() };
  const inc = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1);
  for (const e of d.entries) {
    const words = e.pieces.filter((t) => !t.startsWith('-') && !t.endsWith('-'));
    if (words.length < 2 || e.pieces.at(-1)!.startsWith('-')) continue;
    e.pieces.forEach((t, k) => {
      if (t.startsWith('-') || t.endsWith('-')) return;
      const [spelled, lemma = spelled] = t.split('=');
      const next = e.pieces[k + 1];
      if (!next) {
        const g = out.genders.get(lemma) ?? new Map<DeGender, number>();
        if (e.genders[0]) out.genders.set(lemma, g.set(e.genders[0], (g.get(e.genders[0]) ?? 0) + 1));
        return void inc(out.last, lemma);
      }
      inc(out.first, lemma);
      const joint = /^-.+-$/.test(next) ? next.slice(1, -1) : spelled.toLowerCase() === lemma.toLowerCase() ? '' : `=${spelled.toLowerCase()}`;
      out.joints.set(lemma, (out.joints.get(lemma) ?? new Set()).add(joint));
    });
  }
  learnedOf.set(d, out);
  return out;
}

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const isNoun = (e: DeEntry) => e.pos === '名詞';

/** Rare words cost more, and so do short ones, unless other compounds use them often. */
function wordCost(e: DeEntry, spelled: string, used: number): number {
  // News words are not in the subtitles the ranks come from.
  const rank = Number.isFinite(e.rank) ? Math.min(4, Math.log10(e.rank + 30)) : 4;
  const short = spelled.length <= 3 ? 2.2 : spelled.length === 4 ? 0.8 : 0;
  return 2 + rank * 0.8 + short - Math.min(1.6, Math.log2(1 + used) * 0.5);
}

interface First extends CompoundWord { cost: number }

/** What `s` can be as a word before another one; `start`: it opens the word. */
function firsts(d: DeDict, s: string, start: boolean, rest: string, not?: string): First[] {
  const { joints, first } = learn(d);
  const out: First[] = [];
  const add = (lemma: string, spelled: string, link: string, joint: string, extra: (e: DeEntry) => number | null, seen = 0) => {
    const used = first.get(lemma) ?? 0;
    if (lemma === not || NOT_FIRST.has(lemma) || (spelled.length < 3 && used < 2)) return;
    let best = Infinity;
    for (const e of entriesOf(d, lemma)) {
      if (e.pos === '動詞' && spelled === lemma) continue;
      const x = joints.get(lemma)?.has(joint) && e.pos !== '專有名詞' ? seen : extra(e);
      if (x !== null) best = Math.min(best, wordCost(e, spelled, used) + x);
    }
    if (best < Infinity) out.push({ spelled, lemma, link, cost: best });
  };
  const lower = (t: string) => d.byLower.get(t) ?? [];
  const feminine = (e: DeEntry) => e.genders[0] === 'f';
  if (NOUN_PREFIX.has(s)) out.push({ spelled: s, lemma: `${s}-`, link: '', affix: 'pre', cost: s.length > 3 ? 3 : 3.6 });
  const feast = FEASTS[s.replace(/s$/, '')];
  if (feast) add(feast, s.replace(/s$/, ''), s.endsWith('s') ? 's' : '', '', () => 0);
  // rechtsnational, linksextrem: the side, not das Recht.
  if (/^(rechts|links)$/.test(s) && /^(kons|nat|pop|ext|rad|terr|außen|lib)/.test(rest)) return [{ spelled: s, lemma: s, link: '', cost: 3 }];
  for (const l of lower(s)) add(l, s, '', '', (e) => {
    if (isNoun(e)) return TAKES_S.test(s) ? 3 : feminine(e) && s.endsWith('e') ? 1.5 : 0.3;
    if (e.pos === '專有名詞') return start && s.length > 3 ? 0.3 : null;
    // Personalplanung is about das Personal, not personal.
    if (e.pos === '形容詞') return lower(s).some((n) => n !== l && !NOT_FIRST.has(n) && entriesOf(d, n).some(isNoun)) ? 1.6 : 0.6;
    if (e.pos === '動詞') return null;
    return (start && e.pos === '副詞') || ['介系詞', '數詞'].includes(e.pos) ? 0.8 : null;
  });
  for (const link of LINKS) {
    if (!s.endsWith(link) || s.length - link.length < 2) continue;
    const bare = s.slice(0, -link.length);
    for (const l of lower(bare)) add(l, bare, link, link, (e) => {
      if (!isNoun(e)) return null;
      const plural = e.plural.some((p) => p.toLowerCase() === s);
      // Antragsteller: -steller, not a plate.
      if (link === 's' && /^teller/.test(rest)) return null;
      if (link === 's') return TAKES_S.test(bare) ? 0 : bare.endsWith('e') ? 2.5 : feminine(e) ? 1.2 : 0.4;
      if (link === 'n') return bare.endsWith('e') ? 0 : plural ? 0.8 : null;
      if (link === 'en') return plural || e.weak ? 0.4 : null;
      if (link === 'es') return feminine(e) ? null : 0.8;
      if (link === 'e' || link === 'er') return plural ? (link === 'e' ? 1.4 : 0.6) : null;
      return e.genitive.some((g) => g.toLowerCase() === s) ? 0.6 : null;
    });
  }
  // Schulhaus, Sprachkurs: the -e is dropped; Hilfsmittel, Geschichtsbuch: and -s- put in.
  const dropsE = (e: DeEntry) => (isNoun(e) && feminine(e) && s.length > 3 ? 1 : null);
  for (const l of lower(`${s}e`)) add(l, s, '', `=${s}`, dropsE);
  if (s.endsWith('s')) for (const l of lower(`${s.slice(0, -1)}e`)) add(l, s.slice(0, -1), 's', `=${s.slice(0, -1)}`, (e) => (dropsE(e) ?? null) && 1.5);
  // Länderspiel, Medienkonzern: a plural that is more than the word and an ending.
  for (const l of d.forms.get(capital(s)) ?? []) {
    if (!s.startsWith(l.toLowerCase())) add(l, s, '', `=${s}`, (e) => (e.plural.some((p) => p.toLowerCase() === s) ? 0.4 : null));
  }
  // Wohnzimmer, Sterberate: a verb without its ending.
  for (const [stem, link] of [[s, ''], ...(s.endsWith('e') ? [[s.slice(0, -1), 'e']] : [])]) {
    for (const v of [`${stem}en`, `${stem}n`]) for (const l of lower(v)) add(l, stem, link, `=${stem}`, (e) => (e.pos === '動詞' && stem.length > 3 ? 1.2 : null), 0.5);
  }
  return out;
}

const blank = { genders: [], genitive: [], plural: [], ipa: '', senses: [], etymology: '', pieces: [], weak: false, adjectival: false, separable: false, strong: false, irregular: false, rank: Infinity };
const made = (lemma: string, pos: string, gender?: DeGender, plural?: string): DeEntry => ({
  ...blank, lemma, pos, ...(gender ? { genders: [gender], genitive: [lemma], plural: plural ? [plural] : [] } : {}),
});

interface Last extends CompoundWord {
  cost: number;
  entry: DeEntry;
  /** A verb of its own (einkassieren): only a verb prefix can stand before it. */
  verb?: boolean;
  /** An adjective that is a verb's participle: with ab-, nach- before it, it is the verb's. */
  participle?: boolean;
  /** A country: only Nord-, Ost- and the like can stand before it. */
  name?: boolean;
}

/** What `s` can be as the last word, whatever its ending. */
function lasts(d: DeDict, s: string, noun: boolean, not?: string): Last[] {
  if (NOT_LAST.has(s)) return [];
  const { last, genders } = learn(d);
  const out: Last[] = [];
  const form = noun ? capital(s) : s;
  const lemmas = [...new Set([form, ...lemmasFor(d, form)])];
  // Besucherzahlen: the plural of Zahl, not das Zahlen; but Ministerin is no form of Minister.
  const plural = noun && lemmas.some((l) => l !== form && l !== not && (last.get(l) ?? 0) > (last.get(form) ?? 0)
    && entriesOf(d, l).some((e) => isNoun(e) && e.plural.some((p) => p === form || `${p}n` === form)));
  const own = !plural && form !== not && entriesOf(d, form).some((e) => isNoun(e) === noun);
  for (const lemma of lemmas) {
    if (lemma === not || NOT_LAST.has(lemma.toLowerCase()) || noun !== /^\p{Lu}/u.test(lemma)) continue;
    const used = last.get(lemma) ?? 0;
    if (s.length <= 3 && !used) continue;
    const es = entriesOf(d, lemma);
    const push = (entry: DeEntry, spelled: string, extra: number, more: Partial<Last> = {}) =>
      out.push({ spelled, lemma, link: '', entry, cost: wordCost(entry, s, used) + extra + (lemma === form ? (plural ? 1.5 : 0) : own && !more.verb ? 3 : 0.3), ...more });
    if (noun) {
      const seen = (e: DeEntry) => genders.get(lemma)?.get(e.genders[0]) ?? 0;
      const e = es.filter(isNoun).sort((a, b) => seen(b) - seen(a))[0];
      if (e) push(e, lemma.toLowerCase(), 0);
      else if (es[0]?.pos === '專有名詞' && s.length > 3) push(es[0], lemma.toLowerCase(), 0, { name: true });
      continue;
    }
    const adj = es.find((e) => e.pos === '形容詞');
    if (adj) push(adj, lemma, 0, { participle: lemmas.some((l) => entriesOf(d, l).some((e) => e.pos === '動詞' && e.verb?.participle.includes(lemma))) });
    const verb = es.find((e) => e.pos === '動詞');
    if (!verb || adj) continue;
    // krisengeplagt, furchterregend: a participle, which may have its object before it; eingeklagt is einklagen.
    const stem = s.replace(/(?<=t|nd|en)e[nrsm]?$/, '');
    const participle = [stem, s].find((x) => x === `${lemma}d` || verb.verb?.participle.includes(x));
    if (participle) push(made(participle, '形容詞'), participle, 0.8);
    push(verb, lemma, 0.2, { verb: true });
  }
  if (!noun) {
    const suf = SUFFIXES.find((x) => s === x || s.replace(/e[nrsm]?$/, '') === x);
    if (suf) out.push({ spelled: suf, lemma: `-${suf}`, link: '', affix: 'suf', entry: made(suf, suf.endsWith('weise') ? '副詞' : '形容詞'), cost: 2.4 });
  } else if (!out.length && entriesOf(d, s).some((e) => e.pos === '動詞')) {
    // Energiesparen: a verb as a noun.
    out.push({ spelled: s, lemma: s, link: '', entry: made(capital(s), '名詞', 'n', '-'), cost: wordCost(entriesOf(d, s)[0], s, 0) + 0.8 });
  } else if (!out.length && /nde[nrms]?$/.test(s) && entriesOf(d, s.replace(/de[nrms]?$/, '')).some((e) => e.pos === '動詞')) {
    // Kulturschaffende: whoever does it.
    const base = s.replace(/de[nrms]?$/, '');
    const lemma = `${capital(base)}der`;
    out.push({ spelled: `${base}d`, lemma: base, link: '', ending: 'e', entry: { ...made(lemma, '名詞', 'm'), adjectival: true }, cost: wordCost(entriesOf(d, base)[0], s, 0) + 0.5 });
  } else if (!out.length) {
    // Verhängung(en), Senatorin(nen): regular words the dictionary did not need to list.
    const m = /^(.{4,}?)(ung|in|heit|keit|er)(?:en|nen|s|n)?$/.exec(s);
    const base = m && (m[2] === 'ung' || m[2] === 'er' ? [`${m[1]}en`, `${m[1].replace(/([lr])$/, '$1')}n`].find((v) => entriesOf(d, v).some((e) => e.pos === '動詞'))
      : m[2] === 'in' ? [capital(m[1])].find((n) => /(er|or|ist|ent|ant|eur|är|ar|at)$/.test(n) && entriesOf(d, n).some((e) => isNoun(e) && e.genders.includes('m')))
        : entriesOf(d, m[1]).some((e) => e.pos === '形容詞') ? m[1] : undefined);
    if (m && base && base !== not) {
      const lemma = capital(m[1] + m[2]);
      out.push({ spelled: m[1], lemma: base, link: '', ending: m[2], entry: made(lemma, '名詞', m[2] === 'er' ? 'm' : 'f', m[2] === 'er' ? lemma : `${lemma}${m[2] === 'in' ? 'nen' : 'en'}`), cost: wordCost(entriesOf(d, base)[0], s, 0) + 0.5 });
    }
  }
  return out;
}

/** The cheapest way to cut a word without hyphens, `not` left out (tests); null when there is none. */
export function cheapestCut(d: DeDict, word: string, not?: string): Compound | null {
  if (!/^[A-Za-zÄÖÜäöüß]?[a-zäöüß]{5,}$/.test(word) || NAMES.test(word)) return null;
  const noun = /^[A-ZÄÖÜ]/.test(word);
  const low = word.toLowerCase();
  // einzuklagen: the zu goes between prefix and verb.
  const zu = noun ? null : /^(\p{L}{2,})zu(\p{L}{4,}n)$/u.exec(low);
  if (zu && BEFORE_VERB.has(zu[1]) && !BEFORE_VERB.has(`${zu[1]}zu`) && entriesOf(d, zu[2]).some((e) => e.pos === '動詞')) return cheapestCut(d, zu[1] + zu[2], not);
  const n = low.length;
  // best[k]: the cheapest words that spell low.slice(0, k).
  const best: ({ cost: number; words: First[] } | undefined)[] = [{ cost: 0, words: [] }];
  for (let k = 2; k <= n - 3; k++) {
    for (let i = 0; i <= k - 2; i++) {
      const before = best[i];
      const s = low.slice(i, k);
      if (!before || !VOWEL.test(s)) continue;
      for (const p of firsts(d, s, i === 0, low.slice(k), not)) {
        const cost = before.cost + p.cost;
        if (cost < (best[k]?.cost ?? Infinity)) best[k] = { cost, words: [...before.words, p] };
      }
    }
  }
  let found: Compound | null = null;
  for (let k = 0; k <= n - 3; k++) {
    const before = best[k];
    if (!before) continue;
    const start = low.slice(0, k);
    for (const { entry, cost: c, verb, name, participle, ...p } of lasts(d, low.slice(k), noun, not)) {
      if (!k && (!p.ending || p.ending === 'er')) continue;
      // Reisende: people who travel, not the end of a journey.
      if (p.lemma === 'Ende' && !before.words.at(-1)?.link && (/sitz$/.test(start) || entriesOf(d, `${start}n`).concat(entriesOf(d, `${start}en`)).some((e) => e.pos === '動詞'))) continue;
      // Assmann, Eisenmann: surnames; the trades (Fachmann) are in the dictionary.
      if (p.lemma === 'Mann' && !before.words.at(-1)?.link) continue;
      if (participle && BEFORE_VERB.has(start)) continue;
      if (verb && !(before.words.length === 1 && (BEFORE_VERB.has(start) || before.words[0].affix || /^(hoch|tief|nah|zurecht|weiter|wieder|gegen|quer|still|klein|groß|schön|nieder)$/.test(start)))) continue;
      if (name && !DIRECTION.has(start)) continue;
      if (p.affix === 'suf' && before.words.at(-1)?.affix) continue;
      const cost = before.cost + c;
      if (found && cost >= found.cost) continue;
      const lemma = start + entry.lemma.toLowerCase();
      found = { lemma: noun ? capital(lemma) : lemma, words: [...before.words.map(({ cost: _, ...w }) => w), p], head: entry, cost };
    }
  }
  if (!found) return null;
  found.cost /= found.words.length;
  return found.cost <= MAX_COST ? found : null;
}

/** What stands before a hyphen in the news and is no dictionary word, or another one there. */
export const HYPHENATED: Record<string, string> = Object.fromEntries(`
US｜美國 EU｜歐盟 UN｜聯合國 UNO｜聯合國 NATO｜北約 Nato｜北約 CDU｜基民盟 CSU｜基社盟 SPD｜社民黨 FDP｜自民黨 AfD｜另類選擇黨
Grünen｜綠黨 Linken｜左翼黨 Linke｜左翼黨 Union｜聯盟黨（CDU／CSU） BSW｜BSW（德國政黨） PDS｜民主社會主義黨 NPD｜國家民主黨 Ampel｜紅綠燈（執政聯盟） GroKo｜大聯合政府
Ukraine｜烏克蘭 Russland｜俄羅斯 China｜中國 Iran｜伊朗 Irak｜伊拉克 Israel｜以色列 Gaza｜加薩 Syrien｜敘利亞 Türkei｜土耳其 Afghanistan｜阿富汗 Krim｜克里米亞
Europa｜歐洲 Afrika｜非洲 Asien｜亞洲 Deutschland｜德國 Berlin｜柏林 Kiew｜基輔 Moskau｜莫斯科 Brüssel｜布魯塞爾 Brexit｜英國脫歐 Trump｜川普 Putin｜普丁 Biden｜拜登 Merkel｜梅克爾 Scholz｜蕭茲 Merz｜梅爾茨
Corona｜新冠 Covid｜新冠 Omikron｜Omicron（變異株） Delta｜Delta（變異株） PCR｜PCR（核酸檢測） RKI｜羅伯・科赫研究所 STIKO｜常設疫苗委員會 Robert｜羅伯（人名） Koch｜科赫（人名） WHO｜世界衛生組織
EZB｜歐洲央行 IWF｜國際貨幣基金 BIP｜國內生產毛額 DAX｜德國股市指數 ARD｜德國公共電視聯盟 ZDF｜德國電視二台 WDR｜西德廣播 BKA｜聯邦刑事局 BND｜聯邦情報局 FBI｜聯邦調查局 CIA｜中央情報局 BGH｜聯邦最高法院 EuGH｜歐洲法院
AKW｜核電廠 LNG｜液化天然氣 PKW｜小客車 Pkw｜小客車 LKW｜卡車 Lkw｜卡車 E｜電動、電子 KI｜人工智慧 IT｜資訊科技 IS｜伊斯蘭國 DDR｜東德 NS｜納粹 SS｜黨衛隊 G｜G（集團，如 G7） OPEC｜石油輸出國組織 OECD｜經合組織 OSZE｜歐安組織 VW｜福斯汽車 DFB｜德國足協 WM｜世界盃 EM｜歐洲盃 PR｜公關 CEO｜執行長 HR｜人資 PC｜電腦 USB｜USB WLAN｜無線網路 Wagner｜華格納（傭兵集團） Tesla｜特斯拉 Mercedes｜賓士 NRW｜北萊茵－西發里亞 NSU｜國家社會主義地下組織 EVP｜歐洲人民黨 FPÖ｜奧地利自由黨 Hartz｜哈茨（人名） Media｜媒體 Co｜共同 DB｜德國鐵路 BAföG｜就學補助 App｜應用程式 CO｜二氧化碳`
  .trim().split(/\n/).flatMap((l) => l.split(/ (?=\S+｜)/)).map((x) => x.split('｜') as [string, string]));

/** Cut any word: with hyphens piece by piece (EU-Kommission), where a name or abbreviation needs no meaning. */
export function cutCompound(d: DeDict, word: string, not?: string): Compound | null {
  const pieces = word.split('-');
  if (pieces.length === 1) return cheapestCut(d, word, not);
  if (pieces.some((p) => !/^\p{L}+$/u.test(p))) return null;
  const words: CompoundWord[] = [];
  let cost = 0;
  let head: DeEntry | undefined;
  let lemma = '';
  pieces.forEach((p, k) => {
    const end = k === pieces.length - 1;
    const noun = /^\p{Lu}/u.test(p);
    const known = end ? lasts(d, p.toLowerCase(), noun).filter((x) => !x.name && !x.verb).sort((a, b) => a.cost - b.cost)[0] : undefined;
    const known1 = end ? undefined
      : HYPHENATED[p] || entriesOf(d, p).length ? p
        : NOUN_PREFIX.has(p.toLowerCase()) || p === 'post' ? `${p.toLowerCase()}-`
          : p === p.toUpperCase() ? undefined : lemmasFor(d, p).find((l) => entriesOf(d, l).length);
    if (known) {
      const { cost: c, entry, verb: _v, name: _n, participle: _p, ...w } = known;
      words.push(w);
      cost += c;
      head = entry;
      lemma += noun ? capital(entry.lemma) : entry.lemma;
      return;
    }
    const found = known1 ? null : cheapestCut(d, p);
    // Helmholtz-Zentrum: only a sure cut before a hyphen, for names stand there too.
    const cut = found && (end || found.cost < 4.5) ? found : null;
    if (cut) {
      words.push(...(end ? cut.words : cut.words.map((w, i) => (i === cut.words.length - 1 ? { ...w, link: '-' } : w))));
      cost += cut.cost * cut.words.length;
      if (end) [head, lemma] = [cut.head, lemma + cut.lemma];
      else lemma += `${p}-`;
      return;
    }
    if (end) return;
    // Sieben-Tage-Inzidenz; an unknown piece is a name: Robert-Koch-Institut.
    words.push({ spelled: p, lemma: known1 ?? p, link: '-', ...(known1?.endsWith('-') ? { affix: 'pre' as const } : {}) });
    cost += known1 ? 3 : 4;
    lemma += `${p}-`;
  });
  return head ? { lemma, words, head, cost: cost / words.length } : null;
}

/** A word that is in no dictionary, as far as its pieces tell. */
export interface NewWord {
  /** Dictionary form; gender and plural are the last word's. */
  entry: DeEntry;
  /** The word that decides them: Erklärung. */
  head: string;
  /** Whole words: Regierung ＋ s ＋ Erklärung. */
  words: Part[];
  /** The same down to the smallest pieces: Regier ＋ ung ＋ s ＋ Er ＋ klär ＋ ung. */
  parts: Part[];
  /** The meanings side by side: 政府＋聲明. */
  literal: string;
}

const suffixGloss = (s: string) => (s === 'e' ? '…的人' : SUFFIX_BY_FORM.get(s)?.gloss ?? MORE_SUFFIXES.get(s) ?? '');
const clean = (gloss: string) => gloss.replace(/（[^）]*）/g, '').split(/[；、]/)[0].trim();

/** Read a word neither the site nor the dictionary has; null when it is there after all or no cut is good enough. */
export function newWord(d: DeDict, word: string): NewWord | null {
  if (lemmasFor(d, word).length) return null;
  const cut = cutCompound(d, word) ?? (/^\p{Ll}.{7}/u.test(word) ? cutCompound(d, capital(word)) : null);
  return cut && describe(d, cut);
}

/**
 * The same for a word the dictionary has without saying what it is made of
 * (Regierungssprecher): null for words whose history it gives, for those only
 * look like compounds (Beispiel is no Spiel).
 */
export function knownWord(d: DeDict, lemma: string): NewWord | null {
  const [entry] = entriesOf(d, lemma);
  if (!entry || entry.pos === '專有名詞' || entriesOf(d, lemma).some((e) => e.etymology && !/^(Deverbal )?[Ff]rom [a-zäöüß]+n\b/.test(e.etymology) && !/^(From |A |Compound of |Equivalent to )*\S+( \([^)]*\))? \+ /.test(e.etymology))) return null;
  const cut = cutCompound(d, lemma, lemma);
  if (!cut || cut.lemma !== lemma || (cut.cost > 5.2 && !cut.words.some((w) => w.ending))) return null;
  return { ...describe(d, cut), entry };
}

function describe(d: DeDict, cut: Compound): NewWord {
  const { head, lemma } = cut;
  const front = lemma.slice(0, lemma.length - head.lemma.length);
  const whole = (f: string) => (f === '-' || !front ? f : front + (front.endsWith('-') ? f : f.toLowerCase()));
  const words: Part[] = [];
  const parts: Part[] = [];
  const literal: string[] = [];
  const both = (p: Part) => { words.push(p); parts.push(p); };
  cut.words.forEach((w, k) => {
    const low = w.lemma.replace(/^-|-$/g, '');
    const name = w.link === '-' ? HYPHENATED[w.spelled] : undefined;
    if (w.affix === 'suf') {
      both({ text: w.spelled, kind: 'suf', gloss: suffixGloss(w.spelled) });
      return literal.push(clean(suffixGloss(w.spelled)).replace(/^…/, ''));
    }
    // Einreise, ausspielen: a prefix, not the article or the preposition.
    if (w.affix === 'pre' || (k === 0 && w.lemma === w.spelled && PREFIX_BY_FORM.has(w.spelled))) {
      const gloss = low === 'in' && head.pos === '形容詞' ? '不、非' : PREFIX_BY_FORM.get(low)?.gloss ?? MORE_PREFIXES.get(low) ?? '';
      both({ text: w.spelled.toLowerCase(), kind: 'pre', gloss });
      return literal.push(clean(gloss));
    }
    const known = entriesOf(d, w.lemma).length > 0;
    const gloss = name ?? (known ? shortGloss(d, w.lemma) : '（專有名詞）');
    const base = w.lemma.toLowerCase() === w.spelled.toLowerCase() ? {} : { base: w.lemma };
    words.push({ text: w.spelled, kind: 'root', gloss, ...base });
    if (name || !known) parts.push({ text: w.spelled, kind: 'root', gloss });
    else parts.push(...partsWithin(d, w.lemma, w.spelled.toLowerCase()));
    if (w.ending) both({ text: w.ending, kind: 'suf', gloss: suffixGloss(w.ending) });
    if (w.link && w.link !== '-') both({ text: w.link, kind: 'link', gloss: '連接音' });
    const g = known || name ? clean(gloss) || w.lemma : w.spelled;
    literal.push(w.ending === 'in' ? `女${g}` : w.ending === 'er' || w.ending === 'e' ? `${g}的人` : g);
  });
  const entry: DeEntry = {
    ...blank, lemma, pos: head.pos, genders: head.genders, genitive: head.genitive.map(whole), plural: head.plural.map(whole),
    weak: head.weak, adjectival: head.adjectival,
  };
  return { entry, head: head.lemma, words, parts, literal: literal.join('＋') };
}
