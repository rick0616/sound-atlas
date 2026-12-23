import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { clozeCard } from '../../../core/cards';
import { AutoReview, ReviewLater, useReviewLater } from '../../../components/ReviewLater';
import { SpeakButton } from '../../../components/Speak';
import { Chip, ExpandGroup, Expandable, TopicTabs, sentenceLookup, textMatches } from '../../../components/TopicKit';
import { Article, DeAddSet, DeInlineWord, DeWordChip } from '../DeWordChip';
import { headword, toEntry, type DeWord } from '../lexicon';
import { CONFUSABLES, clozeOf, splitSentenceByPieces, twinSense, type ConfusableSet } from './confusables';

interface QuizEntry {
  setIndex: number;
  itemIndex: number;
}

const ALL_ENTRIES: QuizEntry[] = CONFUSABLES.flatMap((set, setIndex) =>
  set.items.map((_, itemIndex) => ({ setIndex, itemIndex })),
);

function shuffleIndices(length: number, avoidFirst?: number): number[] {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (length > 1 && avoidFirst !== undefined && arr[0] === avoidFirst) {
    const swapIdx = 1 + Math.floor(Math.random() * (length - 1));
    [arr[0], arr[swapIdx]] = [arr[swapIdx], arr[0]];
  }
  return arr;
}

function getPool(scope: string): QuizEntry[] {
  if (scope === 'all') return ALL_ENTRIES;
  const setIndex = CONFUSABLES.findIndex((s) => s.id === scope);
  if (setIndex < 0) return ALL_ENTRIES;
  return CONFUSABLES[setIndex].items.map((_, itemIndex) => ({ setIndex, itemIndex }));
}

function RenderedSentence({
  sentence,
  pieces,
  mode,
}: {
  sentence: string;
  pieces: readonly string[];
  mode: 'bold' | 'blank';
}) {
  const tokens = splitSentenceByPieces(sentence, pieces);
  return (
    <>
      {tokens.map((tok, i) => {
        if (!tok.matched) return tok.text;
        if (mode === 'blank') {
          return (
            <span key={i} className="pattern">
              ＿＿＿
            </span>
          );
        }
        return <strong key={i}>{tok.text}</strong>;
      })}
    </>
  );
}

function BoldSentenceRow({
  lang,
  sentence,
  pieces,
  gloss,
  tag,
}: {
  lang: LanguageModule;
  sentence: string;
  pieces: readonly string[];
  gloss: string;
  tag?: string;
}) {
  return (
    <li>
      <SpeakButton text={sentence} lang={lang.ttsLang} />
      <div>
        {tag ? (
          <span className="who-tag" lang="de">
            {tag}
          </span>
        ) : null}
        <div lang={lang.code} className="sentence">
          <RenderedSentence sentence={sentence} pieces={pieces} mode="bold" />
        </div>
        <div className="muted">{gloss}</div>
      </div>
      {lang.analyze ? (
        <Link className="small-link" to={sentenceLookup(lang, sentence)}>
          看發音
        </Link>
      ) : null}
    </li>
  );
}

const matchesSet = (set: ConfusableSet, q: string) =>
  textMatches(q, [
    set.id,
    set.title,
    set.tip,
    ...set.words.flatMap((w) => [w.text, headword(w), w.gloss, w.en, w.root]),
    ...set.items.flatMap((it) => [it.sentence, it.gloss]),
  ]);

function WordLabel({ w, sense }: { w: DeWord; sense?: string }) {
  return (
    <b lang="de">
      <Article w={w} />
      {w.refl ? <span className="muted">sich </span> : null}
      {w.text}
      {sense ? <span lang="zh-Hant">（{sense}）</span> : null}
    </b>
  );
}

