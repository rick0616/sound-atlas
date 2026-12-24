/**
 * German pronunciation engine: spelling → broad IPA in the style of Duden and
 * Wiktionary (standard German, [ʁ] for r, -en written [ən]).
 *
 * German spelling is regular once a word is cut into its parts: vowel length,
 * final devoicing, the glottal stop and stress all depend on where a prefix,
 * a stem, a suffix or an ending starts. So the engine first splits each word
 * (word lists in allWords.ts give the split for about 1,400 words; others
 * are split with the known prefixes, stems and suffixes, and loanwords are
 * recognised by stressed endings like -ieren and -tät), then reads each part
 * letter by letter. Every rule that changes the plain letter reading is
 * recorded as a step, with its id in rules.ts.
 */
import type { Analysis, RuleStep } from '../../core/types';
import { allWords } from './allWords';
import type { DeWord } from './lexicon';
import { parseMorph } from './lexicon';
import { prefixInfo, VERB_PREFIXES } from './prefixes';
import { ROOT_FORMS } from './roots';
import { STRONG_VERBS, WEAK_VERBS } from './verbs';

// ---------------------------------------------------------------- pieces

/**
 * insep: unstressed prefix (be-, ver-); sep: stressed prefix (an-, auf-, a
 * separable über-); npre: stressed noun prefix (un-, ur-); unst: never
 * stressed (zu in anzufangen); stem; suf: suffix (-ung, -lich); end:
 * inflection ending; loan: stressed loanword ending (-ieren, -tät, -ei).
 */
type Kind = 'insep' | 'sep' | 'npre' | 'unst' | 'stem' | 'suf' | 'end' | 'loan';

interface Piece {
  t: string;
  k: Kind;
  /** Unstressed part of a loanword (Univer-si- in Universität). */
  loan?: boolean;
  /** Fixed IPA, read as is. */
  ipa?: string;
  stress?: 0 | 1 | 2;
  /** Stress the last vowel of the piece, not the first (elektr- in elektrisch). */
  stressAt?: 'last';
}

interface Ph {
  p: string;
  /** Syllabic. */
  v: boolean;
  /** A full vowel (not [ə] or [ɐ]), the kind that can carry stress. */
  full?: boolean;
  mark?: boolean;
  piece: number;
}

const VOWEL_LETTERS = 'aeiouäöüy';
const isVowelLetter = (c: string | undefined) => !!c && VOWEL_LETTERS.includes(c);

/** Fixed readings of prefixes. Longer ones carry their own stress. */
const PREFIX_IPA: Record<string, string> = {
  be: 'bə', ge: 'ɡə', ver: 'fɛɐ̯', er: 'ɛɐ̯', zer: 'tsɛɐ̯', ent: 'ɛnt', emp: 'ɛmp', miss: 'mɪs',
  um: 'ʊm', ab: 'ap', an: 'an', mit: 'mɪt', weg: 'vɛk', hin: 'hɪn', her: 'heːɐ̯', dar: 'daːɐ̯', da: 'daː',
  zu: 'tsuː', vor: 'foːɐ̯', nach: 'naːx', un: 'ʊn', ur: 'uːɐ̯', erz: 'ɛʁts', durch: 'dʊʁç', bei: 'baɪ̯',
  bevor: 'bəˈfoːɐ̯', empor: 'ɛmˈpoːɐ̯', entgegen: 'ɛntˈɡeːɡən', gegenüber: 'ɡeːɡənˈʔyːbɐ', herab: 'hɛˈʁap', heran: 'hɛˈʁan',
  herauf: 'hɛˈʁaʊ̯f', heraus: 'hɛˈʁaʊ̯s', herbei: 'hɛɐ̯ˈbaɪ̯', herein: 'hɛˈʁaɪ̯n', herüber: 'hɛˈʁyːbɐ',
  herum: 'hɛˈʁʊm', herunter: 'hɛˈʁʊntɐ', hervor: 'hɛɐ̯ˈfoːɐ̯', hinab: 'hɪˈnap', hinauf: 'hɪˈnaʊ̯f',
  hinaus: 'hɪˈnaʊ̯s', hinein: 'hɪˈnaɪ̯n', hinüber: 'hɪˈnyːbɐ', hinunter: 'hɪˈnʊntɐ', hinzu: 'hɪnˈtsuː',
  voran: 'foˈʁan', voraus: 'foˈʁaʊ̯s', vorbei: 'foːɐ̯ˈbaɪ̯', vorüber: 'foˈʁyːbɐ', zurecht: 'tsuˈʁɛçt',
  zurück: 'tsuˈʁʏk', zusammen: 'tsuˈzamən', zuvor: 'tsuˈfoːɐ̯',
};
const INSEP = new Set(['be', 'ge', 'ver', 'er', 'zer', 'ent', 'emp']);
const NOUN_PREFIX = new Set(['un', 'ur', 'erz']);
/** After these the next stem gets no secondary stress: Unglück [ˈʊnɡlʏk], Antwort. */
const NO_SECONDARY_AFTER = new Set(['un', 'ur', 'erz', 'ant']);
/** Two-way prefixes in a verb not in the word lists: the usual reading. */
const TWO_WAY_DEFAULT_SEP = new Set(['um', 'durch', 'wieder']);
const ALL_PREFIXES = [...new Set([...VERB_PREFIXES.map((p) => p.prefix), 'un', 'ur'])].sort((a, b) => b.length - a.length);

/** Derivational suffixes, read like other parts but never stressed. */
const SUFFIXES = ['schaft', 'nisse', 'nissen', 'innen', 'heit', 'keit', 'lich', 'isch', 'haft', 'chen', 'lein', 'ling',
  'bar', 'sam', 'los', 'nis', 'ung', 'tum', 'ig', 'er', 'in', 'ei'].sort((a, b) => b.length - a.length);
const LONG_SUFFIX = new Set(['bar', 'sam', 'los', 'tum']);
/** Suffixes that can be cut off a stem the word lists leave whole: möglich → mög+lich. */
const INNER_SUFFIXES = ['schaft', 'heit', 'keit', 'lich', 'isch', 'haft', 'chen', 'lein', 'ling', 'bar', 'sam', 'nis', 'ung', 'ig'];
const ENDINGS = ['', 'e', 'en', 'em', 'er', 'es', 'ern', 'n', 's', 'st', 't', 'te', 'ten', 'test', 'tet', 'ter', 'ere',
  'eren', 'erem', 'erer', 'eres', 'est', 'et', 'ste', 'sten', 'stem', 'ster', 'stes', 'end', 'ende', 'enden', 'endem',
  'ender', 'endes', 'nd'].sort((a, b) => b.length - a.length);

/**
 * Stressed loanword endings, longest first. ipa: fixed reading; the rest are
 * read with the native rules (-tät [tɛːt], -ur [uːɐ̯]).
 */
const LOAN_ENDINGS: { end: string; ipa?: string; ok?: (stem: string, word: string) => boolean }[] = [
  { end: 'ismus', ipa: 'ɪsmʊs' },
  { end: 'ssion', ipa: 'si̯oːn' },
  { end: 'tion', ipa: 'tsi̯oːn' },
  { end: 'sion', ipa: 'zi̯oːn' },
  { end: 'ion', ipa: 'i̯oːn' },
  { end: 'ette' },
  { end: 'eur', ipa: 'øːɐ̯' },
  { end: 'tät' },
  { end: 'ier', ok: (_s, w) => !/(tier|bier|gier|hier)$/.test(w) },
  { end: 'ade' },
  { end: 'ine', ok: (s) => !/[ae]$/.test(s) },
  { end: 'anz' }, { end: 'enz' }, { end: 'ant' }, { end: 'ent', ok: (s) => !/öff$/.test(s) }, { end: 'ell' }, { end: 'ett' },
  { end: 'ist' }, { end: 'ös' }, { end: 'iv' },
  { end: 'ur' }, { end: 'ik' },
  { end: 'al', ok: (s, w) => !/a$/.test(s) && !/sal$/.test(w) },
  { end: 'at', ok: (s, w) => !/(rat|monat|heimat|staat)$/.test(w) && !/sta$/.test(s) },
  { end: 'on', ok: (s) => !/v$/.test(s) },
  { end: 'if', ok: (s) => s === 'tar' },
  { end: 'ie', ipa: 'iː' },
  { end: 'ei' },
];

// ---------------------------------------------------------------- word tables

