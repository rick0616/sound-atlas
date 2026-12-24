/**
 * How a German word is built, as coloured blocks (首 prefix, 根 root, 尾 suffix)
 * with the meaning of each piece: `WordBrief` for the drawer and cards,
 * `WordDetail` for the lookup page. Data and search: breakdown.ts.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link } from 'react-router-dom';
import type { WordDetailProps } from '../../core/types';
import { draftCard } from '../../core/cards';
import { setPieceMemo, usePieceMemos } from '../../core/pieceMemos';
import { MemoField, useMemoDraft } from '../../components/CardMemo';
import { AddCardForm, DictionaryPanel, PosTags } from '../../components/DictionaryPanel';
import { Headword } from '../../components/Headword';
import { SpeakButton } from '../../components/Speak';
import {
  CLARITY, families, find, findByMeaning, guess, isBuilt, kindLabel, label, memoPiece, pick, readPartsLine, sameSpelling, themeTitle, unfinished,
  type Entry, type Part,
} from './breakdown';
import { best, dictByEnglish, englishQuery, findByEnglish, germanFirst, LOOK_ALIKES, shortSense, type Found } from './byEnglish';
import { Article, DeWordChip } from './DeWordChip';
import { deDictNow, entriesOf, lemmasFor, loadDeDict, type DeEntry } from './dict';
import { WORD_GLOSS } from './dictGlosses';
import { knownWord, newWord, type NewWord } from './compounds';
import { dictParts, pieceEnglish } from './dictParts';
import { borrowed, cleanQuery, dictFirst, sayOf } from './dictionary';
import type { Clarity } from './focus/format';
import { afterArticle, englishOf, headword, isAdjNoun, pluralOf, POS_LABEL, toEntry, wordId, type DePos, type DeWord } from './lexicon';
import { stammformen } from './verbs';
import { findPhrases, phraseById, phrasesByEnglish, phrasesByMeaning, phrasesIn, phrasesWith, simpleOf, type Phrase } from './phrases';
import { PhraseHits, SameMeaning, SynonymBrief, SynonymSection } from './Related';
import { FALSE_FRIENDS } from './vocab/english';

/** 沒有意思可寫的詞尾（der Vorsitz·end·er）用括號，顯示時淡一點。 */
const isRemark = (gloss: string) => /^（.*）$/.test(gloss);

/** 「throw 同源 warp」, 「drink 同源」: a piece in English, and the English word it is related to. */
export function English({ en, cognate }: { en: string; cognate?: string }) {
  const at = cognate ? en.indexOf(cognate) : -1;
  return (
    <span className="de-en" lang="en">
      {cognate && at >= 0 ? <>{en.slice(0, at)}<b>{cognate}</b>{en.slice(at + cognate.length)}</> : en}
      {cognate ? <> <span className="de-cognate"><span lang="zh-Hant">同源</span>{at < 0 ? ` ${cognate}` : ''}</span></> : null}
    </span>
  );
}

/** The learner's own line for one piece, the same on every word that has it. */
export function PieceMemo({ id, piece, kind, saved, onWrite }: { id: string; piece: string; kind: Part['kind']; saved: string; onWrite?: () => void }) {
  const draft = useMemoDraft(saved, (memo) => setPieceMemo({ id, lang: 'de', piece }, memo));
  return (
    <MemoField
      {...draft} onChange={(t) => { onWrite?.(); draft.onChange(t); }} id={id} title={<b className={`k-${kind}`} lang="de">{piece}</b>}
      label={`${piece} 的記憶救星`} placeholder={`寫一句，有 ${piece} 的字都會看到`}
    />
  );
}

/**
 * The pieces of a word side by side, `finer` for the same word cut down to the
 * smallest pieces, and below them the learner's line for each piece that has
 * one. Tapping a piece writes one.
 */
