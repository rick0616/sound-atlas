import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { getLanguage } from '../../../core/registry';
import { SpeakButton } from '../../../components/Speak';
import { InlineWord } from '../../../components/WordChip';
import { CategoryChips, Expandable, ExpandGroup, SentenceRow, textMatches, TopicTabs } from '../../../components/TopicKit';
import {
  DEMO_SENTENCE,
  KOKUJI,
  RULES,
  SCRIPT_KIND_LABEL,
  WASEI_KANGO,
  WASEI_ORIGIN_LABEL,
  type DemoScript,
  type ScriptKind,
  type ScriptRule,
  type WaseiKangoItem,
  type WaseiOrigin,
} from './scripts';

const KIND_BADGE: Record<ScriptKind, string> = {
  kanji: 'k-form',
  hiragana: 'k-same',
  katakana: 'k-sense',
  kokuji: 'fc-pause',
  'wasei-kango': 'fc-hedge',
};

const DEMO_CLASS: Record<DemoScript, string> = {
  kanji: 'k-form',
  hiragana: 'k-same',
  katakana: 'k-sense',
  punct: '',
};

const ORIGIN_BADGE: Record<WaseiOrigin, string> = {
  coined: 'fc-cause',
  repurposed: 'fc-hedge',
};

const HAS_KANJI = /\p{Script=Han}|々/u;

const matchesRule = (rule: ScriptRule, q: string) =>
  textMatches(q, [
    rule.title,
    rule.body,
    rule.sentence.ja,
    rule.sentence.kana,
    rule.sentence.zh,
    ...rule.examples.flatMap((ex) => [ex.text, ex.kana, ex.gloss, ex.alt]),
  ]);

const matchesWasei = (item: WaseiKangoItem, q: string) =>
  textMatches(q, [
    item.text,
    item.kana,
    item.gloss,
    item.ko.hangul,
    item.ko.hanja,
    item.sourceTerm,
    item.note,
    item.sentence.ja,
    item.sentence.zh,
  ]);

/** Clickable Japanese term: passes pure hiragana `kana` when `text` has kanji so TTS & analyser work cleanly. */
function JaTerm({
  lang,
  text,
  kana,
  gloss,
}: {
  lang: LanguageModule;
  text: string;
  kana: string;
  gloss: string;
}) {
  const hasKanji = HAS_KANJI.test(text);
  const speakText = hasKanji ? kana : text;
  const fullGloss = kana !== text ? `${text}（${kana}）｜${gloss}` : gloss;
  const analyzed = lang.analyze?.(speakText).output;
  const showPron = hasKanji ? kana !== text : Boolean(analyzed && analyzed !== text);
  const pronText = hasKanji ? kana : analyzed;

  return (
    <span className="filler-term">
      <InlineWord lang={lang} text={speakText} label={text} gloss={fullGloss} />
      {showPron && pronText ? <span className="chip-pron">[{pronText}]</span> : null}
    </span>
  );
}