/** Function words and other short words whose reading the rules do not give. */
const FUNC: Record<string, string> = {
  der: 'deːɐ̯', die: 'diː', das: 'das', des: 'dɛs', dem: 'deːm', den: 'deːn',
  er: 'eːɐ̯', es: 'ɛs', ich: 'ɪç', du: 'duː', wir: 'viːɐ̯', ihr: 'iːɐ̯', sie: 'ziː', mir: 'miːɐ̯', dir: 'diːɐ̯',
  mich: 'mɪç', dich: 'dɪç', sich: 'zɪç', uns: 'ʊns', euch: 'ɔʏ̯ç', ihm: 'iːm', ihn: 'iːn', ihnen: 'ˈiːnən',
  was: 'vas', wer: 'veːɐ̯', wen: 'veːn', wem: 'veːm', wie: 'viː', wo: 'voː', wann: 'van', warum: 'vaˈʁʊm',
  woher: 'voˈheːɐ̯', wohin: 'voˈhɪn',
  und: 'ʊnt', oder: 'ˈoːdɐ', aber: 'ˈaːbɐ', denn: 'dɛn', dann: 'dan', wenn: 'vɛn', als: 'als', dass: 'das',
  ob: 'ɔp', weil: 'vaɪ̯l', obwohl: 'ɔpˈvoːl', sondern: 'ˈzɔndɐn', bevor: 'bəˈfoːɐ̯', nachdem: 'naːxˈdeːm',
  während: 'ˈvɛːʁənt', seit: 'zaɪ̯t', seitdem: 'zaɪ̯tˈdeːm', sobald: 'zoˈbalt', falls: 'fals',
  trotzdem: 'ˈtʁɔtsdeːm', deshalb: 'ˈdɛshalp', deswegen: 'ˈdɛsveːɡən', also: 'ˈalzo',
  doch: 'dɔx', noch: 'nɔx', schon: 'ʃoːn', nur: 'nuːɐ̯', auch: 'aʊ̯x', nicht: 'nɪçt', nichts: 'nɪçts',
  sehr: 'zeːɐ̯', mehr: 'meːɐ̯', gern: 'ɡɛʁn', gerne: 'ˈɡɛʁnə', so: 'zoː', zu: 'tsuː',
  um: 'ʊm', an: 'an', am: 'am', ab: 'ap', im: 'ɪm', in: 'ɪn', ins: 'ɪns', mit: 'mɪt', bis: 'bɪs', von: 'fɔn',
  vom: 'fɔm', zum: 'tsʊm', zur: 'tsuːɐ̯', vor: 'foːɐ̯', für: 'fyːɐ̯', fürs: 'fyːɐ̯s', durch: 'dʊʁç',
  gegen: 'ˈɡeːɡən', ohne: 'ˈoːnə', nach: 'naːx', bei: 'baɪ̯', beim: 'baɪ̯m', aus: 'aʊ̯s', auf: 'aʊ̯f',
  aufs: 'aʊ̯fs', über: 'ˈyːbɐ', unter: 'ˈʊntɐ', hinter: 'ˈhɪntɐ', neben: 'ˈneːbən', zwischen: 'ˈtsvɪʃən',
  wegen: 'ˈveːɡən', trotz: 'tʁɔts', statt: 'ʃtat', außer: 'ˈaʊ̯sɐ', gegenüber: 'ɡeːɡənˈʔyːbɐ', entlang: 'ɛntˈlaŋ',
  hat: 'hat', hast: 'hast', hatte: 'ˈhatə', hatten: 'ˈhatən', ist: 'ɪst', bin: 'bɪn', bist: 'bɪst',
  sind: 'zɪnt', seid: 'zaɪ̯t', war: 'vaːɐ̯', waren: 'ˈvaːʁən', wird: 'vɪʁt', wirst: 'vɪʁst',
  werden: 'ˈveːɐ̯dən', wurde: 'ˈvʊʁdə', wurden: 'ˈvʊʁdən', kann: 'kan', kannst: 'kanst', muss: 'mʊs',
  soll: 'zɔl', will: 'vɪl', darf: 'daʁf', mag: 'maːk',
  weg: 'vɛk', hin: 'hɪn', her: 'heːɐ̯', hier: 'hiːɐ̯', da: 'daː', dort: 'dɔʁt', jetzt: 'jɛtst',
  heute: 'ˈhɔʏ̯tə', man: 'man', etwas: 'ˈɛtvas', alles: 'ˈaləs', viel: 'fiːl', viele: 'ˈfiːlə',
  vielleicht: 'fiˈlaɪ̯çt', allein: 'aˈlaɪ̯n', zusammen: 'tsuˈzamən', zurück: 'tsuˈʁʏk', ja: 'jaː',
  nein: 'naɪ̯n', immer: 'ˈɪmɐ', wieder: 'ˈviːdɐ', sogar: 'zoˈɡaːɐ̯', bereits: 'bəˈʁaɪ̯ts',
  gerade: 'ɡəˈʁaːdə', genug: 'ɡəˈnuːk', selbst: 'zɛlpst',
};
// da- and wo- compounds: darauf [daˈʁaʊ̯f], womit [voˈmɪt].
for (const [prep, ipa] of Object.entries({
  an: 'an', auf: 'aʊ̯f', aus: 'aʊ̯s', bei: 'baɪ̯', durch: 'dʊʁç', für: 'fyːɐ̯', gegen: 'ɡeːɡən', in: 'ɪn',
  mit: 'mɪt', nach: 'naːx', neben: 'neːbən', über: 'yːbɐ', um: 'ʊm', unter: 'ʊntɐ', von: 'fɔn', vor: 'foːɐ̯',
  zu: 'tsuː', zwischen: 'tsvɪʃən',
})) {
  const vowel = isVowelLetter(prep[0]);
  FUNC[(vowel ? 'dar' : 'da') + prep] = vowel ? `daˈʁ${ipa}` : `daˈ${ipa}`;
  FUNC[(vowel ? 'wor' : 'wo') + prep] = vowel ? `voˈʁ${ipa}` : `voˈ${ipa}`;
}

/** Letter names, for abbreviations that are spelled out: EU [eːˈʔuː]. */
const LETTER: Record<string, string> = {
  A: 'aː', B: 'beː', C: 'tseː', D: 'deː', E: 'eː', F: 'ɛf', G: 'ɡeː', H: 'haː', I: 'iː', J: 'jɔt', K: 'kaː', L: 'ɛl', M: 'ɛm', N: 'ɛn', O: 'oː', P: 'peː',
  Q: 'kuː', R: 'ɛʁ', S: 'ɛs', T: 'teː', U: 'uː', V: 'faʊ̯', W: 'veː', X: 'ɪks', Y: 'ˈʏpsilɔn', Z: 'tsɛt', Ä: 'ɛː', Ö: 'øː', Ü: 'yː',
};
/** Abbreviations read as a word or the English way. */
const READ_AS: Record<string, string> = {
  NATO: 'ˈnaːto', UNO: 'ˈuːno', DAX: 'daks', TÜV: 'tʏf', WLAN: 'ˈveːlaːn', CIA: 'siːaɪ̯ˈɛɪ̯', FBI: 'ɛfbiːˈaɪ̯', PIN: 'pɪn', NGO: 'ɛnd͡ʒiːˈɔʊ̯',
};
const SPELLED_LONG = new Set(['ADAC', 'OSZE', 'EGMR', 'OPCW', 'ÖPNV', 'DSGVO']);

/** An abbreviation in capitals, or null: short ones that are not a word written in capitals (TAG), and those without a vowel. */
function abbreviation(word: string): string | null {
  if (READ_AS[word]) return READ_AS[word];
  if (!/^[A-ZÄÖÜ]{2,5}$/.test(word) || FUNC[word.toLowerCase()] !== undefined || lex().words.has(word.toLowerCase())) return null;
  if (word.length > 3 && /[AEIOUÄÖÜ]/.test(word) && !SPELLED_LONG.has(word)) return null;
  const names = [...word].map((c, k) => (k && /^[aeiouøyɛɪɔʊ]/.test(LETTER[c]) ? 'ʔ' : '') + LETTER[c]);
  return names.slice(0, -1).join('') + 'ˈ' + names.at(-1)!.replace('ˈ', '');
}

