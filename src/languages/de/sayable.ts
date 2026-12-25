/**
 * German text with its numbers, dates and abbreviations written out, for the voice in core/piper.
 * Left as they are, „am 24. Dezember“ ends the sentence after 24, „z. B.“ is two letters, and
 * 63,8 or 2026 come out as pieces that a listener puts together wrongly.
 */
const ONES = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const TENS = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];

function cardinal(n: number): string {
  if (n < 20) return ONES[n];
  const [ten, one] = [Math.floor(n / 10), n % 10];
  return (one === 1 ? 'einund' : one ? `${ONES[one]}und` : '') + TENS[ten];
}

/** A space between the parts: the voice says them more clearly than one long word. */
function inWords(n: number): string {
  const parts: string[] = [];
  const [millions, thousands, rest] = [Math.floor(n / 1e6), Math.floor(n / 1000) % 1000, n % 1000];
  if (millions) parts.push(millions === 1 ? 'eine Million' : `${inWords(millions)} Millionen`);
  if (thousands) parts.push(`${thousands === 1 ? 'ein' : inWords(thousands).replace(/eins$/, 'ein')}tausend`);
  if (rest >= 100) parts.push(`${rest < 200 ? 'ein' : ONES[Math.floor(rest / 100)]}hundert`);
  if (rest % 100 || !n) parts.push(cardinal(rest % 100));
  return parts.join(' ');
}

/** 1 agrees with what is counted: ein Euro, eine Stunde, but Nummer eins. */
const FEMININE = /^ (?:Million|Milliarde|Stunde|Minute|Sekunde|Person|Frau|Tonne|Stimme|Woche)(?!\p{L})/u;
const one = (after: string) => (FEMININE.test(after) ? 'eine' : /^ \p{Lu}/u.test(after) ? 'ein' : 'eins');

const NUMBER = /(?<![\p{L}\d.,])(\d{1,3}(?:\.\d{3})+|\d{1,9})(?:,(\d+))?(?![\d\p{L}]|[.,]\d)/gu;

function numbers(text: string): string {
  return text
    // 1,20 Euro: ein Euro zwanzig
    .replace(/(?<![\p{L}\d.,])([\d.]+),(\d\d) (Euro|Dollar|Franken)(?!\p{L})/gu, (_, whole: string, cents: string, coin: string) => `${whole} ${coin}${Number(cents) ? ` ${Number(cents)}` : ''}`)
    .replace(/(?<=^|\s)[-−](?=\d)/g, 'minus ')
    .replace(/(\d):(?=\d)/g, '$1 zu ')
    .replace(/(\d) ?%/g, '$1 Prozent')
    .replace(/(?<![\p{L}\d])(\d{1,2})(?:er(?!\p{L})|-(?=jähr))/gu, (all, n: string) => cardinal(Number(n)) + (all.endsWith('er') ? 'er' : ''))
    .replace(NUMBER, (all: string, whole: string, digits: string | undefined, at: number, line: string) => {
      // 030 is a telephone number or a code, and is read by its digits.
      if (/^0\d/.test(whole)) return all;
      const n = Number(whole.replace(/\./g, ''));
      const said = digits ? inWords(n) : inWords(n).replace(/eins$/, one(line.slice(at + all.length)));
      return digits ? `${said} Komma ${[...digits].map((d) => ONES[Number(d)]).join(' ')}` : said;
    });
}

/** 1 to 99, without its ending: vierundzwanzigst, dritt. */
function ordinal(n: number): string {
  const odd: Record<number, string> = { 1: 'erst', 3: 'dritt', 7: 'siebt', 8: 'acht' };
  return odd[n] ?? cardinal(n) + (n < 20 ? 't' : 'st');
}

const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const MONTH = `(?:${MONTHS.join('|')}|Jänner)`;
/** Words an ordinal agrees with: der dritte, am dritten. */
const WITH_E = 'der|die|das|diese|dieser|dieses|jede|jeder|jedes|welche|welcher|welches';
const WITH_EN = 'am|im|vom|zum|zur|beim|dem|den|des|ab|seit|bis|diesem|diesen|jedem|jeden|ihrem|ihren|seinem|seinen|einem|einen|unserem|unseren';
const LAST = { am: 'en', der: 'e' };

/** The ending after the word before: der dritte, am dritten, alone dritter (dates and Gipfel are masculine). */
const ending = (before: string) => (new RegExp(`^(?:${WITH_EN})$`, 'i').test(before) ? LAST.am : new RegExp(`^(?:${WITH_E})$`, 'i').test(before) ? LAST.der : 'er');

