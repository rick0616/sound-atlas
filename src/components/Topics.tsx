/** 主題 on the card list: which topic to show, and giving cards one. */
import { useState, type FormEvent } from 'react';
import type { LanguageModule } from '../core/types';
import { setTopic, type Topics } from '../core/topics';
import { Chip } from './TopicKit';

export function TopicPick({ topics, all, value, onChange }: { topics: Topics; all: number; value: string | null; onChange: (t: string | null) => void }) {
  return topics.list.length ? (
    <div className="chips topic-pick" role="group" aria-label="主題">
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

/** A card's topics, with a field to add one. */
export function CardTopics({ lang, id, topics }: { lang: LanguageModule; id: string; topics: string[] }) {
  const [adding, setAdding] = useState(false);
  const add = (name: string) => { setTopic(lang, [id], name, true); setAdding(false); };
  return (
    <div className="tag-row">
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
