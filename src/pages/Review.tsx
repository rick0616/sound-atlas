import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { cardFront, cardSentence, getNewPerDay, reviewCard, setProgress, useCardPos, useCards, type Card } from '../core/cards';
import { CardMemo } from '../components/CardMemo';
import { CardEnglish, CardLink, CardOrigin, NoCards, SenseTag } from '../components/CardWord';
import { PosTags } from '../components/DictionaryPanel';
import { CardSource } from '../components/QuoteBits';
import { Headword } from '../components/Headword';
import { useScope } from '../components/Topics';
import { QuizFront, QuizPick, QuizResult, useQuizData, type Answered } from '../components/Quiz';
import { cut, loadQuiz, questionFor, saveQuiz, suggest, type QuizSettings } from '../core/quiz';
import { dayStart, formatWait, GRADE_LABEL, previews, queue, type Grade, type Srs } from '../core/srs';
import { speakIfVoice, stopSpeaking } from '../core/tts';
import { SpeakButton } from '../components/Speak';
import { TapText } from '../components/TapText';
import { useCloseWordPanel } from '../components/WordPanel';
import type { LanguageModule } from '../core/types';
import { useLang } from './useLang';

const SPEAK_KEY = 'sound-atlas:review-speak';
const GRADES: Grade[] = [1, 2, 3, 4];

/** The card's sentence with the clicked form in bold, or `form`: the one just asked for. Its words can be tapped, the card's own once `shown`. */
function Sentence({ lang, card, form, shown }: { lang: LanguageModule; card: Card; form?: string; shown: boolean }) {
  const s = cardSentence(card);
  if (!s) return null;
  const word = form && s.text.includes(form) ? form : s.word;
  const parts = word ? cut(s.text, word) ?? s.text.split(word) : null;
  return (
    <p className="review-sentence" lang={lang.code}>
      <TapText lang={lang} text={s.text} translation={s.translation} source={card.source} parts={parts} word={word} locked={!shown} />
    </p>
  );
}

/**
 * Study the language's cards in the browser: front, 顯示答案 or an answer typed
 * (填空), then 重來 / 困難 / 良好 / 簡單. `?topic=` keeps to the cards of one topic, `?article=` to those of one article.
 */
export default function Review() {
  // Another language is another session: its own answers to undo, and no card left open.
  return <Session key={useLang()?.code} />;
}

