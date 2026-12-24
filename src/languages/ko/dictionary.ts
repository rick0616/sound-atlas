/**
 * Korean dictionary panel data: Sino-Korean etymology from the bundled
 * libhangul-derived files (public/data), loanword origins, meanings and
 * related words from English Wiktionary (fetched live).
 */
import type { CharGloss, DictEntry, RelatedGroup, WordEntry } from '../../core/types';
import { dataUrl } from '../../core/dataUrl';
import { dictionaryForm } from '../../core/explain';
import { existingTitles, fetchSection, langName, parseSection, type WiktParsed } from '../../core/wiktionary';
import { cleanWord, lemmaCandidates } from './lemma';
import { posOf } from './dict';
import { explainKorean } from './morph';
import { WORDS } from './words';

export interface HanjaData {
  words: Map<string, string[]>;
  chars: Map<string, { reading: string; meaning: string }>;
  byChar: Map<string, [string, string][]>;
}

const PER_CHAR = 40;

export function parseHanja(wordsText: string, charsText: string): HanjaData {
  const words = new Map<string, string[]>();
  const byChar = new Map<string, [string, string][]>();
  for (const line of wordsText.split('\n')) {
    const [ko, hj] = line.split('\t');
    if (!ko || !hj) continue;
    if (!words.has(ko)) words.set(ko, []);
    words.get(ko)!.push(hj);
    for (const c of new Set(hj)) {
      const list = byChar.get(c) ?? byChar.set(c, []).get(c)!;
      if (list.length < PER_CHAR) list.push([ko, hj]);
    }
  }
  const chars = new Map<string, { reading: string; meaning: string }>();
  for (const line of charsText.split('\n')) {
    const [c, reading, meaning] = line.split('\t');
    if (c) chars.set(c, { reading, meaning: meaning ?? '' });
  }
  return { words, chars, byChar };
}

let hanjaPromise: Promise<HanjaData> | null = null;

export function loadHanja(): Promise<HanjaData> {
  hanjaPromise ??= (async () => {
    const url = (f: string) => new URL(dataUrl(f), document.baseURI).toString();
    const [w, c] = await Promise.all([fetch(url('ko-hanja-words.txt')), fetch(url('ko-hanja-chars.txt'))]);
    if (!w.ok || !c.ok) throw new Error('漢字資料載入失敗');
    return parseHanja(await w.text(), await c.text());
  })();
  hanjaPromise.catch(() => (hanjaPromise = null));
  return hanjaPromise;
}

const SUFFIX = /(하다|되다|시키다|스럽다|롭다|적|하게|히)$/;

/** Hanja spellings for a word or its noun part (공부하다 → 工夫). */
export function hanjaFor(h: HanjaData, word: string): { base: string; writings: string[] } {
  const direct = h.words.get(word);
  if (direct) return { base: word, writings: direct };
  const base = word.replace(SUFFIX, '');
  if (base !== word && base.length >= 2) {
    const w = h.words.get(base);
    if (w) return { base, writings: w };
  }
  return { base: word, writings: [] };
}

export function relatedByHanja(h: HanjaData, writing: string, exclude: string): RelatedGroup[] {
  return [...new Set(writing)].map((c) => {
    const info = h.chars.get(c);
    const words: WordEntry[] = (h.byChar.get(c) ?? [])
      .filter(([ko, hj]) => ko !== exclude && hj !== writing)
      .slice(0, 12)
      .map(([ko, hj]) => ({ text: ko, gloss: hj }));
    return { title: `含「${c}」${info ? `（${info.meaning || info.reading}）` : ''}的詞`, words };
  }).filter((g) => g.words.length);
}

const known = new Map(WORDS.map((w) => [w.text, w.gloss]));

/** Wiktionary's parts of speech (in its order), else the built-in word list's. */
function partsOfSpeech(wiki: WiktParsed | null | undefined, lemma: string): string[] | undefined {
  const fromWiki = [...new Set((wiki?.senses ?? []).flatMap((s) => (s.pos ? [s.pos] : [])))];
  const list = fromWiki.length ? fromWiki : posOf(lemma);
  return list.length ? list : undefined;
}

