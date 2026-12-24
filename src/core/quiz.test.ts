import { readFileSync } from 'node:fs';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { allWords } from '../languages/de/allWords';
import { loadDeDict, setDeDictLoader } from '../languages/de/dict';
import { toEntry } from '../languages/de/lexicon';
import { draftCard, loadCards, type Card } from './cards';
import { checkNoun, checkText, cut, hintsOf, kindsOf, letterHints, loadQuiz, questionFor, saveQuiz, suggest, type QuizKind } from './quiz';
import { getLanguage } from './registry';

const store = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => store.set(k, v),
  removeItem: (k: string) => store.delete(k),
});
beforeEach(() => store.clear());

const ko = getLanguage('ko')!;
const ja = getLanguage('ja')!;
const de = getLanguage('de')!;

const make = (lang: string, word: string, rest: Partial<Card> = {}): Card => ({
  lang, word, lemma: word, pron: '', roman: '', meaning: '', related: [], id: '1', createdAt: 0, updatedAt: 0,
  srs: { state: 'review', due: 0, interval: 1, ease: 2.5, step: 0, reps: 1, lapses: 0, first: 0 } as unknown as Card['srs'], ...rest,
});
const ask = (c: Card, kind: QuizKind) => questionFor(getLanguage(c.lang)!, c, { on: true, kinds: [kind] });
const cloze = (c: Card) => { const q = ask(c, 'cloze'); return q?.kind === 'cloze' ? `${q.parts.join('＿')} = ${q.answer}` : undefined; };

beforeAll(async () => {
  setDeDictLoader(async () => [readFileSync('public/data/de-dict.tsv', 'utf8'), readFileSync('public/data/de-forms.tsv', 'utf8')]);
  await loadDeDict();
});

describe('which question', () => {
  const c = make('de', 'Schachspiel', { meaning: '西洋棋對局', pos: '名詞', sentence: 'Das Schachspiel dauert lange.' });
  const at = (reps: number, on = true, kinds: QuizKind[] = ['cloze', 'recall', 'noun']) => questionFor(de, { ...c, srs: { ...c.srs!, reps } }, { on, kinds })?.kind;

  it('takes turns, from a new card on', () => {
    expect([0, 1, 2, 3].map((n) => at(n))).toEqual(['cloze', 'recall', 'noun', 'cloze']);
    expect(questionFor(de, { ...c, srs: undefined }, { on: true, kinds: ['cloze', 'recall'] })?.kind).toBe('cloze');
    expect(at(1, false)).toBeUndefined();
    expect(at(2, true, ['noun'])).toBe('noun');
  });
  it('a card with nothing to ask is turned over', () => {
    expect(questionFor(de, make('de', 'schnell'), { on: true, kinds: ['cloze', 'recall', 'noun'] })).toBeUndefined();
  });
  it('remembers the choice; only German asks for gender and plural', () => {
    expect(loadQuiz()).toEqual({ on: false, kinds: ['cloze', 'recall', 'noun'] });
    saveQuiz({ on: true, kinds: ['recall'] });
    expect(loadQuiz()).toEqual({ on: true, kinds: ['recall'] });
    store.set('sound-atlas:quiz', '{');
    expect(loadQuiz().on).toBe(false);
    expect(kindsOf(ko).map((k) => k.kind)).toEqual(['cloze', 'recall']);
    expect(kindsOf(de)).toHaveLength(3);
  });
});

