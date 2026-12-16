import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { InlineWord } from '../../../components/WordChip';
import { SpeakButton } from '../../../components/Speak';
import {
  CATEGORY_LABEL,
  FILLERS,
  GEU_FAMILY,
  REGISTER_LABEL,
  STACKED_EXAMPLES,
  type FillerCategory,
  type FillerItem,
} from './fillers';

const CATEGORIES = Object.keys(CATEGORY_LABEL) as FillerCategory[];

function WordWithPron({ lang, text, gloss }: { lang: LanguageModule; text: string; gloss?: string }) {
  const pron = lang.analyze?.(text).output;
  return (
    <span className="filler-term">
      <InlineWord lang={lang} text={text} gloss={gloss} />
      {pron && pron !== text ? <span className="chip-pron"> [{pron}]</span> : null}
    </span>
  );
}

function matchesQuery(item: FillerItem, query: string): boolean {
  const q = query.toLowerCase();
  const hay = [
    item.text,
    ...(item.spoken ?? []),
    item.meaning,
    item.note ?? '',
    ...item.examples.flatMap((ex) => [ex.text, ex.gloss]),
  ]
    .join('\n')
    .toLowerCase();
  return hay.includes(q);
}

function FillerCard({ lang, item }: { lang: LanguageModule; item: FillerItem }) {
  return (
    <div className="filler">
      <div className="filler-head">
        <div className="filler-main">
          <span className="filler-word" lang={lang.code}>
            <WordWithPron lang={lang} text={item.text} gloss={item.meaning} />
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
          <span className={`kind-badge fc-${item.category}`}>{CATEGORY_LABEL[item.category].title}</span>
          <span className="badge">{REGISTER_LABEL[item.register]}</span>
        </div>
      </div>

      <p className="filler-meaning">{item.meaning}</p>

      <ul className="sentences filler-examples">
        {item.examples.map((ex) => (
          <li key={ex.text}>
            <SpeakButton text={ex.text} lang={lang.ttsLang} />
            <div>
              <div lang={lang.code} className="sentence">{ex.text}</div>
              <div className="muted">{ex.gloss}</div>
            </div>
            {lang.analyze ? (
              <Link className="small-link" to={`/${lang.code}/lookup?q=${encodeURIComponent(ex.text.replace(/[.?!…]/g, ''))}`}>
                看發音
              </Link>
            ) : null}
          </li>
        ))}
      </ul>

      {item.note ? <p className="muted filler-note">{item.note}</p> : null}
    </div>
  );
}