export function Blocks({ parts, finer, small, whole }: { parts: Part[]; finer?: Part[]; small?: boolean; whole?: boolean }) {
  const memos = new Map(usePieceMemos().map((m) => [m.id, m.memo]));
  const [opened, setOpened] = useState<string[]>([]);
  const lines = useRef<HTMLDivElement>(null);
  // A line stays once written in, so that emptying it moves nothing under the pointer.
  const keep = (id: string) => setOpened((x) => (x.includes(id) ? x : [...x, id]));
  const write = (id: string) => {
    // In the tap itself, or phones do not bring up the keyboard.
    flushSync(() => keep(id));
    lines.current?.querySelector<HTMLTextAreaElement>(`[data-memo="${id}"]`)?.focus();
  };
  const row = (list: Part[], cls: string) => (
    <div className={`de-blocks ${cls}`}>
      {list.map((p, k) => {
        const m = memoPiece(p);
        const en = pieceEnglish(p, deDictNow());
        return (
          <div key={k} className={`de-block k-${p.kind}`}>
            <div className="de-block-kind">{kindLabel(p.kind)}</div>
            <div className="de-block-text" lang="de">{p.text}</div>
            {p.base ? <div className="de-block-base" lang="de">← {p.base}</div> : null}
            <div className={`de-block-gloss ${isRemark(p.gloss) ? 'muted' : ''}`}>{p.gloss}</div>
            {en ? <English {...en} /> : null}
            {m ? <button type="button" className={`de-block-memo ${memos.has(m.id) ? 'on' : ''}`} aria-label={`寫 ${m.piece} 的記憶救星`} title="寫記憶救星" onClick={() => write(m.id)}>✎</button> : null}
          </div>
        );
      })}
    </div>
  );
  const seen = new Map([...parts, ...(finer ?? [])].flatMap((p) => { const m = memoPiece(p); return m ? [[m.id, { ...m, kind: p.kind }] as const] : []; }));
  const shown = [...seen.values()].filter((m) => memos.has(m.id) || opened.includes(m.id));
  return (
    <>
      {row(parts, `${small ? 'small' : ''} ${whole ? 'whole' : ''}`)}
      {finer ? <><p className="muted small">再拆到最小：</p>{row(finer, 'small')}</> : null}
      {shown.length ? <div className="de-memos" ref={lines}>{shown.map((m) => <PieceMemo key={m.id} {...m} saved={memos.get(m.id) ?? ''} onWrite={() => keep(m.id)} />)}</div> : null}
    </>
  );
}

/** The line written for a root, on the word that is nothing but that root: werfen itself. */
function RootMemo({ part }: { part: Part }) {
  const memos = usePieceMemos();
  const m = memoPiece(part);
  const saved = memos.find((x) => x.id === m?.id)?.memo;
  return m && saved ? <div className="de-memos"><PieceMemo {...m} kind={part.kind} saved={saved} /></div> : null;
}

export function ClarityTag({ level }: { level: Clarity }) {
  return <span className={`de-clarity c-${level}`} title={CLARITY[level].desc}>{CLARITY[level].label}</span>;
}

/** Plural of a noun, principal parts of a verb, what the word governs. */
export function forms(w: DeWord): string {
  const bits: string[] = [];
  if (w.pos === 'N') {
    const pl = pluralOf(w);
    if (isAdjNoun(w)) return `ein ${w.text}｜複數 die ${pl}n、（無冠詞）${pl}（跟形容詞一樣變格）`;
    if (pl !== undefined) bits.push(pl === null ? '無複數' : `複數 die ${pl}`);
  }
  if (w.pos === 'V') {
    const s = stammformen(w.morph);
    const aux = { haben: 'hat', sein: 'ist', 'haben/sein': 'hat/ist' }[w.aux ?? 'haben'];
    bits.push(`${s.pres3} – ${s.praet} – ${aux} ${s.p2}`);
  }
  if (w.gov) bits.push(w.gov);
  return bits.join('｜');
}

export function Memory({ e }: { e: Entry }) {
  return e.focus ? (
    <p className="de-memory"><span className="de-memory-label">記憶</span>{e.focus.hint}</p>
  ) : null;
}

function Sentence({ de, zh }: { de: string; zh: string }) {
  return (
    <div className="de-example">
      <SpeakButton text={de} lang="de-DE" />
      <div>
        <div lang="de">{de}</div>
        <div className="muted small">{zh}</div>
      </div>
    </div>
  );
}

