import { useState } from 'react';
import { CategoryChips } from '../../../components/TopicKit';
import { SpeakButton } from '../../../components/Speak';
import {
  WA_GA_CATEGORY_LABEL,
  WA_GA_QUESTIONS,
  fullSentence,
  type WaGaAnswer,
  type WaGaCategory,
} from './waGa';

const OPTIONS: WaGaAnswer[] = ['は', 'が'];

export default function WaGaTool() {
  const [category, setCategory] = useState<WaGaCategory | null>(null);
  const [picked, setPicked] = useState<Record<string, WaGaAnswer>>({});

  const list = category ? WA_GA_QUESTIONS.filter((q) => q.category === category) : WA_GA_QUESTIONS;
  const answeredList = list.filter((q) => picked[q.id] !== undefined);
  const correctCount = answeredList.filter((q) => picked[q.id] === q.answer).length;

  return (
    <div className="tool">
      <CategoryChips
        items={WA_GA_QUESTIONS}
        of={(q) => q.category}
        labels={WA_GA_CATEGORY_LABEL}
        value={category}
        onChange={setCategory}
        style={{ marginBottom: '0.6rem' }}
      />

      {category ? <p className="muted small">{WA_GA_CATEGORY_LABEL[category].desc}</p> : null}

      {answeredList.length > 0 ? (
        <div className="row" style={{ marginBottom: '0.6rem' }}>
          <span className="muted small">
            已答 {answeredList.length}／{list.length} 題（答對 {correctCount} 題）
          </span>
          <button
            type="button"
            className="link-btn small"
            onClick={() =>
              setPicked((prev) => {
                const next = { ...prev };
                for (const q of list) delete next[q.id];
                return next;
              })
            }
          >
            重做{category ? '這類' : ''}
          </button>
        </div>
      ) : null}

      <div className="pitfall-list">
        {list.map((q) => {
          const ans = picked[q.id];
          const ok = ans === q.answer;
          return (
            <div key={q.id} className="pitfall">
              <div>
                <span className="who-tag">{WA_GA_CATEGORY_LABEL[q.category].title}</span>{' '}
                <span className="muted small">{q.context}</span>
              </div>

              <div className="row" style={{ marginTop: '0.35rem', flexWrap: 'wrap' }}>
                <div className="sentence" lang="ja">
                  {q.before}
                  <span className="pattern" style={{ margin: '0 0.2em' }}>
                    {ans ? q.answer : '　'}
                  </span>
                  {q.after}
                </div>
                {ans ? <SpeakButton text={fullSentence(q)} lang="ja-JP" /> : null}
              </div>

              <div className="muted small" style={{ marginTop: '0.2rem' }}>
                {q.gloss}
              </div>

              <div className="row" style={{ marginTop: '0.55rem' }}>
                {OPTIONS.map((opt) => {
                  const chosen = ans === opt;
                  let cls = 'btn';
                  if (chosen) cls += opt === q.answer ? ' primary' : ' danger';
                  return (
                    <button
                      key={opt}
                      type="button"
                      className={cls}
                      aria-pressed={chosen}
                      onClick={() => setPicked((prev) => ({ ...prev, [q.id]: opt }))}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {ans ? (
                <div style={{ marginTop: '0.6rem' }}>
                  <p className={ok ? 'verdict good' : 'verdict bad'} style={{ margin: '0 0 0.3rem' }}>
                    {ok ? `✓ 正確！這裡用「${q.answer}」。` : `✗ 這裡應該用「${q.answer}」（你選了「${ans}」）。`}
                  </p>
                  <p style={{ margin: '0 0 0.45rem' }}>{q.reason}</p>
                  <div className="dialect-meta">
                    <div className="row" style={{ flexWrap: 'wrap' }}>
                      <span className={q.koMatch ? 'badge ok' : 'badge warn'} style={{ marginLeft: 0 }}>
                        {q.koMatch ? '韓語一致' : '韓語不同'}
                      </span>
                      <SpeakButton text={q.ko} lang="ko-KR" />
                      <span lang="ko">{q.ko}</span>
                    </div>
                    <div className="muted small" style={{ marginTop: '0.25rem' }}>
                      {q.koNote}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
