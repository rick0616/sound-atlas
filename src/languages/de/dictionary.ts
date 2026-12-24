/**
 * German dictionary panel: part of speech, gender, genitive and plural, principal parts,
 * comparison, IPA, English senses and etymology from Wiktionary (dict.ts), the site's own
 * gloss, the verbs built on the same base verb and the compounds that end
 * or start with a noun. No network beyond the files in public/data.
 */
import type { DictEntry, RelatedGroup, WordEntry } from '../../core/types';
import { allWords } from './allWords';
import { entriesOf, lemmasFor, loadDeDict, type DeDict, type DeEntry, type DeGender } from './dict';
import { detached, partsLine, type Entry } from './breakdown';
import { knownWord, newWord, type NewWord } from './compounds';
import { WORD_GLOSS } from './dictGlosses';
import { dictParts, foreignParts } from './dictParts';
import { glossLine, toEntry, type DeWord } from './lexicon';
import { shortSense } from './byEnglish';
import { deExamples, deMore, exampleOf, moreOf } from './more';
import { VERB_PREFIXES } from './prefixes';
import { nounSets } from './topics/synonyms';

const ART: Record<DeGender, string> = { m: 'der', f: 'die', n: 'das', pl: 'die' };
const GENDER_NAME: Record<DeGender, string> = { m: '陽性', f: '陰性', n: '中性', pl: '只有複數' };
const LANGS: Record<string, string> = {
  English: '英語', French: '法語', 'Middle French': '中古法語', 'Old French': '古法語', Latin: '拉丁語',
  'Medieval Latin': '中古拉丁語', 'New Latin': '新拉丁語', 'Late Latin': '晚期拉丁語', Italian: '義大利語',
  'Ancient Greek': '古希臘語', Greek: '希臘語', Spanish: '西班牙語', Portuguese: '葡萄牙語', Dutch: '荷蘭語',
  'Middle Dutch': '中古荷蘭語', 'Low German': '低地德語', 'Middle Low German': '中古低地德語', Russian: '俄語',
  Polish: '波蘭語', Czech: '捷克語', Arabic: '阿拉伯語', Turkish: '土耳其語', Yiddish: '意第緒語',
  Hebrew: '希伯來語', Japanese: '日語', Swedish: '瑞典語', Danish: '丹麥語', Norwegian: '挪威語',
};
const LOAN = new RegExp(`(?:Borrowed|Learned borrowing|Semi-learned borrowing|Unadapted borrowing) from (${Object.keys(LANGS).sort((a, b) => b.length - a.length).join('|')})\\b`);
const LATIN_FROM = /^From (Latin|Medieval Latin|New Latin|Late Latin|Ancient Greek|French|Italian|English)\b/;
const NATIVE = /\b(Middle High German|Old High German|Proto-West Germanic|Proto-Germanic)\b/;
// Old borrowings came through Old High German: Legende, Körper, schreiben.
const EARLY = /^From (?:Middle|Old) (?:High|Low) German(?:(?!cognate|related|compare|akin|influence|reinforced|whence).)*?\bfrom (?:Ecclesiastical |Vulgar )?(Latin|Late Latin|Medieval Latin|Old French|Middle French|French|Italian|Ancient Greek)\b/i;
const COMPOUND = /^(From |Compound of |Equivalent to )?\S+ \+ /;

/** What kind of word the etymology says it is: 外來語 ← 英語, 德語固有詞, 合成或派生. */
export function originOf(etym: string): Pick<DictEntry, 'origin' | 'originLabel' | 'loan'> {
  const loan = etym.match(LOAN) ?? etym.match(LATIN_FROM);
  if (loan) return { origin: 'loan', originLabel: `外來語 ← ${LANGS[loan[1]]}`, loan: { lang: LANGS[loan[1]], word: '' } };
  if (COMPOUND.test(etym)) return { origin: 'native', originLabel: '德語構詞（複合或派生）' };
  const early = etym.match(EARLY);
  if (early && LANGS[early[1]]) return { origin: 'loan', originLabel: `早年借進德語的字 ← ${LANGS[early[1]]}`, loan: { lang: LANGS[early[1]], word: '' } };
  if (NATIVE.test(etym)) return { origin: 'native', originLabel: '德語固有詞' };
  return { origin: 'unknown', originLabel: etym ? '詞源見下方' : '詞源：字典沒有寫' };
}

