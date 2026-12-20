import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { speak } from '../../../core/tts';
import { SpeakButton } from '../../../components/Speak';
import { InlineWord, WordChip } from '../../../components/WordChip';
import { CategoryChips, textMatches, TopicTabs } from '../../../components/TopicKit';
import {
  CONTESTED_ORIGINS,
  KANA_PAIRS,
  ORIGIN_FILTER_LABEL,
  ORIGINS,
  PAIRS,
  SCRIPT_FILTER_LABEL,
  STEPS,
  type KanaOrigin,
  type KanaOriginPair,
} from './kanaMemo';

type OriginKind = 'same' | 'diff';
type ScriptKind = 'hira' | 'kata';

const originByKana = new Map<string, KanaOrigin>(ORIGINS.map((o) => [o.kana, o]));
const romanByKana = new Map<string, string>(
  KANA_PAIRS.flatMap((p) => [
    [p.hira.kana, p.roman],
    [p.kata.kana, p.roman],
  ]),
);

const matchesPair = (pair: KanaOriginPair, q: string) =>
  textMatches(q, [
    pair.hira.kana,
    pair.kata.kana,
    pair.roman,
    pair.hira.source,
    pair.kata.source,
    pair.kata.part,
    pair.hira.note,
    pair.kata.note,
  ]);

