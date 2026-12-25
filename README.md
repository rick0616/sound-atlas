# Sound Atlas

韓文、日文、德文學習網站，介面是繁體中文：<https://rick0616.github.io/sound-atlas/>

- **韓文**：字母、音變規則、發音查詢、用中文猜漢字詞、文法、歌詞。
- **日文**：假名、發音與東京式音調、用中文猜音讀、文法與活用、歌詞；句子自動斷詞、標讀音。
- **德文**（B2 以上）：把單字拆成首・根・尾來記，分清相近的字、連接詞與口語說法，也能收藏讀到的句子。

三種語言都有單字卡（間隔重複、填空、匯出到 Anki）。資料存在瀏覽器，也可以用自己的 GitHub repo 在各裝置間同步。

目錄：[功能](#功能)・[開發](#開發)・[架構](#架構)・[資料來源](#資料來源)・[已知限制](#已知限制)・[規劃文件](#規劃文件)

## 功能

### 韓文

- **字母**：40 個字母（14 基本子音、5 雙子音、10 基本母音、11 複合母音）＋ 11 個雙收音。點一個字母，就列出它在「詞首初聲／詞中初聲／收音／雙收音」的例字，以及平音‧緊音‧送氣音等對比組。
- **發音查詢**：輸入任何詞或句子 → `[實際發音]`、羅馬字（依發音）、推導過程（例如 읽는다 → 겹받침 → 익는다 → 비음화 → 잉는다）。
- **音變規則**：連音、收音代表音、雙收音、ㅎ 脫落、激音化、緊音化、鼻音化、ㄹ 鼻音化、流音化、顎化、ㄴ 添加、母音、사이시옷、ㅎ 弱化。每條附說明、表格、可點的例字。
- **詞源與聯想詞**：查詢頁會猜出字典形（학교에서 → 학교、먹었어요 → 먹다），顯示漢字詞的漢字與每個字的訓音（學 배울 학）、外來語的原文（컴퓨터 ← 英語 computer、빵 ← 日語 パン）、固有語標記，以及含同一個漢字的常用詞、同義／衍生詞。漢字資料離線內建（libhangul），外來語與英文釋義即時查 Wiktionary。
- **背單字（漢字詞速記）**：用中文猜韓文。注音韻母 → 韓文母音（ㄠ→ㅗ、ㄡ→ㅜ、ㄨ→ㅗ、ㄧㄥ→ㅕ…，附 ★ 可靠度與例外）、收音（ㄥ→ㅇ、台語 -m/-k/-t/-p → ㅁ/ㄱ/ㄹ/ㅂ）、聲母（ㄉㄊ＋ㄧ→ㅈㅊ、ㄖ→ㅇ…）、頭音法則、字族、假朋友；附「是不是漢字詞」檢查器與看漢字猜韓文的練習。
- **文法**：24 個 TOPIK I～II 文法點，例句可播放並一鍵看整句發音。
- **歌詞**：搜尋 [LRCLIB](https://lrclib.net)（免費開放歌詞庫）或貼上 K-pop 歌詞。每個詞可點：播放、原形＋詞尾／助詞拆解（사랑했어 → 사랑하다 + -았/었어）、發音，並把那一行當例句帶進單字抽屜。每行可看實際發音、羅馬拼音、用到的文法（보고 싶어 → -고 싶다）、Papago／Google 翻譯，還能寫自己的翻譯筆記。歌詞不隨網站發布，由使用者的瀏覽器抓取並只存在本機 localStorage；設定 GitHub 同步後，也會存進你自己的私人 repo。
- **工具**：助詞選擇器（은/는、이/가、을/를、(으)로…）。
- **專題**：
  - 南北韓差異：頭音法則（附北→南轉換器）、사이시옷、-여／-어、字母名稱與順序、外來語、詞彙。
  - 韓語發音史：訓民正音、消失的字母、中世聲調，以及 ㅂ／ㅅ 不規則、햅쌀、암탉 等「化石」。
  - 漢字音與中古漢語：韓／日／台語文讀／華／粵對照表（Baxter 擬音）、對應規律、訓民正音聲母與三十六字母、查字連結。表中每種讀音都能點聽（台語用教育部辭典真人音檔，中古音用漢火擬音預先合成的音檔，缺語音時用 eSpeak-NG 模擬），附 Baxter／台羅／粵拼音標速查表。
  - 中日韓四字成語：46 個成語，分三國通用／字面不同／意思不同／某國特有，附逐字韓日讀音（韓、日兩邊都看得到）。
  - 口語填充詞與連接詞：49 個日常高頻填充詞、連接詞與附和反應（근데、그니까、막、약간、있잖아…），附口語縮約、「그-」連接詞家族、疊用例句與實際發音。
  - 半語與敬語使用時機：情境判斷器、四種語體（합쇼체／해요체／반말／해라체）同句對照、敬語詞彙與助詞（드시다、주무시다、계시다、께서）、換半語（말 놓기）的說法與常見地雷。
  - 疊字形容詞與擬態詞：45 個高頻疊字（바삭바삭하다、쫄깃쫄깃하다、촉촉하다、울퉁불퉁하다、싱숭생숭하다…），附母音陰陽與子音強弱對比、AA／ABAB／ABCB 結構篩選、顏色疊字與 -하다 省略規則。
  - 日韓同形異義漢字詞：56 組，同形異義（工夫、大丈夫、愛人）、部分重疊、同義不同詞（勉強／공부），以及日韓相同但中文不同的地雷（新聞、汽車）；韓文、日文兩邊都看得到。
  - 日韓文法比較：32 組，分可以直接套用、形似但會套錯、日文獨有、韓文獨有，每組連到兩邊的文法點（韓文、日文兩邊都看得到）。
  - 日韓發音比較：24 個對照點（閃音、促音 vs 緊音化、清濁 vs 平激緊、ㅓ／ㅗ…），以及韓文收音 → 日文音讀對應表（ㄱ↔く・き、ㄹ↔つ・ち、ㅂ↔う、ㅇ↔う・い）與猜讀練習（兩邊都看得到）。
  - 南韓方言：可點擊的六區互動地圖，首爾、慶尚、全羅、忠清、江原、濟州的聲調、慶尚道 -나／-노 疑問分工、招牌語尾（-유、-잉、-마씸）、同句六區對照與方言假朋友。

### 日文

- **字母**：清音、濁音、半濁音、拗音、片假名外來音、特殊拍（っ ん ー），照五十音表排成「行 × 段」，不照子音＋母音規則唸的假名（し shi、つ tsu、ぢ ji…）羅馬字標紅；點一個假名列出詞首／詞中例字與清濁、長短音、促音對比組，っ ん ー 依實際讀音分組（例字表 377 詞，讀音由發音引擎檢查）。
- **發音查詢**：輸入假名 → 實際讀音（助詞 は→わ、長音 とうきょう → とーきょー）、國際音標（ん 的同化 さんぽ [sampo]／てんき [teŋkʲi]／ほんや [hoɰ̃ja]、促音、母音無聲化 です [desɯ̥]）、依發音的平文式羅馬字與推導步驟；附 8 條音變規則頁。輸入漢字時會先下載斷詞字典（約 20 MB，只下載一次）推測讀音，句子另列「逐詞查詢」。
- **音調（アクセント）**：查詢單詞時列出東京式音調（約 4 萬詞，取自 UniDic）：每一拍的高低與接助詞 が 的高低、平板／頭高／中高／尾高與下降位置 [數字]；同音異調的詞並列（はし：箸 [1]／橋 [2]／端 [0]），輸入漢字的單詞也查得到（学校 → がっこう [0]）。單字抽屜也顯示；規則頁〈音調〉有四種型的圖解。複合詞、活用形與句子的音調變化尚未處理。
- **斷詞、字典與歌詞**：用 [kuromoji.js](https://github.com/takuyaa/kuromoji.js) 斷詞（字典約 18 MB，只在需要時下載），可點的單位是文節（私は、飲んでいます），拆成詞幹＋活用＋助詞並連到文法頁（〜ている、〜てもいい…）。內建 JMdict 常用詞約 3.8 萬：讀音、英文釋義、和語／漢語／外來語（コーヒー ← 英語 coffee、和製英語另外標出）、每個漢字的音讀與韓國漢字音（学（學） がっ／학），漢語詞連到對應的韓文漢字詞（学校 ↔ 학교）。歌詞頁可搜 J-pop：漢字上標振假名、每個文節下方列出意思（依整行判斷，ここにいたい 的 いたい 是 いる＋たい）、整行讀音與文法。
- **背單字（音讀速記）**：用中文猜音讀。注音韻母 → 音讀（ㄠ ㄤ ㄨㄥ → おう、ㄢ → あん、ㄧㄢ → えん、ㄧㄥ → えい…）、收音（-ng → 長音、-k → く/き、-t → つ/ち、-p → 長音）、聲母（ㄏ → か行、ㄅㄆㄈ → は行、台語 g- → が行）、促音／半濁音／連濁、字族、假朋友；附「音讀還是訓讀」檢查器與看漢字猜讀音的練習。
- **文法與工具**：N5～N3 文法 35 點，每點附韓語對照；動詞・形容詞活用表（18 種活用形）與 は／が 選擇器。
- **專題**：
  - 漢字音讀（吳音・漢音・唐音），對照中古漢語與韓國漢字音、韻尾演變、韓語 → 日語猜讀規則。
  - 敬語：尊敬語・謙讓語・丁寧語、特殊敬語動詞表、內外（ウチ・ソト）情境判斷器與常見錯誤，對照韓文〈半語與敬語〉。
  - 擬聲擬態語（オノマトペ）：56 個高頻詞、清濁對比（ころころ／ごろごろ）、構詞篩選與韓語陰陽母音對照。
  - 口語填充詞與附和：50 個填充詞、連接詞與相槌，口語縮約、「そ-」家族表、對上司能不能用。
  - 外來語與和製英語：12 條英語 → 片假名轉寫規則、10 個常見縮略詞（スマホ、コンビニ）、30 個和製英語附英語原說法與韓語對照（サラリーマン ↔ 샐러리맨），以及看片假名猜英文練習。
  - 日韓同形異義漢字詞、日韓文法比較、日韓發音比較（與韓文共用）。
  - 假名怎麼記：46 組平片假名字源（同源／異源）、15 組易混淆字形、5 步學習順序，以及清音・濁音・半濁音的差別（半濁音 ぱ 其實是清音、は行的 h b p、台灣人怎麼分 ぱ／ば）。
  - 平假名・片假名・漢字的使用時機：三種文字分工、22 條選字時機、日本國字與和製漢語（附韓語對照）。
  - 日本方言：可點擊的九區互動地圖（北海道到沖繩，沖繩放大框），各區音調類型、招牌語尾（〜べ、〜へん、〜じゃけえ、〜ばい）、代表句與常用詞；東西對立（だ／や・ない／ん・いる／おる）、東京 vs 關西音調（箸／橋）、同句九區對照與方言假朋友。地圖由 Natural Earth（公有領域）的縣界合併簡化而成。

### 德文

給 B2 以上的學習者，重點是單字的結構和相近字的差別，不是從頭學發音。

- **單字查詢**：把字拆成首・根・尾，附中英文意思、同源的英文、詞族、近義詞、例句，以及值不值得背（依新聞和字幕的出現頻率）。變化形、片語、中文意思、英文意思、整句都能查。
  - 站上沒有的字用內建字典（約 3.2 萬詞）補上，列出性、屬格與複數、動詞三態、詞源與複合詞。
  - 拆法的來源會標出來：「字典拆解」依字典詞源，「外來字」切成詞根＋字尾，「推測」是用字典裡的詞去拆，例如 Haushaltsplanung、US-Notenbank。
- **發音**：把拼字轉成 IPA 與重音，列出推導步驟，附 10 條發音規則。
- **背單字**：新聞單字 393 個、職場單字 147 個、口語單字 90 個，都附拆解、記憶路徑與例句；另有前綴後綴中文意思表、前綴的用法、後綴與名詞的性、用英文猜德文。每個字都能收進單字卡，也能整組加入。
- **文法**：13 點，講變格與格的支配。
- **工具**：前綴拆解器、變格表、名詞性別預測（用字典實測每條後綴規則有多準）。
- **專題**：
  - 複合名詞什麼時候加 s：Arbeitsplatz 有、Haustür 沒有；照順序問 8 題判斷，可以查任何一個字，另有例外、陷阱與練習。
  - 連接詞：223 個書面與新聞用的連接詞與介系詞；容易搞混的對照（jedoch／dennoch／hingegen）、da- 和 wo- 成對的字（deshalb／weshalb、dabei／wobei，附英文 thereby／whereby）、動詞放哪裡與練習。
  - 口語德文：依情境分組的接話、語氣詞（doch、mal、halt）、縮短的字（haste、aufm）、新聞句改口語與練習。
  - Denglisch：gecheckt、recycelt 怎麼變化，外來名詞的性，Handy、Beamer 這類假英文。
  - 詞根矩陣：30 個詞根配前綴動詞，可依詞根或前綴看。
  - 易混淆動詞 44 組、近義詞 75 組（verzögern／sich verspäten，附對應的名詞），每組說明怎麼分。
  - 兩用前綴與重音（übersetzen 的兩種唸法、兩個意思）、母音交替名詞（ziehen → Zug → Anzug）。
  - 動詞＋介系詞、Nomen-Verb-Verbindungen（eine Entscheidung treffen）。
- **句子本**（`#/de/quotes`）：把讀到的好句子連同網址貼進來。
  - 可以點回原文那一句；同一篇文章的句子收成一組。收下一句時，網址和文章名會沿用上一句的。
  - 標出是為了哪個單字、搭配、連接詞或文法收這句，列表和複習時一眼就看得到。
  - 標出能換掉的字，剩下的就是骨架，拿來仿寫；也能看中文寫回德文，再跟原句逐字比對。
  - 查單字時會列出你收過、有這個字的句子。
  - 其他工具可以用 `#/de/quotes?text=<句子>&url=<網址>&title=<文章名>` 帶進來。

### 三種語言共用

- **點字查詢**：網站上任何單字都能點；歌詞、單字卡和德文例句裡的每個字也能點。點了會播放發音（德文單字與日文常用字優先用真人錄音，其餘用瀏覽器 TTS；德文句子與韓文可以改用下載的 AI 語音）、打開抽屜顯示意思與發音，並附外部連結（YouGlish、Forvo，以及 Naver、Jisho、DWDS、Duden 等該語言的字典）。
- **單字卡**：查詢頁或單字抽屜按「＋ 加入單字卡」，卡片含發音、意思、詞源、聯想詞、原句與翻譯，還有自己寫的「記憶救星」。德文的每一塊（zer-、werfen、-ung）也能各寫一句，所有含這塊的字共用。
  - **複習**：間隔重複，除了翻卡片也能打字作答：例句挖空、看意思寫字、德文名詞的性與複數。可以自己加主題，只複習一個主題；德文從句子本存進來的字會自動依文章分組，也能只複習一篇。
  - **Anki**：下載 TSV，或用 AnkiConnect 一鍵送進 Anki；也能從 Anki 匯入純文字筆記或整個牌組，連複習進度一起帶回來。
  - 日文漢字詞用斷詞推測讀音，也可以用 `r=<讀音>` 指定（`#/ja/lookup?q=学校&r=がっこう`）。
- **筆記本**：vid-translate 的教材（單字、文法、摘要、章節）按「存到 Sound Atlas」就存進來。自動加 #語言 #程度 #來源 標籤，可再加自己的標籤，用標籤（全部符合）加文字搜尋篩選；單字可點去看發音與詞源、加入單字卡；每則或篩選結果可匯出 Markdown（YAML front matter 含 tags，Obsidian 可用）。資料存在瀏覽器，可備份／匯入 JSON。
- **GitHub 同步**：頁首「☁︎ 同步」設定一個私人 repo 和 fine-grained token（只給該 repo 的 Contents 讀寫），筆記本、單字卡、句子本與歌詞就會在各瀏覽器、裝置間同步：`data/notebook.json`、`data/cards.json`、`data/songs.json`、`data/pieces.json`（詞塊的記憶救星）、`data/quotes.json`（句子本），每則筆記另存 `notes/<語言>/*.md`，每首歌（含逐行筆記）另存 `notes/歌詞/*.md`，句子本一種語言一個檔（`notes/句子/德文.md`）。較新的修改優先，刪除會同步；打開網站、切回分頁、修改後約 20 秒、離開分頁時自動同步。
- **離線使用**：有網路時打開過一次，之後沒有網路也能打開網站、複習單字卡和句子；也能裝到手機主畫面。字典只存有單字卡或句子的語言，單字卡頁會寫存好了沒。
- **使用說明與更新紀錄**：頁首「？說明」（`#/guide`）分四頁：快速開始、各頁怎麼用、資料與同步、更新紀錄。有新的更新時「？說明」旁會出現小點，看過更新紀錄就消失。
- **與 vid-translate 連動**：vid-translate 的韓文原文字幕可以直接點詞，跳到這裡的查詢頁（帶著整句、翻譯、影片時間）。網址格式：`#/ko/lookup?q=<詞>&ctx=<原句>&tr=<翻譯>&src=<出處>`，其他工具也能用。日文用 `#/ja/lookup`，漢字詞再加 `&r=<平假名讀音>`（vid-translate 那邊要把日文字幕也做成可點才會用到）。

## 開發

需要 Node 22（跟 GitHub Actions 用的版本相同）。

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # 全部測試（vitest）：發音引擎、資料格式、每一頁能不能顯示
npm run build    # 型別檢查，再輸出到 dist/
```

加了使用者看得到的新功能時，在 `src/core/changelog.ts` 最上面加一筆（`id` 遞增，`date` 寫上線的台灣時間 `YYYY-MM-DD HH:mm`，一行一個功能，可附站內連結）；只是重構或內部修正就不用加。若操作方式有變，也順手改 `src/pages/Guide.tsx`。

每個 PR 都會跑測試和 build。推到 `main` 後，GitHub Actions 再部署到 GitHub Pages（repo Settings → Pages → Source 選「GitHub Actions」）。

## 架構

```
src/
  core/
    types.ts          LanguageModule 介面：所有語言共用的契約
    registry.ts       註冊語言（新增語言只改這裡）
    tts.ts            播放發音：有真人錄音的單字放錄音，其餘用選好的語音（Web Speech API 或 Piper）
    recordings.ts     單字的真人錄音：德文（Wikimedia Commons）、日文（Tofugu／WaniKani）
    piper/            AI 語音（德文 Thorsten 與 Kerstin、韓文 KSS）：voices.ts 語音清單，voice.ts 下載、保存與播放，worker.ts 合成，phonemes.ts 把文字變成模型的輸入，sound.ts 播放前調整聲音（換成裝置的取樣率、調亮）
    phonetics.ts      Baxter／台羅／粵拼 → IPA 與 eSpeak 音素
    phoneticSynth.ts  點聽：系統語音 → 教育部台語音檔 → eSpeak-NG（WebAssembly）
    lyrics.ts         LRCLIB 搜尋、LRC 時間軸清除、歌詞存取
    store.ts          單字卡／筆記／句子／歌詞／詞塊共用的 localStorage 清單（存檔、跨分頁更新、刪除紀錄）
    sync.ts           透過私人 GitHub repo 同步這些清單；useAutoSync.ts 決定什麼時候同步，tombstones.ts 記刪除
    cards.ts          單字卡；srs.ts 是間隔重複的排程，pieceMemos.ts 是詞塊的記憶救星
    notebook.ts       筆記本（vid-translate 的教材）
    ankiNotes.ts      讀 Anki 的筆記（匯出檔、欄位內容）；ankiImport.ts 把它們變成單字卡並合併
    quiz.ts           填空：出題與批改；topics.ts 是單字卡的主題與文章
    pieces.ts         把句子切成可以點的字（歌詞、例句）
    quotes.ts         句子本：讀貼上的文字、點回原文的連結、骨架、回譯的逐字對照
    explain.ts        「原形」的唯一判準：抽屜、查詢頁、單字卡都用它
    dataUrl.ts        public/data 檔案的網址（帶內容雜湊）
    offline.ts        離線：註冊 src/sw.js，請它存下有在複習的語言的字典
    changelog.ts      更新紀錄
    theme.ts、wiktionary.ts   深淺色；即時查英文 Wiktionary
  components/         語言無關的 UI（WordPanel 抽屜、AnalysisView、WordChip；TapText 是每個字都能點的例句；TopicKit 是專題頁共用的例句列、搜尋與篩選列、可展開的清單和分頁；SectionNav 是專題、文法、音變規則、背單字共用的目錄頁與側邊清單；Pitch 是逐拍高低圖與查詢頁的音調區；Quiz、CardMemo、AnkiImport 是單字卡的填空、記憶救星與匯入）
  pages/              語言無關的頁面，透過 /:lang/... 路由讀取模組
  languages/
    ko/
      hangul.ts       音節分解／組合
      pronounce.ts    規則引擎（每條規則一個 pass，記錄推導）
      lexicon.ts      拼寫看不出來的例外（ㄴ 添加、漢字詞緊音化…）
      dict.ts         歌詞用小字典（詞性、不規則類型）；words.ts 自動併入
      morph.ts        詞形解釋：把字典裡的動詞用 ~60 個詞尾「正向」活用後查表，名詞剝助詞，外加 난/널/내가 等縮略
      lemma.ts        反向剝詞尾的粗略候選，只在 morph.ts 讀不出來時備用
      jamo.ts         字母資料＋「點字母給例字」邏輯
      words.ts        例字表（字母頁的例字由這裡自動掃描產生）
      rules.ts        規則教學內容
      grammar.ts      文法點
      vocab.ts        背單字：漢字音對應表、字族、假朋友（每格的例字由 vocab.test.ts 檢查）
      sino.ts         「可能是漢字音嗎」判斷（收音、緊音、ㅋ、ㅡ…）＋ SinoCheck.tsx
      dueum.ts        頭音法則（北韓寫法 → 南韓寫法）
      topics/         南北韓差異、發音史、漢字音與中古漢語、口語填充詞、半語與敬語、疊字、南韓方言（含地圖）
    ja/
      vocab.ts        背單字：中文 → 音讀對應表（例字由 vocab.test.ts 用羅馬字檢查）
      kana.ts         假名 → 羅馬字、分拍、「可能是音讀嗎」判斷＋ OnCheck.tsx
      pronounce.ts    發音引擎：假名 → 實際讀音（助詞、長音、撥音同化、促音、無聲化）＋ IPA，每條規則一個 pass
      accent.ts       音調：延遲載入 public/data/ja-accent.tsv、查讀音或寫法、東京式高低（H/L）與型名；AccentDemo.tsx 是規則頁的圖解
      rules.ts        規則教學內容（例字的 IPA 由 pronounce.test.ts 檢查）
      words.ts        例字表（表記｜平假名讀音｜釋義）；letters.ts 由它掃描產生字母頁例字與對比組
      letters.ts      假名表（清音、濁音、拗音、外來音、特殊拍）＋「點假名給例字」邏輯
      grammar.ts      文法點（每點附韓語對照）
      conjugate.ts    動詞・形容詞活用；tools/ 是活用表與 は／が 選擇器
      tokenizer.ts    kuromoji 斷詞（延遲載入 IPADIC）、把詞素組成詞與文節、讀音、振假名
      dict.ts         延遲載入 public/data/ja-dict.tsv、ja-kanji.tsv（JMdict／KANJIDIC2）與查詞排序
      explain.ts      文節拆解（詞幹＋活用＋助詞，連到文法頁）、句中文法、歌詞用的分段
      dictionary.ts   查詢頁的詞源：語種、外來語來源、逐字音讀＋韓國漢字音、對應的韓文漢字詞
      testKit.ts      日文資料測試共用的檢查（乾淨的寫法、平假名讀音）
      index.ts        日文模組（註冊以上各部分、外部連結）
      topics/         漢字音讀、日本方言（含地圖）、敬語、擬聲擬態語、口語填充詞、外來語、假名字源、三種文字分工
    de/
      lexicon.ts      詞的資料格式 DeWord；allWords.ts 登記每一份詞表，讓測試檢查同一個字前後一致
      breakdown.ts    拆字與搜尋（變化形、中文意思）；Breakdown.tsx 是查詢頁與抽屜，memoPiece 決定哪些拼法算同一塊
      byEnglish.ts    用英文找德文的排序，以及「這算德文還是英文」
      phrases.ts      可以查的片語：名詞＋動詞、動詞＋介系詞、接話、連接詞
      inText.ts       判斷句子裡點的是哪個字；functionWords.ts 是虛詞、語氣詞與口語縮短的字
      pronounce.ts    拼字 → IPA 與推導步驟；rules.ts 是規則教學內容
      prefixes.ts     動詞前綴；verbs.ts 三態與 zu 不定式，decline.ts 變格，roots.ts 詞根的其他拼法
      dict.ts         延遲載入內建字典；dictionary.ts 整理成查詢頁的內容，more.ts 是中文意思、近義詞、例句
      dictParts.ts    依字典詞源拆字；dictGlosses.ts 是每塊的中文意思，compounds.ts 用字典裡的詞拆複合詞
      gender.ts       名詞性別預測；fugen.ts 複合詞要不要加 s；worth.ts 值不值得背
      cards.ts        單字卡的內容；quiz.ts 填空，sentences.ts 把貼上的文字拆成句子
      focus/          新聞、職場、口語單字（一行一個字，格式見 format.ts）；pieces.ts 詞塊的意思，loanRoots.ts 外來字詞根
      vocab/、grammar/、tools/   背單字的其他頁、文法點、工具
      topics/         專題，資料和畫面分開（connectors.ts 與 ConnectorsTopic.tsx）
      testKit.ts      德文資料測試共用的檢查
    shared/           跨語言內容（中日韓四字成語、同形異義詞、日韓文法與發音比較），由 ko、ja 共同註冊
public/data/          字典與詞表（來源見〈資料來源〉）；public/audio/mc/ 是中古音音檔
src/assets/           頁尾的作者簽名（唱片），淺色、深色模式各一張
scripts/              產生 public/data 和網站圖示（build_icons.py）的 Python 腳本，用法寫在每個檔案開頭；share.html 是分享連結時的預覽圖（public/share.png）
```

幾個跨檔案的規則：

- **單字卡**：有 `analyze`、`dictionary` 或 `cardFor` 的語言就能收卡。改 `cardFields` 或 `toAnkiTSV` 的版面時，`ankiImport.test.ts` 會檢查從這裡送出的卡片讀不讀得回來。
- **例句點字**：要讓例句的每個字都能點，用 `TapText`（單字卡、複習、填空、德文例句都用它），斷詞在 `src/core/pieces.ts`，跟歌詞頁共用。德文由模組的 `wordIn` 照句子判斷：先看拆開的可分動詞和虛詞表，再查站上的字表與內建字典。
- **填空**：`src/core/quiz.ts` 依複習次數輪流出題，對錯只用來建議評分。語言特有的部分（ä 打成 ae、變化形、性與複數、漢字的讀音）由模組的 `quiz` 提供，沒有也能考例句挖空和看意思寫字。
- **離線**：`vite.config.ts` 的 `offlinePlugin` 把這次 build 的首頁和檔案清單填進 `src/sw.js`，輸出 `dist/sw.js`。有網路時首頁一律拿最新的（超過 3 秒才用存好的）；`public/data` 的網址帶雜湊，存一次就不再下載。開發伺服器不啟用，要試離線請用 `npm run build && npm run preview`。
- **德文、韓文 AI 語音**：模型不在 repo 裡，使用者按下載時才從 Hugging Face 抓（固定版本並核對 SHA-256），和 15 MB 的 onnxruntime 一起存進 Cache Storage 的 `sound-atlas-voice`。文字先經過 `src/languages/<語言>/sayable.ts`，再由 eSpeak-NG 轉成音素：德文展開日期、年份與縮寫；韓文展開數字後用 `pronounce.ts` 改寫成實際發音，所以改發音規則也會改變它怎麼唸；`phonemes.test.ts` 用官方 piper-tts 的輸出核對。換模型時，`voices.ts` 的網址、大小、雜湊與 `phonemes.ts` 的符號表要一起改。同一種語言可以有好幾個語音，在 `voices.ts` 各加一筆；`choice` 和 `key` 是存在使用者裝置上的名稱，發布後不能改。加一種語言：`voices.ts`、`worker.ts` 的 `SAYABLE`、`phonemes.ts` 的 `LEARNED`，以及 `vite.config.ts` 的 eSpeak 字典。
- **主題**：`Card.topics` 是使用者加的；沒加過就用字表的主題（`CardInfo.topics`，德文 24 組），後者不存進卡片。文章也不存：`sortArticles` 用卡片的例句對回句子本，找不到才用 `Card.source`。
- **句子本**：`src/core/quotes.ts` 的 `readPaste` 分開句子和網址，`backLink` 用 `#:~:text=` 連回原文（只接受 http／https），`articlesOf` 把同一篇的句子收成一組，`patternOf` 取骨架，`highlights` 取標起來的字，`lastSource` 找下一句要沿用的出處，`compare` 逐字比對。

### 新增語言

1. 在 `src/languages/<code>/` 實作 `LanguageModule`（見 `src/core/types.ts`）。
2. 在 `src/core/registry.ts` 加入。
3. 頁面依模組提供的內容自動出現：

   | 提供 | 出現 |
   |---|---|
   | `analyze` | 發音查詢（同時有 `WordDetail` 時叫「單字查詢」） |
   | `letterGroups`、`rules`、`vocab`、`grammar`、`tools`、`articles` 不是空的 | 字母、音變規則、背單字、文法、工具、專題 |
   | `analyze`＋`explain` | 歌詞 |
   | `analyze`、`dictionary` 或 `cardFor` | 單字卡 |
   | `sentences`（把文字拆成句子） | 句子本；字要用空格分開的語言才適用 |
   | `pitch` | 查詢頁與抽屜多一區音調 |

日文的 `analyze` 只讀假名，結果多一行 `phonetic`（IPA），因為假名寫不出 ん 的同化與無聲化。

## 資料來源

`public/data` 的檔案一律用 `src/core/dataUrl.ts` 的 `dataUrl()` 取網址：網址帶檔案內容的雜湊，換了資料或欄位，瀏覽器才不會拿暫存的舊檔配新程式。各檔的欄位另見 [public/data/README.md](public/data/README.md)（英文）。

- `public/data/ko-hanja-*.txt`：由 [libhangul](https://github.com/libhangul/libhangul) 的漢字資料（LGPL-2.1）經 `scripts/build_hanja.py` 轉成，常用度前 7 萬個漢字詞。
- `public/data/ja-accent.tsv`：日文音調表（讀音｜寫法｜音調數字｜詞性，約 4 萬詞、1.4 MB，gzip 後約 0.4 MB，只在日文查詢頁需要時下載）。來源是 [UniDic](https://clrd.ninjal.ac.jp/unidic/) 2.1.2（© The UniDic Consortium），取自 PyPI 套件 [unidic-lite](https://pypi.org/project/unidic-lite/)；UniDic 以 GPL／LGPL／BSD 三種授權發布，這裡依 BSD 授權使用，授權全文在 `public/data/ja-accent.LICENSE.txt`。重建：`pip install unidic-lite` 後執行 `python3 scripts/build_ja_accent.py`。腳本直接讀 MeCab 的二進位字典 `sys.dic`，只留內容詞的辭書形；UniDic 沒有詞頻，常用度用詞的成本（wcost）相對於同一連接類別的預設成本估計，兩拍以下的短詞全收。UniDic 是「短單位」，図書館、お金 這類複合詞不在表內；人名與機構名不收。
- `public/data/ja-dict.tsv`、`ja-kanji.tsv`：日文字典（約 3.8 萬詞、2.8 MB）與漢字表（約 4,600 字），由 [JMdict／KANJIDIC2](https://www.edrdg.org/edrdg/licence.html)（© EDRDG，CC BY-SA 4.0）經 `scripts/build_ja_dict.py` 轉成，語種取自 UniDic；這兩個檔案同樣以 CC BY-SA 4.0 釋出，說明在 `public/data/ja-dict.LICENSE.txt`。
- `public/data/de-dict.tsv`、`de-forms.tsv`：德文字典（約 3.2 萬個字典形、5.5 MB，gzip 後約 2 MB，只在德文查詢頁與工具需要時下載）與變化形對照表。最後一欄是詞源寫明的構詞拆法（`zuständ=Zustand|-ig`），每塊的中文意思是自己寫的（`src/languages/de/dictGlosses.ts`）。來源是英文 Wiktionary 的德文詞條（© Wiktionary 貢獻者，CC BY-SA 4.0），經 [Wiktextract](https://github.com/tatuylonen/wiktextract) 抽取、取自 [kaikki.org](https://kaikki.org/dictionary/German/)；收哪些詞與常用度排序依 [FrequencyWords](https://github.com/hermitdave/FrequencyWords) 的 OpenSubtitles 2018 德文詞頻表（內容 CC BY-SA 4.0），另加 `scripts/de_news_words.txt` 裡約 7,450 個新聞常見的詞與專有名詞。由 `scripts/build_de_dict.py` 轉成，兩個檔案以 CC BY-SA 4.0 釋出，說明在 `public/data/de-dict.LICENSE.txt`。
- `public/data/de-more.tsv`、`de-site.tsv`：補充德文字典的中文意思、近義詞與詞頻（1.9 MB，gzip 後約 0.9 MB，和字典一起下載），以及站上單字的近義詞與詞頻（gzip 後約 0.1 MB，查站上的字時下載）。來源是德文、中文與英文 Wiktionary（© Wiktionary 貢獻者，CC BY-SA 4.0），取自 [kaikki.org](https://kaikki.org/)；中文意思由中文 Wiktionary 的釋義和英文 Wiktionary 的翻譯表比對選出，用 [OpenCC](https://github.com/BYVoid/OpenCC) 轉成臺灣字形，沒有逐字校對。由 `scripts/build_de_more.py` 產生，同樣以 CC BY-SA 4.0 釋出。詞頻由 `scripts/build_de_freq.py` 計算：[tagesschau 2018–2023 報導](https://huggingface.co/datasets/bjoernp/tagesschau-2018-2023)裡有幾篇用到（只存篇數，不含報導內容），以及 FrequencyWords 的 OpenSubtitles 2018 字幕詞頻名次。連接詞的篇數另由 `scripts/count_de_connectors.py` 計算，寫進 `src/languages/de/topics/connectorNews.ts`。
- `public/data/de-fugen.tsv`：約 3,800 個德文名詞當複合詞的第一個詞時接什麼（Arbeit-s-、Haus-），附個數與例字（0.2 MB，gzip 後約 70 KB，打開〈複合名詞什麼時候加 s〉時下載）。從 `de-dict.tsv` 的詞和 [tagesschau 2018–2023 報導](https://huggingface.co/datasets/bjoernp/tagesschau-2018-2023)裡出現的詞統計，只存單字與個數，不含報導內容。由 `scripts/build_de_fugen.py` 產生，以 CC BY-SA 4.0 釋出。
- `public/data/de-examples.tsv`：約 2.65 萬個字典詞的例句（2.8 MB，gzip 後約 1.3 MB，查字典裡的字時下載）。多半取自 [Tatoeba](https://tatoeba.org/)（CC BY 2.0 FR，附句子編號），翻譯是中文，沒有中文就用英文；其餘取自德文 Wiktionary（CC BY-SA 4.0）或自行撰寫（`scripts/de_examples.txt`）。由 `scripts/build_de_examples.py` 產生，沒有逐句校對。
- `public/data/de-audio.tsv`：約 4.7 萬個德文詞形的真人錄音在 [Wikimedia Commons](https://commons.wikimedia.org/) 的檔名（0.6 MB，gzip 後約 0.2 MB，打開德文頁面時下載）。清單取自 [kaikki.org](https://kaikki.org/dictionary/German/) 抽取的英文 Wiktionary，由 `scripts/build_de_audio.py` 產生。錄音不存進 repo，播放時直接連到 Commons；錄音的人與授權在每個檔案的頁面，查詢頁與抽屜的「真人錄音 ↗」會連過去。奧地利、瑞士等地的錄音，以及有兩種重音的字（übersetzen、umfahren）不收，這些字用系統語音。
- `public/data/ja-audio.tsv`：約 1,300 個日文單字的真人錄音檔名（25 KB），錄音來自 [Tofugu／WaniKani](https://github.com/tofugu/japanese-vocabulary-pronunciation-audio)（CC BY-SA 4.0），播放時直接連到那個 repo 的固定版本。原始檔有兩位說話者，只收東京腔的男聲，關西腔的女聲音調不同所以不收；有兩種常見讀音的字也不收。由 `scripts/build_ja_audio.py` 產生。
- 日文斷詞：[kuromoji.js](https://github.com/takuyaa/kuromoji.js)（Apache-2.0）與它內附的 mecab-ipadic 字典（© NAIST）；建置時從 `node_modules/kuromoji/dict` 複製到 `dist/kuromoji/`，附上 IPADIC 授權（`NOTICE.md`）。
- 中古音音檔 `public/audio/mc/*.mp3`：用[漢火擬音（Hanfire Niyin）](https://github.com/hanhuo-org/niyin) v1.0（Apache-2.0）離線合成；台語發音播放[教育部臺灣台語常用詞辭典](https://sutian.moe.edu.tw/)的音檔（經 ChhoeTaigi 的鏡像），不存進 repo。
- 語音合成：[spellophone](https://github.com/Spelling-Creator/spellophone)（eSpeak-NG 的 WebAssembly 版，GPL-3.0-or-later），建置時把語音資料複製到 `dist/espeak-ng-data/`。
- 德文 AI 語音：[Piper](https://github.com/OHF-Voice/piper1-gpl) 的 [de_DE-thorsten-medium](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten/medium)（63 MB，用 [Thorsten-Voice](https://github.com/thorstenMueller/Thorsten-Voice) 的 CC0 錄音訓練）和 [de_DE-kerstin-medium](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/kerstin/medium)（63 MB，用 [Kerstin](https://github.com/rhasspy/dataset-voice-kerstin) 的 CC0 錄音，從 [Hi-Fi TTS](https://www.openslr.org/109/) 的英文模型接著訓練），用 [onnxruntime-web](https://github.com/microsoft/onnxruntime)（MIT）執行。
- 韓文 AI 語音：Piper 的 [ko_KR-kss-medium](https://huggingface.co/rhasspy/piper-voices/tree/main/ko/ko_KR/kss/medium)（63 MB），用 [KSS Dataset](https://www.kaggle.com/datasets/bryanpark/korean-single-speaker-speech-dataset) 訓練，錄音授權 CC BY-NC-SA 4.0，**只限非商業使用**：網站若要收費或放廣告，要先拿掉這個語音。
- 外來語來源、英文釋義、同義／衍生詞：查詢時即時讀取英文 Wiktionary（CC BY-SA），不存進 repo。
- 德文新聞單字，以及 `scripts/de_news_words.txt`（字典要多收的詞）：選字時參考了 [bjoernp/tagesschau-2018-2023](https://huggingface.co/datasets/bjoernp/tagesschau-2018-2023)（約 2.2 萬篇報導）的詞頻，只用來決定收哪些字，報導內容不在 repo 裡；釋義、拆解、記憶路徑與例句都是自己寫的。職場單字是人工挑選，沒有詞頻依據。

## 已知限制

### 發音引擎（韓文）

- 依《표준 발음법》推導。需要知道詞的內部構造的規則（ㄴ 添加、漢字詞 ㄹ 後緊音化、無 사이시옷 的複合詞緊音化、ㄴㄹ→[ㄴㄴ]）靠 `lexicon.ts`；查不到時結果下方會提示「可能有例外」。
- 跨詞只處理連讀常見的：激音化（못 해 [모태]）、鼻音化（못 먹어 [몬머거]）、-(으)ㄹ 後依存名詞緊音化（할 수 [할쑤]）。
- 背單字的對應表：每組可設 `check`（初聲 i／母音 v／收音 f 允許哪些字母），測試會確認 `pairs` 全部符合、`except` 全部不符合，表格就不會和例字互相矛盾。
- 新增例外：在 `lexicon.ts` 加一行，並在 `pronounce.test.ts` 加測試。`rules.ts` 裡 `automatic: true` 的例字都會被測試檢查。

### 歌詞解釋（韓文）

- `morph.ts` 不是完整的形態素分析器：字典（`dict.ts`）沒有的名詞改用 `public/data` 的漢字詞表顯示漢字（배경 → 背景）；沒有的動詞會用詞尾反推原形（사라지는 → 사라지다，標為推測，沒有釋義）；名詞＋助詞會檢查 은/는 這類交替形是否吻合。查不到的詞仍可點（播放、發音、Naver），並列在歌曲下方「字典沒收錄的詞形」，方便補字典。
- 補字典：在 `dict.ts` 加一行 `原形|釋義|詞性[|不規則]`。
- 單字抽屜收到的 `WordEntry` 帶有 `context`（歌詞那一行）與 `source`（歌手 – 歌名），可直接當卡片例句。

### 其他

- YouGlish 內嵌播放器需要 API key；目前用外部連結。若要內嵌，可在 `WordPanel.tsx` 加一個 provider，key 放 `VITE_YOUGLISH_KEY`。
- 德文真人錄音只有單字，要連網；名詞的冠詞是另一個錄音，和名詞接著播。句子、沒有錄音的字與離線時用 TTS。日文錄音只認漢字寫法，輸入假名（ねこ）仍用 TTS。
- AI 語音只用一個執行緒（GitHub Pages 不能設定多執行緒要的標頭），舊手機會比較慢；少於 8 個字母的德文單字、單音節的韓文字唸不好，改用瀏覽器語音。
- TTS 依賴系統語音。macOS：系統設定 → 輔助使用 → 朗讀內容 → 系統語音 → 管理語音，加入韓文（Yuna）、日文、德文語音。
- 德文字典的中文意思與例句多半取自 Wiktionary 和 Tatoeba，沒有逐字校對；頁面上會標出來源。
- 單字卡、筆記、歌詞、句子都只存在瀏覽器的 localStorage，清掉瀏覽器資料就沒了。要保險就開啟 GitHub 同步，或在單字卡、筆記本、句子本頁按「備份」匯出 JSON。

## 規劃文件

- [docs/roadmap.md](docs/roadmap.md)：跨語言的先後順序。
- [docs/japanese-plan.md](docs/japanese-plan.md)、[docs/german-plan.md](docs/german-plan.md)：各語言的規劃與分工。
- [docs/antigravity/](docs/antigravity/README.md)：交給 Antigravity 的工作說明。