export function Example({ e }: { e: Entry }) {
  return e.ex ? <Sentence {...e.ex} /> : null;
}

/** The word an id names; for a phrase the one its pieces are shown of. */
const wordOf = (id?: string): Entry | undefined => {
  if (!id) return undefined;
  const p = phraseById(id);
  return pick('', p ? wordId(p.word) : id);
};

const briefParts = ({ id, etymology }: { id?: string; etymology?: string }) =>
  wordOf(id)?.parts ?? (etymology ? readPartsLine(etymology) : null);

/** The pieces `WordBrief` shows for a card, for its export. */
export const piecesOf = (word: { id?: string; etymology?: string }) => {
  const parts = briefParts(word) ?? [];
  return isBuilt(parts) ? parts.flatMap((p) => memoPiece(p) ?? []) : [];
};

/**
 * Blocks, memory path and near-synonyms in short: drawer, card list, back of a card. A word that is
 * only in the dictionary has no id; its pieces are read from the card's own line.
 */
export function WordBrief({ id, etymology }: { id?: string; etymology?: string }) {
  const e = wordOf(id);
  const nvv = id ? phraseById(id)?.nvv : undefined;
  const parts = briefParts({ id, etymology });
  if (!parts) return etymology ? <div className="muted small">詞源：{etymology}</div> : null;
  return (
    <div className="de-brief">
      {nvv ? <p className="small muted"><span lang="de">{headword(nvv.noun)}</span> {nvv.noun.gloss} ＋ <span lang="de">{nvv.verb.text}</span></p> : null}
      {isBuilt(parts) ? <Blocks parts={parts} small /> : <RootMemo part={parts[0]} />}
      {e ? <><Memory e={e} />{nvv ? null : <SynonymBrief e={e} />}</> : null}
    </div>
  );
}

const FAMILY_SHOWN = 12;

function Family({ root, words }: { root: Part; words: Entry[] }) {
  const [all, setAll] = useState(false);
  const en = pieceEnglish(root, deDictNow());
  return (
    <div className="example-set">
      <h4>
        詞族 <span lang="de" className="de-root">{root.base ?? root.text}</span>
        <span className="muted small"> {root.gloss}{en ? <> <English {...en} /></> : null}</span>
      </h4>
      <div className="chips">
        {(all ? words : words.slice(0, FAMILY_SHOWN)).map((x) => <DeWordChip key={x.key} w={x.w} showMorph />)}
        {words.length > FAMILY_SHOWN && !all ? (
          <button type="button" className="chip" onClick={() => setAll(true)}>＋ 其他 {words.length - FAMILY_SHOWN} 個</button>
        ) : null}
      </div>
    </div>
  );
}

function Hits({ list, onPick }: { list: Entry[]; onPick?: (id: string) => void }) {
  return (
    <div className="de-hits">
      {list.map((x) => (
        <button key={x.key} type="button" className="de-hit" onClick={() => onPick?.(x.key)}>
          <b lang="de"><Article w={x.w} />{x.w.pos === 'N' ? afterArticle(x.w) : label(x)}</b>
          <span>{x.w.gloss} {x.w.en ? <span className="en" lang="en">{englishOf(x.w)}</span> : null}</span>
          {isBuilt(x.parts) ? <small className="muted" lang="de">{x.parts.map((p) => p.text).join('·')}</small> : null}
        </button>
      ))}
    </div>
  );
}

const CJK = /\p{Script=Han}/u;