export default function KanaMemoTopic({ lang }: { lang: LanguageModule }) {
  const [originFilter, setOriginFilter] = useState<OriginKind | null>(null);
  const [q, setQ] = useState('');
  const [selectedHira, setSelectedHira] = useState<string>('あ');
  const [scriptFilter, setScriptFilter] = useState<ScriptKind | null>(null);

  const sameCount = KANA_PAIRS.filter((p) => p.sameSource).length;
  const diffCount = KANA_PAIRS.length - sameCount;

  const filteredPairs = KANA_PAIRS.filter(
    (pair) =>
      (!originFilter || (originFilter === 'same' ? pair.sameSource : !pair.sameSource)) &&
      matchesPair(pair, q),
  );

  const activePair =
    filteredPairs.find((p) => p.hira.kana === selectedHira) ?? filteredPairs[0] ?? null;

  const filteredConfusables = PAIRS.filter(
    (group) => !scriptFilter || group.script === scriptFilter,
  );

  const selectAndSpeak = (hiraKana: string, spokenKana: string) => {
    setSelectedHira(hiraKana);
    speak(spokenKana, lang.ttsLang);
  };

  return (
    <>
      <p>
        台灣的日語學習者其實有一項大優勢：<b>早就認識漢字</b>。五十音的平假名與片假名全部源自漢字——平假名是漢字的草書（例如「あ」來自「安」），片假名多半取漢字楷書或行書的偏旁筆畫（例如「ア」取「阿」左旁）。與其硬背符號形狀，不如直接用漢字聯想，把同源的平片假名一起記、字源不同的特別標出來，再攻克幾組長太像的假名。
      </p>

      <div className="callout">
        <p>
          <b>怎麼用：</b>在下方 46 格表中點任一個平假名或片假名會立即播放讀音，並在表下顯示字源拆解；可用標籤切換「平片字源相同（{sameCount} 組）」或「字源不同（{diffCount} 組）」。「易混淆字形」與「學習順序」分頁裡的例字點一下都會開啟發音與音調抽屜。
        </p>
      </div>

      <TopicTabs
        tabs={[
          {
            id: 'origins',
            label: '字源表',
            content: (
              <>
              <h2>1. 46 個清音字源與平片對照表</h2>
              <p>
                共 {KANA_PAIRS.length} 組清音（含撥音 ん／ン 與助詞專用 を／ヲ）。其中 <b>{sameCount} 組平片假名來自同一個漢字</b>，記一個字就同時記住兩種寫法；另外 <b>{diffCount} 組源自不同漢字</b>，已用暖色標籤「異源」標出，避免把兩邊筆畫混在一起。
              </p>

              <div className="toolbar">
                <CategoryChips
                  items={KANA_PAIRS}
                  of={(pair): OriginKind => (pair.sameSource ? 'same' : 'diff')}
                  labels={ORIGIN_FILTER_LABEL}
                  value={originFilter}
                  onChange={setOriginFilter}
                />
                <label className="field inline">
                  <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="搜尋：假名、羅馬字、字源"
                  />
                </label>
              </div>

              {originFilter ? <p className="muted">{ORIGIN_FILTER_LABEL[originFilter].desc}</p> : null}
              {originFilter || q.trim() ? (
                <p className="muted small">
                  顯示 {filteredPairs.length} / {KANA_PAIRS.length} 組
                </p>
              ) : null}

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(148px, 1fr))',
                  gap: '0.55rem',
                  margin: '0.8rem 0 1.2rem',
                }}
              >
                {filteredPairs.map((pair) => {
                  const isSelected = activePair?.hira.kana === pair.hira.kana;
                  const hasAlt = !!(pair.hira.hasAltTheory || pair.kata.hasAltTheory);
                  return (
                    <div
                      key={pair.hira.kana}
                      className="card"
                      style={{
                        padding: '0.65rem 0.75rem',
                        borderColor: isSelected ? 'var(--accent)' : undefined,
                        background: isSelected ? 'var(--accent-soft)' : undefined,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.35rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <button
                            type="button"
                            className="btn"
                            lang={lang.code}
                            style={{
                              padding: '0.18rem 0.45rem',
                              fontSize: '1.25rem',
                              fontWeight: 700,
                              lineHeight: 1.2,
                            }}
                            aria-label={`播放平假名 ${pair.hira.kana}`}
                            title={`點一下播放「${pair.hira.kana}」`}
                            onClick={() => selectAndSpeak(pair.hira.kana, pair.hira.kana)}
                          >
                            {pair.hira.kana}
                          </button>
                          <button
                            type="button"
                            className="btn"
                            lang={lang.code}
                            style={{
                              padding: '0.18rem 0.45rem',
                              fontSize: '1.25rem',
                              fontWeight: 700,
                              lineHeight: 1.2,
                            }}
                            aria-label={`播放片假名 ${pair.kata.kana}`}
                            title={`點一下播放「${pair.kata.kana}」`}
                            onClick={() => selectAndSpeak(pair.hira.kana, pair.kata.kana)}
                          >
                            {pair.kata.kana}
                          </button>
                        </div>
                        <span className="mono muted small">{pair.roman}</span>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '0.3rem',
                          marginTop: '0.45rem',
                        }}
                      >
                        <span className="hj" style={{ fontSize: '1.15rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
                          {pair.sameSource
                            ? pair.hira.source
                            : `${pair.hira.source}／${pair.kata.source}`}
                        </span>
                        <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center', whiteSpace: 'nowrap' }}>
                          {hasAlt ? (
                            <span className="badge" title="此字源學界另有不同說法，見下方詳解" style={{ marginLeft: 0 }}>
                              異說
                            </span>
                          ) : null}
                          <span className={`kind-badge ${pair.sameSource ? 'k-same' : 'k-sense'}`}>
                            {pair.sameSource ? '同源' : '異源'}
                          </span>
                        </div>
                      </div>

                      {pair.kata.part ? (
                        <div className="muted small" style={{ marginTop: '0.2rem' }}>
                          片：{pair.kata.part}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              {!filteredPairs.length ? <p className="empty">找不到符合的假名或漢字字源。</p> : null}

              {activePair ? (
                <div className="tool-card" style={{ marginBottom: '1.5rem' }}>
                  <div className="scenario-head">
                    <div className="row" style={{ flexWrap: 'wrap', gap: '0.6rem' }}>
                      <span className="big" lang={lang.code} style={{ fontWeight: 700 }}>
                        {activePair.hira.kana}
                      </span>
                      <SpeakButton
                        text={activePair.hira.kana}
                        lang={lang.ttsLang}
                        label={activePair.hira.kana}
                      />
                      <span className="big" lang={lang.code} style={{ fontWeight: 700 }}>
                        {activePair.kata.kana}
                      </span>
                      <SpeakButton
                        text={activePair.kata.kana}
                        lang={lang.ttsLang}
                        label={activePair.kata.kana}
                      />
                      <span className="mono muted">{activePair.roman}</span>
                    </div>
                    <span className={`kind-badge ${activePair.sameSource ? 'k-same' : 'k-sense'}`}>
                      {activePair.sameSource ? '平片字源相同' : '平片字源不同'}
                    </span>
                  </div>

                  <div className="vs" style={{ marginTop: '0.8rem' }}>
                    <div className="redup-card">
                      <div className="small muted">平假名</div>
                      <div className="row" style={{ marginTop: '0.25rem' }}>
                        <span className="big" lang={lang.code} style={{ fontWeight: 700 }}>
                          {activePair.hira.kana}
                        </span>
                        <span className="arrow">←</span>
                        <span className="hj" style={{ fontSize: '1.5rem', fontWeight: 700 }}>
                          {activePair.hira.source}
                        </span>
                        <span className="muted small">（草書體）</span>
                      </div>
                      {activePair.hira.note ? (
                        <p className="muted small" style={{ margin: '0.4rem 0 0' }}>
                          {activePair.hira.note}
                        </p>
                      ) : null}
                      <div className="small" style={{ marginTop: '0.45rem' }}>
                        <Link to={`/${lang.code}/letters/${encodeURIComponent(activePair.hira.kana)}`}>
                          在字母頁看「{activePair.hira.kana}」例字 →
                        </Link>
                      </div>
                    </div>

                    <div className="redup-card">
                      <div className="small muted">片假名</div>
                      <div className="row" style={{ marginTop: '0.25rem' }}>
                        <span className="big" lang={lang.code} style={{ fontWeight: 700 }}>
                          {activePair.kata.kana}
                        </span>
                        <span className="arrow">←</span>
                        <span className="hj" style={{ fontSize: '1.5rem', fontWeight: 700 }}>
                          {activePair.kata.source}
                        </span>
                        {activePair.kata.part ? (
                          <span className="muted small">（{activePair.kata.part}）</span>
                        ) : null}
                      </div>
                      {activePair.kata.note ? (
                        <p className="muted small" style={{ margin: '0.4rem 0 0' }}>
                          {activePair.kata.note}
                        </p>
                      ) : null}
                      <div className="small" style={{ marginTop: '0.45rem' }}>
                        <Link to={`/${lang.code}/letters/${encodeURIComponent(activePair.kata.kana)}`}>
                          在字母頁看「{activePair.kata.kana}」例字 →
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}

              <h3>字源有不同說法的假名</h3>
              <p className="muted">
                日本文化廳與主流國語辭典附錄的字源表大多採用下欄「通說」，但部分假名（例如 ヲ、ネ、ホ、つ／ツ、ン、マ）在古文書字體與國語史學界仍有不同看法，這裡一併列出：
              </p>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>假名</th>
                      <th>通說字源</th>
                      <th>異說與說明</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CONTESTED_ORIGINS.map((item) => (
                      <tr key={`${item.script}:${item.kana}`}>
                        <td className="big" lang={lang.code}>
                          <button
                            type="button"
                            className="iw"
                            onClick={() => speak(item.kana, lang.ttsLang)}
                            title={`點一下聽「${item.kana}」`}
                          >
                            {item.kana}
                          </button>
                        </td>
                        <td>
                          <span className="hj" style={{ fontSize: '1.15rem', fontWeight: 600 }}>
                            {item.source}
                          </span>
                          {item.part ? <span className="muted small">（{item.part}）</span> : null}
                        </td>
                        <td className="small muted">{item.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
            ),
          },
          {
            id: 'confusable',
            label: `易混淆字形（${PAIRS.length} 組）`,
            content: (
              <>
              <h2>2. 容易混淆的假名組（{PAIRS.length} 組）</h2>
              <p>
                認得五十音之後，最常看錯的其實集中在下面這 {PAIRS.length} 組。抓準「點撇寫法方向」「有沒有繞小圈」「豎畫出不出頭」三個關鍵，就不會在單字裡搞混。點假名可直接聽發音，點例字則會開啟發音抽屜：
              </p>

              <CategoryChips
                items={PAIRS}
                of={(group) => group.script}
                labels={SCRIPT_FILTER_LABEL}
                value={scriptFilter}
                onChange={setScriptFilter}
              />

              {scriptFilter ? <p className="muted">{SCRIPT_FILTER_LABEL[scriptFilter].desc}</p> : null}

              <div className="filler-list">
                {filteredConfusables.map((group) => (
                  <div key={group.id} className="filler">
                    <div className="filler-head">
                      <div className="filler-main">
                        {group.kana.map((k, idx) => {
                          const origin = originByKana.get(k);
                          const roman = romanByKana.get(k);
                          return (
                            <Fragment key={k}>
                              {idx > 0 ? <span className="muted">／</span> : null}
                              <button
                                type="button"
                                className="btn"
                                lang={lang.code}
                                style={{ padding: '0.25rem 0.65rem', gap: '0.35rem' }}
                                onClick={() => speak(k, lang.ttsLang)}
                                title={`播放「${k}」`}
                              >
                                <b style={{ fontSize: '1.25rem' }}>{k}</b>
                                <small className="mono muted">{roman}</small>
                                {origin ? (
                                  <small className="muted">← {origin.source}</small>
                                ) : null}
                              </button>
                            </Fragment>
                          );
                        })}
                      </div>
                      <div className="filler-badges">
                        <span
                          className={`kind-badge ${group.script === 'hira' ? 'fc-cause' : 'fc-contrast'}`}
                        >
                          {group.script === 'hira' ? '平假名' : '片假名'}
                        </span>
                      </div>
                    </div>

                    <p className="filler-meaning" style={{ marginTop: '0.55rem' }}>
                      {group.tip}
                    </p>

                    <div className="chips" style={{ marginTop: '0.55rem' }}>
                      {group.words.map((item) => (
                        <WordChip
                          key={item.text}
                          lang={lang}
                          word={{ text: item.text, gloss: item.gloss }}
                          showPron={false}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              </>
            ),
          },
          {
            id: 'order',
            label: '學習順序',
            content: (
              <>
              <h2>3. 建議學習順序（{STEPS.length} 步）</h2>
              <p>
                不用一開始就把平假名、片假名、濁音、拗音全部混在一起背。建議照以下 {STEPS.length} 步推進，每一步都先透過下方例字讀熟再往下走：
              </p>

              <div className="filler-list">
                {STEPS.map((step, idx) => (
                  <div key={step.id} className="vgroup" style={{ margin: 0 }}>
                    <div className="vgroup-head">
                      <span className="rule-tag">第 {idx + 1} 步</span>
                      <b className="cue">{step.title}</b>
                    </div>
                    <p className="vgroup-note" style={{ color: 'var(--ink)' }}>
                      {step.body}
                    </p>
                    {step.id === 'dakuon' ? (
                      <div className="callout" style={{ margin: '0.55rem 0 0.7rem', padding: '0.6rem 0.9rem' }}>
                        <p className="small">
                          <b>特別注意清音／濁音差別：</b>中文注音的「ㄅ／ㄆ」「ㄉ／ㄊ」「ㄍ／ㄎ」比的是<b>送氣與否</b>（氣流強弱），兩個其實都是無聲子音；日文的清音／濁音（例如 <InlineWord lang={lang} text="かき" gloss="柿子；牡蠣" /> vs <InlineWord lang={lang} text="かぎ" gloss="鑰匙" />、<InlineWord lang={lang} text="たす" gloss="加上" /> vs <InlineWord lang={lang} text="だす" gloss="拿出" />）比的則是<b>聲帶有沒有振動</b>。發濁音時喉嚨先微微震動再送出音，聽起來就會自然。
                        </p>
                      </div>
                    ) : null}
                    <div className="chips">
                      {step.words.map((item) => (
                        <WordChip
                          key={item.text}
                          lang={lang}
                          word={{ text: item.text, gloss: item.gloss }}
                          showPron={false}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              </>
            ),
          },
        ]}
      />

      <h2>延伸閱讀</h2>
      <ul>
        <li>
          <Link to={`/${lang.code}/letters`}>日文字母頁</Link>：照五十音表收錄清音、濁音、半濁音、拗音、片假名外來音與特殊拍（っ・ん・ー）及詞首／詞中例字
        </li>
        <li>
          <Link to={`/${lang.code}/rules`}>日語發音規則</Link>：了解助詞 は・へ・を、長音、促音、撥音同化與母音無聲化
        </li>
        <li>
          <Link to={`/${lang.code}/topics/loanwords`}>外來語與和製英語</Link>：學會片假名後，用 12 條轉寫規則回推英語原文
        </li>
      </ul>
    </>
  );
}
