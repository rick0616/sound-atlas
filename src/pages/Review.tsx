import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { cardFront, cardSentence, getNewPerDay, reviewCard, setProgress, useCardPos, useCards, type Card } from '../core/cards';
import { ClozeCard, NO_IDEA } from '../components/ClozeCard';
import { CardLink, CardOrigin, NoCards, SenseTag } from '../components/CardWord';
import { PosTags } from '../components/DictionaryPanel';
import { Headword } from '../components/Headword';
import { dayStart, formatWait, GRADE_LABEL, previews, queue, type Grade, type Srs } from '../core/srs';
import { speakIfVoice, stopSpeaking } from '../core/tts';
import { SpeakButton } from '../components/Speak';
import { useLang } from './useLang';

const SPEAK_KEY = 'sound-atlas:review-speak';
const GRADES: Grade[] = [1, 2, 3, 4];

function shuffled(n: number): number[] {
  const out = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The clicked form bolded inside its sentence. */
function Sentence({ card }: { card: Card }) {
  const s = cardSentence(card);
  if (!s) return null;
  const parts = s.word ? s.text.split(s.word) : [s.text];
  return (
    <p className="review-sentence">
      {parts.map((p, i) => (
        <span key={i}>{i ? <b>{s.word}</b> : null}{p}</span>
      ))}
    </p>
  );
}

/**
 * Study the language's cards in the browser: front, 顯示答案, then 重來 / 困難 /
 * 良好 / 簡單. A fill-in question shows its answer when an option is picked, and
 * after a wrong one offers only 重來.
 */
export default function Review() {
  const lang = useLang();
  const cards = useCards(lang?.code);
  const [now, setNow] = useState(() => Date.now());
  const [shown, setShown] = useState(false);
  const [picked, setPicked] = useState<number>();
  // Extra new cards asked for today (「今天多學 10 張」), reset when the study day changes.
  const [extra, setExtra] = useState({ day: dayStart(Date.now()), n: 0 });
  const [undo, setUndo] = useState<{ id: string; srs?: Srs }[]>([]);
  // A card brought back by undo is shown before the queue.
  const [pinned, setPinned] = useState<string>();
  const [autoSpeak, setAutoSpeak] = useState(() => localStorage.getItem(SPEAK_KEY) === '1');
  useCardPos(lang, cards);

  const limit = (lang ? getNewPerDay(lang.code) : 20) + (extra.day === dayStart(now) ? extra.n : 0);
  const q = queue(cards, now, limit);
  const card = cards.find((c) => c.id === pinned) ?? q.next;
  const fresh = cards.filter((c) => !c.srs).length;
  const cloze = card?.cloze;
  // Another order each time, so that the answer is not learnt by its place.
  const order = useMemo(() => shuffled(cloze?.options.length ?? 0), [card?.id, undo.length]);
  const grades: Grade[] = cloze && picked !== cloze.answer ? [1] : GRADES;
  // A question must not say its answer before one is picked.
  const spoken = cloze ? (shown ? card?.sentence : undefined) : card && cardFront(card);

  // Nothing to show: look again every 10 s, so a learning card comes back by itself.
  // While a card is up, time only moves on an answer, so the card never swaps under the reader.
  useEffect(() => {
    if (card) return;
    const t = window.setInterval(() => setNow(Date.now()), 10_000);
    return () => window.clearInterval(t);
  }, [card]);

  useEffect(() => {
    if (spoken && autoSpeak && lang) speakIfVoice(spoken, lang.ttsLang);
    return () => stopSpeaking();
  }, [spoken, card?.id, undo.length, autoSpeak, lang]);

  const pick = (option: number) => {
    setPicked(option);
    setShown(true);
  };

  const grade = (g: Grade) => {
    if (!card) return;
    const t = Date.now();
    const prev = reviewCard(card, g, t);
    setUndo((u) => [...u.slice(-49), { id: card.id, srs: prev }]);
    setPinned(undefined);
    setShown(false);
    setPicked(undefined);
    setNow(t);
  };
  const back = () => {
    const last = undo[undo.length - 1];
    if (!last) return;
    setProgress(last.id, last.srs);
    setUndo((u) => u.slice(0, -1));
    setPinned(last.id);
    setShown(false);
    setPicked(undefined);
  };

  // Keys as in Anki: Space / Enter shows the answer, then 1–4 answer (Space / Enter = 良好); Ctrl+Z or U undoes.
  // A question takes a number for its option, 0 for 不知道, and no Space: it would count as a wrong answer.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e) => {
    const el = e.target as HTMLElement;
    if (el.closest('input, textarea, select, [contenteditable]') || e.altKey) return;
    if ((e.key === 'z' && (e.ctrlKey || e.metaKey)) || (e.key === 'u' && !e.ctrlKey && !e.metaKey)) {
      e.preventDefault();
      back();
      return;
    }
    if (e.ctrlKey || e.metaKey || !card) return;
    // A focused button handles its own Space / Enter.
    if ((e.key === ' ' || e.key === 'Enter') && el.closest('button, a')) return;
    if (!shown && cloze) {
      const k = /^\d$/.test(e.key) ? Number(e.key) : NaN;
      if (k === 0) pick(NO_IDEA);
      else if (k <= order.length) pick(order[k - 1]);
      return;
    }
    if (!shown) {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setShown(true);
      }
      return;
    }
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      grade(grades.includes(3) ? 3 : 1);
    } else if (grades.includes(Number(e.key) as Grade)) {
      grade(Number(e.key) as Grade);
    }
  };
  useEffect(() => {
    const on = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);

  if (!lang) return <Navigate to="/" replace />;
  const cardsPage = `/${lang.code}/cards`;

  const counts = (
    <p className="review-counts" aria-label="今天剩下">
      <span className="n-new" title="新卡">新 {q.newCount}</span>
      <span className="n-learn" title="學習中">學習 {q.learningCount}</span>
      <span className="n-review" title="待複習">複習 {q.reviewCount}</span>
    </p>
  );

  return (
    <section className="review">
      <div className="review-head">
        <Link to={cardsPage}>← 單字卡</Link>
        {counts}
        <span className="review-tools">
          <label className="small muted">
            <input type="checkbox" checked={autoSpeak} onChange={(e) => { setAutoSpeak(e.target.checked); localStorage.setItem(SPEAK_KEY, e.target.checked ? '1' : '0'); }} /> 自動發音
          </label>
          <button className="link-btn small" disabled={!undo.length} onClick={back} title="Ctrl+Z 或 U">↶ 復原</button>
        </span>
      </div>

      {!cards.length ? (
        <NoCards lang={lang} />
      ) : card ? (
        <div className="review-card" key={`${card.id}:${undo.length}`}>
          {cloze ? <ClozeCard lang={lang} card={card} cloze={cloze} order={order} picked={picked} onPick={pick} /> : (<>
          <div className="review-front">
            <div className="review-word">
              <Headword text={cardFront(card)} lang={lang.code} />
              <SpeakButton text={cardFront(card)} lang={lang.ttsLang} />
            </div>
            {card.pos || card.sense ? <div>{card.pos ? <PosTags pos={card.pos} /> : null} <SenseTag card={card} /></div> : null}
            <Sentence card={card} />
          </div>

          {shown ? (
            <div className="review-back">
              <div className="row">
                {card.pron ? <span className="chip-pron">[{card.pron}]</span> : null}
                {card.roman && card.roman !== card.pron ? <span className="muted">{card.roman}</span> : null}
                {card.writing ? <span className="hj" lang={lang.code}>{card.writing}</span> : null}
              </div>
              <p className="review-meaning">{card.meaning || <span className="muted">（還沒寫意思，可到單字卡頁補上）</span>}</p>
              <CardOrigin lang={lang} card={card} />
              {card.related.length ? <div className="muted small">聯想：{card.related.join('、')}</div> : null}
              {cardSentence(card)?.translation ? <div className="small">{cardSentence(card)?.translation}</div> : null}
              {card.source ? <div className="muted small">🎬 {card.source}</div> : null}
              <CardLink className="small" lang={lang} card={card}>查詢這個字 →</CardLink>
            </div>
          ) : null}
          </>)}

          <div className="review-answer">
            {shown ? (
              grades.map((g) => (
                <button key={g} className={`btn grade g${g}`} onClick={() => grade(g)}>
                  <small>{previews(card.srs, now)[g]}</small>
                  {GRADE_LABEL[g]}
                </button>
              ))
            ) : cloze ? (
              <button className="btn" onClick={() => pick(NO_IDEA)}>不知道</button>
            ) : (
              <button className="btn primary show-answer" onClick={() => setShown(true)}>顯示答案</button>
            )}
          </div>
          <p className="muted small review-keys">{shown
            ? (grades.length > 1 ? '鍵盤：1 重來・2 困難・3 良好（空白鍵）・4 簡單' : '鍵盤：空白鍵或 1 繼續，等一下再考一次')
            : cloze ? `鍵盤：1–${order.length} 選答案・0 不知道` : '鍵盤：空白鍵或 Enter 顯示答案'}</p>
        </div>
      ) : (
        <div className="review-done">
          <h2>今天的卡片複習完了 🎉</h2>
          {q.nextDue ? (
            <p>還有 {q.learningCount} 張學習中的卡片，下一張約 {formatWait(q.nextDue - now)}後（{new Date(q.nextDue).toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })}）回來；留在這頁會自動出現。</p>
          ) : null}
          {fresh ? (
            <p>
              還有 {fresh} 張新卡沒學（每日上限 {limit} 張）。{' '}
              <button className="btn" onClick={() => setExtra((x) => ({ day: dayStart(Date.now()), n: (x.day === dayStart(Date.now()) ? x.n : 0) + 10 }))}>今天多學 10 張</button>
            </p>
          ) : null}
          <p><Link to={cardsPage}>回單字卡</Link>（可調每日新卡數、匯出到 Anki）</p>
        </div>
      )}
    </section>
  );
}