export function WordDetail({ children, ...props }: WordDetailProps) {
  const { query, id, phrase, onPick, context } = props;
  if (CJK.test(query) && !id) {
    const hits = findByMeaning(query);
    const fixed = phrasesByMeaning(query);
    return (
      <div className="dict-panel">
        <h3>意思是「{query.trim()}」的德文</h3>
        {hits.length ? <Hits list={hits} onPick={onPick} /> : null}
        {fixed.length ? <><h4>片語與固定搭配</h4><PhraseHits list={fixed} onPick={onPick} /></> : null}
        {hits.length || fixed.length ? null : <p className="muted">站上的單字沒有這個意思。換個說法，或直接輸入德文。</p>}
      </div>
    );
  }

  const typed = !id && /\s/.test(query.trim()) ? findPhrases(query) : undefined;
  const fixed = id ? phraseById(id) : typed?.exact;
  if (fixed) return <><PhraseDetail {...props} p={fixed} />{children}</>;
  const parts = typed && (typed.list.length ? typed.list : phrasesIn(query));
  if (parts?.length) {
    return (
      <>
        <div className="dict-panel">
          <h3>{typed!.list.length ? `含有「${query.trim()}」的片語` : '這裡用到的片語'}</h3>
          <PhraseHits list={parts} onPick={onPick} />
        </div>
        {children}
      </>
    );
  }

  const known = id ? pick('', id) ?? find(id).find((x) => x.w.text === id) : undefined;
  if (known) return <><Detail {...props} e={known} />{children}</>;
  // Picked in the dictionary: a word the lists do not have.
  if (id) return <><Unlisted {...props} query={id} />{children}</>;

  const e = phrase ? undefined : pick(query, undefined, context?.sentence);
  // A word clicked in a German sentence is German.
  const en = context?.sentence ? undefined : englishQuery(query);
  if (en && !e) {
    if (en.asks || [...findByEnglish(en), ...phrasesByEnglish(en)].some((x) => x.exact)) return <ByEnglish query={query} onPick={onPick} />;
    // A German sentence is not worth the download.
    const words = query.trim().split(/\s+/);
    if (!phrase || (words.length < 5 && !words.every((w) => find(w).length))) return <Either {...props}>{children}</Either>;
  }
  if (phrase) return <>{children}</>;
  if (!e) return <><Unlisted {...props} />{children}</>;
  // Maßnahmen is Maßnahme and nothing else; Macht or falls may not be a form of machen or Fall.
  const word = cleanQuery(query);
  const same = e.w.text === word || /\s/.test(word) || (e.w.pos === 'N' && /^\p{Lu}/u.test(word));
  return (
    <>
      {en && LOOK_ALIKES.has(en.text) ? <AlsoEnglish key={query} query={query} onPick={onPick} /> : null}
      {same ? <Detail {...props} e={e} /> : <Inflected {...props} e={e} />}
      {children}
    </>
  );
}

/** What the dictionary adds to a word found by its English: the article, and Chinese where the site has it. */
function DictHits({ found, onPick }: { found: Found<DeEntry>[]; onPick?: (id: string) => void }) {
  return (
    <div className="de-hits">
      {found.map(({ hit, sense }) => {
        const zh = find(hit.lemma).find((x) => x.w.text === hit.lemma)?.w.gloss ?? WORD_GLOSS.get(hit.lemma);
        return (
          <button key={hit.lemma} type="button" className="de-hit" onClick={() => onPick?.(hit.lemma)}>
            <b><Headword text={sayOf(hit) ?? hit.lemma} lang="de" /></b>
            <span>{zh ? `${zh} ` : null}<span className="en" lang="en">{shortSense(sense)}</span></span>
          </button>
        );
      })}
    </div>
  );
}

