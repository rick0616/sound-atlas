import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cardEnglish } from '../components/CardWord';
import { allWords } from '../languages/de/allWords';
import { toEntry } from '../languages/de/lexicon';
import { nvvEntry } from '../languages/de/phrases';
import { NVV } from '../languages/de/topics/nvv';
import { VERB_PREPS } from '../languages/de/topics/verbPrep';
import { deckQuery, draftFromAnki, draftsFromAnki, importDrafts, mergeDrafts, readAnkiDeck, readAnkiFile, undoImport, type AnkiDraft } from './ankiImport';
import { fieldText, guessMapping, mappedWords, parseAnkiText, sortNotes, type AnkiWord } from './ankiNotes';
import { ANKI_FIELDS, ANKI_MODEL, cardFields, cardFront, cardKey, draftCard, loadCards, saveCards, toAnkiTSV, type Card } from './cards';
import { getLanguage } from './registry';
import { answer, dayStart, fromAnki, lastStudied, type Srs } from './srs';
import type { WordEntry } from './types';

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
const DAY = 86_400_000;

const card: Card = {
  id: '1', lang: 'ko', word: '학교에서', lemma: '학교', pron: '학꾜', roman: 'hakkyo', meaning: '學校', pos: '名詞',
  writing: '學校', etymology: '學 배울 학／校 학교 교', related: ['학생', '교실'], memo: '學校 = 학+교\n<唸硬音>',
  sentence: '학교에서 "공부"해요 <b>', translation: '在學校讀書', source: 'Video 1:23', createdAt: 0,
};

/** Files written by Anki 26.11 (匯出 → 純文字筆記), from cards sent both ways and decks of other note types. */
const HTML_EXPORT = [
  '#separator:tab', '#html:true', '#tags column:9',
  '"<div style=""font-size:2em"">학교</div><div><b>학교에서</b> &quot;공부&quot;해요 &lt;b&gt;</div>"\t"<div>[학꾜] <span class=rm>hakkyo</span></div><div><b>〔名詞〕學校<div style=""font-size:16px;font-weight:400"">記憶救星：學校 = 학+교<br>&lt;唸硬音&gt;</div></b></div><div>詞源：<span class=hj>學校</span> 學 배울 학／校 학교 교</div><div>聯想：학생、교실</div><div style=""color:#777"">在學校讀書</div><div style=""color:#999;font-size:.8em"">Video 1:23</div>"\t\t\t\t\t\t\tko sound-atlas',
  'übersetzen <small>（不可分）</small>\t[yːbɐˈzɛt͡sn̩] <span class=rm></span>\t翻譯｜translate\t\t\t\t\t\tde sound-atlas',
  '사과\t蘋果<br>apple\t\t\t\t\t\t\t',
  '먹다&nbsp;\t吃 [sound:x.mp3]\t\t\t\t\t\t\t',
  '<b>가지</b>\t"茄子, ""eggplant"""\t\t\t\t\t\t\t',
].join('\n');
const PLAIN_EXPORT = [
  '#separator:tab', '#html:false', '#tags column:9',
  '"학교 학교에서 ""공부""해요 <b>"\t[학꾜] hakkyo 〔名詞〕學校記憶救星：學校 = 학+교 <唸硬音> 詞源：學校 學 배울 학／校 학교 교\t\t\t\t\t\t\tko sound-atlas',
  '학교\t[학꾜] hakkyo\t〔名詞〕學校記憶救星：學校 = 학+교 <唸硬音>\t學校 學 배울 학／校 학교 교\t학생、교실\t"학교에서 ""공부""해요 <b>"\t在學校讀書\tVideo 1:23\tko sound-atlas',
].join('\n');
const FULL_EXPORT = [
  '#separator:tab', '#html:true', '#guid column:1', '#notetype column:2', '#deck column:3', '#tags column:10',
  'O-FMKm6aaL\tJapanese\tJP\t学校\tがっこう\tschool\t<b>学校</b>に行く\t去學校\t[sound:a.mp3]\t',
  'jdl`lmmgy`\tJapanese\tJP\t飲む\t 飲[の]む\tto drink\t水を 飲[の]む\t喝水\t\t',
  '"D;R6a#pwLq"\tBasic\tKR\t사과\t蘋果\t\t\t\t\tfood',
].join('\n');