/** A loanword by its etymology, with no parts of its own given there: cutting it would invent a history. */
export const borrowed = (d: DeDict, lemma: string) =>
  entriesOf(d, lemma).some((e) => /\b(Latin|Greek|French|Italian|Spanish|English|Dutch|Russian|Hebrew|Yiddish)\b/.test(e.etymology) && !/ \+ /.test(e.etymology));

/** Past forms that are also, much more rarely, verbs of their own: suchten is what people did, not binge-gaming. */
const PAST = new Set(['brachte', 'suchten', 'schliefen', 'begaben']);

/**
 * Is `word`, which the site's lists only have as a form of `e` or by another
 * capital letter, more likely the dictionary's own word: Macht (machen), Leben
 * (leben), falls (Fall), bekannt (bekennen)? Not gefunden (finden) or zeit (Zeit).
 */
export function dictFirst(d: DeDict, word: string, e?: Entry, sentence?: string): boolean {
  const own = entriesOf(d, word);
  if (!own.length || e?.w.text === word || PAST.has(word)) return false;
  if (!e) return true;
  // Sie sagt die Reise ab: the prefix is there.
  if (sentence && detached(e.w).includes(word)) return false;
  const capital = /^\p{Lu}/u.test(word);
  const noun = e.w.pos === 'N';
  if (capital && !noun) return own.some((x) => x.pos === '名詞') && !sentence?.replace(/^[^\p{L}]+/u, '').startsWith(word);
  if (capital || e.w.text.toLowerCase() === word) return false;
  if (noun || own.some((x) => x.pos === '動詞')) return true;
  return own[0].rank < (entriesOf(d, e.w.text)[0]?.rank ?? Infinity);
}

const or = (xs: string[]) => xs.join('／');

/** A noun as it stands after its article: der Kater, der Vorgesetzte (ein Vorgesetzter), das Neue (ein Neues). */
function withArticle(e: DeEntry): string {
  const g = e.genders[0];
  const text = e.adjectival && /e[rs]$/.test(e.lemma) ? e.lemma.slice(0, -1) : e.lemma;
  return g ? `${ART[g]} ${text}` : text;
}

/** der Tag · des Tages／Tags · die Tage; die Leute（只有複數）. */
export function nounLine(e: DeEntry): string {
  if (e.adjectival && e.genders[0] !== 'pl') {
    const def = withArticle(e);
    const stem = def.slice(4);
    return [def, `ein${e.genders[0] === 'f' ? 'e' : ''} ${e.lemma}`, `${e.genders[0] === 'f' ? 'der' : 'des'} ${stem}n`, e.plural[0] === '-' ? '沒有複數' : `die ${stem}n`].join(' · ');
  }
  const g = e.genders.filter((x) => x !== 'pl');
  if (!g.length) return `die ${e.lemma}（只有複數）`;
  const head = `${or(g.map((x) => ART[x]))} ${e.lemma}`;
  const gen = e.genitive.length ? `des ${or(e.genitive)}` : '';
  const gNeedsDer = g.every((x) => x === 'f');
  const genText = gen && gNeedsDer ? `der ${or(e.genitive)}` : gen;
  const pl = e.plural[0] === '-' ? '沒有複數' : e.plural.length ? `die ${or(e.plural)}` : '';
  return [head, genText, pl].filter(Boolean).join(' · ');
}

/** verstehen – verstand – hat verstanden（er versteht）. */
export function verbLine(e: DeEntry): string {
  const v = e.verb;
  if (!v) return e.lemma;
  const aux = v.aux.map((a) => (a === 'sein' ? 'ist' : a === 'haben' ? 'hat' : a));
  const pp = v.participle.length ? `${aux.length ? `${or(aux)} ` : ''}${or(v.participle)}` : '';
  const parts = [e.lemma, or(v.past), pp].filter(Boolean).join(' – ');
  return v.present ? `${parts}（er ${v.present}）` : parts;
}

