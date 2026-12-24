/**
 * How a German word is built, as coloured blocks (首 prefix, 根 root, 尾 suffix)
 * with the meaning of each piece: `WordBrief` for the drawer and cards,
 * `WordDetail` for the lookup page. Data and search: breakdown.ts.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { Link } from 'react-router-dom';
import type { WordDetailProps, WordEntry } from '../../core/types';
import { draftCard } from '../../core/cards';
import { setPieceMemo, usePieceMemos } from '../../core/pieceMemos';
import { MemoField, useMemoDraft } from '../../components/CardMemo';
import { AddCard, AddCardForm, DictionaryPanel, PosTags } from '../../components/DictionaryPanel';
import { Headword } from '../../components/Headword';
import { SpeakButton } from '../../components/Speak';
import {
  CLARITY, families, find, findByMeaning, guess, isBuilt, kindLabel, label, memoPiece, pick, readPartsLine, sameSpelling, themeTitle, unfinished,
  type Entry, type Part,
} from './breakdown';
import { best, dictByEnglish, englishQuery, findByEnglish, germanFirst, LOOK_ALIKES, shortSense, type Found } from './byEnglish';
import { Article, DeWordChip, DictWordChip } from './DeWordChip';
import { deDictNow, entriesOf, lemmasFor, loadDeDict, type DeDict, type DeEntry } from './dict';
import { knownWord, newWord, type NewWord } from './compounds';
import { dictParts, foreignFamily, foreignParts, pieceEnglish } from './dictParts';
import { ConnectorBrief, ConnectorUse, TwinLink } from './Connector';
import { auxiliaryOf, verbsIn } from './participle';
import { hasSich, onlySich, REFLEXIVE, withSich } from './reflexive';
import { borrowed, chineseOf, cleanQuery, dictFirst, dictionaryEntry, dictWord, nounLine, sayOf, verbLine } from './dictionary';
import type { Clarity, FocusArea } from './focus/format';
import { afterArticle, englishOf, headword, isAdjNoun, pluralOf, POS_LABEL, senseOf, toEntry, wordId, type DePos, type DeWord } from './lexicon';
import { stammformen } from './verbs';
import { connectorAt, connectorPhrase, findPhrases, phraseById, phrasesByEnglish, phrasesByMeaning, phrasesIn, phrasesWith, simpleOf, type Phrase } from './phrases';
import { deExamples, deMore, exampleOf, moreOf, useOnce, type DictExample } from './more';
import { inSets, PhraseHits, Sentence, SimilarWords, SynonymBrief, SynonymSection, SynonymSets } from './Related';
import { isTwin } from './topics/connectorTwins';
import type { Connector } from './topics/connectors';
import { REGISTER, REPLY_GROUPS, type Reply } from './topics/replies';
import { FALSE_FRIENDS } from './vocab/english';
import { shortForm } from './functionWords';
import { EntryWorth, WorthLine, WorthTag } from './Worth';
import { dictWorth } from './worth';

const CJK = /\p{Script=Han}/u;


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


export function Example({ e }: { e: Entry }) {
  return e.ex ? <Sentence {...e.ex} /> : null;
}

/** The word an id names; for a phrase the one its pieces are shown of. */
const wordOf = (id?: string): Entry | undefined => {
  if (!id) return undefined;
  const p = phraseById(id);
  return p && !p.word ? undefined : pick('', p?.word ? wordId(p.word) : id);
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
  const { nvv, connector } = (id && phraseById(id)) || {};
  if (connector) return <div className="de-brief"><ConnectorBrief c={connector} /></div>;
  const link = e && connectorAt(e);
  const parts = briefParts({ id, etymology });
  if (!parts) return etymology ? <div className="muted small">詞源：{etymology}</div> : null;
  return (
    <div className="de-brief">
      {nvv ? <p className="small muted"><span lang="de">{headword(nvv.noun)}</span> {nvv.noun.gloss} ＋ <span lang="de">{nvv.verb.text}</span></p> : null}
      {isBuilt(parts) ? <Blocks parts={parts} small /> : <RootMemo part={parts[0]} />}
      {e ? <><Memory e={e} />{nvv ? null : <>{link ? <ConnectorBrief c={link} /> : null}<SynonymBrief e={e} /><EntryWorth e={e} /></>}</> : null}
    </div>
  );
}