/** A card as Anki gives it back in our own note type. */
const viaModel = (c: Card) => {
  const f = cardFields(c);
  return sortNotes([{ type: ANKI_MODEL, names: [...ANKI_FIELDS], fields: ANKI_FIELDS.map((k) => f[k]), tags: ['sound-atlas', c.lang] }]).own[0];
};
const viaFile = (c: Card) => sortNotes(parseAnkiText(toAnkiTSV([c], 'x'))).own[0];

describe('reading a field', () => {
  it('leaves out tags, sounds and pictures, keeps lines and fills cloze deletions', () => {
    expect(fieldText('<div>a&nbsp;b</div><div>c<br>d</div>')).toBe('a b\nc\nd');
    expect(fieldText('apple [sound:a.mp3]<img src="x.png">')).toBe('apple');
    expect(fieldText('나는 {{c1::학생::who}}이에요')).toBe('나는 학생이에요');
    expect(fieldText('<ruby>学<rt>がく</rt></ruby> 1 < 2 &#x4e2d;&#25991; &amp;lt;')).toBe('学 1 < 2 中文 &lt;');
  });
});

describe('text files from Anki', () => {
  it('finds our cards in both layouts and the learner’s own notes beside them', () => {
    const { own, groups, unread } = sortNotes(parseAnkiText(HTML_EXPORT));
    expect(unread).toBe(0);
    expect(own).toHaveLength(2);
    expect(own[0]).toMatchObject({
      word: '학교', form: '학교에서', pron: '학꾜', roman: 'hakkyo', pos: '名詞', meaning: '學校', memo: '學校 = 학+교\n<唸硬音>',
      writing: '學校', etymology: '學 배울 학／校 학교 교', related: ['학생', '교실'], sentence: '학교에서 "공부"해요 <b>',
      translation: '在學校讀書', source: 'Video 1:23', own: true,
    });
    expect(own[1]).toMatchObject({ word: 'übersetzen', sense: '不可分', meaning: '翻譯｜translate' });
    expect(groups).toHaveLength(1);
    const map = guessMapping(groups[0], 'ko');
    expect(map).toEqual({ word: 0, meaning: 1 });
    expect(mappedWords(groups[0], map).map((w) => [w.word, w.meaning])).toEqual([['사과', '蘋果；apple'], ['먹다', '吃'], ['가지', '茄子, "eggplant"']]);
  });

  it('without HTML reads our note type, and counts the notes whose layout is gone', () => {
    const { own, unread, groups } = sortNotes(parseAnkiText(PLAIN_EXPORT));
    expect(unread).toBe(1);
    expect(groups).toEqual([]);
    expect(own).toHaveLength(1);
    expect(own[0]).toMatchObject({ word: '학교', pron: '학꾜', roman: 'hakkyo', pos: '名詞', meaning: '學校', sentence: '학교에서 "공부"해요 <b>', related: ['학생', '교실'] });
  });

  it('separates note types, and reads furigana', () => {
    const { groups } = sortNotes(parseAnkiText(FULL_EXPORT));
    expect(groups.map((g) => [g.type, g.notes.length])).toEqual([['Japanese', 2], ['Basic', 1]]);
    expect(groups[1].notes[0].tags).toEqual(['food']);
    const map = guessMapping(groups[0], 'ja');
    expect(map).toEqual({ word: 0, pron: 1, meaning: 2, sentence: 3, translation: 4 });
    const words = mappedWords(groups[0], map);
    expect(words[0]).toMatchObject({ word: '学校', pron: 'がっこう', sentence: '学校に行く', form: '学校', translation: '去學校' });
    expect(words[1]).toMatchObject({ word: '飲む', pron: 'のむ', sentence: '水を飲む' });
  });

  it('reads any CSV, with quoted commas and line breaks', () => {
    const notes = parseAnkiText('\ufeff"die Erfahrung","經驗, ""experience""\nzweite"\r\ngehen,走\r\n');
    expect(notes.map((n) => n.fields)).toEqual([['die Erfahrung', '經驗, "experience"\nzweite'], ['gehen', '走']]);
  });

  it('says what to do with a deck package', async () => {
    await expect(readAnkiFile(new File(['PK\x03\x04'], 'x.apkg'))).rejects.toThrow('純文字筆記');
    await expect(readAnkiFile(new File(['#separator:tab\n'], 'x.txt'))).rejects.toThrow('沒有筆記');
  });
});

