/**
 * 回譯: a kept sentence is written back from its translation and laid beside the
 * original word by word. The schedule is the cards' (srs.ts); `?id=` practises
 * one sentence, whenever it is due.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { hlStyle, QuoteText, ReasonTags, SourceTag } from '../components/QuoteBits';
import { TypeField, useQuizData } from '../components/Quiz';
import { SpeakButton } from '../components/Speak';
import {
  compare, NEW_PER_DAY, patternOf, reasonsOf, reviewable, reviewQuote, scoreOf, suggestGrade, updateQuote, useQuotes, whyAt, type Mark, type Marked, type Quote,
  type Why,
} from '../core/quotes';
import { dayStart, formatWait, GRADE_LABEL, previews, queue, statusLabel, type Grade, type Srs } from '../core/srs';
import type { LanguageModule } from '../core/types';
import { useLang } from './useLang';

const GRADES: Grade[] = [1, 2, 3, 4];

const MARKS: Record<Exclude<Mark, 'same'>, string> = { near: '同一個字，詞尾或拼法不同', moved: '用對了，位置不同', off: '原句沒有這個字／你少了這個字' };

/** `kept`: the words the sentence was kept for, underlined, as the colours here say how they were written. */
function Line({ lang, words, kept }: { lang: LanguageModule; words: Marked[]; kept?: Map<number, Why[]> }) {
  return (
    <span lang={lang.code}>
      {words.map((w, k) => {
        const word = w.mark === 'same' ? w.word : <mark className={`m-${w.mark}`}>{w.word}</mark>;
        const whys = kept?.get(k);
        return <span key={k}>{k ? ' ' : ''}{whys ? <b className="kept" style={hlStyle(whys, false, 3)}>{word}</b> : word}</span>;
      })}
    </span>
  );
}

export default function QuoteReview() {
  const lang = useLang();
  if (!lang) return <Navigate to="/" replace />;
  if (!lang.sentences) return <Navigate to={`/${lang.code}`} replace />;
  return <Session key={lang.code} lang={lang} />;
}

