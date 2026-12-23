import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { SpeakButton } from '../../../components/Speak';
import { Chip } from '../../../components/TopicKit';
import { DeInlineWord, DeWordChip } from '../DeWordChip';
import {
  CASES,
  CASE_LABEL,
  adjEnding,
  adjStem,
  declineNP,
  type Case,
  type Det,
  type NP,
  type NounInfo,
  type Num,
} from '../decline';
import { ARTICLE, PLURAL_CODE, pluralOf, type DeWord, type Gender } from '../lexicon';
import { DECL_NOUNS } from './declNouns';

const DET_OPTIONS: { id: Det; label: string; sub: string }[] = [
  { id: 'def', label: 'der', sub: '定冠詞' },
  { id: 'dies', label: 'dieser', sub: '指示冠詞' },
  { id: 'indef', label: 'ein', sub: '不定冠詞' },
  { id: 'kein', label: 'kein', sub: '否定冠詞' },
  { id: 'poss', label: 'mein…', sub: '所有格' },
  { id: 'none', label: '無冠詞', sub: '強變化' },
];

const POSS_OPTIONS = ['mein', 'dein', 'sein', 'ihr', 'unser', 'euer', 'Ihr'] as const;
const QUICK_NOUNS = ['Mann', 'Frau', 'Kind', 'Kollege', 'Herr', 'Name', 'Herz', 'Wein', 'Wasser', 'Auto'] as const;
const QUICK_ADJS = ['gut', 'alt', 'hoch', 'dunkel', 'teuer'] as const;
const QUIZ_ADJS = ['gut', 'alt', 'neu', 'klein', 'groß', 'jung', 'kalt', 'hoch', 'dunkel', 'teuer'] as const;

const GENDER_LABEL: Record<Gender, string> = { m: '陽性', f: '陰性', n: '中性' };

const CASE_FRAMES: Record<Case, { sg: string[]; pl: string[] }> = {
  nom: { sg: ['Hier ist'], pl: ['Hier sind'] },
  akk: { sg: ['für', 'ohne', 'Ich sehe'], pl: ['für', 'ohne', 'Ich sehe'] },
  dat: { sg: ['mit', 'von', 'bei'], pl: ['mit', 'von', 'bei'] },
  gen: { sg: ['wegen', 'trotz'], pl: ['wegen', 'trotz'] },
};

function detCue(det: Det, poss: string): string {
  switch (det) {
    case 'def':
      return 'der';
    case 'dies':
      return 'dieser';
    case 'indef':
      return 'ein';
    case 'kein':
      return 'kein';
    case 'poss':
      return poss;
    case 'none':
      return '無冠詞';
  }
}

function nounTag(info: NounInfo): string {
  const tags: string[] = [];
  if (info.nDekl) tags.push('n-Dekl');
  else if (info.sg) tags.push('不規則');
  if (info.plural === null) tags.push('無複數');
  return tags.length ? ` · ${tags.join('、')}` : '';
}

function explainNP(info: NounInfo, det: Det, adjRaw: string, c: Case, num: Num, poss: string, np: NP): string {
  const adj = adjRaw.trim();
  const hasAdj = adj.length > 0;
  const ending = hasAdj ? `-${adjEnding(det, info.gender, c, num)}` : '';
  const bits: string[] = [];

  if (np.signal === 'det') {
    bits.push(
      hasAdj
        ? `規則 2：冠詞「${np.det}」已帶訊號，形容詞退成弱變化 ${ending}`
        : `規則 2：冠詞「${np.det}」已帶性與格訊號`,
    );
  } else if (np.signal === 'adj') {
    const why =
      det === 'none'
        ? '沒有冠詞'
        : det === 'indef' && num === 'pl'
          ? 'ein 無複數（等同無冠詞）'
          : `「${np.det}」沒帶詞尾`;
    bits.push(`規則 3：${why}，訊號移到形容詞（${ending}）`);
  } else if (np.signal === 'noun') {
    bits.push(
      hasAdj
        ? `規則 3 例外：陽／中性單數屬格名詞「${np.noun}」已有字尾，形容詞用 ${ending}`
        : `規則 1：陽／中性單數屬格名詞「${np.noun}」本身帶訊號`,
    );
  } else {
    bits.push(
      det === 'indef' || det === 'kein' || det === 'poss'
        ? `規則 1：「${np.det}」無詞尾且沒有形容詞，未另外標訊號`
        : '規則 1：無冠詞也無形容詞，名詞維持原形',
    );
  }

  if (det === 'poss' && /^euer$/i.test(poss) && np.det !== '' && !/^euer$/i.test(np.det)) {
    bits.push('euer 去 e → eur-');
  }
  if (hasAdj) {
    const stem = adjStem(adj);
    if (stem !== adj) bits.push(`${adj} → ${stem}-`);
  }
  if (num === 'sg') {
    if (info.sg?.[c]) bits.push(`不規則單數 ${info.sg[c]}`);
    else if (info.nDekl && c !== 'nom') {
      bits.push(c === 'gen' && info.genSg ? 'n-Dekl 屬格 -ns' : 'n-Dekl 單數加 -(e)n');
    } else if (c === 'gen' && info.gender !== 'f') {
      bits.push(info.genSg ? `屬格例外 ${info.genSg}` : np.noun.endsWith('es') ? '單數屬格 -es' : '單數屬格 -s');
    }
  } else if (c === 'dat' && info.plural !== null) {
    bits.push(np.noun !== info.plural ? '複數與格補 -n' : '複數已以 -n/-s 結尾');
  }

  return bits.join('；');
}

