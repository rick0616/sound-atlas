import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { InlineWord } from '../../../components/WordChip';
import { CategoryChips, Expandable, ExpandGroup, SentenceRow, textMatches, TopicTabs, WordWithPron } from '../../../components/TopicKit';
import {
  AIZUCHI_LIST,
  BOSS_SAFETY_LABEL,
  CATEGORY_LABEL,
  JA_FILLERS,
  JA_STACKED_EXAMPLES,
  REGISTER_LABEL,
  SO_FAMILY,
  type BossSafety,
  type JaFillerCategory,
  type JaFillerItem,
  type JaFillerRegister,
} from './fillers';

const CATEGORY_BADGE: Record<JaFillerCategory, string> = {
  pause: 'fc-pause',
  shift: 'fc-contrast',
  aizuchi: 'fc-react',
  emphasis: 'fc-add_wrap',
  hedge: 'fc-hedge',
  connector: 'fc-cause',
};

const BOSS_BADGE: Record<BossSafety, string> = {
  ok: 'badge ok',
  caution: 'badge',
  no: 'badge warn',
};

const matches = (item: JaFillerItem, q: string) =>
  textMatches(q, [
    item.text,
    item.kana,
    ...(item.spoken ?? []),
    item.meaning,
    item.ko,
    item.note,
    ...item.examples.flatMap((ex) => [ex.text, ex.gloss]),
  ]);

/**
 * Clickable headword: passes pure hiragana `kana` (when provided) to InlineWord so
 * the pronunciation analyser & TTS work cleanly without stumbling on kanji.
 */
function JaTerm({
  lang,
  text,
  kana,
  gloss,
}: {
  lang: LanguageModule;
  text: string;
  kana?: string;
  gloss?: string;
}) {
  if (!kana) return <WordWithPron lang={lang} text={text} gloss={gloss} />;
  return (
    <span className="filler-term">
      <InlineWord lang={lang} text={kana} label={text} gloss={`${text}（${kana}）${gloss ? `｜${gloss}` : ''}`} />
      {kana !== text ? <span className="chip-pron"> [{kana}]</span> : null}
    </span>
  );
}

function FillerCard({ lang, item }: { lang: LanguageModule; item: JaFillerItem }) {
  const head = (
    <>
      <div className="filler-head">
        <div className="filler-main">
          <span className="filler-word" lang={lang.code}>
            <JaTerm lang={lang} text={item.text} kana={item.kana} gloss={item.meaning} />
          </span>
          {item.spoken?.length ? (
            <span className="filler-variants" lang={lang.code}>
              <small className="muted">{item.spokenLabel ?? '口語'}</small>
              {item.spoken.map((sp, idx) => (
                <Fragment key={sp}>
                  {idx > 0 ? <span className="muted">／</span> : null}
                  <WordWithPron
                    lang={lang}
                    text={sp}
                    gloss={`${item.text}（${item.spokenLabel ?? '口語'}）｜${item.meaning}`}
                  />
                </Fragment>
              ))}
            </span>
          ) : null}
        </div>
        <div className="filler-badges">
          <span className={`kind-badge ${CATEGORY_BADGE[item.category]}`}>{CATEGORY_LABEL[item.category].title}</span>
          <span className="badge">{REGISTER_LABEL[item.register]}</span>
        </div>
      </div>

      <p className="filler-meaning">{item.meaning}</p>
    </>
  );

  return (
    <Expandable className="filler" head={head}>
      <ul className="sentences filler-examples">
        {item.examples.map((ex) => (
          <SentenceRow key={ex.text} lang={lang} text={ex.text} gloss={ex.gloss} />
        ))}
      </ul>

      {item.ko ? (
        <p className="muted filler-note">
          <b>韓語對照：</b>
          <span lang="ko">{item.ko}</span>
        </p>
      ) : null}
      {item.note ? <p className="muted filler-note">{item.note}</p> : null}
    </Expandable>
  );
}