/** Words the rules read wrongly (mostly loanwords). */
const OVERRIDE: Record<string, string> = {
  // Connectors: made of two words, but most stress the second one. Checked against Wiktionary.
  jedoch: 'jeˈdɔx', hingegen: 'hɪnˈɡeːɡən', wohingegen: 'voːhɪnˈɡeːɡən', demgegenüber: 'ˈdeːmˌɡeːɡənˈʔyːbɐ', indes: 'ɪnˈdɛs', indessen: 'ɪnˈdɛsən', wiederum: 'ˈviːdəʁʊm', stattdessen: 'ʃtatˈdɛsən',
  einerseits: 'ˈaɪ̯nɐˌzaɪ̯ts', andererseits: 'ˈandəʁɐˌzaɪ̯ts', gleichwohl: 'ˌɡlaɪ̯çˈvoːl', nichtsdestotrotz: 'ˌnɪçtsdɛstoˈtʁɔts', nichtsdestoweniger: 'ˌnɪçtsdɛstoˈveːnɪɡɐ', alledem: 'aləˈdeːm', immerhin: 'ˈɪmɐˈhɪn',
  wenngleich: 'vɛnˈɡlaɪ̯ç', obgleich: 'ɔpˈɡlaɪ̯ç', zumal: 'tsuˈmaːl', zuletzt: 'tsuˈlɛtst', aufgrund: 'aʊ̯fˈɡʁʊnt', infolge: 'ɪnˈfɔlɡə', infolgedessen: 'ɪnfɔlɡəˈdɛsən', zufolge: 'tsuˈfɔlɡə',
  daher: 'ˈdaːˌheːɐ̯', seither: 'ˌzaɪ̯tˈheːɐ̯', somit: 'zoˈmɪt', mithin: 'mɪtˈhɪn', demnach: 'ˈdeːmˌnaːx', sodass: 'zoˈdas', sofern: 'zoˈfɛʁn', solange: 'zoˈlaŋə', sowohl: 'zoˈvoːl',
  weshalb: 'vɛsˈhalp', weswegen: 'vɛsˈveːɡən', woraufhin: 'voʁaʊ̯fˈhɪn', daraufhin: 'daʁaʊ̯fˈhɪn', andernfalls: 'ˈandɐnˌfals', ansonsten: 'anˈzɔnstən', indem: 'ɪnˈdeːm', insofern: 'ɪnˈzoːfɛʁn', insoweit: 'ɪnˈzoːvaɪ̯t', inwiefern: 'ɪnviˈfɛʁn', inwieweit: 'ɪnviˈvaɪ̯t',
  mithilfe: 'mɪtˈhɪlfə', anhand: 'anˈhant', anstelle: 'anˈʃtɛlə', anstatt: 'anˈʃtat', zugunsten: 'tsuˈɡʊnstən', zulasten: 'tsuˈlastən', zuliebe: 'tsuˈliːbə', vonseiten: 'fɔnˈzaɪ̯tən', inmitten: 'ɪnˈmɪtən', fernab: 'fɛʁnˈʔap', mitsamt: 'mɪtˈzamt', nebst: 'neːpst',
  zunächst: 'tsuˈnɛːçst', zuvor: 'tsuˈfoːɐ̯', inzwischen: 'ɪnˈtsvɪʃən', mittlerweile: 'mɪtlɐˈvaɪ̯lə', unterdessen: 'ʊntɐˈdɛsən', währenddessen: 'vɛːʁəntˈdɛsən', zugleich: 'tsuˈɡlaɪ̯ç',
  zudem: 'tsuˈdeːm', überdies: 'yːbɐˈdiːs', obendrein: 'ˌoːbənˈdʁaɪ̯n', gleichermaßen: 'ˈɡlaɪ̯çɐˈmaːsən', insbesondere: 'ɪnsbəˈzɔndəʁə', zumindest: 'tsuˈmɪndəst', letztendlich: 'lɛtstˈʔɛntlɪç', kurzum: 'kʊʁtsˈʔʊm',
  hierzu: 'hiːɐ̯ˈtsuː', hierbei: 'hiːɐ̯ˈbaɪ̯', hiermit: 'ˈhiːɐ̯mɪt', diesbezüglich: 'ˈdiːsbəˌtsyːklɪç', hinaus: 'hɪˈnaʊ̯s', hinweg: 'hɪnˈvɛk', hinzu: 'hɪnˈtsuː', voran: 'foˈʁan', gegenteil: 'ˈɡeːɡənˌtaɪ̯l', vorfeld: 'ˈfoːɐ̯ˌfɛlt', endeffekt: 'ˈɛntʔɛˌfɛkt',
  asylbewerber: 'aˈzyːlbəˌvɛʁbɐ', zivilist: 'tsiviˈlɪst', urteil: 'ˈʊʁtaɪ̯l', vorurteil: 'ˈfoːɐ̯ʔʊʁˌtaɪ̯l',
  vorab: 'foːɐ̯ˈʔap', unternehmen: 'ˌʊntɐˈneːmən',
  überschwemmung: 'ˌyːbɐˈʃvɛmʊŋ', befürworten: 'bəˈfyːɐ̯ˌvɔʁtən', verursachen: 'fɛɐ̯ˈʔuːɐ̯ˌzaxən', gegebenenfalls: 'ɡəˈɡeːbənənˌfals',
  ohnehin: 'ˌoːnəˈhɪn', womöglich: 'voˈmøːklɪç', vorerst: 'ˌfoːɐ̯ˈʔeːɐ̯st', nahezu: 'ˈnaːəˈtsuː', möglicherweise: 'ˈmøːklɪçɐˈvaɪ̯zə',
  gewährleisten: 'ɡəˈvɛːɐ̯ˌlaɪ̯stən', beurteilung: 'bəˈʔʊʁˌtaɪ̯lʊŋ', benachteiligen: 'bəˈnaːxˌtaɪ̯lɪɡən',
  klimaschutz: 'ˈkliːmaˌʃʊts', klimawandel: 'ˈkliːmaˌvandəl', zielorientiert: 'ˈtsiːlʔoʁiɛnˌtiːɐ̯t',
  bundesregierung: 'ˈbʊndəsʁeˌɡiːʁʊŋ', souveränität: 'zuvəʁɛniˈtɛːt', betriebsrat: 'bəˈtʁiːpsˌʁaːt', stellvertreter: 'ˈʃtɛlfɛɐ̯ˌtʁeːtɐ',
  datum: 'ˈdaːtʊm', genie: 'ʒeˈniː', problem: 'pʁoˈbleːm', probleme: 'pʁoˈbleːmə', system: 'zʏsˈteːm',
  technik: 'ˈtɛçnɪk', grammatik: 'ɡʁaˈmatɪk', studium: 'ˈʃtuːdi̯ʊm', museum: 'muˈzeːʊm', theater: 'teˈaːtɐ',
  familie: 'faˈmiːli̯ə', familien: 'faˈmiːli̯ən', ferien: 'ˈfeːʁi̯ən', linie: 'ˈliːni̯ə', restaurant: 'ʁɛstoˈʁɑ̃ː',
  chef: 'ʃɛf', computer: 'kɔmˈpjuːtɐ', journalist: 'ʒʊʁnaˈlɪst', zufrieden: 'tsuˈfʁiːdən',
  zufriedenheit: 'tsuˈfʁiːdənhaɪ̯t', unzufrieden: 'ˈʊntsuˌfʁiːdən', lebendig: 'leˈbɛndɪç', kartoffel: 'kaʁˈtɔfəl',
  viertel: 'ˈfɪʁtəl', vierzig: 'ˈfɪʁtsɪç', vierzehn: 'ˈfɪʁtseːn', monat: 'ˈmoːnat', april: 'aˈpʁɪl',
  januar: 'ˈjanuaːɐ̯', februar: 'ˈfeːbʁuaːɐ̯', garage: 'ɡaˈʁaːʒə', etage: 'eˈtaːʒə', massage: 'maˈsaːʒə',
  logik: 'ˈloːɡɪk', panik: 'ˈpaːnɪk', klinik: 'ˈkliːnɪk', aktie: 'ˈaktsi̯ə', serie: 'ˈzeːʁi̯ə',
  studie: 'ˈʃtuːdi̯ə', motor: 'ˈmoːtoːɐ̯', doktor: 'ˈdɔktoːɐ̯', professor: 'pʁoˈfɛsoːɐ̯', autor: 'ˈaʊ̯toːɐ̯',
  büro: 'byˈʁoː', hotel: 'hoˈtɛl', ingenieur: 'ɪnʒeˈni̯øːɐ̯', baby: 'ˈbeːbi', handy: 'ˈhɛndi', job: 'dʒɔp',
  team: 'tiːm', interview: 'ˈɪntɐvjuː', lexikon: 'ˈlɛksikɔn', marathon: 'ˈmaːʁatɔn', pizza: 'ˈpɪtsa',
  forelle: 'foˈʁɛlə', holunder: 'hoˈlʊndɐ', hornisse: 'hɔʁˈnɪsə', wacholder: 'vaˈxɔldɐ', ameise: 'ˈaːmaɪ̯zə',
  jahrhundert: 'jaːɐ̯ˈhʊndɐt', jahrzehnt: 'jaːɐ̯ˈtseːnt', abend: 'ˈaːbənt', jugend: 'ˈjuːɡənt',
  kollege: 'kɔˈleːɡə', kollegen: 'kɔˈleːɡən', idee: 'iˈdeː', ideen: 'iˈdeːən', biologe: 'bioˈloːɡə',
  kontinuierlich: 'kɔntinuˈiːɐ̯lɪç', protest: 'pʁoˈtɛst', sensibel: 'zɛnˈziːbəl', interesse: 'ɪntəˈʁɛsə', interessiert: 'ɪntəʁɛˈsiːɐ̯t',
  interessieren: 'ɪntəʁɛˈsiːʁən', interessant: 'ɪntəʁɛˈsant', statistik: 'ʃtaˈtɪstɪk', buchstabe: 'ˈbuːxˌʃtaːbə',
  zentrum: 'ˈtsɛntʁʊm', kriterium: 'kʁiˈteːʁi̯ʊm', praktikum: 'ˈpʁaktikʊm', konsum: 'kɔnˈzuːm',
  journalismus: 'ʒʊʁnaˈlɪsmʊs', bereitstellen: 'bəˈʁaɪ̯tˌʃtɛlən', berücksichtigen: 'bəˈʁʏkˌzɪçtɪɡən',
  beanspruchen: 'bəˈʔanˌʃpʁʊxən', teamfähig: 'ˈtiːmˌfɛːɪç', mathematik: 'matemaˈtiːk', physik: 'fyˈziːk', mosaik: 'mozaˈiːk',
  gestern: 'ˈɡɛstɐn', gegend: 'ˈɡeːɡənt', mittag: 'ˈmɪtaːk', montag: 'ˈmoːnˌtaːk', mittwoch: 'ˈmɪtˌvɔx',
  samstag: 'ˈzamsˌtaːk', august: 'aʊ̯ˈɡʊst', september: 'zɛpˈtɛmbɐ', oktober: 'ɔkˈtoːbɐ', november: 'noˈvɛmbɐ',
  dezember: 'deˈtsɛmbɐ', juni: 'ˈjuːni', juli: 'ˈjuːli', radio: 'ˈʁaːdi̯o', banane: 'baˈnaːnə', orange: 'oˈʁãːʒə',
  pullover: 'pʊˈloːvɐ', paket: 'paˈkeːt', apotheke: 'apoˈteːkə', berlin: 'bɛʁˈliːn', italien: 'iˈtaːli̯ən',
  spanien: 'ˈʃpaːni̯ən', italienisch: 'itaˈli̯eːnɪʃ', europa: 'ɔʏ̯ˈʁoːpa', amerika: 'aˈmeːʁika', china: 'ˈçiːna',
  japan: 'ˈjaːpan', österreich: 'ˈøːstəʁaɪ̯ç', münchen: 'ˈmʏnçən', willkommen: 'vɪlˈkɔmən',
  geburtstag: 'ɡəˈbuːɐ̯tsˌtaːk', weihnachten: 'ˈvaɪ̯ˌnaxtən', fahrrad: 'ˈfaːɐ̯ˌʁaːt', maschine: 'maˈʃiːnə',
  kaffee: 'ˈkafe', klamotte: 'klaˈmɔtə', klamotten: 'klaˈmɔtən', posten: 'ˈpɔʊ̯stən', gepostet: 'ɡəˈpɔʊ̯stət',
};

/** Word-list stems that hide an unstressed prefix: bereit = be+reit. */
const STEM_MORPH: Record<string, string> = {
  bereit: 'be+reit', gesund: 'ge+sund', geheim: 'ge+heim', verlässig: 'ver+läss+ig', verstanden: 'ver+stand+en',
  gewinn: 'ge+winn', gewähr: 'ge+währ', verteidig: 'ver+teidig', behörd: 'be+hörd', betriebs: 'be+triebs',
  gegeben: 'ge+geb+en', gegebenen: 'ge+geb+enen', geordnet: 'ge+ordnet', gesetzt: 'ge+setzt', gesell: 'ge+sell', gewerk: 'ge+werk', verletzt: 'ver+letzt', verletz: 'ver+letz',
  genau: 'ge+nau', gemein: 'ge+mein', gering: 'ge+ring', bequem: 'be+quem', besonder: 'be+sonder',
};

