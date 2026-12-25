import { Link } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { InlineWord } from '../../../components/WordChip';
import { Fold, TopicTabs } from '../../../components/TopicKit';
import { OLD } from './oldHangul';

const Old = ({ children }: { children: string }) => <span className="old big">{children}</span>;

export default function History({ lang }: { lang: LanguageModule }) {
  const w = (text: string, gloss?: string) => <InlineWord lang={lang} text={text} gloss={gloss} />;
  const rule = (id: string, label: string) => <Link to={`/${lang.code}/rules/${id}`}>{label}</Link>;
  return (
    <>
      <p>
        今天韓語的很多「不規則」——ㅂ 不規則動詞、암탉 為什麼有 ㅌ、햅쌀 為什麼有 ㅂ——其實是幾百年前發音留下的化石。
        這頁從 15 世紀《訓民正音》講到現代，把歷史跟你正在學的音變規則接起來。
      </p>
      <Fold label="古韓文變成方塊？">
        <p>
          古韓文需要支援「옛한글」的字型（macOS 的 Apple SD Gothic Neo、Windows 的 Malgun Gothic 都可以）。
          如果看到方塊或拆開的字母，是字型的問題。
        </p>
      </Fold>

      <TopicTabs tabs={[
        { id: 'eras', label: '時代劃分', content: (<>
      <ul className="timeline">
        <li><b>古代韓語</b><span className="muted">～10 世紀</span>：三國、統一新羅。沒有自己的文字，用漢字記音（吏讀、鄉札），例如新羅的「鄉歌」。</li>
        <li>
          <b>前期中世韓語</b><span className="muted">10～14 世紀</span>：高麗。宋朝孫穆的《雞林類事》（1103）用漢字記錄了高麗話：
          「天曰漢捺」就是 <Old>{OLD.haneul}</Old>（今 {w('하늘', '天空')}），「二曰途孛」是中世的 둘ㅎ（今 {w('둘', '二')}）。
        </li>
        <li>
          <b>後期中世韓語</b><span className="muted">14～16 世紀</span>：朝鮮初期。1443 年世宗創制訓民正音，1446 年頒布。
          有聲調、有 ㆍ ㅿ ㅸ 等今天消失的字母、有 ㅂㅅ 開頭的子音群。
        </li>
        <li><b>近代韓語</b><span className="muted">17～19 世紀</span>：壬辰倭亂（1592）之後變化加速：聲調消失、ㆍ 消失、顎化、ㅐ ㅔ 變成單母音。</li>
        <li><b>現代韓語</b><span className="muted">20 世紀～</span>：1933 年《한글 맞춤법 통일안》奠定現代拼寫（含頭音法則）。南北分裂後各自訂規範，見<Link to={`/${lang.code}/topics/north-south`}>〈南北韓差異〉</Link>。</li>
      </ul>

        </>) },
        { id: 'hunmin', label: '訓民正音', content: (<>
      <div className="callout">
        <p className="old" style={{ fontSize: '1.25rem' }}>{OLD.preface}</p>
        <p className="muted">國之語音，異乎中國，與文字不相流通（《訓民正音》序：我國的語音和中國不同，跟漢字不相通）</p>
      </div>
      <p>
        訓民正音的子音字母畫的是發音時的口腔形狀，五個基本字母再「加畫」表示發音更強：
      </p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>基本字</th><th>象形</th><th>加畫</th></tr></thead>
          <tbody>
            <tr><td className="big">ㄱ</td><td>舌根抵住喉嚨（軟顎）的樣子</td><td className="big">ㅋ</td></tr>
            <tr><td className="big">ㄴ</td><td>舌尖碰到上齒齦的樣子</td><td className="big">ㄷ → ㅌ</td></tr>
            <tr><td className="big">ㅁ</td><td>嘴巴的形狀</td><td className="big">ㅂ → ㅍ</td></tr>
            <tr><td className="big">ㅅ</td><td>牙齒的形狀</td><td className="big">ㅈ → ㅊ</td></tr>
            <tr><td className="big">ㅇ</td><td>喉嚨的形狀</td><td className="big">ㆆ → ㅎ</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        母音用三個符號組合：<b>ㆍ</b>（天，圓的）、<b>ㅡ</b>（地，平的）、<b>ㅣ</b>（人，站著的）。
        ㅏ 就是 ㅣ 右邊加一點，ㅗ 是 ㅡ 上面加一點；後來點變成短橫。
      </p>
      <p>
        子音的分類（牙舌脣齒喉、全清次清全濁）完全借自中國的音韻學，每個字母還配了一個漢字當例字，
        而那些漢字剛好就是中古漢語的聲母代表字。詳見<Link to={`/${lang.code}/topics/sino-korean`}>〈漢字音與中古漢語〉</Link>。
      </p>

        </>) },
        { id: 'lost', label: '消失的字母', content: (<>
      <div className="table-wrap">
        <table>
          <thead><tr><th>字母</th><th>名稱</th><th>大約的音</th><th>下場</th><th>例</th></tr></thead>
          <tbody>
            <tr>
              <td className="big">ㆍ</td><td>아래아</td><td>[ʌ]（類似短的「喔」）</td>
              <td>16 世紀在第二音節以後併入 ㅡ，18 世紀在第一音節併入 ㅏ。1933 年正式廢除。濟州話還保留類似的音。</td>
              <td><Old>{OLD.mal}</Old> → {w('말', '馬')}</td>
            </tr>
            <tr>
              <td className="big">ㅿ</td><td>반치음</td><td>[z]</td>
              <td>16 世紀消失，多半直接脫落。</td>
              <td><Old>{OLD.gyeoul}</Old> → {w('겨울', '冬天')}<br /><Old>{OLD.maeum}</Old> → {w('마음', '心')}</td>
            </tr>
            <tr>
              <td className="big">ㅸ</td><td>순경음 비읍</td><td>[β]（雙唇擦音）</td>
              <td>15 世紀中葉就變成 [w] 或脫落。</td>
              <td><Old>{OLD.deobuni}</Old> → {w('더우니', '因為熱')}</td>
            </tr>
            <tr>
              <td className="big">ㆆ</td><td>여린히읗</td><td>[ʔ]（喉塞音）</td>
              <td>主要用來標漢字音（《東國正韻》式拼法），15 世紀末就不用了。</td>
              <td>—</td>
            </tr>
            <tr>
              <td className="big">ㆁ</td><td>옛이응</td><td>[ŋ]</td>
              <td>原本和不發音的 ㅇ 是兩個字，後來字形合併。所以今天 ㅇ 在初聲不發音、在收音卻是 [ŋ]。</td>
              <td>{w('강', '江')} 的收音</td>
            </tr>
          </tbody>
        </table>
      </div>

        </>) },
        { id: 'fossils', label: '今天的不規則', content: (<>
      <h3>ㅂ 不規則 ← ㅸ</h3>
      <p>
        {w('덥다', '熱')} → {w('더워요', '熱（敬語）')}、{w('곱다', '美')} → {w('고와요', '美（敬語）')}。
        這些語幹在 15 世紀其實是 ㅸ：<Old>{OLD.deobuni}</Old>、<Old>{OLD.gobon}</Old>。
        ㅸ 在子音前唸成 ㅂ，在母音前弱化成 [w]，於是就變成今天的「ㅂ 不規則」。
        同樣是 ㅂ 結尾、但本來就是 ㅂ 的 {w('입다', '穿')} → {w('입어요', '穿（敬語）')} 則是規則的。
      </p>

      <h3>ㅅ 不規則 ← ㅿ</h3>
      <p>
        {w('짓다', '蓋、做')} → {w('지어요', '蓋（敬語）')}、{w('낫다', '痊癒')} → {w('나아요', '痊癒（敬語）')}：
        中世是 <Old>{OLD.jieo}</Old>，ㅿ 在母音之間，後來 ㅿ 消失，ㅅ 就「不見了」。
        本來就是 ㅅ 的 {w('웃다', '笑')} → {w('웃어요', '笑（敬語）')} 則照常連音。
      </p>

      <h3>햅쌀、좁쌀、볍씨、입때 ← 語頭子音群</h3>
      <p>
        中世韓語詞首可以有 ㅂ 開頭的子音群：米是 <Old>{OLD.ssal}</Old>（ㅄ），種子是 <Old>{OLD.ssi}</Old>，時候是 <Old>{OLD.ttae}</Old>（ㅴ）。
        17 世紀以後它們變成今天的緊音（쌀、씨、때），但在複合詞裡，前一個字吸走了那個 ㅂ：
      </p>
      <div className="chips">
        {[
          ['햅쌀', '新米（해＋ㅂ쌀）'], ['좁쌀', '小米（조＋ㅂ쌀）'], ['찹쌀', '糯米（차＋ㅂ쌀）'],
          ['볍씨', '稻種（벼＋ㅂ씨）'], ['입때', '到現在（이＋ㅂ때）'], ['접때', '前些時候（저＋ㅂ때）'],
        ].map(([t, g]) => <span key={t} className="chip static">{w(t, g)}<small>{g}</small></span>)}
      </div>

      <h3>암탉、수캐、살코기 ← ㅎ 結尾的名詞</h3>
      <p>
        中世有一批名詞以 ㅎ 結尾：암ㅎ（雌）、수ㅎ（雄）、살ㅎ（肉）、안ㅎ（內）、머리ㅎ（頭）、{OLD.haneul}ㅎ（天）。
        單獨唸時 ㅎ 聽不出來，後來就掉了；但在複合詞裡 ㅎ 跟後面的子音合成送氣音（激音化），一直留到今天：
      </p>
      <div className="chips">
        {[
          ['암탉', '母雞（암ㅎ＋닭）'], ['수탉', '公雞（수ㅎ＋닭）'], ['암캐', '母狗（암ㅎ＋개）'],
          ['수컷', '雄性（수ㅎ＋것）'], ['살코기', '瘦肉（살ㅎ＋고기）'], ['안팎', '內外（안ㅎ＋밖）'],
          ['머리카락', '頭髮（머리ㅎ＋가락）'],
        ].map(([t, g]) => <span key={t} className="chip static">{w(t, g)}<small>{g}</small></span>)}
      </div>
      <p className="muted">和現代的 {rule('aspiration', '激音化')} 是同一個機制，只是 ㅎ 已經從拼寫裡消失了。</p>

      <h3>견디다、느티나무 為什麼沒有顎化？</h3>
      <p>
        17～18 世紀，디 티 變成 지 치（ㄷ 顎化）：天地 텬디 → {w('천지', '天地')}、「那」뎌 → {w('저', '那')}、
        둏다 → {w('좋다', '好')}。但 {w('견디다', '忍耐')}、{w('느티나무', '櫸樹')} 在那時寫作 견듸다、느틔나무，
        母音是 ㅢ 不是 ㅣ，所以逃過一劫；等它們變成 디 티 的時候，顎化已經「停工」了。
      </p>
      <p className="muted">今天的 {rule('palatalization', '顎化')}（{w('같이', '一起')} [가치]）是這個歷史變化留下、只在詞素交界處還在運作的版本。</p>

      <h3>개、네 的 ㅐ ㅔ 為什麼是兩個字母拼的？</h3>
      <p>
        ㅐ = ㅏ + ㅣ、ㅔ = ㅓ + ㅣ，因為 15 世紀它們真的是雙母音 [aj]、[əj]，像「愛」「誒」。
        18～19 世紀才變成單母音 [ɛ]、[e]。現在首爾年輕人連 ㅐ 和 ㅔ 都分不太出來了，見 {rule('vowel', '母音')}。
      </p>

      <h3>꽃、뿌리、칼、코：越來越硬</h3>
      <p>
        韓語史上有明顯的「緊音化、送氣化」趨勢：花 곶 → {w('꽃', '花')}、根 불휘 → {w('뿌리', '根')}、
        刀 갈ㅎ → {w('칼', '刀')}、鼻 고ㅎ → {w('코', '鼻子')}。後兩個就是 ㅎ 結尾名詞把 ㅎ 併進了初聲。
      </p>

        </>) },
        { id: 'tone', label: '聲調', content: (<>
      <p>
        15 世紀的文獻在字的左邊加點（傍點 방점）標聲調：不加點是低調（平聲），一點是高調（去聲），
        兩點是從低到高的升調（上聲）。
      </p>
      <p>
        16 世紀末首爾一帶的聲調消失了，但上聲留下了痕跡：它變成了<b>長母音</b>。
        所以標準發音裡有這些靠長短區分的詞（現代年輕人多半已經不分）：
      </p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>短（中世平聲／去聲）</th><th>長（中世上聲）</th></tr></thead>
          <tbody>
            <tr><td>{w('말', '馬')} 馬（中世 <span className="old">{OLD.mal}</span>）</td><td>{w('말', '話')} [말ː] 話（中世 :말）</td></tr>
            <tr><td>{w('눈', '眼睛')} 眼睛</td><td>{w('눈', '雪')} [눈ː] 雪</td></tr>
            <tr><td>{w('밤', '夜')} 夜</td><td>{w('밤', '栗子')} [밤ː] 栗子</td></tr>
            <tr><td>{w('벌', '懲罰')} 懲罰</td><td>{w('벌', '蜜蜂')} [벌ː] 蜜蜂</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        慶尚道和咸鏡道方言到今天還有高低音調，是中世聲調的直系後代，所以「釜山腔」聽起來抑揚頓挫特別明顯。
      </p>

        </>) },
      ]} />

      <h2>延伸閱讀</h2>
      <ul>
        <li><Link to={`/${lang.code}/topics/sino-korean`}>漢字音與中古漢語</Link>：韓國漢字音、訓民正音與中古漢語聲母</li>
        <li><Link to={`/${lang.code}/topics/dialects`}>南韓各地區方言與腔調</Link>：保留中世聲調的慶尚道與保留 ㆍ（아래아）的濟州語</li>
        <li><a href="https://en.wikipedia.org/wiki/Middle_Korean" target="_blank" rel="noreferrer">Wikipedia：Middle Korean</a></li>
        <li><a href="https://zh.wikipedia.org/wiki/%E8%A8%93%E6%B0%91%E6%AD%A3%E9%9F%B3" target="_blank" rel="noreferrer">維基百科：訓民正音</a></li>
        <li><a href="https://ko.wikipedia.org/wiki/%EC%A4%91%EC%84%B8_%ED%95%9C%EA%B5%AD%EC%96%B4" target="_blank" rel="noreferrer">위키백과：중세 한국어</a></li>
      </ul>
    </>
  );
}