describe('which field is which', () => {
  const guess = (lang: string, notes: string[][], names?: string[]) =>
    guessMapping({ type: 't', names, notes: notes.map((fields) => ({ type: 't', names, fields, tags: [] })) }, lang);

  it('goes by the names', () => {
    expect(guess('ja', [['1', '学校', 'がっこう', 'school', '学校に行く', 'go to school', '[sound:a]']], ['Sort ID', 'Expression', 'Reading', 'Meaning', 'Sentence', 'Sentence Meaning', 'Audio']))
      .toEqual({ word: 1, pron: 2, meaning: 3, sentence: 4, translation: 5 });
    expect(guess('ko', [['사과', '蘋果', '빨간색']], ['한국어', '中文', '記憶法'])).toEqual({ word: 0, meaning: 1, memo: 2 });
  });
  it('finds the language when the front is the meaning', () => {
    expect(guess('ko', [['蘋果', '사과'], ['吃', '먹다']], ['Front', 'Back'])).toEqual({ word: 1, meaning: 0 });
    expect(guess('de', [['經驗', 'die Erfahrung'], ['走', 'gehen']], ['Front', 'Back'])).toEqual({ word: 1, meaning: 0 });
  });
  it('finds no word in notes of another language', () => {
    expect(guess('ko', [['学校', 'がっこう', '學校']], ['Expression', 'Reading', 'Meaning'])).toEqual({});
    expect(guess('ko', [['学校', 'がっこう']])).toEqual({});
    expect(guess('de', [['사과', '蘋果']], ['Front', 'Back'])).toEqual({});
    expect(guess('ja', [['사과', '蘋果']], ['Front', 'Back'])).toEqual({});
    expect(guess('ja', [['学校', 'school']], ['Front', 'Back'])).toEqual({ word: 0, meaning: 1 });
  });
  it('tells a word from its sentence and its reading', () => {
    expect(guess('ko', [['나는 사과를 먹어요', '사과', '蘋果'], ['밥을 먹다 말았어요', '먹다', '吃']])).toEqual({ sentence: 0, word: 1, meaning: 2 });
    expect(guess('ja', [['学校', 'がっこう', '學校'], ['先生', 'せんせい', '老師']])).toEqual({ word: 0, pron: 1, meaning: 2 });
  });
});

describe('a card that went to Anki comes back the same', () => {
  // As Cards.tsx sends it, with the English looked up for it.
  const sent = (c: Card) => {
    const en = cardEnglish(getLanguage(c.lang)!, c);
    return en ? { ...c, meaning: [c.meaning, en].filter(Boolean).join('｜') } : c;
  };
  const check = (lang: typeof ko, entries: WordEntry[]) => {
    const wrong: string[] = [];
    for (const e of entries) {
      const c: Card = { ...draftCard(lang, e), id: 'x', createdAt: 0 };
      for (const back of [viaModel, viaFile]) {
        const d = draftFromAnki(lang, back(sent(c)));
        for (const k of ['lemma', 'say', 'sense', 'pron', 'roman', 'meaning', 'pos', 'writing', 'etymology', 'related', 'example', 'sentence', 'translation'] as const) {
          if (JSON.stringify(d[k] ?? null) !== JSON.stringify(c[k] ?? null)) wrong.push(`${cardFront(c)} ${k}: ${JSON.stringify(c[k])} → ${JSON.stringify(d[k])}`);
        }
      }
    }
    expect(wrong.slice(0, 20)).toEqual([]);
  };
  it('with a sentence, memo and source', () => {
    for (const back of [viaModel, viaFile]) {
      const { id: _, createdAt: __, ...want } = card;
      expect(draftFromAnki(ko, back(card))).toEqual(want);
    }
  });
  it('Korean words', () => check(ko, ko.words));
  it('Japanese words', () => check(ja, ja.words));
  it('German words, verbs with a preposition and phrases', () => check(de, [...allWords().map((w) => toEntry(w)), ...VERB_PREPS.map((v) => toEntry(v.word, true)), ...NVV.map(nvvEntry)]));
  it('without the lines of its pieces, which are kept apart', () => {
    const d = draftFromAnki(ko, viaModel({ ...card, memo: '自己的\n-교 學校' }), new Set(['-교 學校']));
    expect(d.memo).toBe('自己的');
  });
});

