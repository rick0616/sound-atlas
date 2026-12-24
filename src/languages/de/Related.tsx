/**
 * What belongs next to a word: fixed phrases it is used in (phrases.ts) and
 * near-synonyms with what sets them apart (topics/synonyms.ts).
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SpeakButton } from '../../components/Speak';
import type { Entry } from './breakdown';
import { Article, DeAddSet, DeWordChip } from './DeWordChip';
import { afterArticle, type DePos, type DeWord } from './lexicon';
import type { Phrase } from './phrases';
import { sameMeaning, synonymsOf, type SynonymGroup } from './topics/synonyms';

type Pick = (id: string) => void;

/** die Frist, sich weigern: with the article in its colour. */
function Name({ w }: { w: DeWord }) {
  return <b lang="de"><Article w={w} />{w.refl ? <span className="muted">sich </span> : null}{afterArticle(w)}</b>;
}

const PHRASES_SHOWN = 6;

export function PhraseHits({ list, onPick, all = false }: { list: Phrase[]; onPick?: Pick; all?: boolean }) {
  const [open, setOpen] = useState(all);
  return (
    <div className="de-hits">
      {(open ? list : list.slice(0, PHRASES_SHOWN)).map((p) => (
        <button key={p.id} type="button" className="de-hit" onClick={() => onPick?.(p.id)}>
          <b lang="de">{p.text}{p.gov ? <small className="muted"> {p.nvv ? p.gov : p.gov.split(' ')[1]}</small> : null}</b>
          <span>{p.gloss} {p.en ? <span className="en" lang="en">{p.en}</span> : null}</span>
        </button>
      ))}
      {!open && list.length > PHRASES_SHOWN ? <button type="button" className="expand-toggle" onClick={() => setOpen(true)}>＋ 其他 {list.length - PHRASES_SHOWN} 個</button> : null}
    </div>
  );
}

/** The words of a set with what each is for; `self` is the one the page is about. */
export function SynonymRows({ group, self, onPick, examples }: { group: SynonymGroup; self?: Entry; onPick?: Pick; examples: boolean }) {
  return (
    <ul className="de-syns">
      {group.members.map((m) => (
        <li key={m.name} className={m.e === self ? 'on' : ''}>
          {m.e === self || !onPick ? <Name w={m.e.w} /> : <button type="button" className="link-btn" onClick={() => onPick(m.e.key)}><Name w={m.e.w} /></button>}
          <span>{m.use}</span>
          {examples ? (
            <div className="de-example">
              <SpeakButton text={m.ex.de} lang="de-DE" />
              <div><div lang="de">{m.ex.de}</div><div className="muted small">{m.ex.zh}</div></div>
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

function Synonyms({ group, self, onPick }: { group: SynonymGroup; self: Entry; onPick?: Pick }) {
  const [examples, setExamples] = useState(false);
  return (
    <div className="example-set">
      <h4>近義詞 <span className="muted small">{group.title} <span className="en" lang="en">{group.en}</span></span></h4>
      <p><b>怎麼分：</b>{group.tip}</p>
      <SynonymRows group={group} self={self} onPick={onPick} examples={examples} />
      <div className="row de-syn-foot">
        <button type="button" className="expand-toggle" onClick={() => setExamples(!examples)}>{examples ? '▴ 收起例句' : '▾ 用例句比較'}</button>
        <Link className="small-link" to={`/de/topics/synonyms?set=${group.id}`}>近義詞專題 →</Link>
      </div>
      <DeAddSet words={group.members.map((m) => m.e.w)} />
    </div>
  );
}

/** Words with a meaning in common, for those no set was written for. */
export function SameMeaning({ w, self }: { w: { pos: DePos; en?: string; gloss?: string }; self?: Entry }) {
  const list = sameMeaning(w, self);
  return list.length ? (
    <div className="example-set">
      <h4>意思相近 <span className="muted small">依翻譯自動找的，用法不一定能互換</span></h4>
      <div className="chips">{list.map((x) => <DeWordChip key={x.key} w={x.w} showMorph />)}</div>
    </div>
  ) : null;
}

export function SynonymSection({ e, onPick }: { e: Entry; onPick?: Pick }) {
  const groups = synonymsOf(e);
  return (
    <>
      {groups.map((g) => <Synonyms key={g.id} group={g} self={e} onPick={onPick} />)}
      {groups.length ? null : <SameMeaning w={e.w} self={e} />}
    </>
  );
}

/** One line for the drawer and cards: the other words and how to tell them apart. */
export function SynonymBrief({ e }: { e: Entry }) {
  return (
    <>
      {synonymsOf(e).map((g) => (
        <p key={g.id} className="de-memory">
          <span className="de-memory-label de-syn-label">近義</span>
          {g.members.filter((m) => m.e !== e).map((m, k) => <span key={m.name}>{k ? '・' : null}<Name w={m.e.w} /></span>)}
          <span className="small"> {g.tip}</span>
        </p>
      ))}
    </>
  );
}
