import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import { getLanguage } from '../core/registry';
import { changeDateTime, changelog, markChangesSeen, seenChangeId, useHasNewChanges } from '../core/changelog';
import { WordChip } from '../components/WordChip';

const TABS = [
  ['start', '快速開始'],
  ['pages', '各頁怎麼用'],
  ['data', '資料與同步'],
  ['changelog', '更新紀錄'],
] as const;

type TabId = (typeof TABS)[number][0];

export default function Guide() {
  const { tab } = useParams();
  const current: TabId = TABS.some(([id]) => id === tab) ? (tab as TabId) : 'start';
  return (
    <section className="rule guide">
      <h1>使用說明</h1>
      <p className="lead">第一次來先看「快速開始」；想知道某一頁能做什麼看「各頁怎麼用」；換裝置、備份看「資料與同步」。</p>
      <nav className="guide-tabs" aria-label="說明分頁">
        {TABS.map(([id, label]) => (
          <NavLink key={id} to={id === 'start' ? '/guide' : `/guide/${id}`} className={id === current ? 'on' : ''} end>
            {label}
            {id === 'changelog' ? <NewDot /> : null}
          </NavLink>
        ))}
      </nav>
      {current === 'start' ? <Start /> : current === 'pages' ? <Pages /> : current === 'data' ? <Data /> : <Changelog />}
    </section>
  );
}

export function NewDot() {
  return useHasNewChanges() ? <span className="new-dot" aria-label="有新的更新" /> : null;
}

/* ------------------------------------------------------------------ 快速開始 */

function Start() {
  const ko = getLanguage('ko')!;
  return (
    <>
      <p>Sound Atlas 是給會中文的人學韓文、日文發音的網站：不只告訴你一個字怎麼唸，還告訴你<b>為什麼</b>這樣唸。</p>

      <h2>三分鐘上手</h2>
      <ol className="guide-steps">
        <li>
          <b>點任何韓文字。</b>網站上幾乎每個韓文詞都能點：會播放發音，右邊打開「單字抽屜」，顯示實際發音、每一步音變、詞源，以及 YouGlish／Naver／Forvo 連結。試試看：
          <div className="guide-try">
            <WordChip lang={ko} word={{ text: '읽는다', gloss: '讀' }} />
            <WordChip lang={ko} word={{ text: '같이', gloss: '一起' }} />
            <WordChip lang={ko} word={{ text: '좋아요', gloss: '好' }} />
          </div>
        </li>
        <li>
          <b>查任何詞或句子。</b>到 <Link to="/ko/lookup">發音查詢</Link> 輸入，就看到 <code>[實際發音]</code>、依發音的羅馬字和推導過程，例如 읽는다 → 익는다 → 잉는다。
        </li>
        <li>
          <b>看懂規則。</b>推導裡每一步都連到 <Link to="/ko/rules">音變規則</Link>。建議從左邊「入門」那幾條（連音、收音代表音）開始。
        </li>
        <li>
          <b>從自己喜歡的內容學。</b>到 <Link to="/ko/lyrics">歌詞</Link> 搜一首歌，逐字看原形、詞尾和文法；或到 <Link to="/ko/vocab">背單字</Link> 用中文猜漢字詞。
        </li>
        <li>
          <b>存下來。</b>抽屜裡按「＋ 加入單字卡」，之後在 <Link to="/ko/cards">單字卡</Link> 按「開始複習」直接在網站上背，或匯出到 Anki；原本就有 Anki 牌組的話，也能匯入進來。
        </li>
      </ol>

      <h2>頁首的按鈕</h2>
      <dl className="guide-dl">
        <dt>한국어／日本語／Deutsch</dt><dd>切換語言。德文給 B2 以上的學習者，有單字查詢（把字拆成首・根・尾，附詞族與 IPA）、背單字（新聞、職場與口語單字、前綴後綴、名詞的性）、單字卡、文法（變格、格的支配）、工具（前綴拆解器、變格表、名詞性別預測）、專題（連接詞、口語怎麼接話、Denglisch、詞根矩陣、易混淆動詞、兩用前綴、動詞＋介系詞…）和音變規則；查站上沒有的字時會下載內建字典（約 4 MB，只下載一次）。日文有字母、發音查詢（只吃假名；單詞另附東京式音調）、音變規則、背單字、文法、工具、專題、歌詞和單字卡；輸入漢字時會先下載斷詞字典（約 20 MB，只下載一次）。</dd>
        <dt>📒 筆記本</dt><dd>vid-translate 存過來的教材（單字、文法、摘要）。</dd>
        <dt>☁︎ 同步</dt><dd>用自己的私人 GitHub repo 在各裝置間同步。設定好後會顯示 ✓（成功）或 ⚠（有問題，滑過去看原因）。</dd>
        <dt>☾／☀︎</dt><dd>切換深淺色。雙擊恢復「跟隨系統」。</dd>
        <dt>語音選單</dt><dd>有兩個以上的韓文／日文語音時才會出現；換了會先唸一句範例。</dd>
        <dt>🐢 ━ 🐇</dt><dd>語音速度，所有播放都適用。學新字時調慢一點很有用。</dd>
      </dl>

      <h2>聽不到聲音？</h2>
      <p>發音用的是瀏覽器內建語音（TTS），要系統裡有韓文語音。沒有的話頁面上方會出現提醒。</p>
      <ul>
        <li><b>macOS</b>：系統設定 → 輔助使用 → 朗讀內容 → 系統語音 → 管理語音，加入韓文（Yuna）或日文語音。</li>
        <li><b>iPhone／iPad</b>：設定 → 輔助使用 → 朗讀內容 → 聲音，下載韓文語音。</li>
        <li><b>Windows</b>：設定 → 時間與語言 → 語音，新增韓文語音。</li>
        <li>Chrome 通常自帶 Google 韓文語音；Safari 用系統語音。換完重新整理頁面。</li>
      </ul>
      <p className="muted">專題裡的中古漢語使用預錄 AI 人聲擬音（漢火擬音），台語優先用教育部辭典真人音檔；系統沒有語音或缺檔時再改用 eSpeak-NG 模擬。</p>
    </>
  );
}

