/**
 * What belongs next to a word: fixed phrases it is used in (phrases.ts) and
 * near-synonyms with what sets them apart (topics/synonyms.ts).
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Headword } from '../../components/Headword';
import { SpeakButton } from '../../components/Speak';
import { TapText } from '../../components/TapText';
import type { WordEntry } from '../../core/types';
import { useLang } from '../../pages/useLang';
import { find, type Entry } from './breakdown';
import { Article, DeAddSet, DeWordChip, DictWordChip } from './DeWordChip';
import { afterArticle, type DePos, type DeWord } from './lexicon';
import { deSite, siteSynonyms, type Once } from './more';
import type { Phrase } from './phrases';
import { nounSets, sameMeaning, sharesMeaning, synonymsOf, type SynonymGroup, type SynonymNoun } from './topics/synonyms';

type Pick = (id: string) => void;

/** die Frist, sich weigern: with the article in its colour. */
function Name({ w }: { w: DeWord }) {
  return <b lang="de"><Article w={w} />{w.refl ? <span className="muted">sich </span> : null}{afterArticle(w)}</b>;
}

/** An example sentence; a tap on a word explains it. */
export function Sentence({ de, zh }: { de: string; zh?: string }) {
  const lang = useLang();
  return (
    <div className="de-example">
      <SpeakButton text={de} lang="de-DE" />
      <div>
        <div lang="de">{lang ? <TapText lang={lang} text={de} translation={zh} /> : de}</div>
        {zh ? <div className="muted small">{zh}</div> : null}
      </div>
    </div>
  );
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
            <Sentence {...m.ex} />
          ) : null}
        </li>
      ))}
    </ul>
  );
}

/** die Verspätung; a tap looks it up, by its key where the site has it. */
function NounName({ n, onPick }: { n: SynonymNoun; onPick?: Pick }) {
  const name = <b><Headword text={n.name} lang="de" /></b>;
  return onPick ? <button type="button" className="link-btn" onClick={() => onPick(n.e?.key ?? n.text)}>{name}</button> : name;
}

/** The nouns of a set of verbs in one line. */
export function NounLine({ group, onPick }: { group: SynonymGroup; onPick?: Pick }) {
  return group.nouns.length ? (
    <p className="de-nouns"><b>名詞：</b>{group.nouns.map((n) => <span key={n.name}><NounName n={n} onPick={onPick} /> {n.gloss}</span>)}</p>
  ) : null;
}

/** A set on the page of one of its words, or of a noun that goes with them (`noun`). */
function Synonyms({ group, self, noun, onPick }: { group: SynonymGroup; self?: Entry; noun?: string; onPick?: Pick }) {
  const [examples, setExamples] = useState(false);
  const kind = group.members[0].e.w.pos === 'V' ? '動詞' : '形容詞';
  return (
    <div className="example-set">
      <h4>近義詞 <span className="muted small">{group.title} <span className="en" lang="en">{group.en}</span></span></h4>
      {noun ? (
        <ul className="de-syns">
          {group.nouns.map((n) => <li key={n.name} className={n.text === noun ? 'on' : ''}><NounName n={n} onPick={n.text === noun ? undefined : onPick} /><span>{n.gloss}</span></li>)}
        </ul>
      ) : null}
      <p><b>{noun ? `對應的${kind}怎麼分：` : '怎麼分：'}</b>{group.tip}</p>
      <SynonymRows group={group} self={self} onPick={onPick} examples={examples} />
      {noun ? null : <NounLine group={group} onPick={onPick} />}
      <div className="row de-syn-foot">
        <button type="button" className="expand-toggle" onClick={() => setExamples(!examples)}>{examples ? '▴ 收起例句' : '▾ 用例句比較'}</button>
        <Link className="small-link" to={`/de/topics/synonyms?set=${group.id}`}>近義詞專題 →</Link>
      </div>
      <DeAddSet words={group.members.map((m) => m.e.w)} />
    </div>
  );
}

