/**
 * 口語德文: what to say back, modal particles, swallowed words, and news German
 * retold the way people talk, with practice for each. Data: replies.ts, umgang.ts.
 */
import { Fragment, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { AddSet } from '../../../components/AddSet';
import { SpeakButton } from '../../../components/Speak';
import { Chip, SentenceRow, SpokenLine, textMatches, TopicTabs } from '../../../components/TopicKit';
import { QuickAdd } from '../../../components/WordPanel';
import { replyEntry } from '../phrases';
import { REGISTER, REPLIES, REPLY_GROUPS, type Reply } from './replies';
import {
  checkGap, CONTRASTS, GAP_QUIZ, gapParts, PARTICLES, REPLY_QUIZ, RETELLINGS, SOUNDS, SPOKEN_GRAMMAR, SWALLOWED, SWAPS,
} from './umgang';
import { useDeck } from './useDeck';

const REGISTER_CLASS = { 1: 'badge ok', 2: 'badge', 3: 'badge warn' } as const;

const matches = (r: Reply, q: string) => textMatches(q, [r.text, r.gloss, r.en, r.note, r.a.de, r.a.zh, r.b.de, r.b.zh]);

function ReplyCard({ lang, r, hide }: { lang: LanguageModule; r: Reply; hide: boolean }) {
  // With the answers hidden, one tap shows this one.
  const [seen, setSeen] = useState(false);
  const covered = hide && !seen;
  return (
    <div className="filler" id={r.id}>
      <ul className="sentences filler-examples">
        <SentenceRow tap lang={lang} tag="對方" text={r.a.de} gloss={r.a.zh} />
        {covered ? null : <SentenceRow tap lang={lang} tag="你" text={r.b.de} gloss={r.b.zh} />}
      </ul>
      {covered ? (
        <button type="button" className="de-cover" onClick={() => setSeen(true)}>你會怎麼接？想一下，再點開</button>
      ) : (
        <>
          <div className="filler-head de-reply">
            <div className="filler-main">
              <span className="filler-word" lang="de">{r.text}</span>
              <SpeakButton text={r.text} lang={lang.ttsLang} />
              <span>{r.gloss} <span className="en" lang="en">{r.en}</span></span>
            </div>
            <div className="filler-badges">
              <span className={REGISTER_CLASS[r.register]} title={REGISTER[r.register].desc}>{REGISTER[r.register].label}</span>
              <QuickAdd lang={lang} word={replyEntry(r)} />
            </div>
          </div>
          {r.note ? <p className="muted filler-note">{r.note}</p> : null}
        </>
      )}
    </div>
  );
}

function Replies({ lang }: { lang: LanguageModule }) {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [hide, setHide] = useState(false);
  const group = REPLY_GROUPS.find((g) => g.id === params.get('group')) ?? REPLY_GROUPS[0];
  const searching = q.trim() !== '';
  const list = searching ? REPLIES.filter((r) => matches(r, q)) : REPLIES.filter((r) => r.group === group.id);
  const open = (id: string) => {
    setQ('');
    setParams((prev) => { const next = new URLSearchParams(prev); next.set('group', id); return next; }, { replace: true });
  };
  return (
    <>
      <div className="chips">
        {REPLY_GROUPS.map((g) => (
          <Chip key={g.id} on={!searching && g.id === group.id} label={g.title} sub={REPLIES.filter((r) => r.group === g.id).length} onClick={() => open(g.id)} />
        ))}
      </div>
      <div className="toolbar">
        <label className="field inline">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜尋全部：德文、中文、英文" aria-label="搜尋接話" />
        </label>
        <label className="small">
          <input type="checkbox" checked={hide} onChange={(e) => setHide(e.target.checked)} /> 先遮住回答
        </label>
        <AddSet key={searching ? 'search' : group.id} lang={lang} words={list.map(replyEntry)} what={searching ? '搜尋結果' : '這一組'} />
      </div>
      {searching ? <p className="muted small">找到 {list.length} 句。</p> : <p><b>{group.title}：</b>{group.when}</p>}
      <div className="filler-list">
        {list.map((r) => <ReplyCard key={`${r.id}${hide}`} lang={lang} r={r} hide={hide} />)}
        {!list.length ? <p className="empty">找不到符合的句子。</p> : null}
      </div>
    </>
  );
}

function Particles({ lang }: { lang: LanguageModule }) {
  return (
    <>
      <p>
        doch、mal、ja、halt 這些字（Modalpartikeln）在新聞裡幾乎看不到，說話時卻每兩三句就有一個。它們不改變事實，只改變語氣：同一句話加了它，會從命令變成邀請，或從說明變成反駁。它們通常不重讀（警告用的 bloß、ja 例外），也幾乎不放句首（eigentlich 可以）。
      </p>
      <h2>同一句話，換一個語氣詞</h2>
      {CONTRASTS.map((c) => (
        <Fragment key={c.title}>
          <h3><span lang="de">{c.title}</span> <small className="muted">{c.zh}</small></h3>
          <ul className="sentences">
            {c.rows.map((x) => <SentenceRow tap key={x.de} lang={lang} text={x.de} gloss={x.zh} />)}
          </ul>
        </Fragment>
      ))}
      <h2>常用語氣詞（{PARTICLES.length}）</h2>
      <div className="filler-list">
        {PARTICLES.map((p) => (
          <div className="filler" key={p.word}>
            <div className="filler-main">
              <span className="filler-word" lang="de">{p.word}</span>
              <b>{p.feel}</b>
            </div>
            <p className="filler-meaning">{p.use}</p>
            <ul className="sentences filler-examples">
              {p.examples.map((x) => <SentenceRow tap key={x.de} lang={lang} text={x.de} gloss={x.zh} />)}
            </ul>
            {p.note ? <p className="muted filler-note">{p.note}</p> : null}
          </div>
        ))}
      </div>
      <h2>小聲音：Na、Tja、Boah</h2>
      <p>一兩個音節就是一整個反應。字典多半只寫「感嘆詞」，其實各有固定的意思。</p>
      <div className="table-wrap de-wide">
        <table>
          <thead><tr><th>聽到</th><th>意思</th><th>例句</th></tr></thead>
          <tbody>
            {SOUNDS.map((s) => (
              <tr key={s.word}>
                <td lang="de"><b>{s.word}</b></td>
                <td>{s.meaning}</td>
                <td><SpokenLine tap lang={lang} text={s.ex.de} gloss={s.ex.zh} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function SwallowedWords({ lang }: { lang: LanguageModule }) {
  return (
    <>
      <p>
        很多時候你不是不認識那個字，而是它被縮短、黏到前一個字上了。這裡列的縮法都很有規律：先認得「聽到的樣子」，再練習還原成完整的字。
      </p>
      <div className="callout">
        <p><b>寫不寫？</b>左邊寫作用，右邊只在說話和傳訊息時出現。🔊 是電腦合成的聲音，唸得比真人清楚，真人通常吞得更多。</p>
      </div>
      {SWALLOWED.map((g) => (
        <section key={g.id} id={g.id}>
          <h2>{g.title}</h2>
          <p>{g.rule}</p>
          <div className="de-short">
            {g.rows.map((x) => (
              <div key={x.full} lang="de">
                <span className="muted">{x.full}</span> → <b>{x.said}</b>
                {x.note ? <small className="muted" lang="zh-Hant">{x.note}</small> : null}
              </div>
            ))}
          </div>
          <ul className="sentences">
            {g.examples.map((x) => (
              <SentenceRow tap key={x.said} lang={lang} text={x.said} gloss={x.zh}>
                <div className="filler-breakdown" lang="de">= {x.full}</div>
              </SentenceRow>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

function FromNews({ lang }: { lang: LanguageModule }) {
  return (
    <>
      <p>你已經會新聞德文，差的是「換檔」：同一件事在餐桌上怎麼說。新聞愛用名詞和被動，說話用動詞和 die、man。</p>
      <h2>整句換檔</h2>
      <div className="filler-list">
        {RETELLINGS.map((x) => (
          <div className="filler" key={x.news}>
            <ul className="sentences filler-examples">
              <SentenceRow tap lang={lang} tag="新聞" text={x.news} />
              <SentenceRow tap lang={lang} tag="口語" text={x.talk} gloss={x.zh}>
                <div className="filler-breakdown">{x.how}</div>
              </SentenceRow>
            </ul>
          </div>
        ))}
      </div>
      <h2>單字對照（{SWAPS.length}）</h2>
      <p>單字的拆解、記憶路徑和例句在<Link to={`/${lang.code}/vocab/talk`}>〈口語單字〉</Link>。</p>
      <div className="table-wrap de-wide">
        <table>
          <thead><tr><th>新聞、書面</th><th>口語</th><th>意思</th></tr></thead>
          <tbody>
            {SWAPS.map((x) => (
              <tr key={x.news}>
                <td lang="de">{x.news}</td>
                <td lang="de"><b>{x.talk}</b></td>
                <td>{x.zh}{x.note ? <div className="muted small">{x.note}</div> : null}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2>口語的文法</h2>
      <p>課本說錯、大家卻天天在說的，和課本沒教但完全正確的，要分清楚。每一條都寫了自己能不能這樣用。</p>
      <div className="filler-list">
        {SPOKEN_GRAMMAR.map((g) => (
          <div className="filler" key={g.title}>
            <h3 style={{ marginTop: 0 }}>{g.title}</h3>
            <p>{g.what}</p>
            <ul className="sentences filler-examples">
              {g.pairs.map((x) => (
                <SentenceRow tap key={x.talk} lang={lang} text={x.talk} gloss={x.zh}>
                  <div className="muted small">書面：<span lang="de">{x.news}</span></div>
                </SentenceRow>
              ))}
            </ul>
            <p className="filler-note"><b>可以這樣用嗎？</b>{g.verdict}</p>
          </div>
        ))}
      </div>
    </>
  );
}

function Score({ right, total }: { right: number; total: number }) {
  return <p className="muted small">答對 <b>{right}</b> / {total} 題</p>;
}

function ReplyQuiz({ lang }: { lang: LanguageModule }) {
  const deck = useDeck(REPLY_QUIZ.length);
  const [picked, setPicked] = useState<number | null>(null);
  const x = REPLY_QUIZ[deck.at];
  return (
    <div className="tool-card quiz">
      {x.scene ? <p className="muted small">情境：{x.scene}</p> : null}
      <SpokenLine lang={lang} text={x.a.de} gloss={picked === null ? undefined : x.a.zh} />
      <div className="de-options">
        {x.options.map((o, i) => (
          <button
            key={o.text} type="button" disabled={picked !== null}
            className={`chip${picked === null ? '' : i === x.answer ? ' pitfall-good' : i === picked ? ' pitfall-bad' : ''}`}
            onClick={() => { setPicked(i); deck.answer(i === x.answer); }}
          >
            <b lang="de">{o.text}</b>
            {picked !== null ? <small>{o.zh}<br />{i === x.answer ? '✓ ' : '✗ '}{o.why}</small> : null}
          </button>
        ))}
      </div>
      {picked === null ? null : (
        <div className="row de-quiz-next">
          <span className={`verdict ${picked === x.answer ? 'good' : 'bad'}`}>{picked === x.answer ? '✓ 接得好！' : '✗ 看看每個選項差在哪裡'}</span>
          <SpeakButton text={x.options[x.answer].text} lang={lang.ttsLang} />
          <button type="button" className="btn primary" onClick={() => { setPicked(null); deck.next(); }}>下一題 →</button>
        </div>
      )}
      <Score {...deck.score} />
    </div>
  );
}

function GapQuiz({ lang }: { lang: LanguageModule }) {
  const deck = useDeck(GAP_QUIZ.length);
  const [typed, setTyped] = useState('');
  const [hint, setHint] = useState(false);
  const [done, setDone] = useState<'right' | 'wrong' | 'shown' | null>(null);
  const x = GAP_QUIZ[deck.at];
  const { text, before, gap, after } = gapParts(x);
  const finish = (how: 'right' | 'wrong' | 'shown') => { setDone(how); deck.answer(how === 'right'); };
  const next = () => { setTyped(''); setHint(false); setDone(null); deck.next(); };
  return (
    <div className="tool-card quiz">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (done) { next(); return; }
          if (!typed.trim()) return;
          const how = checkGap(x, typed);
          if (how === 'said') setHint(true);
          else finish(how === 'full' ? 'right' : 'wrong');
        }}
      >
        <div className="row">
          <SpeakButton text={text} lang={lang.ttsLang} name="播放這一句" />
          <span className="sentence" lang="de">{before}{done ? <b>{gap}</b> : <span className="pattern">＿＿＿</span>}{after}</span>
        </div>
        <div className="toolbar">
          <label className="field inline">
            <input
              value={typed} onChange={(e) => setTyped(e.target.value)} readOnly={done !== null} lang="de" autoCapitalize="off" autoCorrect="off" spellCheck={false}
              placeholder="聽到的字，寫成完整的形式" aria-label="空格裡的字，完整的形式"
            />
          </label>
          <button type="submit" className="btn primary">{done ? '下一題 →' : '檢查'}</button>
          {done ? null : <button type="button" className="link-btn small" onClick={() => finish('shown')}>看答案</button>}
        </div>
      </form>
      {hint && !done ? <p className="small">聽對了！那 <b lang="de">{gap}</b> 完整寫出來是什麼？</p> : null}
      {done ? (
        <>
          <p className={`verdict ${done === 'right' ? 'good' : 'bad'}`}>{done === 'right' ? '✓ 對了！' : '答案：'}<b lang="de">{x.full}</b>（{x.tip}）</p>
          <p><span lang="de">{x.standard}</span><br /><span className="muted">{x.zh}</span></p>
        </>
      ) : null}
      <Score {...deck.score} />
    </div>
  );
}

export default function UmgangTopic({ lang }: { lang: LanguageModule }) {
  return (
    <>
      <p>
        看得懂新聞，朋友一開口卻接不上，通常是三件事：不知道<b>短短地回一句什麼</b>；聽漏了 <b lang="de">doch</b>、<b lang="de">mal</b>、<b lang="de">halt</b> 這些小字；以及常見的字被<b>縮短、吞掉</b>（<span lang="de">Haste mal 'n Euro?</span>）。這個專題照這三件事整理，最後有練習。
      </p>
      <div className="callout">
        <p>
          <b>怎麼用：</b>先挑一組接話，把「對方」那句唸出來，自己接，再看答案。喜歡的句子按＋收進單字卡，卡片背面會附上整段對話。英文夾德文的說法另外整理在<Link to={`/${lang.code}/topics/denglisch`}>〈Denglisch〉</Link>。
        </p>
      </div>
      <TopicTabs
        tabs={[
          { id: 'reply', label: `接話（${REPLIES.length}）`, content: <Replies lang={lang} /> },
          { id: 'particles', label: '語氣詞', content: <Particles lang={lang} /> },
          { id: 'swallowed', label: '被吞掉的字', content: <SwallowedWords lang={lang} /> },
          { id: 'news', label: '新聞 → 口語', content: <FromNews lang={lang} /> },
          {
            id: 'quiz',
            label: '練習',
            content: (
              <>
                <h2>怎麼接最好？（{REPLY_QUIZ.length} 題）</h2>
                <p>三個選項都是真的德文，只是用錯場合。選完會說明每一個差在哪裡。</p>
                <ReplyQuiz lang={lang} />
                <h2>聽寫：把吞掉的字補回來（{GAP_QUIZ.length} 題）</h2>
                <p>按 🔊 聽，空格裡是一個縮短的字，請寫出完整的形式：聽到 <span lang="de">haste</span>，寫 <span lang="de">hast du</span>。ä、ö、ü、ß 可以打成 ae、oe、ue、ss。</p>
                <GapQuiz lang={lang} />
              </>
            ),
          },
        ]}
      />
    </>
  );
}
