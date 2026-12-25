import { Fragment, useState } from 'react';
import type { LanguageModule } from '../../../core/types';
import { SpeakButton } from '../../../components/Speak';
import { CategoryChips, countLabel, Expandable, ExpandGroup, FilterBar, SentenceRow, TopicTabs, textMatches } from '../../../components/TopicKit';
import { DeAddSet, DeWordChip } from '../DeWordChip';
import { isSeparable, verbParts, type DeWord } from '../lexicon';
import { VERB_PREFIXES } from '../prefixes';
import { ONLY_ONE, TWO_WAY, type TwoWayExample, type TwoWayPair } from './twoWay';

type Side = 'sep' | 'insep';

const PREFIX_LABELS = {
  über: 'über-',
  um: 'um-',
  durch: 'durch-',
  unter: 'unter-',
  wieder: 'wieder-',
} as const;

type PairPrefix = keyof typeof PREFIX_LABELS;

const prefixOf = (pair: TwoWayPair): PairPrefix => verbParts(pair.sep.morph).prefixes[0].text as PairPrefix;
const auxLabel = (w: DeWord) => w.aux ?? 'haben';

function StressWord({ text }: { text: string }) {
  const parts = text.split(/([A-ZÄÖÜ]+)/).filter(Boolean);
  return (
    <span lang="de" style={{ fontSize: '1.15rem', letterSpacing: '0.01em' }}>
      {parts.map((part, i) =>
        /^[A-ZÄÖÜ]+$/.test(part) ? (
          <strong key={i} style={{ color: 'var(--warm)' }}>{part}</strong>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </span>
  );
}

function sentenceTag(ex: TwoWayExample, p2: string): string {
  if (ex.pieces.length === 2) return `拆開：${ex.pieces.join(' … ')}`;
  if (ex.pieces[0] === p2) return `完成式：${ex.pieces[0]}`;
  return `不拆：${ex.pieces[0]}`;
}

interface PracticeItem {
  pair: TwoWayPair;
  side: Side;
  ex: TwoWayExample;
}

const PRACTICE_POOL: PracticeItem[] = (() => {
  const out: PracticeItem[] = [];
  const maxLen = Math.max(...TWO_WAY.flatMap((p) => [p.examples.sep.length, p.examples.insep.length]));
  for (let i = 0; i < maxLen; i++) {
    for (const [pIdx, pair] of TWO_WAY.entries()) {
      const order: Side[] = (pIdx + i) % 2 === 0 ? ['sep', 'insep'] : ['insep', 'sep'];
      for (const side of order) {
        const ex = pair.examples[side][i];
        if (ex) out.push({ pair, side, ex });
      }
    }
  }
  return out;
})();

function PairColumn({ lang, pair, side }: { lang: LanguageModule; pair: TwoWayPair; side: Side }) {
  const isSep = side === 'sep';
  const word = isSep ? pair.sep : pair.insep;
  const stress = isSep ? pair.stressSep : pair.stressInsep;
  const p2 = isSep ? pair.p2Sep : pair.p2Insep;
  const examples = pair.examples[side];

  return (
    <div>
      <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.45rem' }}>
        <span className={`badge ${isSep ? 'ok' : 'warn'}`} style={{ marginLeft: 0 }}>
          {isSep ? '可分｜重音在前綴' : '不可分｜重音在詞根'}
        </span>
        <StressWord text={stress} />
      </div>
      <div className="row" style={{ flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
        <DeWordChip w={word} showMorph />
        <span className="muted small">
          完成式：<b lang="de">{auxLabel(word)} {p2}</b>
        </span>
      </div>
      <ul className="sentences filler-examples">
        {examples.map((ex) => (
          <SentenceRow
            key={ex.sentence}
            lang={lang}
            text={ex.sentence}
            gloss={ex.gloss}
            tag={sentenceTag(ex, p2)}
          />
        ))}
      </ul>
    </div>
  );
}

function SamplePairCard({ lang, pair }: { lang: LanguageModule; pair: TwoWayPair }) {
  const sepEx = pair.examples.sep.find((e) => e.pieces.length === 2) ?? pair.examples.sep[0];
  const insepEx = pair.examples.insep.find((e) => e.pieces[0] === pair.p2Insep) ?? pair.examples.insep[0];

  return (
    <div className="filler">
      <div className="filler-word" style={{ marginBottom: '0.5rem' }} lang="de">{pair.sep.text}</div>
      <div className="vs">
        <div style={{ minWidth: 0 }}>
          <div className="row" style={{ flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.35rem' }}>
            <span className="badge ok" style={{ marginLeft: 0 }}>可分</span>
            <StressWord text={pair.stressSep} />
          </div>
          <div style={{ marginBottom: '0.35rem' }}>
            <DeWordChip w={pair.sep} showMorph />
          </div>
          <div className="muted small" style={{ marginBottom: '0.25rem' }}>
            完成式：<b lang="de">{auxLabel(pair.sep)} {pair.p2Sep}</b>
          </div>
          <ul className="sentences filler-examples">
            <SentenceRow lang={lang} text={sepEx.sentence} gloss={sepEx.gloss} tag={sentenceTag(sepEx, pair.p2Sep)} />
          </ul>
        </div>
        <div style={{ minWidth: 0 }}>
          <div className="row" style={{ flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.35rem' }}>
            <span className="badge warn" style={{ marginLeft: 0 }}>不可分</span>
            <StressWord text={pair.stressInsep} />
          </div>
          <div style={{ marginBottom: '0.35rem' }}>
            <DeWordChip w={pair.insep} showMorph />
          </div>
          <div className="muted small" style={{ marginBottom: '0.25rem' }}>
            完成式：<b lang="de">{auxLabel(pair.insep)} {pair.p2Insep}</b>
          </div>
          <ul className="sentences filler-examples">
            <SentenceRow lang={lang} text={insepEx.sentence} gloss={insepEx.gloss} tag={sentenceTag(insepEx, pair.p2Insep)} />
          </ul>
        </div>
      </div>
    </div>
  );
}

function StressPractice({ lang }: { lang: LanguageModule }) {
  const [prefixFilter, setPrefixFilter] = useState<PairPrefix | null>(null);
  const [pos, setPos] = useState(0);
  const [picked, setPicked] = useState<Side | null>(null);
  const [hideSentence, setHideSentence] = useState(false);
  const [score, setScore] = useState({ right: 0, total: 0 });

  const pool = prefixFilter ? PRACTICE_POOL.filter((item) => prefixOf(item.pair) === prefixFilter) : PRACTICE_POOL;
  const current = pool[pos % pool.length];
  const oppSide: Side = current.side === 'sep' ? 'insep' : 'sep';
  const currentWord = current.side === 'sep' ? current.pair.sep : current.pair.insep;
  const currentStress = current.side === 'sep' ? current.pair.stressSep : current.pair.stressInsep;
  const currentP2 = current.side === 'sep' ? current.pair.p2Sep : current.pair.p2Insep;
  const oppWord = oppSide === 'sep' ? current.pair.sep : current.pair.insep;
  const oppStress = oppSide === 'sep' ? current.pair.stressSep : current.pair.stressInsep;
  const oppP2 = oppSide === 'sep' ? current.pair.p2Sep : current.pair.p2Insep;
  const oppEx = current.pair.examples[oppSide][0];
  const isRight = picked !== null && picked === current.side;

  const choosePrefix = (next: PairPrefix | null) => {
    setPrefixFilter(next);
    setPos(0);
    setPicked(null);
  };

  const answer = (side: Side) => {
    if (picked !== null) return;
    setPicked(side);
    setScore((s) => ({ right: s.right + (side === current.side ? 1 : 0), total: s.total + 1 }));
  };

  const nextQuestion = () => {
    setPos((p) => (p + 1) % pool.length);
    setPicked(null);
  };

  const randomQuestion = () => {
    if (pool.length <= 1) return;
    let next = Math.floor(Math.random() * pool.length);
    if (next === pos % pool.length) next = (next + 1) % pool.length;
    setPos(next);
    setPicked(null);
  };

  return (
    <>
      <p>
        先播音聽句子裡的動詞重音（或搭配主句拆開／完成式沒有 <span className="mono">ge-</span> 的線索），判斷這一句是<b>可分</b>還是<b>不可分</b>。答完會顯示正解與另一個意思的例句對照。
      </p>

      <CategoryChips
        items={PRACTICE_POOL}
        of={(item) => prefixOf(item.pair)}
        labels={PREFIX_LABELS}
        value={prefixFilter}
        onChange={choosePrefix}
      />

      <div className="tool-card quiz" style={{ maxWidth: '52em' }}>
        <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <div className="row" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
            <SpeakButton text={current.ex.sentence} lang={lang.ttsLang} label="聽句子" />
            <label className="small muted row" style={{ gap: '0.3rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={hideSentence}
                onChange={(e) => setHideSentence(e.target.checked)}
              />
              先隱藏句子（純聽力）
            </label>
          </div>
          <span className="muted small">
            第 {(pos % pool.length) + 1} / {pool.length} 題｜答對 {score.right} / {score.total}
          </span>
        </div>

        <div style={{ marginBottom: '0.9rem' }}>
          {hideSentence && picked === null ? (
            <p className="muted" style={{ margin: 0 }}>句子已隱藏，請點上方「聽句子」聽重音與語序判斷。</p>
          ) : (
            <p className="sentence" lang="de" style={{ margin: 0 }}>{current.ex.sentence}</p>
          )}
        </div>

        <div className="row" style={{ flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.7rem' }}>
          <button
            type="button"
            className={`btn ${picked === 'sep' ? 'primary' : ''}`}
            disabled={picked !== null}
            onClick={() => answer('sep')}
          >
            可分（重音在前綴）
          </button>
          <button
            type="button"
            className={`btn ${picked === 'insep' ? 'primary' : ''}`}
            disabled={picked !== null}
            onClick={() => answer('insep')}
          >
            不可分（重音在詞根）
          </button>
        </div>

        {picked !== null ? (
          <div style={{ marginTop: '0.9rem', paddingTop: '0.85rem', borderTop: '1px solid var(--line)' }}>
            <div className="row" style={{ flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <span className={isRight ? 'pitfall-good' : 'pitfall-bad'}>
                {isRight ? '答對了！' : `答錯了，這句是${current.side === 'sep' ? '可分' : '不可分'}`}
              </span>
              <StressWord text={currentStress} />
              <span className="muted small">
                {sentenceTag(current.ex, currentP2)}｜完成式 <b lang="de">{auxLabel(currentWord)} {currentP2}</b>
              </span>
            </div>
            <p className="muted" style={{ margin: '0.2rem 0 0.65rem' }}>{current.ex.gloss}</p>
            <div style={{ marginBottom: '0.7rem' }}>
              <DeWordChip w={currentWord} showMorph />
            </div>

            <div className="callout" style={{ margin: '0.6rem 0 0.85rem' }}>
              <div className="row" style={{ flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                <b className="small">對照另一個意思：</b>
                <span className={`badge ${oppSide === 'sep' ? 'ok' : 'warn'}`} style={{ marginLeft: 0 }}>
                  {oppSide === 'sep' ? '可分｜重音在前綴' : '不可分｜重音在詞根'}
                </span>
                <StressWord text={oppStress} />
                <span className="muted small">完成式 <b lang="de">{auxLabel(oppWord)} {oppP2}</b></span>
              </div>
              <div style={{ marginBottom: '0.35rem' }}>
                <DeWordChip w={oppWord} showMorph />
              </div>
              <ul className="sentences filler-examples">
                <SentenceRow
                  lang={lang}
                  text={oppEx.sentence}
                  gloss={oppEx.gloss}
                  tag={sentenceTag(oppEx, oppP2)}
                />
              </ul>
              {current.pair.note ? (
                <p className="muted small" style={{ margin: '0.45rem 0 0' }}>{current.pair.note}</p>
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
        ) : null}
      </div>
    </>
  );
}

export default function TwoWayTopic({ lang }: { lang: LanguageModule }) {
  const [prefixFilter, setPrefixFilter] = useState<PairPrefix | null>(null);
  const [q, setQ] = useState('');

  const bothPrefixes = VERB_PREFIXES.filter((p) => p.kind === 'both');
  const filteredPairs = TWO_WAY.filter((pair) => {
    if (prefixFilter && prefixOf(pair) !== prefixFilter) return false;
    return textMatches(q, [
      pair.sep.text,
      pair.sep.gloss,
      pair.sep.en,
      pair.insep.gloss,
      pair.insep.en,
      pair.p2Sep,
      pair.p2Insep,
      pair.note,
      ...pair.examples.sep.flatMap((e) => [e.sentence, e.gloss]),
      ...pair.examples.insep.flatMap((e) => [e.sentence, e.gloss]),
    ]);
  });

  return (
    <>
      <p>
        德文有八個前綴可分也可不可分（<b lang="de">über-、um-、unter-、durch-、wider-、wieder-、hinter-、voll-</b>）。同一組拼法常常同時有兩種動詞，分辨關鍵只有一個：<b>聽重音在哪裡</b>——連帶決定了主句要不要拆開、完成式有沒有 <span className="mono">ge-</span>，以及意思偏向具體還是抽象。
      </p>

      <TopicTabs
        tabs={[
          {
            id: 'rules',
            label: '規則',
            content: (
              <>
                <div className="vgroup">
                  <div className="vgroup-head">
                    <span className="cue">重音位置</span>
                    <span className="arrow">→</span>
                    <b className="res">可不可分、完成式與意思傾向</b>
                    <span className="stars" title="大多數（有例外）">★★</span>
                  </div>
                  <p className="vgroup-note">
                    這條規律很實用，但只是大多數成立（★★）：還是有像 <b lang="de">DURCHsetzen</b>（貫徹、勝出）這樣意思抽象卻可分的例外，遇到新詞要一起確認重音與完成式。
                  </p>
                  <div className="vs">
                    <div>
                      <span className="badge ok" style={{ marginLeft: 0 }}>可分（trennbar）</span>
                      <p style={{ margin: '0.45rem 0 0' }}>
                        <b>重音在前綴</b>：意思多半偏<b>具體、空間字面</b>。主句裡前綴拆到句尾；完成式把 <span className="mono">ge-</span> 放在前綴後面（例：<b lang="de">übergesetzt</b>）。
                      </p>
                    </div>
                    <div>
                      <span className="badge warn" style={{ marginLeft: 0 }}>不可分（untrennbar）</span>
                      <p style={{ margin: '0.45rem 0 0' }}>
                        <b>重音在詞根</b>：意思多半偏<b>抽象、轉義</b>。主句裡整詞不拆；完成式<b>沒有 <span className="mono">ge-</span></b>（例：<b lang="de">übersetzt</b>）。
                      </p>
                    </div>
                  </div>
                </div>

                <h2>兩組經典例子</h2>
                <p className="muted">重音用粗體大寫標出；構詞符號 <span className="mono">|</span> 是可分，<span className="mono">·</span> 是不可分。</p>
                <SamplePairCard lang={lang} pair={TWO_WAY[0]} />
                <SamplePairCard lang={lang} pair={TWO_WAY[1]} />

                <h2>8 個兩用前綴總覽</h2>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th style={{ whiteSpace: 'nowrap' }}>前綴</th>
                        <th>常見傾向與例子</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bothPrefixes.map((p) => (
                        <tr key={p.prefix}>
                          <td lang="de" style={{ whiteSpace: 'nowrap' }}><b>{p.prefix}-</b></td>
                          <td>{p.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

              </>
            ),
          },
          {
            id: 'only-one',
            label: '只有一種用法',
            content: (
              <>
                <p className="muted">
                  大多數帶這八個前綴的常用動詞，其實已經固定成只有可分或只有不可分其中一種。記得把重音位置和動詞本身綁在一起背。
                </p>
                {ONLY_ONE.map((group) => {
                  const sepWords = group.words.filter((w) => isSeparable(w));
                  const insepWords = group.words.filter((w) => !isSeparable(w));
                  return (
                    <div key={group.prefix} className="vgroup">
                      <div className="vgroup-head" style={{ marginBottom: '0.5rem' }}>
                        <span className="cue" lang="de">{group.prefix}-</span>
                      </div>
                      <div className="vs">
                        <div style={{ minWidth: 0 }}>
                          <div className="small muted" style={{ marginBottom: '0.3rem' }}>
                            <span className="badge ok" style={{ marginLeft: 0 }}>只可分（重音在前綴）</span>
                          </div>
                          {sepWords.length ? (
                            <div className="chips">
                              {sepWords.map((w) => <DeWordChip key={`${w.morph}${w.hom ?? ''}`} w={w} showMorph />)}
                            </div>
                          ) : (
                            <p className="muted small" style={{ margin: '0.2rem 0' }}>這一組常見的幾乎都不可分。</p>
                          )}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div className="small muted" style={{ marginBottom: '0.3rem' }}>
                            <span className="badge warn" style={{ marginLeft: 0 }}>只不可分（重音在詞根）</span>
                          </div>
                          {insepWords.length ? (
                            <div className="chips">
                              {insepWords.map((w) => <DeWordChip key={`${w.morph}${w.hom ?? ''}`} w={w} showMorph />)}
                            </div>
                          ) : (
                            <p className="muted small" style={{ margin: '0.2rem 0' }}>這一組常見的幾乎都可分。</p>
                          )}
                        </div>
                      </div>
                      <DeAddSet words={group.words} />
                    </div>
                  );
                })}
              </>
            ),
          },
          {
            id: 'pairs',
            label: `成對動詞（${TWO_WAY.length}）`,
            content: (
              <>
                <FilterBar q={q} onQ={setQ} placeholder="搜尋：動詞、中文或例句">
                  <CategoryChips
                    items={TWO_WAY}
                    of={prefixOf}
                    labels={PREFIX_LABELS}
                    value={prefixFilter}
                    onChange={setPrefixFilter}
                  />
                </FilterBar>

                <ExpandGroup status={countLabel(filteredPairs.length, TWO_WAY.length, '組')}>
                <div className="filler-list">
                  {filteredPairs.map((pair) => (
                    <Expandable key={pair.id} className="filler" startOpen={pair === TWO_WAY[0]} label="完成式與例句" head={(<>
                      <span className="filler-word" lang="de">{pair.sep.text}</span>
                      <div className="vs">
                        <span><b className="muted small">可分</b> {pair.sep.gloss}</span>
                        <span><b className="muted small">不可分</b> {pair.insep.gloss}</span>
                      </div>
                    </>)}>
                      <div className="vs">
                        <PairColumn lang={lang} pair={pair} side="sep" />
                        <PairColumn lang={lang} pair={pair} side="insep" />
                      </div>
                      {pair.note ? <p className="filler-note muted">{pair.note}</p> : null}
                      <DeAddSet words={[pair.sep, pair.insep]} what="這兩個" />
                    </Expandable>
                  ))}
                  {filteredPairs.length === 0 ? (
                    <p className="empty">找不到符合的動詞組。</p>
                  ) : null}
                </div>
                </ExpandGroup>
              </>
            ),
          },
          {
            id: 'practice',
            label: '聽重音練習',
            content: <StressPractice lang={lang} />,
          },
        ]}
      />
    </>
  );
}