function NPDisplay({ np }: { np: NP }) {
  const parts: { key: 'det' | 'adj' | 'noun'; text: string }[] = [];
  if (np.det) parts.push({ key: 'det', text: np.det });
  if (np.adj) parts.push({ key: 'adj', text: np.adj });
  parts.push({ key: 'noun', text: np.noun });

  return (
    <span lang="de" className="sentence">
      {parts.map((part, i) => (
        <span key={part.key}>
          {i > 0 ? ' ' : null}
          {np.signal === part.key ? <span className="de-signal">{part.text}</span> : part.text}
        </span>
      ))}
    </span>
  );
}

const npPhrase = (np: NP) => [np.det, np.adj, np.noun].filter(Boolean).join(' ');

interface QuizQuestion {
  nounIndex: number;
  det: Det;
  poss: string;
  adj: string;
  c: Case;
  num: Num;
  frame: string;
}

const INITIAL_QUESTION: QuizQuestion = {
  nounIndex: Math.max(0, DECL_NOUNS.findIndex((d) => d.word.text === 'Freund')),
  det: 'indef',
  poss: 'mein',
  adj: 'alt',
  c: 'dat',
  num: 'sg',
  frame: 'mit',
};

const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];

function randomQuestion(): QuizQuestion {
  const nounIndex = Math.floor(Math.random() * DECL_NOUNS.length);
  const { info } = DECL_NOUNS[nounIndex];
  const det = pick<Det>(['def', 'dies', 'indef', 'kein', 'poss', 'none']);
  const poss = det === 'poss' ? pick(POSS_OPTIONS) : 'mein';
  const adj = pick(QUIZ_ADJS);
  const c = pick(CASES);
  const num: Num = info.plural === null ? 'sg' : Math.random() < 0.5 ? 'sg' : 'pl';
  const frame = pick(CASE_FRAMES[c][num]);
  return { nounIndex, det, poss, adj, c, num, frame };
}

function parseCustomPlural(text: string, rawPlural: string): string | null {
  const p = rawPlural.trim();
  if (!p || p === 'ohne') return null;
  if (PLURAL_CODE.test(p)) return pluralOf({ text, plural: p }) ?? null;
  return p;
}

