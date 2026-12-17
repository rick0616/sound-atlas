import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { getLanguage } from '../../../core/registry';
import { InlineWord } from '../../../components/WordChip';
import { CategoryChips, Chip, Expandable, ExpandGroup, SentenceRow, SpokenLine, textMatches, TopicTabs, WordWithPron } from '../../../components/TopicKit';
import {
  FORM_LABEL,
  KIND_LABEL,
  KO_JA_FEATURED_IDS,
  KO_JA_MECHANISMS,
  ONOMATOPOEIA,
  SENSE_LABEL,
  USAGE_PATTERNS,
  VOICING_CONTRASTS,
  VOICING_EXCEPTIONS,
  type OnomatopoeiaForm,
  type OnomatopoeiaItem,
  type OnomatopoeiaSense,
} from './onomatopoeia';

const SENSE_BADGE: Record<OnomatopoeiaSense, string> = {
  taste: 'rc-food',
  texture: 'rc-texture',
  visual: 'rc-visual',
  sound: 'fc-contrast',
  motion: 'fc-react',
  emotion: 'rc-feeling',
  weather: 'k-local',
};

const matches = (item: OnomatopoeiaItem, q: string) =>
  textMatches(q, [
    item.text,
    item.kana,
    item.gloss,
    item.ko,
    item.note,
    item.examples[0].text,
    item.examples[0].gloss,
    item.examples[1].text,
    item.examples[1].gloss,
  ]);

function OnomatopoeiaCard({
  lang,
  ko,
  item,
}: {
  lang: LanguageModule;
  ko: LanguageModule | undefined;
  item: OnomatopoeiaItem;
}) {
  const drawerGloss = item.text !== item.kana ? `${item.kana}｜${item.gloss}` : item.gloss;
  const head = (
    <>
      <div className="filler-head">
        <div className="filler-main">
          <span className="filler-word" lang={lang.code}>
            <WordWithPron lang={lang} text={item.text} gloss={drawerGloss} />
            {!lang.analyze && item.text !== item.kana ? (
              <span className="chip-pron" style={{ marginLeft: '0.25rem' }}>[{item.kana}]</span>
            ) : null}
          </span>
        </div>
        <div className="filler-badges">
          <span className={`kind-badge ${SENSE_BADGE[item.sense]}`}>{SENSE_LABEL[item.sense].title}</span>
          <span className="badge">{KIND_LABEL[item.kind].title}</span>
          <span className="badge">{FORM_LABEL[item.form].title}</span>
        </div>
      </div>

      <p className="filler-meaning">{item.gloss}</p>

      {item.ko ? (
        <div className="redup-pair">
          <span className="muted">韓語對應：</span>
          <span lang="ko">
            {ko ? <WordWithPron lang={ko} text={item.ko} gloss={`日語 ${item.text}｜${item.gloss}`} /> : item.ko}
          </span>
        </div>
      ) : null}
    </>
  );

  return (
    <Expandable className="filler" head={head}>
      <ul className="sentences filler-examples">
        {item.examples.map((ex) => (
          <SentenceRow key={ex.text} lang={lang} text={ex.text} gloss={ex.gloss} />
        ))}
      </ul>

      {item.note ? <p className="muted filler-note">{item.note}</p> : null}
    </Expandable>
  );
}

