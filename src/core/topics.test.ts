import { beforeEach, describe, expect, it, vi } from 'vitest';
import { draftFromAnki } from './ankiImport';
import { guessMapping, mappedWords, parseAnkiText, sortNotes } from './ankiNotes';
import { cardFields, loadCards, saveCards, toAnkiTSV, type Card } from './cards';
import { getLanguage } from './registry';
import { queue } from './srs';
import { collapseCards } from './sync';
import { cardTopics, NO_TOPIC, setTopic, sortTopics, topicsFromTags, withTopic } from './topics';

const store = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => store.set(k, v),
  removeItem: (k: string) => store.delete(k),
});
beforeEach(() => store.clear());

const de = getLanguage('de')!;
let n = 0;
const make = (word: string, rest: Partial<Card> = {}): Card => ({ lang: 'de', word, lemma: word, pron: '', roman: '', meaning: '', related: [], id: `${++n}`, createdAt: n, updatedAt: 0, ...rest });

describe('topics of cards', () => {
  it('are the theme of the word, unless the learner says otherwise', () => {
    expect(cardTopics(de, make('ankündigen'))).toEqual(['新聞動詞']);
    expect(cardTopics(de, make('fördern'))).toEqual(['新聞動詞']);
    expect(cardTopics(de, make('Schachspiel'))).toEqual([]);
    expect(cardTopics(de, make('ankündigen', { topics: [] }))).toEqual([]);
  });
  it('are listed by size with 未分類 last, and pick cards', () => {
    const cards = [make('Schachspiel'), make('Tisch'), make('betonen'), make('ankündigen', { topics: ['工作', '新聞動詞'] }), make('Reise', { topics: ['旅行'] })];
    const t = sortTopics(de, cards);
    expect(t.list).toEqual([{ topic: '新聞動詞', count: 2 }, ...[{ topic: '工作', count: 1 }, { topic: '旅行', count: 1 }].sort((a, b) => a.topic.localeCompare(b.topic)), { topic: NO_TOPIC, count: 2 }]);
    expect(withTopic(cards, t, '新聞動詞').map((c) => c.lemma)).toEqual(['betonen', 'ankündigen']);
    expect(withTopic(cards, t, NO_TOPIC)).toHaveLength(2);
    expect(withTopic(cards, t, null)).toHaveLength(5);
    expect(sortTopics(de, [make('Tisch')]).list).toEqual([]);
  });
  it('can be added and taken away; an added one stands beside the theme', () => {
    const [a, b] = [make('ankündigen'), make('Tisch')];
    saveCards([a, b]);
    setTopic(de, [a.id, b.id], ' 期末 考 ', true);
    expect(loadCards().map((c) => c.topics)).toEqual([['新聞動詞', '期末 考'], ['期末 考']]);
    setTopic(de, [a.id], '新聞動詞', false);
    setTopic(de, [b.id], '期末 考', false);
    expect(loadCards().map((c) => c.topics)).toEqual([['期末 考'], []]);
    setTopic(de, [a.id], ' ', true);
    expect(loadCards()[0].topics).toEqual(['期末 考']);
  });
  it('survive folding two copies of a card', () => {
    const [c] = collapseCards([make('Tisch', { updatedAt: 9 }), make('Tisch', { topics: ['家具'], definition: 'ein Möbel', updatedAt: 1 })], {}).items;
    expect(c).toMatchObject({ topics: ['家具'], definition: 'ein Möbel' });
  });
});

it('a topic is studied within the new cards of the day', () => {
  const now = new Date(2026, 11, 24, 12).getTime();
  const srs = { state: 'review', due: now + 1e9, first: now, reps: 1 } as unknown as Card['srs'];
  const all = [make('a', { srs }), make('b', { srs }), make('c'), make('d', { topics: ['x'] }), make('e', { topics: ['x'] })];
  const some = all.slice(3);
  expect(queue(all, now, 3, some)).toMatchObject({ newCount: 1, next: some[0] });
  expect(queue(all, now, 2, some).next).toBeUndefined();
});

describe('Anki', () => {
  it('keeps topics as tags, and the definition', () => {
    const c = make('Schachspiel', { meaning: '西洋棋', definition: 'Brettspiel für zwei', memo: 'Schach + Spiel', topics: ['休閒 活動', 'B1 › Spiele'] });
    const file = toAnkiTSV([c], 'x');
    expect(file.trim().split('\t').at(-1)).toBe('sound-atlas de 主題::休閒_活動 主題::B1_›_Spiele');
    const [w] = sortNotes(parseAnkiText(file)).own;
    expect(draftFromAnki(de, w)).toMatchObject({ meaning: '西洋棋', definition: 'Brettspiel für zwei', memo: 'Schach + Spiel', topics: c.topics });
    expect(cardFields(make('x', { meaning: '叉' })).Meaning).toBe('叉');
    // The site's own theme goes along as a tag and is not kept on the way back.
    const [own] = sortNotes(parseAnkiText(toAnkiTSV([make('ankündigen', { topics: ['新聞動詞'] })], 'x'))).own;
    expect(draftFromAnki(de, own).topics).toBeUndefined();
  });
  it('reads the tags of other decks, not those Anki sets', () => {
    expect(topicsFromTags(['leech', 'marked', 'B1::Reisen_und_Verkehr', 'Büro'], false)).toEqual(['B1 › Reisen und Verkehr', 'Büro']);
    expect(topicsFromTags(['sound-atlas', 'de', '主題::旅行'], true)).toEqual(['旅行']);
  });
  it('tells a definition from the meaning', () => {
    const g = { type: 'x', names: ['Word', 'English', 'Chinese', 'Definition'], notes: [{ type: 'x', tags: ['Spiele'], fields: ['Schachspiel', 'chess game', '西洋棋', 'Brettspiel für zwei'] }] };
    const map = guessMapping(g, 'de');
    expect(map).toEqual({ word: 0, meaning: 1, meaning2: 2, definition: 3 });
    expect(mappedWords(g, map)[0]).toMatchObject({ meaning: 'chess game；西洋棋', definition: 'Brettspiel für zwei', topics: ['Spiele'] });
    const two = { type: 'y', names: ['Word', 'Definition'], notes: [{ type: 'y', tags: [], fields: ['Schachspiel', 'chess game'] }] };
    expect(guessMapping(two, 'de')).toEqual({ word: 0, meaning: 1 });
    const zh = { type: 'z', names: ['Word', 'Definition', '3'], notes: [{ type: 'z', tags: [], fields: ['Schachspiel', 'Brettspiel für zwei', '西洋棋對局'] }] };
    expect(guessMapping(zh, 'de')).toEqual({ word: 0, definition: 1, meaning: 2 });
  });
});
