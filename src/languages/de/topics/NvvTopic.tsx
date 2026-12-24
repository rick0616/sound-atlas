import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { useLang } from '../../../pages/useLang';
import { AddSet } from '../../../components/AddSet';
import { SpeakButton } from '../../../components/Speak';
import { Chip, TopicTabs, sentenceLookup, textMatches } from '../../../components/TopicKit';
import { useWordPanel } from '../../../components/WordPanel';
import { nvvEntry } from '../phrases';
import { DeInlineWord } from '../DeWordChip';
import { headword } from '../lexicon';
import { ABLAUT, isDeWordBase } from './ablaut';
import { splitSentenceByPieces } from './confusables';
import {
  FUNC_VERB_WORDS,
  NVV,
  VERB_HINTS,
  VERB_ORDER,
  blankVerbInPhrase,
  buildDeterministicVerbOptions,
  buildRandomVerbOptions,
  type Nvv,
} from './nvv';
import { ROOT_ROWS } from './rootMatrix';

const ROOT_ROW_IDS = new Set(ROOT_ROWS.map((r) => r.id));

const ABLAUT_NOUN_FAMILY = new Map<string, string>();
for (const family of ABLAUT) {
  if (isDeWordBase(family.base)) {
    ABLAUT_NOUN_FAMILY.set(family.base.text, family.id);
  }
  for (const noun of family.nouns) {
    ABLAUT_NOUN_FAMILY.set(noun.text, family.id);
  }
}

const VERB_COUNTS = new Map<string, number>();
for (const item of NVV) {
  VERB_COUNTS.set(item.verb.text, (VERB_COUNTS.get(item.verb.text) ?? 0) + 1);
}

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

function matchesNvv(item: Nvv, q: string): boolean {
  return textMatches(q, [
    item.id,
    item.phrase,
    item.gloss,
    item.en,
    item.register,
    item.prep,
    item.noun.text,
    headword(item.noun),
    item.noun.gloss,
    item.noun.en,
    item.noun.root,
    item.verb.text,
    item.simple?.text,
    item.simple?.gloss,
    item.simple?.en,
    item.example.sentence,
    item.example.gloss,
  ]);
}

