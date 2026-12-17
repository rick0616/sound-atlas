import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { getLanguage } from '../../../core/registry';
import { speakMandarin } from '../../../core/phoneticSynth';
import { InlineWord } from '../../../components/WordChip';
import { AudioWord, McWord, PhoneticGuide } from '../../../components/PhoneticGuide';
import { CODAS, KO_JA, ON_FEATURES, ON_ROWS, type Ex, type OnReading } from './kanjiOn';

const enc = encodeURIComponent;

/** Show kanji with its kana; click speaks the kana (TTS would misread 吳音 words). */
export function JaWord({ lang, ex, gloss }: { lang: LanguageModule; ex: Ex; gloss?: string }) {
  const [kanji, kana] = ex;
  return (
    <InlineWord
      lang={lang}
      text={kana}
      gloss={gloss ?? kanji}
      label={<>{kanji}<small className="muted">（{kana}）</small></>}
    />
  );
}

function Cell({ lang, r }: { lang: LanguageModule; r?: OnReading }) {
  if (!r) return <td className="muted">—</td>;
  return (
    <td>
      <b className="big">{r.kana}</b>
      <br />
      <JaWord lang={lang} ex={r.ex} />
    </td>
  );
}

export default function KanjiOn({ lang }: { lang: LanguageModule }) {
  const ko = getLanguage('ko');
  const [tag, setTag] = useState<string | null>(null);
  const feature = ON_FEATURES.find((f) => f.id === tag);
  const rows = tag ? ON_ROWS.filter((r) => r.tags.includes(tag)) : ON_ROWS;
  const kw = (text: string, gloss?: string) => (ko ? <InlineWord lang={ko} text={text} gloss={gloss} /> : text);
  const jw = (kanji: string, kana: string) => <JaWord lang={lang} ex={[kanji, kana]} />;

  return (
    <>
      <p>
        日語的漢字有「音讀」（音読み，從中文借來的讀音）和「訓讀」（訓読み，用日語固有詞來讀）。
        麻煩的是同一個字常常有好幾種音讀，因為它們是<b>不同時代、從中國不同地方</b>借來的：
      </p>
      <ul className="timeline">
        <li><b>吳音</b><span className="muted">5～6 世紀</span>：一般認為部分經由朝鮮半島（百濟）傳入，反映南朝（長江下游）一帶的音。佛經多用吳音。</li>
        <li><b>漢音</b><span className="muted">7～9 世紀</span>：遣唐使、留學僧帶回的唐代長安音。朝廷推為「正音」，現代漢字詞多用漢音。</li>
        <li><b>唐音</b><span className="muted">12～18 世紀</span>：禪僧、商人帶回的宋元明清江南音，只出現在少數詞。</li>
        <li><b>慣用音</b>：不合上述系統、但已經約定俗成的讀音，例如 輸 ゆ（本為 しゅ）、立 りつ（本為 りふ）。</li>
      </ul>
      <div className="callout">
        <p>
          <b>經典例子「行」：</b>{jw('修行', 'しゅぎょう')}（吳音）、{jw('旅行', 'りょこう')}（漢音）、
          {jw('行灯', 'あんどん')}（唐音）。韓語基本上只有 {kw('행', '行')}，另一個讀音 항 只用在 항렬（行列，輩分）這類詞。
        </p>
      </div>
      <p className="muted">
        韓國漢字音大致和漢音同一個時代、同一個來源（中古漢語北方音），所以韓語跟漢音的對應通常比跟吳音整齊。
        韓語那一側的介紹見 <Link to="/ko/topics/sino-korean">〈漢字音與中古漢語〉</Link>。
      </p>

      <h2>吳音 vs 漢音 vs 唐音</h2>
      <p className="muted">點一個規律，表格只留下相關的字；點例詞、中古擬音、華語或韓語都可以聽發音（中古漢語為 AI 人聲擬音）。</p>
      <div className="chips">
        <button type="button" className={`chip ${tag === null ? 'on' : ''}`} onClick={() => setTag(null)}><b>全部</b></button>
        {ON_FEATURES.map((f) => (
          <button key={f.id} type="button" className={`chip ${tag === f.id ? 'on' : ''}`} onClick={() => setTag(f.id)}>
            <b>{f.title}</b>
          </button>
        ))}
      </div>
      {feature ? (
        <div className="callout">
          <p><b>{feature.title}</b></p>
          <p>{feature.body}</p>
        </div>
      ) : null}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>字</th><th>中古漢語<br /><small className="muted">Baxter・擬音</small></th>
              <th>吳音</th><th>漢音</th><th>唐音</th><th>韓</th><th>華語</th><th>查</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.ch}>
                <td className="big">{r.ch}</td>
                <td className="mono"><McWord mc={r.mc} /></td>
                <Cell lang={lang} r={r.go} />
                <Cell lang={lang} r={r.kan} />
                <Cell lang={lang} r={r.to} />
                <td className="big">{kw(r.ko, r.ch)}</td>
                <td>
                  <AudioWord onPlay={() => speakMandarin(r.ch)} title={`華語「${r.ch}」`}>
                    {r.cmn}
                  </AudioWord>
                </td>
                <td>
                  <a href={`https://en.wiktionary.org/wiki/${enc(r.ch)}#Japanese`} target="_blank" rel="noreferrer" style={{ marginRight: '0.4rem' }}>Wiktionary</a>
                  <a href={`https://jisho.org/search/${enc(r.ch)}%20%23kanji`} target="_blank" rel="noreferrer">Jisho</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!tag ? (
        <div className="cards">
          {ON_FEATURES.map((f) => (
            <button key={f.id} type="button" className="card" style={{ textAlign: 'left', font: 'inherit' }} onClick={() => setTag(f.id)}>
              <div className="card-title">{f.title}</div>
              <p>{f.body}</p>
            </button>
          ))}
        </div>
      ) : null}

      <h2>中古漢語的韻尾，在日語變成什麼</h2>
      <p>
        古日語的音節幾乎都是「子音＋母音」，不能用 -p -t -k -m -ŋ 收尾，所以借入時要嘛補一個母音，要嘛換成別的音。
        韓語可以收子音，保留得比日語完整；兩邊對照著看，很多規律就浮現了。
      </p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>中古韻尾</th><th>日語</th><th>韓語</th><th>例</th><th>化石／說明</th></tr></thead>
          <tbody>
            {CODAS.map((c) => (
              <tr key={c.coda}>
                <td className="mono big">{c.coda}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{c.ja}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{c.ko}</td>
                <td style={{ minWidth: '12em' }}>
                  {c.examples.map((e, k) => <span key={e[0]}>{k ? '、' : ''}<JaWord lang={lang} ex={e} /></span>)}
                </td>
                <td>{c.fossil}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>會韓語，猜日語（反過來也行）</h2>
      <p>
        同一個漢字詞，韓語和日語的讀音常常可以互推。下面是最實用的幾條；
        例外不少（尤其吳音和慣用音），但拿來猜生字的命中率很高。
      </p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>韓語</th><th>日語</th><th>例</th></tr></thead>
          <tbody>
            {KO_JA.map((row) => (
              <tr key={row.ko}>
                <td>{row.ko}</td>
                <td>{row.ja}</td>
                <td>
                  {row.examples.map(([ch, k, j], n) => (
                    <span key={ch}>
                      {n ? '　' : ''}{ch} {kw(k, ch)}／
                      <InlineWord lang={lang} text={j.split('／')[0]} gloss={ch} label={j} />
                    </span>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="callout">
        <p>
          <b>整個詞試試看：</b>
          韓 {kw('도서관', '圖書館')}／日 {jw('図書館', 'としょかん')}、
          韓 {kw('학생', '學生')}／日 {jw('学生', 'がくせい')}、
          韓 {kw('경제', '經濟')}／日 {jw('経済', 'けいざい')}、
          韓 {kw('준비', '準備')}／日 {jw('準備', 'じゅんび')}、
          韓 {kw('약속', '約束')}／日 {jw('約束', 'やくそく')}。
        </p>
      </div>

      <h2>看不懂中古擬音？</h2>
      <PhoneticGuide defaultTab="mc" collapsible defaultOpen={false} />

      <h2>延伸閱讀</h2>
      <ul>
        <li><Link to="/ko/topics/sino-korean">韓語：漢字音與中古漢語</Link></li>
        <li><Link to={`/${lang.code}/topics/idioms`}>中日韓四字成語對照</Link></li>
        <li><a href="https://en.wikipedia.org/wiki/On%27yomi" target="_blank" rel="noreferrer">Wikipedia：On'yomi</a></li>
        <li><a href="https://ja.wikipedia.org/wiki/%E5%91%89%E9%9F%B3" target="_blank" rel="noreferrer">ウィキペディア：呉音</a>、<a href="https://ja.wikipedia.org/wiki/%E6%BC%A2%E9%9F%B3" target="_blank" rel="noreferrer">漢音</a>、<a href="https://ja.wikipedia.org/wiki/%E5%94%90%E9%9F%B3" target="_blank" rel="noreferrer">唐音</a></li>
      </ul>
    </>
  );
}