/** German words for an English one: announce → ankündigen. */
function ByEnglish({ query, onPick, inside }: { query: string; onPick?: (id: string) => void; inside?: boolean }) {
  const { dict, failed } = useDict();
  const site = useMemo(() => { const q = englishQuery(query); return q ? best(findByEnglish(q)) : []; }, [query]);
  const more = useMemo(() => {
    const q = dict && englishQuery(query);
    const shown = new Set(site.map((x) => x.hit.w.text));
    return q ? best(dictByEnglish(dict, q).filter((x) => !shown.has(x.hit.lemma))) : [];
  }, [dict, query, site]);
  const fixed = useMemo(() => { const q = englishQuery(query); return q ? best(phrasesByEnglish(q), 6) : []; }, [query]);
  // make a decision: eine Entscheidung treffen before words that only have a part of it.
  const fixedLeads = !site.some((x) => x.exact) && fixed.some((x) => x.exact);
  const fixedHits = fixed.length ? <><h4>片語與固定搭配</h4><PhraseHits list={fixed.map((x) => x.hit)} onPick={onPick} /></> : null;
  // interest rate: Zinssatz before Leitzins (key interest rate).
  const dictLeads = !site.some((x) => x.exact) && more.some((x) => x.exact);
  const text = englishQuery(query)?.text ?? '';
  const trap = FALSE_FRIENDS.find((f) => f.looksLike === text);
  // human is a German word, too.
  const own = inside || trap || !dict ? undefined : (dict.byLower.get(text) ?? []).find((l) => !site.some((x) => x.hit.w.text === l) && !more.some((x) => x.hit.lemma === l));
  const to = (id: string, name: string) => <button type="button" className="link-btn" lang="de" onClick={() => onPick?.(id)}>{name}</button>;
  return (
    <div className="dict-panel">
      <h3>英文「<span lang="en">{query.trim()}</span>」的德文</h3>
      {trap ? <p className="small">小心長得像的 {to(wordId(trap.word), headword(trap.word))}：意思是「{trap.word.gloss}」，不是 <span lang="en">{trap.looksLike}</span>。</p> : null}
      {own ? <p className="muted small">德文也有 {to(own, own)} 這個字。</p> : null}
      {fixedLeads ? fixedHits : null}
      {site.length && !dictLeads ? <>{fixedLeads ? <h4>單字</h4> : null}<Hits list={site.map((x) => x.hit)} onPick={onPick} /></> : null}
      {fixedLeads ? null : fixedHits}
      {more.length ? <>{(site.length && !dictLeads) || fixed.length ? <h4>字典裡還有</h4> : null}<DictHits found={more} onPick={onPick} /></> : null}
      {site.length && dictLeads ? <><h4>站上相近的字</h4><Hits list={site.map((x) => x.hit)} onPick={onPick} /></> : null}
      {!dict && !failed ? <p className="muted small">正在查字典…</p> : null}
      {failed ? <p className="muted small">字典載入失敗，這裡只有站上的單字。</p> : null}
      {dict && !site.length && !more.length && !fixed.length ? <p className="muted">找不到這個意思的德文。換一個英文說法，或輸入中文試試。</p> : null}
    </div>
  );
}

/** Kind is German for child; the English word is one tap away. */
function AlsoEnglish({ query, onPick }: { query: string; onPick?: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  if (open) return <ByEnglish query={query} onPick={onPick} inside />;
  return (
    <p className="muted small">
      下面是德文字。要找英文 <span lang="en">{query.trim().toLowerCase()}</span> 的德文？<button type="button" className="link-btn" onClick={() => setOpen(true)}>用英文找</button>
    </p>
  );
}

/** Not on the site as German nor as a meaning: the dictionary tells which one it is. */
function Either({ children, ...props }: WordDetailProps) {
  const { query, phrase, onPick } = props;
  const { dict } = useDict();
  const word = cleanQuery(query);
  const top = useMemo(() => {
    const q = dict && englishQuery(query);
    return q ? dictByEnglish(dict, q)[0] : undefined;
  }, [dict, query]);
  const german = dict && top && germanFirst(dict, word, top.hit);
  // A part of a translation (rate: interest rate) only counts for what is no German word at all.
  if (dict && top && !german && (top.exact || (!phrase && !lemmasFor(dict, word).length))) return <ByEnglish query={query} onPick={onPick} />;
  if (phrase) return <>{children}</>;
  return (
    <>
      {german && top.exact && top.hit.lemma.toLowerCase() !== word.toLowerCase() ? <AlsoEnglish key={query} query={query} onPick={onPick} /> : null}
      <Unlisted {...props} />
      {children}
    </>
  );
}

/** The dictionary, fetched when a component that needs it appears. */
function useDict() {
  const [dict, setDict] = useState(deDictNow);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    loadDeDict().then((d) => live && setDict(d), () => live && setFailed(true));
    return () => { live = false; };
  }, []);
  return { dict, failed };
}