export default function JaFillers({ lang }: { lang: LanguageModule }) {
  const [category, setCategory] = useState<JaFillerCategory | null>(null);
  const [register, setRegister] = useState<JaFillerRegister | null>(null);
  const [q, setQ] = useState('');

  const list = JA_FILLERS.filter(
    (item) =>
      (!category || item.category === category) &&
      (!register || item.register === register) &&
      matches(item, q),
  );
  const w = (text: string, gloss?: string, kana?: string) => (
    <InlineWord lang={lang} text={kana ?? text} label={text} gloss={gloss ?? text} />
  );

  return (
    <>
      <p>
        教科書多半只教 {w('しかし', '然而（偏書面）')}、{w('したがって', '因此（偏書面）')}、{w('非常に', '非常（偏書面）', 'ひじょうに')}，
        但日劇、綜藝和日常聊天天天聽到的是 {w('えっと', '嗯…／呃…')}、{w('あの', '那個…')}、{w('なんか', '總覺得／那個')}、
        {w('やっぱ', '果然')}、{w('ていうか', '話說回來／應該說')}、{w('じゃん', '…嘛／不是嗎')}，以及不停穿插在對話裡的相槌：
        {w('なるほど', '原來如此')}、{w('まじで', '真的假的')}。這些填充詞（フィラー）與附和（相槌）負責爭取思考時間、轉換話題、軟化批評，少了它們整段話會像在照稿唸。
      </p>
      <div className="callout">
        <p>
          <b>怎麼用：</b>點日文詞可聽發音並開單字抽屜；🔊 播放整句。同時有學韓文的話，可以對照
          <Link to="/ko/topics/fillers">韓文〈口語填充詞與連接詞〉</Link>（不少表現可以大致對應，如 なんか ↔ 뭔가・막、やっぱり ↔ 역시、ていうか ↔ 아니 근데）。
        </p>
      </div>

      <TopicTabs
        tabs={[
          {
            id: 'list',
            label: `詞表（${JA_FILLERS.length}）`,
            content: (
              <>
              <div className="toolbar">
                <CategoryChips items={JA_FILLERS} of={(item) => item.category} labels={CATEGORY_LABEL} value={category} onChange={setCategory} />
                <label className="field inline">
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜尋：假名、漢字、韓語、中文、例句" />
                </label>
              </div>
              <div className="toolbar" style={{ marginTop: 0 }}>
                <CategoryChips items={JA_FILLERS} of={(item) => item.register} labels={REGISTER_LABEL} value={register} onChange={setRegister} />
              </div>
              {category ? <p className="muted">{CATEGORY_LABEL[category].desc}</p> : null}

              <ExpandGroup>
                <div className="filler-list">
                  {list.map((item) => (
                    <FillerCard key={item.id} lang={lang} item={item} />
                  ))}
                  {!list.length ? <p className="empty">找不到符合的表達。</p> : null}
                </div>
              </ExpandGroup>
              </>
            ),
          },
          {
            id: 'aizuchi',
            label: '相槌',
            content: (
              <>
              <h2>相槌（あいづち）專區：對方還沒講完就要接！</h2>
              <p>
                日語對話裡的<b>相槌</b>一般認為比中文、韓語更頻繁，而且常在對方話還沒說完時就插進來：說話者講到一個段落或稍微停頓時，聽者就接上短短的 {w('はい', '是／嗯')}、
                {w('うん', '嗯')}、{w('そうなんですね', '原來是這樣呢')} 表示「我有在聽、我理解你的感受」。如果從頭到尾安靜聽到對方講完，對方可能反而會擔心你是不是沒在聽或不同意。
                但要注意：職場上有些常用相槌對上司或客戶可能被認為不夠禮貌（常被提醒的是 {w('なるほど', '原來如此')}）。
              </p>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>表現</th>
                      <th>意思</th>
                      <th>對上司可以用嗎</th>
                      <th>韓語對照</th>
                      <th>場合說明</th>
                    </tr>
                  </thead>
                  <tbody>
                    {AIZUCHI_LIST.map((a) => (
                      <tr key={a.text}>
                        <td className="big" lang={lang.code} style={{ whiteSpace: 'nowrap' }}>
                          {w(a.text, a.meaning, a.kana)}
                          {a.kana && a.kana !== a.text ? <div className="muted small">[{a.kana}]</div> : null}
                        </td>
                        <td>{a.meaning}</td>
                        <td>
                          <span className={BOSS_BADGE[a.boss]} style={{ whiteSpace: 'nowrap', marginLeft: 0 }}>
                            {BOSS_SAFETY_LABEL[a.boss]}
                          </span>
                        </td>
                        <td lang="ko">{a.ko ?? <span className="muted">—</span>}</td>
                        <td>{a.bossNote}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
            ),
          },
          {
            id: 'so',
            label: 'そ- 家族與疊用',
            content: (
              <>
              <h2>「そ-」連接詞家族一次分清</h2>
              <p>
                和<Link to="/ko/topics/fillers">韓文「그-」連接詞家族</Link>（그래서、그런데、그러니까…）一樣，日語最常用的連接詞大多來自指示詞「そ」（那樣）。
                先記住書面・標準形，再把右欄的口語縮約配起來聽，追劇和聽廣播會立刻順很多。
              </p>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>書面・標準形</th>
                      <th>口語縮約</th>
                      <th>意思與語氣</th>
                      <th>韓語對照</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SO_FAMILY.map((row) => (
                      <tr key={row.written}>
                        <td className="big" lang={lang.code} style={{ whiteSpace: 'nowrap' }}>
                          {w(row.written, row.meaning, row.kana)}
                        </td>
                        <td className="big" lang={lang.code} style={{ whiteSpace: 'nowrap' }}>
                          {row.spoken?.length ? (
                            row.spoken.map((sp, idx) => (
                              <Fragment key={sp}>
                                {idx > 0 ? <span className="muted"> → </span> : null}
                                {w(sp, `${row.written} 的口語｜${row.meaning}`)}
                              </Fragment>
                            ))
                          ) : (
                            <span className="muted">—</span>
                          )}
                        </td>
                        <td>{row.meaning}</td>
                        <td lang="ko">{row.ko}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h2>日本人怎麼疊用？（真實口語連招）</h2>
              <p>
                實際對話常把「猶豫起頭＋緩衝＋強調＋句尾柔化」連成一串。認得哪些詞只是鋪陳語氣，就能馬上抓到句子真正想表達的重點。
              </p>
              <ul className="sentences">
                {JA_STACKED_EXAMPLES.map((ex) => (
                  <SentenceRow key={ex.text} lang={lang} text={ex.text} gloss={ex.gloss}>
                    <div className="filler-breakdown">{ex.breakdown}</div>
                  </SentenceRow>
                ))}
              </ul>
              </>
            ),
          },
        ]}
      />
    </>
  );
}
