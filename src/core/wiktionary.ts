/**
 * Minimal English-Wiktionary client: fetch a page's wikitext (CORS via origin=*)
 * and pull out the parts we show for one language section.
 */

const API = 'https://en.wiktionary.org/w/api.php';

const LANG_NAMES: Record<string, string> = {
  en: '英語', ja: '日語', de: '德語', fr: '法語', pt: '葡萄牙語', nl: '荷蘭語', it: '義大利語', es: '西班牙語',
  ru: '俄語', la: '拉丁語', grc: '古希臘語', el: '希臘語', zh: '漢語', cmn: '中文', ltc: '中古漢語', och: '上古漢語',
  sa: '梵語', mn: '蒙古語', 'ko-mid': '中世韓語', okm: '中世韓語', oko: '古韓語', ain: '阿伊努語', ar: '阿拉伯語',
  tr: '土耳其語', ko: '韓語', ojp: '上代日語', vi: '越南語', th: '泰語', hi: '印地語', pl: '波蘭語', cs: '捷克語',
};
export const langName = (code: string) => LANG_NAMES[code] ?? code;

export interface WiktParsed {
  title: string;
  hanja: string[];
  sinoChars: { char: string; gloss: string }[];
  loan?: { lang: string; word: string };
  native: boolean;
  /** Origin signalled by the FIRST etymology (pages may list homographs). */
  firstOrigin?: 'sino' | 'native' | 'loan';
  etymology?: string;
  senses: { pos?: string; text: string }[];
  related: { title: string; words: string[] }[];
}

/** Return the `==<Language>==` section of a page's wikitext. */
export function languageSection(wikitext: string, language: string): string | null {
  const start = wikitext.search(new RegExp(`^==\\s*${language}\\s*==\\s*$`, 'm'));
  if (start < 0) return null;
  const rest = wikitext.slice(start + 2);
  const end = rest.search(/^==[^=].*==\s*$/m);
  return end < 0 ? wikitext.slice(start) : wikitext.slice(start, start + 2 + end);
}

/** Split a template's inner text into positional and named params (no nesting support needed here). */
function params(inner: string): { pos: string[]; named: Record<string, string> } {
  const pos: string[] = [];
  const named: Record<string, string> = {};
  for (const p of inner.split('|').slice(1)) {
    const m = p.match(/^\s*([a-z0-9-]+)\s*=(.*)$/i);
    if (m) named[m[1]] = m[2].trim();
    else pos.push(p.trim());
  }
  return { pos, named };
}

