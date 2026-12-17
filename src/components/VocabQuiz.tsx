import { useMemo, useState } from 'react';
import type { LanguageModule, VocabWord } from '../core/types';
import { speak } from '../core/tts';
import { SpeakButton } from './Speak';

/** Every single-character reading the vocab page teaches: 學 → {학}, 料 → {료, 요}. */
export function charReadings(lang: LanguageModule): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>();
  const add = (c: string, r: string) => {
    if (!map.has(c)) map.set(c, new Set());
    map.get(c)!.add(r);
  };
  for (const s of lang.vocab) {
    for (const g of s.groups ?? []) {
      for (const tok of `${g.pairs ?? ''} ${g.except ?? ''}`.split(/\s+/).filter(Boolean)) {
        const [h, ...rest] = [...tok];
        add(h, rest.join(''));
      }
      for (const wd of g.words ?? []) {
        if (!wd.hanja || wd.mixed) continue;
        const hs = [...wd.hanja];
        const ks = segments(wd);
        if (hs.length === ks.length) hs.forEach((h, k) => add(h, ks[k]));
      }
    }
  }
  return map;
}

/** Per-漢字 readings: the ・-separated `reading`, else one syllable per character of `text`. */
export const segments = (wd: VocabWord): string[] => (wd.reading ? wd.reading.split('・') : [...wd.text]);

/** What the learner types: the kana reading if there is one, else the word itself. */
export const answerOf = (wd: VocabWord): string => (wd.reading ? wd.reading.replace(/・/g, '') : wd.text);

/** Pure 漢字詞 on the page (one 漢字 per syllable), deduplicated. */
export function quizPool(lang: LanguageModule): VocabWord[] {
  const seen = new Map<string, VocabWord>();
  for (const s of lang.vocab) {
    for (const g of s.groups ?? []) {
      for (const wd of g.words ?? []) {
        if (wd.hanja && !wd.mixed && [...wd.hanja].length === segments(wd).length && !seen.has(wd.text)) {
          seen.set(wd.text, wd);
        }
      }
    }
  }
  return [...seen.values()];
}

/** Ignore spaces and ・, and treat katakana as hiragana. */
const norm = (s: string) =>
  s.replace(/[\s・]+/g, '').replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

export function VocabQuiz({ lang }: { lang: LanguageModule }) {
  const pool = useMemo(() => quizPool(lang), [lang]);
  const readings = useMemo(() => charReadings(lang), [lang]);
  const [idx, setIdx] = useState(() => Math.floor(Math.random() * Math.max(pool.length, 1)));
  const [guess, setGuess] = useState('');
  const [shown, setShown] = useState(false);
  const [hint, setHint] = useState(false);
  const [score, setScore] = useState({ right: 0, total: 0 });
  if (!pool.length) return null;
  const q = pool[idx % pool.length];

  const reveal = () => {
    if (shown) return;
    setShown(true);
    const right = norm(guess) === norm(answerOf(q));
    setScore((s) => ({ right: s.right + (right ? 1 : 0), total: s.total + 1 }));
    speak(q.text, lang.ttsLang);
  };
  const next = () => {
    let n = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && n === idx % pool.length) n = (n + 1) % pool.length;
    setIdx(n);
    setGuess('');
    setShown(false);
    setHint(false);
  };
  const correct = shown && norm(guess) === norm(answerOf(q));

  return (
    <div className="tool-card quiz">
      <div className="quiz-q">
        <span className="quiz-hanja">{q.hanja}</span>
        {q.gloss ? <span className="muted">意思：{q.gloss}</span> : null}
      </div>
      <form
        className="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (shown) next();
          else reveal();
        }}
      >
        <input value={guess} onChange={(e) => setGuess(e.target.value)} placeholder={`用${lang.name}猜猜看${lang.code === 'ja' ? '（打平假名）' : ''}（可以留空直接看答案）`} disabled={shown} lang={lang.code} />
        <button type="submit">{shown ? '下一題' : '看答案'}</button>
      </form>
      {!shown ? (
        <button type="button" className="speak" onClick={() => setHint(true)} disabled={hint}>💡 提示</button>
      ) : null}
      {hint || shown ? (
        <p className="quiz-hint">
          {[...(q.hanja ?? '')].map((c, k) => {
            const rs = [...(readings.get(c) ?? [])];
            return (
              <span key={k} className="pair static">
                <span className="pair-h">{c}</span>
                <span className="pair-k">{rs.length ? rs.join('／') : '？'}</span>
              </span>
            );
          })}
        </p>
      ) : null}
      {shown ? (
        <div className={`quiz-answer ${correct ? 'good' : guess ? 'bad' : ''}`}>
          <b lang={lang.code}>{q.text}</b>
          {q.reading ? <span className="chip-pron">[{answerOf(q)}]</span> : null}
          <SpeakButton text={q.text} lang={lang.ttsLang} />
          <span>{correct ? '答對了！' : guess ? `你寫的是 ${guess}` : ''}</span>
        </div>
      ) : null}
      <p className="muted small">答對 {score.right} / {score.total}　題庫 {pool.length} 個詞</p>
    </div>
  );
}
