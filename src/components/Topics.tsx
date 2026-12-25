/** 主題 and 文章 of the cards: which of them to show or review, and giving cards a topic. */
import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Card } from '../core/cards';
import { useQuotes } from '../core/quotes';
import type { LanguageModule } from '../core/types';
import { setTopic, sortArticles, sortTopics, withTopic, type Topics } from '../core/topics';
import { Chip } from './TopicKit';

const NONE: Topics = { of: new Map(), list: [] };

/** The cards the page is about: those of `?topic=` or of `?article=`, or all. */
export function useScope(lang: LanguageModule | undefined, cards: Card[]) {
  const [params, setParams] = useSearchParams();
  const quotes = useQuotes(lang?.code);
  const topics = useMemo(() => (lang ? sortTopics(lang, cards) : NONE), [lang, cards]);
  const articles = useMemo(() => (lang ? sortArticles(lang, cards, quotes) : NONE), [lang, cards, quotes]);
  const topic = params.get('topic');
  const article = topic === null ? params.get('article') : null;
  const name = topic ?? article;
  const some = useMemo(() => withTopic(cards, article === null ? topics : articles, name), [cards, topics, articles, article, name]);
  const choose = (to: { topic?: string; article?: string } = {}) => setParams(to, { replace: true });
  return { topics, articles, topic, article, name, some, choose, known: (article === null ? topics : articles).list.some((t) => t.topic === name) };
}

/** Articles offered at first. */
const FEW = 6;

export function ArticlePick({ articles, value, onChange }: { articles: Topics; value: string | null; onChange: (a: string | null) => void }) {
  const [all, setAll] = useState(false);
  const list = all ? articles.list : articles.list.filter((a, k) => k < FEW || a.topic === value);
  const more = articles.list.length - list.length;
  return list.length ? (
    <div className="tag-row article-pick" role="group" aria-label="文章">
      <span className="small muted">文章</span>
      {list.map(({ topic: a, count }) => (
        <button key={a} type="button" className={`tag article-tag ${value === a ? 'on' : ''}`} aria-pressed={value === a} title={a} onClick={() => onChange(value === a ? null : a)}><span>{a}</span> <small>{count}</small></button>
      ))}
      {more ? <button type="button" className="link-btn small" onClick={() => setAll(true)}>再看 {more} 篇</button> : null}
    </div>
  ) : null;
}

/** `value`: null for all the cards, undefined when they are picked by something else. */
export function TopicPick({ topics, all, value, onChange }: { topics: Topics; all: number; value?: string | null; onChange: (t: string | null) => void }) {
  return topics.list.length ? (
    <div className="pills topic-pick" role="group" aria-label="主題">
      <Chip on={value === null} onClick={() => onChange(null)} label="全部主題" sub={all} />
      {topics.list.map((t) => <Chip key={t.topic} on={value === t.topic} onClick={() => onChange(value === t.topic ? null : t.topic)} label={t.topic} sub={t.count} />)}
    </div>
  ) : null;
}

export const TOPIC_LIST = 'topic-names';
/** Names offered while typing a topic; one per page. */
export const TopicNames = ({ topics }: { topics: Topics }) => <datalist id={TOPIC_LIST}>{topics.list.map((t) => <option key={t.topic} value={t.topic} />)}</datalist>;

/** Give the ticked cards a topic, or take it away. */
export function TopicForm({ lang, ids, onDone }: { lang: LanguageModule; ids: string[]; onDone?: () => void }) {
  const [name, setName] = useState('');
  const set = (on: boolean) => { setTopic(lang, ids, name, on); onDone?.(); };
  return (
    <form className="topic-form" onSubmit={(e: FormEvent) => { e.preventDefault(); set(true); }}>
      <label className="field inline"><span>主題</span><input value={name} list={TOPIC_LIST} placeholder="例：旅行" onChange={(e) => setName(e.target.value)} /></label>
      <button className="btn" disabled={!name.trim()}>加上</button>
      <button type="button" className="btn" disabled={!name.trim()} onClick={() => set(false)}>拿掉</button>
    </form>
  );
}

/** A card's topics, with a field to add one. `children` stand before them. */
export function CardTopics({ lang, id, topics, children }: { lang: LanguageModule; id: string; topics: string[]; children?: ReactNode }) {
  const [adding, setAdding] = useState(false);
  const add = (name: string) => { setTopic(lang, [id], name, true); setAdding(false); };
  return (
    <div className="tag-row">
      {children}
      {topics.map((t) => (
        <span key={t} className="tag static">{t}<button type="button" className="tag-x" aria-label={`拿掉主題「${t}」`} onClick={() => setTopic(lang, [id], t, false)}>×</button></span>
      ))}
      {adding ? (
        <input
          className="topic-new" autoFocus list={TOPIC_LIST} aria-label="新主題" placeholder="主題，例：旅行" onBlur={(e) => add(e.target.value)}
          onKeyDown={(e) => { if (e.nativeEvent.isComposing) return; if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') setAdding(false); }}
        />
      ) : <button type="button" className="link-btn small" onClick={() => setAdding(true)}>＋ 主題</button>}
    </div>
  );
}