function Session({ lang }: { lang: LanguageModule }) {
  const quotes = useQuotes(lang.code);
  const [params, setParams] = useSearchParams();
  const [now, setNow] = useState(() => Date.now());
  const [extra, setExtra] = useState({ day: dayStart(Date.now()), n: 0 });
  const [undo, setUndo] = useState<{ id: string; srs?: Srs }[]>([]);
  const [pinned, setPinned] = useState(params.get('id') ?? undefined);
  const [typed, setTyped] = useState('');
  const [shown, setShown] = useState(false);
  const [hinted, setHinted] = useState(false);
  // Tells one word in another form from another word.
  const loaded = useQuizData(lang, true);

  const list = useMemo(() => reviewable(quotes), [quotes]);
  const limit = NEW_PER_DAY + (extra.day === dayStart(now) ? extra.n : 0);
  const due = queue(list, now, limit);
  const q = list.find((x) => x.id === pinned) ?? due.next;
  const fresh = list.filter((x) => !x.srs).length;
  // Picked by the learner before its day: writing it again is practice and does not push the day further away.
  const early = !!q && q.id === params.get('id') && q.srs?.state === 'review' && q.srs.due > now;

  // As in the card review: look again while waiting for a sentence still being learned.
  useEffect(() => {
    if (q) return;
    const t = window.setInterval(() => setNow(Date.now()), 10_000);
    return () => window.clearInterval(t);
  }, [q]);

  const marks = useMemo(() => (shown && q ? compare(lang, typed, q.text) : undefined), [lang, shown, q?.id, loaded]);
  const score = marks && q ? scoreOf(q, marks.text) : undefined;
  const suggested = score ? suggestGrade(score, hinted) : 3;

  /** Shown on request before answering: the pattern, and the words it was kept for. */
  const pattern = q ? patternOf(q) : '';
  const reasons = q ? reasonsOf(q) : [];

  const cover = () => { setTyped(''); setShown(false); setHinted(false); };
  const grade = (g: Grade) => {
    if (!q) return;
    const t = Date.now();
    setUndo((u) => [...u.slice(-49), { id: q.id, srs: q.srs }]);
    reviewQuote(q, g, t);
    setPinned(undefined);
    if (params.size) setParams({}, { replace: true });
    cover();
    setNow(t);
  };
  const back = () => {
    const last = undo[undo.length - 1];
    if (!last) return;
    updateQuote(last.id, { srs: last.srs });
    setUndo((u) => u.slice(0, -1));
    setPinned(last.id);
    cover();
  };

  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e) => {
    const el = e.target as HTMLElement;
    if (el.closest('input, textarea, select') || e.altKey || e.ctrlKey || e.metaKey || e.repeat || !q || !shown || early) return;
    if ((e.key === ' ' || e.key === 'Enter') && !el.closest('button, a')) {
      e.preventDefault();
      grade(suggested);
    } else if (/^[1-4]$/.test(e.key)) {
      e.preventDefault();
      grade(Number(e.key) as Grade);
    }
  };
  useEffect(() => {
    const on = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);

  const home = `/${lang.code}/quotes`;
  return (
    <section className="review quotes">
      <div className="review-head">
        <Link to={home}>← 句子本</Link>
        <p className="review-counts" aria-label="今天剩下">
          <span className="n-new" title="新句">新 {due.newCount}</span>
          <span className="n-learn" title="學習中">學習 {due.learningCount}</span>
          <span className="n-review" title="待複習">複習 {due.reviewCount}</span>
        </p>
        <span className="review-tools"><button className="link-btn small" disabled={!undo.length} onClick={back}>↶ 復原</button></span>
      </div>

      {!list.length ? (
        <p className="empty">還沒有可以練的句子：先到<Link to={home}>句子本</Link>收一句，並補上中文。</p>
      ) : q && !shown ? (
        <form className="review-card quiz-form" key={`${q.id}:${undo.length}`} onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); setShown(true); }}>
          <p className="quiz-ask muted small">看中文，寫回{lang.name}</p>
          <p className="quote-ask">{q.translation}</p>
          {reasons.length ? <p className="quote-reasons"><span className="small muted">這句要記的是</span><ReasonTags lang={lang} quote={q} secret={!hinted} /></p> : null}
          {hinted
            ? pattern ? <p className="quote-pattern" lang={lang.code}>{pattern}</p> : null
            : pattern || reasons.some((r) => r.words) ? <p><button type="button" className="link-btn small" onClick={() => setHinted(true)}>想不起來？看{pattern ? '骨架' : '標起來的字'}</button></p> : null}
          <TypeField lang={lang} value={typed} onChange={setTyped} label={`用${lang.name}寫出整句`} focus long />
          <div className="review-answer"><button className={`btn show-answer ${typed.trim() ? 'primary' : ''}`}>{typed.trim() ? '和原句對照' : '不知道，看原句'}</button></div>
          <p className="muted small review-keys">鍵盤：Enter 對照</p>
        </form>
      ) : q && marks && score ? (
        <div className="review-card" key={`${q.id}:${undo.length}:shown`}>
          <p>{q.translation}</p>
          {reasons.length ? <p className="quote-reasons"><span className="small muted">這句要記的是</span><ReasonTags lang={lang} quote={q} /></p> : null}
          <Result lang={lang} quote={q} marks={marks} typed={typed} />
          {typed.trim() ? (
            <p className="muted small">
              {score.pattern ? '骨架' : '原句'}的 {score.total} 個字，用對 {score.same} 個{score.near ? `，${score.near} 個差一點` : ''}{hinted ? '（看過提示）' : ''}。換個說法也可能是對的，評分自己決定。
            </p>
          ) : null}
          <div className="quote-after">
            <SourceTag quote={q} title />
            {q.note ? <p className="small">筆記：{q.note}</p> : null}
            {q.own?.length ? <p className="small">你仿寫過：<span lang={lang.code}>{q.own[0].text}</span></p> : null}
            <Link className="small-link" to={`${home}/${q.id}`}>{reasons.some((r) => r.words) ? '' : '標重點・'}骨架・仿寫 →</Link>
          </div>
          {early ? (
            <>
              <div className="review-answer"><button className="btn" onClick={cover}>再寫一次</button><Link className="btn" to={home}>回句子本</Link></div>
              <p className="muted small review-keys">這句{statusLabel(q.srs, now)}，這次是額外練習，不會改到排程。</p>
            </>
          ) : (
            <>
              <div className="review-answer">
                {GRADES.map((g) => (
                  <button key={g} className={`btn grade g${g} ${typed.trim() && g === suggested ? 'suggested' : ''}`} onClick={() => grade(g)}>
                    <small>{previews(q.srs, now)[g]}</small>
                    {GRADE_LABEL[g]}
                  </button>
                ))}
              </div>
              <p className="muted small review-keys">鍵盤：1 重來・2 困難・3 良好・4 簡單；空白鍵＝{GRADE_LABEL[suggested]}</p>
            </>
          )}
        </div>
      ) : (
        <div className="review-done">
          <h2>今天的句子練完了 🎉</h2>
          {due.nextDue ? <p>還有 {due.learningCount} 句學習中，下一句約 {formatWait(due.nextDue - now)}後回來；留在這頁會自動出現。</p> : null}
          {fresh ? (
            <p>還有 {fresh} 句沒練過（每天 {limit} 句新的）。 <button className="btn" onClick={() => setExtra((x) => ({ day: dayStart(Date.now()), n: (x.day === dayStart(Date.now()) ? x.n : 0) + NEW_PER_DAY }))}>今天多練 {NEW_PER_DAY} 句</button></p>
          ) : null}
          <p><Link to={home}>回句子本</Link></p>
        </div>
      )}
    </section>
  );
}

function Result({ lang, quote, marks, typed }: { lang: LanguageModule; quote: Quote; marks: { typed: Marked[]; text: Marked[] }; typed: string }) {
  const used = (['near', 'moved', 'off'] as const).filter((m) => [...marks.typed, ...marks.text].some((w) => w.mark === m));
  const wrote = !!typed.trim();
  return (
    <div className="quote-diff" role="status">
      {wrote ? <div><small className="muted">你寫的</small><p><Line lang={lang} words={marks.typed} /></p></div> : null}
      <div><small className="muted">原句</small><p>{wrote ? <Line lang={lang} words={marks.text} kept={whyAt(quote.marks)} /> : <QuoteText lang={lang} quote={quote} />} <SpeakButton text={quote.text} lang={lang.ttsLang} /></p></div>
      {wrote && used.length ? <p className="small quote-legend">{used.map((m) => <span key={m}><mark className={`m-${m}`}>字</mark> {MARKS[m]}</span>)}{whyAt(quote.marks).size ? <span><b className="kept">字</b> 你標起來的</span> : null}</p> : null}
      {wrote && !used.length ? <p className="verdict good">✓ 和原句一樣</p> : null}
    </div>
  );
}