describe('cards from the learner’s own decks', () => {
  const word = (w: Partial<AnkiWord>): AnkiWord => ({ word: '', meaning: '', tags: [], ...w });
  it('get what the site knows, and keep their front', () => {
    expect(draftFromAnki(ko, word({ word: '학교', meaning: 'school' }))).toMatchObject({ lemma: '학교', pron: '학꾜', meaning: 'school', pos: '名詞' });
    expect(draftFromAnki(ko, word({ word: '사랑했어', meaning: '愛過' }))).toMatchObject({ lemma: '사랑했어', word: '사랑했어' });
    expect(cardFront(draftFromAnki(de, word({ word: 'Erfahrung', meaning: 'experience' })))).toBe('die Erfahrung');
    expect(draftFromAnki(de, word({ word: 'die Erfahrung' }))).toMatchObject({ lemma: 'Erfahrung', say: 'die Erfahrung', pos: '名詞' });
    expect(cardFront(draftFromAnki(de, word({ word: 'ging', meaning: 'went' })))).toBe('ging');
  });
  it('read 漢字 from their own reading', () => {
    expect(draftFromAnki(ja, word({ word: '学校', pron: 'がっこう' })).pron).toBeTruthy();
    expect(draftFromAnki(ja, word({ word: '学校', pron: 'gakkou' })).pron).toBe('gakkou');
  });
  it('take the word in bold as the form in the sentence', () => {
    expect(draftFromAnki(ko, word({ word: '먹다', sentence: '밥을 먹었어요', form: '먹었어요', translation: '吃了飯' })))
      .toMatchObject({ word: '먹었어요', lemma: '먹다', sentence: '밥을 먹었어요', translation: '吃了飯' });
  });
  it('are not looked up one by one when there are many', async () => {
    const many = Array.from({ length: 101 }, (_, k) => word({ word: `없는말${k}` }));
    expect((await draftsFromAnki(many, 'ko')).every((d) => d.pos !== undefined)).toBe(true);
    expect((await draftsFromAnki(many.slice(0, 3), 'ko')).every((d) => d.pos === undefined)).toBe(true);
  });
  it('sent from here go back to their language', async () => {
    const w = { ...word({ word: 'die Erfahrung' }), own: true, tags: ['de', 'sound-atlas'] };
    expect((await draftsFromAnki([w, word({ word: '사과', tags: ['de'] })], 'ko')).map((d) => d.lang)).toEqual(['de', 'ko']);
  });
});

describe('progress from Anki', () => {
  const now = new Date(2026, 11, 24, 12).getTime();
  const a = { interval: 0, factor: 0, reps: 3, lapses: 1, first: now - 40 * DAY, last: now - 3 * DAY };
  it('goes on where Anki was', () => {
    expect(fromAnki({ ...a, type: 0 })).toBeUndefined();
    const s = fromAnki({ ...a, type: 2, interval: 10, factor: 2300 })!;
    expect(s).toMatchObject({ state: 'review', interval: 10, ease: 2.3, reps: 3, lapses: 1, first: a.first });
    expect(s.due).toBe(dayStart(now + 7 * DAY));
    expect(lastStudied(s)).toBe(dayStart(a.last));
    expect(answer(s, 3, now).interval).toBe(23);
  });
  it('knows learning from relearning; FSRS keeps no ease', () => {
    expect(fromAnki({ ...a, type: 1 })).toMatchObject({ state: 'learning', interval: 0, ease: 2.5 });
    expect(fromAnki({ ...a, type: 3 })).toMatchObject({ state: 'learning', interval: 1 });
    expect(lastStudied(fromAnki({ ...a, type: 1 })!)).toBe(dayStart(a.last));
  });
});

