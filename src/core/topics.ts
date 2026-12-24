/**
 * 主題: what cards are about, to list and review some of them. A card has the
 * topics the learner gave it (also as tags in Anki), or else the
 * theme its word is listed under on the site, which is looked up and not kept.
 */
import { cardInfo, loadCards, saveCards, TOPIC_TAG, type Card } from './cards';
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

/** The cards with a topic; all of them for null. */
export const withTopic = (cards: Card[], topics: Topics, topic: string | null): Card[] =>
  (topic === null ? cards : cards.filter((c) => (topics.of.get(c.id) ?? [NO_TOPIC]).includes(topic)));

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