/* ------------------------------------------------------------------ 各頁怎麼用 */

interface PageHelp {
  to: string;
  title: string;
  what: ReactNode;
  tips?: ReactNode[];
}

const PAGES: PageHelp[] = [
  {
    to: '/ko/letters',
    title: '字母',
    what: '40 個字母（基本子音、雙子音、基本母音、複合母音）加 11 個雙收音。點一個字母，列出它在詞首、詞中、收音、雙收音的例字。',
    tips: ['ㄱ ㄲ ㅋ 這類平音／緊音／送氣音會並排，方便對比著聽。'],
  },
  {
    to: '/ko/lookup',
    title: '發音查詢',
    what: '輸入詞或句子 → 實際發音、羅馬字、每一步音變。下方有詞源（漢字、外來語原文）、聯想詞，以及「＋ 加入單字卡」。',
    tips: [
      '會猜字典形：학교에서 → 학교、먹었어요 → 먹다。字典形下方標出詞性（名詞、動詞、形容詞…），加入單字卡時一起存。',
      '結果下方的灰字提示（例如「可能發生 ㄴ 添加」「若是漢字詞，ㄹ 後會變緊音」）代表光看拼寫推不出來，要查字典確認。',
      '跨詞只處理常見連讀：못 해 [모태]、못 먹어 [몬머거]、할 수 [할쑤]。',
      '日文單詞（はし、学校）另列東京式音調：每一拍的高低、接助詞 が 時降不降，以及平板／頭高／中高／尾高。',
      '日文可以直接輸入漢字：斷詞後推測讀音（飲んでいます → のんでいます），詞源區列出和語／漢語／外來語、每個漢字的音讀與韓國漢字音，漢語詞連到對應的韓文漢字詞（学校 ↔ 학교）。句子會列出「逐詞查詢」。',
    ],
  },
  {
    to: '/de/lookup',
    title: '單字查詢（德文）',
    what: '輸入德文 → 首（前綴）・根・尾（後綴）的拆解與中英文意思、記憶路徑、例句、同詞根的詞族、發音，以及「＋ 加入單字卡」。',
    tips: [
      '變化形會找回原形：Maßnahmen → Maßnahme、angekündigt → ankündigen。貼一整句再點 kündigt，會依句尾的 an 找到 ankündigen。',
      '輸入中文或英文也可以：前提 → Voraussetzung，announce → ankündigen。英文前面加 to 先列動詞，加 the 先列名詞；第一次用英文找會下載內建字典（約 3 MB）。',
      'gift、kind 這類德文英文都有的字會先當德文，按上面的「用英文找」就換成英文的意思。',
      '片語也查得到：打 zur Verfügung stellen、Entscheidung treffen，或中英文意思（做出決定、make a decision）。貼一整句會列出裡面用到的名詞＋動詞片語。片語頁一樣能「＋ 加入單字卡」。口語的接話（Kein Ding!、Passt schon.）也一樣。',
      '聽到縮短的字照聽到的打：haste、mitm、nix 會告訴你完整寫法（hast du、mit dem、nichts）。',
      '例句裡的字都能點，下面會跳出抽屜講解；拆開的可分動詞（kündigt … an）點哪一半都查得到。',
      '單字下面的「近義詞」說明同一組字怎麼分，按「用例句比較」看每個字的例句；查名詞（Verzögerung）會先列同組的名詞，再說明對應的動詞怎麼分。',
      '寫「意思相近」的取自 Wiktionary 的近義詞和翻譯比對，中文意思有重疊才列，沒有逐字校對，用法不一定能互換。兩種都沒有，就是沒找到夠接近的字。',
      '單字下面標「優先背、值得背、看懂就好、少見」，看的是這個字多常出現：新聞是約 2.2 萬篇 tagesschau 報導（2018～2023），日常對話是電影和影集的字幕，兩個取比較常見的那個。數字是電腦算的，只當參考；職場用字在這兩種地方本來就少，會另外寫「工作或生活上用得到」；字幕裡少見的口語字標「口語字」。',
      '站上整理的字都有例句和中文翻譯。站上沒整理的字會用內建字典：中文意思取自 Wiktionary；例句取自 Tatoeba（下面有編號可以點）或 Wiktionary，都沒有逐字校對，有些只有英文翻譯或沒有翻譯，少見的字可能沒有例句。加進單字卡前可以先改中文。',
      '「可直翻」是拆開就懂，「部分直翻」要轉一個彎，「無法直翻」就整個字記。記憶路徑是幫助聯想的說法，不等於嚴謹的詞源。',
      '詞塊旁標「同源」的英文，和德文是同一個來源，不一定是翻譯：werfen 是 throw，同源的是 warp。長得像但意思不同的寫 ≠，例如 bekommen（≠ become）。',
      '沒有標記的拆解是站上自己整理的。標「字典拆解」的取自 Wiktionary 的詞源，沒有逐字校對；標「外來字」的是把 -ieren、-tion、-ität 這類固定字尾切開，前面的詞根多半跟英文一樣；標「推測」的是用認得的字拼出來的，請用下方的 DWDS、Duden 確認。',
      '新聞常見的長複合詞（Haushaltsplanung、US-Notenbank）字典多半沒收：先列出由哪些詞組成和字面意思，再拆到最小的塊；冠詞和複數照最後一個詞。加進單字卡前，把「字面：預算＋規劃」改成順的中文。',
      'Macht 可以是名詞「權力」，也可以是 machen 的變化形：先顯示字典裡的這個字，上方列出它也可能是哪個字的變化形。從句子點進來時會看句子判斷。',
      '兩用前綴可用 | 標可分、+ 標不可分：über|setzen（擺渡）、über+setzen（翻譯）。',
    ],
  },
  {
    to: '/de/vocab/news',
    title: '新聞單字・職場單字・口語單字（德文）',
    what: 'B2～C1 的新聞、工作與聊天用詞，依主題分組，每個字附拆解、記憶路徑和例句。',
    tips: ['勾「先遮住意思」可以自我測驗，想好了再點開。', '勾「值得背的排前面」會照新聞和日常對話的常見程度排。', '可以把整個主題一次加入單字卡，再到單字卡頁複習。'],
  },
  {
    to: '/de/topics/connectors',
    title: '連接詞（專題）',
    what: 'B2 以上新聞和書面德文的連接詞與介系詞：容易搞混的分組對照、全部列表、動詞放哪裡，以及練習。',
    tips: [
      '分不清兩個字時，在第一頁的搜尋框輸入其中一個，會找出有它的那一組。',
      '列表很長，先勾「只看新聞常見的」，再把一組加入單字卡。',
      '「平常說」是意思相近、比較好用的字；看懂書面的字，說話時用平常的就好。',
    ],
  },
  {
    to: '/de/topics/umgangssprache',
    title: '口語德文（專題）',
    what: '朋友說一句，你怎麼接：依情境分組的短句，附對話；另有語氣詞、被縮短的字、新聞句改成口語，和接話、聽寫練習。',
    tips: [
      '勾「先遮住回答」：唸出對方那句，自己先接，再點開看。',
      '每句都標了對誰能說：「對誰都行」可以用在工作場合，「很隨便・小心」只跟熟朋友說。',
      '聽寫用的是電腦合成的聲音，唸得比真人清楚；真人通常吞得更多。',
    ],
  },
  {
    to: '/ko/rules',
    title: '音變規則',
    what: '連音、鼻音化、流音化、緊音化、顎化、ㄴ 添加…每條附說明、表格與可點的例字。',
    tips: ['左邊分成入門／進階／高階，就是建議的學習順序。', '標著「教學用說明」的規則，發音查詢不會自動套用；其他的都會。'],
  },
  {
    to: '/ko/vocab',
    title: '背單字（漢字詞速記）',
    what: '用中文猜韓文：注音韻母 → 韓文母音、收音、聲母的對應，附 ★ 可靠度、例外、字族與假朋友。',
    tips: ['先用「是不是漢字詞」檢查器判斷一個詞值不值得用這招。', '最後的「練習」：看漢字猜韓文。'],
  },
  {
    to: '/ko/grammar',
    title: '文法',
    what: 'TOPIK I～II 的文法點，依類別整理，例句可播放、一鍵看整句發音。',
  },
  {
    to: '/ko/lyrics',
    title: '歌詞',
    what: '搜尋 LRCLIB 歌詞庫，或直接貼上歌詞。每個詞都能點：原形＋詞尾／助詞拆解、發音，並把那一行當例句帶進抽屜。',
    tips: [
      '按每行左邊的 ▸ 展開：整行的實際發音、羅馬拼音、用到的文法、翻譯連結，還能寫自己的翻譯筆記。',
      '頁尾「這首歌的單字」可以一次看完；「字典沒收錄的詞形」一樣能點來聽和查 Naver。',
      '日文歌詞：漢字上標振假名（「發音」開關），可點的單位是文節（君の、呼んでいた），意思依整行判斷；第一次開會下載斷詞字典。',
      '歌詞只存在你的瀏覽器（或你自己的同步 repo），不會公開。',
    ],
  },
  {
    to: '/ko/tools',
    title: '工具',
    what: '助詞選擇器：輸入名詞，列出它該接 은/는、이/가、을/를、(으)로、이에요/예요… 的哪一個。',
  },
  {
    to: '/ko/topics',
    title: '專題',
    what: '南北韓差異、發音史、漢字音與中古漢語、中日韓成語、填充詞、敬語、疊字、方言（附互動地圖）、日韓文法與發音比較。',
    tips: [
      '漢字音表格裡每種讀音都能點聽，含台語與擬音的中古漢語。',
      '詞條多的專題預設收合：點「例句與說明」看例句，或按清單上方的「全部展開」。',
      '內容多的專題分成幾個分頁籤，每個分頁最下面有「下一個分頁」；網址會記住目前的分頁。',
    ],
  },
  {
    to: '/ko/cards',
    title: '單字卡',
    what: '從抽屜或查詢頁加進來的單字，含詞性、發音、意思、詞源、例句，可以直接在網站上複習。分頁標題上的數字是目前的卡片數。',
    tips: [
      '「開始複習」：在網站上用間隔重複背卡片。先看單字和例句，空白鍵翻答案，再按 1 重來、2 困難、3 良好、4 簡單；答錯的卡片幾分鐘後會再出現，答對的間隔越拉越長。Ctrl+Z 或 U 可以復原上一題。',
      '作答方式選「填空」就要自己打出答案，三種題目輪流出：例句挖空（Ich ＿＿ Sie gleich durch.）、看意思寫字、德文名詞的性與複數。答完標出對錯並建議評分，按空白鍵採用，或自己按 1～4。新卡也會直接出題，先給第一個字母和長度；卡住時按「提示」多給一個字母（用了提示才答對，建議評分是「困難」），真的不會就按「不知道，看答案」。沒有例句的卡片改出另外兩種；勾選的題型都出不了時才用翻的。',
      '例句裡有不認識的字就點它：下面跳出抽屜，有意思、發音和拆解，也能加入單字卡，再點抽屜裡的例句可以查下一個字。正在考的那個字要翻出答案後才能點。日文例句第一次點會先下載斷詞字典（約 20 MB，只需一次）。',
      '填空不計較大小寫；德文的 ä、ö、ü、ß 可以打成 ae、oe、ue、ss，冠詞和 sich 可以省略（寫錯冠詞算「差一點」）；日文的漢字可以用假名回答。',
      '「主題」：點上方的主題，只列出、複習或送出那一類的卡片。德文的新聞、職場、口語單字和接話自動帶主題；其他卡片按「＋ 主題」自己加，或勾選多張一起分類。每日新卡的上限是所有主題合計。',
      '德文的背單字和專題，每一組字下面都有「＋ 整組加入單字卡」；已經有的會略過，加完可以馬上按「↶ 復原」。同樣拼法但意思不同的詞（übersetzen 可分／不可分、halten für／halten von）各是一張卡。',
      '「記憶救星」是留給你自己寫的一句聯想（例如 vorwerfen：把錯「丟到面前」→ 責備）。加入卡片時、單字卡頁、複習翻到答案時都能寫，離開欄位就會存；匯出到 Anki 時排在意思下面，已經送過去的卡片不會跟著改。',
      '德文的拆解每一塊也能寫：點一下色塊（右上角有 ✎）。這一句跟著詞塊走，不是跟著卡片，所以替 zer- 寫一次，所有 zer- 的字都看得到；werf、wurf 都算 werfen。清空就會刪掉。',
      '每張卡片旁標著狀態（新卡、學習中、哪天複習）；「每日新卡」決定一天最多學幾張新的，勾選卡片按「重設進度」可以從頭再學。',
      '「下載 Anki TSV」：在 Anki 用「匯入檔案」匯入。',
      '「送到 Anki」：要先開著 Anki、裝 AnkiConnect，並把這個網站加進它的 webCorsOriginList。',
      '「從 Anki 匯入」：選 Anki 匯出的純文字筆記（.txt，匯出時勾選包含 HTML 與標籤），或「從開著的 Anki 讀取」一個牌組，後者會連複習進度一起帶回來。已有的卡片只補空白的欄位；進度以比較晚複習的那一邊為準。Anki 的標籤可以當成主題。讀不了 .apkg 牌組檔。',
    ],
  },
  {
    to: '/notebook',
    title: '📒 筆記本',
    what: 'vid-translate 的教材按「存到 Sound Atlas」就存進來，自動加 #語言 #程度 #來源 標籤。',
    tips: [
      '點多個標籤會篩出「全部符合」的筆記，也能再加文字搜尋。',
      '單字可點去看發音和詞源；可匯出 Markdown（含 YAML tags，Obsidian 可用）。',
    ],
  },
];