function facts(entries: DeEntry[]): NonNullable<DictEntry['facts']> {
  const out: NonNullable<DictEntry['facts']> = [];
  for (const e of entries) {
    if (e.pos === '名詞') {
      const notes = [
        ...e.genders.filter((x) => x !== 'pl').map((x) => GENDER_NAME[x]),
        e.weak ? 'n-Deklination（單數除主格外加 -(e)n）' : '',
        e.adjectival ? '跟形容詞一樣變格' : '',
      ].filter(Boolean);
      out.push({ label: '名詞', text: nounLine(e), note: notes.join('，') });
    } else if (e.pos === '動詞' && e.verb) {
      const notes = [e.separable ? '可分' : '', e.irregular ? '不規則' : e.strong ? '強變化' : '弱變化'].filter(Boolean);
      out.push({ label: '三態', text: verbLine(e), note: notes.join('，') });
    } else if (e.pos === '形容詞' && e.comparison) {
      const c = e.comparison;
      out.push({ label: '比較級', text: [or(c.comparative), or(c.superlative)].filter(Boolean).join(' – ') });
    }
  }
  const ipa = [...new Set(entries.map((e) => e.ipa).filter(Boolean))];
  if (ipa.length) out.push({ label: 'IPA', text: ipa.map((x) => `[${x}]`).join('　'), note: 'Wiktionary' });
  return out.filter((f, k) => out.findIndex((g) => g.label === f.label && g.text === f.text) === k);
}

const senseLabel = (e: DeEntry) => (e.pos === '名詞' && e.genders.length ? `${or(e.genders.map((g) => ART[g]))}` : e.pos);

/** Strip prefixes off a verb while what is left is still a verb: verstehen → stehen, anerkennen → kennen. */
export function baseVerb(d: DeDict, verb: string): string {
  const isVerb = (w: string) => entriesOf(d, w).some((e) => e.pos === '動詞');
  let cur = verb;
  for (let changed = true; changed;) {
    changed = false;
    for (const { prefix } of VERB_PREFIXES) {
      const rest = cur.slice(prefix.length);
      if (cur.startsWith(prefix) && rest.length >= 3 && isVerb(rest)) {
        cur = rest;
        changed = true;
        break;
      }
    }
  }
  return cur;
}

const FUGE = ['', 's', 'es', 'n', 'en', 'er', 'e'];

/** Is the first part of a compound a word: Geburts → Geburt, Sonn → Sonne, Feier. */
function isWordStem(d: DeDict, head: string): boolean {
  const lower = head.toLowerCase();
  if (lower.length < 3) return false;
  const cands = [...FUGE.map((f) => (f && lower.endsWith(f) ? lower.slice(0, -f.length) : lower)), lower + 'e', lower + 'en', lower + 'n'];
  return cands.some((c) => c.length >= 3 && d.byLower.has(c));
}

/** What a card shows and speaks: nouns with their article. */
export const sayOf = (e?: DeEntry) => (e?.pos === '名詞' && e.genders[0] ? withArticle(e) : undefined);

/** How a dictionary word is built, one line for its card. */
const builtLine = (d: DeDict, lemma: string) => {
  const parts = dictParts(d, lemma) ?? foreignParts(d, lemma) ?? (borrowed(d, lemma) ? null : knownWord(d, lemma)?.words);
  return parts ? partsLine(parts) : undefined;
};

/** A dictionary word in Chinese: as written for the site where that was done, else from Wiktionary (more.ts). */
export function chineseOf(lemma: string, pos: string | undefined): string | undefined {
  const noun = pos === '名詞' ? nounSets(lemma)[0]?.nouns.find((n) => n.text === lemma)?.gloss : undefined;
  return WORD_GLOSS.get(lemma) ?? noun ?? (moreOf(lemma, pos)?.zh || undefined);
}

/** A dictionary word for a chip: in Chinese where there is any, else in English. */
export function dictWord(d: DeDict, lemma: string): WordEntry {
  const e = entriesOf(d, lemma)[0];
  const say = sayOf(e);
  const etymology = builtLine(d, lemma);
  const en = shortSense(e?.senses[0] ?? '').split(';')[0];
  const zh = chineseOf(lemma, e?.pos);
  return { text: lemma, gloss: zh || en, ...(zh && en ? { en } : {}), ...(say ? { say } : {}), ...(etymology ? { etymology } : {}) };
}

function asEntry(d: DeDict, lemma: string, site: Map<string, DeWord>): WordEntry {
  const w = site.get(lemma);
  if (w) return toEntry(w);
  const e = dictWord(d, lemma);
  return { ...e, gloss: e.say ? `${e.say}：${e.gloss}` : e.gloss };
}

