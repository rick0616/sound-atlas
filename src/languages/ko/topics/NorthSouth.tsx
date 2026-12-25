import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { InlineWord } from '../../../components/WordChip';
import { Chip, TopicTabs } from '../../../components/TopicKit';
import { northToSouth } from '../dueum';

type Pair = [north: string, south: string, gloss: string];

const DUEUM_PAIRS: Pair[] = [
  ['로동', '노동', '勞動'],
  ['력사', '역사', '歷史'],
  ['리용', '이용', '利用'],
  ['래일', '내일', '來日（明天）'],
  ['량심', '양심', '良心'],
  ['락원', '낙원', '樂園'],
  ['련락', '연락', '聯絡'],
  ['례절', '예절', '禮節'],
  ['로인', '노인', '老人'],
  ['녀자', '여자', '女子'],
  ['뇨소', '요소', '尿素'],
  ['년세', '연세', '年歲（貴庚）'],
];

const PRESETS = ['로동신문', '력사', '리용', '녀자', '래일', '비률', '선률', '법률', '라디오', '2026년'];

function DueumConverter({ lang }: { lang: LanguageModule }) {
  const [q, setQ] = useState('로동신문');
  const r = northToSouth(q);
  return (
    <div className="tool-card converter">
      <h3 style={{ margin: 0 }}>北 → 南 轉換器</h3>
      <label className="field">
        <span>輸入北韓寫法（套用南韓的頭音法則）</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="例如 력사、로동、녀자" />
      </label>
      <div className="pills">
        {PRESETS.map((p) => <Chip key={p} on={q === p} onClick={() => setQ(p)} label={p} />)}
      </div>
      {q.trim() ? (
        <>
          <div>
            <span className="muted">南韓寫法　</span>
            <span className="out">{r.output}</span>{' '}
            <InlineWord lang={lang} text={r.output} gloss={`北韓寫法：${r.input}`} />
          </div>
          {r.steps.length ? (
            <ol className="steps">
              {r.steps.map((s, k) => (
                <li key={k}>
                  <span className="step-change">{s.from} <span className="arrow">→</span> {s.to}</span>
                  <span className="muted">{s.note}</span>
                </li>
              ))}
            </ol>
          ) : null}
          <ul className="notes">{r.notes.map((n) => <li key={n}>{n}</li>)}</ul>
        </>
      ) : null}
    </div>
  );
}