function Pages() {
  return (
    <div className="guide-pages">
      {PAGES.map((p) => (
        <article key={p.to} className="guide-page">
          <h3><Link to={p.to}>{p.title} →</Link></h3>
          <p>{p.what}</p>
          {p.tips?.length ? <ul>{p.tips.map((t, i) => <li key={i}>{t}</li>)}</ul> : null}
        </article>
      ))}
      <p className="muted">日文目前有：字母（清音、濁音、半濁音、拗音、外來音、特殊拍，照五十音表排，點了看例字與對比組）、發音查詢（輸入假名，看長音、促音、ん 的實際讀音與母音無聲化；單詞另列東京式音調，例如 はし 的 箸／橋／端，輸入漢字的單詞也查得到音調）、音變規則、文法（N5～N3，附韓語對照）、工具（動詞・形容詞活用表、は／が 選擇器）、背單字（用中文猜音讀）、歌詞（J-pop，自動斷詞、標振假名、逐詞釋義）、詞源（和語／漢語／外來語、韓國漢字音、對應的韓文漢字詞）、專題（假名字源、平片假名與漢字的使用時機、敬語、擬聲擬態語、口語填充詞、漢字音讀、中日韓成語、日本方言地圖、日韓文法與發音比較）。<Link to="/ja">去日文 →</Link></p>
    </div>
  );
}

