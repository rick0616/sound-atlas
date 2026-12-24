/**
 * 主題: what cards are about, to list and review some of them. A card has the
 * topics the learner gave it (also as tags in Anki), or else the
 * theme its word is listed under on the site, which is looked up and not kept.
 *
 * 文章: the article a card's sentence is from, looked up in the 句子本 and not kept either.
 */
import { cardInfo, loadCards, saveCards, TOPIC_TAG, type Card } from './cards';
import { articlesOf, quoteKey, siteOf, type Quote } from './quotes';
import type { LanguageModule } from './types';

export const NO_TOPIC = '未分類';

export const cardTopics = (lang: LanguageModule, card: Card): string[] => card.topics ?? cardInfo(lang, card)?.topics ?? [];

export interface Topics {
  /** By card id; a card without any is not in it. */
  of: Map<string, string[]>;
  /** Topics with their number of cards, most cards first; 未分類 last. */
  list: { topic: string; count: number }[];
}

export function sortTopics(lang: LanguageModule, cards: Card[]): Topics {
  const of = new Map<string, string[]>();
  const count = new Map<string, number>();
  let none = 0;
  for (const c of cards) {
    const ts = cardTopics(lang, c);
    if (ts.length) of.set(c.id, ts);
    else none++;
    for (const t of ts) count.set(t, (count.get(t) ?? 0) + 1);
  }
  const list = [...count].map(([topic, n]) => ({ topic, count: n })).sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic));
  return { of, list: list.length && none ? [...list, { topic: NO_TOPIC, count: none }] : list };
}

/** The cards with a topic, or of an article; all of them for null. */
export const withTopic = (cards: Card[], topics: Topics, topic: string | null): Card[] =>
  (topic === null ? cards : cards.filter((c) => (topics.of.get(c.id) ?? [NO_TOPIC]).includes(topic)));

/** A card's source without the site at its end (`sourceLine`): '' when it names only the site. */
const titleIn = (source = '') => source.replace(/(?:^|・)[^・\s]+\.[a-z]{2,}$/, '').trim();

/**
 * The articles cards were collected from, the one with the latest card first: by the
 * card's sentence in the 句子本, or by the card's own source once that is gone.
 */
export function sortArticles(lang: LanguageModule, cards: Card[], quotes: Quote[]): Topics {
  const of = new Map<string, string[]>();
  if (!lang.sentences) return { of, list: [] };
  const articles = articlesOf(quotes).filter((a) => a.title);
  const called = new Map<string, number>();
  for (const a of articles) called.set(a.title, (called.get(a.title) ?? 0) + 1);
  const names = new Map<string, string>();
  for (const a of articles) {
    const name = called.get(a.title)! > 1 && a.url ? `${a.title}・${siteOf(a.url)}` : a.title;
    for (const q of a.quotes) names.set(quoteKey(q), name);
  }
  const found = new Map<string, { count: number; last: number }>();
  for (const c of cards) {
    const name = (c.sentence && names.get(quoteKey({ lang: c.lang, text: c.sentence }))) || titleIn(c.source);
    if (!name) continue;
    of.set(c.id, [name]);
    const { count, last } = found.get(name) ?? { count: 0, last: 0 };
    found.set(name, { count: count + 1, last: Math.max(last, c.createdAt) });
  }
  return { of, list: [...found].sort(([, a], [, b]) => b.last - a.last).map(([topic, { count }]) => ({ topic, count })) };
}

export const cleanTopic = (t: string) => t.replace(/\s+/g, ' ').trim();

/** Give cards a topic, or take it away. What the site sorted a card under stays beside a topic added to it. */
export function setTopic(lang: LanguageModule, ids: string[], name: string, on: boolean) {
  const topic = cleanTopic(name);
  if (!topic || topic === NO_TOPIC) return;
  const pick = new Set(ids);
  const now = Date.now();
  saveCards(loadCards().map((c) => {
    if (!pick.has(c.id)) return c;
    const old = cardTopics(lang, c);
    if (old.includes(topic) === on) return c;
    return { ...c, topics: on ? [...old, topic] : old.filter((t) => t !== topic), updatedAt: now };
  }));
}

/** Topics as read from Anki's tags: 主題::政治與選舉 for a card from here, B1::Reisen_und_Verkehr for others; not the tags Anki sets itself. */
export const topicsFromTags = (tags: string[], own: boolean): string[] => {
  const mine = own ? tags.flatMap((t) => (t.startsWith(TOPIC_TAG) ? [t.slice(TOPIC_TAG.length)] : [])) : tags.filter((t) => !/^(?:leech|marked|sound-atlas)$/i.test(t));
  return [...new Set(mine.map((t) => cleanTopic(t.replace(/::/g, ' › ').replace(/_/g, ' '))).filter(Boolean))];
};
