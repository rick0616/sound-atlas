import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { useLang } from '../../../pages/useLang';
import { SpeakButton } from '../../../components/Speak';
import { Chip, Expandable, ExpandGroup, textMatches, TopicTabs } from '../../../components/TopicKit';
import { DeAddSet, DeInlineWord, DeWordChip } from '../DeWordChip';
import { ARTICLE, type DeWord, type Gender } from '../lexicon';
import { ROOT_ROWS } from './rootMatrix';
import { ABLAUT, baseSpellingOf, isDeWordBase, type AblautFamily } from './ablaut';

const ROOT_ROW_IDS = new Set(ROOT_ROWS.map((r) => r.id));

interface QuizEntry {
  familyIndex: number;
  nounIndex: number;
}

const ALL_QUIZ_ITEMS: QuizEntry[] = ABLAUT.flatMap((f, familyIndex) =>
  f.nouns.map((_, nounIndex) => ({ familyIndex, nounIndex })),
);

const MALE_COUNT = ABLAUT.filter((f) => f.base.gender === 'm').length;
const FEMALE_COUNT = ABLAUT.filter((f) => f.base.gender === 'f').length;

/** Deterministic options for SSR and initial hydration (no Math.random in render). */
function buildDeterministicOptions(correctFamilyIdx: number): number[] {
  const opts = [correctFamilyIdx];
  const step = 5;
  let candidate = (correctFamilyIdx + step) % ABLAUT.length;
  while (opts.length < 4) {
    if (!opts.includes(candidate)) opts.push(candidate);
    candidate = (candidate + step) % ABLAUT.length;
  }
  return opts.sort((a, b) => a - b);
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function shuffleIndices(length: number, avoidFirst?: number): number[] {
  const arr = shuffle(Array.from({ length }, (_, i) => i));
  if (length > 1 && avoidFirst !== undefined && arr[0] === avoidFirst) {
    const swapIdx = 1 + Math.floor(Math.random() * (length - 1));
    [arr[0], arr[swapIdx]] = [arr[swapIdx], arr[0]];
  }
  return arr;
}

function buildRandomOptions(correctFamilyIdx: number): number[] {
  const others = shuffle(
    Array.from({ length: ABLAUT.length }, (_, i) => i).filter((i) => i !== correctFamilyIdx),
  ).slice(0, 3);
  return shuffle([correctFamilyIdx, ...others]);
}

function BoundBaseChip({ bound, gender }: { bound: string; gender: Gender }) {
  return (
    <span className="chip de-chip" style={{ cursor: 'default' }}>
      <b lang="de">
        <span className={`de-art g-${gender}`}>{ARTICLE[gender]} </span>
        {`-${bound}`}
      </b>
      <small>不單獨用</small>
    </span>
  );
}

function matchesFamily(f: AblautFamily, q: string): boolean {
  const baseTexts = isDeWordBase(f.base) ? [f.base.text, f.base.gloss, f.base.en] : [f.base.bound];
  return textMatches(q, [
    f.id,
    f.verb.text,
    f.verb.gloss,
    f.verb.en,
    f.principal,
    f.note,
    ...baseTexts,
    ...f.nouns.flatMap((n) => [n.text, n.morph, n.gloss, n.en]),
    ...f.pairs.flatMap((p) => [p.verb.text, p.verb.gloss, p.verb.en, p.note]),
  ]);
}

function AblautQuiz({ lang }: { lang: LanguageModule }) {
  const [itemPos, setItemPos] = useState(0);
  const [queue, setQueue] = useState<number[]>([]);
  const [options, setOptions] = useState<number[]>(() => buildDeterministicOptions(ALL_QUIZ_ITEMS[0].familyIndex));
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const entry = ALL_QUIZ_ITEMS[itemPos % ALL_QUIZ_ITEMS.length];
  const family = ABLAUT[entry.familyIndex];
  const currentNoun: DeWord = family.nouns[entry.nounIndex];
  const matchingPair = family.pairs.find((p) => p.noun.text === currentNoun.text);
  const isRight = picked === entry.familyIndex;

  const handleAnswer = (familyIdx: number) => {
    if (picked !== null) return;
    setPicked(familyIdx);
    setScore((prev) => ({
      correct: prev.correct + (familyIdx === entry.familyIndex ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  const nextQuestion = () => {
    const currentIdx = itemPos % ALL_QUIZ_ITEMS.length;
    const deck = queue.length > 0 ? queue : shuffleIndices(ALL_QUIZ_ITEMS.length, currentIdx);
    const [nextIdx, ...rest] = deck;
    setItemPos(nextIdx);
    setQueue(rest);
    setOptions(buildRandomOptions(ALL_QUIZ_ITEMS[nextIdx].familyIndex));
    setPicked(null);
  };

  const randomQuestion = () => {
    const currentIdx = itemPos % ALL_QUIZ_ITEMS.length;
    let nextIdx = Math.floor(Math.random() * ALL_QUIZ_ITEMS.length);
    if (nextIdx === currentIdx && ALL_QUIZ_ITEMS.length > 1) {
      nextIdx = (nextIdx + 1) % ALL_QUIZ_ITEMS.length;
    }
    setItemPos(nextIdx);
    setQueue((prev) => prev.filter((i) => i !== nextIdx));
    setOptions(buildRandomOptions(ALL_QUIZ_ITEMS[nextIdx].familyIndex));
    setPicked(null);
  };

  return (
    <div className="tool-card quiz">
      <div className="row" style={{ flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
        <span className="muted small">
          本輪答對 <b>{score.correct}</b> / {score.total} 題（題庫共 {ALL_QUIZ_ITEMS.length} 個加前綴名詞）
        </span>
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

      <p className="muted small" style={{ marginTop: 0 }}>
        看這個加前綴的名詞，猜它屬於哪一個強變化動詞的家族：
      </p>

      <div className="quiz-q">
        <span className="quiz-hanja" lang="de">{currentNoun.text}</span>
        <SpeakButton text={currentNoun.text} lang={lang.ttsLang} label="聽發音" />
      </div>

      <div className="chips">
        {options.map((familyIdx) => {
          const optFamily = ABLAUT[familyIdx];
          const isCorrectOpt = picked !== null && familyIdx === entry.familyIndex;
          const isWrongPick = picked !== null && familyIdx === picked && familyIdx !== entry.familyIndex;
          return (
            <button
              key={optFamily.id}
              type="button"
              disabled={picked !== null}
              className={`chip${isCorrectOpt ? ' pitfall-good' : isWrongPick ? ' pitfall-bad' : ''}`}
              onClick={() => handleAnswer(familyIdx)}
            >
              <b lang="de">{optFamily.verb.text}</b>
              {picked !== null ? <small>{optFamily.verb.gloss}</small> : null}
            </button>
          );
        })}
      </div>

      {picked !== null ? (
        <div style={{ marginTop: '1rem', paddingTop: '0.9rem', borderTop: '1px solid var(--line)' }}>
          <p className={`verdict ${isRight ? 'good' : 'bad'}`} style={{ margin: '0 0 0.6rem', fontWeight: 600 }}>
            {isRight ? (
              '✓ 答對了！'
            ) : (
              <>
                ✗ 答錯了，這個名詞屬於 <span lang="de">{family.verb.text}</span> 家族
              </>
            )}
          </p>

          <div style={{ marginBottom: '0.7rem' }}>
            <DeWordChip w={currentNoun} showMorph />
          </div>

          <div className="callout" style={{ margin: '0.6rem 0 0.85rem' }}>
            <div className="row" style={{ flexWrap: 'wrap', alignItems: 'baseline', gap: '0.45rem 0.6rem', marginBottom: '0.4rem' }}>
              <b className="small">完整詞族：</b>
              <DeInlineWord w={family.verb} />
              <span className="mono small muted" lang="de">{family.principal}</span>
              <span className="muted">→</span>
              {isDeWordBase(family.base) ? (
                <DeInlineWord w={family.base} />
              ) : (
                <b lang="de">
                  <span className={`de-art g-${family.base.gender}`}>{ARTICLE[family.base.gender]} </span>
                  {`-${family.base.bound}`}
                  <span className="muted small" style={{ fontWeight: 400 }}>（不單獨用）</span>
                </b>
              )}
            </div>
            <div className="row" style={{ flexWrap: 'wrap', gap: '0.35rem 0.6rem' }}>
              {family.nouns.map((n) => (
                <DeInlineWord key={n.text} w={n} />
              ))}
            </div>
            {matchingPair ? (
              <p className="muted small" style={{ margin: '0.55rem 0 0' }}>
                <span className={`badge ${matchingPair.same ? 'ok' : 'warn'}`} style={{ marginLeft: 0, marginRight: '0.4rem' }}>
                  {matchingPair.same ? '意思對得上' : '意思已分開'}
                </span>
                對照同前綴動詞 <DeInlineWord w={matchingPair.verb} />（{matchingPair.verb.gloss}）
                {matchingPair.note ? `：${matchingPair.note}` : ''}
              </p>
            ) : null}
          </div>

          <div className="row" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
            <button type="button" className="btn primary" onClick={nextQuestion}>
              下一題 →
            </button>
            <button type="button" className="btn" onClick={randomQuestion}>
              隨機換題
            </button>
          </div>
        </div>
      ) : (
        <p className="muted small" style={{ marginTop: '0.85rem', marginBottom: 0 }}>
          作答前只顯示德文名詞本身（不提示冠詞與意思），選完會揭曉完整詞族與構詞。
        </p>
      )}
    </div>
  );
}

export default function AblautTopic({ lang }: { lang: LanguageModule }) {
  const currentLang = useLang() ?? lang;
  const hasRootMatrix = currentLang.articles.some((a) => a.id === 'root-matrix');
  const [params] = useSearchParams();
  const [genderFilter, setGenderFilter] = useState<'m' | 'f' | null>(null);
  const [q, setQ] = useState('');

  const targetFamily = params.get('family');
  useEffect(() => {
    if (!targetFamily) return;
    document.getElementById(`family-${targetFamily}`)?.scrollIntoView({ block: 'start' });
  }, [targetFamily]);

  const filtered = ABLAUT.filter(
    (f) => (!genderFilter || f.base.gender === genderFilter) && matchesFamily(f, q),
  );

  return (
    <>
      <p>
        德文很多強變化動詞的詞幹，不加後綴（或只加 <span className="mono">-t</span>、<span className="mono">-e</span>）就能變成名詞，母音常常跟著換：例如{' '}
        <b lang="de">ziehen – zog – gezogen</b> → <b lang="de"><span className="de-art g-m">der </span>Zug</b> →{' '}
        <b lang="de">Anzug、Bezug、Umzug、Vorzug、Entzug</b>。這個專題整理了 {ABLAUT.length} 個最實用的母音交替名詞詞族，背一個詞根就同時串起動詞與一整排衍生名詞。
      </p>

      <div className="callout">
        <p style={{ marginBottom: '0.4rem' }}>
          <b>母音怎麼換：</b>
          有的和過去式一樣（<span lang="de">stand → Stand、griff → Griff、gab → Gabe</span>）；
          很多換成 <span className="mono">u</span>，和動詞三態都不同（<span lang="de">ziehen → Zug、sprechen → Spruch、werfen → Wurf、schließen → Schluss</span>）；
          也有不換的（<span lang="de">fallen → Fall、schlagen → Schlag</span>）。
        </p>
        <p style={{ marginBottom: '0.4rem' }}>
          <b>性的傾向（★★ 大多數成立，仍有例外）：</b>
          無後綴的動詞詞幹名詞多半是<b>陽性</b>（<span className="de-art g-m">der</span> Zug、<span className="de-art g-m">der</span> Stand、<span className="de-art g-m">der</span> Fall、<span className="de-art g-m">der</span> Schluss）；
          詞尾加 <span className="mono">-t</span> 或 <span className="mono">-e</span> 的名詞多半是<b>陰性</b>（<span className="de-art g-f">die</span> Fahrt、<span className="de-art g-f">die</span> Schrift、<span className="de-art g-f">die</span> Ankunft、<span className="de-art g-f">die</span> Gabe）。
          加上前綴之後，名詞的性一定跟著最後一段走。
        </p>
        <p style={{ margin: 0 }}>
          有些加前綴的名詞和同前綴動詞<b>意思已分開</b>（例：<span lang="de">der Zufall</span> 巧合 ≠ <span lang="de">zufallen</span> 落到身上／關上），點開每張卡片的「名詞 vs 同前綴動詞」就能看到。
          {hasRootMatrix ? (
            <>
              {' '}也能回頭看{' '}
              <Link to="/de/topics/root-matrix" className="small-link">詞根矩陣（依詞根對照前綴動詞）→</Link>
            </>
          ) : null}
        </p>
      </div>

      <TopicTabs
        tabs={[
          {
            id: 'families',
            label: `詞族（${ABLAUT.length}）`,
            content: (
              <>
                <div className="toolbar" style={{ alignItems: 'center' }}>
                  <div className="chips">
                    <Chip
                      on={genderFilter === null}
                      onClick={() => setGenderFilter(null)}
                      label="全部"
                      sub={ABLAUT.length}
                    />
                    <Chip
                      on={genderFilter === 'm'}
                      onClick={() => setGenderFilter('m')}
                      label={<span className="de-art g-m">陽性 der</span>}
                      sub={MALE_COUNT}
                    />
                    <Chip
                      on={genderFilter === 'f'}
                      onClick={() => setGenderFilter('f')}
                      label={<span className="de-art g-f">陰性 die</span>}
                      sub={FEMALE_COUNT}
                    />
                  </div>
                  <label className="field inline" style={{ flex: '1 1 16rem' }}>
                    <input
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="搜尋詞根、動詞、名詞、中文或英文（例：Zug、巧合、kunft）"
                    />
                  </label>
                  {genderFilter || q.trim() ? (
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        setGenderFilter(null);
                        setQ('');
                      }}
                    >
                      清除
                    </button>
                  ) : null}
                </div>

                {genderFilter || q.trim() ? (
                  <p className="muted small">顯示 {filtered.length} / {ABLAUT.length} 個詞族</p>
                ) : null}

                <ExpandGroup>
                <div className="filler-list">
                  {filtered.map((f) => {
                    const baseSpell = baseSpellingOf(f.base);
                    const baseGender = f.base.gender;
                    return (
                      <Expandable
                        key={`${f.id}:${!!q.trim()}`}
                        id={`family-${f.id}`}
                        className="filler"
                        startOpen={!!q.trim() || f.id === targetFamily}
                        label={`名詞 vs 同前綴動詞（${f.pairs.length} 組）`}
                        head={(
                        <>
                        <div className="filler-head">
                          <div className="filler-main">
                            <span className="filler-word"><DeInlineWord w={f.verb} /></span>
                            <span className="mono small muted" lang="de">{f.principal}</span>
                            <span className="badge mono">{f.id}</span>
                          </div>
                          <div className="filler-badges">
                            <span className="badge">
                              {baseGender ? (
                                <><span className={`de-art g-${baseGender}`}>{ARTICLE[baseGender]}</span>{' '}</>
                              ) : null}
                              <span lang="de">{isDeWordBase(f.base) ? baseSpell : `-${baseSpell}`}</span>
                            </span>
                            <span className="badge">{f.nouns.length} 個名詞</span>
                            {hasRootMatrix && ROOT_ROW_IDS.has(f.id) ? (
                              <Link to={`/de/topics/root-matrix?root=${f.id}`} className="small-link">
                                詞根矩陣 →
                              </Link>
                            ) : null}
                          </div>
                        </div>

                        <div style={{ display: 'grid', gap: '0.55rem', marginTop: '0.7rem' }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: '0.45rem 0.65rem' }}>
                            <span
                              className="kind-badge k-form"
                              style={{ marginTop: '0.35rem', minWidth: '4.4rem', textAlign: 'center' }}
                            >
                              基本名詞
                            </span>
                            <div className="chips" style={{ flex: '1 1 16rem' }}>
                              {isDeWordBase(f.base) ? (
                                <DeWordChip w={f.base} />
                              ) : (
                                <BoundBaseChip bound={f.base.bound} gender={f.base.gender} />
                              )}
                            </div>
                          </div>

                          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: '0.45rem 0.65rem' }}>
                            <span
                              className="kind-badge k-same"
                              style={{ marginTop: '0.35rem', minWidth: '4.4rem', textAlign: 'center' }}
                            >
                              前綴名詞
                            </span>
                            <div className="chips" style={{ flex: '1 1 16rem' }}>
                              {f.nouns.map((n) => (
                                <DeWordChip key={n.text} w={n} showMorph />
                              ))}
                            </div>
                          </div>
                        </div>

                        </>
                        )}
                      >
                        <div style={{ marginTop: '0.75rem', paddingTop: '0.65rem', borderTop: '1px solid var(--line)' }}>
                          <div className="muted small" style={{ fontWeight: 600, marginBottom: '0.4rem' }}>
                            名詞 vs 同前綴動詞
                          </div>
                          <div style={{ display: 'grid', gap: '0.4rem' }}>
                            {f.pairs.map((p) => (
                              <div
                                key={`${p.noun.text}-${p.verb.morph}`}
                                style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}
                              >
                                <div className="row" style={{ flexWrap: 'wrap', alignItems: 'baseline', gap: '0.35rem 0.55rem' }}>
                                  <span>
                                    <DeInlineWord w={p.noun} />{' '}
                                    <span className="muted small">（{p.noun.gloss}）</span>
                                  </span>
                                  <span className="muted small">vs</span>
                                  <span>
                                    <DeInlineWord w={p.verb} />{' '}
                                    <span className="muted small">（{p.verb.gloss}）</span>
                                  </span>
                                  <span className={`badge ${p.same ? 'ok' : 'warn'}`} style={{ marginLeft: 0 }}>
                                    {p.same ? '意思對得上' : '意思已分開'}
                                  </span>
                                </div>
                                {p.note ? <div className="muted small">{p.note}</div> : null}
                              </div>
                            ))}
                          </div>
                        </div>

                        {f.note ? <p className="muted filler-note">{f.note}</p> : null}
                        <div className="add-sets">
                          <DeAddSet words={[...(isDeWordBase(f.base) ? [f.base] : []), ...f.nouns]} what="名詞整組" />
                          <DeAddSet words={f.pairs.map((p) => p.verb)} what="同前綴動詞整組" />
                        </div>
                      </Expandable>
                    );
                  })}
                  {!filtered.length ? <p className="empty">找不到符合條件的詞族。</p> : null}
                </div>
                </ExpandGroup>
              </>
            ),
          },
          {
            id: 'quiz',
            label: '猜猜看',
            content: (
              <>
                <h2>猜猜看：這個名詞屬於哪個動詞？</h2>
                <AblautQuiz lang={lang} />
              </>
            ),
          },
        ]}
      />
    </>
  );
}