/** Capitalized, these are nouns: der Weg [veːk], but weg [vɛk]; der Posten, but posten (to post). */
const NOUN_HOMOGRAPH: Record<string, string> = { weg: 'veːk', posten: 'ˈpɔstən' };

/** Stems taken from English and read the English way, with German endings: gecheckt [ɡəˈtʃɛkt], ein cooler Typ. */
const STEM_IPA: Record<string, string> = {
  app: 'ɛp', beamer: 'biːmɐ', call: 'kɔːl', cancel: 'kɛnsəl', chat: 'tʃɛt', chatt: 'tʃɛt', check: 'tʃɛk', chill: 'tʃɪl', cool: 'kuːl',
  deadline: 'dɛtlaɪ̯n', feedback: 'fiːtbɛk', googel: 'ɡuːɡəl', handy: 'hɛndi', homeoffice: 'ˈhɔʊ̯mˌʔɔfɪs', hype: 'haɪ̯p',
  jogg: 'dʒɔɡ', laptop: 'lɛptɔp', lik: 'laɪ̯k', manag: 'mɛnɪdʒ', meeting: 'miːtɪŋ', nic: 'naɪ̯s', nice: 'naɪ̯s', shopp: 'ʃɔp', stream: 'stʁiːm',
  updat: 'apdɛɪ̯t', update: 'apdɛɪ̯t',
};

/** v read [v] although the word has no loanword ending. */
const V_LOAN = /^(vase|vide|vill|vulkan|visum|vokal|viren|virus|vanill|ventil|nerv|larv|frevel|pulver|klav|oliv|evan|kurv|sklav|univer|novemb|reserv|interv|privat|motiv|aktiv|naiv|relativ|positiv|negativ|kreativ|perspektiv|zivil)/;
/** Single consonant at the end, yet a short vowel. */
const SHORT_STEMS = new Set(['ab', 'an', 'am', 'im', 'in', 'um', 'man', 'hat', 'das', 'was', 'es', 'des', 'mit', 'ob', 'bis',
  'bin', 'von', 'vom', 'hin', 'bus', 'chip', 'jet', 'fit', 'top', 'fan', 'plus', 'zum']);
/** Long vowel before two consonants: Mond, Obst, Erde. */
const LONG_CLUSTER = new RegExp(`^(${[
  'mond', 'obst', 'erd', 'pferd', 'herd', 'arzt', 'ärzt', 'magd', 'mägd', 'jagd', 'papst', 'päpst', 'krebs', 'vogt', 'wüst',
  'hust', 'hüst', 'kloster', 'klöster', 'ostern', 'düster', 'trost', 'tröst', 'burt', 'hörd', 'schwert', 'wert', 'werd',
  'bart', 'bärt', 'zart', 'zärt', 'art', 'ärt', 'erst', 'erz', 'schuster', 'lotse',
].join('|')})(e|en|er|es|ern|s|st|t|n|ung|lich|ig)?$`);
/** Long vowel before ch: Buch, suchen, hoch. */
const LONG_CH = /^(?!br[aä]cht)(buch|büch|tuch|tüch|kuch|such|fluch|flüch|hoch|höch|sprach|spräch|brach|bräch|stach|schmach|näch)(e|er|en|ern|es|s|st|ste|sten|ster|stes|t|te|ten|ung|lich|ig)?$/;
const CHS_KEEP = /^(näch|höch)st/;

// ---------------------------------------------------------------- lexicon

interface Lex {
  words: Map<string, DeWord[]>;
  /** Known stems, some already split: informier → inform + ier. */
  stems: Map<string, Piece[]>;
}
let LEX: Lex | null = null;

function lex(): Lex {
  if (LEX) return LEX;
  const words = new Map<string, DeWord[]>();
  for (const w of allWords()) {
    const key = w.text.toLowerCase();
    const list = words.get(key) ?? [];
    if (!list.some((x) => x.morph === w.morph && x.pos === w.pos)) list.push(w);
    words.set(key, list);
  }
  LEX = { words, stems: new Map() };
  const stems = LEX.stems;
  const addStem = (t: string, pieces?: Piece[]) => {
    if (t.length < 3 || ![...t].some(isVowelLetter) || stems.has(t)) return;
    stems.set(t, pieces ?? stemPieces(t, t));
  };
  for (const list of words.values()) {
    for (const w of list) {
      const pieces = morphPieces(w.morph, w.pos);
      for (let i = 0; i < pieces.length; i++) {
        const p = pieces[i];
        if (p.k !== 'stem') continue;
        if (p.loan && pieces[i + 1]?.k === 'loan') addStem(p.t + pieces[i + 1].t, [p, pieces[i + 1]]);
        else if (!p.loan) addStem(p.t);
      }
      addStem(w.root.toLowerCase());
    }
  }
  for (const [root, forms] of Object.entries(ROOT_FORMS)) for (const f of [root, ...forms]) addStem(f);
  for (const f of Object.keys(STEM_IPA)) addStem(f);
  const verbStem = (inf: string) => splitVerbBase(inf)[0].t;
  for (const v of STRONG_VERBS) {
    addStem(verbStem(v.inf));
    addStem(v.pres3.replace(/s?t$/, ''));
    addStem(v.praet);
    addStem(v.praet.replace(/t?e$/, ''));
    const p2 = v.p2.replace(/^ge/, '');
    addStem(p2.endsWith('en') ? p2.slice(0, -2) : p2);
  }
  for (const v of WEAK_VERBS) {
    const pieces = splitVerbBase(v);
    if (pieces.length === 3) addStem(pieces[0].t + pieces[1].t, pieces.slice(0, 2));
    else addStem(pieces[0].t);
  }
  return LEX;
}

/** reiten → reit + en; wandern → wander + n; informieren → inform + ier + en. */
function splitVerbBase(base: string): Piece[] {
  const b = base.toLowerCase();
  let stem = b;
  let end = '';
  if (/[^e]en$/.test(b) || /[aeiouäöüh]en$/.test(b)) [stem, end] = [b.slice(0, -2), 'en'];
  else if (/e[rl]n$/.test(b)) [stem, end] = [b.slice(0, -1), 'n'];
  else if (/[^e]n$/.test(b) && b.length > 3) [stem, end] = [b.slice(0, -1), 'n'];
  if (![...stem].some(isVowelLetter)) [stem, end] = [b, ''];
  const pieces = stemPieces(stem, b);
  return end ? [...pieces, { t: end, k: 'end' }] : pieces;
}

/** A stem as the word lists give it: find a loanword ending or cut off suffixes. */
function stemPieces(stem: string, word: string): Piece[] {
  if (STEM_IPA[stem]) return [{ t: stem, k: 'stem', ipa: STEM_IPA[stem] }];
  if (STEM_MORPH[stem]) return morphPieces(STEM_MORPH[stem], 'A');
  const loan = loanSplit(stem, word);
  if (loan) return loan;
  // Funktions- in funktionsfähig: a loanword plus a linking -s.
  if (stem.endsWith('s')) {
    const l = loanSplit(stem.slice(0, -1), word);
    if (l) {
      const last = l[l.length - 1];
      return [...l.slice(0, -1), { ...last, t: last.t + 's', ...(last.ipa ? { ipa: last.ipa + 's' } : {}) }];
    }
  }
  return innerSplit(stem);
}

function loanSplit(s: string, word: string): Piece[] | null {
  if (OVERRIDE[s]) return null;
  for (const l of LOAN_ENDINGS) {
    if (!s.endsWith(l.end)) continue;
    const stem = s.slice(0, -l.end.length);
    if (![...stem.replace(/qu/g, 'kv')].some(isVowelLetter)) continue;
    // geist is not ge + -ist: the letters before the ending make a diphthong.
    if (DIPH[stem.slice(-1) + l.end[0]]) continue;
    if (l.ok && !l.ok(stem, word)) continue;
    return [{ t: stem, k: 'stem', loan: true }, { t: l.end, k: 'loan', ...(l.ipa ? { ipa: l.ipa } : {}) }];
  }
  return null;
}

function innerSplit(s: string): Piece[] {
  for (const suf of INNER_SUFFIXES) {
    if (!s.endsWith(suf) || s.length - suf.length < 2) continue;
    const stem = s.slice(0, -suf.length);
    if (![...stem].some(isVowelLetter)) continue;
    const last = stem[stem.length - 1];
    if ((suf === 'ig' || suf === 'isch') && (last === 'e' || last === 'a')) continue;
    if (suf === 'chen' && /(a|o|u|au)[^aeiouäöü]*$/.test(stem) && !/(äu|eu)[^aeiouäöü]*$/.test(stem)) continue;
    if (suf === 'ung' && isVowelLetter(last)) continue;
    if (suf === 'chen' && /^(zwis|mens|deuts)$/.test(stem)) continue;
    // elektrisch, politisch: a loanword stem stressed on the syllable before -isch.
    if (suf === 'isch' && (stem.match(/[aeiouäöüy]+/g) ?? []).length >= 2 && !/er$/.test(stem)) {
      return [{ t: stem, k: 'stem', loan: true, stressAt: 'last' }, { t: suf, k: 'suf' }];
    }
    return [...innerSplit(stem), { t: suf, k: 'suf' }];
  }
  return [{ t: s, k: 'stem' }];
}

