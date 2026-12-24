import { readFileSync } from 'node:fs';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { german } from '../languages/de';
import { setDeDictLoader } from '../languages/de/dict';
import { deMore } from '../languages/de/more';
import {
  addQuotes, articleName, articlesOf, backLink, bookmarklet, cleanText, cleanUrl, clearSource, compare, correctionPrompt, highlights, lastSource, loadQuotes, paint, patternOf,
  quotesMarkdown, quotesWith, readPaste, reasonsOf, reviewable, reviewQuote, scoreOf, siteOf, sourceLine, suggestGrade, updateQuote, type Quote,
} from './quotes';

const store = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) });
beforeEach(() => store.clear());

const TEXT = 'Der Vorschlag stößt zwar auf breite Zustimmung, lässt aber entscheidende Fragen offen.';
const PAGE = 'https://www.tagesschau.de/inland/haushalt-100.html';
const quote = (q: Partial<Quote> = {}): Quote => ({ id: 'q', lang: 'de', createdAt: 0, text: TEXT, ...q });
/** … stößt zwar auf …, lässt aber … offen. */
const SLOTS = [0, 1, 5, 6, 9, 10];

describe('what is pasted', () => {
  it('loses what the page put in: soft hyphens, line ends, quotation marks around all of it', () => {
    expect(cleanText('„Die Regie\u00ADrung\nzögert.“')).toBe('Die Regierung zögert.');
    expect(cleanText('Die Regie-\nrung prüft Vor-\nund Nachteile der US-\nNotenbank.')).toBe('Die Regierung prüft Vor- und Nachteile der US- Notenbank.');
    expect(cleanText('„Nein“, sagte er, „nie.“')).toBe('„Nein“, sagte er, „nie.“');
  });
  it('gives up the address that came with it', () => {
    expect(readPaste(`${TEXT}\n\n${PAGE}`)).toEqual({ text: TEXT, url: PAGE });
    expect(readPaste(`${TEXT} (Quelle: ${PAGE})`).url).toBe(PAGE);
    expect(readPaste(`${TEXT}\nQuelle: ${PAGE}`)).toEqual({ text: TEXT, url: PAGE });
    expect(readPaste(`${PAGE}\n${TEXT}`)).toEqual({ text: TEXT, url: PAGE });
    expect(readPaste(TEXT)).toEqual({ text: TEXT });
    expect(readPaste('Auf https://a.de steht mehr.').url).toBeUndefined();
  });
  it('keeps only web addresses, without tracking', () => {
    expect(cleanUrl('tagesschau.de/inland')).toBe('https://tagesschau.de/inland');
    expect(cleanUrl(`${PAGE}?utm_source=x&id=3&fbclid=y`)).toBe(`${PAGE}?id=3`);
    for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'file:///etc/passwd', 'Deutsch perfekt', 'tagesschau', '']) expect(cleanUrl(bad), bad).toBeUndefined();
  });
});

describe('the way back to the page', () => {
  it('opens it at the sentence: all of a short one, both ends of a long one', () => {
    const long = `${PAGE}#:~:text=Der%20Vorschlag%20st%C3%B6%C3%9Ft%20zwar,aber%20entscheidende%20Fragen%20offen`;
    expect(backLink(quote({ url: PAGE }))).toBe(long);
    expect(backLink(quote({ url: PAGE, text: '„Die US-Notenbank zögert, noch.“' }))).toBe(`${PAGE}#:~:text=Die%20US%2DNotenbank%20z%C3%B6gert%2C%20noch`);
    expect(backLink(quote({ url: `${PAGE}#kapitel`, text: 'Ja.' }))).toBe(`${PAGE}#kapitel:~:text=Ja`);
    expect(backLink(quote({ url: long, text: 'Ja.' }))).toBe(long);
  });
  it('has none without an address, or with one that is no web page', () => {
    expect(backLink(quote())).toBeUndefined();
    expect(backLink(quote({ url: 'javascript:alert(1)' }))).toBeUndefined();
    expect(siteOf(PAGE)).toBe('tagesschau.de');
    expect(sourceLine(quote({ url: PAGE, source: 'Streit um den Haushalt' }))).toBe('Streit um den Haushalt・tagesschau.de');
    expect(sourceLine(quote({ source: 'Deutsch perfekt 5/2026' }))).toBe('Deutsch perfekt 5/2026');
  });
});