describe('into the list', () => {
  const now = new Date(2026, 11, 24, 12).getTime();
  const { id: _, createdAt: __, ...draft } = card;
  const srs = (daysAgo: number, interval: number): Srs => fromAnki({ type: 2, interval, factor: 2500, reps: 5, lapses: 0, first: now - 90 * DAY, last: now - daysAgo * DAY })!;

  it('adds new words, the first to be studied first', () => {
    const r = mergeDrafts([card], [{ ...draft, lemma: '물', word: '물' }, { ...draft, lemma: '불', word: '불' }], now);
    expect(r.cards.map((c) => c.lemma)).toEqual(['불', '물', '학교']);
    expect(r.added.map((c) => c.lemma)).toEqual(['물', '불']);
    expect(r.added[0].createdAt).toBeLessThan(r.added[1].createdAt);
  });
  it('knows a card that is here, and changes nothing the second time', () => {
    const r = mergeDrafts([card], [draft, { ...draft, sentence: undefined }], now);
    expect(r).toMatchObject({ added: [], before: [], same: 2 });
    expect(r.cards).toEqual([card]);
    const once = mergeDrafts([], [draft, { ...draft }], now);
    expect(once.added).toHaveLength(1);
    expect(mergeDrafts(once.cards, [draft], now + 1).cards).toEqual(once.cards);
  });
  it('fills what is empty and leaves what was written here', () => {
    const bare: Card = { ...card, meaning: '我的意思', memo: undefined, sentence: undefined, translation: undefined };
    const r = mergeDrafts([bare], [draft], now);
    expect(r.cards[0]).toMatchObject({ id: '1', meaning: '我的意思', memo: draft.memo, sentence: draft.sentence, translation: draft.translation, updatedAt: now });
    expect(r.before).toEqual([bare]);
  });
  it('the same word with another sentence is another card', () => {
    const r = mergeDrafts([card], [{ ...draft, sentence: '학교에 가요' }], now);
    expect(r.added).toHaveLength(1);
    expect(new Set(r.cards.map(cardKey)).size).toBe(2);
  });
  it('takes the progress of whichever was studied last', () => {
    const mine = (s?: Srs): Card => ({ ...card, srs: s });
    const take = (here: Srs | undefined, there: Srs) => mergeDrafts([mine(here)], [{ ...draft, srs: there }], now).cards[0].srs;
    expect(take(undefined, srs(3, 10))).toEqual(srs(3, 10));
    expect(take(srs(20, 4), srs(3, 10))?.interval).toBe(10);
    expect(take(srs(1, 4), srs(3, 10))?.interval).toBe(4);
    expect(mergeDrafts([mine(srs(3, 10))], [{ ...draft, srs: srs(3, 10) }], now).same).toBe(1);
  });
  it('can be undone', () => {
    const bare: Card = { ...card, memo: undefined };
    saveCards([bare]);
    const drafts: AnkiDraft[] = [draft, { ...draft, lemma: '물' }];
    const r = importDrafts(drafts);
    expect(loadCards()).toHaveLength(2);
    undoImport(r);
    expect(loadCards()).toHaveLength(1);
    expect(loadCards()[0].memo).toBeUndefined();
  });
});

describe('AnkiConnect', () => {
  it('escapes a deck name for Anki’s search', () => {
    expect(deckQuery('Sound Atlas::韓文')).toBe('deck:"Sound Atlas::韓文"');
    expect(deckQuery('a_b*"c"')).toBe('deck:"a\\_b\\*\\"c\\""');
  });
  it('reads the notes of a deck with the progress of their first card', async () => {
    const last = Date.now() - 2 * DAY;
    const f = cardFields(card);
    const answers: Record<string, unknown> = {
      findNotes: [20, 10],
      notesInfo: [
        { noteId: 10, modelName: ANKI_MODEL, tags: ['sound-atlas', 'ko'], cards: [100], fields: Object.fromEntries(ANKI_FIELDS.map((k, order) => [k, { value: f[k], order }])) },
        { noteId: 20, modelName: 'Basic', tags: [], cards: [200, 201], fields: { Back: { value: '蘋果', order: 1 }, Front: { value: '사과', order: 0 } } },
        {},
      ],
      cardsInfo: [{ cardId: 100, type: 2, interval: 30, reps: 8, lapses: 1, mod: 1 }, { cardId: 200, type: 0, interval: 0, reps: 0, lapses: 0, mod: 1 }],
      getEaseFactors: [2650],
      getReviewsOfCards: { 100: [{ id: last - 50 * DAY, ease: 3 }, { id: last, ease: 3 }, { id: last + DAY, ease: 0 }] },
    };
    const calls: [string, any][] = [];
    vi.stubGlobal('fetch', async (_: string, { body }: { body: string }) => {
      const { action, params } = JSON.parse(body);
      calls.push([action, params]);
      return { json: async () => ({ result: answers[action], error: null }) };
    });
    const { own, groups } = sortNotes(await readAnkiDeck('Sound Atlas::韓文'));
    vi.unstubAllGlobals();
    expect(calls.map((c) => c[0])).toEqual(['findNotes', 'notesInfo', 'cardsInfo', 'getEaseFactors', 'getReviewsOfCards']);
    expect(calls[1][1]).toEqual({ notes: [10, 20] });
    expect(calls[2][1]).toEqual({ cards: [100, 200] });
    expect(own[0].srs).toMatchObject({ state: 'review', interval: 30, ease: 2.65, reps: 8, first: last - 50 * DAY });
    expect(lastStudied(own[0].srs!)).toBe(dayStart(last));
    expect(groups[0]).toMatchObject({ type: 'Basic', names: ['Front', 'Back'] });
    expect(groups[0].notes[0].srs).toBeUndefined();
  });
});
