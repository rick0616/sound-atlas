import { useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ankiUrl, ANKI_MODEL, ANKI_URL_KEY, cardEnglish, cardInfo, download, getNewPerDay, cardFront, cardSentence, importCards, loadCards, removeCards, sendToAnki, setNewPerDay, setProgress, toAnkiTSV, updateCard, useCardPos, useCards, type Card } from '../core/cards';
import { AnkiImport } from '../components/AnkiImport';
import { CardMemo } from '../components/CardMemo';
import { CardEnglish, CardLink, CardOrigin, NoCards, SenseTag } from '../components/CardWord';
import { PosTags } from '../components/DictionaryPanel';
import { OfflineNote } from '../components/OfflineNote';
import { CardSource } from '../components/QuoteBits';
import { Headword } from '../components/Headword';
import { QuizPick } from '../components/Quiz';
import { ArticlePick, CardTopics, TopicForm, TopicNames, TopicPick, useScope } from '../components/Topics';
import { importPieceMemos, loadPieceMemos, usePieceMemos, type PieceMemo } from '../core/pieceMemos';
import { loadQuiz, saveQuiz } from '../core/quiz';
import { queue, statusLabel } from '../core/srs';
import { SpeakButton } from '../components/Speak';
import { TapText } from '../components/TapText';
import type { LanguageModule } from '../core/types';
import { useLang } from './useLang';

const DECK_KEY = 'sound-atlas:deck';
/** Cards listed at a time: a deck from Anki can bring thousands, too many to draw at once. */
const PAGE = 100;

function CardSentence({ lang, card }: { lang: LanguageModule; card: Card }) {
  const s = cardSentence(card);
  return s ? <div className="small">「<span lang={lang.code}><TapText lang={lang} text={s.text} translation={s.translation} source={card.source} /></span>」{s.translation ? <span className="muted"> {s.translation}</span> : null}</div> : null;
}