export default function ScriptsTopic({ lang }: { lang: LanguageModule }) {
  const ko = getLanguage('ko');
  const [kind, setKind] = useState<ScriptKind | null>(null);
  const [q, setQ] = useState('');
  const [showAllHira, setShowAllHira] = useState(false);

  const [waseiOrigin, setWaseiOrigin] = useState<WaseiOrigin | null>(null);
  const [waseiQuery, setWaseiQuery] = useState('');

  const demoJa = DEMO_SENTENCE.segments.map((s) => s.text).join('');
  const rules = RULES.filter((r) => (!kind || r.kind === kind) && matchesRule(r, q));
  const waseiList = WASEI_KANGO.filter(
    (item) => (!waseiOrigin || item.origin === waseiOrigin) && matchesWasei(item, waseiQuery),
  );

  return (
    <>
      <p>
        日文一句話常同時混用<b>漢字</b>、<b>平假名</b>與<b>片假名</b>。因為日文寫句子不加空格，三種文字其實各自負責不同工作：漢字標出實詞、平假名負責文法骨架、片假名讓外來語與擬聲語一眼跳出來。除此之外，日本還自造了「國字（和製漢字）」，並在近代造出許多傳回中文與韓文的「和製漢語」。
      </p>

      <div className="callout">
        <p>
          <b>怎麼用：</b>點任何詞可以聽發音並打開分析抽屜；例句旁的 🔊 會朗讀整句，「看發音」會帶去查詢頁看長音、促音與音變推導。「和製漢語」分頁的韓語詞也可以點擊發音。
        </p>
      </div>

      <TopicTabs
        tabs={[
          {
            id: 'rules',
            label: `使用時機（${RULES.length} 條）`,
            content: (
              <>
              <h2>一句話看懂三種文字分工</h2>
              <div className="tool-card script-demo">
                <div className="sc-legend">
                  <span className="kind-badge k-form">漢字：實詞與詞幹</span>
                  <span className="kind-badge k-same">平假名：助詞・詞尾・動詞送假名</span>
                  <span className="kind-badge k-sense">片假名：外來語</span>
                </div>

                <div className="sc-sentence">
                  <SpeakButton text={demoJa} lang={lang.ttsLang} label="聽整句" />
                  <div lang={lang.code}>
                    {DEMO_SENTENCE.segments.map((seg, idx) =>
                      seg.script === 'punct' ? (
                        <span key={idx}>{seg.text}</span>
                      ) : (
                        <span key={idx} className={`sc-seg ${DEMO_CLASS[seg.script]}`}>
                          {seg.text}
                        </span>
                      ),
                    )}
                  </div>
                </div>

                <div className="muted small" lang={lang.code}>{DEMO_SENTENCE.kana}</div>
                <div>{DEMO_SENTENCE.zh}</div>

                <div className="row" style={{ flexWrap: 'wrap' }}>
                  <button type="button" className="btn" onClick={() => setShowAllHira((prev) => !prev)}>
                    {showAllHira ? '收起全平假名對比' : '如果全寫成平假名？'}
                  </button>
                  <Link className="small-link" to={`/${lang.code}/lookup?q=${encodeURIComponent(DEMO_SENTENCE.kana)}`}>
                    查看整句發音 →
                  </Link>
                </div>

                {showAllHira ? (
                  <div className="callout" style={{ margin: 0 }}>
                    <div className="sentence" lang={lang.code}>{DEMO_SENTENCE.allHiragana}</div>
                    <p className="muted small" style={{ marginBottom: 0 }}>
                      沒有空格又少了漢字與片假名的視覺落點，整串假名黏在一起就很難一眼斷詞；混用三種文字正是日文「不用空格也能快速閱讀」的關鍵。
                    </p>
                  </div>
                ) : null}

                <div className="muted small">
                  句中關鍵詞：
                  {DEMO_SENTENCE.highlights.map((item, idx) => (
                    <Fragment key={item.text}>
                      {idx > 0 ? '・' : null}
                      <JaTerm lang={lang} text={item.text} kana={item.kana} gloss={item.gloss} />
                    </Fragment>
                  ))}
                </div>
              </div>

              <h2>1. 平假名・片假名・漢字的使用時機（{RULES.length} 條）</h2>
              <div className="toolbar">
                <CategoryChips
                  items={RULES}
                  of={(r) => r.kind}
                  labels={SCRIPT_KIND_LABEL}
                  value={kind}
                  onChange={setKind}
                />
                <label className="field inline">
                  <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="搜尋：詞彙、假名、規則、例句"
                  />
                </label>
              </div>
              {kind ? <p className="muted">{SCRIPT_KIND_LABEL[kind].desc}</p> : null}
              {kind || q.trim() ? (
                <p className="muted small">顯示 {rules.length} / {RULES.length} 條規則</p>
              ) : null}

              <ExpandGroup>
                <div className="filler-list">
                  {rules.map((rule) => (
                    <Expandable key={rule.id} className="filler" label="例字與例句" head={<>
                      <div className="filler-head">
                        <div className="filler-main">
                          <b style={{ fontSize: '1.12rem' }}>{rule.title}</b>
                        </div>
                        <div className="filler-badges">
                          <span className={`kind-badge ${KIND_BADGE[rule.kind]}`}>{SCRIPT_KIND_LABEL[rule.kind].title}</span>
                        </div>
                      </div>

                      <p className="filler-note" style={{ marginTop: '0.4rem' }}>{rule.body}</p>

                      {rule.id === 'kata-onomatopoeia' ? (
                        <p className="small" style={{ margin: '0.35rem 0' }}>
                          延伸對照：<Link to={`/${lang.code}/topics/onomatopoeia`}>日語擬聲擬態語（オノマトペ）專題</Link>（比較擬聲片假名與擬態平假名、清濁音對比）。
                        </p>
                      ) : null}
                    </>}>
                      <div className="script-ex-list">
                        {rule.examples.map((ex) => (
                          <div key={ex.text} className="script-ex">
                            <span lang={lang.code} style={{ fontSize: '1.15rem', fontWeight: 600 }}>
                              <JaTerm lang={lang} text={ex.text} kana={ex.kana} gloss={ex.gloss} />
                            </span>
                            {ex.alt ? (
                              <span className="script-alt" lang={lang.code}>
                                → 另一種寫法：<InlineWord lang={lang} text={ex.kana} label={ex.alt} gloss={`${ex.alt}（${ex.kana}）｜${ex.gloss}`} />
                              </span>
                            ) : null}
                            <span className="muted small">{ex.gloss}</span>
                          </div>
                        ))}
                      </div>

                      <ul className="sentences filler-examples">
                        <SentenceRow lang={lang} text={rule.sentence.ja} gloss={rule.sentence.zh}>
                          <div className="muted small" lang={lang.code}>{rule.sentence.kana}</div>
                        </SentenceRow>
                      </ul>
                    </Expandable>
                  ))}
                  {!rules.length ? <p className="empty">找不到符合的規則。</p> : null}
                </div>
              </ExpandGroup>
              </>
            ),
          },
          {
            id: 'kokuji',
            label: `國字（${KOKUJI.length}）`,
            content: (
              <>
              <h2>2. 國字（和製漢字，{KOKUJI.length} 字）</h2>
              <p>
                「國字」是日本模仿漢字造字法自創的字，多半用<b>會意</b>拼出日本固有事物（如 山＋上＋下＝峠），原則上<b>只有訓讀</b>。這批字絕大多數沒有收進韓文漢字表；只有少數後來類推出音讀（如「働」讀作 どう，用於 労働），或反向傳回中文（如「鱈」傳入繁體中文「鱈魚」）。
              </p>
              <div className="callout">
                <p>
                  <b>少見例外「腺」：</b>1805 年江戶蘭學者宇田川玄真在《医範提綱》中合「肉（月）」與「泉」造出「腺（せん）」字以翻譯荷蘭醫學名詞。因為這個字後來同時傳入中文（汗腺、甲狀腺）與韓文（<span lang="ko">선</span> 腺），所以沒有列在下方「韓文漢字表未收錄」的清單裡。
                </p>
              </div>

              <ExpandGroup>
                <div className="filler-list">
                  {KOKUJI.map((item) => (
                    <Expandable key={item.id} className="filler" head={<>
                      <div className="filler-head">
                        <div className="filler-main">
                          <span className="filler-word" lang={lang.code} style={{ fontSize: '1.65rem' }}>
                            <InlineWord
                              lang={lang}
                              text={item.wordKana}
                              label={item.text}
                              gloss={`${item.text}（${item.word}・${item.wordKana}）｜${item.gloss}`}
                            />
                          </span>
                          <span lang={lang.code}>
                            代表詞：<JaTerm lang={lang} text={item.word} kana={item.wordKana} gloss={item.gloss} />
                          </span>
                        </div>
                        <div className="filler-badges">
                          <span className="kind-badge fc-pause">結構：{item.parts}</span>
                          {item.onYomi ? <span className="badge">音讀：{item.onYomi}</span> : <span className="badge">僅訓讀</span>}
                        </div>
                      </div>

                      <p className="filler-meaning">{item.gloss}</p>
                    </>}>
                      <ul className="sentences filler-examples">
                        <SentenceRow lang={lang} text={item.sentence.ja} gloss={item.sentence.zh}>
                          <div className="muted small" lang={lang.code}>{item.sentence.kana}</div>
                        </SentenceRow>
                      </ul>

                      <p className="muted filler-note">{item.note}</p>
                    </Expandable>
                  ))}
                </div>
              </ExpandGroup>
              </>
            ),
          },
          {
            id: 'wasei',
            label: `和製漢語（${WASEI_KANGO.length}）`,
            content: (
              <>
              <h2>3. 和製漢語（{WASEI_KANGO.length} 詞）：日・韓・中對照</h2>
              <p>
                江戶蘭學到明治維新時期，日本大量用漢字翻譯西方科學、哲學與近代制度概念，造出許多新詞（如 哲学、電話、科学），或借用古漢語詞形賦予現代新義（如 経済、社会、文化、革命）。這些詞後來透過留學生、翻譯書與報刊傳回中國與韓國，也是為什麼韓文漢字詞和日文這麼像的重要原因。
              </p>

              <div className="toolbar">
                <CategoryChips
                  items={WASEI_KANGO}
                  of={(item) => item.origin}
                  labels={WASEI_ORIGIN_LABEL}
                  value={waseiOrigin}
                  onChange={setWaseiOrigin}
                />
                <label className="field inline">
                  <input
                    value={waseiQuery}
                    onChange={(e) => setWaseiQuery(e.target.value)}
                    placeholder="搜尋：漢字、かな、한글、英文、意思"
                  />
                </label>
              </div>
              {waseiOrigin ? <p className="muted">{WASEI_ORIGIN_LABEL[waseiOrigin].desc}</p> : null}

              <ExpandGroup>
                <div className="idiom-list">
                  {waseiList.map((item) => (
                    <Expandable key={item.id} className="idiom" head={<>
                      <div className="idiom-head">
                        <span className={`kind-badge ${ORIGIN_BADGE[item.origin]}`}>{WASEI_ORIGIN_LABEL[item.origin].title}</span>
                        <b>{item.text}</b>
                        <span className="muted small mono">← {item.sourceTerm}</span>
                      </div>

                      <div className="idiom-langs">
                        <div>
                          <small className="muted">日語</small>
                          <div className="idiom-form" lang={lang.code}>
                            <JaTerm lang={lang} text={item.text} kana={item.kana} gloss={`${item.gloss}（← ${item.sourceTerm}）`} />
                          </div>
                          <div>{item.gloss}</div>
                        </div>

                        <div>
                          <small className="muted">韓語對應</small>
                          <div className="idiom-form" lang="ko">
                            {ko ? (
                              <InlineWord
                                lang={ko}
                                text={item.ko.hangul}
                                gloss={`${item.ko.hanja}｜${item.gloss}（日語 ${item.text}）`}
                              />
                            ) : (
                              item.ko.hangul
                            )}
                            <small className="muted">{item.ko.hanja}</small>
                          </div>
                          <div className="muted small">同形同義漢字詞</div>
                        </div>

                        <div>
                          <small className="muted">對譯概念</small>
                          <div className="mono">{item.sourceTerm}</div>
                          <div className="muted small">{item.gloss}</div>
                        </div>
                      </div>
                    </>}>
                      <ul className="sentences filler-examples">
                        <SentenceRow lang={lang} text={item.sentence.ja} gloss={item.sentence.zh}>
                          <div className="muted small" lang={lang.code}>{item.sentence.kana}</div>
                        </SentenceRow>
                      </ul>

                      <p className="muted idiom-note">{item.note}</p>
                    </Expandable>
                  ))}
                  {!waseiList.length ? <p className="empty">找不到符合的和製漢語。</p> : null}
                </div>
              </ExpandGroup>
              </>
            ),
          },
        ]}
      />

      <h2>延伸閱讀</h2>
      <ul>
        <li>
          <Link to={`/${lang.code}/topics/loanwords`}>外來語與和製英語</Link>：片假名轉寫規則、四拍縮略與和製英語的日韓對照
        </li>
        <li>
          <Link to={`/${lang.code}/topics/onomatopoeia`}>擬聲擬態語</Link>：為什麼擬聲語常用片假名、擬態語多用平假名
        </li>
        <li>
          <Link to={`/${lang.code}/topics/false-friends`}>日韓同形異義漢字詞</Link>：日韓漢字詞多數相通之外，特別容易誤踩的 56 組例外
        </li>
        <li>
          <Link to={`/${lang.code}/topics/kanji-on`}>漢字音讀：吳音・漢音・唐音</Link>：音讀來源與韓語漢字音對照
        </li>
        <li>
          <Link to="/ko/topics/sino-korean">韓文〈漢字音與中古漢語〉</Link>：看韓文漢字詞如何讀出近代日語借入的漢字詞
        </li>
      </ul>
    </>
  );
}