function DeclensionTableTab() {
  const [mode, setMode] = useState<'preset' | 'custom'>('preset');
  const [selectedText, setSelectedText] = useState('Mann');
  const [customText, setCustomText] = useState('Tisch');
  const [customGender, setCustomGender] = useState<Gender>('m');
  const [customPlural, setCustomPlural] = useState('Tische');
  const [customNDekl, setCustomNDekl] = useState(false);

  const [det, setDet] = useState<Det>('indef');
  const [poss, setPoss] = useState<string>('mein');
  const [adj, setAdj] = useState<string>('gut');

  const presetEntry = DECL_NOUNS.find((d) => d.word.text === selectedText) ?? DECL_NOUNS[0];
  const cleanCustom = customText.trim();
  const activeInfo: NounInfo =
    mode === 'preset'
      ? presetEntry.info
      : {
          text: cleanCustom,
          gender: customGender,
          plural: cleanCustom ? parseCustomPlural(cleanCustom, customPlural) : null,
          ...(customNDekl && customGender === 'm' ? { nDekl: true } : {}),
        };

  const hasValidNoun = activeInfo.text.length > 0;

  return (
    <>
      <div className="chips" style={{ marginBottom: '0.8rem' }}>
        <Chip on={mode === 'preset'} onClick={() => setMode('preset')} label="從常用清單選" sub={`${DECL_NOUNS.length} 個`} />
        <Chip on={mode === 'custom'} onClick={() => setMode('custom')} label="自訂名詞" sub="手動輸入" />
      </div>

      {mode === 'preset' ? (
        <>
          <div className="vs" style={{ alignItems: 'end' }}>
            <label className="field">
              <span>名詞</span>
              <select
                className="voice"
                style={{ maxWidth: '100%', padding: '0.55rem 0.8rem', fontSize: '1rem' }}
                value={presetEntry.word.text}
                onChange={(e) => setSelectedText(e.target.value)}
              >
                {DECL_NOUNS.map(({ word, info }) => (
                  <option key={word.text} value={word.text}>
                    {ARTICLE[info.gender]} {word.text} — {word.gloss}
                    {nounTag(info)}
                  </option>
                ))}
              </select>
            </label>
            <div style={{ marginBottom: '0.6rem' }}>
              <DeWordChip w={presetEntry.word} />
            </div>
          </div>

          <div className="chips" style={{ marginBottom: '0.9rem' }}>
            {QUICK_NOUNS.map((name) => {
              const found = DECL_NOUNS.find((d) => d.word.text === name);
              if (!found) return null;
              return (
                <Chip
                  key={name}
                  on={presetEntry.word.text === name}
                  onClick={() => setSelectedText(name)}
                  label={
                    <span lang="de">
                      <span className={`de-art g-${found.info.gender}`}>{ARTICLE[found.info.gender]}</span> {name}
                    </span>
                  }
                  sub={found.info.nDekl ? 'n-Dekl' : found.info.sg ? '不規則' : found.info.plural === null ? '無複數' : undefined}
                />
              );
            })}
          </div>
        </>
      ) : (
        <div style={{ marginBottom: '0.9rem' }}>
          <div className="vs">
            <label className="field">
              <span>名詞（單數主格）</span>
              <input
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="例如 Tisch、Blume、Fenster"
                lang="de"
              />
            </label>
            <label className="field">
              <span>性</span>
              <select
                className="voice"
                style={{ maxWidth: '100%', padding: '0.55rem 0.8rem', fontSize: '1rem' }}
                value={customGender}
                onChange={(e) => setCustomGender(e.target.value as Gender)}
              >
                <option value="m">der（陽性）</option>
                <option value="f">die（陰性）</option>
                <option value="n">das（中性）</option>
              </select>
            </label>
          </div>
          <div className="vs" style={{ alignItems: 'center' }}>
            <label className="field">
              <span>複數（可填完整複數、代碼如 ¨-e，或留空／ohne）</span>
              <input
                value={customPlural}
                onChange={(e) => setCustomPlural(e.target.value)}
                placeholder="例如 Tische、¨-e、ohne"
                lang="de"
              />
            </label>
            <label className="check" style={{ marginTop: '0.6rem' }}>
              <input
                type="checkbox"
                checked={customNDekl && customGender === 'm'}
                disabled={customGender !== 'm'}
                onChange={(e) => setCustomNDekl(e.target.checked)}
              />
              <span>n-Deklination（陽性弱變化）</span>
            </label>
          </div>
        </div>
      )}

      <div className="field">
        <span>冠詞類型</span>
        <div className="chips">
          {DET_OPTIONS.map((opt) => (
            <Chip
              key={opt.id}
              on={det === opt.id}
              onClick={() => setDet(opt.id)}
              label={opt.label}
              sub={opt.sub}
            />
          ))}
        </div>
      </div>

      {det === 'poss' ? (
        <div className="field">
          <span>選擇所有格</span>
          <div className="chips">
            {POSS_OPTIONS.map((p) => (
              <Chip
                key={p}
                on={poss === p}
                onClick={() => setPoss(p)}
                label={<span lang="de">{p}</span>}
                sub={p === 'euer' ? '去 e' : p === 'Ihr' ? '敬稱' : undefined}
              />
            ))}
          </div>
        </div>
      ) : null}

      <div className="vs" style={{ alignItems: 'end', marginTop: '0.5rem' }}>
        <label className="field">
          <span>形容詞（可留空）</span>
          <input
            value={adj}
            onChange={(e) => setAdj(e.target.value)}
            placeholder="例如 gut、alt、hoch、dunkel、teuer（可留空）"
            lang="de"
          />
        </label>
        <div className="chips" style={{ marginBottom: '0.6rem' }}>
          {QUICK_ADJS.map((a) => (
            <Chip key={a} on={adj.trim() === a} onClick={() => setAdj(a)} label={<span lang="de">{a}</span>} />
          ))}
          <Chip on={adj.trim() === ''} onClick={() => setAdj('')} label="不加形容詞" />
        </div>
      </div>

      <div className="callout">
        <p className="small">
          <span className="de-signal">標色字</span> 表示這組名詞片語裡負責帶出性與格「訊號」的字（冠詞、形容詞或屬格名詞）。
          <Link to="/de/grammar/signal-rule" style={{ marginLeft: '0.4rem' }}>
            看完整訊號規則 →
          </Link>
        </p>
      </div>

      {!hasValidNoun ? (
        <p className="muted">請先輸入名詞單數主格。</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>格</th>
                <th>單數 Singular</th>
                <th>複數 Plural</th>
              </tr>
            </thead>
            <tbody>
              {CASES.map((c) => {
                const sg = declineNP(activeInfo, det, adj || null, c, 'sg', poss);
                const pl = declineNP(activeInfo, det, adj || null, c, 'pl', poss);
                return (
                  <tr key={c}>
                    <th scope="row" style={{ whiteSpace: 'nowrap' }}>{CASE_LABEL[c]}</th>
                    <td>
                      {sg ? (
                        <div>
                          <div className="row" style={{ flexWrap: 'wrap' }}>
                            <SpeakButton text={npPhrase(sg)} lang="de-DE" />
                            <NPDisplay np={sg} />
                          </div>
                          <div className="muted small" style={{ marginTop: '0.2rem' }}>
                            {explainNP(activeInfo, det, adj, c, 'sg', poss, sg)}
                          </div>
                        </div>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td>
                      {pl ? (
                        <div>
                          <div className="row" style={{ flexWrap: 'wrap' }}>
                            <SpeakButton text={npPhrase(pl)} lang="de-DE" />
                            <NPDisplay np={pl} />
                          </div>
                          <div className="muted small" style={{ marginTop: '0.2rem' }}>
                            {explainNP(activeInfo, det, adj, c, 'pl', poss, pl)}
                          </div>
                        </div>
                      ) : (
                        <span className="muted">無複數</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function DeclensionQuizTab() {
  const [question, setQuestion] = useState<QuizQuestion>(INITIAL_QUESTION);
  const [detInput, setDetInput] = useState('');
  const [adjInput, setAdjInput] = useState('');
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const entry: { word: DeWord; info: NounInfo } = DECL_NOUNS[question.nounIndex];
  const expected = declineNP(entry.info, question.det, question.adj, question.c, question.num, question.poss)!;
  const needsDet = expected.det !== '';
  const detOk = !needsDet || detInput.trim().toLowerCase() === expected.det.toLowerCase();
  const adjOk = adjInput.trim().toLowerCase() === expected.adj.toLowerCase();
  const allOk = detOk && adjOk;

  const form = useRef<HTMLFormElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const answered = useRef(false);

  // One submit button does both. With a separate 下一題 button in its place, React
  // turned it back into 檢查 during the click, and the same click sent the empty answer.
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (checked) {
      setQuestion(randomQuestion());
      setDetInput('');
      setAdjInput('');
      setChecked(false);
      return;
    }
    answered.current = true;
    setChecked(true);
    setScore((prev) => ({
      correct: prev.correct + (allOk ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  // Enter checks, Enter again goes on, and typing starts in the first blank.
  useEffect(() => {
    if (!answered.current) return;
    if (checked) button.current?.focus();
    else form.current?.querySelector('input')?.focus();
  }, [checked]);

  return (
    <div className="quiz">
      <div className="row" style={{ flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
        <span className="muted small">
          本輪答對 <b>{score.correct}</b> / {score.total} 題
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

      <p className="muted small" style={{ margin: '0 0 0.4rem' }}>
        名詞：
        <span lang="de" className={`de-art g-${entry.info.gender}`}>
          {ARTICLE[entry.info.gender]} {entry.word.text}
        </span>
        （{GENDER_LABEL[entry.info.gender]}・{entry.word.gloss}
        {nounTag(entry.info)}）｜{CASE_LABEL[question.c]}・{question.num === 'sg' ? '單數' : '複數'}
      </p>

      <p className="sentence" lang="de" style={{ fontSize: '1.3rem', margin: '0.5rem 0 1rem' }}>
        {question.frame}{' '}
        {needsDet ? (
          <>
            <span className="pattern">＿＿</span> ({detCue(question.det, question.poss)}){' '}
          </>
        ) : (
          <span className="muted small">（無冠詞） </span>
        )}
        <span className="pattern">＿＿</span> ({question.adj}) {expected.noun}
      </p>

      <form ref={form} onSubmit={handleSubmit}>
        <div className={needsDet ? 'vs' : ''}>
          {needsDet ? (
            <label className="field">
              <span>冠詞（提示：{detCue(question.det, question.poss)}）</span>
              <input
                value={detInput}
                disabled={checked}
                onChange={(e) => setDetInput(e.target.value)}
                placeholder={`輸入 ${detCue(question.det, question.poss)} 的正確變格`}
                lang="de"
                autoComplete="off"
              />
            </label>
          ) : null}
          <label className="field">
            <span>形容詞（提示：{question.adj}）</span>
            <input
              value={adjInput}
              disabled={checked}
              onChange={(e) => setAdjInput(e.target.value)}
              placeholder={`輸入 ${question.adj} 加上詞尾後的形狀`}
              lang="de"
              autoComplete="off"
            />
          </label>
        </div>

        <div className="row" style={{ marginTop: '0.6rem', flexWrap: 'wrap' }}>
          <button ref={button} type="submit" className="btn primary">
            {checked ? '下一題 →' : '檢查'}
          </button>
          <span className="muted small">
            忘記規則？<Link to="/de/grammar/signal-rule">看訊號規則</Link>
          </span>
        </div>
      </form>

      {checked ? (
        <div style={{ marginTop: '1rem', paddingTop: '0.9rem', borderTop: '1px solid var(--line)' }}>
          <p className={`verdict ${allOk ? 'good' : 'bad'}`} style={{ margin: '0 0 0.5rem', fontWeight: 600 }}>
            {allOk ? '✓ 答對了！' : '✗ 答錯了，請對照下面的正確答案與規則。'}
          </p>
          <div className="row" style={{ flexWrap: 'wrap', marginBottom: '0.4rem' }}>
            <SpeakButton text={`${question.frame} ${npPhrase(expected)}`} lang="de-DE" />
            <span lang="de">{question.frame}</span>
            <NPDisplay np={expected} />
          </div>
          {!allOk ? (
            <p className="muted small" style={{ margin: '0.2rem 0' }}>
              {needsDet && !detOk ? `冠詞應為「${expected.det}」（你填了「${detInput.trim() || '空白'}」）。` : ''}
              {!adjOk ? `形容詞應為「${expected.adj}」（你填了「${adjInput.trim() || '空白'}」）。` : ''}
            </p>
          ) : null}
          <p className="muted small" style={{ margin: '0.3rem 0' }}>
            {explainNP(entry.info, question.det, question.adj, question.c, question.num, question.poss, expected)}
          </p>
          <p className="small" style={{ margin: '0.4rem 0 0' }}>
            查單字與聽發音：<DeInlineWord w={entry.word} />
          </p>
        </div>
      ) : null}
    </div>
  );
}

export default function DeclensionTool() {
  const [tab, setTab] = useState<'table' | 'quiz'>('table');

  return (
    <div className="tool">
      <div className="tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'table'}
          className={tab === 'table' ? 'on' : ''}
          onClick={() => setTab('table')}
        >
          變格表
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'quiz'}
          className={tab === 'quiz' ? 'on' : ''}
          onClick={() => setTab('quiz')}
        >
          練習模式
        </button>
      </div>
      {tab === 'table' ? <DeclensionTableTab /> : <DeclensionQuizTab />}
    </div>
  );
}
