import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { getLanguage } from '../../../core/registry';
import { SpeakButton } from '../../../components/Speak';
import { InlineWord, WordChip } from '../../../components/WordChip';
import { CategoryChips, Chip, textMatches, TopicTabs, WordWithPron } from '../../../components/TopicKit';
import {
  ABBREVIATIONS,
  LOANWORD_RULES,
  RULE_QUIZ_ITEMS,
  WASEI_CATEGORY_LABEL,
  WASEI_EIGO,
  type WaseiCategory,
  type WaseiItem,
} from './loanwords';

const WASEI_BADGE: Record<WaseiCategory, string> = {
  work: 'fc-cause',
  daily: 'rc-texture',
  fashion: 'fc-pause',
  food: 'rc-food',
  meaning: 'fc-contrast',
};

const matchesWasei = (item: WaseiItem, q: string) =>
  textMatches(q, [
    item.text,
    item.kana,
    item.gloss,
    item.looksLike,
    item.actual,
    item.ko,
    item.note,
  ]);

function GuessEnglishQuiz({ lang, ko }: { lang: LanguageModule; ko: LanguageModule | undefined }) {
  const [mode, setMode] = useState<'rules' | 'wasei'>('rules');
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const isRules = mode === 'rules';
  const poolLen = isRules ? RULE_QUIZ_ITEMS.length : WASEI_EIGO.length;
  const currentPos = idx % poolLen;
  const ruleItem = RULE_QUIZ_ITEMS[idx % RULE_QUIZ_ITEMS.length];
  const waseiItem = WASEI_EIGO[idx % WASEI_EIGO.length];
  const currentText = isRules ? ruleItem.text : waseiItem.text;
  const currentGloss = isRules
    ? `${ruleItem.en}｜${ruleItem.gloss}`
    : `${waseiItem.actual}｜${waseiItem.gloss}`;

  const switchMode = (nextMode: 'rules' | 'wasei') => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setIdx(0);
    setRevealed(false);
    setShowHint(false);
  };

  const nextQuestion = () => {
    setIdx((prev) => (prev + 1) % poolLen);
    setRevealed(false);
    setShowHint(false);
  };

  const randomQuestion = () => {
    if (poolLen <= 1) return;
    let next = Math.floor(Math.random() * poolLen);
    if (next === currentPos) next = (next + 1) % poolLen;
    setIdx(next);
    setRevealed(false);
    setShowHint(false);
  };

  return (
    <div className="tool-card quiz">
      <div className="chips" style={{ marginBottom: '0.85rem' }}>
        <Chip
          on={mode === 'rules'}
          onClick={() => switchMode('rules')}
          label="規則猜英文"
          sub={`${RULE_QUIZ_ITEMS.length} 題`}
        />
        <Chip
          on={mode === 'wasei'}
          onClick={() => switchMode('wasei')}
          label="和製英語陷阱"
          sub={`${WASEI_EIGO.length} 題`}
        />
      </div>

      <div className="quiz-q">
        <span className="quiz-hanja" lang={lang.code}>{currentText}</span>
        <SpeakButton text={currentText} lang={lang.ttsLang} label="聽發音" />
        <span className="muted small">第 {currentPos + 1} / {poolLen} 題</span>
      </div>

      <p className="muted small" style={{ marginTop: 0 }}>
        {isRules
          ? '先唸唸看或套用〈轉寫規則與縮略〉分頁的規則，猜猜原本的英語單字是什麼，再按揭曉。'
          : '這個片假名詞看起來像英文，但英語母語者其實怎麼說？先猜再揭曉。'}
      </p>

      {!revealed && showHint ? (
        <p className="muted small">
          💡 中文提示：{isRules ? ruleItem.gloss : waseiItem.gloss}
        </p>
      ) : null}

      <div className="row" style={{ flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.6rem' }}>
        <button
          type="button"
          className="btn primary"
          onClick={() => (revealed ? nextQuestion() : setRevealed(true))}
        >
          {revealed ? '下一題 →' : '揭曉英文與規則'}
        </button>
        {!revealed ? (
          <button
            type="button"
            className="speak"
            onClick={() => setShowHint(true)}
            disabled={showHint}
          >
            💡 看中文意思
          </button>
        ) : null}
        <button type="button" className="btn" onClick={randomQuestion}>
          隨機換題
        </button>
      </div>

      {revealed ? (
        <div style={{ marginTop: '0.9rem', paddingTop: '0.8rem', borderTop: '1px solid var(--line)' }}>
          {isRules ? (
            <>
              <div className="quiz-answer good">
                <b className="mono">{ruleItem.en}</b>
                <span>{ruleItem.gloss}</span>
              </div>
              <p style={{ margin: '0.45rem 0 0.3rem' }}>
                <b>套用規則：</b>{ruleItem.ruleTitle}（<span className="mono">{ruleItem.cue}</span> → {ruleItem.result}）
              </p>
              <p className="muted small" style={{ margin: '0 0 0.5rem' }}>{ruleItem.ruleNote}</p>
            </>
          ) : (
            <>
              <div className="pitfall-pair" style={{ marginTop: 0 }}>
                <span className="pitfall-bad">看起來像：<span className="mono">{waseiItem.looksLike}</span></span>
                <span className="pitfall-good">英語其實說：<span className="mono">{waseiItem.actual}</span></span>
              </div>
              <p style={{ margin: '0.45rem 0 0.3rem' }}>
                <b>意思：</b>{waseiItem.gloss}
              </p>
              {waseiItem.ko ? (
                <div className="redup-pair">
                  <span className="muted">韓語說法：</span>
                  <span lang="ko">
                    {ko ? (
                      <WordWithPron
                        lang={ko}
                        text={waseiItem.ko}
                        gloss={`日語 ${waseiItem.text}｜${waseiItem.gloss}`}
                      />
                    ) : (
                      waseiItem.ko
                    )}
                  </span>
                  <span className="muted small">
                    {waseiItem.koSame ? '（同為和製英語借入 ✓）' : '（與日語說法不同）'}
                  </span>
                </div>
              ) : null}
              <p className="muted small" style={{ margin: '0 0 0.5rem' }}>{waseiItem.note}</p>
            </>
          )}
          <div className="small">
            <InlineWord lang={lang} text={currentText} gloss={currentGloss} label="開啟發音與 IPA 抽屜 →" />
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function LoanwordsTopic({ lang }: { lang: LanguageModule }) {
  const ko = getLanguage('ko');
  const [category, setCategory] = useState<WaseiCategory | null>(null);
  const [koOnly, setKoOnly] = useState(false);
  const [q, setQ] = useState('');

  const koSameCount = WASEI_EIGO.filter((item) => item.koSame).length;
  const waseiList = WASEI_EIGO.filter(
    (item) => (!category || item.category === category) && (!koOnly || item.koSame) && matchesWasei(item, q),
  );

  const w = (text: string, gloss?: string) => <InlineWord lang={lang} text={text} gloss={gloss} />;

  return (
    <>
      <p>
        日語現代詞彙裡有大量寫成片假名的外來語（カタカナ語），其中絕大多數來自英語。只要抓住「補母音、長音、促音、子音替換」的轉寫規律，就能聽出 {w('コーヒー', 'coffee｜咖啡')}、{w('コンピューター', 'computer｜電腦')} 是什麼字。另一方面，日語也創造了許多「看起來像英文、英語卻不這樣說」的<b>和製英語</b>（如 {w('サラリーマン', '上班族')}），而且不少詞後來直接借進韓語，形成台日韓三邊有趣的對照。
      </p>
      <div className="callout">
        <p>
          <b>怎麼用：</b>點任何片假名詞會播放發音並開啟抽屜，看到對應的 IPA 音標與羅馬字；韓語欄位也可點擊發音，比較兩邊借詞的唸法。最後一個分頁是看片假名「猜英文」的小練習。
        </p>
      </div>

      <TopicTabs
        tabs={[
          {
            id: 'rules',
            label: '轉寫規則與縮略',
            content: (
              <>
              <h2>1. 英語 → 片假名的 {LOANWORD_RULES.length} 條轉寫規則</h2>
              <p>
                日語音節以「子音＋母音」為基本結構，而且不區分 l／r、沒有咬舌音 th 與唇齒音 v／f。掌握這 {LOANWORD_RULES.length} 條規則，看到陌生的片假名也能往回推原本的英文拼法。
              </p>

              {LOANWORD_RULES.map((rule) => (
                <div key={rule.id} className="vgroup">
                  <div className="vgroup-head">
                    <span className="cue">{rule.cue}</span>
                    <span className="arrow">→</span>
                    <b className="res" lang={lang.code}>{rule.result}</b>
                  </div>
                  <p className="vgroup-note">{rule.note}</p>
                  <div className="chips">
                    {rule.examples.map((item) => (
                      <WordChip
                        key={item.text}
                        lang={lang}
                        word={{ text: item.text, gloss: `${item.en}｜${item.gloss}` }}
                        showPron={false}
                      />
                    ))}
                  </div>
                </div>
              ))}

              <h2>2. 常見縮略：四拍習慣與韓語對照</h2>
              <p>
                英語借進日語後常變得太長，於是日語習慣把長詞截短成<b>三到四拍</b>（最常見是前字取兩拍＋後字取兩拍的「2＋2」組合，如
                {w('パソコン', 'personal computer｜個人電腦')}）。韓語也常縮寫外來語，但留下的段落或選用漢字詞的方式往往和日語不同：
              </p>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>日語縮略</th>
                      <th>全稱與原文</th>
                      <th>意思</th>
                      <th>韓語</th>
                      <th>縮法對照</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ABBREVIATIONS.map((item) => (
                      <tr key={item.id}>
                        <td className="big" lang={lang.code}>
                          <WordWithPron lang={lang} text={item.text} gloss={`${item.en}｜${item.gloss}`} />
                        </td>
                        <td>
                          <div lang={lang.code}>
                            <InlineWord lang={lang} text={item.full} gloss={`${item.en}（全稱）`} />
                          </div>
                          <div className="muted small mono">{item.en}</div>
                        </td>
                        <td>{item.gloss}</td>
                        <td className="big" lang="ko">
                          {ko ? (
                            <WordWithPron lang={ko} text={item.ko} gloss={`日語 ${item.text}｜${item.gloss}`} />
                          ) : (
                            item.ko
                          )}
                        </td>
                        <td className="muted small">{item.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
            ),
          },
          {
            id: 'wasei',
            label: `和製英語（${WASEI_EIGO.length}）`,
            content: (
              <>
              <h2>3. 和製英語（{WASEI_EIGO.length} 個）：日・英・韓對照</h2>
              <p>
                下面收錄 {WASEI_EIGO.length} 個高頻和製英語（以及語意大幅偏移的英語借詞）。其中標示「韓語也同用 ✓」的詞，大多是經由日語傳入韓語，講給英語母語者聽容易誤會，講給韓國人反而一聽就懂。
              </p>

              <div className="toolbar">
                <CategoryChips
                  items={WASEI_EIGO}
                  of={(item) => item.category}
                  labels={WASEI_CATEGORY_LABEL}
                  value={category}
                  onChange={setCategory}
                />
                <Chip
                  on={koOnly}
                  onClick={() => setKoOnly((prev) => !prev)}
                  label="只看韓語也同用 ✓"
                  sub={koSameCount}
                />
                <label className="field inline">
                  <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="搜尋：片假名、英語、韓語、意思"
                  />
                </label>
              </div>

              {category ? <p className="muted">{WASEI_CATEGORY_LABEL[category].desc}</p> : null}
              {category || koOnly || q.trim() ? (
                <p className="muted small">顯示 {waseiList.length} / {WASEI_EIGO.length} 個詞</p>
              ) : null}

              <div className="filler-list">
                {waseiList.map((item) => (
                  <div key={item.id} className="filler">
                    <div className="filler-head">
                      <div className="filler-main">
                        <span className="filler-word" lang={lang.code}>
                          <WordWithPron lang={lang} text={item.text} gloss={`${item.actual}｜${item.gloss}`} />
                        </span>
                      </div>
                      <div className="filler-badges">
                        <span className={`kind-badge ${WASEI_BADGE[item.category]}`}>
                          {WASEI_CATEGORY_LABEL[item.category].title}
                        </span>
                        {item.koSame ? <span className="kind-badge k-same">韓語也同用 ✓</span> : null}
                      </div>
                    </div>

                    <p className="filler-meaning">{item.gloss}</p>

                    <div className="pitfall-pair">
                      <span className="pitfall-bad">看起來像：<span className="mono">{item.looksLike}</span></span>
                      <span className="pitfall-good">英語說：<span className="mono">{item.actual}</span></span>
                    </div>

                    {item.ko ? (
                      <div className="redup-pair">
                        <span className="muted">韓語對應：</span>
                        <span lang="ko">
                          {ko ? (
                            <WordWithPron lang={ko} text={item.ko} gloss={`日語 ${item.text}｜${item.gloss}`} />
                          ) : (
                            item.ko
                          )}
                        </span>
                        <span className="muted small">
                          {item.koSame ? '（同為和製英語借入）' : '（與日語不同）'}
                        </span>
                      </div>
                    ) : null}

                    <p className="muted filler-note">{item.note}</p>
                  </div>
                ))}
                {!waseiList.length ? <p className="empty">找不到符合的和製英語。</p> : null}
              </div>
              </>
            ),
          },
          {
            id: 'quiz',
            label: '猜英文練習',
            content: (
              <>
              <h2>4. 「猜英文」小練習</h2>
              <GuessEnglishQuiz lang={lang} ko={ko} />
              </>
            ),
          },
        ]}
      />

      <h2>延伸閱讀</h2>
      <ul>
        <li>
          <Link to={`/${lang.code}/rules`}>日語發音規則總覽</Link>：深入看長音（ー）、促音（っ／ッ）、撥音（ん）與母音無聲化
        </li>
        <li>
          <Link to="/ko/topics/north-south">韓文〈南北韓差異〉</Link>：看南韓與北韓（偏俄語、寫出緊音）怎麼拼寫外來語
        </li>
        <li>
          <Link to={`/${lang.code}/vocab/false-friends`}>日語背單字〈假朋友〉</Link>：漢字詞裡中、日、韓意思分歧的高頻詞
        </li>
      </ul>
    </>
  );
}