function ClozeQuiz({
  lang,
  scope,
  onScopeChange,
}: {
  lang: LanguageModule;
  scope: string;
  onScopeChange: (nextScope: string) => void;
}) {
  // Keep initial order deterministic (0) for SSR; subsequent cards draw from a shuffled deck.
  const [poolPos, setPoolPos] = useState(0);
  const [queue, setQueue] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [trackedScope, setTrackedScope] = useState(scope);
  const later = useReviewLater();

  if (trackedScope !== scope) {
    setTrackedScope(scope);
    setPoolPos(0);
    setQueue([]);
    setPicked(null);
  }

  const pool = getPool(scope);
  const activeEntry = pool[poolPos % pool.length];
  const currentSet = CONFUSABLES[activeEntry.setIndex];
  const currentItem = currentSet.items[activeEntry.itemIndex];
  const correctWord = currentSet.words[currentItem.answer];
  const isRight = picked === currentItem.answer;
  const draft = () => clozeCard(lang, toEntry(correctWord), clozeOf(currentSet, currentItem), currentItem.gloss);

  const selectScope = (nextScope: string) => {
    if (nextScope === scope) return;
    onScopeChange(nextScope);
    setTrackedScope(nextScope);
    setPoolPos(0);
    setQueue([]);
    setPicked(null);
  };

  const handleAnswer = (choiceIdx: number) => {
    if (picked !== null) return;
    setPicked(choiceIdx);
    later.answered(draft(), choiceIdx === currentItem.answer);
    setScore((prev) => ({
      correct: prev.correct + (choiceIdx === currentItem.answer ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  const nextQuestion = () => {
    const currentIdx = poolPos % pool.length;
    const deck = queue.length > 0 ? queue : shuffleIndices(pool.length, currentIdx);
    const [nextIdx, ...rest] = deck;
    setPoolPos(nextIdx);
    setQueue(rest);
    setPicked(null);
  };

  return (
    <div className="tool-card quiz">
      <div className="toolbar" style={{ marginTop: 0, alignItems: 'center' }}>
        <Chip
          on={scope === 'all'}
          onClick={() => selectScope('all')}
          label="全部隨機"
          sub={`${ALL_ENTRIES.length} 題`}
        />
        <label className="field inline" style={{ flex: '1 1 16rem' }}>
          <span>選擇詞組</span>
          <select
            className="voice"
            style={{ maxWidth: '100%', padding: '0.45rem 0.7rem', fontSize: '0.95rem' }}
            value={scope}
            onChange={(e) => selectScope(e.target.value)}
          >
            <option value="all">全部詞組（{CONFUSABLES.length} 組／{ALL_ENTRIES.length} 題）</option>
            {CONFUSABLES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}（{s.items.length} 題）
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="row" style={{ flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: '0.9rem' }}>
        <span className="muted small">
          本輪答對 <b>{score.correct}</b> / {score.total} 題
          {scope !== 'all' ? `（練習範圍：${currentSet.title}）` : ''}
        </span>
        <AutoReview later={later} />
        {score.total > 0 ? (
          <button
            type="button"
            className="link-button small"
            onClick={() => setScore({ correct: 0, total: 0 })}
          >
            歸零
          </button>
        ) : null}
      </div>

      <p className="sentence" lang={lang.code} style={{ fontSize: '1.25rem', lineHeight: 1.7, margin: '0.6rem 0 1rem' }}>
        <RenderedSentence sentence={currentItem.sentence} pieces={currentItem.pieces} mode="blank" />
      </p>

      <div className="chips">
        {currentSet.words.map((w, idx) => {
          const isCorrectOpt = picked !== null && idx === currentItem.answer;
          const isWrongPick = picked !== null && idx === picked && idx !== currentItem.answer;
          return (
            <button
              key={`${currentSet.id}-${idx}`}
              type="button"
              disabled={picked !== null}
              className={`chip${isCorrectOpt ? ' pitfall-good' : isWrongPick ? ' pitfall-bad' : ''}`}
              onClick={() => handleAnswer(idx)}
            >
              <WordLabel w={w} sense={twinSense(currentSet, w)} />
              {picked !== null ? <small>{w.gloss}</small> : null}
            </button>
          );
        })}
      </div>

      {picked !== null ? (
        <div style={{ marginTop: '1rem', paddingTop: '0.9rem', borderTop: '1px solid var(--line)' }}>
          <p className={`verdict ${isRight ? 'good' : 'bad'}`} style={{ margin: '0 0 0.5rem', fontWeight: 600 }}>
            {isRight ? (
              '✓ 答對了！'
            ) : (
              <>
                ✗ 答錯了，正確答案是 <span lang="de">{headword(correctWord)}</span>
              </>
            )}
          </p>

          <ul className="sentences filler-examples">
            <BoldSentenceRow
              lang={lang}
              sentence={currentItem.sentence}
              pieces={currentItem.pieces}
              gloss={currentItem.gloss}
              tag={headword(correctWord)}
            />
          </ul>

          <p className="filler-note">
            <b>怎麼分：</b>
            {currentSet.tip}
          </p>
          <ReviewLater lang={lang} later={later} draft={draft()} />

          <div className="row" style={{ flexWrap: 'wrap', justifyContent: 'space-between', marginTop: '0.85rem' }}>
            <span className="small">
              查字典與聽發音：<DeInlineWord w={correctWord} />
            </span>
            <button type="button" className="btn primary" onClick={nextQuestion}>
              下一題 →
            </button>
          </div>
        </div>
      ) : (
        <p className="muted small" style={{ marginTop: '0.85rem', marginBottom: 0 }}>
          點選最適合填入句中「＿＿＿」的詞（可分動詞拆開時會有兩個空格）。
        </p>
      )}
    </div>
  );
}

export default function ConfusablesTopic({ lang }: { lang: LanguageModule }) {
  const [, setSearchParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [quizScope, setQuizScope] = useState('all');

  const filtered = CONFUSABLES.filter((s) => matchesSet(s, q));

  const practiceSet = (id: string) => {
    setQuizScope(id);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('tab', 'quiz');
        return next;
      },
      { replace: true },
    );
  };

  return (
    <>
      <p>
        到了 B2，很多動詞單獨看都背過，一旦放在同一組裡就容易搞混（例如 <code>erhalten</code>／<code>behalten</code>／<code>enthalten</code>／<code>sich verhalten</code>）。這個專題整理了 {CONFUSABLES.length} 組最常混淆的詞，每組先抓住核心差別，再透過挖空例句直接練習判斷。
      </p>
      <div className="callout">
        <p>
          <b>怎麼用：</b>點任何單字會播放發音並開啟抽屜（含 DWDS、Duden、Verbformen 連結）；名詞依性別標色（<span className="de-art g-m">der</span> 陽性藍、<span className="de-art g-f">die</span> 陰性紅、<span className="de-art g-n">das</span> 中性綠）。構詞符號「<code>|</code>」表示可分前綴，「<code>·</code>」表示不可分或後綴邊界。切到「填空練習」分頁可以隨機刷全部 {ALL_ENTRIES.length} 題，或指定單一組練習。
        </p>
      </div>

      <TopicTabs
        tabs={[
          {
            id: 'table',
            label: `對照表（${CONFUSABLES.length}）`,
            content: (
              <>
                <div className="toolbar">
                  <label className="field inline" style={{ flex: '1 1 18rem' }}>
                    <input
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="搜尋：動詞、前綴、詞根、中文或例句"
                    />
                  </label>
                </div>
                {q.trim() ? (
                  <p className="muted small">
                    顯示 {filtered.length} / {CONFUSABLES.length} 組
                  </p>
                ) : null}

                <ExpandGroup>
                  <div className="filler-list">
                    {filtered.map((set) => {
                      const head = (
                        <>
                          <div className="filler-head">
                            <span className="filler-word" lang="de">
                              {set.title}
                            </span>
                            <div className="filler-badges">
                              <span className="badge">{set.words.length} 詞</span>
                              <span className="badge">{set.items.length} 句</span>
                            </div>
                          </div>
                          <div className="chips" style={{ marginTop: '0.55rem' }}>
                            {set.words.map((w, idx) => (
                              <DeWordChip key={`${set.id}-${idx}`} w={w} showMorph />
                            ))}
                          </div>
                          <p className="filler-note">
                            <b>怎麼分：</b>
                            {set.tip}
                          </p>
                        </>
                      );
                      return (
                        <Expandable key={set.id} className="filler" head={head} label={`例句（${set.items.length}）`}>
                          <ul className="sentences filler-examples">
                            {set.items.map((item, idx) => (
                              <BoldSentenceRow
                                key={`${set.id}-ex-${idx}`}
                                lang={lang}
                                sentence={item.sentence}
                                pieces={item.pieces}
                                gloss={item.gloss}
                                tag={headword(set.words[item.answer])}
                              />
                            ))}
                          </ul>
                          <button type="button" className="expand-toggle" onClick={() => practiceSet(set.id)}>
                            → 練習這一組
                          </button>
                          <DeAddSet words={set.words} />
                        </Expandable>
                      );
                    })}
                    {!filtered.length ? <p className="empty">找不到符合的詞組。</p> : null}
                  </div>
                </ExpandGroup>
              </>
            ),
          },
          {
            id: 'quiz',
            label: '填空練習',
            content: (
              <>
                <h2>填空練習</h2>
                <ClozeQuiz lang={lang} scope={quizScope} onScopeChange={setQuizScope} />
              </>
            ),
          },
        ]}
      />
    </>
  );
}
