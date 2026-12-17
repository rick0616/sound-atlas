/**
 * Pure phonetic conversion helpers (no DOM / WASM imports, SSR-safe):
 * - Baxter (1992) Middle Chinese -> readable IPA & eSpeak-NG `cmn` phonemes
 * - Taiwanese Tâi-lô -> eSpeak-NG `cmn` phonemes
 * - Cantonese Jyutping -> eSpeak-NG `yue` phonemes
 * - Japanese Hepburn romaji -> Hiragana (for Web Speech API `ja-JP`)
 */

const BAXTER_INITIALS: [string, { ipa: string; espeak: string; voiced: boolean }][] = [
  ['tsyh', { ipa: 'tɕʰ', espeak: 'tS;h', voiced: false }],
  ['tsrh', { ipa: 'ʈʂʰ', espeak: 'ts.h', voiced: false }],
  ['tsy', { ipa: 'tɕ', espeak: 'tS;', voiced: false }],
  ['dzy', { ipa: 'dʑ', espeak: 'dZ;', voiced: true }],
  ['tsr', { ipa: 'ʈʂ', espeak: 'ts.', voiced: false }],
  ['dzr', { ipa: 'ɖʐ', espeak: 'dZ', voiced: true }],
  ['tsh', { ipa: 'tsʰ', espeak: 'tsh', voiced: false }],
  ['trh', { ipa: 'ʈʰ', espeak: 'th', voiced: false }],
  ['sy', { ipa: 'ɕ', espeak: 'S;', voiced: false }],
  ['zy', { ipa: 'ʑ', espeak: 'z;', voiced: true }],
  ['sr', { ipa: 'ʂ', espeak: 's.', voiced: false }],
  ['zr', { ipa: 'ʐ', espeak: 'z.', voiced: true }],
  ['ts', { ipa: 'ts', espeak: 'ts', voiced: false }],
  ['dz', { ipa: 'dz', espeak: 'dz', voiced: true }],
  ['ph', { ipa: 'pʰ', espeak: 'ph', voiced: false }],
  ['th', { ipa: 'tʰ', espeak: 'th', voiced: false }],
  ['kh', { ipa: 'kʰ', espeak: 'kh', voiced: false }],
  ['ng', { ipa: 'ŋ', espeak: 'N', voiced: true }],
  ['ny', { ipa: 'ɲ', espeak: 'n^', voiced: true }],
  ['nr', { ipa: 'ɳ', espeak: 'n.', voiced: true }],
  ['tr', { ipa: 'ʈ', espeak: 't', voiced: false }],
  ['dr', { ipa: 'ɖ', espeak: 'd', voiced: true }],
  ["'", { ipa: 'ʔ', espeak: '?', voiced: false }],
  ['p', { ipa: 'p', espeak: 'p', voiced: false }],
  ['t', { ipa: 't', espeak: 't', voiced: false }],
  ['k', { ipa: 'k', espeak: 'k', voiced: false }],
  ['b', { ipa: 'b', espeak: 'b', voiced: true }],
  ['d', { ipa: 'd', espeak: 'd', voiced: true }],
  ['g', { ipa: 'ɡ', espeak: 'g', voiced: true }],
  ['m', { ipa: 'm', espeak: 'm', voiced: true }],
  ['n', { ipa: 'n', espeak: 'n', voiced: true }],
  ['l', { ipa: 'l', espeak: 'l', voiced: true }],
  ['s', { ipa: 's', espeak: 's', voiced: false }],
  ['z', { ipa: 'z', espeak: 'z', voiced: true }],
  ['x', { ipa: 'x', espeak: 'x', voiced: false }],
  ['h', { ipa: 'ɣ', espeak: 'Q', voiced: true }],
  ['y', { ipa: 'j', espeak: 'j', voiced: true }],
];

type BaxterTone = 'ping' | 'shang' | 'qu' | 'ru';

interface ParsedBaxter {
  iniIpa: string;
  iniEspeak: string;
  voiced: boolean;
  body: string;
  coda: string;
  tone: BaxterTone;
}

function parseBaxter(raw: string): ParsedBaxter {
  let s = raw.trim().split('/')[0].trim();

  let toneFlag: 'X' | 'H' | null = null;
  if (s.endsWith('X')) {
    toneFlag = 'X';
    s = s.slice(0, -1);
  } else if (s.endsWith('H')) {
    toneFlag = 'H';
    s = s.slice(0, -1);
  }

  let iniIpa = '';
  let iniEspeak = '';
  let voiced = false;
  for (const [prefix, info] of BAXTER_INITIALS) {
    if (s.startsWith(prefix)) {
      iniIpa = info.ipa;
      iniEspeak = info.espeak;
      voiced = info.voiced;
      s = s.slice(prefix.length);
      break;
    }
  }

  let coda = '';
  if (s.endsWith('ng')) {
    coda = 'ng';
    s = s.slice(0, -2);
  } else if (/[mnpkt]$/.test(s)) {
    coda = s.slice(-1);
    s = s.slice(0, -1);
  }

  const tone: BaxterTone =
    toneFlag === 'X' ? 'shang' : toneFlag === 'H' ? 'qu' : /[ptk]/.test(coda) ? 'ru' : 'ping';

  return { iniIpa, iniEspeak, voiced, body: s, coda, tone };
}