describe('keeping sentences', () => {
  it('saves each once, in the order they were given', () => {
    expect(addQuotes([{ lang: 'de', text: TEXT, url: PAGE, translation: ' 中文 ' }, { lang: 'de', text: 'Es bleibt offen.', url: 'nonsense' }])).toHaveLength(2);
    expect(addQuotes([{ lang: 'de', text: `„${TEXT.replace('.', '')}“` }, { lang: 'de', text: '…' }])).toEqual([]);
    const [a, b] = loadQuotes();
    expect(a).toMatchObject({ text: TEXT, url: PAGE, translation: '中文' });
    expect(b.url).toBeUndefined();
    expect(a.createdAt).toBeGreaterThan(b.createdAt);
    expect(reviewable(loadQuotes())).toEqual([a]);
  });
  it('drops the blanks and the marked words when the words change, not for a corrected letter', () => {
    const [{ id }] = addQuotes([{ lang: 'de', text: TEXT, why: ['link'], marks: { link: [3, 8] } }]);
    updateQuote(id, { slots: SLOTS });
    expect(updateQuote(id, { text: TEXT.replace('breite', 'große') })).toMatchObject({ slots: SLOTS, marks: { link: [3, 8] } });
    const other = updateQuote(id, { text: 'Der Vorschlag stößt auf Zustimmung.' })!;
    expect([other.slots, other.marks, other.why]).toEqual([undefined, undefined, ['link']]);
  });
  it('is scheduled like a card', () => {
    const [q] = addQuotes([{ lang: 'de', text: TEXT, translation: '中文' }]);
    expect(reviewQuote(q, 4)?.srs).toMatchObject({ state: 'review', interval: 4 });
  });
});

describe('the words it was kept for', () => {
  const words = (q: Quote) => highlights(q).map((h) => [h.whys.join('+'), q.text.slice(h.from, h.to)]);
  it('are one stretch when in a row, without the punctuation around them', () => {
    expect(words(quote({ marks: { link: [3, 8], phrase: [2, 4, 5, 6] } }))).toEqual([['phrase', 'stößt'], ['link', 'zwar'], ['phrase', 'auf breite Zustimmung'], ['link', 'aber']]);
    expect(words(quote({ text: 'Es („so der Rat“)  bleibt.', marks: { tone: [1, 2, 3], words: [4] } }))).toEqual([['tone', 'so der Rat'], ['words', 'bleibt']]);
    expect(highlights(quote({ marks: { words: [99] } }))).toEqual([]);
  });
  it('can have several reasons, also a word within a phrase', () => {
    const both = quote({ text: 'Sie hat eine Entscheidung getroffen, die überrascht.', marks: { phrase: [2, 3, 4], words: [4] } });
    expect(words(both)).toEqual([['phrase', 'eine Entscheidung '], ['words+phrase', 'getroffen']]);
    expect(reasonsOf(both)).toEqual([{ why: 'words', words: 'getroffen' }, { why: 'phrase', words: 'eine Entscheidung getroffen' }]);
    expect(quotesMarkdown('德文', [both])).toContain('> Sie hat ==eine Entscheidung getroffen==, die');
    expect(words({ ...both, marks: { words: [3], phrase: [2, 3, 4] } })).toEqual([['phrase', 'eine '], ['words+phrase', 'Entscheidung'], ['phrase', ' getroffen']]);
  });
  it('take a reason and, with the same again, lose it', () => {
    const one = paint(paint(undefined, 8, 'link'), 3, 'link');
    expect(one).toEqual({ link: [3, 8] });
    expect(paint(one, 3, 'build')).toEqual({ link: [3, 8], build: [3] });
    expect(paint(paint(one, 3, 'build'), 3, 'link')).toEqual({ link: [8], build: [3] });
    expect(paint(paint(one, 3, 'link'), 8, 'link')).toEqual({});
  });
  it('are named with the reason, also one without words', () => {
    expect(reasonsOf(quote({ why: ['tone'], marks: { link: [3, 8] } }))).toEqual([{ why: 'link', words: 'zwar … aber' }, { why: 'tone', words: '' }]);
    expect(reasonsOf(quote())).toEqual([]);
  });
});

