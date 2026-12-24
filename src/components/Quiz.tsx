/** 填空 in the review: the question on the front of a card, its answer field, and how the answer was (core/quiz.ts). */
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { type Card } from '../core/cards';
import { checkNoun, checkText, hintsOf, kindsOf, letterHints, QUIZ_KINDS, type Question, type QuizSettings, type Verdict } from '../core/quiz';
import type { LanguageModule } from '../core/types';
import { PosTags } from './DictionaryPanel';
import { SenseTag } from './CardWord';
import { SpeakButton } from './Speak';
import { TapText } from './TapText';

/** How cards are answered: turned over, or typed, and then which questions. */
export function QuizPick({ lang, value, onChange }: { lang: LanguageModule; value: QuizSettings; onChange: (s: QuizSettings) => void }) {
  const kinds = kindsOf(lang);
  return (
    <div className="quiz-pick small" role="group" aria-label="作答方式">
      <label><input type="radio" name="quiz-on" checked={!value.on} onChange={() => onChange({ ...value, on: false })} /> 翻卡片</label>
      <label><input type="radio" name="quiz-on" checked={value.on} onChange={() => onChange({ ...value, on: true })} /> 填空</label>
      {value.on ? (
        <span className="quiz-kinds">
          {kinds.map(({ kind, label }) => {
            const on = value.kinds.includes(kind);
            const last = on && !kinds.some((k) => k.kind !== kind && value.kinds.includes(k.kind));
            return (
              <label key={kind}>
                <input type="checkbox" checked={on} disabled={last} onChange={() => onChange({ ...value, kinds: QUIZ_KINDS.map((k) => k.kind).filter((k) => (k === kind ? !on : value.kinds.includes(k))) })} /> {label}
              </label>
            );
          })}
        </span>
      ) : null}
    </div>
  );
}

/** Longest a card waits for the data its questions are made with; without it some questions are left out. */
const PATIENCE = 5000;

/** Whether what the questions need is loaded, or not worth waiting for. */
export function useQuizData(lang: LanguageModule | undefined, on: boolean): boolean {
  const load = lang?.quiz?.load;
  const [ready, setReady] = useState<unknown>();
  useEffect(() => {
    if (!on || !load) return;
    const done = () => setReady(() => load);
    const t = window.setTimeout(done, PATIENCE);
    load().then(done, done);
    return () => window.clearTimeout(t);
  }, [on, load]);
  return !on || !load || ready === load;
}

/** What was answered: `typed` is empty when the learner asked for the answer. */
export interface Answered {
  typed: string;
  verdict: Verdict;
  /** The learner asked for letters of the answer. */
  hinted?: boolean;
  /** Noun questions: which of the two parts were right. */
  article?: boolean;
  plural?: boolean;
}

/** Keeps the cursor, and a phone's keyboard, in the answer field when a button beside it is pressed. */
const keepFocus = { tabIndex: -1, onMouseDown: (e: { preventDefault(): void }) => e.preventDefault() };

/** `long`: room for a sentence; Enter still submits. */
export function TypeField({ lang, value, onChange, label, focus, long, children }: { lang: LanguageModule; value: string; onChange: (s: string) => void; label: string; focus?: boolean; long?: boolean; children?: ReactNode }) {
  const input = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const insert = (key: string) => {
    const el = input.current!;
    const [from, to] = [el.selectionStart ?? value.length, el.selectionEnd ?? value.length];
    onChange(value.slice(0, from) + key + value.slice(to));
    el.focus();
    requestAnimationFrame(() => el.setSelectionRange(from + key.length, from + key.length));
  };
  const field = {
    ref: input, value, lang: lang.code, 'aria-label': label, placeholder: label, autoFocus: focus,
    autoComplete: 'off', autoCapitalize: 'none', autoCorrect: 'off', spellCheck: false, enterKeyHint: 'done',
  } as const;
  return (
    <div className={`quiz-field ${long ? 'long' : ''}`}>
      {long ? (
        <textarea
          {...field} rows={3} onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }}
        />
      ) : <input {...field} onChange={(e) => onChange(e.target.value)} />}
      {lang.quiz?.keys || children ? (
        <span className="quiz-keys">
          {lang.quiz?.keys?.map((k) => <button key={k} type="button" className="btn" {...keepFocus} onClick={() => insert(k)}>{k}</button>)}
          {children}
        </span>
      ) : null}
    </div>
  );
}

function Hints({ lang, card, answer, big }: { lang: LanguageModule; card: Card; answer: string; big?: boolean }) {
  const h = hintsOf(lang, card, answer);
  return (
    <>
      {h.meaning ? <p className={big ? 'quiz-meaning' : ''}>{h.meaning}</p> : null}
      {h.en ? <p className="en" lang="en">{h.en}</p> : null}
      {h.definition ? <p className="muted" lang={lang.code}>{h.definition}</p> : null}
    </>
  );
}