const IPA_CODA: Record<string, string> = {
  ng: 'ŋ',
  m: 'm',
  n: 'n',
  p: 'p̚',
  t: 't̚',
  k: 'k̚',
};

const TONE_IPA: Record<BaxterTone, [voiceless: string, voiced: string]> = {
  ping: ['˦˦', '˨˨'],
  shang: ['˧˥', '˨˩˦'],
  qu: ['˥˩', '˨˩'],
  ru: ['', ''],
};

/** Convert a Baxter (1992) Middle Chinese transcription into approximate readable IPA. */
export function baxterToIpa(mc: string): string {
  const { iniIpa, voiced, body, coda, tone } = parseBaxter(mc);
  const ipaBody = body
    .replace(/ae/g, 'æ')
    .replace(/ea/g, 'ɛ')
    .replace(/\+/g, 'ɨ');
  const ipaCoda = coda ? (IPA_CODA[coda] ?? coda) : '';
  const ipaTone = TONE_IPA[tone][voiced ? 1 : 0];
  return `${iniIpa}${ipaBody}${ipaCoda}${ipaTone}`;
}

/** Deterministic ASCII filename slug for a Baxter Middle Chinese reading (distinguishes ' / X / H). */
export function mcAudioSlug(baxter: string): string {
  return baxter
    .trim()
    .replace(/^'/, 'q_')
    .replace(/X$/, '_x')
    .replace(/H$/, '_h')
    .toLowerCase();
}

const ESPEAK_TONE: Record<BaxterTone, [voiceless: string, voiced: string]> = {
  ping: ['44', '22'],
  shang: ['35', '214'],
  qu: ['51', '21'],
  ru: ['44', '22'],
};

const PALATAL_ESPEAK = new Set(['tS;', 'tS;h', 'dZ;', 'S;', 'z;', 'n^', 'j']);

function mapBaxterBodyToEspeak(rawBody: string, iniEspeak: string, hasCoda: boolean): string {
  let b = rawBody;
  if (PALATAL_ESPEAK.has(iniEspeak) && b.startsWith('ji')) {
    b = b.slice(1);
  }

  // Handle medial j/w + rime combinations cleanly for ph_cmn.
  let prefix = '';
  if (b.startsWith('jw')) {
    prefix = 'jw';
    b = b.slice(2);
  } else if (b.startsWith('j')) {
    prefix = 'j';
    b = b.slice(1);
  } else if (b.startsWith('w')) {
    prefix = 'w';
    b = b.slice(1);
  }

  let rime: string;
  switch (b) {
    case 'uw':
      rime = hasCoda ? 'u' : 'ou';
      break;
    case 'aew':
      rime = hasCoda ? 'au' : 'Au';
      break;
    case 'ae':
      rime = 'a';
      break;
    case 'ea':
      rime = 'E';
      break;
    case 'aj':
      rime = 'ai';
      break;
    case 'oj':
      rime = 'oi';
      break;
    case 'ej':
      rime = 'ei';
      break;
    case 'ij':
      rime = 'i';
      break;
    case 'a':
      rime = 'A';
      break;
    case 'e':
      rime = 'E';
      break;
    case '+':
      rime = '@';
      break;
    default:
      rime = b
        .replace(/ae/g, 'a')
        .replace(/ea/g, 'E')
        .replace(/uw/g, hasCoda ? 'u' : 'ou')
        .replace(/\+/g, '@')
        .replace(/j$/g, 'i')
        .replace(/w$/g, 'u')
        .replace(/a/g, 'A')
        .replace(/e/g, 'E');
      break;
  }

  return `${prefix}${rime}`;
}

/** Convert Baxter (1992) Middle Chinese transcription into an eSpeak-NG `cmn` phoneme string `[[...]]`. */
export function baxterToEspeak(mc: string): string {
  const { iniEspeak, voiced, body, coda, tone } = parseBaxter(mc);
  const eCoda = coda === 'ng' ? 'N' : coda;
  const eBody = mapBaxterBodyToEspeak(body, iniEspeak, Boolean(eCoda));
  const eTone = ESPEAK_TONE[tone][voiced ? 1 : 0];
  return `[[${iniEspeak}${eBody}${eCoda}${eTone}]]`;
}

const TAILO_INITIALS = ['tsh', 'ts', 'ph', 'th', 'kh', 'ng', 'p', 't', 'k', 'b', 'g', 'm', 'n', 'l', 'h', 's', 'j'];

function tailoSyllableToEspeak(raw: string): string {
  const nfd = raw.trim().normalize('NFD');
  if (!nfd) return '';

  let tone = '';
  if (nfd.includes('\u0301')) tone = '51';
  else if (nfd.includes('\u0300')) tone = '21';
  else if (nfd.includes('\u0302')) tone = '35';
  else if (nfd.includes('\u0304')) tone = '33';
  else if (nfd.includes('\u030D')) tone = '44';

  const base = nfd.replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (!tone) {
    tone = /[ptkh]$/.test(base) ? '33' : '55';
  }

  // Standalone syllabic nasals
  if (base === 'ng') return `N-${tone}`;
  if (base === 'm') return `m-${tone}`;

  let ini = '';
  let rest = base;
  for (const cand of TAILO_INITIALS) {
    if (base.startsWith(cand) && base.length > cand.length) {
      ini = cand;
      rest = base.slice(cand.length);
      break;
    }
  }

  const pal = rest.startsWith('i');
  let eIni = ini;
  switch (ini) {
    case 'tsh':
      eIni = pal ? 'tS;h' : 'tsh';
      break;
    case 'ts':
      eIni = pal ? 'tS;' : 'ts';
      break;
    case 's':
      eIni = pal ? 'S;' : 's';
      break;
    case 'j':
      eIni = pal ? 'z;' : 'z';
      break;
    case 'ng':
      eIni = 'N';
      break;
  }

  let eCoda = '';
  if (rest.endsWith('ng')) {
    eCoda = 'N';
    rest = rest.slice(0, -2);
  } else if (rest.endsWith('nn')) {
    // Approximate nasalized vowel when synthesized through cmn
    eCoda = 'n';
    rest = rest.slice(0, -2);
  } else if (rest.endsWith('h')) {
    eCoda = '?';
    rest = rest.slice(0, -1);
  } else if (/[mnptk]$/.test(rest)) {
    eCoda = rest.slice(-1);
    rest = rest.slice(0, -1);
  }

  let eVowel = '';
  if (rest === 'oo') eVowel = 'o';
  else if (rest === 'o') eVowel = 'o-';
  else if (rest === 'ioo') eVowel = 'io';
  else if (rest === 'ia' && (eCoda === 'n' || eCoda === 't')) eVowel = 'iE';
  else if (rest === 'ai') eVowel = 'ai';
  else if (rest === 'uai') eVowel = 'uai';
  else if (rest === 'au') eVowel = 'Au';
  else if (rest === 'iau') eVowel = 'iAu';
  else {
    eVowel = rest
      .replace(/oo/g, 'o')
      .replace(/o/g, eCoda || rest.length > 1 ? 'o' : 'o-')
      .replace(/a/g, 'A')
      .replace(/e/g, 'E');
  }

  return `${eIni}${eVowel}${eCoda}${tone}`;
}

/** Convert Taiwanese Tâi-lô romanization into an eSpeak-NG `cmn` phoneme string `[[...]]`. */
export function tailoToEspeak(tl: string): string {
  const first = tl.split('/')[0].trim().replace(/^--/, '');
  const parts = first.split(/[\s-]+/).map(tailoSyllableToEspeak).filter(Boolean);
  return `[[${parts.join(' ')}]]`;
}

const YUE_NG_FINALS = new Set(['ang', 'aang', 'eng', 'ing', 'oeng', 'ong', 'ung']);

function jyutpingSyllableToEspeak(raw: string): string {
  const clean = raw.trim().toLowerCase();
  const m = clean.match(/^([a-z]+)([1-6])$/);
  if (!m) return clean;
  const [, body, tone] = m;

  // Syllabic nasals
  if (body === 'ng') return `N-${tone}`;
  if (body === 'm') return `m-${tone}`;

  // Extract onset (longest match first)
  let onset = '';
  let rime = body;
  for (const cand of ['gw', 'kw', 'ng', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'w', 'z', 'c', 's', 'j']) {
    if (body.startsWith(cand) && body.length > cand.length) {
      // Avoid splitting 'yu' or 'eo' wrongly — 'y'/'e' aren't in candidate list.
      // For 'ng' followed by vowel: onset is 'N'.
      onset = cand === 'ng' ? 'N' : cand;
      rime = body.slice(cand.length);
      break;
    }
  }

  // `ph_yue` has built-in *-ng vowel phonemes (ung, ing, ong, eng, ang, aang, oeng)
  // where tone follows the vowel phoneme; for -m/-n/-p/-t/-k codas, tone precedes the coda.
  if (YUE_NG_FINALS.has(rime)) {
    return `${onset}${rime}${tone}`;
  }
  const codaMatch = rime.match(/^(.*?)([mnptk])$/);
  if (codaMatch) {
    const [, vowel, coda] = codaMatch;
    return `${onset}${vowel}${tone}${coda}`;
  }
  return `${onset}${rime}${tone}`;
}

/** Convert Cantonese Jyutping into an eSpeak-NG `yue` phoneme string `[[...]]`. */
export function jyutpingToEspeak(jp: string): string {
  const first = jp.split('/')[0].trim();
  const parts = first.split(/\s+/).map(jyutpingSyllableToEspeak).filter(Boolean);
  return `[[${parts.join(' ')}]]`;
}

const HEPBURN_KANA: [string, string][] = [
  ['kya', 'きゃ'], ['kyu', 'きゅ'], ['kyo', 'きょ'],
  ['gya', 'ぎゃ'], ['gyu', 'ぎゅ'], ['gyo', 'ぎょ'],
  ['sha', 'しゃ'], ['shu', 'しゅ'], ['sho', 'しょ'],
  ['ja', 'じゃ'], ['ju', 'じゅ'], ['jo', 'じょ'],
  ['cha', 'ちゃ'], ['chu', 'ちゅ'], ['cho', 'ちょ'],
  ['nya', 'にゃ'], ['nyu', 'にゅ'], ['nyo', 'にょ'],
  ['hya', 'ひゃ'], ['hyu', 'ひゅ'], ['hyo', 'ひょ'],
  ['bya', 'びゃ'], ['byu', 'びゅ'], ['byo', 'びょ'],
  ['pya', 'ぴゃ'], ['pyu', 'ぴゅ'], ['pyo', 'ぴょ'],
  ['mya', 'みゃ'], ['myu', 'みゅ'], ['myo', 'みょ'],
  ['rya', 'りゃ'], ['ryu', 'りゅ'], ['ryo', 'りょ'],
  ['shi', 'し'], ['chi', 'ち'], ['tsu', 'つ'], ['fu', 'ふ'],
  ['ka', 'か'], ['ki', 'き'], ['ku', 'く'], ['ke', 'け'], ['ko', 'こ'],
  ['ga', 'が'], ['gi', 'ぎ'], ['gu', 'ぐ'], ['ge', 'げ'], ['go', 'ご'],
  ['sa', 'さ'], ['su', 'す'], ['se', 'せ'], ['so', 'そ'],
  ['za', 'ざ'], ['ji', 'じ'], ['zu', 'ず'], ['ze', 'ぜ'], ['zo', 'ぞ'],
  ['ta', 'た'], ['te', 'て'], ['to', 'と'],
  ['da', 'だ'], ['de', 'で'], ['do', 'ど'],
  ['na', 'な'], ['ni', 'に'], ['nu', 'ぬ'], ['ne', 'ね'], ['no', 'の'],
  ['ha', 'は'], ['hi', 'ひ'], ['he', 'へ'], ['ho', 'ほ'],
  ['ba', 'ば'], ['bi', 'び'], ['bu', 'ぶ'], ['be', 'べ'], ['bo', 'ぼ'],
  ['pa', 'ぱ'], ['pi', 'ぴ'], ['pu', 'ぷ'], ['pe', 'ぺ'], ['po', 'ぽ'],
  ['ma', 'ま'], ['mi', 'み'], ['mu', 'む'], ['me', 'め'], ['mo', 'も'],
  ['ya', 'や'], ['yu', 'ゆ'], ['yo', 'よ'],
  ['ra', 'ら'], ['ri', 'り'], ['ru', 'る'], ['re', 'れ'], ['ro', 'ろ'],
  ['wa', 'わ'], ['wo', 'を'],
  ['a', 'あ'], ['i', 'い'], ['u', 'う'], ['e', 'え'], ['o', 'お'],
];

/** Convert Hepburn romaji (with macrons) to Hiragana for Japanese TTS. */
export function jaRomajiToKana(romaji: string): string {
  const s = romaji
    .trim()
    .toLowerCase()
    .replace(/ā/g, 'aa')
    .replace(/ī/g, 'ii')
    .replace(/ū/g, 'uu')
    .replace(/ē/g, 'ei')
    .replace(/ō/g, 'ou');

  let out = '';
  let i = 0;
  while (i < s.length) {
    if (s[i] === 'n') {
      const next = s[i + 1];
      if (!next || !/[aiueoy]/.test(next)) {
        out += 'ん';
        i++;
        continue;
      }
    }
    if (i + 1 < s.length && s[i] === s[i + 1] && /[bcdfghjklmnpqrstvwxyz]/.test(s[i])) {
      out += 'っ';
      i++;
      continue;
    }
    let matched = false;
    for (const [rom, kana] of HEPBURN_KANA) {
      if (s.startsWith(rom, i)) {
        out += kana;
        i += rom.length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      out += s[i];
      i++;
    }
  }
  return out;
}