export default function OnomatopoeiaTopic({ lang }: { lang: LanguageModule }) {
  const ko = getLanguage('ko');
  const [contrastId, setContrastId] = useState(VOICING_CONTRASTS[0].id);
  const [sense, setSense] = useState<OnomatopoeiaSense | null>(null);
  const [form, setForm] = useState<OnomatopoeiaForm | null>(null);
  const [q, setQ] = useState('');

  const contrast = VOICING_CONTRASTS.find((c) => c.id === contrastId) ?? VOICING_CONTRASTS[0];
  const list = ONOMATOPOEIA.filter(
    (item) => (!sense || item.sense === sense) && (!form || item.form === form) && matches(item, q),
  );

  const byId = new Map(ONOMATOPOEIA.map((item) => [item.id, item]));
  const koPairs = KO_JA_FEATURED_IDS.map((id) => byId.get(id)).filter(
    (item): item is OnomatopoeiaItem & { ko: string } => Boolean(item?.ko),
  );

  const w = (text: string, gloss?: string) => <InlineWord lang={lang} text={text} gloss={gloss} />;

  return (
    <>
      <p>
        日語的擬聲擬態語（オノマトペ）非常發達，大致分成模仿實際聲音的<b>擬聲語</b>（{w('ざあざあ', '大雨嘩啦嘩啦')}、{w('とんとん', '輕敲')}）、
        描寫外觀質感與動作的<b>擬態語</b>（{w('もちもち', 'Q彈')}、{w('ふわふわ', '蓬鬆')}），以及描寫心理與身體感受的<b>擬情語</b>（{w('ドキドキ', '撲通跳')}、{w('わくわく', '滿心期待')}）。
        抓到清音與濁音的轉換規律，看到新詞也能猜出大概的畫面與力道。
      </p>
      <div className="callout">
        <p>
          <b>怎麼用：</b>點日文詞或韓語對應詞可聽發音並開字卡抽屜；例句旁的 🔊 會朗讀整句。
        </p>
      </div>

      <TopicTabs
        tabs={[
          {
            id: 'voicing',
            label: '清濁規律',
            content: (
              <>
              <h2>用清濁區分大小與輕重</h2>
              <p>
                日語擬聲擬態語最核心的規則就是<b>清音・半濁音 ↔ 濁音</b>的對立：<b>清音／半濁音</b>偏向「小、輕、細、乾淨、柔和」；
                加上兩點的<b>濁音</b>則往往變成「大、重、粗、強、有時偏不舒服或失控」。點一組聽聽差別：
              </p>

              <div className="tool-card scenario-box">
                <div className="chips">
                  {VOICING_CONTRASTS.map((c) => (
                    <Chip
                      key={c.id}
                      on={c.id === contrast.id}
                      onClick={() => setContrastId(c.id)}
                      label={c.title}
                    />
                  ))}
                </div>
                <p style={{ margin: 0 }}>{contrast.concept}</p>
                <div className="redup-contrast">
                  {[contrast.light, contrast.heavy].map((side) => (
                    <div key={side.text} className="redup-card">
                      <div className="small muted">{side.label}</div>
                      <div className="filler-word" lang={lang.code} style={{ margin: '0.2rem 0' }}>
                        <WordWithPron lang={lang} text={side.text} gloss={side.nuance} />
                      </div>
                      <p className="small" style={{ margin: '0.25rem 0 0.5rem' }}>{side.nuance}</p>
                      <SpokenLine lang={lang} text={side.example} gloss={side.gloss} />
                    </div>
                  ))}
                </div>
              </div>

              <h3>留意例外：濁音不一定是不好，清音也不一定正面</h3>
              <p className="muted">
                「濁音＝大・重・粗・不舒服」只是高頻傾向，以下幾個常用詞就剛好相反：
              </p>
              <ul>
                {VOICING_EXCEPTIONS.map((ex) => (
                  <li key={ex.text}>
                    <span lang={lang.code}>
                      <WordWithPron lang={lang} text={ex.text} gloss={ex.kindLabel} />
                    </span>{' '}
                    <b>（{ex.kindLabel}）：</b>
                    {ex.reason}
                  </li>
                ))}
              </ul>
              </>
            ),
          },
          {
            id: 'list',
            label: `速查（${ONOMATOPOEIA.length}）`,
            content: (
              <>
              <h2>{ONOMATOPOEIA.length} 個高頻擬聲擬態語速查</h2>
              <div className="toolbar">
                <CategoryChips items={ONOMATOPOEIA} of={(item) => item.sense} labels={SENSE_LABEL} value={sense} onChange={setSense} />
                <label className="field inline">
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜尋：假名、意思、例句" />
                </label>
              </div>

              <div style={{ margin: '0.4rem 0 0.9rem' }}>
                <div className="small muted" style={{ marginBottom: '0.35rem' }}>構詞結構</div>
                <CategoryChips items={ONOMATOPOEIA} of={(item) => item.form} labels={FORM_LABEL} value={form} onChange={setForm} />
              </div>

              {sense ? <p className="muted">{SENSE_LABEL[sense].desc}</p> : null}
              {form ? <p className="muted">{FORM_LABEL[form].desc}</p> : null}
              {sense || form || q.trim() ? (
                <p className="muted small">顯示 {list.length} / {ONOMATOPOEIA.length} 個詞</p>
              ) : null}

              <ExpandGroup>
                <div className="filler-list">
                  {list.map((item) => (
                    <OnomatopoeiaCard key={item.id} lang={lang} ko={ko} item={item} />
                  ))}
                  {!list.length ? <p className="empty">找不到符合的擬聲擬態語。</p> : null}
                </div>
              </ExpandGroup>
              </>
            ),
          },
          {
            id: 'ko',
            label: '日韓對照',
            content: (
              <>
              <h2>和韓語對照：清濁 vs 母音陰陽與子音強弱</h2>
              <p>
                日語和韓語都是世界上擬聲擬態語極為豐富的語言，但調整「大小、輕重、強弱」的開關完全不同：
                日語靠<b>子音清濁</b>，韓語則靠<b>母音陰陽調和</b>（ㅏ・ㅗ 陽性 ↔ ㅓ・ㅜ 陰性）加上<b>子音三階</b>（平音 → 緊音 → 送氣音）。
                韓語系統完整說明見<Link to="/ko/topics/reduplicated">〈疊字形容詞與擬態詞〉</Link>專題。
              </p>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>比較項目</th>
                      <th>日語（清濁對立）</th>
                      <th>韓語（母音陰陽 ＋ 子音三階）</th>
                      <th>補充</th>
                    </tr>
                  </thead>
                  <tbody>
                    {KO_JA_MECHANISMS.map((row) => (
                      <tr key={row.feature}>
                        <td><b>{row.feature}</b></td>
                        <td>
                          <div>{row.jaRule}</div>
                          <div className="muted small" lang={lang.code} style={{ marginTop: '0.25rem' }}>
                            {row.jaExamples.map((ex, idx) => (
                              <span key={ex.text}>
                                {idx ? ' ／ ' : ''}
                                <InlineWord lang={lang} text={ex.text} gloss={ex.gloss} />
                              </span>
                            ))}
                          </div>
                        </td>
                        <td>
                          <div>{row.koRule}</div>
                          <div className="muted small" lang="ko" style={{ marginTop: '0.25rem' }}>
                            {row.koExamples.map((ex, idx) => (
                              <span key={ex.text}>
                                {idx ? ' ／ ' : ''}
                                {ko ? <InlineWord lang={ko} text={ex.text} gloss={ex.gloss} /> : ex.text}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="muted small">{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3>常見日韓擬聲擬態語對應（{koPairs.length} 組）</h3>
              <p className="muted small">兩欄都可以直接點來聽發音與比較詞義（共 {ONOMATOPOEIA.filter((i) => i.ko).length} 個收錄詞附有韓語對應）。</p>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>日語</th>
                      <th>韓語</th>
                      <th>意思</th>
                      <th>日語例句</th>
                    </tr>
                  </thead>
                  <tbody>
                    {koPairs.map((item) => (
                      <tr key={item.id}>
                        <td lang={lang.code}>
                          <span style={{ fontWeight: 700 }}>
                            <WordWithPron
                              lang={lang}
                              text={item.text}
                              gloss={item.text !== item.kana ? `${item.kana}｜${item.gloss}` : item.gloss}
                            />
                          </span>
                          {!lang.analyze && item.text !== item.kana ? (
                            <div className="muted small">[{item.kana}]</div>
                          ) : null}
                        </td>
                        <td lang="ko" style={{ fontWeight: 600 }}>
                          {ko ? <WordWithPron lang={ko} text={item.ko} gloss={`日語 ${item.text}｜${item.gloss}`} /> : item.ko}
                        </td>
                        <td>{item.gloss}</td>
                        <td>
                          <SpokenLine lang={lang} text={item.examples[0].text} gloss={item.examples[0].gloss} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
            ),
          },
          {
            id: 'usage',
            label: '句型用法',
            content: (
              <>
              <h2>怎麼用進句子：〜する、〜と、〜だ／〜の、〜に</h2>
              <div className="callout">
                <p>
                  <b>先記大原則：</b>多數擬聲擬態語本身就能當副詞修飾動詞（或接「と」）；表示感覺動作接「する」；
                  修飾名詞用「の」或「な」；<b>只有「變成某個結果狀態」才接「に」</b>，千萬不要把所有副詞都加上「に」！
                </p>
              </div>

              <div className="pitfall-list">
                {USAGE_PATTERNS.map((u) => (
                  <div key={u.id} className="pitfall">
                    <div className="filler-head" style={{ marginBottom: '0.35rem' }}>
                      <div className="card-title">{u.title}</div>
                      <span className="pattern">{u.pattern}</span>
                    </div>
                    <p style={{ margin: '0.2rem 0 0.6rem' }}>{u.summary}</p>
                    {u.pitfall ? (
                      <div style={{ marginBottom: '0.6rem' }}>
                        <div className="pitfall-pair">
                          <span className="pitfall-bad">× {u.pitfall.wrong}</span>
                          <span className="pitfall-good">○ {u.pitfall.right}</span>
                        </div>
                        <p className="muted small" style={{ margin: '0.35rem 0 0' }}>{u.pitfall.reason}</p>
                      </div>
                    ) : null}
                    <ul className="sentences filler-examples">
                      {u.examples.map((ex) => (
                        <SentenceRow key={ex.text} lang={lang} text={ex.text} gloss={ex.gloss} />
                      ))}
                    </ul>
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
          <Link to="/ko/topics/reduplicated">韓文〈疊字形容詞與擬態詞〉</Link>：
          從陽性／陰性母音與三階子音看韓文怎麼表現口感、觸感、視覺與情緒
        </li>
        <li>
          <Link to={`/${lang.code}/topics/dialects`}>日本方言</Link>：
          各地區的招牌語尾、東西對立與東京 vs 關西音調
        </li>
      </ul>
    </>
  );
}