describe('the blank', () => {
  it('cuts whole words, and words with an ending in Korean and Japanese', () => {
    expect(cut('Die Hand an der Wand.', 'an')).toEqual(['Die Hand ', ' der Wand.']);
    expect(cut('학교에서 공부해요', '학교')).toEqual(['', '에서 공부해요']);
    expect(cut('学校に行く', '学校')).toEqual(['', 'に行く']);
    expect(cut('Wand', 'an')).toBeNull();
    expect(cut('Schachspiel.', 'Schachspiel')).toBeNull();
  });
  it('finds the form in the sentence', () => {
    expect(cloze(make('de', 'Schachspiel', { sentence: 'Er hat zwei Schachspiele.' }))).toBe('Er hat zwei ＿. = Schachspiele');
    expect(cloze(make('de', 'durchstellen', { sentence: 'Ich stelle Sie gleich durch.' }))).toBe('Ich ＿ Sie gleich durch. = stelle');
    expect(cloze(make('de', 'aus dem Konzept bringen', { sentence: 'Die Frage brachte ihn aus dem Konzept.' }))).toBe('Die Frage ＿ ihn aus dem Konzept. = brachte');
    expect(cloze(make('de', 'ankündigen', { sentence: 'Er kündigte seinen Rücktritt an.' }))).toBe('Er ＿ seinen Rücktritt an. = kündigte');
    expect(cloze(make('ko', '먹다', { sentence: '밥을 먹었어요.' }))).toBe('밥을 ＿. = 먹었어요');
    expect(cloze(make('de', 'Hund', { sentence: 'Die Katze schläft.' }))).toBeUndefined();
  });
});

describe('gender and plural', () => {
  const forms = (word: string, rest: Partial<Card> = {}) => { const q = ask(make('de', word, { meaning: 'x', ...rest }), 'noun'); return q?.kind === 'noun' ? q.forms : undefined; };

  it('come from the word lists, the dictionary, or the last part of a compound', () => {
    expect(forms('Schachspiel')).toEqual({ text: 'Schachspiel', articles: ['das'], plurals: ['Schachspiele'] });
    expect(forms('Spielbrett')).toEqual({ text: 'Spielbrett', articles: ['das'], plurals: ['Spielbretter'] });
    expect(forms('Zukunft')!.plurals).toEqual(['', 'Zukünfte']);
    expect(forms('Leiter', { say: 'die Leiter' })).toEqual({ text: 'Leiter', articles: ['die'], plurals: ['Leitern'] });
    for (const w of ['Eltern', 'schnell', 'durchstellen', 'aus dem Konzept bringen']) expect(forms(w), w).toBeUndefined();
  });
  it('are checked apart', () => {
    const chess = forms('Schachspiel')!;
    const check = (article: string, plural: string, f = chess) => checkNoun(de, { article, plural }, f);
    expect(check('das', 'Schachspiele')).toEqual({ verdict: 'right', article: true, plural: true });
    expect(check('das', 'die schachspiele').verdict).toBe('right');
    expect(check('der', 'Schachspiele')).toEqual({ verdict: 'close', article: false, plural: true });
    expect(check('das', '').plural).toBe(false);
    expect(check('', '').verdict).toBe('wrong');
    expect(check('die', '', forms('Zukunft')).verdict).toBe('right');
    expect(check('die', 'Zukunfte', forms('Zukunft')).plural).toBe(false);
  });
});

describe('checking what was typed', () => {
  const de1 = (typed: string, answer: string, lemma = '') => checkText(de, typed, answer, { lemma, pron: '' });

  it('German: umlauts, capitals, article and sich may be left out', () => {
    for (const [t, a] of [['verzoegern', 'verzögern'], ['erfahrung', 'die Erfahrung'], ['Die Erfahrung.', 'die Erfahrung'], ['freuen auf', 'sich freuen auf'], ['gross', 'groß']]) expect(de1(t, a), t).toBe('right');
  });
  it('German: a slip or another form is close, another word is wrong', () => {
    expect(de1('der Erfahrung', 'die Erfahrung')).toBe('close');
    expect(de1('Verspätug', 'die Verspätung')).toBe('close');
    expect(de1('hervorheben', 'hob', 'hervorheben')).toBe('close');
    expect(de1('gebracht', 'brachte')).toBe('close');
    for (const [t, a] of [['Haus', 'die Maus'], ['fordern', 'fördern'], ['', 'Haus'], ['die', 'die Erfahrung']]) expect(de1(t, a), t).toBe('wrong');
  });
  it('Korean: one wrong vowel in a longer word is close', () => {
    expect(checkText(ko, '학교', '학교')).toBe('right');
    expect(checkText(ko, '학겨', '학교')).toBe('close');
    expect(checkText(ko, '개', '게')).toBe('wrong');
    expect(checkText(ko, '먹다', '먹었어요', { lemma: '먹다', pron: '먹따' })).toBe('close');
  });
  it('Japanese: かな for 漢字', () => {
    const go = { lemma: '行く', pron: 'いく' };
    const school = { lemma: '学校', pron: 'がっこう' };
    expect(checkText(ja, 'がっこう', '学校', school)).toBe('right');
    expect(checkText(ja, '学校', '学校', school)).toBe('right');
    expect(checkText(ja, 'いきます', '行きます', go)).toBe('right');
    expect(checkText(ja, 'いく', '行きます', go)).toBe('close');
    expect(checkText(ja, 'せんせい', '学校', school)).toBe('wrong');
  });
});