const byRank = (d: DeDict) => (a: string, b: string) => (entriesOf(d, a)[0]?.rank ?? Infinity) - (entriesOf(d, b)[0]?.rank ?? Infinity);

let siteWords: Map<string, DeWord> | null = null;
/** The site's own words by spelling. */
function site() {
  if (!siteWords) {
    siteWords = new Map();
    for (const w of allWords()) if (!siteWords.has(w.text)) siteWords.set(w.text, w);
  }
  return siteWords;
}

const verbs = new WeakMap<DeDict, string[]>();
const nouns = new WeakMap<DeDict, string[]>();
const lemmasOfPos = (cache: WeakMap<DeDict, string[]>, d: DeDict, pos: string) => {
  let list = cache.get(d);
  if (!list) {
    list = [...new Set(d.entries.filter((e) => e.pos === pos).map((e) => e.lemma))];
    cache.set(d, list);
  }
  return list;
};

/** Prefix verbs and compounds from the dictionary; the word family of a site word is on its breakdown (Breakdown.tsx). */
export function relatedGroups(d: DeDict, lemma: string, entries: DeEntry[]): RelatedGroup[] {
  const byText = site();
  const groups: RelatedGroup[] = [];

  if (entries.some((e) => e.pos === '動詞')) {
    const base = baseVerb(d, lemma);
    const family = lemmasOfPos(verbs, d, '動詞').filter((v) => v !== base && v !== lemma && v.endsWith(base) && baseVerb(d, v) === base);
    const list = [...(base !== lemma ? [base] : []), ...family.sort(byRank(d))].slice(0, 16);
    if (list.length) groups.push({ title: `同一個基本動詞 ${base} 的前綴動詞`, words: list.map((l) => asEntry(d, l, byText)) });
  }
  if (entries.some((e) => e.pos === '名詞') && lemma.length >= 3) {
    const lower = lemma.toLowerCase();
    const all = lemmasOfPos(nouns, d, '名詞');
    const ends = all.filter((n) => n.length > lemma.length + 2 && n.toLowerCase().endsWith(lower) && isWordStem(d, n.slice(0, -lemma.length))).sort(byRank(d)).slice(0, 12);
    if (ends.length) groups.push({ title: `以 ${lemma} 結尾的複合詞（性跟著 ${lemma}）`, words: ends.map((l) => asEntry(d, l, byText)) });
    const starts = all.filter((n) => {
      if (n.length <= lemma.length + 2 || !n.startsWith(lemma)) return false;
      const rest = n.slice(lemma.length).replace(/^(es|s|e|n|en)(?=[a-zäöü]{3})/, '');
      return d.byLemma.has(rest.charAt(0).toUpperCase() + rest.slice(1));
    }).sort(byRank(d)).slice(0, 12);
    if (starts.length) groups.push({ title: `以 ${lemma} 開頭的複合詞`, words: starts.map((l) => asEntry(d, l, byText)) });
  }
  return groups;
}

const enc = encodeURIComponent;