/** A word the lists only have as a form of another one, unless the dictionary knows it as a word of its own. */
function Inflected({ e, ...props }: WordDetailProps & { e: Entry }) {
  const { query, onPick, context } = props;
  const { dict } = useDict();
  const word = cleanQuery(query);
  const open = unfinished(query, context?.sentence);
  if (dict && dictFirst(dict, word, open.length ? undefined : e, context?.sentence)) return <Unlisted {...props} also={open.length ? open : [e]} />;
  if (open.length) {
    return (
      <>
        <div className="dict-panel">
          <h3>「{query.trim()}」要看句子裡的前綴</h3>
          <p className="muted small">這可能是可分動詞拆開後的形式，前綴在句尾。貼上整句就能判斷；站上有這些：</p>
          <Hits list={open} onPick={onPick} />
        </div>
        <Dictionary {...props} />
      </>
    );
  }
  return (
    <>
      {dict && onPick && entriesOf(dict, word).length ? (
        <p className="muted small">
          字典另外收了 <button type="button" className="link-btn" lang="de" onClick={() => onPick(word)}>{word}</button> 這個字。
        </p>
      ) : null}
      <Detail {...props} e={e} />
    </>
  );
}

/** The built-in dictionary's entry; another word picked there is looked up by its spelling. */
function Dictionary({ lang, query, onPick, context, lemma, addCard }: WordDetailProps & { lemma?: string; addCard?: boolean }) {
  return <DictionaryPanel lang={lang} query={query} lemma={lemma} onLemma={(l) => onPick?.(l)} context={context} addCard={addCard} />;
}

/** zur Verfügung stellen, sich freuen auf: what it means, what it is made of, how it is used. */
function PhraseDetail({ p, lang, query, onPick, context }: WordDetailProps & { p: Phrase }) {
  const { nvv, word } = p;
  const e = pick('', wordId(word))!;
  const simple = simpleOf(p);
  const { meaning, ...card } = draftCard(lang, p.entry);
  const others = phrasesWith(e).filter((x) => x !== p);
  const to = (w: DeWord) => <button type="button" className="link-btn" lang="de" onClick={() => onPick?.(wordId(w))}>{headword(w)}</button>;
  return (
    <div className="dict-panel de-detail">
      <div className="dict-head">
        <div>
          <div className="lemma"><span lang="de">{p.text}</span><SpeakButton text={p.text} lang={lang.ttsLang} /></div>
          <PosTags pos={nvv ? '片語' : POS_LABEL[word.pos]} />
          <div className="gloss">{p.gloss}</div>
          {p.en ? <div className="en" lang="en">{p.en}</div> : null}
          <div className="muted small" lang="de">{[p.gov, nvv ? (nvv.verb.aux === 'sein' ? '完成式 sein' : '') : word.pos === 'V' ? forms({ ...word, gov: undefined }) : ''].filter(Boolean).join('｜')}</div>
        </div>
        <div className="de-tags">
          {nvv ? <span className={`kind-badge ${nvv.register === '書面' ? 'k-form' : 'k-same'}`}>{nvv.register}</span> : null}
          <Link className="small-link" to={`/${lang.code}/topics/${nvv ? 'nvv' : 'verb-prep'}`}>{nvv ? '名詞＋功能動詞' : '動詞＋介系詞'}</Link>
        </div>
      </div>
      {nvv ? (
        <p className="small de-phrase-of">
          {to(nvv.noun)} <span className="muted">{nvv.noun.gloss}</span> ＋ {to(nvv.verb)}
          {simple ? <><br />單一動詞：{to(simple.w)} <span className="muted">{simple.w.gloss}{nvv.passive ? '（片語帶被動意思）' : ''}</span></> : null}
        </p>
      ) : <p className="small de-phrase-of">這個字本身：{to(word)}</p>}
      {isBuilt(e.parts) ? <Blocks key={p.id} parts={e.parts} small /> : null}
      {p.examples.map((x) => <Sentence key={x.text} de={x.text} zh={x.translation} />)}
      <AddCardForm card={context?.sentence ? { ...card, word: query.trim(), ...context } : card} initialMeaning={meaning} />
      {others.length ? <div className="example-set"><h4>同一個字的其他搭配</h4><PhraseHits list={others} onPick={onPick} /></div> : null}
      {nvv ? null : <SynonymSection e={e} onPick={onPick} />}
    </div>
  );
}