function PairTable({ lang, rows, head }: { lang: LanguageModule; rows: Pair[]; head: [string, string, string] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map(([n, s, g]) => (
            <tr key={n + s}>
              <td className="big"><InlineWord lang={lang} text={n} gloss={`北韓：${g}`} /></td>
              <td className="big"><InlineWord lang={lang} text={s} gloss={`南韓：${g}`} /></td>
              <td>{g}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function NorthSouth({ lang }: { lang: LanguageModule }) {
  const w = (text: string, gloss?: string) => <InlineWord lang={lang} text={text} gloss={gloss} />;
  return (
    <>
      <p>
        南北韓說的是同一個語言，互相聽得懂，但 1945 年分裂後各自訂了規範：南韓的標準語（표준어）以首爾話為準，
        北韓的「文化語」（문화어）以平壤話為準。差異集中在<b>拼寫規範、外來語、詞彙和語調</b>，
        語音系統本身大致相同。
      </p>
      <p>
        連名字都不一樣：韓語在南韓叫 {w('한국어', '韓國語（南）')}，在北韓叫 {w('조선말', '朝鮮話（北）')}。
        南韓稱北韓為 {w('북한', '北韓')}，北韓稱南韓為 {w('남조선', '南朝鮮')}。
      </p>

      <TopicTabs tabs={[
        { id: 'dueum', label: '頭音法則', content: (<>
      <p>
        韓語固有詞本來就不以 ㄹ 開頭，詞首的 ㄴ 遇到 [i]／[j] 也會脫落。漢字音卻有很多 ㄹ、ㄴ 開頭的字，
        像來母的 歷、勞、李，泥母的 女、年。南韓拼寫照著實際發音改寫；北韓從 1950 年代起不改，
        照漢字本音寫。
      </p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>詞首</th><th>南韓變成</th><th>北韓保留</th><th>例</th></tr></thead>
          <tbody>
            <tr><td>ㄹ + ㅏ ㅐ ㅗ ㅚ ㅜ ㅡ</td><td>ㄴ</td><td>ㄹ</td><td>勞動 {w('노동')}／{w('로동')}、來日 {w('내일')}／{w('래일')}</td></tr>
            <tr><td>ㄹ + ㅑ ㅕ ㅖ ㅛ ㅠ ㅣ</td><td>ㅇ</td><td>ㄹ</td><td>歷史 {w('역사')}／{w('력사')}、利用 {w('이용')}／{w('리용')}</td></tr>
            <tr><td>ㄴ + ㅕ ㅛ ㅠ ㅣ</td><td>ㅇ</td><td>ㄴ</td><td>女子 {w('여자')}／{w('녀자')}、尿素 {w('요소')}／{w('뇨소')}</td></tr>
          </tbody>
        </table>
      </div>
      <PairTable lang={lang} rows={DUEUM_PAIRS} head={['北韓 문화어', '南韓 표준어', '漢字']} />
      <DueumConverter lang={lang} />

      <h3>南韓頭音法則的細節（考試愛考）</h3>
      <ul>
        <li>
          <b>只管詞首：</b>同一個字在詞中照常唸。女 在 {w('여자', '女子')} 是 여，在 {w('남녀', '男女')} 是 녀；
          歷 在 {w('역사', '歷史')} 是 역，在 {w('경력', '經歷')} 是 력（唸 [경녁]，見鼻音化）。
        </li>
        <li>
          <b>列、烈、裂、劣、律、率：</b>前面沒有收音或收音是 ㄴ 時，唸 열／율：
          {w('비율', '比率')}、{w('선율', '旋律')}、{w('규율', '規律')}、{w('나열', '羅列')}；
          其他收音後維持 렬／률：{w('법률', '法律')}、{w('확률', '確率（機率）')}、{w('행렬', '行列')}。北韓一律寫 렬／률。
        </li>
        <li>
          <b>量、欄：</b>接在漢字詞後是 량／란（{w('강수량', '降水量')}、{w('투고란', '投稿欄')}），
          接在固有詞或外來語後算詞首，是 양／난（{w('구름양', '雲量')}、{w('어린이난', '兒童欄')}）。
        </li>
        <li>
          <b>年：</b>{w('연도', '年度')} 單獨出現時套用，{w('2026년도', '2026 年度')} 前面有數字的依存名詞則不套用。
        </li>
        <li>
          <b>外來語不套用：</b>{w('라디오', 'radio')}、{w('뉴스', 'news')}、{w('리듬', 'rhythm')}。
          少數固有詞也例外：{w('녀석', '傢伙')}。
        </li>
        <li>
          <b>姓氏：</b>李、柳、羅 在南韓一般寫 이、유、나，北韓寫 리、류、라。南韓後來也允許部分姓氏依本音登記，
          所以會看到 {w('류현진', '柳賢振')} 這種寫法。
        </li>
      </ul>
      <p className="muted">
        為什麼漢字音會有 ㄹ、ㄴ 開頭？因為它們來自中古漢語的來母 l- 和泥母 n-。見
        <Link to={`/${lang.code}/topics/sino-korean`}>〈漢字音與中古漢語〉</Link>。
      </p>

        </>) },
        { id: 'spelling', label: '拼寫與字母', content: (<>
      <h2>사이시옷：北韓不寫</h2>
      <p>
        南韓在某些複合詞中間加 ㅅ（사이시옷），標示後字緊音化或 ㄴ 添加。北韓原則上不寫，
        但發音大致一樣：寫法不同，唸法相近。
      </p>
      <PairTable
        lang={lang}
        head={['北韓', '南韓', '意思']}
        rows={[
          ['나무잎', '나뭇잎', '樹葉 [나문닙]'],
          ['바다가', '바닷가', '海邊 [바다까]'],
          ['해볕', '햇볕', '陽光 [해뼏]'],
          ['초불', '촛불', '燭火 [초뿔]'],
          ['깨잎', '깻잎', '芝麻葉 [깬닙]'],
        ]}
      />
      <p className="muted">
        規則見 <Link to={`/${lang.code}/rules/sai-siot`}>사이시옷</Link>。
      </p>

      <h2>詞尾 -어／-여</h2>
      <p>
        語幹最後是 ㅣ ㅐ ㅔ ㅚ ㅟ ㅢ 時，南韓接 -어，北韓接 -여。實際說話時兩邊都常帶個 [j] 滑音，
        所以北韓的寫法其實更貼近口語。
      </p>
      <PairTable
        lang={lang}
        head={['北韓', '南韓', '意思']}
        rows={[
          ['되여', '되어', '成為（連接形）'],
          ['되였다', '되었다', '成為了'],
          ['피여', '피어', '開（花）'],
          ['개여', '개어', '（天）放晴'],
          ['내였다', '내었다', '交出了'],
        ]}
      />

      <h2>字母名稱與順序</h2>
      <p>
        南韓的 ㄱ ㄷ ㅅ 名稱沿用 16 世紀《訓蒙字會》的不規則唸法（기역、디귿、시옷），北韓統一成「ㅣ＋ㅡ」格式。
        雙子音南韓叫「쌍」（雙），北韓叫「된」（硬）。
      </p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>字母</th><th>南韓</th><th>北韓</th></tr></thead>
          <tbody>
            <tr><td className="big">ㄱ</td><td>{w('기역')}</td><td>{w('기윽')}</td></tr>
            <tr><td className="big">ㄷ</td><td>{w('디귿')}</td><td>{w('디읃')}</td></tr>
            <tr><td className="big">ㅅ</td><td>{w('시옷')}</td><td>{w('시읏')}</td></tr>
            <tr><td className="big">ㄲ</td><td>{w('쌍기역')}</td><td>{w('된기윽')}</td></tr>
            <tr><td className="big">ㅆ</td><td>{w('쌍시옷')}</td><td>{w('된시읏')}</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        字典排序也不同。南韓把雙子音緊跟在對應的單子音後面（ㄱ ㄲ ㄴ ㄷ ㄸ…），
        北韓先排完 14 個基本子音，再排雙子音，最後才是不發音的初聲 ㅇ：
      </p>
      <div className="callout">
        <p><b>南</b>　ㄱ ㄲ ㄴ ㄷ ㄸ ㄹ ㅁ ㅂ ㅃ ㅅ ㅆ ㅇ ㅈ ㅉ ㅊ ㅋ ㅌ ㅍ ㅎ</p>
        <p><b>北</b>　ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ ㄲ ㄸ ㅃ ㅆ ㅉ ㅇ</p>
      </div>

        </>) },
        { id: 'words', label: '外來語與詞彙', content: (<>
      <h2>外來語：北韓偏俄語、寫出緊音</h2>
      <p>
        北韓的外來語很多經由俄語進來。南韓《外來語標記法》原則上不用 ㄲ ㄸ ㅃ ㅆ ㅉ 標外來語（寫 파리 但很多人唸 [빠리]），
        北韓則直接寫成緊音。
      </p>
      <PairTable
        lang={lang}
        head={['北韓', '南韓', '意思']}
        rows={[
          ['뜨락또르', '트랙터', '拖拉機（俄 трактор）'],
          ['땅크', '탱크', '坦克（俄 танк）'],
          ['뻐스', '버스', '公車'],
          ['로씨야', '러시아', '俄羅斯'],
          ['뽈스까', '폴란드', '波蘭（波蘭語 Polska）'],
          ['마쟈르', '헝가리', '匈牙利（匈語 Magyar）'],
          ['메히꼬', '멕시코', '墨西哥（西 México）'],
        ]}
      />
      <p className="muted">北韓的國名常照該國自稱（Polska、Magyar），南韓多照英語。</p>

      <h2>詞彙</h2>
      <p>
        北韓推行「말다듬기」（語言純化），用固有詞取代漢字詞和外來語；南韓則大量吸收英語。
        下面是常被舉的例子，實際使用頻率因人因時而異。
      </p>
      <PairTable
        lang={lang}
        head={['北韓', '南韓', '意思']}
        rows={[
          ['곽밥', '도시락', '便當（盒飯）'],
          ['닭알', '달걀', '雞蛋'],
          ['손기척', '노크', '敲門（knock）'],
          ['원주필', '볼펜', '原子筆'],
          ['달린옷', '원피스', '連身裙'],
          ['가락지빵', '도넛', '甜甜圈（戒指麵包）'],
          ['위생실', '화장실', '廁所'],
        ]}
      />
      <div className="callout">
        <p>
          <b>小心點餐：</b>{w('오징어', '魷魚（南）／章魚類（北）')} 和 {w('낙지', '小章魚（南）／魷魚（北）')}
          在南北是反過來的。在南韓 오징어 是魷魚，在北韓 낙지 才是魷魚。
        </p>
      </div>

        </>) },
        { id: 'sound', label: '發音與語調', content: (<>
      <ul>
        <li>
          <b>語調：</b>平壤話的句尾語調起伏比首爾話大，常被形容「比較硬、比較衝」；北韓播音員的腔調更是刻意的高亢朗誦體，
          不代表一般人說話。
        </li>
        <li>
          <b>ㅓ 的音色：</b>平壤話的 ㅓ 常被描述為更圓唇、更接近 [ɔ]，南韓人聽起來有點像 ㅗ。
          首爾話的 ㅓ 是不圓唇的 [ʌ]。
        </li>
        <li>
          <b>頭音法則：</b>北韓不只寫，也照著唸：{w('로동')} 就唸 [로동]，詞首的 ㄹ 是真的發出來的。
        </li>
      </ul>
      <p className="muted">
        本站語音是南韓的 ko-KR TTS，點北韓寫法聽到的是「南韓人照字唸」，不是平壤腔。想聽真人可以搜 YouTube 的北韓新聞或脫北者訪談。
      </p>

        </>) },
      ]} />

      <h2>延伸閱讀</h2>
      <ul>
        <li><Link to={`/${lang.code}/topics/dialects`}>南韓各地區方言與腔調</Link>：慶尚（釜山・大邱）、全羅、忠清、江原與濟州語六大方言區比較</li>
        <li><a href="https://en.wikipedia.org/wiki/North%E2%80%93South_differences_in_the_Korean_language" target="_blank" rel="noreferrer">Wikipedia：North–South differences in the Korean language</a></li>
        <li><a href="https://ko.wikipedia.org/wiki/%EB%91%90%EC%9D%8C_%EB%B2%95%EC%B9%99" target="_blank" rel="noreferrer">위키백과：두음 법칙</a></li>
        <li><a href="https://ko.wikipedia.org/wiki/%EB%AC%B8%ED%99%94%EC%96%B4" target="_blank" rel="noreferrer">위키백과：문화어</a></li>
      </ul>
    </>
  );
}
