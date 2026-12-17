import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../core/types';
import { getLanguage } from '../../core/registry';
import { InlineWord } from '../../components/WordChip';
import { SpeakButton } from '../../components/Speak';
import { Expandable, ExpandGroup } from '../../components/TopicKit';
import { IDIOMS, KIND_LABEL, type Idiom, type IdiomKind } from './idioms';

const KINDS = Object.keys(KIND_LABEL) as IdiomKind[];

/** Whether Korean and Japanese forms line up one character to one reading. */
const alignable = (i: Idiom): boolean =>
  !!i.ko && !!i.ja &&
  [...i.ko.hanja].length === [...i.ja.kanji].length &&
  i.ja.kana.split(' ').length === [...i.ja.kanji].length &&
  [...i.ko.hangul].length === [...i.ko.hanja].length;

/** Per-character readings when Korean and Japanese forms line up. */
function Aligned({ i }: { i: Idiom }) {
  if (!i.ko || !i.ja || !alignable(i)) return null;
  const koChars = [...i.ko.hanja];
  const jaChars = [...i.ja.kanji];
  const kana = i.ja.kana.split(' ');
  const hangul = [...i.ko.hangul];
  return (
    <table className="align">
      <tbody>
        <tr>{koChars.map((c, k) => <td key={k} className="big">{c === jaChars[k] ? c : <>{c}<small className="muted">／{jaChars[k]}</small></>}</td>)}</tr>
        <tr>{hangul.map((c, k) => <td key={k}>{c}</td>)}</tr>
        <tr>{kana.map((c, k) => <td key={k}>{c}</td>)}</tr>
      </tbody>
    </table>
  );
}

function IdiomCard({ i }: { i: Idiom }) {
  const ko = getLanguage('ko');
  const ja = getLanguage('ja');
  const kana = i.ja?.kana.replace(/ /g, '');
  const head = (
    <>
      <div className="idiom-head">
        <span className={`kind-badge k-${i.kind}`}>{KIND_LABEL[i.kind].title}</span>
        <span>{i.meaning}</span>
      </div>
      <div className="idiom-langs">
        <div>
          <small className="muted">中文</small>
          {i.zh ? (
            <div className="idiom-form">{i.zh} <SpeakButton text={i.zh} lang="zh-TW" /></div>
          ) : <div className="muted">—（沒有固定成語）</div>}
        </div>
        <div>
          <small className="muted">韓語</small>
          {i.ko && ko ? (
            <>
              <div className="idiom-form">
                <InlineWord lang={ko} text={i.ko.hangul} gloss={`${i.ko.hanja}　${i.ko.note ?? i.meaning}`} />
                <small className="muted"> {i.ko.hanja}</small>
              </div>
              {i.ko.note ? <small>{i.ko.note}</small> : null}
            </>
          ) : <div className="muted">—</div>}
        </div>
        <div>
          <small className="muted">日語</small>
          {i.ja && ja && kana ? (
            <>
              <div className="idiom-form">
                <InlineWord lang={ja} text={kana} gloss={`${i.ja.kanji}　${i.ja.note ?? i.meaning}`} label={i.ja.kanji} />
                <small className="muted"> {kana}</small>
              </div>
              {i.ja.note ? <small>{i.ja.note}</small> : null}
            </>
          ) : <div className="muted">—</div>}
        </div>
      </div>
    </>
  );
  const hasAlign = alignable(i);
  return (
    <Expandable className="idiom" head={head} label={hasAlign && i.note ? '逐字讀音・說明' : hasAlign ? '逐字讀音' : '說明'}>
      {hasAlign ? <Aligned i={i} /> : null}
      {i.note ? <p className="muted idiom-note">{i.note}</p> : null}
    </Expandable>
  );
}

export default function Idioms(_: { lang: LanguageModule }) {
  const [kind, setKind] = useState<IdiomKind | null>(null);
  const [q, setQ] = useState('');
  const query = q.trim();
  const list = IDIOMS.filter((i) => (!kind || i.kind === kind) && (!query || JSON.stringify(i).includes(query)));

  return (
    <>
      <p>
        中文的「成語」、韓語的「사자성어」（四字成語）、日語的「四字熟語」大多同源，多半出自中國古典。
        但傳到各地後，有的換了字、有的換了詞序，有的連意思都變了，也有各地自己造的。
        會其中一種語言，另外兩種就能猜個大概，只是要小心「假朋友」。
      </p>
      <div className="callout">
        <p>
          <b>怎麼用：</b>點韓語或日語可以聽發音；中文旁邊的 🔊 用瀏覽器的中文語音。
          字面能對齊的成語，下面會列出逐字的韓日讀音，順便練習
          <Link to="/ko/topics/sino-korean">韓國漢字音</Link>和<Link to="/ja/topics/kanji-on">日語音讀</Link>的對應。
        </p>
      </div>

      <div className="toolbar">
        <div className="chips">
          <button type="button" className={`chip ${kind === null ? 'on' : ''}`} onClick={() => setKind(null)}>
            <b>全部</b><small>{IDIOMS.length}</small>
          </button>
          {KINDS.map((k) => (
            <button key={k} type="button" className={`chip ${kind === k ? 'on' : ''}`} onClick={() => setKind(k)} title={KIND_LABEL[k].desc}>
              <b>{KIND_LABEL[k].title}</b><small>{IDIOMS.filter((i) => i.kind === k).length}</small>
            </button>
          ))}
        </div>
        <label className="field inline">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜尋：漢字、한글、かな、意思" />
        </label>
      </div>
      {kind ? <p className="muted">{KIND_LABEL[kind].desc}</p> : null}

      <ExpandGroup>
        <div className="idiom-list">
          {list.map((i) => <IdiomCard key={(i.zh ?? '') + (i.ko?.hanja ?? '') + (i.ja?.kanji ?? '')} i={i} />)}
          {!list.length ? <p className="empty">找不到符合的成語。</p> : null}
        </div>
      </ExpandGroup>

      <h2>延伸閱讀</h2>
      <ul>
        <li><a href="https://ko.wikipedia.org/wiki/%EC%82%AC%EC%9E%90%EC%84%B1%EC%96%B4" target="_blank" rel="noreferrer">위키백과：사자성어</a></li>
        <li><a href="https://ja.wikipedia.org/wiki/%E5%9B%9B%E5%AD%97%E7%86%9F%E8%AA%9E" target="_blank" rel="noreferrer">ウィキペディア：四字熟語</a></li>
      </ul>
    </>
  );
}