export async function koreanDictionary(query: string, lemma?: string): Promise<DictEntry> {
  const warnings: string[] = [];
  const word = cleanWord(query);
  // Same dictionary form as the word drawer and word cards; lemma.ts guesses are only the fallback and the alternatives.
  const best = lemma ?? dictionaryForm(explainKorean(word));
  const cands = [...new Set([...(best ? [best] : []), ...lemmaCandidates(word)])];

  const [hanjaRes, wikiRes] = await Promise.allSettled([loadHanja(), existingTitles(cands)]);
  const hanja = hanjaRes.status === 'fulfilled' ? hanjaRes.value : null;
  if (!hanja) warnings.push('漢字資料載入失敗，漢字詞源暫時無法顯示。');
  const onWiki = wikiRes.status === 'fulfilled' ? new Set(wikiRes.value) : new Set<string>();
  if (wikiRes.status === 'rejected') warnings.push('連不上 Wiktionary，外來語來源與英文釋義暫時無法顯示。');

  const exists = (c: string) => onWiki.has(c) || known.has(c) || !!(hanja && hanja.words.has(c));
  const chosen = best ?? cands.find(exists) ?? cands[0] ?? word;
  const alternatives = cands.filter((c) => c !== chosen && exists(c)).slice(0, 6);

  let wiki: WiktParsed | null = null;
  if (onWiki.has(chosen)) {
    try {
      const sec = await fetchSection(chosen, 'Korean');
      if (sec) wiki = parseSection(chosen, sec, /[가-힣]{1,8}/g);
      else warnings.push('Wiktionary 上這個詞沒有韓語條目。');
    } catch {
      warnings.push('Wiktionary 讀取失敗。');
    }
  }

  const local = hanja ? hanjaFor(hanja, chosen) : { base: chosen, writings: [] };
  const writings = [...new Set([...(wiki?.hanja ?? []), ...local.writings])];
  const first = writings[0];
  const chars: CharGloss[] = first
    ? [...first].map((c) => {
        const info = hanja?.chars.get(c);
        const wikiGloss = wiki?.sinoChars.find((x) => x.char === c)?.gloss;
        return { char: c, reading: info?.reading ?? '', meaning: info?.meaning || wikiGloss || '' };
      })
    : [];

  let origin: DictEntry['origin'] = 'unknown';
  let originLabel = '詞源不明：資料中找不到漢字或外語來源（多半是固有語）。';
  const signal = wiki?.firstOrigin ?? (wiki?.loan ? 'loan' : first ? 'sino' : undefined);
  if (signal === 'loan' && wiki?.loan) {
    origin = 'loan';
    originLabel = `外來語 ← ${langName(wiki.loan.lang)} ${wiki.loan.word}`;
  } else if (signal === 'native') {
    origin = 'native';
    originLabel = first ? `固有語（另有同音的漢字詞 ${writings.join('、')}）` : '固有語';
  } else if (first) {
    origin = local.base !== chosen || first.length < cleanWord(chosen).length ? 'hybrid' : 'sino';
    originLabel = origin === 'hybrid' ? `漢字語＋固有語（${local.base} = ${first}）` : '漢字語';
  }

  const related: RelatedGroup[] = [];
  if (first && hanja && origin !== 'native' && origin !== 'loan') related.push(...relatedByHanja(hanja, first, local.base));
  for (const g of wiki?.related ?? []) related.push({ title: g.title, words: g.words.map((t) => ({ text: t, gloss: known.get(t) ?? hanja?.words.get(t)?.[0] ?? '' })) });

  const enc = encodeURIComponent;
  const sources = [
    ...(onWiki.has(chosen) ? [{ label: 'Wiktionary', url: `https://en.wiktionary.org/wiki/${enc(chosen)}#Korean` }] : []),
    { label: 'Naver 韓中', url: `https://korean.dict.naver.com/kozhdict/#/search?query=${enc(chosen)}` },
    ...(first ? [{ label: 'Naver 漢字', url: `https://hanja.dict.naver.com/#/search?query=${enc(first)}` }] : []),
    { label: '표준국어대사전', url: `https://stdict.korean.go.kr/search/searchResult.do?searchKeyword=${enc(chosen)}` },
  ];

  return {
    query: word, lemma: chosen, alternatives, origin, originLabel, writings, chars,
    loan: wiki?.loan, etymology: wiki?.etymology, senses: wiki?.senses ?? [], gloss: known.get(chosen),
    pos: partsOfSpeech(wiki, chosen),
    related, sources, warnings,
  };
}