function Session() {
  const lang = useLang();
  const cards = useCards(lang?.code);
  const [now, setNow] = useState(() => Date.now());
  const [shown, setShown] = useState(false);
  // Extra new cards asked for today (「今天多學 10 張」), reset when the study day changes.
  const [extra, setExtra] = useState({ day: dayStart(Date.now()), n: 0 });
  const [undo, setUndo] = useState<{ id: string; srs?: Srs }[]>([]);
  // A card brought back by undo is shown before the queue.
  const [pinned, setPinned] = useState<string>();
  const [autoSpeak, setAutoSpeak] = useState(() => localStorage.getItem(SPEAK_KEY) === '1');
  const [settings, setSettings] = useState(loadQuiz);
  const [answered, setAnswered] = useState<Answered>();
  useCardPos(lang, cards);
  const ready = useQuizData(lang, settings.on);
  const { topics, articles, article, name, some, choose, known } = useScope(lang, cards);

  const limit = (lang ? getNewPerDay(lang.code) : 20) + (extra.day === dayStart(now) ? extra.n : 0);
  const q = queue(cards, now, limit, some);
  const card = cards.find((c) => c.id === pinned) ?? q.next;
  const fresh = some.filter((c) => !c.srs).length;
  // Asked once per showing: what is loaded or edited meanwhile does not change the question under the reader.
  const question = useMemo(() => (lang && card && ready ? questionFor(lang, card, settings) : undefined), [lang, card?.id, undo.length, settings, ready]);
  const suggested = question && answered ? suggest(answered) : 3;
  // A question must not say its own answer.
  const say = !card || (!shown && (!ready || (question && question.kind !== 'noun'))) ? '' : !shown && question?.kind === 'noun' ? question.forms.text : cardFront(card);

  // Nothing to show: look again every 10 s, so a learning card comes back by itself.
  // While a card is up, time only moves on an answer, so the card never swaps under the reader.
  useEffect(() => {
    if (card) return;
    const t = window.setInterval(() => setNow(Date.now()), 10_000);
    return () => window.clearInterval(t);
  }, [card]);

  useEffect(() => {
    if (say && autoSpeak && lang) speakIfVoice(say, lang.ttsLang);
    return () => stopSpeaking();
  }, [say, card?.id, undo.length, autoSpeak, lang]);

  // A word looked up on one side of a card does not stay over the next.
  const closePanel = useCloseWordPanel();
  useEffect(closePanel, [closePanel, card?.id, undo.length, shown]);

  const cover = () => {
    setShown(false);
    setAnswered(undefined);
  };

  const grade = (g: Grade) => {
    if (!card) return;
    const t = Date.now();
    const prev = reviewCard(card, g, t);
    setUndo((u) => [...u.slice(-49), { id: card.id, srs: prev }]);
    setPinned(undefined);
    cover();
    setNow(t);
  };
  const back = () => {
    const last = undo[undo.length - 1];
    if (!last) return;
    setProgress(last.id, last.srs);
    setUndo((u) => u.slice(0, -1));
    setPinned(last.id);
    cover();
  };
  const change = (s: QuizSettings) => {
    setSettings(s);
    saveQuiz(s);
    cover();
  };

  // Keys as in Anki: Space / Enter shows the answer, then 1–4 answer (Space / Enter = 良好, or what the typed answer suggests); Ctrl+Z or U undoes.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e) => {
    const el = e.target as HTMLElement;
    if (el.closest('input, textarea, select, [contenteditable]') || e.altKey || e.repeat) return;
    if ((e.key === 'z' && (e.ctrlKey || e.metaKey)) || (e.key === 'u' && !e.ctrlKey && !e.metaKey)) {
      e.preventDefault();
      back();
      return;
    }
    if (e.ctrlKey || e.metaKey || !card) return;
    // A focused button handles its own Space / Enter.
    if ((e.key === ' ' || e.key === 'Enter') && el.closest('button, a')) return;
    if (!shown) {
      if (question || !ready) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setShown(true);
      }
      return;
    }
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      grade(suggested);
    } else if (/^[1-4]$/.test(e.key)) {
      // Or it would be typed into the next card's answer field.
      e.preventDefault();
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

      {cards.length ? (
        <details className="review-options">
          {/* The title of an article often has the word that is asked: it is not shown here. */}
          <summary className="small">作答：{settings.on ? '填空' : '翻卡片'}{article ? '・只複習一篇文章' : topics.list.length || articles.list.length ? `・主題：${name ?? '全部'}` : ''}</summary>
          <QuizPick lang={lang} value={settings} onChange={change} />
          {topics.list.length || articles.list.length ? (
            <label className="small">
              {articles.list.length ? '主題或文章' : '主題'}{' '}
              <select
                value={name ? `${article ? 'article' : 'topic'}:${name}` : ''}
                onChange={(e) => { const [, by, to] = /^(topic|article):(.*)$/s.exec(e.target.value) ?? []; choose(by ? { [by]: to } : {}); setPinned(undefined); cover(); }}
              >
                <option value="">全部（{cards.length}）</option>
                {name && !known ? <option value={`${article ? 'article' : 'topic'}:${name}`}>{name}</option> : null}
                {([['topic', '主題', topics], ['article', '文章', articles]] as const).map(([by, label, { list }]) => (list.length ? (
                  <optgroup key={by} label={label}>{list.map((t) => <option key={t.topic} value={`${by}:${t.topic}`}>{t.topic}（{t.count}）</option>)}</optgroup>
                ) : null))}
              </select>
            </label>
          ) : null}
        </details>
      ) : null}

      {!cards.length ? (
        <NoCards lang={lang} />
      ) : card && !ready ? (
        <p className="muted review-done" role="status">準備題目…</p>
      ) : card && question && !shown ? (
        <div className="review-card" key={`${card.id}:${undo.length}:${question.kind}`}>
          <QuizFront lang={lang} card={card} question={question} onAnswer={(a) => { setAnswered(a); setShown(true); }} />
          <p className="muted small review-keys">鍵盤：Enter 檢查</p>
        </div>
      ) : card ? (
        <div className="review-card" key={`${card.id}:${undo.length}`}>
          {question && answered ? <QuizResult lang={lang} question={question} answered={answered} /> : null}
          <div className="review-front">
            <div className="review-word">
              <Headword text={cardFront(card)} lang={lang.code} />
              <SpeakButton text={cardFront(card)} lang={lang.ttsLang} />
            </div>
            {card.pos || card.sense ? <div>{card.pos ? <PosTags pos={card.pos} /> : null} <SenseTag card={card} /></div> : null}
            <Sentence lang={lang} card={card} shown={shown} form={question?.kind === 'cloze' ? question.answer : undefined} />
          </div>

          {shown ? (
            <div className="review-back">
              <div className="row">
                {card.pron ? <span className="chip-pron">[{card.pron}]</span> : null}
                {card.roman && card.roman !== card.pron ? <span className="muted">{card.roman}</span> : null}
                {card.writing ? <span className="hj" lang={lang.code}>{card.writing}</span> : null}
              </div>
              <p className="review-meaning">{card.meaning || <span className="muted">（還沒寫意思，可到單字卡頁補上）</span>}</p>
              <CardEnglish lang={lang} card={card} />
              <CardOrigin lang={lang} card={card} />
              {card.definition ? <div className="small" lang={lang.code}>{card.definition}</div> : null}
              <CardMemo card={card} />
              {card.related.length ? <div className="muted small">聯想：{card.related.join('、')}</div> : null}
              {cardSentence(card)?.translation ? <div className="small">{cardSentence(card)?.translation}</div> : null}
              <CardSource card={card} />
              <CardLink className="small" lang={lang} card={card}>查詢這個字 →</CardLink>
            </div>
          ) : null}

          <div className="review-answer">
            {shown ? (
              GRADES.map((g) => (
                <button key={g} className={`btn grade g${g} ${answered && g === suggested ? 'suggested' : ''}`} onClick={() => grade(g)}>
                  <small>{previews(card.srs, now)[g]}</small>
                  {GRADE_LABEL[g]}
                </button>
              ))
            ) : (
              <button className="btn primary show-answer" onClick={() => setShown(true)}>顯示答案</button>
            )}
          </div>
          <p className="muted small review-keys">{shown ? `鍵盤：1 重來・2 困難・3 良好・4 簡單；空白鍵＝${GRADE_LABEL[suggested]}` : `${settings.on ? '這張卡出不了你勾選的題型，所以用翻的。' : ''}鍵盤：空白鍵或 Enter 顯示答案`}</p>
        </div>
      ) : (
        <div className="review-done">
          <h2>{name ? `「${name}」今天複習完了 🎉` : '今天的卡片複習完了 🎉'}</h2>
          {name ? <p><button className="btn" onClick={() => choose()}>複習全部卡片</button></p> : null}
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
