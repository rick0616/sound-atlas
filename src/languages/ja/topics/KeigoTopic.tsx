import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { getLanguage } from '../../../core/registry';
import { InlineWord } from '../../../components/WordChip';
import { CategoryChips, Chip, SentenceRow, SpokenLine, TopicTabs } from '../../../components/TopicKit';
import {
  KEIGO_FORMULAS,
  KEIGO_TYPES,
  KEIGO_VERBS,
  LEVEL_COMPARE,
  PITFALLS,
  SCENARIOS,
  VERB_CATEGORY_LABEL,
  type JaWord,
  type VerbCategory,
} from './keigo';

export default function Keigo({ lang }: { lang: LanguageModule }) {
  const ko = getLanguage('ko');
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id);
  const [verbCategory, setVerbCategory] = useState<VerbCategory | null>(null);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];
  const verbs = verbCategory ? KEIGO_VERBS.filter((v) => v.category === verbCategory) : KEIGO_VERBS;

  const jw = (word: JaWord, extraGloss?: string) => {
    const readingDiff = word.kana !== word.text;
    const parts = [readingDiff ? word.kana : undefined, word.gloss, extraGloss].filter(Boolean);
    return (
      <InlineWord
        lang={lang}
        text={word.text}
        gloss={parts.join('｜')}
        label={
          readingDiff ? (
            <>
              {word.text}
              <small className="muted">（{word.kana}）</small>
            </>
          ) : (
            word.text
          )
        }
      />
    );
  };

  const kw = (text: string, gloss?: string) => (ko ? <InlineWord lang={ko} text={text} gloss={gloss} /> : text);

  return (
    <>
      <p>
        學習日文敬語時，最常和<Link to="/ko/topics/speech-levels">韓文〈半語與敬語使用時機〉</Link>搞混的不是語尾禮貌，
        而是日文多了兩套韓文幾乎沒有的規則：<b>謙讓語</b>（把「自己」的動作往下壓，來襯托對方）與<b>內外原則（ウチ・ソト）</b>
        （對外人談到自己公司的上司或家人時，必須降格不用尊敬語）。
      </p>

      <div className="vs">
        <div className="card">
          <div className="card-title">對外人提到自己部長：日語降格 vs 韓語照尊</div>
          <p>
            日語把自家部長劃為「內（己方）」，對客戶不能用尊敬語、不加さん；現代韓語職場則不用舊式壓尊法（압존법），一般照樣加 -님 與 -(으)시-：
          </p>
          <ul className="sentences filler-examples">
            <SentenceRow lang={lang} text="部長の田中はただいま席を外しております。" gloss="日：我們部長田中現在不在位子上。（不加尊敬語）">
              <div className="muted small" lang={lang.code}>ぶちょうのたなかはただいませきをはずしております。</div>
            </SentenceRow>
            {ko ? (
              <SentenceRow lang={ko} text="김 부장님께서는 지금 자리를 비우셨습니다." gloss="韓：金部長現在暫時不在位子上。（仍加 -님 與 -시-）" />
            ) : null}
          </ul>
        </div>
        <div className="card">
          <div className="card-title">謙讓語：日語系統壓低自己 vs 韓語多維持原詞</div>
          <p>
            韓語只有 드리다、여쭈다、뵙다 等少數客體謙讓詞，自己吃、看、去仍用原動詞；日語則有一整套壓低自己的專屬詞：
          </p>
          <ul className="sentences filler-examples">
            <SentenceRow lang={lang} text="いただいた資料を拝見いたしました。" gloss="日：我已經拜讀了您給的資料。（見る → 拝見いたす）">
              <div className="muted small" lang={lang.code}>いただいたしりょうをはいけんいたしました。</div>
            </SentenceRow>
            {ko ? (
              <SentenceRow lang={ko} text="주신 자료를 잘 보았습니다." gloss="韓：您給的資料我看過了。（自己看照樣用 보다）" />
            ) : null}
          </ul>
        </div>
      </div>

      <TopicTabs
        tabs={[
          {
            id: 'basics',
            label: '三種敬語與判斷器',
            content: (
              <>
              <h2>三種敬語＋美化語（對照韓語）</h2>
              <p>
                日本文化審議會《敬語の指針》把敬語分為尊敬語、謙讓語（I／II）、丁寧語與美化語。點下方單字可以聽發音並查詢詞條。
              </p>
              <div className="vs">
                {KEIGO_TYPES.map((t) => (
                  <div key={t.id} className="card">
                    <div className="card-title">
                      {t.name} <small className="muted">（{t.kana}）</small>
                    </div>
                    <div className="muted small" style={{ marginBottom: '0.35rem' }}>{t.target}</div>
                    <p style={{ color: 'var(--ink)' }}>{t.summary}</p>
                    <div style={{ margin: '0.45rem 0' }}>
                      <span className="muted small">例：</span>
                      {t.examples.map((ex, idx) => (
                        <Fragment key={ex.text}>
                          {idx > 0 ? <span className="muted">、</span> : null}
                          {jw(ex)}
                        </Fragment>
                      ))}
                    </div>
                    <div className="callout" style={{ margin: '0.5rem 0 0', padding: '0.55rem 0.75rem' }}>
                      <div className="small"><b>韓語對照：</b>{t.koEquivalent}</div>
                      <p className="muted small" style={{ marginBottom: 0 }}>{t.koCompare}</p>
                    </div>
                  </div>
                ))}
              </div>

              <h2>什麼場合該用哪一種？情境判斷器</h2>
              <p className="muted">
                比照<Link to="/ko/topics/speech-levels">韓文版情境判斷器</Link>：點一個對象或場合，看日語建議說法與理由，以及韓語會不會做出不同選擇。
              </p>
              <div className="tool-card scenario-box">
                <div className="chips">
                  {SCENARIOS.map((s) => (
                    <Chip
                      key={s.id}
                      on={s.id === scenario.id}
                      onClick={() => setScenarioId(s.id)}
                      label={s.label}
                      sub={s.koDiffers ? '日韓不同' : undefined}
                    />
                  ))}
                </div>
                <div className="scenario-head">
                  <div>
                    <h3 style={{ margin: '0.2rem 0' }}>
                      {scenario.label}
                      {scenario.koDiffers && scenario.koDiffTag ? (
                        <span className="badge warn">{scenario.koDiffTag}</span>
                      ) : null}
                    </h3>
                    <div className="muted small">{scenario.who}</div>
                  </div>
                  <span className="scenario-rec">{scenario.recommended}</span>
                </div>
                <p style={{ margin: 0 }}>{scenario.why}</p>
                <ul className="sentences filler-examples">
                  {scenario.examples.map((ex) => (
                    <SentenceRow key={ex.text} lang={lang} text={ex.text} gloss={ex.gloss}>
                      <div className="muted small" lang={lang.code}>{ex.kana}</div>
                    </SentenceRow>
                  ))}
                </ul>
                <div className="callout" style={{ margin: 0 }}>
                  <p>
                    <b>韓語怎麼說：</b>{scenario.koCompare}
                  </p>
                  {ko ? (
                    <ul className="sentences filler-examples">
                      {scenario.koExamples.map((kex) => (
                        <SentenceRow key={kex.text} lang={ko} text={kex.text} gloss={kex.gloss} />
                      ))}
                    </ul>
                  ) : null}
                </div>
                <div className="scenario-caution">
                  <b>提醒：</b>{scenario.caution}
                </div>
              </div>
              </>
            ),
          },
          {
            id: 'verbs',
            label: '動詞表與公式',
            content: (
              <>
              <h2>特殊敬語動詞表（{KEIGO_VERBS.length} 組）</h2>
              <p>
                高頻動詞不能只套一般公式，必須整組替換成特殊敬語動詞。點任何日語或韓語動詞都可以打開單字抽屜聽發音與查字典。
              </p>
              <CategoryChips
                items={KEIGO_VERBS}
                of={(v) => v.category}
                labels={VERB_CATEGORY_LABEL}
                value={verbCategory}
                onChange={setVerbCategory}
                style={{ marginBottom: '0.6rem' }}
              />
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>普通形</th>
                      <th>意思</th>
                      <th>尊敬語（對方）</th>
                      <th>謙讓語（自己）</th>
                      <th>韓語對應</th>
                      <th style={{ minWidth: '16rem' }}>例句</th>
                    </tr>
                  </thead>
                  <tbody>
                    {verbs.map((v) => (
                      <tr key={v.id}>
                        <td lang={lang.code} style={{ whiteSpace: 'nowrap' }}>
                          {v.plain.map((word) => (
                            <div key={word.text}>{jw(word, `${v.meaning}（普通形）`)}</div>
                          ))}
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}><b>{v.meaning}</b></td>
                        <td lang={lang.code} style={{ whiteSpace: 'nowrap' }}>
                          {v.sonkeigo.length ? (
                            v.sonkeigo.map((word) => (
                              <div key={word.text}>{jw(word, `${v.meaning}（尊敬語）`)}</div>
                            ))
                          ) : (
                            <span className="muted">—</span>
                          )}
                        </td>
                        <td lang={lang.code} style={{ whiteSpace: 'nowrap' }}>
                          {v.kenjougo.length ? (
                            v.kenjougo.map((word) => (
                              <div key={word.text}>{jw(word, `${v.meaning}（謙讓語）`)}</div>
                            ))
                          ) : (
                            <span className="muted">—</span>
                          )}
                        </td>
                        <td lang={ko?.code ?? 'ko'} style={{ whiteSpace: 'nowrap' }}>
                          {v.koHonorific?.length ? (
                            <div>
                              <span className="muted small">尊 </span>
                              {v.koHonorific.map((kwText, idx) => (
                                <Fragment key={kwText}>
                                  {idx > 0 ? <span className="muted">・</span> : null}
                                  {kw(kwText, `${v.meaning}（韓語尊敬）`)}
                                </Fragment>
                              ))}
                            </div>
                          ) : null}
                          {v.koHumble?.length ? (
                            <div>
                              <span className="muted small">謙 </span>
                              {v.koHumble.map((kwText, idx) => (
                                <Fragment key={kwText}>
                                  {idx > 0 ? <span className="muted">・</span> : null}
                                  {kw(kwText, `${v.meaning}（韓語謙讓）`)}
                                </Fragment>
                              ))}
                            </div>
                          ) : null}
                          <div>
                            <span className="muted small">普 </span>
                            {v.koPlain.map((kwText, idx) => (
                              <Fragment key={kwText}>
                                {idx > 0 ? <span className="muted">・</span> : null}
                                {kw(kwText, `${v.meaning}（韓語一般）`)}
                              </Fragment>
                            ))}
                          </div>
                        </td>
                        <td>
                          <SpokenLine lang={lang} text={v.example.text} gloss={v.example.gloss}>
                            <div className="muted small" lang={lang.code}>{v.example.kana}</div>
                            {v.note ? <div className="muted small">{v.note}</div> : null}
                          </SpokenLine>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h2>一般敬語公式</h2>
              <p>
                沒有特殊替換詞的動詞，就依詞類（和語動詞 vs 漢語「名詞＋する」）套用下面五條規則。對比韓語幾乎全靠一個詞尾{' '}
                {ko ? <Link to="/ko/grammar/honorific-seyo">-(으)시-</Link> : '-(으)시-'} 處理，日語則把尊敬和謙讓分成兩套公式。
              </p>
              <div className="pitfall-list">
                {KEIGO_FORMULAS.map((f) => (
                  <div key={f.id} className="pitfall">
                    <div className="filler-head">
                      <div className="card-title">
                        <span className="pattern">{f.pattern}</span>{' '}
                        <span className="muted small">{f.title}</span>
                      </div>
                      <span className={`badge ${f.kind === 'sonkeigo' ? 'ok' : 'warn'}`}>
                        {f.kind === 'sonkeigo' ? '尊敬語' : '謙讓語'}
                      </span>
                    </div>
                    <p style={{ margin: '0.45rem 0' }}>{f.usage}</p>
                    <div className="chips" style={{ marginBottom: '0.5rem' }}>
                      {f.examples.map((ex) => (
                        <span key={ex.derived.text} className="chip static">
                          <b>
                            {jw(ex.base, ex.gloss)} <span className="arrow">→</span> {jw(ex.derived, ex.gloss)}
                          </b>
                          <small>{ex.gloss}</small>
                        </span>
                      ))}
                    </div>
                    <SpokenLine lang={lang} text={f.sentence.text} gloss={f.sentence.gloss}>
                      <div className="muted small" lang={lang.code}>{f.sentence.kana}</div>
                      {f.note ? <div className="muted small">{f.note}</div> : null}
                    </SpokenLine>
                  </div>
                ))}
              </div>
              </>
            ),
          },
          {
            id: 'practice',
            label: '四級對照與常見錯誤',
            content: (
              <>
              <h2>同一句話的四級對照（附韓語）</h2>
              <p className="muted">
                同一個意思在日語四個層級怎麼變，以及韓語怎麼分「一般說法（반말／해요）」與「正式＋敬語（하십시오＋-(으)시-）」。點 🔊 可聽整句發音。
              </p>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th style={{ whiteSpace: 'nowrap' }}>意思</th>
                      <th style={{ minWidth: '10rem' }}>普通形</th>
                      <th style={{ minWidth: '10.5rem' }}>丁寧語</th>
                      <th style={{ minWidth: '12rem' }}>尊敬語（對方做）</th>
                      <th style={{ minWidth: '12rem' }}>謙讓語（自己做）</th>
                      <th style={{ minWidth: '14rem' }}>韓語對照</th>
                    </tr>
                  </thead>
                  <tbody>
                    {LEVEL_COMPARE.map((row) => (
                      <tr key={row.id}>
                        <td style={{ whiteSpace: 'nowrap' }}><b>{row.meaning}</b></td>
                        <td><SpokenLine lang={lang} text={row.plain.text} gloss={row.plain.kana} /></td>
                        <td><SpokenLine lang={lang} text={row.teinei.text} gloss={row.teinei.kana} /></td>
                        <td><SpokenLine lang={lang} text={row.sonkei.text} gloss={row.sonkei.kana} /></td>
                        <td><SpokenLine lang={lang} text={row.kenjou.text} gloss={row.kenjou.kana} /></td>
                        <td>
                          {ko ? (
                            <>
                              <SpokenLine lang={ko} text={row.koFormalHonorific} gloss={`對方做（합쇼체）｜一般：${row.koHaeyo} ／ 半語：${row.koBanmal}`} />
                              <div style={{ marginTop: '0.35rem' }}>
                                <SpokenLine lang={ko} text={row.koFormalSelf} gloss="自己做（합쇼체）" />
                              </div>
                            </>
                          ) : (
                            <span>{row.koFormalHonorific}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h2>最常見的 5 個敬語錯誤</h2>
              <p>
                日本人在職場和打工現場也常講錯，日文稱作「二重敬語」或「バイト敬語（打工敬語）」。聽得懂就好，自己盡量避免：
              </p>
              <div className="pitfall-list">
                {PITFALLS.map((pf) => (
                  <div key={pf.id} className="pitfall">
                    <div className="card-title">{pf.title}</div>
                    {pf.wrong || pf.right ? (
                      <div className="pitfall-pair">
                        {pf.wrong ? <span className="pitfall-bad">× {pf.wrong}</span> : null}
                        {pf.right ? <span className="pitfall-good">○ {pf.right}</span> : null}
                      </div>
                    ) : null}
                    <p style={{ margin: '0.35rem 0 0' }}>{pf.body}</p>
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
          <Link to="/ko/topics/speech-levels">韓文：半語與敬語使用時機</Link>：對照韓語四種語體、말 놓기 換半語時機，以及「咖啡出來了」的物件敬語地雷
        </li>
        <li>
          <Link to={`/${lang.code}/topics/dialects`}>日本方言</Link>：西日本方言的「おる」只是普通形「いる」，不是謙讓語
        </li>
        <li>
          <Link to={`/${lang.code}/topics/kanji-on`}>漢字音讀：吳音・漢音・唐音</Link>：看「ご＋漢語」敬語詞的讀音來源
        </li>
      </ul>
    </>
  );
}