/** A question with its answer field. Enter checks; an empty answer shows the solution. */
export function QuizFront({ lang, card, question: q, onAnswer }: { lang: LanguageModule; card: Card; question: Question; onAnswer: (a: Answered) => void }) {
  const [typed, setTyped] = useState('');
  const [article, setArticle] = useState('');
  // Letters of the answer: a new card starts with the first one, more on request.
  const letters = useMemo(() => (q.kind === 'noun' ? [] : letterHints(lang, card, q.answer)), [q]);
  const [more, setMore] = useState(0);
  const given = Math.min((card.srs ? 0 : 1) + more, letters.length);
  const pattern = given ? letters[given - 1] : '';
  const hint = letters.length ? (
    <button type="button" className="btn" {...keepFocus} disabled={given >= letters.length} onClick={() => setMore(more + 1)}>{given ? '再給一點' : '提示'}</button>
  ) : null;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (q.kind !== 'noun') return onAnswer({ typed: typed.trim(), verdict: checkText(lang, typed, q.answer, card), hinted: more > 0 });
    const blank = !article && !typed.trim();
    onAnswer({ typed: blank ? '' : `${article || '？'}, ${typed.trim() || '無複數'}`, ...(blank ? { verdict: 'wrong', article: false, plural: false } : checkNoun(lang, { article, plural: typed }, q.forms)) });
  };
  const empty = !typed.trim() && !article;
  const tags = card.pos || card.sense ? <div>{card.pos ? <PosTags pos={card.pos} /> : null} <SenseTag card={card} /></div> : null;
  return (
    <form className="quiz-form" onSubmit={submit}>
      <p className="quiz-ask muted small">{QUIZ_KINDS.find((k) => k.kind === q.kind)!.ask}</p>
      {q.kind === 'cloze' ? (
        <>
          {/* The answer field keeps the cursor when a word is tapped. */}
          <p className="review-sentence" lang={lang.code} onMouseDown={(e) => e.preventDefault()}>
            <TapText
              lang={lang} text={q.parts.join(q.answer)} parts={q.parts} word={q.answer}
              blank={<b className={`quiz-blank ${pattern ? 'letters' : ''}`} aria-label="空格">{typed + [...pattern].slice([...typed].length).join('') || '　　　'}</b>}
            />
          </p>
          {q.translation ? <p>{q.translation}</p> : null}
          <div className="quiz-hints">{tags}<Hints lang={lang} card={card} answer={q.answer} /></div>
          <TypeField lang={lang} value={typed} onChange={setTyped} label="缺的字" focus>{hint}</TypeField>
        </>
      ) : q.kind === 'recall' ? (
        <>
          <Hints lang={lang} card={card} answer={q.answer} big />
          {tags}
          {pattern ? <p className="quiz-letters letters" lang={lang.code} aria-label="提示">{pattern}</p> : null}
          <TypeField lang={lang} value={typed} onChange={setTyped} label={`用${lang.name}寫`} focus>{hint}</TypeField>
        </>
      ) : (
        <>
          <div className="review-word"><span lang={lang.code}>{q.forms.text}</span><SpeakButton text={q.forms.text} lang={lang.ttsLang} /></div>
          <Hints lang={lang} card={card} answer="" />
          <div className="quiz-articles" role="radiogroup" aria-label="冠詞">
            {['der', 'die', 'das'].map((a, k) => (
              <label key={a} className={`chip ${article === a ? 'on' : ''}`}><input type="radio" name="article" value={a} checked={article === a} autoFocus={!k} onChange={() => setArticle(a)} /><b lang="de">{a}</b></label>
            ))}
          </div>
          <TypeField lang={lang} value={typed} onChange={setTyped} label="複數（沒有就留空）" />
        </>
      )}
      <div className="review-answer"><button className={`btn show-answer ${empty ? '' : 'primary'}`}>{empty ? '不知道，看答案' : '檢查'}</button></div>
    </form>
  );
}

const SAYS: Record<Verdict, string> = { right: '✓ 答對了', close: '△ 差一點', wrong: '✗ 不對' };

/** How the answer was, beside the right one. */
export function QuizResult({ lang, question: q, answered: a }: { lang: LanguageModule; question: Question; answered: Answered }) {
  const mark = (ok?: boolean) => (ok ? 'pitfall-good' : 'pitfall-bad');
  return (
    <div className="quiz-result" role="status">
      <p className={`verdict ${a.verdict === 'right' ? 'good' : 'bad'}`}>{a.typed ? SAYS[a.verdict] : '答案'}{a.typed && a.hinted && a.verdict === 'right' ? '（用了提示）' : ''}{a.typed && a.verdict !== 'right' ? <span className="muted">　你寫的：<span lang={lang.code}>{a.typed}</span></span> : null}</p>
      <p className="quiz-solution" lang={lang.code}>
        {q.kind === 'noun' ? (
          <>
            <b className={mark(a.article)}>{q.forms.articles.join('／')}</b> {q.forms.text}, <b className={mark(a.plural)}>{q.forms.plurals.map((p) => p || '無複數').join('／')}</b>
          </>
        ) : q.answer}
      </p>
    </div>
  );
}
