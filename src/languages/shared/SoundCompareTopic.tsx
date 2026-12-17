import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../core/types';
import { getLanguage } from '../../core/registry';
import { decompose } from '../ko/hangul';
import { SpeakButton } from '../../components/Speak';
import { InlineWord } from '../../components/WordChip';
import { CategoryChips, Chip, textMatches, TopicTabs, WordWithPron } from '../../components/TopicKit';
import {
  buildQuizQuestion,
  CONTRASTS,
  FINALS,
  getFinalMapping,
  GO_KAN_DUALS,
  INITIAL_HINTS,
  KIND_LABEL,
  PAIRS,
  SOKUON_COMPOUNDS,
  type ContrastKind,
  type QuizQuestion,
  type SinoPair,
  type SoundContrast,
} from './soundCompare';

const KIND_BADGE: Record<ContrastKind, string> = {
  shared: 'k-same',
  'ja-only': 'k-sense',
  'ko-only': 'k-form',
  dialect: 'fc-pause',
};

const REGULAR_PAIRS = PAIRS.filter((p) => !p.exception);

function createSeededRand(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

const matchesContrast = (item: SoundContrast, q: string) =>
  textMatches(q, [
    item.title,
    item.body,
    ...(item.ja?.flatMap((x) => [x.text, x.kana, x.gloss]) ?? []),
    ...(item.ko?.flatMap((x) => [x.text, x.gloss]) ?? []),
  ]);

function ContrastCard({
  item,
  ja,
  ko,
}: {
  item: SoundContrast;
  ja: LanguageModule | undefined;
  ko: LanguageModule | undefined;
}) {
  const jaRuleObj = item.jaRule ? ja?.rules.find((r) => r.id === item.jaRule) : undefined;
  const koRuleObj = item.koRule ? ko?.rules.find((r) => r.id === item.koRule) : undefined;

  return (
    <div className="idiom">
      <div className="idiom-head">
        <span className={`kind-badge ${KIND_BADGE[item.kind]}`}>{KIND_LABEL[item.kind].title}</span>
        <b>{item.title}</b>
      </div>

      <p>{item.body}</p>

      <div className="vs">
        <div className="redup-card">
          <small className="muted">日語例詞</small>
          {item.ja?.length ? (
            item.ja.map((ex) => (
              <div key={`${ex.text}-${ex.kana}`} className="redup-pair" lang="ja">
                {ja ? (
                  <InlineWord
                    lang={ja}
                    text={ex.kana}
                    gloss={ex.text === ex.kana ? ex.gloss : `${ex.text}（${ex.kana}）｜${ex.gloss}`}
                    label={ex.text}
                  />
                ) : (
                  ex.text
                )}
                {ex.text !== ex.kana ? <small className="muted"> {ex.kana}</small> : null}
                <small className="muted">（{ex.gloss}）</small>
              </div>
            ))
          ) : (
            <div className="muted small">—</div>
          )}
        </div>

        <div className="redup-card">
          <small className="muted">韓語例詞</small>
          {item.ko?.length ? (
            item.ko.map((ex) => (
              <div key={ex.text} className="redup-pair" lang="ko">
                {ko ? <WordWithPron lang={ko} text={ex.text} gloss={ex.gloss} /> : ex.text}
                <small className="muted">（{ex.gloss}）</small>
              </div>
            ))
          ) : (
            <div className="muted small">—</div>
          )}
        </div>
      </div>

      {item.jaRule || item.koRule || item.topicLink ? (
        <div className="row" style={{ flexWrap: 'wrap', marginTop: '0.6rem' }}>
          {item.jaRule ? (
            <Link className="rule-tag" to={`/ja/rules/${item.jaRule}`}>
              日文規則：{jaRuleObj?.name ?? item.jaRule}
            </Link>
          ) : null}
          {item.koRule ? (
            <Link className="rule-tag" to={`/ko/rules/${item.koRule}`}>
              韓文規則：{koRuleObj?.name ?? item.koRule}
            </Link>
          ) : null}
          {item.topicLink ? (
            <Link className="small-link" to={item.topicLink.to}>
              {item.topicLink.label} →
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function SinoGuessQuiz({
  ja,
  ko,
}: {
  ja: LanguageModule | undefined;
  ko: LanguageModule | undefined;
}) {
  const [mode, setMode] = useState<'regular' | 'all'>('regular');
  const [state, setState] = useState<{ index: number; question: QuizQuestion }>(() => ({
    index: 0,
    question: buildQuizQuestion(REGULAR_PAIRS[0], PAIRS, createSeededRand(1)),
  }));
  const [selected, setSelected] = useState<string | null>(null);
  const [stats, setStats] = useState({ answered: 0, correct: 0 });

  const pool = mode === 'regular' ? REGULAR_PAIRS : PAIRS;
  const { question } = state;
  const { pair, options, rule } = question;
  const answered = selected !== null;
  const isCorrect = selected === pair.ja;

  const pickQuestion = (targetMode: 'regular' | 'all', avoidIdx?: number) => {
    const activePool = targetMode === 'regular' ? REGULAR_PAIRS : PAIRS;
    let nextIdx = Math.floor(Math.random() * activePool.length);
    if (activePool.length > 1 && avoidIdx !== undefined && nextIdx === avoidIdx) {
      nextIdx = (nextIdx + 1) % activePool.length;
    }
    setState({
      index: nextIdx,
      question: buildQuizQuestion(activePool[nextIdx], PAIRS, Math.random),
    });
    setSelected(null);
  };

  const switchMode = (nextMode: 'regular' | 'all') => {
    if (nextMode === mode) return;
    setMode(nextMode);
    pickQuestion(nextMode);
  };

  const handleSelect = (opt: string) => {
    if (answered) return;
    setSelected(opt);
    setStats((prev) => ({
      answered: prev.answered + 1,
      correct: prev.correct + (opt === pair.ja ? 1 : 0),
    }));
  };

  const pairHanjaLabel = pair.jaKanji ? `${pair.hanja}（日字體 ${pair.jaKanji}）` : pair.hanja;

  return (
    <div className="tool-card quiz">
      <div className="chips" style={{ marginBottom: '0.85rem' }}>
        <Chip
          on={mode === 'regular'}
          onClick={() => switchMode('regular')}
          label="規則題"
          sub={`${REGULAR_PAIRS.length} 字`}
        />
        <Chip
          on={mode === 'all'}
          onClick={() => switchMode('all')}
          label="含例外"
          sub={`${PAIRS.length} 字`}
        />
      </div>

      <div className="quiz-q">
        <span className="quiz-hanja" lang="ko">{pair.ko}</span>
        <SpeakButton text={pair.ko} lang="ko-KR" label="聽韓文" />
        <span className="big">{pairHanjaLabel}</span>
        <span className="muted">（{pair.gloss}）</span>
      </div>

      <p className="muted small" style={{ marginTop: 0 }}>
        看韓文漢字音「{pair.ko}」的收音，猜這個字最常用的日文音讀（第 {state.index + 1} / {pool.length} 題
        {stats.answered > 0 ? `｜已答 ${stats.answered} 題・答對 ${stats.correct} 題` : ''}）：
      </p>

      <div className="vs" style={{ marginTop: '0.6rem' }}>
        {options.map((opt) => {
          const isAnswerOpt = opt === pair.ja;
          const isPickedOpt = opt === selected;
          let mark = '';
          if (answered) {
            if (isAnswerOpt) mark = ' ✓';
            else if (isPickedOpt) mark = ' ✗';
          }
          return (
            <button
              key={opt}
              type="button"
              className={`chip ${answered && isAnswerOpt ? 'on' : ''}`}
              onClick={() => handleSelect(opt)}
              disabled={answered}
              lang="ja"
            >
              <b>
                {opt}
                {mark}
              </b>
              {answered && isAnswerOpt ? <small>正確答案</small> : null}
              {answered && isPickedOpt && !isAnswerOpt ? <small>你的選擇</small> : null}
            </button>
          );
        })}
      </div>

      <div className="row" style={{ flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.8rem' }}>
        <button type="button" className="btn" onClick={() => pickQuestion(mode, state.index)}>
          隨機換題
        </button>
      </div>

      {answered ? (
        <div style={{ marginTop: '0.9rem', paddingTop: '0.8rem', borderTop: '1px solid var(--line)' }}>
          <div className={isCorrect ? 'quiz-answer good' : 'quiz-answer'}>
            <span className={isCorrect ? undefined : 'pitfall-bad'}>
              {isCorrect ? '答對了！' : `再試試：正確音讀是 ${pair.ja}`}
            </span>
            <span>
              {ko ? (
                <InlineWord lang={ko} text={pair.ko} gloss={`${pair.hanja}｜${pair.gloss}`} />
              ) : (
                pair.ko
              )}
              {' → '}
              {ja ? (
                <InlineWord
                  lang={ja}
                  text={pair.ja}
                  gloss={`${pair.jaKanji ?? pair.hanja}（${pair.ja}）｜${pair.gloss}`}
                />
              ) : (
                pair.ja
              )}
              {pair.jaAlt ? (
                <small className="muted">（另讀 {pair.jaAlt}）</small>
              ) : null}
            </span>
          </div>

          <div className="callout">
            <p>
              <b>對應的收音規則：</b>韓文收音「{rule.label}」（{rule.mcCoda}）→ 日文音讀結尾「{rule.jaLabel}」
            </p>
            <p className="muted small">{rule.note}</p>
          </div>

          {pair.exception ? (
            <div className="scenario-caution">
              <b>例外說明：</b>
              {pair.exception}
            </div>
          ) : null}

          <div className="row" style={{ marginTop: '0.7rem' }}>
            <button type="button" className="btn primary" onClick={() => pickQuestion(mode, state.index)}>
              下一題 →
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function PairChip({
  pair,
  ja,
  ko,
}: {
  pair: SinoPair;
  ja: LanguageModule | undefined;
  ko: LanguageModule | undefined;
}) {
  return (
    <span className="guide-pill">
      <b>{pair.hanja}</b>
      {pair.jaKanji ? <small className="muted">/{pair.jaKanji}</small> : null}{' '}
      <span lang="ko">
        {ko ? (
          <InlineWord lang={ko} text={pair.ko} gloss={`${pair.hanja}｜${pair.gloss}`} />
        ) : (
          pair.ko
        )}
      </span>{' '}
      <span lang="ja">
        {ja ? (
          <InlineWord
            lang={ja}
            text={pair.ja}
            gloss={`${pair.jaKanji ?? pair.hanja}（${pair.ja}）｜${pair.gloss}`}
          />
        ) : (
          pair.ja
        )}
        {pair.jaAlt ? (
          <>
            ／
            {ja ? (
              <InlineWord
                lang={ja}
                text={pair.jaAlt}
                gloss={`${pair.jaKanji ?? pair.hanja}（${pair.jaAlt}）｜${pair.gloss}`}
              />
            ) : (
              pair.jaAlt
            )}
          </>
        ) : null}
      </span>
    </span>
  );
}

export default function SoundCompareTopic({ lang }: { lang: LanguageModule }) {
  const ja = lang.code === 'ja' ? lang : getLanguage('ja');
  const ko = lang.code === 'ko' ? lang : getLanguage('ko');
  const [kind, setKind] = useState<ContrastKind | null>(null);
  const [q, setQ] = useState('');

  const contrasts = CONTRASTS.filter(
    (item) => (!kind || item.kind === kind) && matchesContrast(item, q),
  );
  const exceptions = PAIRS.filter((p) => p.exception);

  return (
    <>
      <p>
        韓語和日語都有大量漢字詞，表面上看來節奏或聲調差很多，底層卻有不少能直接搬來用的規律。
        這個專題分成三個分頁：先整理 <b>{CONTRASTS.length} 個發音系統對照</b>（哪些可以通用、哪些只有日文或韓文要注意、以及方言例外），
        再整理 <b>{PAIRS.length} 個漢字音收音對應表</b>，最後是四選一練習，幫你用韓文漢字音反推日文音讀。
      </p>

      <div className="callout">
        <p>
          <b>怎麼用：</b>點任何日語或韓語詞彙會直接播放發音並開啟抽屜，顯示實際讀音、IPA、東京式音調或韓語音變推導；
          規則標籤可以直接連去兩邊的音變規則細看。
        </p>
      </div>

      <TopicTabs
        tabs={[
          {
            id: 'system',
            label: '發音系統比較',
            content: (
              <>
              <h2>1. 發音系統比較（{CONTRASTS.length} 個對照點）</h2>

              <div className="toolbar">
                <CategoryChips
                  items={CONTRASTS}
                  of={(item) => item.kind}
                  labels={KIND_LABEL}
                  value={kind}
                  onChange={setKind}
                />
                <label className="field inline">
                  <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="搜尋：發音現象、假名、한글、說明"
                  />
                </label>
              </div>

              {kind ? <p className="muted">{KIND_LABEL[kind].desc}</p> : null}
              {kind || q.trim() ? (
                <p className="muted small">顯示 {contrasts.length} / {CONTRASTS.length} 筆</p>
              ) : null}

              <div className="idiom-list">
                {contrasts.map((item) => (
                  <ContrastCard key={item.id} item={item} ja={ja} ko={ko} />
                ))}
                {!contrasts.length ? <p className="empty">找不到符合的發音比較條目。</p> : null}
              </div>
              </>
            ),
          },
          {
            id: 'sino',
            label: '漢字音對應',
            content: (
              <>
              <h2>2. 漢字音對應：從韓文收音猜日文音讀</h2>
              <p>
                會韓文漢字詞的人學日文音讀時，最穩的線索是<b>收音（韻尾）</b>：中古漢語的 -k、-t、-p、-ŋ、-n、-m 在韓語留下六種收音，
                對到日語音讀的結尾非常有規律；只看收音就能先篩掉大半錯誤選項（可搭配
                <Link to="/ja/vocab/finals">〈音讀速記：收音〉</Link>與
                <Link to="/ja/topics/kanji-on">〈漢字音讀：吳音・漢音・唐音〉</Link>對照看）。
              </p>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>韓文收音</th>
                      <th>中古韻尾</th>
                      <th>日文音讀結尾</th>
                      <th>對應字例（點字聽發音）</th>
                      <th>說明</th>
                    </tr>
                  </thead>
                  <tbody>
                    {FINALS.map((row) => {
                      const rowPairs = REGULAR_PAIRS.filter((p) => decompose(p.ko)?.f === row.koFinal);
                      return (
                        <tr key={row.label}>
                          <td className="big" lang="ko">{row.label}</td>
                          <td className="mono">{row.mcCoda}</td>
                          <td><b lang="ja">{row.jaLabel}</b></td>
                          <td>
                            <div className="guide-ex">
                              {rowPairs.map((pair) => (
                                <PairChip key={pair.hanja} pair={pair} ja={ja} ko={ko} />
                              ))}
                            </div>
                          </td>
                          <td className="small">{row.note}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <h3>常見例外：慣用音、中古複母音、組詞促音化與兩讀</h3>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>漢字</th>
                      <th>韓文</th>
                      <th>實際日文音讀</th>
                      <th>一般收音規則</th>
                      <th>例外說明</th>
                    </tr>
                  </thead>
                  <tbody>
                    {exceptions.map((pair) => {
                      const rule = getFinalMapping(pair.ko);
                      return (
                        <tr key={pair.hanja}>
                          <td className="big">
                            {pair.hanja}
                            {pair.jaKanji ? <small className="muted">/{pair.jaKanji}</small> : null}
                          </td>
                          <td className="big" lang="ko">
                            {ko ? (
                              <InlineWord lang={ko} text={pair.ko} gloss={`${pair.hanja}｜${pair.gloss}`} />
                            ) : (
                              pair.ko
                            )}
                          </td>
                          <td className="big" lang="ja">
                            {ja ? (
                              <InlineWord
                                lang={ja}
                                text={pair.ja}
                                gloss={`${pair.jaKanji ?? pair.hanja}（${pair.ja}）｜${pair.gloss}`}
                              />
                            ) : (
                              pair.ja
                            )}
                          </td>
                          <td className="small muted">
                            {rule ? `收音 ${rule.label} → ${rule.jaLabel}` : '—'}
                          </td>
                          <td className="small">{pair.exception}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="vs">
                <div className="card">
                  <div className="card-title">組詞促音化與半濁音化</div>
                  <p>入聲收音 ㄱ・ㄹ・ㅂ 對應的 く・き・つ・ち，組詞遇 か・さ・た・は 行常縮成促音 っ：</p>
                  {SOKUON_COMPOUNDS.map((c) => (
                    <div key={c.hanja} className="redup-pair">
                      <b>{c.hanja}</b>{' '}
                      <span lang="ko">
                        {ko ? <WordWithPron lang={ko} text={c.ko} gloss={c.hanja} /> : c.ko}
                      </span>
                      {' ／ '}
                      <span lang="ja">
                        {ja ? (
                          <InlineWord
                            lang={ja}
                            text={c.jaKana}
                            gloss={`${c.jaText}（${c.jaKana}）｜${c.hanja}`}
                            label={`${c.jaText} ${c.jaKana}`}
                          />
                        ) : (
                          `${c.jaText} ${c.jaKana}`
                        )}
                      </span>
                      <div className="muted small">{c.note}</div>
                    </div>
                  ))}
                </div>

                <div className="card">
                  <div className="card-title">吳音／漢音兩讀</div>
                  <p>
                    韓文 -엉／-영／-앵 類的字，在日文常同時有漢音（えい）與吳音（ょう）兩種音讀：
                  </p>
                  {GO_KAN_DUALS.map((d) => (
                    <div key={d.hanja} className="redup-pair">
                      <b>{d.hanja}</b>{' '}
                      <span lang="ko">
                        {ko ? <InlineWord lang={ko} text={d.ko} gloss={d.hanja} /> : d.ko}
                      </span>
                      {'：漢音 '}
                      <span lang="ja">
                        {ja ? (
                          <InlineWord
                            lang={ja}
                            text={d.kan.kana}
                            gloss={`${d.kan.word}（${d.kan.kana}）`}
                            label={`${d.kan.word} ${d.kan.kana}`}
                          />
                        ) : (
                          `${d.kan.word} ${d.kan.kana}`
                        )}
                      </span>
                      {' ／ 吳音 '}
                      <span lang="ja">
                        {ja ? (
                          <InlineWord
                            lang={ja}
                            text={d.go.kana}
                            gloss={`${d.go.word}（${d.go.kana}）`}
                            label={`${d.go.word} ${d.go.kana}`}
                          />
                        ) : (
                          `${d.go.word} ${d.go.kana}`
                        )}
                      </span>
                    </div>
                  ))}
                  <p className="small">
                    更多吳音／漢音／唐音分層見 <Link to="/ja/topics/kanji-on">〈漢字音讀：吳音・漢音・唐音〉</Link>。
                  </p>
                </div>
              </div>

              <h3>規律性高的聲母對應（精選 {INITIAL_HINTS.length} 條）</h3>
              <p>
                比起收音，日韓漢字音的<b>聲母</b>對應有較多時代與清濁分歧，不建議硬記一長串表格；下面只收規律性最高、最常派上用場的 {INITIAL_HINTS.length} 條：
              </p>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>韓文初聲</th>
                      <th>日文音讀行</th>
                      <th>代表字例</th>
                      <th>說明</th>
                    </tr>
                  </thead>
                  <tbody>
                    {INITIAL_HINTS.map((hint) => (
                      <tr key={hint.id}>
                        <td lang="ko"><b>{hint.koInitial}</b></td>
                        <td lang="ja"><b>{hint.jaRow}</b></td>
                        <td>
                          <div className="guide-ex">
                            {hint.examples.map((ex) => (
                              <span key={ex.hanja} className="guide-pill">
                                <b>{ex.hanja}</b>
                                {ex.jaKanji ? <small className="muted">/{ex.jaKanji}</small> : null}{' '}
                                <span lang="ko">
                                  {ko ? <InlineWord lang={ko} text={ex.ko} gloss={ex.hanja} /> : ex.ko}
                                </span>{' '}
                                <span lang="ja">
                                  {ja ? (
                                    <InlineWord
                                      lang={ja}
                                      text={ex.ja}
                                      gloss={`${ex.jaKanji ?? ex.hanja}（${ex.ja}）`}
                                    />
                                  ) : (
                                    ex.ja
                                  )}
                                </span>
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="small">{hint.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
            ),
          },
          {
            id: 'quiz',
            label: '猜讀練習',
            content: (
              <>
              <h2>小練習：看韓文漢字音猜日文音讀（四選一）</h2>
              <SinoGuessQuiz ja={ja} ko={ko} />
              </>
            ),
          },
        ]}
      />

      <h2>延伸閱讀</h2>
      <ul>
        <li><Link to="/ja/rules">日文音變規則</Link>：長音、促音、撥音同化、母音無聲化與東京式音調</li>
        <li><Link to="/ko/rules">韓文音變規則</Link>：收音代表音、連音化、鼻音化、流音化、激音化與緊音化</li>
        <li><Link to="/ja/vocab/finals">日文背單字：音讀速記（收音）</Link>：從中文與台語韻尾猜日文音讀</li>
        <li><Link to="/ja/topics/kanji-on">日文專題：漢字音讀（吳音・漢音・唐音）</Link>：對照中古漢語與韓國漢字音</li>
        <li><Link to="/ko/topics/sino-korean">韓文專題：漢字音與中古漢語</Link>：中韓日台粵漢字音完整對照</li>
        <li><Link to="/ko/topics/dialects">韓文專題：南韓各地區方言與腔調</Link>：慶尚道方言的高低音調</li>
        <li><Link to="/ja/topics/dialects">日文專題：日本方言</Link>：東京式與關西京阪式音調對比</li>
      </ul>
    </>
  );
}