const FAMILY_SHOWN = 12;

function Family({ root, words }: { root: Part; words: ReactNode[] }) {
  const [all, setAll] = useState(false);
  const en = pieceEnglish(root, deDictNow());
  return (
    <div className="example-set">
      <h4>
        詞族 <span lang="de" className="de-root">{root.base ?? root.text}</span>
        <span className="muted small"> {root.gloss}{en ? <> <English {...en} /></> : null}</span>
      </h4>
      <div className="chips">
        {all ? words : words.slice(0, FAMILY_SHOWN)}
        {words.length > FAMILY_SHOWN && !all ? (
          <button type="button" className="chip" onClick={() => setAll(true)}>＋ 其他 {words.length - FAMILY_SHOWN} 個</button>
        ) : null}
      </div>
    </div>
  );
}

const siteChip = (x: Entry) => <DeWordChip key={x.key} w={x.w} showMorph />;

/** The site's words with the same roots. */
function Families({ parts, self, max }: { parts: Part[]; self?: Entry; max?: number }) {
  return <>{families(parts, self).slice(0, max).map((g) => <Family key={`${g.root.text} ${self?.key}`} root={g.root} words={g.words.map(siteChip)} />)}</>;
}

/** The dictionary's words with the same foreign stem: kontinuierlich, Kontinuität. */
function ForeignFamily({ dict, parts, lemma, known = [] }: { dict: DeDict; parts: Part[]; lemma: string; known?: string[] }) {
  const kin = useMemo(() => foreignFamily(dict, parts, lemma), [dict, parts, lemma]);
  const words = kin?.words.filter((l) => !known.includes(l)) ?? [];
  if (!kin || !words.length) return known.length ? null : <p className="muted small">字典裡沒有其他同詞根的字。</p>;
  return (
    <Family
      root={kin.root}
      words={words.map((l) => {
        const e = onSite(l);
        return e ? siteChip(e) : <DictWordChip key={l} word={dictWord(dict, l)} />;
      })}
    />
  );
}

/** The rest of a loanword's family, which only the dictionary has: kontinuierlich, Kontinuität. Fetched when asked for. */
function LoanKin({ e }: { e: Entry }) {
  const [open, setOpen] = useState(false);
  return open || deDictNow() ? <LoadedKin e={e} /> : (
    <button type="button" className="expand-toggle" onClick={() => setOpen(true)}>▾ 字典裡同詞根的字</button>
  );
}

function LoadedKin({ e }: { e: Entry }) {
  const { dict, failed } = useDict();
  if (!dict) return <p className="muted small">{failed ? '字典載入失敗，請稍後再試。' : '正在查字典…'}</p>;
  return <ForeignFamily dict={dict} parts={e.parts} lemma={e.w.text} known={families(e.parts, e).flatMap((g) => g.words.map((x) => x.w.text))} />;
}

/** The site's own entry for a dictionary form. */
const onSite = (lemma: string): Entry | undefined => find(lemma).find((x) => x.w.text === lemma);

function Hits({ list, onPick }: { list: Entry[]; onPick?: (id: string) => void }) {
  return (
    <div className="de-hits">
      {list.map((x) => (
        <button key={x.key} type="button" className="de-hit" onClick={() => onPick?.(x.key)}>
          <b lang="de"><Article w={x.w} />{x.w.pos === 'N' ? afterArticle(x.w) : label(x)}</b>
          <span>{x.w.gloss} {x.w.en ? <span className="en" lang="en">{englishOf(x.w)}</span> : null}</span>
          {isBuilt(x.parts) ? <small className="muted" lang="de">{x.parts.map((p) => p.text).join('·')}</small> : null}
          <EntryWorth e={x} tag />
        </button>
      ))}
    </div>
  );
}