function Detail({ e, ...props }: WordDetailProps & { e: Entry }) {
  const { lang, query, onPick, context } = props;
  // The dictionary is a 2 MB download: only on demand, the breakdown does not need it.
  const [more, setMore] = useState(false);
  const pickButtons = (list: Entry[]) => list.map((x) => (
    <button key={x.key} type="button" className="link-btn" lang="de" onClick={() => onPick?.(x.key)}>{label(x)}</button>
  ));
  const { w, focus } = e;
  const others = [...new Set([...sameSpelling(e), ...find(query, context?.sentence)])].filter((x) => x !== e).slice(0, 6);
  const { meaning, ...card } = draftCard(lang, toEntry(w));
  const fixed = phrasesWith(e);
  return (
    <>
    <div className="dict-panel de-detail">
      <div className="dict-head">
        <div>
          <div className="lemma">
            <span lang="de"><Article w={w} />{w.pos === 'N' ? afterArticle(w) : label(e)}</span>
            <SpeakButton text={headword(w)} lang={lang.ttsLang} />
          </div>
          <PosTags pos={POS_LABEL[w.pos]} />
          <div className="gloss">{w.gloss}</div>
          {w.en ? <div className="en" lang="en">{englishOf(w)}</div> : null}
          {forms(w) ? <div className="muted small" lang="de">{forms(w)}</div> : null}
        </div>
        <div className="de-tags">
          {focus ? <ClarityTag level={focus.clarity} /> : null}
          {focus ? (
            <Link className="small-link" to={`/${lang.code}/vocab/${focus.area}?theme=${focus.theme}`}>
              {focus.area === 'news' ? '新聞' : '職場'}・{themeTitle(focus.theme)}
            </Link>
          ) : null}
        </div>
      </div>
      {others.length && onPick ? <p className="muted small">也可能是：<span className="de-others">{pickButtons(others)}</span></p> : null}
      {isBuilt(e.parts) ? <Blocks key={e.key} parts={e.parts} /> : (
        <>
          <p className="muted small">這個字本身就是詞根，不能再拆；看下面的詞族，記一個會一串。</p>
          <RootMemo key={e.key} part={e.parts[0]} />
        </>
      )}
      <Memory e={e} />
      <Example e={e} />
      <AddCardForm card={context?.sentence ? { ...card, word: query.trim(), ...context } : card} initialMeaning={meaning} />
      <SynonymSection e={e} onPick={onPick} />
      {fixed.length ? <div className="example-set"><h4>片語與固定搭配</h4><PhraseHits key={e.key} list={fixed} onPick={onPick} /></div> : null}
      {families(e.parts, e).map((g) => <Family key={g.root.text + wordId(w)} {...g} />)}
    </div>
    <details className="de-more" onToggle={(x) => setMore(x.currentTarget.open)}>
      <summary>字典：{w.pos === 'N' ? '屬格、英文釋義、複合詞' : w.pos === 'V' ? '三態、英文釋義、其他前綴動詞' : '英文釋義、詞源'}</summary>
      {more ? <Dictionary {...props} lemma={w.text} addCard={false} /> : null}
    </details>
    </>
  );
}