/** The word as typed, without the + and | the pronunciation lookup accepts, or punctuation. */
export const cleanQuery = (q: string) => q.trim().replace(/(?<=\p{L})[+|](?=\p{L})/gu, '').replace(/[.,!?;:"„“”«»()]/g, '');

const sourcesFor = (lemma: string) => [
  { label: 'DWDS', url: `https://www.dwds.de/wb/${enc(lemma)}` },
  { label: 'Duden', url: `https://www.duden.de/suchen/dudenonline/${enc(lemma)}` },
  { label: 'Wiktionary', url: `https://en.wiktionary.org/wiki/${enc(lemma)}#German` },
  { label: 'Verbformen', url: `https://www.verbformen.de/?w=${enc(lemma)}` },
];

/** A compound the dictionary lacks: everything here follows from its pieces (compounds.ts). */
function newWordEntry(d: DeDict, query: string, w: NewWord): DictEntry {
  const { entry, head } = w;
  const say = sayOf(entry);
  const noun = entry.pos === '名詞';
  return {
    query,
    lemma: entry.lemma,
    alternatives: [],
    origin: 'native',
    originLabel: '推測：由認得的詞組成',
    writings: [],
    chars: [],
    senses: [],
    gloss: `字面：${w.literal}`,
    ...(say ? { say } : {}),
    built: partsLine(w.words),
    pos: [entry.pos],
    facts: noun ? facts([entry]) : [],
    related: noun ? relatedGroups(d, head, entriesOf(d, head).filter((e) => e.pos === '名詞')).slice(0, 1) : [],
    sources: sourcesFor(entry.lemma),
    warnings: [
      ...(entry.lemma === query ? [] : [`「${query}」應該是 ${entry.lemma} 的變化形。`]),
      `內建字典沒有這個詞，所以只有字面意思，加進單字卡前請自己改成順的中文${noun && say ? `。性和複數照最後一個詞 ${head} 推出` : ''}。`,
    ],
  };
}

export async function germanDictionary(query: string, lemmaIn?: string): Promise<DictEntry> {
  let d: DeDict;
  try {
    // Without the second file there is only no Chinese for words the site does not have.
    [d] = await Promise.all([loadDeDict(), deMore.get().catch(() => null)]);
  } catch {
    throw new Error('德文字典載入失敗，請稍後再試。');
  }
  // The site's own words have their sentences already.
  if (!site().has(lemmaIn ?? lemmasFor(d, cleanQuery(query))[0])) await deExamples.get().catch(() => null);
  return dictionaryEntry(d, query, lemmaIn);
}

export function dictionaryEntry(d: DeDict, query: string, lemmaIn?: string): DictEntry {
  const word = cleanQuery(query);
  const candidates = lemmasFor(d, word);
  const fresh = candidates.length ? null : newWord(d, lemmaIn ?? word);
  if (fresh) return newWordEntry(d, word, fresh);
  const lemma = lemmaIn ?? candidates[0] ?? word;
  const entries = entriesOf(d, lemma);
  const warnings: string[] = [];
  if (!entries.length) warnings.push('內建字典（Wiktionary 約 3.2 萬個常用詞與新聞詞）沒有這個詞；可以用下方的 DWDS 或 Duden 查。');
  else if (lemma !== word && !lemmaIn) warnings.push(`「${word}」是 ${lemma} 的變化形。`);
  const etym = entries.find((e) => e.etymology)?.etymology ?? '';
  const siteWord = site().get(lemma);
  const zh = siteWord ? undefined : chineseOf(lemma, entries[0]?.pos);
  if (zh && zh === moreOf(lemma, entries[0]?.pos)?.zh) warnings.push('中文意思取自 Wiktionary，沒有逐字校對。');
  const say = sayOf(entries[0]);
  const built = builtLine(d, lemma);
  const ex = exampleOf(lemma, entries[0]?.pos);
  const form = ex?.de.match(/[\p{L}-]+/gu)?.find((t) => lemmasFor(d, t).includes(lemma));
  const ipa = entries[0]?.ipa.replace(/\u0361/g, '');
  return {
    query: word,
    lemma,
    alternatives: candidates.filter((c) => c !== lemma).slice(0, 6),
    ...originOf(etym),
    writings: [],
    chars: [],
    etymology: etym || undefined,
    senses: entries.flatMap((e) => e.senses.map((text, k) => ({ pos: k === 0 ? senseLabel(e) : undefined, text }))),
    sensesLabel: '釋義（英文 Wiktionary）',
    gloss: siteWord ? glossLine(siteWord) : zh,
    ...(say ? { say } : {}),
    ...(built ? { built } : {}),
    ...(ex ? { example: { text: ex.de, translation: ex.translation, ...(form ? { form } : {}) } } : {}),
    ...(ipa ? { pron: ipa } : {}),
    pos: [...new Set(entries.map((e) => e.pos))],
    facts: facts(entries),
    related: entries.length ? relatedGroups(d, lemma, entries) : [],
    sources: sourcesFor(lemma),
    warnings,
  };
}

/** Parts of speech of a dictionary form (名詞, 動詞…), for cards saved without one. */
export async function germanPartsOfSpeech(lemma: string): Promise<string[]> {
  const d = await loadDeDict();
  const own = entriesOf(d, lemma);
  const entries = own.length ? own : entriesOf(d, lemmasFor(d, lemma)[0] ?? '');
  return [...new Set(entries.map((e) => e.pos))];
}

