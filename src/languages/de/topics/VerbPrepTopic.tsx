import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { useLang } from '../../../pages/useLang';
import { SpeakButton } from '../../../components/Speak';
import {
  CategoryChips,
  Chip,
  ExpandGroup,
  Expandable,
  SentenceRow,
  TopicTabs,
  sentenceLookup,
  textMatches,
} from '../../../components/TopicKit';
import { DeGroups, type DeGroup } from '../DeGroups';
import { DeAddSet, DeInlineWord, DeWordChip } from '../DeWordChip';
import { POS_LABEL, headword } from '../lexicon';
import { splitSentenceByPieces } from './confusables';
import {
  CASE_QUIZ_ITEMS,
  CONTRAST_NOTES,
  PREP_LABELS,
  PREP_ORDER,
  PREP_SENSES,
  VERB_PREPS,
  WO_WER_QUIZ_ITEMS,
  contrastGroups,
  prepCompound,
  type PrepCase,
  type PrepKey,
  type PrepSense,
  type VerbPrep,
} from './verbPrep';

const BY_ID = new Map(VERB_PREPS.map((item) => [item.id, item]));
const SENSE_BY_ID = new Map(PREP_SENSES.map((s) => [s.id, s]));
const CONTRAST_GROUPS = contrastGroups();
const STARS = { 3: '★★★', 2: '★★', 1: '★' } as const;

const caseLabel = (c: PrepCase) => (c === 'akk' ? '+Akk' : '+Dat');
const fullCaseLabel = (prep: string, c: PrepCase) => `${prep} ${caseLabel(c)}`;

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function wholeWordRegex(word: string): RegExp {
  return new RegExp(`(?<![A-Za-zÄÖÜäöüß])${escapeRegExp(word)}(?![A-Za-zÄÖÜäöüß])`, 'i');
}