describe('letters as a hint', () => {
  const letters = (lang: string, answer: string, card = { lemma: answer, pron: '' }) => letterHints(getLanguage(lang)!, card, answer);

  it('come one by one, and never the whole word', () => {
    expect(letters('de', 'stelle')).toEqual(['s_____', 'st____', 'ste___', 'stel__', 'stell_']);
    expect(letters('de', 'die Tür')).toEqual(['T__', 'Tü_']);
    expect(letters('de', 'sich freuen auf')[0]).toBe('f_____ ___');
    expect(letters('de', 'E-Mail').slice(0, 2)).toEqual(['E-____', 'E-M___']);
    expect(letters('de', 'a')).toEqual([]);
  });
  it('are consonants first in Korean, and the reading in Japanese', () => {
    expect(letters('ko', '학교')).toEqual(['ㅎ_', '학_', '학ㄱ']);
    expect(letters('ko', '물')).toEqual(['ㅁ']);
    expect(letters('ja', '学校', { lemma: '学校', pron: 'がっこう' })).toEqual(['が___', 'がっ__', 'がっこ_']);
    expect(letters('ja', '行きます', { lemma: '行く', pron: 'いく' })[0]).toBe('い___');
  });
  it('lower the suggested grade of a right answer', () => {
    expect(suggest({ verdict: 'right' })).toBe(3);
    expect(suggest({ verdict: 'right', hinted: true })).toBe(2);
    expect(suggest({ verdict: 'wrong', hinted: true })).toBe(1);
  });
});

it('hints do not show the word', () => {
  const c = make('de', 'Schachspiel', { meaning: '西洋棋對局｜複數 Schachspiele', definition: 'ein Schachspiel für zwei' });
  expect(hintsOf(de, c)).toEqual({ meaning: '西洋棋對局', en: '', definition: 'ein … für zwei' });
  expect(hintsOf(de, make('de', 'Name', { say: 'der Name', meaning: '名字（屬格 Namens）' })).meaning).toBe('名字');

  const srs = make('de', 'x').srs;
  let asked = 0;
  for (const w of allWords()) {
    const card: Card = { ...draftCard(de, toEntry(w)), id: '1', createdAt: 0, srs };
    const { meaning, en } = hintsOf(de, card);
    // Museum is museum: words that are the same in English keep it.
    expect(meaning.toLowerCase().includes(card.lemma.toLowerCase()), `${card.lemma}: ${meaning}`).toBe(false);
    expect(en, card.lemma).not.toContain('≠');
    if (w.pos === 'N') { expect(ask(card, 'noun'), card.lemma).toBeDefined(); expect(meaning).not.toMatch(/複數/); }
    const q = ask(card, 'cloze');
    if (card.example) expect(q, card.lemma).toBeDefined();
    if (q?.kind === 'cloze') { asked++; expect(checkText(de, q.answer, q.answer, card)).toBe('right'); }
  }
  expect(asked).toBeGreaterThan(2000);
  expect(loadCards()).toEqual([]);
  // Every German word has a sentence to check: slow on a busy machine.
}, 20_000);