/** Pieces from a morph in the word-list format: an|er+kennen, Ein+lad+ung. */
function morphPieces(morph: string, pos: DeWord['pos']): Piece[] {
  const { segments, joins } = parseMorph(morph.toLowerCase());
  const pieces: Piece[] = [];
  const last = segments.length - 1;
  segments.forEach((seg, i) => {
    if (pos === 'V') {
      if (i < last) {
        const kind: Kind = joins[i] === '|' ? 'sep' : 'insep';
        pieces.push(prefixPiece(seg, kind));
      } else pieces.push(...splitVerbBase(seg));
      return;
    }
    const info = prefixInfo(seg);
    if (i < last && (info || NOUN_PREFIX.has(seg))) {
      if (INSEP.has(seg)) pieces.push(prefixPiece(seg, 'insep'));
      else if (seg === 'miss' || NOUN_PREFIX.has(seg)) pieces.push(prefixPiece(seg, 'npre'));
      else if (info?.kind === 'both' && (insepVerbNoun(segments, i) || (pos === 'A' && joins[i] === '+' && /(t|en|end)$/.test(segments[last]) && segments[last] !== 'gehend'))) {
        // über+rascht, über+zeugt: participles of inseparable verbs.
        pieces.push(prefixPiece(seg, 'insep'));
      }
      else pieces.push(prefixPiece(seg, 'sep'));
      return;
    }
    // Suffix or short stem plus a linking -s: Führungs-kraft, Berufs-erfahrung (long u, as in Beruf).
    if (i < last && /^(ruf|tag|zug|weg|trag|schlag|spruch|hof|rat|staat|brauch)s$/.test(seg)) {
      pieces.push(...stemPieces(seg.slice(0, -1), segments.join('')), { t: 's', k: 'end' });
      return;
    }
    if (i > 0 && i < last && /^(ung|heit|keit|schaft|nis|ling)s$/.test(seg)) {
      pieces.push({ t: seg.slice(0, -1), k: 'suf' }, { t: 's', k: 'end' });
      return;
    }
    if (i > 0 && SUFFIXES.includes(seg)) {
      pieces.push({ t: seg, k: seg === 'ei' ? 'loan' : 'suf' });
      return;
    }
    if (i > 0 && i === last && (seg === 'e' || seg === 'en' || seg === 'n' || seg === 'de')) {
      pieces.push({ t: seg, k: 'end' });
      return;
    }
    pieces.push(...stemPieces(seg, segments.join('')));
  });
  return pieces;
}

/** Über+setz+ung: unstressed prefix when the word lists have the verb as inseparable. */
function insepVerbNoun(segments: string[], i: number): boolean {
  if (segments[segments.length - 1] !== 'ung') return false;
  const verb = segments.slice(i, -1).join('') + 'en';
  const list = LEX?.words.get(verb) ?? [];
  return list.some((w) => w.pos === 'V' && w.morph.toLowerCase().startsWith(`${segments[i]}+`));
}

function prefixPiece(t: string, k: Kind): Piece {
  return { t, k, ...(PREFIX_IPA[t] ? { ipa: PREFIX_IPA[t] } : {}) };
}

// ---------------------------------------------------------------- splitting unknown words

function pickWord(list: DeWord[], cap: boolean): DeWord {
  return list.find((w) => (w.pos === 'N') === cap) ?? list[0];
}

/** Stem + suffixes + ending, with stems from the word lists. */
function tailPieces(rest: string): Piece[] | null {
  if (ENDINGS.includes(rest)) return rest ? [{ t: rest, k: 'end' }] : [];
  for (const suf of SUFFIXES) {
    if (!rest.startsWith(suf)) continue;
    const more = tailPieces(rest.slice(suf.length));
    if (more) return [{ t: suf, k: suf === 'ei' ? 'loan' : 'suf' }, ...more];
  }
  return null;
}

function knownCore(s: string, cap: boolean): Piece[] | null {
  const { words, stems } = lex();
  if (OVERRIDE[s]) return [{ t: s, k: 'stem', ipa: OVERRIDE[s] }];
  const exact = words.get(s);
  if (exact) {
    const w = pickWord(exact, cap);
    return morphPieces(w.morph, w.pos);
  }
  // Besuch, Spiel: the bare stem of a listed verb.
  const bare = (words.get(s + 'en') ?? words.get(s + 'n'))?.find((w) => w.pos === 'V');
  if (bare && s.length >= 4) {
    const pieces = morphPieces(bare.morph, 'V');
    if (pieces[pieces.length - 1].k === 'end') pieces.pop();
    if (pieces.map((p) => p.t).join('') === s) return pieces;
  }
  for (const end of ENDINGS) {
    if (!end || !s.endsWith(end) || s.length - end.length < 3) continue;
    const r = s.slice(0, -end.length);
    const noun = words.get(r)?.find((w) => w.pos !== 'V');
    if (noun) return [...morphPieces(noun.morph, noun.pos), { t: end, k: 'end' }];
    const verb = (words.get(r + 'en') ?? words.get(r + 'n'))?.find((w) => w.pos === 'V');
    if (verb) {
      const pieces = morphPieces(verb.morph, 'V');
      if (pieces[pieces.length - 1].k === 'end') pieces.pop();
      return [...pieces, { t: end, k: 'end' }];
    }
  }
  for (let n = s.length; n >= 3; n--) {
    const stem = stems.get(s.slice(0, n));
    if (!stem) continue;
    const tail = tailPieces(s.slice(n));
    if (tail) return [...stem.map((p) => ({ ...p })), ...tail];
  }
  return null;
}

function parseKnown(s: string, cap: boolean, depth = 0): Piece[] | null {
  const core = knownCore(s, cap);
  if (core) return core;
  if (depth > 3) return null;
  for (let i = s.length - 3; i >= 4; i--) {
    const head = s.slice(0, i);
    const f = ['', 's', 'n', 'en'].find((x) => OVERRIDE[head.slice(0, head.length - x.length)] && head.endsWith(x));
    if (f === undefined) continue;
    const right = parseKnown(s.slice(i), cap, depth + 1);
    const base = head.slice(0, head.length - f.length);
    if (right && right.some((p) => p.k === 'stem' || p.k === 'loan')) return [{ t: head, k: 'stem', ipa: OVERRIDE[base] + (f === 's' ? 's' : f === 'n' ? 'n' : f === 'en' ? 'ən' : '') }, ...right];
  }
  for (const p of ALL_PREFIXES) {
    if (!s.startsWith(p) || s.length - p.length < 3) continue;
    const rest = parseKnown(s.slice(p.length), cap, depth + 1);
    if (!rest) continue;
    const first = guessPrefix(p, cap);
    // zu and ge after a separable prefix are unstressed: anzufangen, angefangen.
    if (first.k === 'sep' && (rest[0].t === 'zu' || rest[0].t === 'ge') && rest[0].k !== 'stem') rest[0] = { ...rest[0], k: 'unst' };
    return [first, ...rest];
  }
  for (let i = s.length - 3; i >= 3; i--) {
    const left = knownCore(s.slice(0, i), true) ?? fugeLeft(s.slice(0, i));
    if (!left || left.some((p) => p.k === 'end' && p !== left[left.length - 1])) continue;
    const right = parseKnown(s.slice(i), cap, depth + 1);
    if (right && right.some((p) => p.k === 'stem' || p.k === 'loan')) return [...left, ...right];
  }
  return null;
}

/** Arbeits-, Hoffnungs-: a known word plus a linking -s, -n, -en, -er, -e. */
function fugeLeft(s: string): Piece[] | null {
  for (const f of ['s', 'es', 'n', 'en', 'er', 'e']) {
    if (!s.endsWith(f) || s.length - f.length < 3) continue;
    const core = knownCore(s.slice(0, -f.length), true);
    if (core && core[core.length - 1].k !== 'end') {
      const last = core[core.length - 1];
      return [...core.slice(0, -1), { ...last, t: last.t + f, ipa: undefined }];
    }
  }
  return null;
}

function guessPrefix(p: string, cap: boolean): Piece {
  const info = prefixInfo(p);
  if (INSEP.has(p)) return prefixPiece(p, 'insep');
  if (NOUN_PREFIX.has(p)) return prefixPiece(p, 'npre');
  if (p === 'miss') return prefixPiece(p, cap ? 'npre' : 'insep');
  if (info?.kind === 'both' && !cap) return prefixPiece(p, TWO_WAY_DEFAULT_SEP.has(p) ? 'sep' : 'insep');
  return prefixPiece(p, 'sep');
}

/** No split found: guess with loanword endings, suffixes and an inseparable prefix. */
function guessPieces(s: string, cap: boolean): Piece[] {
  const plain = guessStem(s);
  if (plain.some((p) => p.stressAt)) return plain;
  for (const p of ['ver', 'zer', 'ent', 'emp', 'ge', 'be', 'er']) {
    if (!s.startsWith(p)) continue;
    const rest = s.slice(p.length);
    if (![...rest].some(isVowelLetter)) continue;
    // Nouns: Gemüse, Verspätung (not be-/er-: Becher, Erbse).
    const ok = cap ? !['be', 'er'].includes(p) && !isVowelLetter(rest[0]) && rest.length >= 4
      : p !== 'ge' && rest.length >= 4 && /(en|n|t)$/.test(s);
    if (ok) return [prefixPiece(p, 'insep'), ...guessStem(rest)];
  }
  // Kopfschmerzen: an unknown first part before a known word.
  for (let i = 3; i <= s.length - 4; i++) {
    const left = s.slice(0, i);
    if (![...left].some(isVowelLetter) || isVowelLetter(s[i])) continue;
    const right = parseKnown(s.slice(i), cap, 1);
    if (right && right[0].k === 'stem' && right[0].t.length >= 4) return [...guessStem(left), ...right];
  }
  return plain;
}

function guessStem(s: string): Piece[] {
  const loan = loanSplit(s, s);
  if (loan) return loan;
  for (const end of ENDINGS) {
    if (!end || !s.endsWith(end)) continue;
    const r = s.slice(0, -end.length);
    const l = loanSplit(r, r);
    if (l) return [...l, { t: end, k: 'end' }];
    const inner = innerSplit(r);
    if (inner.length > 1) return [...inner, { t: end, k: 'end' }];
  }
  return innerSplit(s);
}

// ---------------------------------------------------------------- reading the letters

interface Tok { g: string; v: boolean }

const VOWEL_DIGRAPHS = ['aa', 'ee', 'oo', 'ie', 'ei', 'ai', 'ey', 'ay', 'eu', 'äu', 'au'];
const CONS_GRAPHS = ['tsch', 'sch', 'chs', 'ch', 'ck', 'ng', 'ph', 'th', 'tz', 'pf', 'qu', 'dt',
  'bb', 'dd', 'ff', 'gg', 'kk', 'll', 'mm', 'nn', 'pp', 'rr', 'ss', 'tt', 'zz'];