describe('where the next sentence is from', () => {
  const HOUR = 3_600_000;
  const list = [quote({ id: 'new', createdAt: 10 * HOUR, url: PAGE, source: 'Streit' }), quote({ id: 'old', createdAt: HOUR, url: 'https://www.zeit.de/a', source: 'Mieten' })];
  it('is where the last one was, for a day or until it is cleared', () => {
    expect(lastSource(list, 11 * HOUR)?.id).toBe('new');
    expect(lastSource([...list].reverse(), 11 * HOUR)?.id).toBe('new');
    expect(lastSource(list, 40 * HOUR)).toBeUndefined();
    // The last one has no source: the one before it is another matter.
    expect(lastSource([quote({ createdAt: 11 * HOUR }), ...list], 12 * HOUR)).toBeUndefined();
    clearSource('new');
    expect(lastSource(list, 11 * HOUR)).toBeUndefined();
    expect(lastSource([quote({ id: 'newer', createdAt: 11 * HOUR, url: PAGE }), ...list], 12 * HOUR)?.id).toBe('newer');
  });
  it('has the name it was kept with, whatever comes after the page', () => {
    expect(articleName(list, `${PAGE}?utm_source=x#:~:text=Der`)).toBe('Streit');
    expect(articleName(list, 'https://www.zeit.de/b')).toBeUndefined();
    expect(articleName([quote({ url: 'https://www.zeit.de/', source: 'Eins' })], 'https://www.zeit.de')).toBeUndefined();
    expect(articleName(list, 'https://')).toBeUndefined();
  });
});

describe('pattern', () => {
  it('has one … for words in a row and keeps the punctuation after them', () => {
    expect(patternOf(quote({ slots: SLOTS }))).toBe('… stößt zwar auf …, lässt aber … offen.');
    expect(patternOf(quote({ text: 'Es („so der Rat“) bleibt.', slots: [1, 2, 3] }))).toBe('Es („…“) bleibt.');
    expect(patternOf(quote())).toBe('');
    expect(patternOf(quote({ text: 'Es bleibt.', slots: [0, 1] }))).toBe('');
  });
});

describe('with the dictionary', () => {
  beforeAll(async () => {
    const file = (f: string) => readFileSync(`public/data/${f}`, 'utf8');
    setDeDictLoader(async () => [file('de-dict.tsv'), file('de-forms.tsv')]);
    deMore.setLoader(async () => file('de-more.tsv'));
    await german.quiz!.load!();
  });
  const marks = (typed: string, text = TEXT) => {
    const r = compare(german, typed, text);
    const of = (side: typeof r.text, mark: string) => side.filter((w) => w.mark === mark).map((w) => w.word);
    return { near: of(r.text, 'near'), moved: of(r.text, 'moved'), missing: of(r.text, 'off'), extra: of(r.typed, 'off'), text: r.text };
  };

  it('lays what was written along the original', () => {
    expect(marks(TEXT.toLowerCase().replace('ß', 'ss').replace(',', ''))).toMatchObject({ near: [], moved: [], missing: [], extra: [] });
    // Another ending, another word, one left out.
    expect(marks('Der Vorschlag stößt auf breiten Beifall, lässt aber entscheidende Fragen offen.')).toMatchObject({ near: ['breite'], missing: ['zwar', 'Zustimmung,'], extra: ['Beifall,'] });
    expect(marks('Gestern ich habe gelesen.', 'Gestern habe ich gelesen.')).toMatchObject({ missing: [], extra: [] });
    expect(marks('Gestern ich habe gelesen.', 'Gestern habe ich gelesen.').moved).toHaveLength(1);
    expect(marks('Er wartet auf dem Bus.', 'Er wartet auf den Bus.').near).toEqual(['den']);
    expect(marks('Er wartet aus den Bus.', 'Er wartet auf den Bus.')).toMatchObject({ missing: ['auf'], extra: ['aus'] });
    expect(marks('').missing).toHaveLength(12);
  });
  it('grades by the pattern where there is one, and leaves other words free', () => {
    const typed = 'Der Plan stößt zwar auf viel Kritik, lässt aber keine Fragen offen.';
    const q = quote({ slots: SLOTS });
    const s = scoreOf(q, compare(german, typed, TEXT).text);
    expect(s).toEqual({ total: 6, same: 6, near: 0, pattern: true });
    expect([suggestGrade(s), suggestGrade(s, true)]).toEqual([3, 2]);
    expect(suggestGrade(scoreOf(quote(), compare(german, typed, TEXT).text))).toBe(2);
    expect(suggestGrade(scoreOf(q, compare(german, '', TEXT).text))).toBe(1);
  });
  it('finds the kept sentences with a word in any form, a verb taken apart, or a phrase', async () => {
    const all = [quote({ id: 'a' }), quote({ id: 'b', text: 'Die Regierung hat eine Entscheidung getroffen.' })];
    const ids = async (word: string) => (await quotesWith(german, word, all)).map((q) => q.id);
    expect(await ids('offenlassen')).toEqual(['a']);
    expect(await ids('entscheidend')).toEqual(['a']);
    expect(await ids('Entscheidung treffen')).toEqual(['b']);
    expect(await ids('Haushalt')).toEqual([]);
    expect(await ids('前提')).toEqual([]);
  });
});

