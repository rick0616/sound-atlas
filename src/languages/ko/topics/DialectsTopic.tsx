import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { InlineWord } from '../../../components/WordChip';
import { SpeakButton } from '../../../components/Speak';
import {
  DIALECT_FALSE_FRIENDS,
  DIALECT_REGIONS,
  GYEONGSANG_Q,
  SAME_SENTENCE,
  type DialectRegionId,
} from './dialects';
import KoreaDialectMap from './KoreaDialectMap';

export default function Dialects({ lang }: { lang: LanguageModule }) {
  const [regionId, setRegionId] = useState<DialectRegionId>('gyeongsang');
  const region = DIALECT_REGIONS.find((r) => r.id === regionId) ?? DIALECT_REGIONS[0];
  const w = (text: string, gloss?: string) => <InlineWord lang={lang} text={text} gloss={gloss} />;

  return (
    <>
      <p>
        看韓劇、綜藝或到釜山、全州、濟州旅遊，常會聽到課本沒教的語尾和腔調，韓文稱{' '}
        {w('사투리', '方言、地方腔')} 或 {w('방언', '方言')}。方言保存了不同時期的韓語：慶尚道的聲調承襲自中世韓語，
        濟州語還留著本土早已消失的母音 ㆍ，可以和<Link to={`/${lang.code}/topics/history`}>韓語發音史</Link>對照著看。
      </p>
      <div className="callout">
        <p>
          <b>發音提醒：</b>🔊 用的是標準語（<code>ko-KR</code>）語音，方言句子只是「照字唸」，
          無法重現釜山聲調或濟州母音。
        </p>
      </div>

      <h2>六大方言區特色與代表句</h2>
      <p className="muted">點地圖或下方按鈕切換地區，看語調特色、代表句與常用詞。</p>

      <div className="tool-card dialect-explorer">
        <div className="dialect-layout">
          <div className="dialect-map-wrap">
            <KoreaDialectMap selected={region.id} onSelect={setRegionId} />
            <p className="muted small dialect-map-caption">
              點地圖切換地區；江原道虛線為太白山脈（嶺西／嶺東分界）。
            </p>
          </div>

          <div className="dialect-detail">
            <div className="chips">
              {DIALECT_REGIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={`chip ${r.id === region.id ? 'on' : ''}`}
                  onClick={() => setRegionId(r.id)}
                >
                  <b>{r.name}</b>
                  <small>{r.native.split(' · ')[0]}・{r.cities.split('・')[0]}</small>
                </button>
              ))}
            </div>

            <div className="scenario-head">
              <div>
                <h3 style={{ margin: '0.2rem 0' }}>
                  {region.name} <small className="muted">{region.native}</small>
                </h3>
                <div className="muted small">代表城市：{region.cities}</div>
              </div>
              <span className="scenario-rec">{region.tag}</span>
            </div>

            <div className="dialect-meta">
              <b>語調與聲調：</b>{region.pitchNote}
              {'　｜　'}
              <b>招牌語尾：</b><span className="mono">{region.endings.join('、')}</span>
            </div>

            <p style={{ margin: 0 }}>{region.summary}</p>

            <ul style={{ margin: '0.2rem 0 0', paddingLeft: '1.3rem' }}>
              {region.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>

            <h4 style={{ marginBottom: 0 }}>代表句</h4>
            <ul className="sentences filler-examples">
              {region.examples.map((ex) => (
                <li key={ex.dialect}>
                  <SpeakButton text={ex.dialect} lang={lang.ttsLang} />
                  <div>
                    <div lang={lang.code} className="sentence">{ex.dialect}</div>
                    <div className="dialect-std">標準語：{ex.standard}</div>
                    <div className="muted">{ex.gloss}</div>
                    {ex.note ? <div className="muted small">{ex.note}</div> : null}
                  </div>
                  {lang.analyze ? (
                    <Link
                      className="small-link"
                      to={`/${lang.code}/lookup?q=${encodeURIComponent(ex.dialect.replace(/[.?!…]/g, ''))}`}
                    >
                      看發音
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>

            <h4 style={{ marginBottom: 0 }}>常用方言詞彙</h4>
            <div className="chips dialect-vocab">
              {region.vocab.map((v) => (
                <span key={v.text} className="chip static" lang={lang.code}>
                  <b>{w(v.text, `標準語：${v.standard}｜${v.gloss}`)}</b>
                  <small>{v.standard}｜{v.gloss}</small>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <h2>同一句話，六個地區怎麼說？</h2>
      <p className="muted">點任何一格可看音變過程。</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>意思</th>
              <th>首爾（標準）</th>
              <th>慶尚（釜山・大邱）</th>
              <th>全羅（光州・全州）</th>
              <th>忠清（大田）</th>
              <th>江原</th>
              <th>濟州</th>
            </tr>
          </thead>
          <tbody>
            {SAME_SENTENCE.map((row) => {
              const q = row.question ? '?' : null;
              return (
                <tr key={row.meaning}>
                  <td><b>{row.meaning}</b></td>
                  <td lang={lang.code}>{w(row.seoul, `${row.meaning}（首爾）`)}{q}</td>
                  <td lang={lang.code}>{w(row.gyeongsang, `${row.meaning}（慶尚）`)}{q}</td>
                  <td lang={lang.code}>{w(row.jeolla, `${row.meaning}（全羅）`)}{q}</td>
                  <td lang={lang.code}>{w(row.chungcheong, `${row.meaning}（忠清）`)}{q}</td>
                  <td lang={lang.code}>{w(row.gangwon, `${row.meaning}（江原）`)}{q}</td>
                  <td lang={lang.code}>{w(row.jeju, `${row.meaning}（濟州）`)}{q}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2>聽懂慶尚道（釜山・大邱）的兩個關鍵</h2>

      <h3>1. 中世韓語留下的高低音調（성조）</h3>
      <p>
        慶尚道和江原道嶺東的高低音調承襲自 15 世紀<Link to={`/${lang.code}/topics/history`}>中世韓語</Link>，
        所以抑揚頓挫特別明顯。經典網路梗：2<sup>2</sup>、e<sup>2</sup>、2<sup>e</sup>、e<sup>e</sup> 都唸{' '}
        {w('이의 이승', '2的2次方 / e的2次方')}，慶尚道人靠音高就能分辨；還有連用 4 個 가 的「{w('가가 가가', '那孩子是那孩子嗎')}？」
        （＝標準語「그 애가 그 애야?」）。
      </p>

      <h3>2. 疑問語尾 -나 vs -노 嚴格分工</h3>
      <p>
        外地人模仿釜山腔最常錯在把 -노 到處亂套。-나 和 -노 就像英文的 Yes/No 問句與 Wh- 問句，不能互換：
      </p>
      <div className="vs">
        <div className="card">
          <div className="card-title">{GYEONGSANG_Q.yesNo.title}</div>
          <p>{GYEONGSANG_Q.yesNo.rule}</p>
          <ul className="sentences filler-examples">
            {GYEONGSANG_Q.yesNo.items.map((it) => (
              <li key={it.text}>
                <SpeakButton text={it.text} lang={lang.ttsLang} />
                <div>
                  <div lang={lang.code} className="sentence">{it.text}</div>
                  <div className="muted small">{it.gloss}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <div className="card-title">{GYEONGSANG_Q.wh.title}</div>
          <p>{GYEONGSANG_Q.wh.rule}</p>
          <ul className="sentences filler-examples">
            {GYEONGSANG_Q.wh.items.map((it) => (
              <li key={it.text}>
                <SpeakButton text={it.text} lang={lang.ttsLang} />
                <div>
                  <div lang={lang.code} className="sentence">{it.text}</div>
                  <div className="muted small">{it.gloss}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="muted" style={{ marginTop: '0.6rem' }}>
        補充：網路上把 -노 亂加在句尾是源自特定社群的貶損梗，網路文字裡亂用 -노 容易引起反感。
      </p>

      <h2>小心「方言假朋友」與各地特色詞</h2>
      <p>
        有些詞看起來像標準語，意思卻完全不同；有些則是標準語少用、在方言裡天天聽到：
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>詞</th>
              <th>地區</th>
              <th>標準語印象</th>
              <th>方言真實意思</th>
              <th>例句</th>
            </tr>
          </thead>
          <tbody>
            {DIALECT_FALSE_FRIENDS.map((ff) => (
              <tr key={ff.word}>
                <td className="big" lang={lang.code}>{w(ff.word, `${ff.region}：${ff.dialectSense}`)}</td>
                <td><span className="badge" style={{ marginLeft: 0 }}>{ff.region}</span></td>
                <td>{ff.standardSense}</td>
                <td>{ff.dialectSense}</td>
                <td>
                  <div className="row" style={{ alignItems: 'flex-start' }}>
                    <SpeakButton text={ff.example} lang={lang.ttsLang} />
                    <div>
                      <div lang={lang.code}>{ff.example}</div>
                      <div className="muted small">{ff.gloss}</div>
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>延伸閱讀</h2>
      <ul>
        <li><Link to={`/${lang.code}/topics/north-south`}>南北韓差異</Link>：平壤文化語與首爾標準語的差異（頭音法則、詞彙與語調）</li>
        <li><Link to={`/${lang.code}/topics/history`}>韓語發音史</Link>：中世韓語聲調與消失的字母 ㆍ（아래아）</li>
        <li><Link to={`/${lang.code}/topics/fillers`}>口語填充詞與連接詞</Link>：日常聊天高頻語氣詞與反應</li>
      </ul>
    </>
  );
}