function tokenize(s: string, loan: boolean): Tok[] {
  const toks: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const rest = s.slice(i);
    const vd = VOWEL_DIGRAPHS.find((d) => rest.startsWith(d) && !(loan && d === 'ie' && isVowelLetter(rest[2])));
    if (vd) { toks.push({ g: vd, v: true }); i += vd.length; continue; }
    if (loan && rest.startsWith('ou')) { toks.push({ g: 'ou', v: true }); i += 2; continue; }
    if (isVowelLetter(s[i])) { toks.push({ g: s[i], v: true }); i++; continue; }
    const cg = CONS_GRAPHS.find((d) => rest.startsWith(d));
    if (cg) { toks.push({ g: cg, v: false }); i += cg.length; continue; }
    toks.push({ g: s[i], v: false });
    i++;
  }
  return toks;
}

const LONG: Record<string, string> = { a: 'aː', e: 'eː', i: 'iː', o: 'oː', u: 'uː', ä: 'ɛː', ö: 'øː', ü: 'yː', y: 'yː' };
const SHORT: Record<string, string> = { a: 'a', e: 'ɛ', i: 'ɪ', o: 'ɔ', u: 'ʊ', ä: 'ɛ', ö: 'œ', ü: 'ʏ', y: 'ʏ' };
const TENSE: Record<string, string> = { a: 'a', e: 'e', i: 'i', o: 'o', u: 'u', ä: 'ɛ', ö: 'ø', ü: 'y', y: 'y' };
const DIPH: Record<string, string> = { ei: 'aɪ̯', ai: 'aɪ̯', ey: 'aɪ̯', ay: 'aɪ̯', eu: 'ɔʏ̯', äu: 'ɔʏ̯', au: 'aʊ̯' };
const SHORT_MARK = new Set(['bb', 'dd', 'ff', 'gg', 'kk', 'll', 'mm', 'nn', 'pp', 'rr', 'ss', 'tt', 'zz', 'ck', 'tz', 'x',
  'ng', 'pf', 'chs', 'sch', 'tsch', 'ch', 'dt']);
const ONSET_CLUSTERS = new Set(['pʁ', 'bʁ', 'tʁ', 'dʁ', 'kʁ', 'ɡʁ', 'fʁ', 'pl', 'bl', 'kl', 'ɡl', 'fl', 'ʃp', 'ʃt', 'st', 'sp',
  'sk', 'ʃtʁ', 'ʃpʁ', 'stʁ', 'spʁ', 'skʁ', 'ʃl', 'ʃm', 'ʃn', 'ʃv', 'ʃʁ', 'kv', 'tsv', 'pfl', 'pfʁ', 'kn', 'ɡn']);

const IPA_VOWELS = 'aɛeiɪoɔuʊyʏøœəɐɑ';

/** Cut IPA into phones: diphthongs and affricates are one phone. */
function ipaPhones(s: string, piece: number): Ph[] {
  const out: Ph[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === 'ˈ' || c === 'ˌ') { out.push({ p: c, v: false, mark: true, piece }); i++; continue; }
    const d = ['aɪ̯', 'aʊ̯', 'ɔʏ̯'].find((x) => s.startsWith(x, i));
    if (d) { out.push({ p: d, v: true, full: true, piece }); i += d.length; continue; }
    const a = ['ts', 'pf', 'tʃ', 'dʒ'].find((x) => s.startsWith(x, i));
    if (a) { out.push({ p: a, v: false, piece }); i += 2; continue; }
    if (IPA_VOWELS.includes(c)) {
      let p = c;
      i++;
      while (s[i] === 'ː' || s[i] === '\u032F' || s[i] === '\u0303') p += s[i++];
      const nonSyl = p.includes('\u032F');
      out.push({ p, v: !nonSyl, full: !nonSyl && c !== 'ə' && c !== 'ɐ', piece });
      continue;
    }
    out.push({ p: c, v: false, piece });
    i++;
  }
  return out;
}

type LengthReason = 'double' | 'h' | 'ie' | 'open' | 'single' | 'eszett' | 'short-mark' | 'cluster' | 'list' | 'short-list' | 'ch';

const LENGTH_NOTE: Record<LengthReason, string> = {
  double: '母音字母重複（aa、ee、oo）→ 長母音',
  h: '母音後的 h 不發音，只表示母音長（延長 h）',
  ie: 'ie 是長的 [iː]',
  open: '母音後只有一個子音、接著又是母音（或沒有子音）→ 長母音',
  single: '詞幹只以一個子音結尾 → 長母音（變化形 Tage、Tages 也一樣長）',
  eszett: 'ß 前的母音長（ss 前則短）',
  'short-mark': '母音後是雙子音（tt、ll、ss）或 ck、tz、ng、ch、sch → 短母音',
  cluster: '母音後有兩個以上子音 → 短母音',
  list: '例外：子音串前仍唸長母音（Mond、Obst、Erde、Buch…）要個別記',
  'short-list': '例外：只以一個子音結尾卻唸短母音（mit、das、ab…）',
  ch: 'ch 前通常是短母音（lachen、Koch）',
};

interface Ctx {
  word: string;
  pieces: Piece[];
  steps: RuleStep[];
}

