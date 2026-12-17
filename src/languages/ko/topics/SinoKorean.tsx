import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { hasVoiceFor, onVoicesChanged } from '../../../core/tts';
import { jaRomajiToKana } from '../../../core/phonetics';
import {
  speakCantonese,
  speakJapaneseKana,
  speakMandarin,
  speakTaiwanese,
} from '../../../core/phoneticSynth';
import { InlineWord } from '../../../components/WordChip';
import { AudioWord, McWord, PhoneticGuide } from '../../../components/PhoneticGuide';
import { HUNMIN_INITIALS, MULTI_READINGS, SINO_FEATURES, SINO_ROWS } from './sino';

const enc = encodeURIComponent;

export const hanjaLinks = (ch: string) => [
  { label: 'Wiktionary', url: `https://en.wiktionary.org/wiki/${enc(ch)}#Chinese` },
  { label: '韻典網', url: `https://ytenx.org/zim?dzih=${enc(ch)}` },
  { label: '漢典', url: `https://www.zdic.net/hant/${enc(ch)}` },
  { label: '教育部台語', url: `https://sutian.moe.edu.tw/zh-hant/tshiau/?lui=tai_su&tsha=${enc(ch)}` },
  { label: '粵音資料', url: `https://jyut.net/query?q=${enc(ch)}` },
];

function Readings({ lang, ko, gloss }: { lang: LanguageModule; ko: string; gloss: string }) {
  const parts = ko.split('/');
  return (
    <>
      {parts.map((p, k) => (
        <Fragment key={p}>
          {k ? '／' : null}
          <InlineWord lang={lang} text={p} gloss={gloss} />
        </Fragment>
      ))}
    </>
  );
}

function JaRomajiReadings({ ja, ch }: { ja: string; ch: string }) {
  const parts = ja.split('/');
  return (
    <>
      {parts.map((p, k) => (
        <Fragment key={p}>
          {k ? '／' : null}
          <AudioWord
            onPlay={() => speakJapaneseKana(jaRomajiToKana(p))}
            title={`日語「${ch}」音讀 ${jaRomajiToKana(p)}`}
          >
            {p}
          </AudioWord>
        </Fragment>
      ))}
    </>
  );
}