/** Before a number or a name they are one word; the full stop is not the end of the sentence. */
const WORDS: [RegExp, string][] = [
  [/\bz\. ?B\./g, 'zum Beispiel'],
  [/\bd\. ?h\./g, 'das heißt'],
  [/\bu\. ?a\./g, 'unter anderem'],
  [/\bu\. ?U\./g, 'unter Umständen'],
  [/\bo\. ?Ä\./g, 'oder Ähnliches'],
  [/\bi\. ?d\. ?R\./g, 'in der Regel'],
  [/\bs\. ?o\./g, 'siehe oben'],
  [/\bs\. ?u\./g, 'siehe unten'],
  [/\bv\. ?a\./g, 'vor allem'],
  [/\bn\. ?Chr\./g, 'nach Christus'],
  [/\bv\. ?Chr\./g, 'vor Christus'],
  [/\bbzw\./g, 'beziehungsweise'],
  [/\bca\./g, 'circa'],
  [/\bDr\./g, 'Doktor'],
  [/\bProf\./g, 'Professor'],
  [/\bNr\./g, 'Nummer'],
  [/\bAbs\./g, 'Absatz'],
  [/\bArt\. (?=\d)/g, 'Artikel '],
  [/\bStr\./g, 'Straße'],
  [/\bggf\./g, 'gegebenenfalls'],
  [/\bevtl\./g, 'eventuell'],
  [/\binkl\./g, 'inklusive'],
  [/\bvgl\./g, 'vergleiche'],
  [/\bsog\./g, 'sogenannte'],
  [/\bmind\./g, 'mindestens'],
  [/\bbzgl\./g, 'bezüglich'],
  [/\binsb\./g, 'insbesondere'],
  [/\bJh\./g, 'Jahrhundert'],
  [/\b(1|eine) Mio\./g, '$1 Million'],
  [/\bMio\./g, 'Millionen'],
  [/\b(1|eine) Mrd\./g, '$1 Milliarde'],
  [/\bMrd\./g, 'Milliarden'],
];

/** These may also end the sentence, and then their full stop does. */
const MAYBE_LAST: [string, string][] = [['usw', 'und so weiter'], ['etc', 'et cetera'], ['u\\. ?ä', 'und Ähnliches']];

/** What the voice takes for words, or for the wrong letters. */
const LETTERS: Record<string, string> = { AfD: 'A-F-D', KI: 'K-I', AKW: 'A-K-W', UN: 'U-N', EU: 'E-U', EuGH: 'E-U-G-H', GmbH: 'G-M-B-H', UNO: 'Uno', USA: 'U-S-A', ARD: 'A-R-D' };

const UNITS: [RegExp, string][] = [
  [/(\d) ?€/g, '$1 Euro'],
  [/€ ?(\d[\d.,]*\d|\d)/g, '$1 Euro'],
  [/(\d) ?\$/g, '$1 Dollar'],
  [/\$ ?(\d[\d.,]*\d|\d)/g, '$1 Dollar'],
  [/(\d) ?°C\b/g, '$1 Grad'],
  [/(\d) km\/h\b/g, '$1 Kilometer pro Stunde'],
  [/(\d) km\b/g, '$1 Kilometer'],
  [/(\d) kg\b/g, '$1 Kilogramm'],
  [/(\d) cm\b/g, '$1 Zentimeter'],
  [/(\d) m\b/g, '$1 Meter'],
];

/** neunzehnhundert neunundachtzig */
const oldYear = (y: string, end: string) => `${cardinal(Number(y.slice(0, 2)))}hundert${Number(y.slice(2)) ? ` ${cardinal(Number(y.slice(2)))}` : ''}${end}`;

export function sayable(text: string): string {
  let t = text.replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/\u00ad/g, '');
  for (const [from, to] of WORDS) t = t.replace(from, to);
  for (const [short, long] of MAYBE_LAST) {
    t = t.replace(new RegExp(`(?<!\\p{L})${short}\\.(?=["“”«»‘’)]*\\s*$|["“”«»‘’)]*\\s+\\p{Lu})`, 'gu'), `${long}.`).replace(new RegExp(`(?<!\\p{L})${short}\\.`, 'gu'), long);
  }
  for (const [from, to] of UNITS) t = t.replace(from, to);
  // 24.12.2026 and 24.12.: the month by its name.
  t = t.replace(/(?<![\d.])(0?[1-9]|[12]\d|3[01])\. ?(0?[1-9]|1[0-2])\.(?: ?(\d{4})(?!\d))?/g, (_, d: string, m: string, y?: string) => `${Number(d)}. ${MONTHS[Number(m) - 1]}${y ? ` ${y}` : ''}`);
  // am 24. Dezember, im 19. Jahrhundert, der 3. Platz; 24. Dezember without a word before.
  t = t.replace(new RegExp(`(?<![\\p{L}\\d.,])((?:${WITH_E}|${WITH_EN}) )?(\\d{1,2})\\.(?= \\p{L})(?=( ${MONTH}(?!\\p{L}))?)`, 'giu'), (all, before: string | undefined, n: string, month?: string) =>
    ((before || month) && Number(n) ? `${before ?? ''}${ordinal(Number(n))}${ending((before ?? '').trim())}` : all));
  // 8:30 Uhr and 8.30 Uhr
  t = t.replace(/(?<![\d.,:])([01]?\d|2[0-4])[:.]([0-5]\d) Uhr\b/g, (_, h: string, m: string) => `${Number(h)} Uhr${Number(m) ? ` ${Number(m)}` : ''}`);
  t = t.replace(/(?<![\d.,:/])1([1-9])(\d\d)(?![\d.,:]?\d)(er)?/g, (_, a: string, b: string, er?: string) => oldYear(`1${a}${b}`, er ?? ''));
  t = numbers(t.replace(/(\d) ?[–-] ?(?=\d)/g, '$1 bis '));
  return t.replace(/(?<![\p{L}\p{N}])(?:AfD|KI|AKW|UNO|UN|EuGH|EU|GmbH|USA|ARD)(?![\p{L}\p{N}])/gu, (a) => LETTERS[a]);
}