function wholeWordCount(sentence: string, word: string): number {
  const re = new RegExp(`(?<![A-Za-zÄÖÜäöüß])${escapeRegExp(word)}(?![A-Za-zÄÖÜäöüß])`, 'gi');
  return (sentence.match(re) ?? []).length;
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

function matchesEntry(item: VerbPrep, q: string): boolean {
  const sense = item.sense ? SENSE_BY_ID.get(item.sense) : undefined;
  return textMatches(q, [
    item.id,
    item.word.text,
    headword(item.word),
    item.word.morph,
    item.word.gloss,
    item.word.en,
    item.prep,
    caseLabel(item.case),
    item.gloss,
    item.note,
    item.object,
    sense?.cue,
    sense?.note,
    ...item.examples.flatMap((e) => [e.sentence, e.gloss]),
    ...(item.related ?? []).flatMap((r) => [r.text, headword(r), r.gloss]),
  ]);
}

function toDeGroup(sense: PrepSense, entries: VerbPrep[]): DeGroup {
  const exceptWords = (sense.exceptIds ?? [])
    .map((id) => BY_ID.get(id)?.word)
    .filter((w): w is NonNullable<typeof w> => Boolean(w));
  return {
    id: sense.id,
    cue: sense.cue,
    result: fullCaseLabel(sense.prep, sense.case),
    stars: sense.stars,
    note: sense.note,
    words: entries.map((e) => e.word),
    ...(exceptWords.length ? { except: exceptWords } : {}),
  };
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

/** Deterministic option shuffle so SSR and client hydration agree. */
function stableOrder(seed: string, items: string[]): string[] {
  const hash = (s: string) => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };
  return [...items].sort((a, b) => hash(`${seed}:${a}`) - hash(`${seed}:${b}`));
}

interface PrepQuizItem {
  id: string;
  item: VerbPrep;
  sentence: string;
  gloss: string;
  target: string;
  kind: 'prep' | 'da' | 'wo';
  options: string[];
  blanked: [string, string];
}

const PREP_QUIZ_ITEMS: PrepQuizItem[] = (() => {
  const items: PrepQuizItem[] = [];
  for (const item of VERB_PREPS) {
    for (const [exIdx, ex] of item.examples.entries()) {
      const da = prepCompound(item.prep, 'da');
      const wo = prepCompound(item.prep, 'wo');
      let found: { word: string; kind: 'prep' | 'da' | 'wo' } | null = null;

      if (wholeWordCount(ex.sentence, wo) === 1) {
        found = { word: wo, kind: 'wo' };
      } else if (wholeWordCount(ex.sentence, da) === 1) {
        found = { word: da, kind: 'da' };
      } else if (wholeWordCount(ex.sentence, item.prep) === 1) {
        found = { word: item.prep, kind: 'prep' };
      }

      if (!found) continue;
      const m = wholeWordRegex(found.word).exec(ex.sentence);
      if (!m || m.index === undefined) continue;
      const matchedText = m[0];
      const before = ex.sentence.slice(0, m.index);
      const after = ex.sentence.slice(m.index + matchedText.length);

      const contrastPreps = (item.contrast ?? [])
        .map((cid) => BY_ID.get(cid)?.prep)
        .filter((p): p is PrepKey => Boolean(p) && p !== item.prep);
      const uniqueContrastPreps = Array.from(new Set(contrastPreps));
      const restPool = PREP_ORDER.filter((p) => p !== item.prep && !uniqueContrastPreps.includes(p));
      const distractorPreps = [
        ...uniqueContrastPreps,
        ...stableOrder(`${item.id}:${exIdx}`, restPool),
      ].slice(0, 3);

      const cap = (s: string) => (m.index === 0 ? s[0].toUpperCase() + s.slice(1) : s);
      const rawDistractors = distractorPreps.map((p) => (found!.kind === 'prep' ? p : prepCompound(p, found!.kind)));
      const rawAnswer = found.kind === 'prep' ? item.prep : found.word;
      const answerLabel = cap(rawAnswer);
      const distractors = rawDistractors.map(cap);
      const options = stableOrder(`opt:${item.id}:${exIdx}`, [answerLabel, ...distractors]);

      items.push({
        id: `${item.id}-${exIdx}`,
        item,
        sentence: ex.sentence,
        gloss: ex.gloss,
        target: answerLabel,
        kind: found.kind,
        options,
        blanked: [before, after],
      });
      break;
    }
  }
  return items;
})();

const DA_CLAUSE_EXAMPLES = VERB_PREPS.flatMap((item) => {
  const da = prepCompound(item.prep, 'da');
  const re = wholeWordRegex(da);
  return item.examples
    .filter((ex) => re.test(ex.sentence) && (ex.sentence.includes(', dass') || ex.sentence.includes(', ob') || ex.sentence.includes(', wie') || ex.sentence.includes(' zu ')))
    .map((ex) => ({ item, ex, tag: `${da}（${headword(item.word)}）` }));
}).slice(0, 12);

const WO_QUESTION_EXAMPLES = VERB_PREPS.flatMap((item) => {
  const wo = prepCompound(item.prep, 'wo');
  const re = wholeWordRegex(wo);
  return item.examples
    .filter((ex) => ex.sentence.includes('?') && re.test(ex.sentence))
    .map((ex) => ({ item, ex, tag: `${wo}（${fullCaseLabel(item.prep, item.case)}）` }));
}).slice(0, 10);

const PERSON_QUESTION_EXAMPLES = VERB_PREPS.flatMap((item) =>
  item.examples
    .filter((ex) => ex.sentence.includes('?') && /\b(wen|wem)\b/i.test(ex.sentence))
    .map((ex) => ({ item, ex, tag: `${item.prep} ${item.case === 'akk' ? 'wen' : 'wem'}（${fullCaseLabel(item.prep, item.case)}）` })),
).slice(0, 10);

type QuizMode = 'prep' | 'case' | 'wower';

function SenseLine({ item }: { item: VerbPrep }) {
  const sense = item.sense ? SENSE_BY_ID.get(item.sense) : undefined;
  return (
    <div className="muted small" style={{ marginTop: '0.25rem' }}>
      格：<b lang="de">{fullCaseLabel(item.prep, item.case)}</b>
      {' · '}
      {sense ? (
        <>
          傾向組：{sense.cue} <span className="stars">{STARS[sense.stars]}</span>
        </>
      ) : (
        '分類：其他（個別記憶）'
      )}
    </div>
  );
}

function PracticePanel({ lang }: { lang: LanguageModule }) {
  const [mode, setMode] = useState<QuizMode>('prep');
  const [poolPos, setPoolPos] = useState(0);
  const [queue, setQueue] = useState<number[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const poolLength =
    mode === 'prep'
      ? PREP_QUIZ_ITEMS.length
      : mode === 'case'
        ? CASE_QUIZ_ITEMS.length
        : WO_WER_QUIZ_ITEMS.length;
  const idx = poolPos % poolLength;

  const switchMode = (next: QuizMode) => {
    if (next === mode) return;
    setMode(next);
    setPoolPos(0);
    setQueue([]);
    setPicked(null);
  };

  const answer = (choice: string, correct: string) => {
    if (picked !== null) return;
    setPicked(choice);
    setScore((prev) => ({
      correct: prev.correct + (choice === correct ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  const nextQuestion = () => {
    const deck = queue.length > 0 ? queue : shuffleIndices(poolLength, idx);
    const [nextIdx, ...rest] = deck;
    setPoolPos(nextIdx);
    setQueue(rest);
    setPicked(null);
  };

  let promptNode: ReactNode;
  let hintText = '';
  let options: string[] = [];
  let correct = '';
  let activeItem: VerbPrep | undefined;
  let fullSentence = '';
  let fullGloss = '';

  if (mode === 'prep') {
    const q = PREP_QUIZ_ITEMS[idx];
    activeItem = q.item;
    options = q.options;
    correct = q.target;
    fullSentence = q.sentence;
    fullGloss = q.gloss;
    hintText =
      q.kind === 'prep'
        ? `提示中文：${q.gloss}`
        : `這句使用複合詞（${q.kind}- 形式），提示中文：${q.gloss}`;
    promptNode = (
      <>
        {q.blanked[0]}
        <span className="pattern">{picked !== null ? q.target : '＿＿＿'}</span>
        {q.blanked[1]}
      </>
    );
  } else if (mode === 'case') {
    const q = CASE_QUIZ_ITEMS[idx];
    activeItem = BY_ID.get(q.verbPrepId);
    options = ['den', 'dem'];
    correct = activeItem?.case === 'akk' ? 'den' : 'dem';
    const [before, after] = q.prompt.split('＿');
    fullSentence = `${before}${correct}${after}`;
    fullGloss = q.gloss;
    hintText = `陽性單數名詞 ${q.noun}：${q.gloss}`;
    promptNode = (
      <>
        {before}
        <span className="pattern">{picked !== null ? correct : '＿'}</span>
        {after}
      </>
    );
  } else {
    const q = WO_WER_QUIZ_ITEMS[idx];
    activeItem = BY_ID.get(q.verbPrepId);
    options = q.options;
    correct = q.correctQuestion;
    fullSentence = q.answerSentence;
    fullGloss = q.answerGloss;
    hintText = '判斷答句中的對象是「事物」還是「人」，選出正確的問句（事物用 wo-，人用介系詞＋wen／wem）。';
    promptNode = (
      <>
        <span className="who-tag">答句</span> {q.answerSentence}
        <div className="muted small" style={{ marginTop: '0.2rem', fontFamily: 'inherit' }}>
          {q.answerGloss}
        </div>
      </>
    );
  }

  const isRight = picked === correct;

  return (
    <div className="tool-card quiz">
      <div className="chips" style={{ marginBottom: '0.9rem' }}>
        <Chip on={mode === 'prep'} onClick={() => switchMode('prep')} label="選介系詞" sub={`${PREP_QUIZ_ITEMS.length} 題`} />
        <Chip on={mode === 'case'} onClick={() => switchMode('case')} label="選格（den／dem）" sub={`${CASE_QUIZ_ITEMS.length} 題`} />
        <Chip on={mode === 'wower'} onClick={() => switchMode('wower')} label="wo- 還是 wer" sub={`${WO_WER_QUIZ_ITEMS.length} 題`} />
      </div>

      <div className="row" style={{ flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: '0.9rem' }}>
        <span className="muted small">
          本輪答對 <b>{score.correct}</b> / {score.total} 題
        </span>
        {score.total > 0 ? (
          <button type="button" className="link-button small" onClick={() => setScore({ correct: 0, total: 0 })}>
            歸零
          </button>
        ) : null}
      </div>

      <div className="sentence" lang={lang.code} style={{ fontSize: '1.2rem', lineHeight: 1.7, margin: '0.6rem 0 0.4rem' }}>
        {promptNode}
      </div>
      <p className="muted small" style={{ margin: '0 0 0.9rem' }}>
        {hintText}
      </p>

      <div className="chips">
        {options.map((opt) => {
          const isCorrectOpt = picked !== null && opt === correct;
          const isWrongPick = picked !== null && opt === picked && opt !== correct;
          return (
            <button
              key={opt}
              type="button"
              disabled={picked !== null}
              className={`chip${isCorrectOpt ? ' pitfall-good' : isWrongPick ? ' pitfall-bad' : ''}`}
              onClick={() => answer(opt, correct)}
            >
              <b lang="de">{opt}</b>
            </button>
          );
        })}
      </div>

      {picked !== null && activeItem ? (
        <div style={{ marginTop: '1rem', paddingTop: '0.9rem', borderTop: '1px solid var(--line)' }}>
          <p className={`verdict ${isRight ? 'good' : 'bad'}`} style={{ margin: '0 0 0.4rem', fontWeight: 600 }}>
            {isRight ? '✓ 答對了！' : <>✗ 答錯了，正確答案是 <span lang="de">{correct}</span></>}
          </p>
          <SenseLine item={activeItem} />
          <ul className="sentences filler-examples" style={{ marginTop: '0.5rem' }}>
            {mode === 'wower' ? (
              <SentenceRow
                lang={lang}
                text={correct}
                tag="正確問句"
              />
            ) : null}
            <SentenceRow
              lang={lang}
              text={fullSentence}
              gloss={fullGloss}
              tag={`${headword(activeItem.word)} ${fullCaseLabel(activeItem.prep, activeItem.case)}`}
            />
          </ul>
          <div className="row" style={{ flexWrap: 'wrap', justifyContent: 'space-between', marginTop: '0.85rem' }}>
            <span className="small">
              查字典與聽發音：<DeInlineWord w={activeItem.word} colloc />
            </span>
            <button type="button" className="btn primary" onClick={nextQuestion}>
              下一題 →
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function VerbPrepTopic({ lang }: { lang: LanguageModule }) {
  const currentLang = useLang() ?? lang;
  const hasInsepVocab = currentLang.vocab.some((s) => s.id === 'inseparable');
  const [selectedPrep, setSelectedPrep] = useState<PrepKey | null>(null);
  const [q, setQ] = useState('');

  const filtered = VERB_PREPS.filter((item) => {
    if (selectedPrep && item.prep !== selectedPrep) return false;
    return matchesEntry(item, q);
  });

  const visiblePreps = selectedPrep ? [selectedPrep] : PREP_ORDER.filter((p) => filtered.some((item) => item.prep === p));

  const verbCount = VERB_PREPS.filter((item) => item.word.pos === 'V').length;
  const nonVerbCount = VERB_PREPS.length - verbCount;

  return (
    <>
      <p>
        到了 B2，最常卡住的往往不是單字本身，而是它接哪個介系詞與哪一格：例如{' '}
        <DeInlineWord w={BY_ID.get('freuen-auf')!.word} colloc />（期待未來）還是{' '}
        <DeInlineWord w={BY_ID.get('freuen-ueber')!.word} colloc />（為已發生的事開心）、
        <DeInlineWord w={BY_ID.get('angst-vor')!.word} colloc />（害怕本身）還是{' '}
        <DeInlineWord w={BY_ID.get('angst-um')!.word} colloc />（擔心安危）。本頁收錄 {VERB_PREPS.length} 組常用搭配（動詞 {verbCount}、名詞與形容詞 {nonVerbCount}），依介系詞＋格的傾向分模組記憶。
      </p>

      <div className="callout">
        <p>
          <b>格的快速規則：</b>固定接 Dativ 的介系詞有 <code>mit</code>、<code>von</code>、<code>zu</code>、<code>aus</code>、<code>bei</code>、<code>nach</code>、<code>seit</code>；固定接 Akkusativ 的有 <code>für</code>、<code>um</code>、<code>gegen</code>、<code>durch</code>、<code>ohne</code>。兩格介系詞搭配動詞時通常固定一格：<code>über</code> 幾乎都接 Akk、<code>vor</code> 幾乎都接 Dat（★★）；<code>an</code> 依傾向分 Akk／Dat；<code>auf</code> 大多接 Akk（<code>bestehen auf</code>、<code>beruhen auf</code> 等少數接 Dat）。
        </p>
      </div>

      <TopicTabs
        tabs={[
          {
            id: 'by-prep',
            label: '依介系詞',
            content: (
              <>
                <div className="toolbar">
                  <label className="field inline" style={{ flex: '1 1 18rem' }}>
                    <input
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="搜尋：動詞、名詞、介系詞、中文釋義或例句"
                    />
                  </label>
                  {q.trim() ? (
                    <button type="button" className="btn" onClick={() => setQ('')}>
                      清除
                    </button>
                  ) : null}
                </div>

                <CategoryChips
                  items={VERB_PREPS}
                  of={(item) => item.prep as PrepKey}
                  labels={PREP_LABELS}
                  value={selectedPrep}
                  onChange={setSelectedPrep}
                  style={{ marginBottom: '0.8rem' }}
                />

                {q.trim() || selectedPrep ? (
                  <p className="muted small">
                    顯示 {filtered.length} / {VERB_PREPS.length} 筆搭配
                  </p>
                ) : null}

                {visiblePreps.map((prep) => {
                  const prepItems = filtered.filter((item) => item.prep === prep);
                  if (!prepItems.length) return null;
                  const senses = PREP_SENSES.filter((s) => s.prep === prep);
                  const senseGroups = senses
                    .map((s) => toDeGroup(s, prepItems.filter((item) => item.sense === s.id)))
                    .filter((g) => g.words.length > 0);
                  const otherItems = prepItems.filter((item) => !item.sense);

                  return (
                    <section key={prep} style={{ marginTop: '1.3rem' }}>
                      <h2 lang="de">{PREP_LABELS[prep].title}</h2>
                      <p className="muted small" style={{ marginTop: '-0.2rem' }}>{PREP_LABELS[prep].desc}</p>

                      {senseGroups.length > 0 ? <DeGroups groups={senseGroups} showMorph colloc /> : null}

                      <ExpandGroup>
                        <div className="filler-list">
                          {senses.map((sense) => {
                            const entries = prepItems.filter((item) => item.sense === sense.id);
                            if (!entries.length) return null;
                            return (
                              <div key={`${sense.id}-cards`}>
                                <h3 style={{ margin: '0.9rem 0 0.35rem', fontSize: '0.95rem' }}>
                                  {sense.cue}{' '}
                                  <span className="muted small" lang="de">{fullCaseLabel(sense.prep, sense.case)}</span>
                                </h3>
                                <div className="filler-list" style={{ marginTop: 0 }}>
                                  {entries.map((item) => (
                                    <EntryCard key={item.id} lang={lang} item={item} hasInsepVocab={hasInsepVocab} />
                                  ))}
                                </div>
                              </div>
                            );
                          })}

                          {otherItems.length > 0 ? (
                            <div>
                              <h3 style={{ margin: '0.9rem 0 0.35rem', fontSize: '0.95rem' }}>其他（個別記憶）</h3>
                              <div className="filler-list" style={{ marginTop: 0 }}>
                                {otherItems.map((item) => (
                                  <EntryCard key={item.id} lang={lang} item={item} hasInsepVocab={hasInsepVocab} />
                                ))}
                              </div>
                              <DeAddSet words={otherItems.map((item) => item.word)} colloc />
                            </div>
                          ) : null}
                        </div>
                      </ExpandGroup>
                    </section>
                  );
                })}

                {!filtered.length ? <p className="empty">找不到符合條件的搭配。</p> : null}
              </>
            ),
          },
          {
            id: 'contrast',
            label: `對照（${CONTRAST_GROUPS.length}）`,
            content: (
              <>
                <h2>容易混淆的介系詞對照</h2>
                <p className="muted small">
                  同一個動詞換介系詞，意思或受詞角色就完全不同；把整組放在一起記最不容易混。
                </p>
                <div className="filler-list">
                  {CONTRAST_GROUPS.map((group) => {
                    const tip = CONTRAST_NOTES[group[0].id];
                    const gridClass = group.length === 3 ? 'redup-contrast cols-3' : 'vs';
                    return (
                      <div key={group.map((g) => g.id).join(':')} className="filler">
                        <div className="filler-head" style={{ marginBottom: '0.6rem' }}>
                          <span className="filler-word" lang="de">
                            {group.map((g) => `${headword(g.word)} ${g.prep}`).join(' ／ ')}
                          </span>
                        </div>
                        <div className={gridClass}>
                          {group.map((item) => {
                            const sample = item.examples[0];
                            return (
                              <div key={item.id} className="redup-card">
                                <div className="row" style={{ flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.3rem' }}>
                                  <DeWordChip w={item.word} showMorph colloc />
                                </div>
                                <div style={{ marginBottom: '0.3rem' }}>
                                  <span className="pattern" lang="de">
                                    {item.object ? `${item.object} ` : ''}
                                    {fullCaseLabel(item.prep, item.case)}
                                  </span>
                                </div>
                                <p className="small" style={{ margin: '0.2rem 0 0.4rem' }}>{item.gloss}</p>
                                <ul className="sentences filler-examples">
                                  <BoldVerbSentenceRow
                                    lang={lang}
                                    sentence={sample.sentence}
                                    pieces={sample.pieces}
                                    gloss={sample.gloss}
                                  />
                                </ul>
                              </div>
                            );
                          })}
                        </div>
                        {tip ? (
                          <p className="filler-note" style={{ marginTop: '0.65rem' }}>
                            <b>怎麼分：</b>
                            {tip}
                          </p>
                        ) : null}
                        <DeAddSet words={group.map((item) => item.word)} colloc />
                      </div>
                    );
                  })}
                </div>
              </>
            ),
          },
          {
            id: 'da-wo',
            label: 'da-／wo-',
            content: (
              <>
                <h2>da-／wo- 複合詞與問句</h2>
                <p>
                  代替「介系詞＋事物」時，德語會把 <code>da-</code>／<code>wo-</code> 和介系詞合寫成一個詞。介系詞若以<strong>母音開頭</strong>（a、e、i、o、u、ä、ö、ü），中間多插一個 <code>r</code>（例如 <code>da + r + auf → darauf</code>、<code>wo + r + über → worüber</code>）。
                </p>

                <div className="vs">
                  <div className="card">
                    <div className="card-title">指事物：用 da-／wo-</div>
                    <p className="muted small">
                      代替事件、物品、整段子句（dass／ob／wie 或 zu 不定式），或對事物發問。
                    </p>
                    <p lang="de">
                      <b>Ich warte darauf.</b>／<b>Worauf wartest du?</b>
                    </p>
                    <p lang="de" className="muted small">
                      Ich freue mich <b>darauf, dass</b> du kommst.
                    </p>
                  </div>
                  <div className="card">
                    <div className="card-title">指人：介系詞＋代名詞／wen／wem</div>
                    <p className="muted small">
                      對象是「人」時<strong>不能</strong>用 da-／wo-，要保留介系詞再加人稱代名詞或疑問代名詞（Akk 用 wen、Dat 用 wem）。
                    </p>
                    <p lang="de">
                      <b>Ich warte auf ihn.</b>／<b>Auf wen wartest du?</b>
                    </p>
                    <p lang="de" className="muted small">
                      <b>Mit wem</b> hast du gesprochen?
                    </p>
                  </div>
                </div>

                <h3>常見複合詞對照表</h3>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>介系詞</th>
                        <th>規則</th>
                        <th>da-（代替那件事）</th>
                        <th>wo-（問什麼事）</th>
                        <th>問人</th>
                      </tr>
                    </thead>
                    <tbody>
                      {PREP_ORDER.map((prep) => {
                        const vowel = /^[aeiouäöü]/.test(prep);
                        const defaultCase: PrepCase =
                          prep === 'auf' || prep === 'an' || prep === 'über' || prep === 'um' || prep === 'in' || prep === 'für' || prep === 'gegen'
                            ? 'akk'
                            : 'dat';
                        return (
                          <tr key={prep}>
                            <td lang="de"><b>{prep}</b></td>
                            <td className="muted small">{vowel ? '母音開頭 → 加 r' : '子音開頭 → 直接接'}</td>
                            <td lang="de" className="mono">{prepCompound(prep, 'da')}</td>
                            <td lang="de" className="mono">{prepCompound(prep, 'wo')}</td>
                            <td lang="de" className="mono">
                              {prep === 'an' || prep === 'auf'
                                ? `${prep} wen／wem`
                                : `${prep} ${defaultCase === 'akk' ? 'wen' : 'wem'}`}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <h3>da- 帶出子句（dass／ob／wie／zu）</h3>
                <ul className="sentences">
                  {DA_CLAUSE_EXAMPLES.map(({ item, ex, tag }) => (
                    <SentenceRow key={`${item.id}-${ex.sentence}`} lang={lang} text={ex.sentence} gloss={ex.gloss} tag={tag} />
                  ))}
                </ul>

                <h3>wo- 問事物</h3>
                <ul className="sentences">
                  {WO_QUESTION_EXAMPLES.map(({ item, ex, tag }) => (
                    <SentenceRow key={`${item.id}-${ex.sentence}`} lang={lang} text={ex.sentence} gloss={ex.gloss} tag={tag} />
                  ))}
                </ul>

                <h3>問人（不用 wo-，用 wen／wem）</h3>
                <ul className="sentences">
                  {PERSON_QUESTION_EXAMPLES.map(({ item, ex, tag }) => (
                    <SentenceRow key={`${item.id}-${ex.sentence}`} lang={lang} text={ex.sentence} gloss={ex.gloss} tag={tag} />
                  ))}
                </ul>
              </>
            ),
          },
          {
            id: 'practice',
            label: '練習',
            content: (
              <>
                <h2>三種題型練習</h2>
                <PracticePanel lang={lang} />
              </>
            ),
          },
        ]}
      />
    </>
  );
}

function EntryCard({
  lang,
  item,
  hasInsepVocab,
}: {
  lang: LanguageModule;
  item: VerbPrep;
  hasInsepVocab: boolean;
}) {
  const contrastPeers = (item.contrast ?? [])
    .map((id) => BY_ID.get(id))
    .filter((x): x is VerbPrep => Boolean(x));

  const head = (
    <div className="filler-head">
      <div className="filler-main">
        <span className="filler-word">
          <DeInlineWord w={item.word} colloc />
        </span>
        {item.object ? (
          <span className="muted small" lang="de">
            {item.object}
          </span>
        ) : null}
        <span className="pattern" lang="de">
          {fullCaseLabel(item.prep, item.case)}
        </span>
        <span className="muted">{item.gloss}</span>
      </div>
      <div className="filler-badges">
        {item.word.pos !== 'V' ? <span className="badge">{POS_LABEL[item.word.pos]}</span> : null}
        {item.object ? <span className="badge">雙受詞</span> : null}
        {!item.sense ? <span className="badge">其他</span> : null}
      </div>
    </div>
  );

  return (
    <Expandable className="filler" head={head} label={`例句與說明（${item.examples.length}）`}>
      <ul className="sentences filler-examples">
        {item.examples.map((ex) => (
          <BoldVerbSentenceRow
            key={ex.sentence}
            lang={lang}
            sentence={ex.sentence}
            pieces={ex.pieces}
            gloss={ex.gloss}
          />
        ))}
      </ul>

      {item.note ? (
        <p className="filler-note">
          <b>說明：</b>
          {item.note}
          {item.id === 'antworten-auf' && hasInsepVocab ? (
            <>
              {' '}
              <Link to="/de/vocab/inseparable" className="small-link">
                看不可分前綴 be- 的用法 →
              </Link>
            </>
          ) : null}
        </p>
      ) : null}

      {contrastPeers.length > 0 ? (
        <p className="filler-note muted small">
          <b>容易混淆：</b>
          {contrastPeers.map((peer, i) => (
            <span key={peer.id}>
              {i > 0 ? '、' : ''}
              <DeInlineWord w={peer.word} colloc />{' '}
              <span lang="de">{fullCaseLabel(peer.prep, peer.case)}</span>（{peer.gloss}）
            </span>
          ))}
        </p>
      ) : null}

      {item.related?.length ? (
        <div className="chips" style={{ marginTop: '0.5rem', alignItems: 'center' }}>
          <span className="muted small">同家族／關聯詞：</span>
          {item.related.map((r) => (
            <DeWordChip key={`${r.pos}-${r.morph}-${r.refl ? 'r' : ''}`} w={r} showMorph />
          ))}
        </div>
      ) : null}
    </Expandable>
  );
}