export default function Fillers({ lang }: { lang: LanguageModule }) {
  const [category, setCategory] = useState<FillerCategory | null>(null);
  const [q, setQ] = useState('');
  const query = q.trim();
  const list = FILLERS.filter(
    (item) => (!category || item.category === category) && (!query || matchesQuery(item, query)),
  );
  const w = (text: string, gloss?: string) => <InlineWord lang={lang} text={text} gloss={gloss} />;

  return (
    <>
      <p>
        韓文課本常教 {w('그러나', '然而（偏書面）')}、{w('그러므로', '因此（偏書面）')}、{w('매우', '非常（偏書面）')}，
        但打開韓劇、綜藝或聽韓國人日常聊天，幾乎聽不到這些字——大家嘴邊掛的是{' '}
        {w('근데', '可是／不過')}、{w('그니까', '所以說嘛／就是說啊')}、{w('막', '就一直／隨便／超…')}、
        {w('약간', '有點／算是')}、{w('있잖아', '欸跟你說')}。這些「填充詞（필러）」和「談話標記（담화표지）」
        負責連接語氣、爭取思考時間、軟化批評，少了它們句子往往會太硬或太像在唸稿。
      </p>
      <div className="callout">
        <p>
          <b>怎麼用：</b>點任何韓文字（或藍底虛線詞）可以聽發音並看音變拆解；點例句左邊的 🔊 可聽整句朗讀，
          點右邊「看發音」會跳到發音查詢頁看整句的連音與音變過程。
          不確定什麼場合該用半語還是敬語，見<Link to={`/${lang.code}/topics/speech-levels`}>〈半語與敬語使用時機〉</Link>。
        </p>
      </div>

      <div className="toolbar">
        <div className="chips">
          <button type="button" className={`chip ${category === null ? 'on' : ''}`} onClick={() => setCategory(null)}>
            <b>全部</b>
            <small>{FILLERS.length}</small>
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className={`chip ${category === c ? 'on' : ''}`}
              onClick={() => setCategory(c)}
              title={CATEGORY_LABEL[c].desc}
            >
              <b>{CATEGORY_LABEL[c].title}</b>
              <small>{FILLERS.filter((item) => item.category === c).length}</small>
            </button>
          ))}
        </div>
        <label className="field inline">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜尋：한글、中文意思、例句" />
        </label>
      </div>
      {category ? <p className="muted">{CATEGORY_LABEL[category].desc}</p> : null}

      <div className="filler-list">
        {list.map((item) => (
          <FillerCard key={item.id} lang={lang} item={item} />
        ))}
        {!list.length ? <p className="empty">找不到符合的表達。</p> : null}
      </div>

      <h2>「그-」連接詞家族一次分清</h2>
      <p>
        韓語最常用的一整組連接詞都從指示詞「그」（那樣）變化而來，後半部常常就是動詞「그렇다／그러하다」接上連接語尾。
        把這些家族成員擺在一起看，就能記住它們的邏輯和口語縮約形式。
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>書面・標準形</th>
              <th>日常口語縮約</th>
              <th>意思與語氣</th>
              <th>對應語尾</th>
            </tr>
          </thead>
          <tbody>
            {GEU_FAMILY.map((row) => (
              <tr key={row.written}>
                <td className="big" lang={lang.code}>{w(row.written, row.meaning)}</td>
                <td className="big" lang={lang.code}>
                  {row.spoken ? w(row.spoken, `${row.written} 的口語｜${row.meaning}`) : <span className="muted">—</span>}
                </td>
                <td>{row.meaning}</td>
                <td>
                  {row.grammarId && row.grammarLabel ? (
                    <Link to={`/${lang.code}/grammar/${row.grammarId}`}>{row.grammarLabel}</Link>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>韓國人怎麼疊用？（真實口語連招）</h2>
      <p>
        實際對話很少一次只講一個連接詞，常會把「語氣起頭＋轉折＋強調＋緩衝」連續疊在一起。
        先聽懂哪幾個字只是在鋪陳語氣，後面真正的重點就不會被淹沒。
      </p>
      <ul className="sentences">
        {STACKED_EXAMPLES.map((ex) => (
          <li key={ex.text}>
            <SpeakButton text={ex.text} lang={lang.ttsLang} />
            <div>
              <div lang={lang.code} className="sentence">{ex.text}</div>
              <div className="muted">{ex.gloss}</div>
              <div className="filler-breakdown">{ex.breakdown}</div>
            </div>
            {lang.analyze ? (
              <Link className="small-link" to={`/${lang.code}/lookup?q=${encodeURIComponent(ex.text.replace(/[.?!…]/g, ''))}`}>
                看發音
              </Link>
            ) : null}
          </li>
        ))}
      </ul>

      <h2>聽力發音與書面／口語提醒</h2>
      <ul>
        <li>
          <b>緊音化（<Link to={`/${lang.code}/rules/tensification`}>경음화</Link>）：</b>
          很多高頻詞聽起來比拼寫更「硬」：{w('약간', '有點 [약깐]')}、{w('혹시', '請問／萬一 [혹씨]')}、
          {w('막상', '真的到時候 [막쌍]')}、{w('어쨌든', '不管怎樣 [어짿뜬]')}、
          {w('있잖아요', '欸跟你說 [읻짜나요]')}。漢字詞 ㄹ 後面的 ㄷ／ㅈ 也會變緊音，如 {w('일단', '先… [일딴]')}、
          {w('솔직히', '老實說 [솔찌키]')}；但 {w('결국', '結果 [결국]')} 後接 ㄱ 不緊音化。
        </li>
        <li>
          <b>激音化與縮約（<Link to={`/${lang.code}/rules/aspiration`}>거센소리되기</Link>）：</b>
          {w('그렇지만', '雖然如此 [그러치만]')} → {w('그치만')}、{w('그렇지', '對吧 [그러치]')} → {w('그치')}、
          {w('그렇구나', '原來如此 [그러쿠나]')}。聽到 ㅊ、ㅋ 時，拼寫背後往往藏著 ㅎ。
        </li>
        <li>
          <b>流音化（<Link to={`/${lang.code}/rules/liquidization`}>유음화</Link>）：</b>
          {w('원래', '本來')} 因為 ㄴ＋ㄹ 相遇，唸成 [월래]。
        </li>
        <li>
          <b>快速口語的 ㅎ 弱化（<Link to={`/${lang.code}/rules/h-weakening`}>ㅎ 약화</Link>）：</b>
          像 {w('말하자면', '換句話說')} 在日常語速裡 ㅎ 常幾乎聽不見，聽起來接近 [마라자면]；
          {w('있잖아요', '欸跟你說')} 也常滑成 [이짜나요]。
        </li>
      </ul>

      <div className="callout">
        <p><b>課本寫法 vs 日常口語速對照：</b></p>
        <p>
          {w('그러나', '然而（書面）')} → {w('근데', '可是／不過')}　｜　
          {w('그러므로', '因此（書面）')}／{w('따라서', '因此（書面）')} → {w('그래서', '所以')}／{w('그니까', '所以說嘛')}　｜　
          {w('매우', '非常（書面）')}／{w('아주', '很（較中性）')} → {w('진짜', '真的')}／{w('되게', '非常')}／{w('엄청', '超級')}
        </p>
      </div>
    </>
  );
}
