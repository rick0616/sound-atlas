/**
 * How a German word is built, as coloured blocks (首 prefix, 根 root, 尾 suffix)
 * with the meaning of each piece: `WordBrief` for the drawer and cards,
 * `WordDetail` for the lookup page. Data and search: breakdown.ts.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { WordDetailProps } from '../../core/types';
import { draftCard } from '../../core/cards';
import { AddCardForm, DictionaryPanel, PosTags } from '../../components/DictionaryPanel';
import { Headword } from '../../components/Headword';
import { SpeakButton } from '../../components/Speak';
import {
  CLARITY, families, find, findByMeaning, guess, isBuilt, kindLabel, label, pick, readPartsLine, sameSpelling, themeTitle, unfinished,
  type Entry, type Part,
} from './breakdown';
import { Article, DeWordChip } from './DeWordChip';
import { deDictNow, entriesOf, lemmasFor, loadDeDict } from './dict';
import { knownWord, newWord, type NewWord } from './compounds';
import { dictParts } from './dictParts';
import { borrowed, cleanQuery, dictFirst, sayOf } from './dictionary';
import type { Clarity } from './focus/format';
import { afterArticle, headword, isAdjNoun, pluralOf, POS_LABEL, toEntry, wordId, type DeWord } from './lexicon';
import { stammformen } from './verbs';

/** 沒有意思可寫的詞尾（der Vorsitz·end·er）用括號，顯示時淡一點。 */
const isRemark = (gloss: string) => /^（.*）$/.test(gloss);

export function Blocks({ parts, small, whole }: { parts: Part[]; small?: boolean; whole?: boolean }) {
  return (
    <div className={`de-blocks ${small ? 'small' : ''} ${whole ? 'whole' : ''}`}>
      {parts.map((p, k) => (
        <div key={k} className={`de-block k-${p.kind}`}>
          <div className="de-block-kind">{kindLabel(p.kind)}</div>
          <div className="de-block-text" lang="de">{p.text}</div>
          {p.base ? <div className="de-block-base" lang="de">← {p.base}</div> : null}
          <div className={`de-block-gloss ${isRemark(p.gloss) ? 'muted' : ''}`}>{p.gloss}</div>
        </div>
      ))}
    </div>
  );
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
  return e.focus ? (
    <div className="de-example">
      <SpeakButton text={e.focus.ex.de} lang="de-DE" />
      <div>
        <div lang="de">{e.focus.ex.de}</div>
        <div className="muted small">{e.focus.ex.zh}</div>
      </div>
    </div>
  ) : null;
}

/**
 * Blocks and memory path only: drawer, card list, back of a card. A word that is
 * only in the dictionary has no id; its pieces are read from the card's own line.
 */
export function WordBrief({ id, etymology }: { id?: string; etymology?: string }) {
  const e = id ? pick('', id) : undefined;
  const parts = e?.parts ?? (etymology ? readPartsLine(etymology) : null);
  if (!parts) return etymology ? <div className="muted small">詞源：{etymology}</div> : null;
  if (!isBuilt(parts) && !e?.focus) return null;
  return (
    <div className="de-brief">
      {isBuilt(parts) ? <Blocks parts={parts} small /> : null}
      {e ? <Memory e={e} /> : null}
    </div>
  );
}

const FAMILY_SHOWN = 12;

function Family({ root, words }: { root: Part; words: Entry[] }) {
  const [all, setAll] = useState(false);
  return (
    <div className="example-set">
      <h4>
        詞族 <span lang="de" className="de-root">{root.base ?? root.text}</span>
        <span className="muted small"> {root.gloss}</span>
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
          <span>{x.w.gloss}</span>
          {isBuilt(x.parts) ? <small className="muted" lang="de">{x.parts.map((p) => p.text).join('·')}</small> : null}
        </button>
      ))}
    </div>
  );
}

const CJK = /\p{Script=Han}/u;

export function WordDetail(props: WordDetailProps) {
  const { query, id, onPick, context } = props;
  if (CJK.test(query) && !id) {
    const hits = findByMeaning(query);
    return (
      <div className="dict-panel">
        <h3>意思是「{query.trim()}」的德文</h3>
        {hits.length ? <Hits list={hits} onPick={onPick} /> : <p className="muted">站上的單字沒有這個意思。換個說法，或直接輸入德文。</p>}
      </div>
    );
  }

  const known = id ? pick('', id) ?? find(id).find((x) => x.w.text === id) : undefined;
  if (known) return <Detail {...props} e={known} />;
  // Picked in the dictionary: a word the lists do not have.
  if (id) return <Unlisted {...props} query={id} />;
  const e = pick(query, undefined, context?.sentence);
  if (!e) return <Unlisted {...props} />;
  // Maßnahmen is Maßnahme and nothing else; Macht or enden may not be a form of machen or Ende.
  const word = cleanQuery(query);
  const same = e.w.text === word || /\s/.test(word) || (e.w.pos === 'N' && /^\p{Lu}/u.test(word));
  return same ? <Detail {...props} e={e} /> : <Inflected {...props} e={e} />;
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
          <div className="gloss">{w.gloss}{w.en ? <span className="muted small"> {w.en}</span> : null}</div>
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
      {isBuilt(e.parts) ? <Blocks parts={e.parts} /> : <p className="muted small">這個字本身就是詞根，不能再拆；看下面的詞族，記一個會一串。</p>}
      <Memory e={e} />
      <Example e={e} />
      <AddCardForm card={context?.sentence ? { ...card, word: query.trim(), ...context } : card} initialMeaning={meaning} />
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
      <Blocks parts={words} whole />
      {parts.length > words.length ? (
        <>
          <p className="muted small">再拆到最小：</p>
          <Blocks parts={parts} small />
        </>
      ) : null}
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
            <Blocks parts={parts} />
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
        {failed ? <AddCardForm card={context?.sentence ? { ...card, ...context } : card} initialMeaning={meaning} /> : null}
      </div>
      <Dictionary {...props} />
    </>
  );
}