/** Regierungserklärung: which words it is made of, then the smallest pieces. */
function Compounded({ word, entry, words, parts, literal, listed }: NewWord & { word: string; listed: boolean }) {
  return (
    <>
      <div className="dict-head">
        <div>
          <h3><Headword text={sayOf(entry) ?? entry.lemma} lang="de" /></h3>
          {listed ? <div className="gloss">{entry.senses[0]}</div> : null}
          <div className="gloss"><span className="muted small">字面</span> {literal}</div>
          {entry.lemma !== word && !listed ? <div className="muted small">「<span lang="de">{word}</span>」應該是它的變化形。</div> : null}
        </div>
        <span className="de-clarity c-guess">推測</span>
      </div>
      <Blocks key={entry.lemma} parts={words} whole finer={parts.length > words.length ? parts : undefined} />
      <p className="muted small">
        {listed ? '字典有收這個字，但沒有寫它怎麼組成。' : '字典沒有收這個字。'}這是用字典裡的詞拼出來的拆法，可能不對；實際意思不一定等於字面。
      </p>
      {families(parts).slice(0, 2).map((g) => <Family key={g.root.text} {...g} />)}
    </>
  );
}

/**
 * A word the site's lists do not have. Its dictionary form may be there after all
 * (irregular forms: ging → gehen); if not, the dictionary says what it means and
 * its etymology what it is made of (dictParts.ts). A word it lacks is cut into
 * words it knows (compounds.ts); only when that fails, too, are the pieces the
 * site knows tried on it.
 */
function Unlisted({ also = [], ...props }: WordDetailProps & { also?: Entry[] }) {
  const { lang, query, onPick, context } = props;
  const word = cleanQuery(query);
  const { dict, failed } = useDict();
  const lemma = (dict && lemmasFor(dict, word)[0]) || word;
  const site = lemma !== word ? find(lemma).find((x) => x.w.text === lemma) : undefined;
  if (site) {
    return (
      <>
        <p className="muted small">「<span lang="de">{word}</span>」是 <b lang="de">{lemma}</b> 的變化形。</p>
        <Detail {...props} e={site} />
      </>
    );
  }
  const built = dict && dictParts(dict, lemma);
  const fresh = !dict || built ? null : newWord(dict, word) ?? (borrowed(dict, lemma) ? null : knownWord(dict, lemma));
  // Legende is Latin, not leg + Ende.
  const parts = built ?? ((dict && !borrowed(dict, lemma)) || failed ? guess(lemma) : null);
  const own = dict ? entriesOf(dict, lemma)[0] : undefined;
  const pos = (Object.keys(POS_LABEL) as DePos[]).find((k) => POS_LABEL[k] === own?.pos);
  const { meaning, ...card } = draftCard(lang, { text: word, gloss: '' });
  return (
    <>
      {also.length && onPick ? (
        <p className="muted small">
          在句子裡也可能是這些字的變化形：
          <span className="de-others">
            {also.slice(0, 6).map((x) => <button key={x.key} type="button" className="link-btn" lang="de" onClick={() => onPick(x.key)}>{label(x)}</button>)}
          </span>
        </p>
      ) : null}
      <div className="dict-panel">
        {fresh ? <Compounded {...fresh} word={word} listed={Boolean(own)} /> : parts ? (
          <>
            <div className="dict-head">
              <div>
                <h3><Headword text={sayOf(own) ?? lemma} lang="de" /></h3>
                {own ? <div className="gloss">{own.senses[0]}</div> : null}
              </div>
              <span className={`de-clarity ${built ? 'c-0' : 'c-guess'}`}>{built ? '字典拆解' : '推測'}</span>
            </div>
            <Blocks key={lemma} parts={parts} />
            <p className="muted small">
              {built ? '拆法來自 Wiktionary 的詞源，沒有逐字校對。' : '字典沒有寫這個字怎麼組成。這是用認得的字拼出來的拆法，可能不對。'}
            </p>
            {families(parts).slice(0, 2).map((g) => <Family key={g.root.text} {...g} />)}
          </>
        ) : (
          <p className="muted">
            站上還沒有「<span lang="de">{lemma}</span>」的拆解{dict || failed ? '，意思請看下面的字典，一樣能加進單字卡。' : '，正在查字典…'}
          </p>
        )}
        {own && pos ? <SameMeaning w={{ pos, en: own.senses[0], gloss: WORD_GLOSS.get(lemma) }} /> : null}
        {failed ? <AddCardForm card={context?.sentence ? { ...card, ...context } : card} initialMeaning={meaning} /> : null}
      </div>
      <Dictionary {...props} />
    </>
  );
}