/** The dictionary where a sentence asks for it; what is there without it does not wait. */
function useDictIf(asks: boolean): DeDict | null {
  const [dict, setDict] = useState(deDictNow);
  useEffect(() => {
    if (!asks || dict) return;
    let live = true;
    loadDeDict().then((d) => live && setDict(d), () => {});
    return () => { live = false; };
  }, [asks, dict]);
  return dict;
}

/** The verb a word is the participle of in its sentence (participle.ts), once the dictionary is here. */
function useVerbIn(word: string, sentence: string | undefined): string | undefined {
  const asks = !!sentence && !!auxiliaryOf(word, sentence);
  const dict = useDictIf(asks);
  return useMemo(() => (asks && dict ? verbsIn(dict, word, sentence)[0] : undefined), [asks, dict, word, sentence]);
}

/** A word's page; `sich`: it was looked up with it. */
type DetailProps = WordDetailProps & { sich?: boolean };

/** A verb with or without its sich: the one that is not at the top. */
const OtherSich = ({ sich, here, gloss }: { sich: WordEntry; here: boolean; gloss?: string }) => (here ? (gloss ? (
  <p className="de-sich">不加 sich：<b lang="de">{sich.text}</b> {gloss}</p>
) : null) : (
  <p className="de-sich">加 sich：<b lang="de">{sich.say}</b> {sich.gloss}{sich.en ? <span className="en" lang="en"> {sich.en}</span> : null}</p>
));

export function WordDetail(props: WordDetailProps) {
  const asked = props.id ? undefined : /^sich (\p{L}+)$/iu.exec(props.query.trim())?.[1];
  // sich verlaufen is in the lists as it is.
  return asked && REFLEXIVE.has(asked) ? <WordPage {...props} query={asked} phrase={undefined} sich /> : <WordPage {...props} />;
}