function BoldVerbSentenceRow({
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
  const tokens = splitSentenceByPieces(sentence, pieces);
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
          {tokens.map((tok, i) => (tok.matched ? <strong key={i}>{tok.text}</strong> : tok.text))}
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

function NounCrossLinks({
  item,
  hasAblaut,
  hasRootMatrix,
}: {
  item: Nvv;
  hasAblaut: boolean;
  hasRootMatrix: boolean;
}) {
  const ablautFamily = hasAblaut ? ABLAUT_NOUN_FAMILY.get(item.noun.text) : undefined;
  const hasRoot = hasRootMatrix && ROOT_ROW_IDS.has(item.noun.root);
  if (!ablautFamily && !hasRoot) return null;
  return (
    <>
      {ablautFamily ? (
        <Link to={`/de/topics/ablaut?family=${ablautFamily}`} className="small-link">
          母音交替名詞 →
        </Link>
      ) : null}
      {hasRoot ? (
        <Link to={`/de/topics/root-matrix?root=${item.noun.root}`} className="small-link">
          詞根矩陣 →
        </Link>
      ) : null}
    </>
  );
}

function NvvQuiz({
  lang,
  hasAblaut,
  hasRootMatrix,
}: {
  lang: LanguageModule;
  hasAblaut: boolean;
  hasRootMatrix: boolean;
}) {
  // Keep initial item and options deterministic for SSR and hydration.
  const [itemPos, setItemPos] = useState(0);
  const [queue, setQueue] = useState<number[]>([]);
  const [options, setOptions] = useState<string[]>(() => buildDeterministicVerbOptions(0));
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const currentIdx = itemPos % NVV.length;
  const item = NVV[currentIdx];
  const answer = item.verb.text;
  const isRight = picked === answer;

  const handleAnswer = (verbText: string) => {
    if (picked !== null) return;
    setPicked(verbText);
    setScore((prev) => ({
      correct: prev.correct + (verbText === answer ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  const nextQuestion = () => {
    const deck = queue.length > 0 ? queue : shuffleIndices(NVV.length, currentIdx);
    const [nextIdx, ...rest] = deck;
    setItemPos(nextIdx);
    setQueue(rest);
    setOptions(buildRandomVerbOptions(nextIdx));
    setPicked(null);
  };

  return (
    <div className="tool-card quiz">
      <div className="row" style={{ flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
        <span className="muted small">
          本輪答對 <b>{score.correct}</b> / {score.total} 題（題庫共 {NVV.length} 組）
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
        選出能與這個名詞片語構成固定搭配的功能動詞：
      </p>

      <div className="quiz-q">
        <span className="quiz-hanja" lang="de" style={{ fontSize: '1.65rem', letterSpacing: '0.01em' }}>
          {blankVerbInPhrase(item)}
        </span>
      </div>

      <div className="row" style={{ flexWrap: 'wrap', alignItems: 'center', gap: '0.4rem 0.6rem', marginBottom: '0.9rem' }}>
        <span>{item.gloss}</span>
        <span className={`kind-badge ${item.register === '書面' ? 'k-form' : 'k-same'}`}>{item.register}</span>
        {item.passive ? <span className="kind-badge k-local">被動義</span> : null}
      </div>

      <div className="chips">
        {options.map((verbText) => {
          const isCorrectOpt = picked !== null && verbText === answer;
          const isWrongPick = picked !== null && verbText === picked && verbText !== answer;
          return (
            <button
              key={verbText}
              type="button"
              disabled={picked !== null}
              className={`chip${isCorrectOpt ? ' pitfall-good' : isWrongPick ? ' pitfall-bad' : ''}`}
              onClick={() => handleAnswer(verbText)}
            >
              <b lang="de">{verbText}</b>
              {picked !== null && VERB_HINTS[verbText] ? <small>{VERB_HINTS[verbText]}</small> : null}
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
                ✗ 答錯了，正確搭配是 <span lang="de">{item.phrase}</span>
              </>
            )}
          </p>

          <div className="row" style={{ flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem 0.7rem', marginBottom: '0.55rem' }}>
            <SpeakButton text={item.phrase} lang={lang.ttsLang} />
            <b lang="de" style={{ fontSize: '1.15rem' }}>{item.phrase}</b>
            <span className="muted small">{item.gloss}</span>
            {item.simple ? (
              <span className="small">
                （對應單一動詞：<DeInlineWord w={item.simple} />
                {item.passive ? '，本片語為被動義' : ''}）
              </span>
            ) : null}
          </div>

          <ul className="sentences filler-examples">
            <BoldVerbSentenceRow
              lang={lang}
              sentence={item.example.sentence}
              pieces={item.example.pieces}
              gloss={item.example.gloss}
              tag={item.phrase}
            />
          </ul>

          <div className="row" style={{ flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', marginTop: '0.85rem' }}>
            <span className="small" style={{ display: 'inline-flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.35rem 0.6rem' }}>
              <span>
                名詞：<DeInlineWord w={item.noun} />
              </span>
              <NounCrossLinks item={item} hasAblaut={hasAblaut} hasRootMatrix={hasRootMatrix} />
              <span>
                動詞：<DeInlineWord w={item.verb} />
              </span>
            </span>
            <button type="button" className="btn primary" onClick={nextQuestion}>
              下一題 →
            </button>
          </div>
        </div>
      ) : (
        <p className="muted small" style={{ marginTop: '0.85rem', marginBottom: 0 }}>
          點選最適合填入「＿＿」的功能動詞（選項已排除同名詞片語也成立的動詞）。
        </p>
      )}
    </div>
  );
}

export default function NvvTopic({ lang }: { lang: LanguageModule }) {
  const currentLang = useLang() ?? lang;
  const hasRootMatrix = currentLang.articles.some((a) => a.id === 'root-matrix');
  const hasAblaut = currentLang.articles.some((a) => a.id === 'ablaut');

  const [selectedVerb, setSelectedVerb] = useState<string | null>(null);
  const open = useWordPanel();
  const [q, setQ] = useState('');

  const filtered = NVV.filter(
    (item) => (!selectedVerb || item.verb.text === selectedVerb) && matchesNvv(item, q),
  );
  const selectedVerbWord = selectedVerb ? FUNC_VERB_WORDS.get(selectedVerb) : undefined;

  return (
    <>
      <p>
        B2～C1 的新聞、公文與考試寫作常使用「名詞＋功能動詞」（Nomen-Verb-Verbindungen／Funktionsverbgefüge）來取代單一動詞：例如用{' '}
        <b lang="de">zur Verfügung stellen</b> 代替 <DeInlineWord w={NVV[0].simple!} />、用{' '}
        <b lang="de">in Betracht ziehen</b> 代替 <b lang="de">erwägen</b>。片語裡的介系詞與功能動詞都是固定搭配，換掉就會變成不道地或錯誤的德文。
      </p>
      <div className="callout">
        <p style={{ marginBottom: '0.35rem' }}>
          <b>主動 vs 狀態／被動對照：</b>
          同一個名詞常配成對的功能動詞：<b lang="de">stellen</b>（主動提供／提出）↔ <b lang="de">stehen</b>（處於該狀態）、
          <b lang="de">bringen</b>（主動表達／完成）↔ <b lang="de">kommen</b>（顯現／被提及，常帶被動義）、
          <b lang="de">setzen</b>（使生效／啟動）↔ <b lang="de">treten</b>（正式生效／取得聯繫）。
        </p>
        <p style={{ margin: 0 }}>
          點 🔊 可聽整組片語或例句，點單字可開啟抽屜查詢（名詞依性別上色：<span className="de-art g-m">der</span> 陽性藍、
          <span className="de-art g-f">die</span> 陰性紅、<span className="de-art g-n">das</span> 中性綠）。若名詞也收錄在詞根矩陣或母音交替名詞專題中，會附上直達連結。
        </p>
      </div>

      <TopicTabs
        tabs={[
          {
            id: 'by-verb',
            label: `依動詞（${NVV.length}）`,
            content: (
              <>
                <div className="chips" style={{ marginTop: '0.9rem' }}>
                  <Chip
                    on={selectedVerb === null}
                    onClick={() => setSelectedVerb(null)}
                    label="全部"
                    sub={NVV.length}
                  />
                  {VERB_ORDER.map((verb) => (
                    <Chip
                      key={verb}
                      on={selectedVerb === verb}
                      onClick={() => setSelectedVerb(verb)}
                      label={<span lang="de">{verb}</span>}
                      sub={VERB_COUNTS.get(verb) ?? 0}
                    />
                  ))}
                </div>

                <div className="toolbar" style={{ alignItems: 'center' }}>
                  <label className="field inline" style={{ flex: '1 1 18rem' }}>
                    <input
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="搜尋：片語、名詞、功能動詞、單一動詞、中文或例句"
                    />
                  </label>
                  {selectedVerb || q.trim() ? (
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        setSelectedVerb(null);
                        setQ('');
                      }}
                    >
                      清除
                    </button>
                  ) : null}
                </div>

                {selectedVerbWord ? (
                  <div className="callout" style={{ marginTop: '0.3rem' }}>
                    <div className="row" style={{ flexWrap: 'wrap', alignItems: 'baseline', gap: '0.4rem 0.65rem' }}>
                      <DeInlineWord w={selectedVerbWord} />
                      <span className="badge" style={{ marginLeft: 0 }}>
                        {VERB_COUNTS.get(selectedVerbWord.text) ?? 0} 組
                      </span>
                      {selectedVerbWord.aux === 'sein' ? (
                        <span className="kind-badge k-sense">完成式 sein</span>
                      ) : null}
                      <span className="small muted">{VERB_HINTS[selectedVerbWord.text]}</span>
                    </div>
                  </div>
                ) : null}

                {selectedVerb || q.trim() ? (
                  <p className="muted small">
                    顯示 {filtered.length} / {NVV.length} 組
                  </p>
                ) : null}

                <AddSet lang={lang} words={filtered.map(nvvEntry)} what={selectedVerb || q.trim() ? '這些片語' : '全部片語'} />

                <div className="filler-list">
                  {filtered.map((item) => (
                    <div key={item.id} className="filler">
                      <div className="filler-head">
                        <div className="filler-main" style={{ alignItems: 'center' }}>
                          <span className="filler-word">
                            <button type="button" className="iw" lang="de" title={item.gloss} onClick={() => open(lang, nvvEntry(item))}>
                              {item.phrase}
                            </button>
                          </span>
                          {item.prep && item.prepCase ? (
                            <span className="badge mono" lang="de" style={{ marginLeft: 0 }}>
                              {item.prep} +{item.prepCase === 'akk' ? 'Akk' : 'Dat'}
                            </span>
                          ) : null}
                        </div>
                        <div className="filler-badges">
                          <span className={`kind-badge ${item.register === '書面' ? 'k-form' : 'k-same'}`}>
                            {item.register}
                          </span>
                          {item.passive ? <span className="kind-badge k-local">被動義</span> : null}
                        </div>
                      </div>

                      <p className="filler-meaning">{item.gloss} <span className="en" lang="en">{item.en}</span></p>

                      <div
                        className="small muted"
                        style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '0.25rem 0.85rem', marginBottom: '0.35rem' }}
                      >
                        <span style={{ display: 'inline-flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '0.3rem 0.45rem' }}>
                          名詞：<DeInlineWord w={item.noun} />
                          <NounCrossLinks item={item} hasAblaut={hasAblaut} hasRootMatrix={hasRootMatrix} />
                        </span>
                        <span>
                          功能動詞：<DeInlineWord w={item.verb} />
                        </span>
                        {item.simple ? (
                          <span>
                            對應單一動詞：<DeInlineWord w={item.simple} />（{item.simple.gloss}
                            {item.passive ? '；本片語為被動義' : ''}）
                          </span>
                        ) : null}
                      </div>

                      <ul className="sentences filler-examples">
                        <BoldVerbSentenceRow
                          lang={lang}
                          sentence={item.example.sentence}
                          pieces={item.example.pieces}
                          gloss={item.example.gloss}
                        />
                      </ul>
                    </div>
                  ))}
                  {!filtered.length ? <p className="empty">找不到符合條件的片語。</p> : null}
                </div>
              </>
            ),
          },
          {
            id: 'quiz',
            label: '練習',
            content: (
              <>
                <h2>練習：選對功能動詞</h2>
                <NvvQuiz lang={lang} hasAblaut={hasAblaut} hasRootMatrix={hasRootMatrix} />
              </>
            ),
          },
        ]}
      />
    </>
  );
}