function HanjaLookup({ lang }: { lang: LanguageModule }) {
  const [q, setQ] = useState('學');
  const chars = [...new Set([...q].filter((c) => /\p{Script=Han}/u.test(c)))].slice(0, 8);
  return (
    <div className="tool-card converter">
      <h3 style={{ margin: 0 }}>查一個漢字的中古音</h3>
      <label className="field">
        <span>輸入漢字（繁簡皆可）。表裡有的字直接顯示並可點擊發音，其他字給你外部辭典連結。</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="例如 學、韓國、音樂" />
      </label>
      {chars.map((c) => {
        const row = SINO_ROWS.find((r) => r.ch === c);
        const multi = !row ? MULTI_READINGS.find((m) => m.ch === c) : undefined;
        return (
          <div key={c} className="row" style={{ flexWrap: 'wrap', gap: '0.8rem' }}>
            <span className="big">{c}</span>
            {row ? (
              <span>
                中古 <McWord mc={row.mc} className="mono" />{'　'}
                韓 <Readings lang={lang} ko={row.ko} gloss={row.gloss} />{'　'}
                日 <JaRomajiReadings ja={row.ja} ch={row.ch} />{'　'}
                台{' '}
                <AudioWord
                  onPlay={() => speakTaiwanese(row.ch, row.nan, row.nanAudio)}
                  title={`台語「${row.ch}」${row.nan}${row.nanAudio ? '（教育部真人音檔）' : '（語音模擬）'}`}
                >
                  {row.nan}
                </AudioWord>
                {'　'}
                華{' '}
                <AudioWord onPlay={() => speakMandarin(row.ch)} title={`華語「${row.ch}」`}>
                  {row.cmn}
                </AudioWord>
                {'　'}
                粵{' '}
                <AudioWord
                  onPlay={() => speakCantonese(row.ch, row.yue)}
                  title={`粵語「${row.ch}」${row.yue}`}
                  className="mono"
                >
                  {row.yue}
                </AudioWord>
              </span>
            ) : multi ? (
              <span>
                {multi.readings.map(([ko, mc, sense], k) => (
                  <Fragment key={ko}>
                    {k ? '； ' : null}
                    {sense}：中古 <McWord mc={mc} className="mono" /> ／ 韓{' '}
                    <InlineWord lang={lang} text={ko} gloss={`${c}：${sense}`} />
                  </Fragment>
                ))}
              </span>
            ) : (
              <span className="muted">不在下面的表裡：</span>
            )}
            <span className="ext-links">
              {hanjaLinks(c).map((l) => (
                <a key={l.label} href={l.url} target="_blank" rel="noreferrer">
                  {l.label}
                </a>
              ))}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function SinoKorean({ lang }: { lang: LanguageModule }) {
  const [tag, setTag] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState(true);
  const [, bumpVoices] = useState(0);
  useEffect(() => onVoicesChanged(() => bumpVoices((n) => n + 1)), []);

  const hasYue = hasVoiceFor('zh-HK');
  const hasCmn = hasVoiceFor('zh-TW');
  const feature = SINO_FEATURES.find((f) => f.id === tag);
  const rows = tag ? SINO_ROWS.filter((r) => r.tags.includes(tag)) : SINO_ROWS;
  const w = (text: string, gloss?: string) => <InlineWord lang={lang} text={text} gloss={gloss} />;

  return (
    <>
      <p>
        韓語詞彙一半以上是漢字詞（한자어）。它們的讀音大致是中古漢語（約隋唐到宋）借進來之後，
        照韓語的音系調整而成的。韓國漢字音、日本音讀、越南漢越音合稱「域外漢字音」，高本漢（Karlgren）以來的學者都拿它們當作擬構中古漢語的證據。
      </p>
      <div className="callout">
        <p>
          <b>對台灣學習者特別有利：</b>台語文讀和粵語保留了 -p -t -k -m，跟韓國漢字音常常一一對應。
          會唸台語的「學 ha̍k」「法 huat」「三 sam」，就很容易猜到韓語是 {w('학', '學')}、{w('법', '法')}、{w('삼', '三')}。
        </p>
      </div>

      <h2>對應規律</h2>
      <p className="muted">點一個規律，下面的表只顯示相關的字。</p>
      <div className="chips">
        <button type="button" className={`chip ${tag === null ? 'on' : ''}`} onClick={() => setTag(null)}><b>全部</b></button>
        {SINO_FEATURES.map((f) => (
          <button key={f.id} type="button" className={`chip ${tag === f.id ? 'on' : ''}`} onClick={() => setTag(f.id)}>
            <b>{f.title}</b>
          </button>
        ))}
      </div>
      {feature ? (
        <div className="callout">
          <p><b>{feature.title}</b></p>
          <p className={feature.id === 'ny' ? 'old' : undefined}>{feature.body}</p>
          {feature.id === 'l' ? (
            <p><Link to={`/${lang.code}/topics/north-south`}>→ 頭音法則與南北韓差異</Link></p>
          ) : null}
        </div>
      ) : null}

      <div className="audio-legend">
        <p className="muted">
          <b>點表格任一欄都能聽：</b>
          中古漢語為 AI 人聲擬音（漢火擬音，即時播放）；
          台語優先用教育部辭典真人音檔（缺檔改模擬）；
          粵語{hasYue ? '使用系統粵語語音' : '使用瀏覽器粵語模擬'}；
          華語{hasCmn ? '使用系統中文語音' : '使用瀏覽器模擬'}。
        </p>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setGuideOpen(true);
            setTimeout(() => {
              document.getElementById('phonetic-guide')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 0);
          }}
        >
          看不懂音標？跳到對照表 ↓
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>字</th><th>中古漢語<br /><small className="muted">Baxter・擬音</small></th><th>韓</th>
              <th>日 音讀<br /><small className="muted">吳／漢</small></th><th>台語 文讀</th><th>華語</th><th>粵語</th><th>查</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.ch}>
                <td className="big">{r.ch}</td>
                <td className="mono"><McWord mc={r.mc} /></td>
                <td className="big"><Readings lang={lang} ko={r.ko} gloss={r.gloss} /></td>
                <td><JaRomajiReadings ja={r.ja} ch={r.ch} /></td>
                <td>
                  <AudioWord
                    onPlay={() => speakTaiwanese(r.ch, r.nan, r.nanAudio)}
                    title={`台語「${r.ch}」${r.nan}${r.nanAudio ? '（教育部真人音檔）' : '（語音模擬）'}`}
                  >
                    {r.nan}
                  </AudioWord>
                </td>
                <td>
                  <AudioWord onPlay={() => speakMandarin(r.ch)} title={`華語「${r.ch}」`}>
                    {r.cmn}
                  </AudioWord>
                </td>
                <td className="mono">
                  <AudioWord
                    onPlay={() => speakCantonese(r.ch, r.yue)}
                    title={`粵語「${r.ch}」${r.yue}${hasYue ? '' : '（語音模擬）'}`}
                  >
                    {r.yue}
                  </AudioWord>
                </td>
                <td>
                  {hanjaLinks(r.ch).slice(0, 2).map((l) => (
                    <a key={l.label} href={l.url} target="_blank" rel="noreferrer" style={{ marginRight: '0.4rem', whiteSpace: 'nowrap' }}>{l.label}</a>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted">
        韓語欄的「륙／육」：前者是漢字本音（北韓寫法、詞中讀音），後者是南韓詞首套用頭音法則後的讀音。
      </p>

      {!tag ? (
        <div className="cards">
          {SINO_FEATURES.map((f) => (
            <button key={f.id} type="button" className="card" style={{ textAlign: 'left', font: 'inherit' }} onClick={() => setTag(f.id)}>
              <div className="card-title">{f.title}</div>
              <p className={f.id === 'ny' ? 'old' : undefined}>{f.body}</p>
            </button>
          ))}
        </div>
      ) : null}

      <HanjaLookup lang={lang} />

      <h2>訓民正音的字母表，就是一張中古漢語聲母表</h2>
      <p>
        《訓民正音》每個初聲字母都附一個例字，像「ㄱ 如君字初發聲」。把這些例字拿去查中古漢語，會發現它們剛好分屬三十六字母裡不同的聲母，
        而且分類（牙舌脣齒喉、全清次清全濁不清不濁）完全照搬中國韻圖。換句話說，世宗的學者是用中國音韻學的框架來分析韓語語音的。
      </p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>發音部位</th><th>字母</th><th>例字</th><th>中古聲母</th><th>清濁</th></tr></thead>
          <tbody>
            {HUNMIN_INITIALS.flatMap((g) =>
              g.rows.map(([jamo, ex, ini, cls], k) => (
                <tr key={jamo}>
                  {k === 0 ? <td rowSpan={g.rows.length} style={{ width: '9em' }}>{g.place}</td> : null}
                  <td className="big old">{jamo}</td>
                  <td className="big"><a href={hanjaLinks(ex)[0].url} target="_blank" rel="noreferrer">{ex}</a></td>
                  <td>{ini}母</td>
                  <td>{cls}</td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>
      <ul>
        <li>
          <b>全濁 → 雙寫：</b>ㄲ ㄸ ㅃ ㅉ ㅆ ㆅ 在標漢字音時代表中古的濁音（群定並從邪匣）。在固有詞裡，同樣的雙寫後來變成了今天的緊音。
        </li>
        <li>
          <b>ㆁ 業：</b>疑母 ŋ-。今天的 {w('업', '業')} 已經沒有 [ŋ] 開頭，但 15 世紀的字母表還替它留了位置。
        </li>
        <li>
          <b>ㅿ 穰、日母：</b>見上面的「日母 → ㅿ → ∅」。
        </li>
      </ul>

      <h2>一字多音：中古漢語的「破讀」</h2>
      <p>
        中古漢語常用改變聲調或讀音來區分意思（四聲別義、破讀），韓國漢字音把這些區別也一起借過來了。
      </p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>字</th><th>韓</th><th>中古</th><th>意思</th><th>例詞</th></tr></thead>
          <tbody>
            {MULTI_READINGS.flatMap((m) =>
              m.readings.map(([ko, mc, sense, ex], k) => (
                <tr key={m.ch + ko}>
                  {k === 0 ? <td rowSpan={m.readings.length} className="big">{m.ch}</td> : null}
                  <td className="big">{w(ko, `${m.ch}：${sense}`)}</td>
                  <td className="mono"><McWord mc={mc} /></td>
                  <td>{sense}</td>
                  <td>{w(ex)}</td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>

      <h2>怎麼讀擬音與音標</h2>
      <PhoneticGuide
        defaultTab="mc"
        collapsible
        open={guideOpen}
        onOpenChange={setGuideOpen}
      />
      <ul>
        <li>
          擬音是學術推測，各家（高本漢、王力、鄭張尚芳、潘悟雲、Baxter）不同；Wiktionary 與韻典網可對照多家擬音與《廣韻》反切。
        </li>
        <li>
          中古漢語 AI 人聲擬音使用開源模型{' '}
          <a href="https://github.com/hanhuo-org/niyin" target="_blank" rel="noreferrer">漢火擬音（Hanfire Niyin v1.0）</a>（Apache-2.0）依《廣韻》切韻音系離線產生；台語真人發音取自教育部《臺灣台語常用詞辭典》（CC BY-ND 3.0 TW）；無系統語音或詞目缺檔時由 eSpeak-NG（WebAssembly）備援模擬。
        </li>
      </ul>

      <h2>延伸閱讀</h2>
      <ul>
        <li><Link to={`/${lang.code}/topics/history`}>韓語發音史</Link>：訓民正音、消失的字母、中世韓語的聲調</li>
        <li><a href="https://en.wikipedia.org/wiki/Sino-Korean_vocabulary" target="_blank" rel="noreferrer">Wikipedia：Sino-Korean vocabulary</a></li>
        <li><a href="https://zh.wikipedia.org/wiki/%E4%B8%AD%E5%8F%A4%E6%BC%A2%E8%AA%9E" target="_blank" rel="noreferrer">維基百科：中古漢語</a></li>
        <li><a href="https://en.wikipedia.org/wiki/Middle_Chinese" target="_blank" rel="noreferrer">Wikipedia：Middle Chinese</a></li>
        <li><a href="https://ytenx.org/" target="_blank" rel="noreferrer">韻典網</a>：廣韻、韻圖、各家擬音</li>
      </ul>
    </>
  );
}