function WordPage({ children, ...props }: DetailProps) {
  const { query, id, phrase, onPick, context } = props;
  const verb = useVerbIn(cleanQuery(query), id ? undefined : context?.sentence);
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

  const short = shortForm(query);
  if (short && (!id || id === short.full.text)) {
    return (
      <>
        <div className="dict-panel de-detail">
          <div className="lemma"><span lang="de">{short.form}</span><SpeakButton text={short.form.replace(/^'/, '')} lang={props.lang.ttsLang} /></div>
          <p>口語縮短的說法，寫完整是 <b lang="de">{short.full.text}</b> <SpeakButton text={short.full.text} lang={props.lang.ttsLang} /></p>
          <div className="gloss">{short.full.gloss}</div>
          <div className="en" lang="en">{short.full.en}</div>
          <Link className="small-link" to={`/${props.lang.code}/topics/umgangssprache?tab=swallowed`}>其他被吞掉的字 →</Link>
        </div>
        {children}
      </>
    );
  }

  // Jein and Doch! are replies too, but a word the lists have comes first: Quatsch, stimmt. A connector is no form of one: statt, halber.
  const typed = !id && (/\s/.test(query.trim()) || !find(query).length || (!context?.sentence && connectorPhrase(query))) ? findPhrases(query) : undefined;
  const fixed = id ? phraseById(id) : typed?.exact;
  if (fixed?.reply) return <><ReplyDetail {...props} p={fixed} r={fixed.reply} />{children}</>;
  if (fixed?.connector) return <><ConnectorDetail {...props} p={fixed} c={fixed.connector} />{children}</>;
  if (fixed?.word) return <><PhraseDetail {...props} p={fixed} word={fixed.word} />{children}</>;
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
  if (!e || (verb && e.w.text !== verb)) return <><Unlisted {...props} lemma={verb} />{children}</>;
  // Maßnahmen is Maßnahme and nothing else; Macht or falls may not be a form of machen or Fall.
  const word = cleanQuery(query);
  const same = e.w.text === word || /\s/.test(word) || (e.w.pos === 'N' && /^\p{Lu}/u.test(word));
  return (
    <>
      {en && LOOK_ALIKES.has(en.text) ? <AlsoEnglish key={query} query={query} onPick={onPick} /> : null}
      {same ? <Detail {...props} e={e} /> : <Inflected {...props} e={e} sure={!!verb} />}
      {children}
    </>
  );
}

/** What the dictionary adds to a word found by its English: the article, and Chinese where the site has it. */
function DictHits({ found, onPick }: { found: Found<DeEntry>[]; onPick?: (id: string) => void }) {
  return (
    <div className="de-hits">
      {found.map(({ hit, sense }) => {
        const site = onSite(hit.lemma);
        const zh = site?.w.gloss ?? chineseOf(hit.lemma, hit.pos);
        return (
          <button key={hit.lemma} type="button" className="de-hit" onClick={() => onPick?.(hit.lemma)}>
            <b><Headword text={sayOf(hit) ?? hit.lemma} lang="de" /></b>
            <span>{zh ? `${zh} ` : null}<span className="en" lang="en">{shortSense(sense)}</span></span>
            {site ? <EntryWorth e={site} tag /> : <WorthTag worth={dictWorth(hit.lemma, hit.pos)} />}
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

/** The dictionary, fetched when a component that needs it appears; its Chinese (more.ts) may come a little later. */
function useDict() {
  useOnce(deMore);
  const [dict, setDict] = useState(deDictNow);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    loadDeDict().then((d) => live && setDict(d), () => live && setFailed(true));
    return () => { live = false; };
  }, []);
  return { dict, failed };
}

/** What the dictionary has under the spelling that was looked up, beside the word shown. */
const AlsoThere = ({ dict, word, onPick }: { dict: DeDict | null; word: string; onPick?: (id: string) => void }) => (dict && onPick && entriesOf(dict, word).length ? (
  <p className="muted small">
    字典另外收了 <button type="button" className="link-btn" lang="de" onClick={() => onPick(word)}>{word}</button> 這個字。
  </p>
) : null);

/** A word the lists only have as a form of another one, unless the dictionary knows it as a word of its own; `sure`: the sentence says it is that form. */
function Inflected({ e, sure, ...props }: DetailProps & { e: Entry; sure: boolean }) {
  const { query, onPick, context } = props;
  const { dict } = useDict();
  const word = cleanQuery(query);
  const open = sure ? [] : unfinished(query, context?.sentence);
  if (dict && !sure && dictFirst(dict, word, open.length ? undefined : e, context?.sentence)) return <Unlisted {...props} also={open.length ? open : [e]} />;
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
      <AlsoThere dict={dict} word={word} onPick={onPick} />
      <Detail {...props} e={e} />
    </>
  );
}

/** The built-in dictionary's entry; another word picked there is looked up by its spelling. */
function Dictionary({ lang, query, onPick, context, lemma, addCard }: WordDetailProps & { lemma?: string; addCard?: boolean }) {
  return <DictionaryPanel lang={lang} query={query} lemma={lemma} onLemma={(l) => onPick?.(l)} context={context} addCard={addCard} />;
}

/** zur Verfügung stellen, sich freuen auf: what it means, what it is made of, how it is used. */
function PhraseDetail({ p, word, lang, query, onPick, context }: WordDetailProps & { p: Phrase; word: DeWord }) {
  const { nvv } = p;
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

/** Kein Ding!: what it means, who one can say it to, and the line it answers. */
function ReplyDetail({ p, r, lang, query, context }: WordDetailProps & { p: Phrase; r: Reply }) {
  const { meaning, ...card } = draftCard(lang, p.entry);
  return (
    <div className="dict-panel de-detail">
      <div className="dict-head">
        <div>
          <div className="lemma"><span lang="de">{p.text}</span><SpeakButton text={p.text} lang={lang.ttsLang} /></div>
          <PosTags pos="片語" />
          <div className="gloss">{p.gloss}</div>
          <div className="en" lang="en">{p.en}</div>
        </div>
        <div className="de-tags">
          <span className="badge" title={REGISTER[r.register].desc}>{REGISTER[r.register].label}</span>
          <Link className="small-link" to={`/${lang.code}/topics/umgangssprache?group=${r.group}`}>口語接話・{REPLY_GROUPS.find((g) => g.id === r.group)!.title}</Link>
        </div>
      </div>
      <Sentence de={r.a.de} zh={r.a.zh} />
      <Sentence de={r.b.de} zh={r.b.zh} />
      {r.note ? <p className="muted small">{r.note}</p> : null}
      <AddCardForm card={context?.sentence ? { ...card, word: query.trim(), ...context } : card} initialMeaning={meaning} />
    </div>
  );
}

/** mit Blick auf, hingegen: how it is used, what it gets mixed up with, and the dictionary's entry if it has one. */
function ConnectorDetail({ p, c, ...props }: WordDetailProps & { p: Phrase; c: Connector }) {
  const { lang, query, context, onPick } = props;
  const { dict } = useDict();
  const { meaning, ...card } = draftCard(lang, p.entry);
  const others = findPhrases(p.text).list.filter((x) => x !== p);
  // weswegen is listed with weshalb, but has a pair of its own.
  const twin = [cleanQuery(query).toLowerCase(), c.text].find(isTwin);
  return (
    <>
      <div className="dict-panel de-detail">
        <div className="dict-head">
          <div>
            <div className="lemma"><span lang="de">{p.text}</span><SpeakButton text={p.text} lang={lang.ttsLang} /></div>
            <div className="gloss">{p.gloss}</div>
            <div className="en" lang="en">{p.en}</div>
          </div>
        </div>
        <ConnectorUse c={c} examples />
        {twin ? <TwinLink word={twin} /> : null}
        {others.length ? <div className="example-set"><h4>也是口語接話</h4><PhraseHits list={others} onPick={onPick} /></div> : null}
        <AddCardForm card={context?.sentence ? { ...card, word: query.trim(), ...context } : card} initialMeaning={meaning} />
      </div>
      {dict && entriesOf(dict, c.text).length ? <Folded {...props} lemma={c.text} title="這個拼法的其他意思、詞源" /> : null}
    </>
  );
}

const AREA: Record<FocusArea, string> = { news: '新聞', work: '職場', talk: '口語' };

function Detail({ e, ...props }: DetailProps & { e: Entry }) {
  const { lang, query, onPick, context } = props;
  const pickButtons = (list: Entry[]) => list.map((x) => (
    <button key={x.key} type="button" className="link-btn" lang="de" onClick={() => onPick?.(x.key)}>{label(x)}</button>
  ));
  const { w, focus } = e;
  const link = connectorAt(e);
  const others = [...new Set([...sameSpelling(e), ...find(query, context?.sentence)])].filter((x) => x !== e).slice(0, 6);
  const dict = useDictIf(!!context?.sentence && w.pos === 'V' && REFLEXIVE.has(w.text));
  const sich = w.pos === 'V' && !w.refl ? withSich(dict, w.text, senseOf(w)) : undefined;
  const here = !!sich && (!!props.sich || (!!dict && !!context?.sentence && hasSich(dict, w.text, context.sentence)));
  const { meaning, ...card } = here ? { ...draftCard(lang, sich), pos: POS_LABEL.V } : draftCard(lang, toEntry(w));
  const fixed = phrasesWith(e);
  return (
    <>
    <div className="dict-panel de-detail">
      <div className="dict-head">
        <div>
          <div className="lemma">
            <span lang="de"><Article w={w} />{w.pos === 'N' ? afterArticle(w) : here ? sich.say : label(e)}</span>
            <SpeakButton text={here ? sich.say! : headword(w)} lang={lang.ttsLang} />
          </div>
          <PosTags pos={POS_LABEL[w.pos]} />
          <div className="gloss">{here ? sich.gloss : w.gloss}</div>
          {here ? <div className="en" lang="en">{sich.en}</div> : w.en ? <div className="en" lang="en">{englishOf(w)}</div> : null}
          {forms(w) ? <div className="muted small" lang="de">{forms(w)}</div> : null}
        </div>
        <div className="de-tags">
          {focus ? <ClarityTag level={focus.clarity} /> : null}
          {focus ? (
            <Link className="small-link" to={`/${lang.code}/vocab/${focus.area}?theme=${focus.theme}`}>
              {AREA[focus.area]}・{themeTitle(focus.theme)}
            </Link>
          ) : null}
        </div>
      </div>
      {sich ? <OtherSich sich={sich} here={here} gloss={w.gloss} /> : null}
      <EntryWorth e={e} />
      {others.length && onPick ? <p className="muted small">也可能是：<span className="de-others">{pickButtons(others)}</span></p> : null}
      {isBuilt(e.parts) ? <Blocks key={e.key} parts={e.parts} /> : (
        <>
          <p className="muted small">這個字本身就是詞根，不能再拆{families(e.parts, e).length ? '；看下面的詞族，記一個會一串' : ''}。</p>
          <RootMemo key={e.key} part={e.parts[0]} />
        </>
      )}
      <Memory e={e} />
      <Example e={e} />
      <AddCardForm key={String(here)} card={context?.sentence ? { ...card, word: query.trim(), ...context } : card} initialMeaning={meaning} />
      {link ? <ConnectorUse c={link} /> : null}
      {isTwin(w.text) ? <TwinLink word={w.text} /> : null}
      <SynonymSection e={e} onPick={onPick} />
      {fixed.length ? <div className="example-set"><h4>片語與固定搭配</h4><PhraseHits key={e.key} list={fixed} onPick={onPick} /></div> : null}
      <Families parts={e.parts} self={e} />
      {e.parts.some((p) => p.loan) ? <LoanKin key={`kin ${e.key}`} e={e} /> : null}
    </div>
    <Folded {...props} lemma={w.text} title={w.pos === 'N' ? '屬格、英文釋義、複合詞' : w.pos === 'V' ? '三態、英文釋義、其他前綴動詞' : '英文釋義、詞源'} />
    </>
  );
}

/** How a word the lists do not have is built, where that is from, and how sure it is. */
interface Cut {
  tag: '字典拆解' | '外來字' | '推測';
  parts: Part[];
  /** The word in the words it is made of, `finer` cut down to the smallest pieces: Regierungs·erklärung. */
  finer?: Part[];
  literal?: string;
  note: string;
}

const GUESSED = '這是用字典裡的詞拼出來的拆法，可能不對；實際意思不一定等於字面。';

const wordsCut = ({ words, parts, literal }: Omit<NewWord, 'entry' | 'head'>, note: string): Cut => ({
  tag: '推測', parts: words, literal, note: note + GUESSED, ...(parts.length > words.length ? { finer: parts } : {}),
});

/**
 * The etymology comes first (dictParts.ts), then stem and ending of a loanword,
 * then words the dictionary knows (compounds.ts) and at last the pieces the site knows.
 */
function cutOf(d: DeDict, lemma: string): Cut | null {
  const built = dictParts(d, lemma);
  if (built) return { tag: '字典拆解', parts: built, note: '' };
  const foreign = foreignParts(d, lemma);
  if (foreign) return { tag: '外來字', parts: foreign, note: '外來字的字尾很固定，前面的詞根多半跟英文一樣，用英文記最快。' };
  // Legende is Latin, not leg + Ende.
  if (borrowed(d, lemma)) return null;
  const words = knownWord(d, lemma);
  if (words) return wordsCut(words, '字典有收這個字，但沒有寫它怎麼組成。');
  const parts = guess(lemma);
  return parts && { tag: '推測', parts, note: '字典沒有寫這個字怎麼組成。這是用認得的字拼出來的拆法，可能不對。' };
}

function ExampleSource({ ex }: { ex: DictExample }) {
  if (ex.tatoeba) return <>例句：<a href={`https://tatoeba.org/zh-tw/sentences/show/${ex.tatoeba}`} target="_blank" rel="noreferrer">Tatoeba #{ex.tatoeba}</a></>;
  return ex.translation ? null : <>例句：Wiktionary，沒有翻譯</>;
}

/** A word only the dictionary has, shown like the site's own: `fresh` for one it lacks, too, made of words it knows. */
function DictDetail({ dict, lemma, fresh, ...props }: DetailProps & { dict: DeDict; lemma: string; fresh?: NewWord }) {
  const { lang, query, onPick, context } = props;
  const word = cleanQuery(query);
  const more = deMore.now();
  const sentences = useOnce(deExamples);
  const entry = useMemo(() => dictionaryEntry(dict, word, fresh ? undefined : lemma), [dict, word, lemma, fresh, more, sentences]);
  const cut = useMemo(() => (fresh ? wordsCut(fresh, '字典沒有收這個字。') : cutOf(dict, lemma)), [dict, lemma, fresh, more]);
  const own = fresh?.entry ?? entriesOf(dict, lemma)[0];
  const extra = fresh ? undefined : moreOf(lemma, own.pos);
  const ex = fresh ? undefined : exampleOf(lemma, own.pos);
  const zh = fresh ? undefined : chineseOf(lemma, own.pos);
  const pos = (Object.keys(POS_LABEL) as DePos[]).find((k) => POS_LABEL[k] === own.pos);
  const noun = pos === 'N' ? lemma : undefined;
  const say = sayOf(own) ?? own.lemma;
  const line = pos === 'N' ? nounLine(own) : pos === 'V' ? verbLine(own) : '';
  const en = [...new Set(own.senses.slice(0, 2).map((x) => shortSense(x)))].filter(Boolean).join('; ');
  const sich = !fresh && pos === 'V' ? withSich(dict, lemma) : undefined;
  const only = !!sich && onlySich(dict, lemma);
  const here = !!sich && (only || !!props.sich || (!!context?.sentence && hasSich(dict, lemma, context.sentence)));
  const from = [cut?.tag === '字典拆解' ? '拆法' : '', extra?.zh === zh && zh && !here ? '中文意思' : ''].filter(Boolean).join('、');
  return (
    <>
      <div className="dict-panel de-detail">
        <div className="dict-head">
          <div>
            <div className="lemma"><Headword text={here ? sich.say! : say} lang="de" /><SpeakButton text={here ? sich.say! : say} lang={lang.ttsLang} /></div>
            <PosTags pos={entry.pos ?? own.pos} />
            {here || zh ? <div className="gloss">{here ? sich.gloss : zh}</div> : null}
            {cut?.literal ? <div className="gloss"><span className="muted small">字面</span> {cut.literal}</div> : null}
            {here || en ? <div className="en" lang="en">{here ? sich.en : en}</div> : null}
            {line && line !== own.lemma ? <div className="muted small" lang="de">{line}</div> : null}
          </div>
          <div className="de-tags">
            {cut ? <span className={`de-clarity ${cut.tag === '推測' ? 'c-guess' : 'c-0'}`}>{cut.tag}</span> : null}
          </div>
        </div>
        {sich && !only ? <OtherSich sich={sich} here={here} gloss={zh || en} /> : null}
        {fresh || own.pos === '專有名詞' ? null : <WorthLine worth={dictWorth(lemma, own.pos)} loaded={!!more} />}
        {own.lemma !== word ? (
          <p className="muted small">「<span lang="de">{word}</span>」{fresh ? '應該是它的變化形' : <>是 <b lang="de">{own.lemma}</b> 的變化形</>}。</p>
        ) : null}
        {entry.alternatives.length && onPick ? (
          <p className="muted small">也可能是：<span className="de-others">{entry.alternatives.map((a) => <button key={a} type="button" className="link-btn" lang="de" onClick={() => onPick(a)}>{a}</button>)}</span></p>
        ) : null}
        {cut ? <Blocks key={lemma} parts={cut.parts} finer={cut.finer} whole={Boolean(cut.literal)} /> : null}
        <p className="muted small">
          {cut ? cut.note : '這個字沒有拆解：字典沒有寫它由哪些部分組成。'}
          {from ? `${from}取自 Wiktionary，沒有逐字校對。` : ''}
        </p>
        {ex ? <Sentence de={ex.de} zh={ex.translation} source={<ExampleSource ex={ex} />} /> : null}
        <AddCard key={String(here)} lang={lang} entry={here ? { ...entry, say: sich.say, gloss: sich.gloss } : entry} context={context} />
        {isTwin(lemma) ? <TwinLink word={lemma} /> : null}
        {pos ? (
          <>
            <SynonymSets noun={noun} onPick={onPick} />
            <SimilarWords w={{ pos, en: own.senses[0], gloss: [zh, extra?.zh].filter(Boolean).join('、') }} listed={(extra?.synonyms ?? []).map((x) => ({ word: dictWord(dict, x.word), zh: x.zh }))} known={inSets(undefined, noun)} />
          </>
        ) : null}
        {cut?.tag === '外來字' ? <ForeignFamily dict={dict} parts={cut.parts} lemma={lemma} /> : cut ? <Families parts={cut.finer ?? cut.parts} max={2} /> : null}
      </div>
      <Folded {...props} lemma={fresh ? undefined : lemma} title={pos === 'N' ? '屬格、全部英文釋義、複合詞' : pos === 'V' ? '三態、全部英文釋義、其他前綴動詞' : '全部英文釋義、詞源'} />
    </>
  );
}

/** The dictionary's own entry, closed: the page above has what is needed most. */
function Folded({ title, ...props }: WordDetailProps & { lemma?: string; title: string }) {
  // The dictionary is a 2 MB download: only on demand, the breakdown does not need it.
  const [open, setOpen] = useState(false);
  return (
    <details className="de-more" onToggle={(x) => setOpen(x.currentTarget.open)}>
      <summary>字典：{title}</summary>
      {open ? <Dictionary {...props} addCard={false} /> : null}
    </details>
  );
}

/**
 * A word the site's lists do not have. Its dictionary form may be there after all
 * (irregular forms: ging → gehen); if not, the dictionary says what it means and
 * cutOf() what it is made of. A word it lacks is cut into words it knows
 * (compounds.ts); without the dictionary, the pieces the site knows are tried on it.
 * `lemma`: what it is a form of where the sentence tells.
 */
function Unlisted({ also = [], lemma: known, ...props }: DetailProps & { also?: Entry[]; lemma?: string }) {
  const { lang, query, onPick, context } = props;
  const word = cleanQuery(query);
  const { dict, failed } = useDict();
  const lemma = known ?? ((dict && lemmasFor(dict, word)[0]) || word);
  const listed = dict && entriesOf(dict, lemma).length > 0;
  const fresh = useMemo(() => (dict && !listed && newWord(dict, word)) || undefined, [dict, listed, word]);
  const site = lemma !== word ? onSite(lemma) : undefined;
  if (site) {
    return (
      <>
        <p className="muted small">「<span lang="de">{word}</span>」是 <b lang="de">{lemma}</b> 的變化形。</p>
        {known && !onSite(word) ? <AlsoThere dict={dict} word={word} onPick={onPick} /> : null}
        <Detail {...props} e={site} />
      </>
    );
  }
  const parts = failed ? guess(lemma) : null;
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
      {dict && (listed || fresh) ? <DictDetail key={lemma} {...props} dict={dict} lemma={fresh?.entry.lemma ?? lemma} fresh={fresh} /> : (
        <>
          <div className="dict-panel">
            {parts ? <Blocks key={lemma} parts={parts} /> : null}
            <p className="muted">
              {parts ? '這是用認得的字拼出來的拆法，可能不對。' : <>站上還沒有「<span lang="de">{lemma}</span>」的拆解{dict ? '，字典也沒有收。' : failed ? '。' : '，正在查字典…'}</>}
            </p>
            {failed ? <AddCardForm card={context?.sentence ? { ...card, ...context } : card} initialMeaning={meaning} /> : null}
          </div>
          {dict || failed ? <Dictionary {...props} /> : null}
        </>
      )}
    </>
  );
}
