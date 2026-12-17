import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { InlineWord } from '../../../components/WordChip';
import { SpeakButton } from '../../../components/Speak';
import {
  EAST_WEST,
  JA_DIALECT_REGIONS,
  JA_FALSE_FRIENDS,
  PITCH_PAIRS,
  SAME_MEANINGS,
  SAME_SENTENCE,
  type JaDialectRegionId,
} from './dialects';
import JapanDialectMap from './JapanDialectMap';

/** Mora-by-mora pitch: high morae sit higher, the particle が is greyed out. */
function Pitch({ kana, pattern }: { kana: string; pattern: string }) {
  const morae = [...kana, 'が'];
  return (
    <span className="pitch" aria-label={pattern}>
      {morae.map((m, i) => (
        <span key={i} className={`${pattern[i] === 'H' ? 'p-hi' : 'p-lo'}${i === morae.length - 1 ? ' p-particle' : ''}`}>
          {m}
        </span>
      ))}
      <small className="muted mono">{pattern}</small>
    </span>
  );
}

export default function JaDialects({ lang }: { lang: LanguageModule }) {
  const [regionId, setRegionId] = useState<JaDialectRegionId>('kansai');
  const region = JA_DIALECT_REGIONS.find((r) => r.id === regionId) ?? JA_DIALECT_REGIONS[0];
  const w = (text: string, gloss?: string) => <InlineWord lang={lang} text={text} gloss={gloss} />;
  const nameOf = new Map(JA_DIALECT_REGIONS.map((r) => [r.id, r.name]));

  return (
    <>
      <p>
        日語把方言叫做「{w('方言', '方言')}」，各地的話則叫「〜{w('弁', '腔、話')}」：{w('関西弁', '關西話')}、{w('博多弁', '博多話')}、
        {w('津軽弁', '津輕話')}。課本教的「{w('共通語', '共通語')}」以東京話為基礎，但日本人在家鄉、在綜藝、在動畫角色身上，
        天天聽得到各地方言。韓語的方言可以對照<Link to="/ko/topics/dialects">南韓方言</Link>專題。
      </p>
      <div className="callout">
        <p>
          <b>發音提醒：</b>🔊 用的是共通語（<code>ja-JP</code>）語音，方言句子只是「照字唸」，
          唸不出關西的音調或東北的濁化。
        </p>
      </div>

      <h2>九大方言區特色與代表句</h2>
      <p className="muted">點地圖或下方按鈕切換地區，看音調類型、招牌語尾、代表句與常用詞。</p>

      <div className="tool-card dialect-explorer">
        <div className="dialect-layout ja-layout">
          <div className="dialect-map-wrap">
            <JapanDialectMap selected={region.id} onSelect={setRegionId} />
            <p className="muted small dialect-map-caption">
              點地圖切換地區；虛線是東西方言的大致分界（新潟糸魚川 → 靜岡濱名湖）。
            </p>
          </div>

          <div className="dialect-detail">
            <div className="chips">
              {JA_DIALECT_REGIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={`chip ${r.id === region.id ? 'on' : ''}`}
                  onClick={() => setRegionId(r.id)}
                >
                  <b>{r.short}</b>
                  <small>{r.cities.split('・')[0]}</small>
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
              <b>音調：</b>{region.accent}
              {'　｜　'}
              <b>招牌語尾：</b><span lang={lang.code}>{region.endings.join('、')}</span>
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
                    <div className="dialect-std" lang={lang.code}>共通語：{ex.standard}</div>
                    <div className="muted">{ex.gloss}</div>
                    {ex.note ? <div className="muted small">{ex.note}</div> : null}
                  </div>
                </li>
              ))}
            </ul>

            <h4 style={{ marginBottom: 0 }}>常用方言詞彙</h4>
            <div className="chips dialect-vocab">
              {region.vocab.map((v) => (
                <span key={v.text} className="chip static" lang={lang.code}>
                  <b>{w(v.text, `共通語：${v.standard}｜${v.gloss}`)}</b>
                  <small>{v.standard}｜{v.gloss}</small>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <h2>東西對立：一條線把日本分成兩半</h2>
      <p>
        日語方言最大的分界是東西：大致沿著新潟縣糸魚川（親不知）到靜岡縣濱名湖（地圖上的虛線），
        東邊說「だ・ない・いる」，西邊說「や／じゃ・ん・おる」。這條線也大致是日本東西的電源頻率（50／60 Hz）與
        年糕形狀（方／圓）的分界。
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>項目</th>
              <th>東日本</th>
              <th>西日本</th>
              <th>補充</th>
            </tr>
          </thead>
          <tbody>
            {EAST_WEST.map((row) => (
              <tr key={row.feature}>
                <td><b>{row.feature}</b></td>
                <td lang={lang.code}>{row.east.map((t, i) => <span key={t}>{i ? '・' : ''}{w(t, `東日本：${row.feature}`)}</span>)}</td>
                <td lang={lang.code}>{row.west.map((t, i) => <span key={t}>{i ? '・' : ''}{w(t, `西日本：${row.feature}`)}</span>)}</td>
                <td className="muted small">{row.note ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>東京 vs 關西的音調（アクセント）</h2>
      <p>
        日語靠高低音（pitch accent）分辨同音詞。東京式和京阪式常常剛好相反：同樣是「はし」，
        東京的「箸」是高低，關西卻是低低（接 が 才升高）；「橋」則反過來。
        下表加上助詞「が」，才看得出「橋」和「端」的差別。
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>詞</th>
              <th>意思</th>
              <th>東京式</th>
              <th>京阪式（大阪・京都）</th>
            </tr>
          </thead>
          <tbody>
            {PITCH_PAIRS.map((p) => (
              <tr key={p.word}>
                <td className="big" lang={lang.code}>
                  <InlineWord lang={lang} text={p.kana} gloss={p.gloss} label={<>{p.word}<small className="muted">（{p.kana}）</small></>} />
                </td>
                <td>{p.gloss}<div className="muted small">第 {p.cls} 類</div></td>
                <td lang={lang.code}><Pitch kana={p.kana} pattern={p.tokyo} /></td>
                <td lang={lang.code}><Pitch kana={p.kana} pattern={p.kansai} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small">
        「第幾類」是金田一春彥依平安時代京都音調（《類聚名義抄》）分的詞類，同一類的詞在各地方言裡通常一起變，所以能用來比較方言。
        「雨」在關西單獨唸時是低升再降（あめ↘）。🔊 播放的是東京音調。並非所有西日本都是京阪式：中國地方和福岡反而跟東京同型，
        熊本、宮城一帶則不分高低（無アクセント）。
      </p>

      <h2>同一句話，九個地區怎麼說？</h2>
      <p className="muted">每格都可以點來聽。北海道和東京的說法相同；沖繩那列是沖繩語（ウチナーグチ）。</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>地區</th>
              {SAME_MEANINGS.map((m) => <th key={m}>{m}</th>)}
            </tr>
          </thead>
          <tbody>
            {SAME_SENTENCE.map((row) => (
              <tr key={row.region} className={row.region === region.id ? 'row-on' : undefined}>
                <td>
                  <button type="button" className="iw" onClick={() => setRegionId(row.region)}>
                    <b>{nameOf.get(row.region)}</b>
                  </button>
                  <div className="muted small">{row.city}</div>
                </td>
                {row.cells.map((c, i) => (
                  <td key={i} lang={lang.code}>{w(c, `${SAME_MEANINGS[i]}（${row.city}）`)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>小心「方言假朋友」</h2>
      <p>這些詞共通語也有，但在方言裡意思完全不同，誤會起來很好笑（或很尷尬）：</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>詞</th>
              <th>地區</th>
              <th>共通語意思</th>
              <th>方言意思</th>
              <th>例句</th>
            </tr>
          </thead>
          <tbody>
            {JA_FALSE_FRIENDS.map((ff) => (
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
        <li><Link to="/ko/topics/dialects">南韓方言</Link>：慶尚道的聲調、濟州語的 ㆍ，和日語方言一樣保存了古音</li>
        <li><Link to={`/${lang.code}/topics/kanji-on`}>漢字音讀</Link>：吳音・漢音・唐音，日語本身的「時代方言」</li>
      </ul>
    </>
  );
}
