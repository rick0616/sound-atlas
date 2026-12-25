import { useEffect, useState } from 'react';

/**
 * User-facing change log shown on #/guide/changelog. Newest first.
 * One line per thing a learner would notice; leave out refactors and fixes
 * nobody would see. `id` must be unique and only ever grow: the header shows
 * a dot until the visitor has opened the change log after the newest id.
 * `date` is when the update went live on the site, Taiwan time (UTC+8):
 * 'YYYY-MM-DD HH:mm'. Entries 1–6 were written afterwards and only have a day.
 */
export interface ChangeItem {
  text: string;
  /** In-site link, without the leading '#', e.g. '/ko/topics/dialects'. */
  to?: string;
}

export interface ChangeEntry {
  id: number;
  /** 'YYYY-MM-DD HH:mm', Taiwan time (UTC+8); entries 1–6 have only 'YYYY-MM-DD'. */
  date: string;
  title: string;
  items: ChangeItem[];
}

/** `date` as an ISO timestamp for <time dateTime>, e.g. 2026-12-17T18:36+08:00. */
export const changeDateTime = (date: string) => (date.includes(' ') ? `${date.replace(' ', 'T')}+08:00` : date);

export const changelog: ChangeEntry[] = [
  {
    id: 65,
    date: '2026-12-25 12:40',
    title: '分享網站連結時會顯示預覽圖',
    items: [
      { text: '把網站連結貼到 LINE 或社群，會出現 Sound Atlas 的圖片和簡介。' },
      { text: '每頁最下面多了作者的簽名：一張唱片。' },
    ],
  },
  {
    id: 64,
    date: '2026-12-25 11:12',
    title: '德文 AI 語音多了女聲 Kerstin',
    items: [
      { text: '在頁首的語音選單選 Kerstin 下載（約 67 MB，只下載一次），之後沒有網路也能用。唸句子時比 Thorsten 清楚。', to: '/de/quotes' },
      { text: '兩個語音可以都留著隨時切換，不要的在說明頁移除。', to: '/guide' },
    ],
  },
  {
    id: 63,
    date: '2026-12-25 11:04',
    title: 'AI 語音比較清楚，不再悶悶的',
    items: [
      { text: '德文 Thorsten 和韓文 KSS 播放時少掉的高音補回來了，s、ch、z 這類子音比較容易分辨。' },
      { text: 'Thorsten 的聲音本來就偏悶，另外調亮了一點。已經下載的不用重新下載。', to: '/de/lookup' },
    ],
  },
  {
    id: 62,
    date: '2026-12-25 10:55',
    title: '修好歌詞頁和小螢幕手機的版面',
    items: [
      { text: '歌詞頁「我的歌詞」的歌名擠成一團，改回一行一首。', to: '/ko/lyrics' },
      { text: '螢幕較窄的手機（例如 iPhone SE、mini）整頁會左右滑動，現在不會了。' },
    ],
  },
  {
    id: 61,
    date: '2026-12-25 10:45',
    title: '網站換了新圖示',
    items: [
      { text: '新圖示是一顆用聲波畫成的地球儀，不再只有韓文的「한」。瀏覽器分頁和手機主畫面都會換。' },
      { text: 'iPhone 已經加到主畫面的不會自動換，要看到新圖示得刪掉再加一次。刪除前先確認單字卡已經同步或匯出。', to: '/sync' },
    ],
  },
  {
    id: 60,
    date: '2026-12-25 10:06',
    title: '韓文可以用新的 AI 語音，日文常用字放真人錄音',
    items: [
      { text: '日文約 1,300 個常用字改放東京腔母語者的錄音，沒有錄音的字還是用瀏覽器的語音。', to: '/ja/lookup?q=%E5%AD%A6%E6%A0%A1' },
      { text: '韓文：在頁首的語音選單選 KSS 下載（約 67 MB，只下載一次），之後沒有網路也能用。', to: '/ko/lookup' },
      { text: 'KSS 唸的是站上顯示的實際發音，例如 신라 唸 [실라]、색연필 唸 [생년필]；3시、2.4% 這類數字也會唸對。單音節的字仍用瀏覽器的語音。' },
    ],
  },
  {
    id: 59,
    date: '2026-12-25 09:29',
    title: '德文發音：單字放真人錄音，句子可以用新的 AI 語音',
    items: [
      { text: '點德文單字會播放母語者的錄音，字典裡約 94% 的字都有；名詞會連冠詞一起播。沒有錄音的字、句子和離線時，還是用瀏覽器的語音。', to: '/de/lookup?q=Entscheidung' },
      { text: '句子可以改用 AI 語音 Thorsten 來唸。在句子本或頁首的語音選單下載（約 67 MB，只下載一次），之後沒有網路也能用。', to: '/de/quotes' },
      { text: 'Thorsten 會把日期、年份和縮寫唸完整，例如 am 24. Dezember、1989、z. B.。' },
      { text: '在頁首換德文語音時，會先唸一句範例。' },
    ],
  },
  {
    id: 58,
    date: '2026-12-25 08:15',
    title: '專題、文法、音變規則、背單字和工具頁變清爽了',
    items: [
      { text: '目錄頁改成一份分好類的清單，不再同一份內容列兩次。手機上從頁首的「換一頁」換到別篇。', to: '/ko/topics' },
      { text: '例句和說明先收起來，點箭頭或整列就會打開；要一次看完按「全部展開」。', to: '/ko/topics/false-friends' },
      { text: '每一頁都是先搜尋、再篩選、再看清單。用法說明收成一行，要看再點開。', to: '/ja/topics/fillers' },
      { text: '很長的專題分成幾個分頁，例如南北韓差異、漢字音、敬語和方言。', to: '/ko/topics/north-south' },
      { text: '德文〈動詞＋介系詞〉一次只列一個介系詞，搜尋仍然會找全部。', to: '/de/topics/verb-prep' },
      { text: '工具頁一個工具一個分頁。', to: '/de/tools' },
    ],
  },
  {
    id: 57,
    date: '2026-12-25 07:20',
    title: '德文動詞加不加 sich，意思分開列',
    items: [
      { text: '句子裡的動詞帶 sich 時，點下去會顯示帶 sich 的意思。Es zeichnet sich keine Entspannung ab 是 sich abzeichnen（看得出來、顯現），不是 abzeichnen（照著畫）。', to: '/de/lookup?q=zeichnet&lemma=abzeichnen&ctx=In%20den%20Flutgebieten%20zeichnet%20sich%20keine%20Entspannung%20ab.' },
      { text: '查詢頁把兩種意思並排列出，新加了 400 多個動詞帶 sich 的中文，例如 sich enthalten（棄權）、sich zuspitzen（惡化）。', to: '/de/lookup?q=enthalten' },
      { text: '加進單字卡時，sich abzeichnen 和 abzeichnen 是兩張不同的卡。' },
    ],
  },
  {
    id: 56,
    date: '2026-12-25 06:51',
    title: '德文分詞會看句子判斷是不是動詞',
    items: [
      { text: 'ist … herangewachsen、wurde … abgesagt、hat … gewonnen 這類完成式和被動，點下去會是動詞原形 heranwachsen、absagen、gewinnen，不再先顯示同形的形容詞。', to: '/de/lookup?q=herangewachsen&ctx=Kinshasa%20ist%20zu%20einer%20der%20gr%C3%B6%C3%9Ften%20St%C3%A4dte%20Afrikas%20herangewachsen.' },
      { text: '只是形容狀態的（Er ist überzeugt）照舊是形容詞；另一種讀法都還點得到。' },
    ],
  },
  {
    id: 55,
    date: '2026-12-25 01:35',
    title: '沒有網路也能複習單字卡',
    items: [
      { text: '有網路時打開過一次，之後離線也能打開網站：複習單字卡、回譯、收句子、查字典都可以。單字卡頁出現「✓ 已存到這個裝置」就表示好了。', to: '/de/cards' },
      { text: '可以裝到手機主畫面，像 App 一樣開。iPhone 主畫面和 Safari 的資料是分開的，要先同步或匯入備份。', to: '/guide/data' },
      { text: '離線時的進度先存在裝置裡，連上網會自動同步。', to: '/sync' },
    ],
  },
  {
    id: 54,
    date: '2026-12-24 22:15',
    title: '單字卡：自動依文章分組',
    items: [
      { text: '從句子本存進單字卡的字，會自動標上是哪篇文章，以前存的也有。點文章名就只看或只複習那一篇的字。', to: '/de/cards' },
      { text: '送到 Anki 時也會帶上文章標籤。', to: '/de/cards' },
    ],
  },
  {
    id: 53,
    date: '2026-12-24 21:55',
    title: '句子本：同一個字可以標好幾種',
    items: [
      { text: '例如 treffen 標單字，eine Entscheidung treffen 整組標搭配：那個字的底色會分成兩色，複習時兩種都列出來。', to: '/de/quotes' },
    ],
  },
  {
    id: 52,
    date: '2026-12-24 21:45',
    title: '句子本：標出為什麼收這句',
    items: [
      { text: '收句子時，選單字、搭配、連接詞、文法或語氣，再點句子裡的字，就會標上顏色。列表和回譯都一眼看得到；以前收的句子也能補標。', to: '/de/quotes' },
      { text: '回譯先提示這句要記的是哪一種，寫完再顯示是哪個字。', to: '/de/quotes/review' },
      { text: '網址和文章名會沿用上一句的，離開頁面或重新整理也不會不見。也可以點最近收過的文章直接帶入。', to: '/de/quotes' },
    ],
  },
  {
    id: 51,
    date: '2026-12-24 21:30',
    title: '德文：deshalb 和 weshalb、dabei 和 wobei 差在哪',
    items: [
      { text: '連接詞專題多一頁「da- 和 wo-」：10 對字各用同一件事寫兩次，看動詞怎麼移動，並說明寫作時怎麼選。', to: '/de/topics/connectors?tab=wo-da' },
      { text: '哪些看起來成對、其實不能換（damit「為了」、danach、darum…），還有 wobei 和 bei dem 怎麼選。', to: '/de/topics/connectors?tab=wo-da' },
      { text: '英文的 thereby、whereby、whereupon、whereas 對照，以及最容易翻錯的四個，例如 wobei 不是 whereby。', to: '/de/topics/connectors?tab=wo-da' },
      { text: '練習多 20 題。查 deshalb、wobei 這些字時，也會看到另一半怎麼用。', to: '/de/topics/connectors?tab=quiz' },
    ],
  },
  {
    id: 50,
    date: '2026-12-24 20:50',
    title: '德文：複合名詞什麼時候加 s 的專題',
    items: [
      { text: '新專題：Arbeitsplatz 有 s、Haustür 沒有，怎麼判斷。照順序問 8 題，每一題都寫出有多準（用約 2.3 萬個複合詞數的）和例外。', to: '/de/topics/fugen-s' },
      { text: '可以查任何一個字：輸入一個名詞、整個複合詞，或兩個要接起來的詞，會說要不要加、為什麼，並列出實際的複合詞；拼錯也會指出來。', to: '/de/topics/fugen-s?w=Umweltsschutz' },
      { text: '45 個規則猜不到、又很常用的詞，例如 Staats-、Bundes-、Arbeits-、Hilfs-，可以整組加入單字卡。', to: '/de/topics/fugen-s?tab=words' },
      { text: '容易弄錯的情況：Arbeitgeber 為什麼沒有 s、Landgericht 和 Landesgericht 差在哪、哪些字兩種寫法都有人用。最後有 40 題練習。', to: '/de/topics/fugen-s?tab=traps' },
    ],
  },
  {
    id: 49,
    date: '2026-12-24 20:40',
    title: '句子本：同一篇文章的句子收在一起',
    items: [
      { text: '同一篇文章收了兩句以上，會自動收成一組，點標題展開或收起。紙本雜誌沒有網址，用雜誌名和期數分組。', to: '/de/quotes' },
      { text: '標題旁的「↗」打開整篇文章，每句的「↗ 這一句」跳到那一句。搜尋時，有符合句子的文章會自動展開。', to: '/de/quotes' },
    ],
  },
  {
    id: 48,
    date: '2026-12-24 20:20',
    title: '修正：點德文例句裡的字，名詞和形容詞不再變成動詞',
    items: [
      { text: '句子中間大寫的字會先當名詞：viele Fragen 是 die Frage（問題），不是 fragen（詢問）。Folgen、Sorgen、Stimmen 也一樣。', to: '/de/lookup?q=Frage' },
      { text: '名詞前面的形容詞不再認成同形的動詞：breite Zustimmung 是 breit（寬的），不是 breiten（拓展）。laute Musik、die leeren Flaschen 也一樣。', to: '/de/lookup?q=breit' },
      { text: '動詞當名詞用時認得出來：das Lesen 是「閱讀」，das Zahlen 是「付款」。', to: '/de/lookup?q=Lesen' },
    ],
  },
  {
    id: 47,
    date: '2026-12-24 20:10',
    title: '德文：句子本',
    items: [
      { text: '新頁面〈句子本〉：把新聞、雜誌裡寫得好的句子貼進來，連網址一起貼會自動分開；貼整段可以拆成一句一句挑。', to: '/de/quotes' },
      { text: '每句有出處小標籤，點了回到原文，並捲到那一句。電腦上可以把「＋ 句子本」拖到書籤列，選取句子按一下就收。', to: '/de/quotes' },
      { text: '抽骨架、仿寫：點掉可以換的字，剩下的就是句型；照著寫一句自己的，再一鍵複製給 Claude 批改。', to: '/de/quotes' },
      { text: '回譯：隔幾天看中文寫回德文，和原句逐字對照，標出漏掉的字、詞尾不同和位置不同。', to: '/de/quotes/review' },
      { text: '查單字和點例句時，會列出你收過的句子裡用到這個字的。句子本也會跟著 GitHub 同步，並存成 Markdown。' },
    ],
  },
  {
    id: 46,
    date: '2026-12-24 20:00',
    title: '德文：連接詞專題，jedoch、dennoch、hingegen 怎麼分',
    items: [
      { text: '新專題：容易搞混的連接詞一組一組對照，每組有一個判斷方法和例句，例如 jedoch／allerdings／dennoch／hingegen、jenseits／außerhalb／abseits。', to: '/de/topics/connectors' },
      { text: '新聞和書面德文的 223 個連接詞與介系詞全部列出，依意思分組：接第幾格、平常怎麼說、新聞裡多常見，可以整組加入單字卡。', to: '/de/topics/connectors?tab=list' },
      { text: '動詞放哪裡的對照表，同一個意思用子句、副詞、介系詞三種寫法，還有選擇題練習。', to: '/de/topics/connectors?tab=order' },
      { text: '單字查詢和例句點字也認得這些連接詞，並連到容易搞混的那一組。', to: '/de/lookup?q=jenseits' },
      { text: '修正約 70 個連接詞的重音。jedoch、infolge、inzwischen、zudem 這類字重音多半在後面，以前標成在前面。', to: '/de/lookup?q=infolge' },
    ],
  },
  {
    id: 45,
    date: '2026-12-24 19:27',
    title: '修正：網站剛更新時看不到詞頻',
    items: [
      { text: '修正網站更新後的十分鐘內，瀏覽器還在用舊的資料檔，查單字時少了「值不值得背」那一行，或把常見的字標成「少見」。', to: '/de/lookup?q=Realit%C3%A4t' },
      { text: '少數算不出詞頻的字會寫「沒有詞頻資料」，不再留空白。', to: '/de/lookup?q=entpacken' },
    ],
  },
  {
    id: 44,
    date: '2026-12-24 19:19',
    title: '德文：每個字都有例句，也會說值不值得背',
    items: [
      { text: '站上整理的 2,161 個德文字現在都有例句和中文翻譯，以前約 850 個。從這裡加的單字卡，複習時也能考例句挖空。', to: '/de/lookup?q=beantworten' },
      { text: '每個字標出「優先背、值得背、看懂就好、少見」，並寫出在新聞和日常對話裡多常用到。依據是約 2.2 萬篇 tagesschau 報導和影集字幕；工作或聊天用得到、但這兩種地方少見的字會另外說明。', to: '/de/lookup?q=Verz%C3%B6gerung' },
      { text: '新聞、職場和口語單字可以勾「值得背的排前面」。用中文或英文找德文時，每個結果也有標，方便挑一個來背。', to: '/de/vocab/news' },
      { text: '從字典查到的字，有例句的多了將近一倍，大多附中文或英文翻譯，加進單字卡時會一起帶進去。', to: '/de/lookup?q=Schuldenbremse' },
    ],
  },
  {
    id: 43,
    date: '2026-12-24 18:10',
    title: '德文：口語怎麼接話、被吞掉的字、Denglisch',
    items: [
      { text: '新專題〈口語德文〉：一百多句接話，依情境分成附和、驚訝、安慰、沒聽懂、婉拒…，每句都附前後對話，並標出對誰能說。可以先遮住回答，自己接接看。', to: '/de/topics/umgangssprache' },
      { text: '聽漏的字：haste、nix、aufm、’ne 這些縮短的字依規律整理，還有聽寫練習，把吞掉的字補回來。單字查詢也認得這些字。', to: '/de/topics/umgangssprache?tab=swallowed' },
      { text: '語氣詞 doch、mal、ja、halt、eh…：同一句話換一個字，語氣差在哪裡。兩個新專題的例句都能點字查意思。', to: '/de/topics/umgangssprache?tab=particles' },
      { text: '新聞德文換成口語：整句對照、單字對照，和課本沒教的口語文法，每條都寫了自己能不能這樣用。', to: '/de/topics/umgangssprache?tab=news' },
      { text: '新專題〈Denglisch〉：gecheckt、gelikt、recycelt 怎麼變化，英文名詞是 der、die 還是 das，假英文，以及英文直譯的說法哪些能用。', to: '/de/topics/denglisch' },
      { text: '背單字多了約 90 個口語單字，標出哪些粗、哪些只跟朋友說。', to: '/de/vocab/talk' },
      { text: '接話也查得到：打 Kein Ding、Passt schon，或中英文意思；收進單字卡時背面附上整段對話。', to: '/de/lookup?q=Kein%20Ding!' },
    ],
  },
  {
    id: 42,
    date: '2026-12-24 11:41',
    title: '例句裡的每個字都能點',
    items: [
      { text: '單字卡、複習、填空和德文單字查詢的例句，遇到不認識的字直接點：下面跳出抽屜，有意思、發音和拆解，也能順手加入單字卡。點抽屜裡的那句例句可以接著查下一個字。', to: '/de/cards' },
      { text: '德文會照句子判斷是哪個字：kündigt … an 點哪一半都是 ankündigen；站上沒整理的字改查內建字典；一個字形可能是好幾個字時，會列出「也可能是」。', to: '/de/lookup?q=ank%C3%BCndigen' },
      { text: '複習時，卡片正在考的那個字要翻出答案後才能點，不會不小心看到答案。' },
    ],
  },
  {
    id: 41,
    date: '2026-12-24 11:25',
    title: '填空：新卡也直接出題，可以要提示',
    items: [
      { text: '選了「填空」後，沒學過的新卡也會出題，不再第一次先翻卡片；會先給第一個字母和長度。不會的按「不知道，看答案」。', to: '/de/cards' },
      { text: '卡住時按「提示」，一次多給一個字母。用了提示才答對，建議評分會是「困難」。' },
    ],
  },
  {
    id: 40,
    date: '2026-12-24 11:12',
    title: '德文：更多近義詞，字典裡的字也有中文和拆解',
    items: [
      { text: '名詞也有近義詞了：查 Verzögerung 會列出 Verspätung、Verschiebung、Aufschub，再說明對應的動詞怎麼分；查動詞時也會列出同組的名詞。', to: '/de/lookup?q=Verz%C3%B6gerung' },
      { text: '近義詞專題多了五組：條件、持續、相同、幫忙、驅逐。其他字會列出「意思相近」的字，有列的字比以前多一倍以上。', to: '/de/topics/synonyms' },
      { text: '站上沒整理的字（從字典查到的）改成同一種版面，多了中文意思、德文例句和意思相近的字，加進單字卡時會先填好中文。', to: '/de/lookup?q=fl%C3%BCchten' },
      { text: '外來字也會拆：renovieren = renov＋ieren，標出同源的英文，並列出同詞根的字。', to: '/de/lookup?q=renovieren' },
    ],
  },
  {
    id: 39,
    date: '2026-12-24 11:01',
    title: '單字卡：填空作答、依主題分類',
    items: [
      { text: '複習可以改成「填空」：把字打出來，不只是翻卡片。有三種題目輪流出：例句挖空、看意思寫字、德文名詞的性與複數（das Schachspiel, Schachspiele）。不想考的可以取消勾選。', to: '/de/cards' },
      { text: '答完會標出對錯並建議評分，最後由你決定。大小寫不計較；德文的 ä 可以打 ae，冠詞和 sich 可以省略；日文的漢字可以用假名回答。' },
      { text: '單字卡可以依主題列出和複習。德文的新聞、職場單字自動帶主題（政治與選舉、求職與面試…）；其他卡片自己加，勾選多張可以一起分類。', to: '/de/cards' },
      { text: '從 Anki 匯入時，標籤可以當成主題，也能一起帶入中英文兩種意思和原文解釋；送到 Anki 時主題會變成標籤。', to: '/de/cards' },
    ],
  },
  {
    id: 38,
    date: '2026-12-24 11:01',
    title: '單字卡：從 Anki 匯入',
    items: [
      { text: '單字卡頁多了「從 Anki 匯入」。從這裡送到 Anki 的卡片會自動認出來；自己的牌組也可以，選好哪一欄是單字、哪一欄是意思就行。', to: '/ko/cards' },
      { text: '「從開著的 Anki 讀取」會連複習進度一起帶回來，接著 Anki 的間隔往下排；選 Anki 匯出的純文字檔則只有內容。', to: '/ko/cards' },
      { text: '已經有的卡片不會重複，也不會蓋掉你在這裡寫的內容；匯入後可以馬上按「↶ 復原」。' },
      { text: '卡片很多時，單字卡頁一次列 100 張，不會卡住。' },
    ],
  },
  {
    id: 37,
    date: '2026-12-24 10:28',
    title: '德文：查動詞片語，近義詞怎麼分',
    items: [
      { text: '單字查詢可以查片語：zur Verfügung stellen、sich freuen auf 這類 237 個，用德文、中文或英文（make a decision）都找得到；貼一整句，也會列出裡面用到的名詞＋動詞片語。', to: '/de/lookup?q=zur%20Verf%C3%BCgung%20stellen' },
      { text: '片語在查詢頁也能加入單字卡，新加的卡片會附例句。查一個單字時，下面會列出它常用的片語。', to: '/de/lookup?q=Entscheidung' },
      { text: '近義詞專題：verzögern、sich verspäten、verschieben 等 70 組，先講怎麼分，每個字再附用法和例句，可以整組加入單字卡。', to: '/de/topics/synonyms' },
      { text: '查詢、抽屜和單字卡背面也會列出近義詞，已經存的卡片不用重加。', to: '/de/lookup?q=verz%C3%B6gern' },
    ],
  },
  {
    id: 36,
    date: '2026-12-24 10:00',
    title: '德文查詢：用英文找德文',
    items: [
      { text: '單字查詢可以直接打英文：announce 會列出 ankündigen、verkünden，再補上字典裡的其他說法。片語也可以，例如 interest rate。', to: '/de/lookup?q=announce' },
      { text: '前面加 to 會先列動詞，加 the 會先列名詞：to support、the support。', to: '/de/lookup?q=to%20support' },
      { text: 'gift、kind 這類德文也有的字會先當德文，上面有「用英文找」可以切換；bekommen 這種長得像的會提醒不要選錯。', to: '/de/lookup?q=gift' },
    ],
  },
  {
    id: 35,
    date: '2026-12-24 09:40',
    title: '德文：每個字都有英文，詞塊標出同源的英文',
    items: [
      { text: '站上的德文單字、詞塊和動詞片語，中文旁邊都有英文意思；已經存的單字卡不用重加，匯出 Anki 也會帶著。', to: '/de/vocab/news' },
      { text: '詞塊另外標「同源」：和德文同一個來源的英文，意思不一定相同，拿來記字形。werfen 是 throw，同源的是 warp；-heit 就是 -hood。', to: '/de/lookup?q=wegwerfen' },
      { text: '長得像但意思不同的會寫 ≠，例如 bekommen 是 receive（≠ become）。', to: '/de/lookup?q=bekommen' },
    ],
  },
  {
    id: 34,
    date: '2026-12-24 09:14',
    title: '德文：每一塊都能寫記憶救星',
    items: [
      { text: '點一下拆解裡的任何一塊（右上角有 ✎），就能替它寫一句自己的聯想。寫一次，所有含這一塊的字都看得到：在 vorwerfen 替 werfen 寫的，查 Vorwurf、wegwerfen 也會出現。', to: '/de/lookup?q=vorwerfen' },
      { text: '查詢頁、單字抽屜、單字卡、複習翻到答案時和新聞、職場單字都能寫；〈前綴後綴中文意思表〉點開前綴或後綴也能寫，寫過的會直接列在表上。', to: '/de/vocab/affixes' },
      { text: '備份、GitHub 同步和匯出 Anki 都會帶著；打到一半切走 App 或關掉分頁也會存。', to: '/de/cards' },
    ],
  },
  {
    id: 33,
    date: '2026-12-24 09:04',
    title: '單字卡：記憶救星',
    items: [
      { text: '每張單字卡多了「記憶救星」：寫一句自己的聯想，複習翻到答案時會和拆解一起出現。韓文、日文、德文都能用。', to: '/de/cards' },
      { text: '加入單字卡時就能寫，也可以之後在單字卡頁、複習的答案、查詢頁或單字抽屜裡補上和修改，離開欄位就會存。', to: '/de/lookup?q=Haushaltsplanung' },
      { text: '備份、GitHub 同步和匯出 Anki 都會帶著它；在 Anki 裡排在意思下面。', to: '/de/cards' },
      { text: '修正手機上複習很長的德文字時，字和發音鈕超出卡片。', to: '/de/cards/review' },
    ],
  },
  {
    id: 32,
    date: '2026-12-24 08:29',
    title: '德文：拆新聞裡的複合詞',
    items: [
      { text: '字典沒收的複合詞也能拆了：Haushaltsplanung → Haushalt 預算＋-s-＋Planung 規劃，先看由哪些詞組成，再拆到最小的塊，並照最後一個詞標出冠詞和複數（die Haushaltsplanung）。輸入複數或變格的形式會還原。這些都標「推測」。', to: '/de/lookup?q=Haushaltsplanungen' },
      { text: 'EU-Außenminister、US-Notenbank、Sieben-Tage-Inzidenz 這類帶連字號的詞也能拆，常見的縮寫和地名附中文；縮寫的發音改成逐字母唸（EU [eːˈʔuː]）。', to: '/de/lookup?q=US-Notenbank' },
      { text: '加進單字卡時，中文欄先填好字面意思（字面：預算＋規劃），可以自己改成順的中文；卡片背面有彩色拆解。', to: '/de/lookup?q=Verteidigungsministerin' },
      { text: '內建字典從約 2.5 萬字增加到約 3.2 萬字，新增的是 tagesschau 報導裡常出現的字與地名、機構名（Regierungserklärung、EU-Kommission、Ukraine）。', to: '/de/lookup?q=Regierungserkl%C3%A4rung' },
      { text: '拆解用的中文詞義增加約 2,000 個，新聞和職場常見的詞塊大多不再顯示英文。', to: '/de/lookup?q=Personaldienstleistung' },
      { text: '修正手機上查很長的德文字時，畫面會被撐寬。', to: '/de/lookup?q=Schwangerschaftskonfliktberatung' },
    ],
  },
  {
    id: 31,
    date: '2026-12-24 05:55',
    title: '德文：字典的字也能拆解了',
    items: [
      { text: '德文拆解從站上自己整理的字擴大到字典裡的約 9,700 個字：拆法取自 Wiktionary 的詞源，一路拆到最小的塊，每塊附中文意思（少數冷門的塊是英文），例如 Zuständigkeitsbereich → zu・ständ・ig・keit・s・bereich。這些字標「字典拆解」，沒有逐字校對；字典也沒寫的才標「推測」。', to: '/de/lookup?q=Zust%C3%A4ndigkeitsbereich' },
      { text: '從字典加進單字卡的字會帶著彩色拆解，卡片列表和複習時都看得到。', to: '/de/lookup?q=Krankenwagen' },
      { text: '查 Macht、Leben、enden 這類字，不再直接跳到 machen、leben、Ende：先顯示這個字本身，另外列出它也可能是哪個字的變化形。', to: '/de/lookup?q=Macht' },
      { text: '很早就從拉丁語、古法語借進德語的字（Legende、Körper、schreiben）改標「早年借進德語的字」，不再標成德語固有詞。', to: '/de/lookup?q=Legende' },
    ],
  },
  {
    id: 30,
    date: '2026-12-24 04:36',
    title: '德文：內建字典與名詞性別預測',
    items: [
      { text: '德文有內建字典了（英文 Wiktionary，約 2.4 萬個常用詞，釋義是英文）：站上沒有拆解的字也查得到意思、名詞的性、屬格與複數（der Kater · des Katers · die Kater）、動詞三態與助動詞、n-Deklination、IPA 與詞源；不規則的變化形（Bücher、ging）會找回字典形。', to: '/de/lookup?q=Kater' },
      { text: '從字典加進單字卡的名詞一樣帶冠詞。站上有拆解的字，按「字典」展開屬格、三態、英文釋義、同一個基本動詞的前綴動詞和複合詞（Tag → Geburtstag）。', to: '/de/lookup?q=verstehen' },
      { text: '新工具〈名詞性別預測〉：輸入名詞，看後綴或複合詞最後一個詞預測 der／die／das、這條規則在字典裡實際有多準、有哪些例外，再對照字典答案。', to: '/de/tools' },
      { text: '〈名詞的性：看後綴〉的星等改用字典實測驗證：-ie 實測 98.7% 是陰性，從 ★★ 改為 ★★★；其他後綴的星等都和資料相符。', to: '/de/vocab/noun-gender' },
    ],
  },
  {
    id: 29,
    date: '2026-12-24 04:17',
    title: '德文：拆字查詢、新聞與職場單字',
    items: [
      { text: '德文「單字查詢」：輸入一個字就拆成首・根・尾，每塊附中文意思，再列出同詞根的詞族，例如 Unabhängigkeit → un・ab・häng・ig・keit。變化形（Maßnahmen、angekündigt）、中文意思（前提）和整句都能查；站上沒有的複合詞會標「推測」。', to: '/de/lookup?q=Unabhängigkeit' },
      { text: '新聞單字：393 個 Tagesschau、Deutsche Welle 這類新聞常見的 B2～C1 詞，分 13 個主題，每個字有拆解、記憶路徑、例句，並標出「可直翻／部分直翻／無法直翻」。', to: '/de/vocab/news' },
      { text: '職場單字：147 個應徵、合約、會議、信件、專案會用到的詞，格式相同。', to: '/de/vocab/work' },
      { text: '前綴後綴中文意思表：點一個前綴或後綴，列出用到它的字。', to: '/de/vocab/affixes' },
      { text: '德文單字卡加上 IPA、首・根・尾的拆解；新聞和職場單字另有記憶路徑和例句，可以整個主題一次加入。', to: '/de/cards' },
    ],
  },
  {
    id: 28,
    date: '2026-12-24 04:17',
    title: '德文：發音查詢與音變規則',
    items: [
      { text: '德文開放「發音查詢」：輸入詞或句子，看 IPA 和每一步推導（長短母音、字尾清化、ich／ach 音、r 的母音化、重音）；兩用前綴可用 | 標可分、+ 標不可分，例如 über|setzen、über+setzen。', to: '/de/lookup' },
      { text: '德文「音變規則」：10 條規則，從字母的讀法、長短母音到可分／不可分前綴與外來語的重音，例字都能點播。', to: '/de/rules' },
      { text: '德文各專題的例句和單字都能點「看發音」，單字卡也會存 IPA。' },
    ],
  },
  {
    id: 27,
    date: '2026-12-24 04:12',
    title: '德文單字卡',
    items: [
      { text: '德文可以收單字卡了：點任何單字，在抽屜按「＋ 單字卡」，和韓、日文一樣用間隔重複複習、匯出 Anki、同步。卡片正面帶冠詞或 sich（der Umzug、sich verlaufen），背面有複數、支配的格、構詞和同族的詞。', to: '/de/cards' },
      { text: '背單字和專題的每一組字都能「整組加入單字卡」：詞根矩陣的一個詞根、易混淆的一組、同一個前綴用法。已經有的會略過，加錯可以馬上復原。', to: '/de/topics/root-matrix' },
      { text: '意思不同就分開成卡：übersetzen 分可分（擺渡）和不可分（翻譯），halten für 和 halten von 各一張，zur Verfügung stellen 這類片語整個當一張。', to: '/de/topics/verb-prep' },
      { text: '德文的單字抽屜加上播放鈕，可以重聽。手機上單字卡太長時會換行，不再超出畫面。' },
    ],
  },
  {
    id: 26,
    date: '2026-12-23 12:00',
    title: '德文：名詞＋功能動詞、格的支配',
    items: [
      { text: '專題「Nomen-Verb-Verbindungen」：48 組 B2～C1 常用的名詞＋功能動詞（zur Verfügung stellen、in Betracht ziehen），依功能動詞分組，附單一動詞對照與選擇題練習。', to: '/de/topics/nvv' },
      { text: '文法「格的支配」：屬格介系詞、與格動詞、書面屬格動詞、兩格介系詞（wo／wohin）與固定格介系詞。', to: '/de/grammar/genitive-prepositions' },
    ],
  },
  {
    id: 25,
    date: '2026-12-22 12:00',
    title: '德文：動詞＋介系詞、變格表、前綴拆解器、英德對照',
    items: [
      { text: '專題「動詞＋介系詞」：190 個常用搭配依介系詞分組（sich freuen auf／über、warten auf），附易混對照、da-／wo- 複合詞與三種練習。', to: '/de/topics/verb-prep' },
      { text: '工具「前綴拆解器」：輸入動詞就拆出可分／不可分前綴、重音、三態（Stammformen）與 zu 不定式。', to: '/de/tools' },
      { text: '工具「變格表」：選名詞、冠詞與形容詞，列出四格單複數並標出帶訊號的詞尾，附詞尾填空。', to: '/de/tools' },
      { text: '文法「變格」：用訊號規則取代背 48 格，另有 n-Deklination、名詞化形容詞與屬格 -s／-es。', to: '/de/grammar/signal-rule' },
      { text: '背單字加入「用英文猜德文」（子音推移 ten → zehn、make → machen）與「德英假朋友」（bekommen ≠ become、Gift ≠ gift）。', to: '/de/vocab/from-english' },
    ],
  },
  {
    id: 24,
    date: '2026-12-22 07:20',
    title: '德文：母音交替名詞',
    items: [
      { text: '專題「母音交替名詞」：19 個強變化動詞的名詞詞族（ziehen → Zug → Anzug、Bezug、Umzug），73 組名詞和同前綴動詞的對照，標出意思已經分開的（Zufall 巧合 ≠ zufallen），附猜詞練習。', to: '/de/topics/ablaut' },
      { text: '「詞根矩陣」每個詞根加上一列名詞，並改成預設收合，手機上不用再滑很久；搜尋時會自動展開找到的詞根。', to: '/de/topics/root-matrix' },
    ],
  },
  {
    id: 23,
    date: '2026-12-20 23:20',
    title: '德文：前綴、詞根、易混動詞、後綴',
    items: [
      { text: '背單字加入不可分前綴（be-／er-／ver-／ent-／zer-…）的意義地圖，以及可分前綴的意義延伸。', to: '/de/vocab/inseparable' },
      { text: '背單字加入後綴：看字尾判斷詞類與名詞的性、形容詞後綴辨析（-lich／-isch／-ig…）、動詞化。', to: '/de/vocab/noun-gender' },
      { text: '專題「詞根矩陣」：30 個常用詞根各配上不同前綴，一次看整個詞族。', to: '/de/topics/root-matrix' },
      { text: '專題「易混淆動詞」：erhalten／behalten／enthalten 這類組別，附填空練習。', to: '/de/topics/confusables' },
      { text: '專題「兩用前綴」：über-／um-／durch-／unter- 可分與不可分時意思和重音的差別。', to: '/de/topics/two-way' },
    ],
  },
  {
    id: 22,
    date: '2026-12-20 22:53',
    title: '德文區開始規劃',
    items: [
      { text: '語言選單加入德文（規劃中）：之後從 B2 最容易混的地方做起，包括 be-／er-／ver- 等前綴、同詞根的動詞家族、名詞的性與形容詞變格。', to: '/de' },
    ],
  },
  {
    id: 21,
    date: '2026-12-20 22:01',
    title: '清音・濁音・半濁音差在哪',
    items: [
      { text: '〈假名怎麼記〉新增「清音・濁音・半濁音」分頁：清濁差在聲帶振動、半濁音 ぱ 其實是清音、は行為什麼有 h b p 三種音（一本 いっぽん／二本 にほん／三本 さんぼん），以及台灣人怎麼分 ぱ 和 ば（附 パス／バス 等對比）。', to: '/ja/topics/kana-memo?tab=voicing' },
    ],
  },
  {
    id: 20,
    date: '2026-12-20 21:50',
    title: '日文字母改成五十音表',
    items: [
      { text: '假名照五十音表排：橫列是「行」（同一個子音）、直欄是「段」（同一個母音），や行、わ行留空格；濁音、半濁音、拗音、外來音也各自排成表。', to: '/ja/letters' },
      { text: '不照「子音＋母音」規則唸的假名，羅馬字標紅（し shi、ち chi、つ tsu、ふ fu、じ・ぢ ji、づ zu），每張表上方附一兩句怎麼看。', to: '/ja/letters' },
    ],
  },
  {
    id: 19,
    date: '2026-12-18 06:55',
    title: '查詢與單字卡標出詞性',
    items: [
      { text: '發音查詢的字典區在字典形下方標出詞性（名詞、動詞、形容詞、副詞…；日文分い形容詞／な形容詞），一個詞有多種詞性時全部列出。', to: '/ko/lookup?q=학교에서' },
      { text: '單字卡清單和複習頁的正面都會顯示詞性；之前加的卡片會在打開單字卡頁時自動補上。匯出到 Anki 時，詞性放在意思前面，例如〔名詞〕學校。', to: '/ko/cards' },
    ],
  },
  {
    id: 18,
    date: '2026-12-18 06:35',
    title: '單字卡直接在網站上複習',
    items: [
      { text: '單字卡頁多了「開始複習」：用跟 Anki 一樣的間隔重複排程（重來／困難／良好／簡單），先看單字和例句，按空白鍵翻答案，再按 1–4 回答；按鈕上會標出下次什麼時候再出現。不用另外開 Anki。', to: '/ko/cards/review' },
      { text: '每張卡片標出狀態（新卡、學習中、今天複習、哪天複習），可以設定每日新卡數、把選取的卡片重設成新卡。複習進度跟著卡片存，設定同步後換瀏覽器也接得上。', to: '/ko/cards' },
      { text: '「送到 Anki」和「下載 Anki TSV」都還在，想用 Anki 的照舊匯出即可。', to: '/ko/cards' },
    ],
  },
  {
    id: 17,
    date: '2026-12-18 06:25',
    title: '專題頁變短：收合詞條、分頁籤',
    items: [
      { text: '詞條很多的專題（同形異義詞、成語、填充詞、疊字、擬聲擬態語、文法比較、表記）改成預設只列詞、意思與標籤，點「例句與說明」才展開；清單上方有「全部展開」，用瀏覽器搜尋（Ctrl+F）也會自動打開找到的詞條。', to: '/ko/topics/false-friends' },
      { text: '內容多的專題拆成分頁籤（日韓發音比較、擬聲擬態語、填充詞、疊字、敬語、外來語、表記、假名怎麼記），例如敬語分成「三種敬語與判斷器／動詞表與公式／四級對照與常見錯誤」；分頁會記在網址上，可以直接分享某一頁。', to: '/ja/topics/keigo' },
    ],
  },
  {
    id: 16,
    date: '2026-12-18 01:18',
    title: '日文斷詞、字典與 J-pop 歌詞',
    items: [
      { text: '日文查詢可以直接輸入漢字：第一次會下載斷詞字典（約 20 MB），之後自動推測讀音（飲んでいます → のんでいます），句子列出「逐詞查詢」。', to: '/ja/lookup?q=私は毎朝コーヒーを飲みます' },
      { text: '日文詞源：內建 JMdict 常用詞約 3.8 萬，列出讀音、英文釋義、和語／漢語／外來語（コーヒー ← 英語 coffee），每個漢字的音讀與韓國漢字音（学（學） がっ／학），漢語詞連到對應的韓文漢字詞（学校 ↔ 학교）。', to: '/ja/lookup?q=学校' },
      { text: '日文歌詞：搜 J-pop 或貼上歌詞，漢字上標振假名，點文節（君の、呼んでいた）看原形、活用拆解與文法頁，意思依整行判斷；整行讀音、句中文法、這首歌的單字都有。', to: '/ja/lyrics' },
      { text: '日文單字卡：漢字詞自動帶斷詞推測的讀音，歌詞的那一行當例句。' },
    ],
  },
  {
    id: 15,
    date: '2026-12-18 00:55',
    title: '假名字源、三種文字分工、日韓文法與發音比較',
    items: [
      { text: '日文專題〈假名怎麼記〉：46 組平片假名的字源（安→あ、阿→ア），標出同源／異源，15 組易混淆字形（シ／ツ、ソ／ン…）與 5 步學習順序。', to: '/ja/topics/kana-memo' },
      { text: '日文專題〈平假名・片假名・漢字的使用時機〉：一句話看三種文字分工，22 條選字時機、日本國字（働、峠、込）與和製漢語附韓語對照。', to: '/ja/topics/scripts' },
      { text: '新共用專題〈日韓文法比較〉：32 組，分可以直接套用、形似但會套錯、各自獨有，每組連到兩邊的文法點。', to: '/ja/topics/grammar-compare' },
      { text: '新共用專題〈日韓發音比較〉：24 個發音對照點（促音 vs 緊音化、清濁 vs 平激緊…），加上韓文收音 → 日文音讀的對應表（ㄱ↔く・き、ㄹ↔つ・ち、ㅂ↔う）與猜讀練習。', to: '/ko/topics/sound-compare' },
    ],
  },
  {
    id: 14,
    date: '2026-12-18 00:34',
    title: '日文單字卡、漢字音清單',
    items: [
      { text: '日文也有單字卡了：發音查詢頁、單字抽屜、筆記本的日文單字都能「＋ 加入單字卡」，一樣可以匯出到 Anki。', to: '/ja/cards' },
      { text: '漢字詞先點音調區的讀音（学校 → がっこう），卡片就會帶讀音；從 vid-translate 點過來的句子與出處也會一起存。', to: '/ja/lookup?q=学校' },
      { text: '韓文「是不是漢字詞」檢查器改用完整的漢字音清單（489 個音節）比對，能抓到 메다、뭐 這類舊規則漏掉的固有語；可以展開看全部清單。', to: '/ko/vocab/is-it-sino' },
      { text: '背單字〈先判斷：是不是漢字詞？〉補上 ㅢ ㅖ ㅙ ㅞ ㅔ 只有哪幾個漢字音，以及寫漢字詞時怎麼用這些規律避免拼錯（ㅐ／ㅔ、ㅔ／ㅖ、의／으、사이시옷 六個詞）。', to: '/ko/vocab/is-it-sino' },
    ],
  },
  {
    id: 13,
    date: '2026-12-17 19:27',
    title: '日文音調（アクセント）',
    items: [
      { text: '日文發音查詢多了「音調（東京）」：輸入單詞就列出每一拍的高低、接助詞 が 時降不降，以及平板／頭高／中高／尾高與下降位置；同音異調的詞並列比較（はし：箸 [1]、橋 [2]、端 [0]）。資料取自 UniDic，約 4 萬詞。', to: '/ja/lookup?q=はし' },
      { text: '輸入漢字的單詞也查得到音調與讀音（学校 → がっこう [0]）；長音寫成 ー 也找得到（とーきょー）。', to: '/ja/lookup?q=学校' },
      { text: '點日文詞打開的單字抽屜也會顯示音調。' },
      { text: '日文規則新增〈音調〉：四種型的圖解、助詞跟著的高低（端が／橋が）、音高不是重音、字典之間的差異與關西的不同。', to: '/ja/rules/accent' },
      { text: '發音查詢讀得懂 デュ・テュ・フュ・ヴュ（プロデューサー、フュージョン）。', to: '/ja/lookup?q=プロデューサー' },
    ],
  },
  {
    id: 12,
    date: '2026-12-17 19:26',
    title: '外來語與日韓同形異義漢字詞',
    items: [
      { text: '日文專題〈外來語與和製英語〉：12 條英語 → 片假名轉寫規則、10 個常見縮略詞（スマホ、コンビニ）、30 個和製英語附英語原說法與韓語對照（サラリーマン ↔ 샐러리맨），以及看片假名猜英文的練習。', to: '/ja/topics/loanwords' },
      { text: '日韓共用專題〈日韓同形異義漢字詞〉：56 組，同形異義（工夫、大丈夫、愛人）、部分重疊（気分、適当）、同義不同詞（勉強／공부），以及日韓相同但中文不同的地雷（新聞、汽車）。韓文、日文兩邊都看得到。', to: '/ja/topics/false-friends' },
    ],
  },
  {
    id: 11,
    date: '2026-12-17 19:00',
    title: '日文字母例字、工具與三個專題',
    items: [
      { text: '日文字母頁補完：濁音・半濁音、拗音、片假名外來音、特殊拍（っ ん ー），點一個假名就列出詞首／詞中例字與清濁、長短音、促音的對比組；ん 依實際讀音 [m] [n] [ŋ] [ɴ] 分組。', to: '/ja/letters/ん' },
      { text: '日文工具：動詞・形容詞活用表（18 種活用形，附韓語對應）與 は／が 選擇器（21 題情境題）。', to: '/ja/tools' },
      { text: '日文專題〈敬語〉：尊敬語・謙讓語・丁寧語、特殊敬語動詞表、內外（ウチ・ソト）情境判斷器，對照韓文的敬語。', to: '/ja/topics/keigo' },
      { text: '日文專題〈擬聲擬態語〉：56 個高頻詞，清濁對比（ころころ／ごろごろ）與韓語陰陽母音對照。', to: '/ja/topics/onomatopoeia' },
      { text: '日文專題〈口語填充詞與附和〉：えっと、なんか、やっぱ、ていうか、相槌與「そ-」連接詞家族。', to: '/ja/topics/fillers' },
      { text: '更新紀錄加上時間（台灣時間）。', to: '/guide/changelog' },
    ],
  },
  {
    id: 10,
    date: '2026-12-17 18:36',
    title: '日文發音查詢與文法',
    items: [
      { text: '日文文法 35 點（N5～N3），每點附韓語對照：は／が ↔ 은/는・이/가、〜ている ↔ -고 있다／-아 있다、授受動詞、四種條件句。', to: '/ja/grammar' },
      { text: '日文有發音查詢了：輸入假名，看實際讀音、國際音標、羅馬字與每一步音變（助詞 は→わ、長音、ん 的同化、促音、母音無聲化）。', to: '/ja/lookup?q=わたしは がくせいです' },
      { text: '日文音變規則 7 條：ん 在 さんぽ／てんき／ほんや 為什麼唸法不同、です 為什麼聽起來像 des。', to: '/ja/rules/hatsuon' },
    ],
  },
  {
    id: 9,
    date: '2026-12-17 17:54',
    title: '查詢頁的原形與點字一致',
    items: [
      { text: '查詢頁判斷的原形改成和點字抽屜、單字卡相同（사랑했어 → 사랑하다，不再是 사랑）。', to: '/ko/lookup?q=사랑했어' },
      { text: '方言頁慶尚道 -나／-노 問句的例句也能「看發音」。', to: '/ko/topics/dialects' },
    ],
  },
  {
    id: 8,
    date: '2026-12-17 17:49',
    title: '日本方言',
    items: [
      { text: '日文專題：日本方言，附可點的九區互動地圖（北海道到沖繩），東西對立、東京 vs 關西音調、同句九區對照與方言假朋友。', to: '/ja/topics/dialects' },
    ],
  },
  {
    id: 7,
    date: '2026-12-17 08:43',
    title: '使用說明與更新紀錄',
    items: [
      { text: '新增這一頁：快速開始、各頁怎麼用、資料與同步、更新紀錄。', to: '/guide' },
      { text: '有新的更新時，頁首「？說明」旁會出現一個小點，看過更新紀錄就消失。' },
    ],
  },
  {
    id: 6,
    date: '2026-12-17',
    title: '同步、深色模式、歌詞解釋',
    items: [
      { text: '☁︎ 同步：筆記本、單字卡、歌詞（含逐行筆記）存進自己的私人 GitHub repo，各裝置共用。', to: '/sync' },
      { text: '頁首 ☾／☀︎ 切換深淺色；雙擊恢復跟隨系統。' },
      { text: '歌詞裡字典沒收的詞：名詞改顯示漢字（배경 → 背景），動詞用詞尾反推原形並標為推測。', to: '/ko/lyrics' },
      { text: '-(으)ㄹ 後的 게／지／까 緊音化（할게 [할께]、올지 [올찌]）。', to: '/ko/lookup?q=할게' },
      { text: '日文背單字：用中文猜音讀（ㄠ ㄤ ㄨㄥ → おう、-k → く／き…）。', to: '/ja/vocab' },
    ],
  },
  {
    id: 5,
    date: '2026-12-16',
    title: '專題：方言、敬語、填充詞、疊字',
    items: [
      { text: '南韓方言，附可點的六區互動地圖。', to: '/ko/topics/dialects' },
      { text: '半語與敬語使用時機：情境判斷器、四種語體對照。', to: '/ko/topics/speech-levels' },
      { text: '口語填充詞與連接詞（근데、그니까、막、약간…）。', to: '/ko/topics/fillers' },
      { text: '疊字形容詞與擬態詞（바삭바삭하다、쫄깃쫄깃하다…）。', to: '/ko/topics/reduplicated' },
      { text: '漢字音表格每格都能點聽：台語用教育部真人音檔，中古音用 eSpeak-NG 模擬；附音標速查表。', to: '/ko/topics/sino-korean' },
    ],
  },
  {
    id: 4,
    date: '2026-12-16',
    title: '日文預覽與中日韓成語',
    items: [
      { text: '日文專題：漢字音讀（吳音・漢音・唐音）。', to: '/ja/topics/kanji-on' },
      { text: '中日韓四字成語：46 個，分通用／字面不同／意思不同／某國特有。', to: '/ko/topics/idioms' },
    ],
  },
  {
    id: 3,
    date: '2026-12-16',
    title: '歌詞、背單字、筆記本',
    items: [
      { text: '歌詞：搜尋 LRCLIB 或貼上歌詞，每個詞都能點，看原形、詞尾、發音與文法。', to: '/ko/lyrics' },
      { text: '背單字（漢字詞速記）：注音 → 韓文的對應規則、字族、假朋友、練習。', to: '/ko/vocab' },
      { text: '📒 筆記本：收 vid-translate 存過來的教材，可用標籤篩選、匯出 Markdown。', to: '/notebook' },
    ],
  },
  {
    id: 2,
    date: '2026-12-16',
    title: '專題、詞源、單字卡、語音選擇',
    items: [
      { text: '專題：南北韓差異、韓語發音史、漢字音與中古漢語。', to: '/ko/topics' },
      { text: '查詢頁顯示詞源與聯想詞（漢字、外來語原文、含同一個漢字的詞）。', to: '/ko/lookup?q=학교' },
      { text: 'Anki 單字卡：下載 TSV 或透過 AnkiConnect 一鍵送進 Anki。', to: '/ko/cards' },
      { text: '頁首可選語音，並自動挑比較自然的系統語音。' },
    ],
  },
  {
    id: 1,
    date: '2026-12-16',
    title: 'Sound Atlas 上線',
    items: [
      { text: '韓文：40 個字母＋雙收音、音變規則、發音查詢（附推導過程）、文法、助詞選擇器。', to: '/ko' },
    ],
  },
];

export const latestChangeId = Math.max(...changelog.map((c) => c.id));

const SEEN_KEY = 'sound-atlas:changelog-seen';
export const SEEN_EVENT = 'sound-atlas:changelog-seen';

export function seenChangeId(): number {
  try {
    return Number(localStorage.getItem(SEEN_KEY)) || 0;
  } catch {
    return 0;
  }
}

export function markChangesSeen() {
  try {
    if (seenChangeId() >= latestChangeId) return;
    localStorage.setItem(SEEN_KEY, String(latestChangeId));
    window.dispatchEvent(new Event(SEEN_EVENT));
  } catch {
    /* storage unavailable: the dot just stays */
  }
}

/** True until the visitor opens the change log after the newest entry. */
export function useHasNewChanges() {
  const [seen, set] = useState(seenChangeId);
  useEffect(() => {
    const on = () => set(seenChangeId());
    window.addEventListener(SEEN_EVENT, on);
    return () => window.removeEventListener(SEEN_EVENT, on);
  }, []);
  return seen < latestChangeId;
}