export default function Cards() {
  const lang = useLang();
  const cards = useCards(lang?.code);
  const pieceMemos = usePieceMemos();
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [deck, setDeck] = useState(() => localStorage.getItem(DECK_KEY) || `Sound Atlas::${lang?.name ?? ''}`);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [importing, setImporting] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const file = useRef<HTMLInputElement>(null);
  const [perDay, setPerDay] = useState(() => (lang ? getNewPerDay(lang.code) : 20));
  const [quiz, setQuiz] = useState(loadQuiz);
  const scoped = useScope(lang, cards);
  useCardPos(lang, cards);
  if (!lang) return <Navigate to="/" replace />;

  const now = Date.now();
  const { topics, articles, choose } = scoped;
  // A topic or an article that lost its last card is no longer there to pick.
  const { topic, article, name, some } = scoped.known ? scoped : { topic: null, article: null, name: null, some: cards };
  const pick = (to?: { topic?: string; article?: string }) => { choose(to); setPicked(new Set()); setShown(PAGE); };
  const q = queue(cards, now, perDay, some);
  const toStudy = q.newCount + q.reviewCount + some.filter((c) => c.srs?.state === 'learning' && c.srs.due <= now).length;

  const chosen = picked.size ? cards.filter((c) => picked.has(c.id)) : some;
  const scope = picked.size ? `選取的 ${picked.size} 張` : article ? `這篇文章 ${some.length} 張` : topic ? `「${topic}」${some.length} 張` : `全部 ${cards.length} 張`;
  const toggle = (id: string) => setPicked((p) => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  /** With what is looked up for a card and not kept on it: the English, the topics, the article, and the learner's lines for the pieces of the word. */
  const forAnki = () => chosen.map((c) => {
    const lines = (lang.piecesOf?.({ id: cardInfo(lang, c)?.id, etymology: c.etymology }) ?? []).flatMap((p) => {
      const m = pieceMemos.find((x) => x.id === p.id);
      return m ? [`${p.piece} ${m.memo}`] : [];
    });
    const en = cardEnglish(lang, c);
    return {
      ...c, topics: topics.of.get(c.id), article: articles.of.get(c.id)?.[0],
      ...(en ? { meaning: [c.meaning, en].filter(Boolean).join('｜') } : {}),
      ...(lines.length ? { memo: [c.memo, ...new Set(lines)].filter(Boolean).join('\n') } : {}),
    };
  });
  const stamp = new Date().toISOString().slice(0, 10);

  const send = async () => {
    setBusy(true);
    setMsg('');
    try {
      const r = await sendToAnki(forAnki(), deck);
      setMsg(`已送到 Anki：新增 ${r.added} 張${r.skipped ? `，${r.skipped} 張已存在而略過` : ''}（牌組「${deck}」，筆記類型「${ANKI_MODEL}」）。`);
    } catch (e) {
      setMsg(String((e as Error).message));
    } finally {
      setBusy(false);
    }
  };

  const importJson = async (f: File) => {
    try {
      const data = JSON.parse(await f.text());
      // Backups made before pieces had memos are the list of cards alone.
      const incoming: Card[] = Array.isArray(data) ? data : data?.cards;
      if (!Array.isArray(incoming)) throw new Error();
      const memos: PieceMemo[] = Array.isArray(data?.pieces) ? data.pieces : [];
      const added = importCards(incoming.filter((c) => c?.id && c.lemma));
      const lines = memos.length ? importPieceMemos(memos.filter((m) => m?.id && m.memo)) : 0;
      setMsg(`匯入 ${added} 張${lines ? `，詞塊的記憶救星 ${lines} 句` : ''}。`);
    } catch (e) {
      setMsg((e as Error).message || '這個檔案不是 Sound Atlas 的備份。');
    }
  };

  return (
    <section>
      <h1>單字卡 <small className="muted">{cards.length} 張</small></h1>
      <p className="lead">{lang.analyze ? `在${lang.WordDetail ? '單字查詢' : '發音查詢'}頁按「＋ 加入單字卡」收集單字（從 vid-translate 點過來的會附上影片原句與翻譯），` : null}{lang.cardFor ? '點任何單字按「＋ 單字卡」，或把背單字、專題裡的一組字整組加入，' : null}直接在這裡用間隔重複複習；也可以匯出到 Anki，或從 Anki 匯入。卡片和複習進度存在這個瀏覽器裡（設定同步後會一起同步）。</p>

      {cards.length ? (
        <div className="study-panel">
          <p className="review-counts" aria-label="今天要學">
            <span className="n-new">新卡 {q.newCount}</span>
            <span className="n-learn">學習中 {q.learningCount}</span>
            <span className="n-review">待複習 {q.reviewCount}</span>
          </p>
          <Link className={`btn ${toStudy ? 'primary' : ''}`} to={`/${lang.code}/cards/review${name ? `?${article ? 'article' : 'topic'}=${encodeURIComponent(name)}` : ''}`}>{toStudy ? '開始複習' : '今天複習完了'}</Link>
          <label className="small muted">
            每日新卡{' '}
            <input type="number" min={0} max={999} value={perDay} onChange={(e) => { const n = Math.max(0, Number(e.target.value) || 0); setPerDay(n); setNewPerDay(lang.code, n); }} /> 張
          </label>
          <QuizPick lang={lang} value={quiz} onChange={(s) => { setQuiz(s); saveQuiz(s); }} />
          <OfflineNote code={lang.code} />
        </div>
      ) : null}
      <TopicPick topics={topics} all={cards.length} value={article ? undefined : topic} onChange={(t) => pick(t === null ? {} : { topic: t })} />
      <ArticlePick articles={articles} value={article} onChange={(a) => pick(a === null ? {} : { article: a })} />
      <TopicNames topics={topics} />

      <div className="toolbar">
        <label className="field inline">
          <span>Anki 牌組</span>
          <input value={deck} onChange={(e) => { setDeck(e.target.value); localStorage.setItem(DECK_KEY, e.target.value); }} />
        </label>
        <button className="btn primary" disabled={!cards.length || busy} onClick={send}>{busy ? '傳送中…' : `送到 Anki（${scope}）`}</button>
        <button className="btn" disabled={!cards.length} onClick={() => download(`sound-atlas-${lang.code}-${stamp}.txt`, toAnkiTSV(forAnki(), deck))}>下載 Anki TSV</button>
        <button className="btn" aria-expanded={importing} onClick={() => setImporting(!importing)}>從 Anki 匯入</button>
        <button className="btn" disabled={!cards.length && !pieceMemos.length} onClick={() => download(`sound-atlas-cards-${stamp}.json`, JSON.stringify({ cards: loadCards(), pieces: loadPieceMemos() }, null, 1), 'application/json')}>備份</button>
        <button className="btn" onClick={() => file.current?.click()}>匯入備份</button>
        <input ref={file} type="file" accept=".json,application/json" hidden onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])} />
        {picked.size ? (
          <button className="btn" onClick={() => { if (confirm(`把 ${picked.size} 張卡片的複習進度清掉，當成新卡重學？`)) { for (const id of picked) setProgress(id, undefined); setPicked(new Set()); } }}>重設進度</button>
        ) : null}
        {picked.size ? (
          <button className="btn danger" onClick={() => { if (confirm(`刪除 ${picked.size} 張卡片？`)) { removeCards([...picked]); setPicked(new Set()); } }}>刪除選取</button>
        ) : null}
      </div>
      {cards.length ? (
        <div className="toolbar pick-bar">
          <span className="small muted">
            {picked.size ? <>選了 {picked.size} 張 <button type="button" className="link-btn" onClick={() => setPicked(new Set())}>取消選取</button></> : '勾選卡片可以一起分類、送出或刪除。'}
            {picked.size < some.length ? <button type="button" className="link-btn" onClick={() => setPicked(new Set(some.map((c) => c.id)))}>全選 {some.length} 張</button> : null}
          </span>
          {picked.size ? <TopicForm lang={lang} ids={[...picked]} onDone={() => setPicked(new Set())} /> : null}
        </div>
      ) : null}
      {msg ? <p className="banner">{msg}</p> : null}
      {importing ? <AnkiImport key={lang.code} lang={lang} deck={deck} /> : null}

      {cards.length ? (
        <div className="card-list">
          {some.slice(0, shown).map((c) => {
            const from = articles.of.get(c.id)?.[0];
            return (
            <div key={c.id} className={`card-row ${picked.has(c.id) ? 'picked' : ''}`}>
              <input type="checkbox" checked={picked.has(c.id)} onChange={() => toggle(c.id)} aria-label={`選取 ${cardFront(c)}`} />
              <div className="card-main">
                <div className="row">
                  <CardLink lang={lang} card={c} className="card-word"><Headword text={cardFront(c)} lang={lang.code} /></CardLink>
                  {c.pos ? <PosTags pos={c.pos} /> : null}
                  <SenseTag card={c} />
                  {c.pron ? <span className="chip-pron">[{c.pron}]</span> : null}
                  {c.writing ? <span className="hj" lang={lang.code}>{c.writing}</span> : null}
                  <SpeakButton text={cardFront(c)} lang={lang.ttsLang} />
                  <span className={`card-status ${c.srs && c.srs.due <= now ? 'due' : ''}`} title={c.srs ? `已複習 ${c.srs.reps} 次${c.srs.lapses ? `，忘記 ${c.srs.lapses} 次` : ''}` : '還沒學過'}>{statusLabel(c.srs, now)}</span>
                </div>
                <input className="meaning-edit" defaultValue={c.meaning} placeholder="意思" onBlur={(e) => e.target.value !== c.meaning && updateCard(c.id, { meaning: e.target.value })} />
                <CardEnglish lang={lang} card={c} />
                <CardOrigin lang={lang} card={c} />
                {c.definition ? <div className="small" lang={lang.code}>{c.definition}</div> : null}
                <CardMemo card={c} />
                {c.related.length ? <div className="muted small">聯想：{c.related.join('、')}</div> : null}
                <CardSentence lang={lang} card={c} />
                <CardSource card={c} title={!from} />
                <CardTopics lang={lang} id={c.id} topics={topics.of.get(c.id) ?? []}>
                  {from ? <button type="button" className={`tag article-tag ${from === article ? 'on' : ''}`} aria-pressed={from === article} title="只看這篇的卡片" onClick={() => pick(from === article ? {} : { article: from })}><span>文章：{from}</span></button> : null}
                </CardTopics>
              </div>
            </div>
            );
          })}
          {some.length > shown ? <button type="button" className="btn" onClick={() => setShown(shown + PAGE)}>再顯示 {Math.min(PAGE, some.length - shown)} 張（還有 {some.length - shown} 張）</button> : null}
        </div>
      ) : (
        <NoCards lang={lang} />
      )}

      <details className="help">
        <summary>複習怎麼排？</summary>
        <p>跟 Anki 預設的排程一樣：新卡先在 1 分鐘、10 分鐘後各看一次，答「良好」就畢業，明天再見；之後每次答「良好」，間隔大約乘以 2.5（答「困難」間隔變短、「簡單」變長，「重來」則重新學習）。每天凌晨 4 點換日。</p>
        <p>進度記在卡片上，所以匯出 Anki 時不會帶過去；在 Anki 會從新卡開始。反過來，「從 Anki 匯入 → 從開著的 Anki 讀取」會把 Anki 的進度帶回來，接著排。</p>
      </details>
      <details className="help">
        <summary>怎麼放進 Anki？</summary>
        <p><b>方法一：下載 TSV</b>。Anki → 檔案 → 匯入，選下載的 .txt。檔案已指定「Basic」筆記類型與牌組；若你的 Anki 是中文介面，筆記類型名稱可能是「基本型」，在匯入畫面改選即可。</p>
        <p><b>方法二：送到 Anki（一鍵）</b>。需要 Anki 開著並安裝 AnkiConnect 外掛（代碼 2055492159）。到 工具 → 外掛 → AnkiConnect → 設定，把這個網站加進 <code>webCorsOriginList</code>：</p>
        <pre>{`"webCorsOriginList": ["http://localhost", "${location.origin}"]`}</pre>
        <p>第一次會自動建立筆記類型「{ANKI_MODEL}」（欄位：單字、發音、意思、詞源、聯想、例句、翻譯、出處；記憶救星放在意思下面）。重複的卡片會略過。</p>
        <label className="field">
          <span>AnkiConnect 位址</span>
          <input defaultValue={ankiUrl()} onBlur={(e) => localStorage.setItem(ANKI_URL_KEY, e.target.value.trim())} />
        </label>
      </details>
    </section>
  );
}