/** Turn wikitext into readable plain text, rendering the common etymology templates. */
export function cleanWikitext(text: string): string {
  let s = text;
  for (let k = 0; k < 4; k++) {
    s = s.replace(/\{\{([^{}]*)\}\}/g, (_, inner: string) => {
      const name = inner.split('|')[0].trim().toLowerCase();
      const { pos, named } = params(inner);
      switch (name) {
        case 'bor': case 'bor+': case 'der': case 'der+': case 'inh': case 'inh+': case 'lbor': case 'bor-lite': case 'cal': case 'calque':
          return `${langName(pos[1] ?? '')}${pos[2] ? ` ${pos[2]}` : ''}${pos[4] || named.t ? `（${pos[4] || named.t}）` : ''}`;
        case 'cog': case 'noncog':
          return `${langName(pos[0] ?? '')} ${pos[1] ?? ''}`;
        case 'm': case 'l': case 'mention': case 'link': case 'l-self': case 'll':
          return `${pos[1] ?? ''}${pos[3] || named.t ? `（${pos[3] || named.t}）` : ''}`;
        case 'ko-etym-sino': {
          const out: string[] = [];
          for (let i = 0; i < pos.length; i += 2) out.push(`${pos[i]}${pos[i + 1] ? `（${pos[i + 1]}）` : ''}`);
          return `漢字語：${out.join(' + ')}`;
        }
        case 'ko-etym-native': return '固有語';
        case 'ko-etym-nativised': return `源自 ${pos[0] ?? ''}${pos[1] ? `（${pos[1]}）` : ''}`;
        case 'gloss': case 'gl': return `（${pos[0] ?? ''}）`;
        case 'w': case 'lang': return pos[pos.length - 1] ?? '';
        case 'ko-l': case 'ja-l': return pos.filter(Boolean).join(' ');
        case 'lb': case 'lbl': case 'label': return `(${pos.slice(1).join(', ')})`;
        case 'sense': case 's': return `(${pos[0] ?? ''})`;
        case 'q': case 'qualifier': case 'i': return `(${pos.join(', ')})`;
        default: return '';
      }
    });
  }
  return s
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')
    .replace(/\[https?:\/\/\S+\s([^\]]*)\]/g, '$1')
    .replace(/'''?/g, '')
    .replace(/<ref[^>]*\/>|<ref[^>]*>[\s\S]*?<\/ref>|<[^>]+>/g, '')
    .replace(/\s+([,.;:])/g, '$1')
    .replace(/\.{2,}/g, '.')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

const HEADER = /^(=+)\s*([^=]+?)\s*\1\s*$/;
const RELATED_HEADERS: Record<string, string> = {
  Synonyms: '同義詞', Antonyms: '反義詞', 'Derived terms': '衍生詞', 'Related terms': '相關詞',
  Compounds: '複合詞', 'See also': '參見', Hypernyms: '上位詞', Hyponyms: '下位詞', Coordinate: '同類詞',
};
/** Wiktionary part-of-speech headers, in the Chinese the site uses (Korean grammar terms: Determiner = 冠形詞). */
const POS: Record<string, string> = {
  Noun: '名詞', Verb: '動詞', Adjective: '形容詞', Adverb: '副詞', Pronoun: '代名詞', Numeral: '數詞', Particle: '助詞',
  Interjection: '感嘆詞', Determiner: '冠形詞', Suffix: '接尾詞', Prefix: '接頭詞', Phrase: '片語', 'Proper noun': '專有名詞', Counter: '量詞',
};

export function parseSection(title: string, section: string, script: RegExp): WiktParsed {
  const out: WiktParsed = { title, hanja: [], sinoChars: [], native: false, senses: [], related: [] };
  let header = '';
  let pos: string | undefined;
  const etym: string[] = [];
  const rel = new Map<string, Set<string>>();
  const addRel = (group: string, text: string) => {
    if (!rel.has(group)) rel.set(group, new Set());
    for (const w of text.match(script) ?? []) if (w !== title) rel.get(group)!.add(w);
  };

  for (const line of section.split('\n')) {
    const h = line.match(HEADER);
    if (h) {
      header = h[2].replace(/\s+\d+$/, '');
      if (POS[header]) pos = POS[header];
      continue;
    }
    for (const m of line.matchAll(/\|hanja=([^|}]+)/g)) {
      for (const w of m[1].split(/[,/]/).map((x) => x.trim()).filter(Boolean)) if (!out.hanja.includes(w)) out.hanja.push(w);
    }
    const sino = line.match(/\{\{ko-etym-sino\|([^{}]*)\}\}/i);
    if (sino) {
      const ps = sino[1].split('|').filter((p) => !p.includes('='));
      for (let i = 0; i < ps.length; i += 2) out.sinoChars.push({ char: ps[i], gloss: ps[i + 1] ?? '' });
      const word = out.sinoChars.map((c) => c.char).join('');
      if (word && !out.hanja.includes(word)) out.hanja.unshift(word);
      out.firstOrigin ??= 'sino';
    }
    if (/\{\{ko-etym-native\|/i.test(line)) {
      out.native = true;
      out.firstOrigin ??= 'native';
    }
    const loan = line.match(/\{\{(?:bor\+?|lbor|bor-lite|der\+?)\|[a-z-]+\|([a-z-]+)\|([^|}]+)/);
    if (loan && !out.loan && header.startsWith('Etymology') && !['ltc', 'och', 'zh', 'okm', 'oko', 'ko-mid'].includes(loan[1])) {
      out.loan = { lang: loan[1], word: loan[2] };
      out.firstOrigin ??= 'loan';
    }
    if (header.startsWith('Etymology') && line.trim()) etym.push(line);
    if (header in RELATED_HEADERS) addRel(RELATED_HEADERS[header], line.replace(/\{\{(?:q|qualifier|sense|gloss)\|[^}]*\}\}/g, ''));
    for (const m of line.matchAll(/\{\{(syn|ant)\|[a-z]+\|([^{}]*)\}\}/g)) addRel(m[1] === 'syn' ? '同義詞' : '反義詞', m[2]);
    if (/^#\s/.test(line) && out.senses.length < 8) {
      const text = cleanWikitext(line.replace(/^#\s*/, ''));
      if (text) out.senses.push({ pos, text });
    }
  }
  const e = cleanWikitext(etym.join(' '));
  if (e) out.etymology = e.length > 400 ? `${e.slice(0, 400)}…` : e;
  out.related = [...rel].filter(([, s]) => s.size).map(([t, s]) => ({ title: t, words: [...s].slice(0, 16) }));
  return out;
}

async function get(params: Record<string, string>): Promise<any> {
  const url = `${API}?${new URLSearchParams({ format: 'json', formatversion: '2', origin: '*', ...params })}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Wiktionary ${res.status}`);
  return res.json();
}

/** Which of these titles exist on Wiktionary (keeps input order). */
export async function existingTitles(titles: string[]): Promise<string[]> {
  if (!titles.length) return [];
  const data = await get({ action: 'query', titles: titles.slice(0, 50).join('|') });
  const found = new Set<string>((data.query?.pages ?? []).filter((p: any) => !p.missing).map((p: any) => p.title));
  return titles.filter((t) => found.has(t));
}

export async function fetchSection(title: string, language: string): Promise<string | null> {
  const data = await get({ action: 'parse', page: title, prop: 'wikitext', redirects: '1' });
  const text: string | undefined = data.parse?.wikitext;
  return text ? languageSection(text, language) : null;
}