function readPiece(ctx: Ctx, idx: number): Ph[] {
  const { pieces, word, steps } = ctx;
  const piece = pieces[idx];
  const next = pieces[idx + 1];
  const out: Ph[] = [];
  const emit = (s: string) => out.push(...ipaPhones(s, idx));

  // Glottal stop before a vowel-initial prefix or stem inside the word.
  const startsVowel = isVowelLetter(piece.t[0]);
  if (idx > 0 && startsVowel && !['suf', 'end', 'loan'].includes(piece.k)) {
    emit('ʔ');
    steps.push({ ruleId: 'glottal-stop', before: `${pieces[idx - 1].t}|${piece.t}`, after: '[ʔ]', note: '母音開頭的詞幹或前綴前面有喉塞音，和前一個部分分開唸，不連音' });
  }

  if (piece.ipa) {
    emit(piece.ipa);
    if (piece.k === 'insep' || piece.k === 'unst' || piece.k === 'sep' || piece.k === 'npre') {
      if (/ə/.test(piece.ipa) && piece.t.length <= 3) steps.push({ ruleId: 'schwa', before: `${piece.t}-`, after: `[${piece.ipa}]`, note: '不重讀的前綴 be-、ge- 的 e 唸弱化的 [ə]' });
      if (/ɐ̯/.test(piece.ipa) && INSEP.has(piece.t)) steps.push({ ruleId: 'r-vocalization', before: `${piece.t}-`, after: `[${piece.ipa}]`, note: '前綴 er-、ver-、zer- 的 r 母音化成 [ɐ̯]' });
    }
    return out;
  }

  const s = piece.t;
  const loanPre = !!piece.loan;
  const toks = tokenize(s, loanPre);
  const isAffix = piece.k === 'suf' || piece.k === 'end';
  const nextStartsVowel = !!next && isVowelLetter(next.t[0]) && (next.k === 'suf' || next.k === 'end' || next.k === 'loan');
  const vowelAt = (k: number) => (k < toks.length ? toks[k].v : nextStartsVowel);
  const nextLetters = (k: number) => toks.slice(k).map((t) => t.g).join('') + (next ? next.t : '');
  const primaryHere = piece.stress === 1;
  const lastVowel = piece.stressAt === 'last' ? toks.map((t) => t.v).lastIndexOf(true) : -1;
  let seenVowel = false;
  let lastLong = false;
  let lengthDone = false;
  let affixSchwa = false;
  const silentH = new Set<number>();
  toks.forEach((t, k) => {
    if (t.g === 'h' && k > 0 && toks[k - 1].v) silentH.add(k);
  });
  const prevReal = (k: number) => {
    let m = k - 1;
    while (m >= 0 && silentH.has(m)) m--;
    return m >= 0 ? toks[m] : undefined;
  };
  const lengthStep = (g: string, ipa: string, reason: LengthReason) => {
    if (!primaryHere || lengthDone || loanPre) return;
    lengthDone = true;
    steps.push({ ruleId: 'vowel-length', before: `${word}：${g}`, after: `[${ipa}]`, note: LENGTH_NOTE[reason] });
  };

  for (let j = 0; j < toks.length; j++) {
    const t = toks[j];
    if (t.v) {
      const first = !seenVowel;
      seenVowel = true;
      // Tourist [tuˈʁɪst]: ou in a loanword is u.
      const g = t.g === 'ou' ? 'u' : t.g;
      if (DIPH[g]) { emit(DIPH[g]); lastLong = true; continue; }
      if (g === 'ie') { emit('iː'); lastLong = true; lengthStep('ie', 'iː', 'ie'); continue; }
      if (g === 'aa' || g === 'ee' || g === 'oo') { emit(LONG[g[0]]); lastLong = true; lengthStep(g, LONG[g[0]], 'double'); continue; }

      // -ig at the end of a syllable: König [ˈkøːnɪç].
      if (g === 'i' && !loanPre && toks[j + 1]?.g === 'g' && (!first || isAffix) && !vowelAt(j + 2)) {
        const lich = nextLetters(j + 2).startsWith('lich');
        emit(lich ? 'ɪk' : 'ɪç');
        steps.push({ ruleId: 'ig', before: `${word}：-ig`, after: lich ? '[ɪk]' : '[ɪç]', note: lich ? '-iglich 為了避免兩個 [ç] 相連，唸 [ɪk]' : '字尾 -ig 唸 [ɪç]（後面接母音時唸 [ɪɡ]：König → Könige）' });
        lastLong = false;
        j++;
        continue;
      }

      // Unstressed e: [ə], and -er → [ɐ].
      const schwa = g === 'e' && (isAffix || (!first && !loanPre));
      if (schwa) {
        if ((toks[j + 1]?.g === 'r') && !vowelAt(j + 2)) {
          emit('ɐ');
          steps.push({ ruleId: 'r-vocalization', before: isAffix ? `-${s}` : `${word}：er`, after: '[ɐ]', note: '不重讀的 -er 唸成近似短 a 的 [ɐ]，r 不發成子音' });
          j++;
        } else {
          emit('ə');
          if (isAffix) affixSchwa = true;
          else steps.push({ ruleId: 'schwa', before: `${word}：e`, after: '[ə]', note: '不重讀的 e 唸弱化的 [ə]' });
        }
        lastLong = false;
        continue;
      }

      // Loan i before a stressed vowel ending: Material [mateˈʁi̯aːl].
      if (loanPre && g === 'i' && j === toks.length - 1 && nextStartsVowel) { emit('i̯'); lastLong = false; continue; }

      // Vowel length.
      let len: 'long' | 'short' | 'tense';
      let reason: LengthReason;
      const after = toks[j + 1];
      if (!first && j === toks.length - 1 && !next && 'aiou'.includes(g)) { len = 'tense'; reason = 'open'; }
      else if (after?.g === 'h' && silentH.has(j + 1)) { len = 'long'; reason = 'h'; }
      else {
        const cluster: Tok[] = [];
        let m = j + 1;
        while (m < toks.length && !toks[m].v) cluster.push(toks[m++]);
        const reachesVowel = m < toks.length || (m >= toks.length && nextStartsVowel);
        if (loanPre && j !== lastVowel) {
          const c = cluster.map((x) => x.g).join('');
          const open = cluster.length === 0 || (cluster.length === 1 && !SHORT_MARK.has(c) && reachesVowel) ||
            (cluster.length === 2 && /^[pbtdkgf][rl]$/.test(c) && reachesVowel);
          len = open ? 'tense' : 'short';
          reason = 'open';
        } else if (cluster[0]?.g === 'ß') { len = 'long'; reason = 'eszett'; }
        else if (cluster.length === 0) { len = 'long'; reason = 'open'; }
        else if (SHORT_MARK.has(cluster[0].g)) {
          if (cluster[0].g.includes('ch') && LONG_CH.test(s)) { len = 'long'; reason = 'list'; }
          else { len = 'short'; reason = cluster[0].g === 'ch' ? 'ch' : 'short-mark'; }
        } else if (cluster.length === 2 && /^[bdg][lrn]$/.test(cluster[0].g + cluster[1].g) && reachesVowel) {
          len = 'long'; reason = 'open';
        } else if (cluster.length === 1) {
          if (m < toks.length) { len = 'long'; reason = 'open'; }
          else if (isAffix && !LONG_SUFFIX.has(s)) { len = 'short'; reason = 'cluster'; }
          else if (piece.k === 'loan' && !['ur', 'ik', 'tät', 'al', 'at', 'iv', 'ös', 'on', 'ier'].includes(s)) { len = 'short'; reason = 'cluster'; }
          else if (SHORT_STEMS.has(s)) { len = 'short'; reason = 'short-list'; }
          else { len = 'long'; reason = reachesVowel ? 'open' : 'single'; }
        } else if (LONG_CLUSTER.test(s) && first) { len = 'long'; reason = 'list'; }
        else { len = 'short'; reason = 'cluster'; }
      }
      const ipa = (len === 'long' ? LONG : len === 'short' ? SHORT : TENSE)[g] ?? g;
      emit(ipa);
      lastLong = len === 'long';
      if (first) lengthStep(g, ipa, reason);
      continue;
    }

    // Consonants.
    const g = t.g;
    const nx = toks[j + 1];
    const pv = prevReal(j);
    const pieceStart = j === 0;
    switch (g) {
      case 'b': case 'bb': case 'd': case 'dd': case 'g': case 'gg': {
        const voiced = nx ? (nx.v || (['l', 'r', 'n'].includes(nx.g) && (pieceStart || !!pv?.v) && vowelAt(j + 2))) : nextStartsVowel;
        const plain = g[0] === 'g' ? 'ɡ' : g[0];
        const hard = { b: 'p', d: 't', g: 'k' }[g[0] as 'b' | 'd' | 'g'];
        if (voiced) emit(plain);
        else {
          emit(hard);
          steps.push({ ruleId: 'final-devoicing', before: `${word}：${g[0]}`, after: `[${hard}]`, note: '字尾或子音前的 b、d、g 唸成清音 [p t k]（字尾清化 Auslautverhärtung）' });
        }
        break;
      }
      case 'dt': emit('t'); break;
      case 's': {
        if (pieceStart && (nx?.g === 'p' || nx?.g === 't') && !isAffix) {
          emit('ʃ');
          steps.push({ ruleId: 'sp-st', before: `${word}：s${nx.g}`, after: `[ʃ${nx.g}]`, note: '詞幹開頭的 sp、st 唸 [ʃp] [ʃt]；詞中、詞尾的 sp、st 照字面唸（Fenster、ist）' });
        } else if (vowelAt(j + 1) && (pieceStart || !!pv?.v || ['l', 'm', 'n', 'r', 'ng', 'll', 'mm', 'nn', 'rr'].includes(pv?.g ?? ''))) {
          emit('z');
          steps.push({ ruleId: 'letters', before: `${word}：s`, after: '[z]', note: 's 在母音前唸濁音 [z]（ss、ß 永遠是 [s]）' });
        } else emit('s');
        break;
      }
      case 'ss': case 'ß': emit('s'); break;
      case 'sch': emit('ʃ'); break;
      case 'tsch': emit('tʃ'); break;
      case 'ch': {
        let ipa: string;
        if (pieceStart && idx === 0) ipa = /^ch(ef|ance|ampagner|auffeur|arme)/.test(s) ? 'ʃ' : /^ch(ip|eck|at)/.test(s) ? 'tʃ' : /^ch[rlaou]/.test(s) ? 'k' : 'ç';
        else if (pv?.v && /[aou]$/.test(pv.g) && pv.g !== 'eu' && pv.g !== 'äu' && j > 0 && (toks[j - 1].v || silentH.has(j - 1))) ipa = 'x';
        else ipa = 'ç';
        emit(ipa);
        if (ipa === 'x' || ipa === 'ç') {
          steps.push({ ruleId: 'ich-ach', before: `${word}：ch`, after: `[${ipa}]`, note: ipa === 'x' ? 'a、o、u、au 後的 ch 唸舌根的 [x]（ach-Laut）' : 'e、i、ä、ö、ü、ei、eu 和子音後的 ch 唸 [ç]（ich-Laut）' });
        }
        break;
      }
      case 'chs': {
        if (CHS_KEEP.test(s)) {
          emit('çs');
          steps.push({ ruleId: 'ich-ach', before: `${word}：ch`, after: '[ç]', note: 'nächst、höchst 的 chs 是 ch＋st，不唸 [ks]' });
        } else {
          emit('ks');
          steps.push({ ruleId: 'ich-ach', before: `${word}：chs`, after: '[ks]', note: '同一個詞幹裡的 chs 唸 [ks]（sechs、wachsen）' });
        }
        break;
      }
      case 'ck': case 'k': case 'kk': emit('k'); break;
      case 'c': emit(/[eiäy]/.test(nx?.g[0] ?? '') ? 'ts' : 'k'); break;
      case 'qu': emit('kv'); steps.push({ ruleId: 'letters', before: `${word}：qu`, after: '[kv]', note: 'qu 唸 [kv]' }); break;
      case 'x': emit('ks'); break;
      case 'z': case 'zz': case 'tz': emit('ts'); break;
      case 'v': {
        const loanV = loanPre || piece.k === 'loan' || V_LOAN.test(s) || V_LOAN.test(word.toLowerCase());
        const ipa = loanV && (vowelAt(j + 1) || nx?.g === 'l' || nx?.g === 'r') ? 'v' : 'f';
        emit(ipa);
        steps.push({ ruleId: 'letters', before: `${word}：v`, after: `[${ipa}]`, note: ipa === 'f' ? 'v 在德文固有詞唸 [f]（Vater、viel、von）' : '外來語的 v 唸 [v]（Vase、Universität）' });
        break;
      }
      case 'w': emit('v'); break;
      case 'f': case 'ff': case 'ph': emit('f'); break;
      case 'pf': emit('pf'); break;
      case 'p': case 'pp': emit('p'); break;
      case 't': case 'tt': case 'th':
        emit(loanPre && nx?.g === 'i' && j + 1 === toks.length - 1 && nextStartsVowel ? 'ts' : 't');
        break;
      case 'h':
        if (!silentH.has(j) && vowelAt(j + 1)) emit('h');
        break;
      case 'j': emit('j'); break;
      case 'l': case 'll': emit('l'); break;
      case 'm': case 'mm': emit('m'); break;
      case 'n': case 'nn': emit(nx && (nx.g === 'k' || nx.g === 'kk' || nx.g === 'ck') ? 'ŋ' : 'n'); break;
      case 'ng': emit('ŋ'); break;
      case 'r': case 'rr': {
        if (vowelAt(j + 1) || pieceStart || !pv?.v || g === 'rr') emit('ʁ');
        else if (lastLong) {
          emit('ɐ̯');
          steps.push({ ruleId: 'r-vocalization', before: `${word}：r`, after: '[ɐ̯]', note: '長母音後、音節尾的 r 母音化成 [ɐ̯]（短母音後仍可唸 [ʁ]）' });
        } else emit('ʁ');
        break;
      }
      default: emit(g);
    }
  }
  if (affixSchwa) steps.push({ ruleId: 'schwa', before: `-${s}`, after: `[${out.map((p) => p.p).join('')}]`, note: '字尾裡不重讀的 e 唸弱化的 [ə]' });
  return out;
}

// ---------------------------------------------------------------- stress