/** A data file that is fetched when a page needs it; null until it is there, and for good when it cannot be had. */
export function useOnce<T>(file: Once<T>): T | null {
  const [data, setData] = useState(file.now);
  useEffect(() => {
    let live = true;
    file.get().then((d) => live && setData(d), () => undefined);
    return () => { live = false; };
  }, [file]);
  return data;
}

const SIMILAR_SHOWN = 8;

/** A near-synonym by Wiktionary, `zh` all that is known of its meaning. */
export interface Listed {
  word: WordEntry;
  zh: string;
}

/**
 * Words with a meaning in common and nothing on what tells them apart: those
 * Wiktionary lists, then those of the site that share a translation. Wiktionary
 * is generous (arbeiten: wirken), so the Chinese has to have something in common.
 */
export function SimilarWords({ w, self, listed, known = [] }: { w: { pos: DePos; en?: string; gloss?: string }; self?: Entry; listed: Listed[]; known?: string[] }) {
  const zh = w.gloss;
  const own = (zh ? listed : listed.slice(0, 3)).flatMap(({ word: x, zh: meaning }) => {
    const e = find(x.text).find((s) => s.w.text === x.text && s.w.pos === w.pos && (!zh || sharesMeaning(zh, s.w.gloss)));
    return e || !zh || sharesMeaning(zh, meaning) ? [{ x, e }] : [];
  });
  const shared = known.length ? [] : sameMeaning(w, self).filter((e) => !own.some((o) => o.e === e)).map((e) => ({ x: undefined, e }));
  const list = [...own, ...shared].filter(({ x, e }) => !known.includes(e?.w.text ?? x!.text)).slice(0, SIMILAR_SHOWN);
  return list.length ? (
    <div className="example-set">
      <h4>{known.length ? '其他意思相近的字' : '意思相近'} <span className="muted small">{own.length ? '取自 Wiktionary 和翻譯比對' : '依翻譯自動找的'}，用法不一定能互換</span></h4>
      <div className="chips">{list.map(({ x, e }) => (e ? <DeWordChip key={e.key} w={e.w} /> : <DictWordChip key={x!.text} word={x!} />))}</div>
    </div>
  ) : null;
}

/** The sets a word is in, for a noun also those of its verb. */
export function SynonymSets({ e, noun, onPick }: { e?: Entry; noun?: string; onPick?: Pick }) {
  return (
    <>
      {(e ? synonymsOf(e) : []).map((g) => <Synonyms key={g.id} group={g} self={e} onPick={onPick} />)}
      {(noun ? nounSets(noun) : []).map((g) => <Synonyms key={g.id} group={g} noun={noun} onPick={onPick} />)}
    </>
  );
}

/** Everything the sets of a word name, so that it is not listed again. */
export const inSets = (e?: Entry, noun?: string): string[] => [
  ...(e ? synonymsOf(e) : []).flatMap((g) => g.members.map((m) => m.e.w.text)),
  ...(noun ? nounSets(noun) : []).flatMap((g) => [...g.nouns.map((n) => n.text), ...g.members.map((m) => m.e.w.text)]),
];

export function SynonymSection({ e, onPick }: { e: Entry; onPick?: Pick }) {
  useOnce(deSite);
  const { w } = e;
  const noun = w.pos === 'N' ? w.text : undefined;
  const listed = siteSynonyms(w.text, w.pos).map((s) => ({ word: { text: s.word, gloss: s.zh, ...(s.say ? { say: s.say } : {}) }, zh: s.zh }));
  return (
    <>
      <SynonymSets e={e} noun={noun} onPick={onPick} />
      <SimilarWords w={w} self={e} listed={listed} known={inSets(e, noun)} />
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
      {(e.w.pos === 'N' ? nounSets(e.w.text) : []).map((g) => (
        <p key={g.id} className="de-memory">
          <span className="de-memory-label de-syn-label">近義</span>
          {g.nouns.filter((n) => n.text !== e.w.text).map((n, k) => <span key={n.name}>{k ? '・' : null}<NounName n={n} /> <span className="small">{n.gloss}</span></span>)}
        </p>
      ))}
    </>
  );
}