/* ------------------------------------------------------------------ 資料與同步 */

function Data() {
  return (
    <>
      <h2>資料存在哪裡</h2>
      <p>單字卡、筆記本、歌詞和你的逐行筆記都只存在<b>這個瀏覽器</b>（localStorage），沒有伺服器、不用登入。換瀏覽器、清除網站資料、用無痕模式，資料就看不到了。所以：</p>
      <ul>
        <li><b>定期備份</b>：單字卡和筆記本頁都有「備份」（下載 JSON）與「匯入」。</li>
        <li><b>或設定同步</b>：見下方，設定一次之後就不用手動備份。</li>
      </ul>

      <h2>GitHub 同步（跨裝置）</h2>
      <ol className="guide-steps">
        <li>在 GitHub 建一個<b>私人</b> repo（例如 <code>sound-atlas-data</code>）。</li>
        <li>
          到 GitHub → Settings → Developer settings → Personal access tokens → <b>Fine-grained tokens</b> 產生一個 token：
          Repository access 只選剛剛那個 repo，權限只給 <b>Contents: Read and write</b>。
        </li>
        <li>到 <Link to="/sync">☁︎ 同步</Link> 填帳號、repo 名稱和 token，按「儲存並開始同步」。</li>
        <li>其他裝置重複第 3 步（同一個 token 或另產一個都可以）。</li>
      </ol>
      <p>之後會在打開網站、切回分頁、修改後約 20 秒、離開分頁時自動同步。兩邊都改過時，<b>較新的修改優先</b>；刪除也會同步。</p>
      <p>repo 裡的內容：<code>data/*.json</code> 是給網站讀的；<code>notes/</code> 底下每則筆記、每首歌各一個 Markdown 檔，可以直接用 Obsidian 的 Git 外掛當筆記庫。</p>
      <p className="muted">token 只存在這個瀏覽器，只會送到 api.github.com。停用同步會移除 token，但不會刪資料。</p>

      <h2>從其他工具連過來</h2>
      <p>vid-translate 的韓文字幕可以直接點詞跳到這裡。其他工具也能用同樣的網址格式：</p>
      <pre className="guide-code">#/ko/lookup?q=&lt;詞&gt;&amp;ctx=&lt;原句&gt;&amp;tr=&lt;翻譯&gt;&amp;src=&lt;出處&gt;</pre>
      <p>原句、翻譯、出處會一起帶進查詢頁，加成單字卡時就是例句。</p>

      <h2>準確度</h2>
      <p>發音依《표준 발음법》由規則推導。需要知道詞的內部構造的規則（ㄴ 添加、漢字詞緊音化、複合詞緊音化）靠內建詞彙表，沒收錄的詞可能有誤；查詢結果下方出現灰字提示時，建議用 YouGlish 或 Naver 聽真人確認。</p>
      <p>日文的發音查詢以東京標準語為準，讀的是假名：輸入漢字時，用斷詞字典（kuromoji／IPADIC）推測讀音，偶爾會猜錯（人名、地名、一字多音），這時請直接輸入讀音。只輸入假名時，助詞 は／へ 要用空格和前面的詞隔開才會唸成 [wa]／[e]（含漢字的句子斷詞後會自動判斷）。音調（アクセント）取自 UniDic 約 4 萬個單詞的辭書形：只查單詞（不含空格），複合詞（図書館）、活用形（食べた）與句子的音調變化不會顯示；字典之間標法偶有不同，關西等地的音調也不一樣。輸入漢字的單詞，音調依推測的讀音查。日文字典取自 JMdict（常用詞約 3.8 萬，英文釋義）；沒收錄的詞可用 Jisho、Weblio 查。</p>
    </>
  );
}

/* ------------------------------------------------------------------ 更新紀錄 */

function Changelog() {
  const [seen] = useState(seenChangeId);
  useEffect(() => markChangesSeen(), []);
  return (
    <>
      <p className="muted">時間是更新上線的台灣時間（UTC+8）。</p>
      <ol className="changelog">
        {changelog.map((c) => (
          <li key={c.id}>
            <div className="changelog-head">
              <time dateTime={changeDateTime(c.date)}>{c.date}</time>
              <b>{c.title}</b>
              {c.id > seen ? <span className="badge-new">新</span> : null}
            </div>
            <ul>
              {c.items.map((it, i) => (
                <li key={i}>{it.to ? <Link to={it.to}>{it.text}</Link> : it.text}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </>
  );
}