function assignStress(pieces: Piece[]): void {
  for (const p of pieces) p.stress = 0;
  const loanIdx = pieces.map((p) => p.k).lastIndexOf('loan');
  if (loanIdx >= 0) {
    pieces[loanIdx].stress = 1;
    // Funktionsfähig: later parts of a compound keep a secondary stress.
    pieces.forEach((p, i) => { if (i > loanIdx && p.k === 'stem') p.stress = 2; });
    return;
  }
  let primary = false;
  pieces.forEach((p, i) => {
    if (!['sep', 'npre', 'stem'].includes(p.k)) return;
    if (!primary) {
      p.stress = 1;
      primary = true;
      return;
    }
    const prev = pieces[i - 1];
    if (prev && NO_SECONDARY_AFTER.has(prev.t) && i === 1) return;
    p.stress = 2;
  });
}

function placeMarks(phs: Ph[], pieces: Piece[]): Ph[] {
  const out = [...phs];
  // From the end, so earlier indexes stay valid.
  for (let idx = pieces.length - 1; idx >= 0; idx--) {
    const s = pieces[idx].stress;
    const inPiece = out.map((p, k) => (p.piece === idx ? k : -1)).filter((k) => k >= 0);
    if (!inPiece.length) continue;
    const internal = inPiece.filter((k) => out[k].mark);
    if (internal.length) {
      for (const k of internal) {
        if (!s) out.splice(k, 1);
        else if (s === 2) out[k] = { ...out[k], p: 'ˌ' };
      }
      continue;
    }
    if (!s) continue;
    const fulls = inPiece.filter((k) => out[k].full);
    const vk = pieces[idx].stressAt === 'last' ? fulls[fulls.length - 1] : fulls[0];
    if (vk === undefined) continue;
    let m = vk;
    while (m - 1 >= 0 && out[m - 1].piece === idx && !out[m - 1].v && !out[m - 1].mark) m--;
    if (pieces[idx].stressAt === 'last') {
      // Inside the piece: keep only a legal onset (fan-tas-tisch, not f-antas).
      while (m < vk - 1 && !ONSET_CLUSTERS.has(out.slice(m, vk).map((p) => p.p).join(''))) m++;
    }
    const leading = out.slice(m, vk).filter((p) => p.p !== 'i̯');
    if (!leading.length && m > 0) {
      // Vowel-initial ending: take the longest legal onset from before it.
      let a = m;
      while (a - 1 >= 0 && !out[a - 1].v && !out[a - 1].mark && out[a - 1].p !== 'ɐ̯') a--;
      const cluster = out.slice(a, m).map((p) => p.p);
      let take = 0;
      for (let n = cluster.length; n >= 1; n--) {
        // A glide joins the onset: Patient [paˈtsi̯ɛnt].
        const c = cluster.slice(-n).filter((p) => p !== 'i̯');
        if (c.length === 0 || (c.length === 1 && c[0] !== 'ŋ' && c[0] !== 'ʔ') || ONSET_CLUSTERS.has(c.join(''))) { take = n; break; }
      }
      m -= take;
    }
    out.splice(m, 0, { p: s === 1 ? 'ˈ' : 'ˌ', v: false, mark: true, piece: idx });
  }
  return out;
}

function stressStep(word: string, pieces: Piece[], ipa: string): RuleStep | null {
  const kinds = pieces.map((p) => p.k);
  const structure = pieces.filter((p) => p.k !== 'end').map((p, i, arr) => p.t + (i < arr.length - 1 ? (p.k === 'sep' ? '|' : '+') : '')).join('');
  const shown = /^\p{Lu}/u.test(word) ? structure[0].toUpperCase() + structure.slice(1) : structure;
  const loan = pieces.find((p) => p.k === 'loan');
  let note: string | null = null;
  if (loan) note = `外來語的字尾 -${loan.t} 帶重音，前面的母音唸短`;
  else if (pieces.some((p) => p.stressAt === 'last')) note = '外來語的形容詞 -isch：重音在 -isch 前面那個音節（elektrisch、politisch）';
  else {
    const firstStressed = pieces.find((p) => p.stress === 1);
    const before = firstStressed ? pieces.slice(0, pieces.indexOf(firstStressed)) : [];
    if (before.some((p) => p.k === 'insep')) note = '不可分前綴（be-、ge-、ver-、er-…）不帶重音，重音落在詞幹';
    else if (firstStressed?.k === 'sep') {
      const two = prefixInfo(firstStressed.t)?.kind === 'both';
      note = two ? '兩用前綴可分時重讀前綴（不可分時重讀詞幹）' : '可分前綴（an-、auf-、aus-…）帶主重音，詞幹是次重音';
    } else if (firstStressed?.k === 'npre') note = '名詞前綴 Un-、Ur- 帶重音';
    else if (kinds.filter((k) => k === 'stem').length > 1) note = '複合詞：主重音在第一個成分';
  }
  if (!note || !ipa.includes('ˈ')) return null;
  return { ruleId: 'stress', before: shown, after: `[${ipa}]`, note };
}

// ---------------------------------------------------------------- words and sentences

interface WordResult {
  ipa: string;
  steps: RuleStep[];
  guessed: boolean;
  alt?: string;
}

function readPieces(word: string, pieces: Piece[]): { ipa: string; steps: RuleStep[] } {
  assignStress(pieces);
  const ctx: Ctx = { word, pieces, steps: [] };
  let phs: Ph[] = [];
  pieces.forEach((_, i) => { phs.push(...readPiece(ctx, i)); });
  const syllables = phs.filter((p) => p.v).length;
  phs = syllables > 1 ? placeMarks(phs, pieces) : phs.filter((p) => !p.mark);
  const ipa = phs.map((p) => p.p).join('');
  const steps = ctx.steps;
  if (syllables > 1) {
    const st = stressStep(word, pieces, ipa);
    if (st) steps.push(st);
  }
  return { ipa, steps };
}

const CACHE = new Map<string, WordResult>();

function readWord(raw: string, sentenceStart: boolean): WordResult {
  const key = `${raw}|${sentenceStart ? 1 : 0}`;
  const hit = CACHE.get(key);
  if (hit) return hit;
  const res = readWordUncached(raw, sentenceStart);
  CACHE.set(key, res);
  return res;
}

function readWordUncached(raw: string, sentenceStart: boolean): WordResult {
  const word = raw.replace(/[+|]/g, '');
  const lower = word.toLowerCase();
  const cap = /^\p{Lu}/u.test(word) && !sentenceStart;
  if (/[+|]/.test(raw)) {
    const pos: DeWord['pos'] = raw.includes('|') || (/^\p{Ll}/u.test(raw) && /n$/.test(raw)) ? 'V' : 'N';
    const r = readPieces(word, morphPieces(raw, pos));
    return { ...r, guessed: false };
  }
  if (NOUN_HOMOGRAPH[lower] && /^\p{Lu}/u.test(word)) return { ipa: NOUN_HOMOGRAPH[lower], steps: [], guessed: false };
  const noun = lex().words.get(lower)?.some((w) => w.pos === 'N');
  if (FUNC[lower] !== undefined && (!/^\p{Lu}/u.test(word) || (sentenceStart && !noun) || lower === 'sie' || lower === 'ihnen' || lower === 'ihr')) {
    return { ipa: FUNC[lower], steps: [], guessed: false };
  }
  const abbr = abbreviation(word);
  if (abbr) return { ipa: abbr, steps: [], guessed: false };
  if (OVERRIDE[lower]) {
    return { ipa: OVERRIDE[lower], steps: [], guessed: false };
  }
  const { words } = lex();
  const listed = words.get(lower);
  const known = parseKnown(lower, /^\p{Lu}/u.test(word) || cap);
  const pieces = known ?? guessPieces(lower, /^\p{Lu}/u.test(word));
  const r = readPieces(word, pieces);
  let alt: string | undefined;
  if (listed && listed.length > 1) {
    const readings = listed.map((w) => ({ w, ipa: readPieces(word, morphPieces(w.morph, w.pos)).ipa }));
    const distinct = [...new Map(readings.map((x) => [x.ipa, x])).values()];
    if (distinct.length > 1) alt = `${word} 有 ${distinct.length} 種讀法：${distinct.map((x) => `${x.w.morph} [${x.ipa}]（${x.w.gloss}）`).join('；')}。`;
  }
  return { ...r, guessed: !known, ...(alt ? { alt } : {}) };
}

/** IPA for one German word, without brackets. */
export function germanIpa(word: string): string {
  return readWord(word.trim(), true).ipa;
}

function uniqSteps(steps: RuleStep[]): RuleStep[] {
  const seen = new Set<string>();
  return steps.filter((s) => {
    const key = `${s.ruleId}|${s.before}|${s.after}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function analyzeGerman(input: string): Analysis {
  const text = input.trim();
  const words = text.match(/[A-Za-zÄÖÜäöüß+|]+/g) ?? [];
  if (!words.length) return { input: text, output: '', steps: [], notes: ['請輸入德文。'] };
  const steps: RuleStep[] = [];
  const notes: string[] = [];
  const guessed: string[] = [];
  const out: string[] = [];
  let sentenceStart = true;
  const tokens = text.split(/(\s+|[-–—/])/);
  for (const tok of tokens) {
    const w = tok.match(/[A-Za-zÄÖÜäöüß+|]+/);
    if (!w) continue;
    const r = readWord(w[0], sentenceStart);
    out.push(r.ipa);
    steps.push(...r.steps);
    if (r.guessed) guessed.push(w[0].replace(/[+|]/g, ''));
    if (r.alt) notes.push(r.alt);
    sentenceStart = /[.!?:]["“”»«]?$/.test(tok);
  }
  const output = out.join(' ');
  if (guessed.length) {
    const list = [...new Set(guessed)];
    notes.push(`${list.slice(0, 8).join('、')}${list.length > 8 ? ' 等' : ''} 不在詞庫裡，讀音是照拼字規則推測的；長母音與重音可能不準。` +
      (words.length === 1 ? '可以用 + 標不可分的部分、| 標可分前綴再查一次，例如 über+setzen、an|kommen。' : ''));
  }
  if (output.includes('ən')) {
    notes.push('-en 這裡寫成 [ən]；平常說話多半把 [ə] 吞掉，唸成音節化的 [n̩]（haben [ˈhaːbn̩]）。');
  }
  return { input: text, output, steps: uniqSteps(steps), notes };
}