describe('out of the site', () => {
  const q = quote({ url: PAGE, source: 'Streit [Update]', translation: '中文', why: ['build'], marks: { link: [3, 8] }, slots: SLOTS, own: [{ id: 'o', text: 'Mein Plan stößt auf Kritik.' }] });
  it('Markdown has the way back to the page', () => {
    const md = quotesMarkdown('德文', [q]);
    for (const t of [`> ${TEXT.replace('zwar', '==zwar==').replace('aber', '==aber==')}`, '- 骨架：… stößt zwar auf …', '- 為什麼收：連接詞 zwar … aber；文法', '- 仿寫：Mein Plan', `[Streit \\[Update\\]・tagesschau.de](<${PAGE}>)`]) expect(md).toContain(t);
  });
  it('asks for a correction with the sentence and its pattern', () => {
    const p = correctionPrompt(german, q, 'Mein Plan stößt auf Kritik.');
    for (const t of [TEXT, '骨架：… stößt', '我的句子：Mein Plan']) expect(p).toContain(t);
  });
  it('the bookmarklet opens the page with the marked text, title and address', () => {
    let opened = '';
    const run = new Function('getSelection', 'location', 'document', 'window', bookmarklet('https://x.io/atlas/', 'de').replace(/^javascript:/, ''));
    run(() => TEXT, { href: PAGE }, { title: 'Streit & Haushalt' }, { open: (u: string) => { opened = u; return {}; } });
    const [at, query] = opened.split('?');
    expect(at).toBe('https://x.io/atlas/#/de/quotes');
    expect(Object.fromEntries(new URLSearchParams(query))).toEqual({ text: TEXT, url: PAGE, title: 'Streit & Haushalt' });
  });
});

describe('sentences of one article', () => {
  const ids = (list: Partial<Quote>[]) => articlesOf(list.map((q, k) => quote({ id: String(k), createdAt: -k, ...q }))).map((a) => a.quotes.map((q) => q.id).join(''));
  const TITLE = 'Streit um den Haushalt';
  it('go together by address, whatever comes after the page', () => {
    expect(ids([{ url: PAGE }, { url: 'https://www.zeit.de/a' }, { url: `${PAGE}?utm_source=x` }, { url: `${PAGE}#kommentare` }, { url: `http://m.tagesschau.de/inland/haushalt-100.html/#:~:text=Der` }])).toEqual(['0234', '1']);
    expect(ids([{ url: 'https://a.de/x?id=1' }, { url: 'https://a.de/x?id=2' }])).toEqual(['0', '1']);
  });
  it('go together by title on one site, but not by the name of a newspaper', () => {
    expect(ids([{ url: 'https://zeit.de/a', source: TITLE }, { url: 'https://zeit.de/amp/a', source: 'Streit um  den haushalt' }, { url: 'https://faz.net/a', source: TITLE }])).toEqual(['01', '2']);
    expect(ids([{ url: 'https://nzz.ch/a', source: 'Neue Zürcher Zeitung' }, { url: 'https://nzz.ch/b', source: 'Neue Zürcher Zeitung' }])).toEqual(['0', '1']);
    // The third has the address of one and the title of the other.
    expect(ids([{ url: 'https://zeit.de/a' }, { url: 'https://zeit.de/b', source: TITLE }, { url: 'https://zeit.de/a', source: TITLE }])).toEqual(['012']);
  });
  it('go together by the magazine without an address; one from nowhere stays alone', () => {
    expect(ids([{ source: 'Deutsch perfekt 5/2026' }, {}, { source: 'deutsch perfekt 5/2026 ' }, { source: 'Deutsch perfekt 6/2026' }, {}])).toEqual(['02', '1', '3', '4']);
    expect(ids([{ url: 'https://www.zeit.de/', source: 'Eins' }, { url: 'https://www.zeit.de', source: 'Zwei' }])).toEqual(['0', '1']);
  });
  it('are named by a title one of them has, or by the end of the address', () => {
    const [a] = articlesOf([quote({ id: 'new', createdAt: 2, url: `${PAGE}#:~:text=Der` }), quote({ id: 'old', createdAt: 1, url: PAGE, source: TITLE })]);
    expect(a).toMatchObject({ id: 'old', title: TITLE, url: PAGE });
    expect(articlesOf([quote({ url: PAGE })])[0].title).toBe('…/haushalt-100.html');
    expect(articlesOf([quote({ url: 'https://a.de/%E0%A4%A' })])[0].title).toBe('…/%E0%A4%A');
    expect(articlesOf([quote({ url: 'javascript:alert(1)' })])[0]).not.toHaveProperty('url');
  });
});
