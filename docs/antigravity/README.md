# 給 Antigravity 的工作說明

日文區的分工見 [docs/japanese-plan.md](../japanese-plan.md)〈分工〉，德文區見 [docs/german-plan.md](../german-plan.md)〈分工〉。這個資料夾裡每個 `AG-*.md` 是一個可以單獨交給 Antigravity 的工作：把整份檔案貼給它（或叫它讀這個檔），一個工作開一個分支、一個 PR。

每份工作說明都假設 Antigravity 先讀過本檔。下面的規則所有工作都適用；日文、德文各有一段自己的規則（〈日文〉在〈規則〉裡，〈德文〉在本檔最後）。

## 開始前

1. 從最新的 `main` 開分支：`ag/<工作代號>-<簡短名稱>`，例如 `ag/AG-2-grammar`。
2. 讀：`README.md`（架構）、`src/core/types.ts`（介面）、`src/languages/ja/index.ts`（日文模組）、`src/languages/ja/testKit.ts`（測試工具），以及工作說明裡點名的韓文對應檔案。韓文區是範本，照它的格式做。
3. `npm ci`，確認 `npm test` 在開工前是綠的。

## 規則

- **不要改套件**：不新增、不升級、不移除任何 dependency，不動 `package.json`、`package-lock.json`、`tsconfig.json`、`vite.config.ts`。
- **只動工作說明列出的檔案**。新檔案放在說明指定的位置。`src/languages/ja/index.ts` 只加說明裡寫的那幾行（import ＋ 註冊），不要重排或改別的欄位，因為其他工作同時也在改這個檔。
- **不要改** `src/core/changelog.ts`、`README.md`、`src/pages/Guide.tsx`、`docs/japanese-plan.md`：這些在合併時統一更新。改成在 PR 說明裡附一行建議的更新紀錄文字。
- **語言**：介面文字、說明、釋義一律用**繁體中文（台灣用語）**。日文例子用自然的現代標準語（東京話），除非工作本身是方言；德文見本檔最後〈德文〉。
- **可點的詞要乾淨**（日文）：`text` 只放日文本身（漢字、假名），不放羅馬字、括號、斜線、註解。讀音另外放 `kana` 欄位，一律**平假名**（片假名外來語也轉成平假名，例：ラーメン → `らーめん`）。用 `src/languages/ja/testKit.ts` 的 `expectHeadword`、`isCleanSentence` 檢查。
- **每份資料都要有測試**：比照韓文的 `src/languages/ko/topics/*.test.ts`，至少檢查 id 不重複、必填欄位不為空、可點的詞乾淨、每個分類有足夠的項目，以及工作說明列的內容檢查。
- **正確性優先於數量**：不確定的讀音、用法、語源寧可不放。不要編造出處、統計數字或「研究指出」。
- **元件**：專題頁用 `src/components/TopicKit.tsx`（`SentenceRow`、`SpokenLine`、`WordWithPron`、`FilterBar`、`CategoryChips`、`Chip`、`ExpandGroup`、`Expandable`、`TopicTabs`、`Fold`、`textMatches`）和 `src/components/WordChip.tsx` 的 `InlineWord`，不要另寫一套。樣式沿用現有 CSS class，需要新的就加在最少的地方。
- **版面要少**：
  - 頁面的 `summary` 只出現在目錄，頁內從元件自己的第一段開始。`Article` 要填 `group`（目錄裡的分類）。
  - 順序固定：一段引言 → `TopicTabs`（內容多才分）→ `FilterBar`（搜尋，下面是 `CategoryChips`）→ `ExpandGroup status={countLabel(…)}` → 清單。
  - 清單的每一筆用 `Expandable`：`head` 只放詞、意思和最多兩個標籤，例句與說明放在展開後。同一批詞不要列兩次。
  - 分頁名稱已經說過的事不再寫一次 `<h2>`；用法、符號說明放 `Fold`，不要放大塊的 `.callout`。
  - 篩選用 `Chip`（外層 `<div className="pills">`）；可以點來聽的詞才用 `WordChip`（外層 `.chips`）。

## 交件前

- `npm test` 全綠，`npm run build` 成功（會跑型別檢查）。
- `npm run dev` 打開 `http://localhost:5173/#/ja/...`（德文是 `#/de/...`）實際看過頁面：能點的詞點了會開抽屜並播放。
- PR 標題用一句中文說做了什麼；說明寫：做了什麼、動了哪些檔、建議的更新紀錄一行、還沒做或不確定的地方。

## 日文工作清單

| 代號 | 工作 | 動到的檔案 | 依賴 |
|---|---|---|---|
| [AG-1](AG-1-letters.md) | 字母頁補完：例字表、濁音・拗音・外來音・特殊拍 | `ja/words.ts`、`ja/letters.ts`、`ja/index.ts` | 無 |
| [AG-2](AG-2-grammar.md) | 文法 30 點（N5～N3），附韓語對照 | `ja/grammar.ts`、`ja/index.ts` | 無 |
| [AG-3](AG-3-tools.md) | 工具：動詞活用表、は／が 選擇器 | `ja/conjugate.ts`、`ja/tools/*`、`ja/index.ts` | 無 |
| [AG-4](AG-4-keigo.md) | 專題：敬語（對照韓文〈半語與敬語〉） | `ja/topics/keigo*`、`ja/index.ts` | 無 |
| [AG-5](AG-5-onomatopoeia.md) | 專題：擬聲擬態語（オノマトペ） | `ja/topics/onomatopoeia*`、`ja/index.ts` | 無 |
| [AG-6](AG-6-fillers.md) | 專題：口語填充詞與附和 | `ja/topics/fillers*`、`ja/index.ts` | 無 |
| [AG-7](AG-7-loanwords.md) | 專題：外來語與和製英語 | `ja/topics/loanwords*`、`ja/index.ts` | 無 |
| [AG-8](AG-8-false-friends.md) | 共用專題：日韓同形異義漢字詞 | `shared/falseFriends*`、`ja/index.ts`、`ko/index.ts` | 無 |
| [AG-9](AG-9-kana.md) | 專題：假名怎麼記（字源、混淆組、學習順序） | `ja/topics/kanaMemo*`、`ja/index.ts` | 無 |
| [AG-10](AG-10-scripts.md) | 專題：平假名・片假名・漢字的使用時機（含國字、和製漢語） | `ja/topics/scripts*`、`ja/index.ts` | 無 |
| [AG-11](AG-11-grammar-compare.md) | 共用專題：日韓文法比較 | `shared/grammarCompare*`、`ja/index.ts`、`ko/index.ts` | 無 |
| [AG-12](AG-12-sound-compare.md) | 共用專題：日韓發音比較與漢字音對應 | `shared/soundCompare*`、`ja/index.ts`、`ko/index.ts` | 無 |

AG-1～12 已完成。AG-9～12 當時可以同時開工；彼此只會在 `ja/index.ts`（AG-11、12 還有 `ko/index.ts`）的 `articles` 陣列碰到，合併時由 Claude 處理衝突（或依序疊分支：AG-10 建在 AG-9 上，依此類推）。

## 德文

德文區的使用者是 B2 程度，重點是單字的結構（前綴、詞族、構詞與性、變格），不是發音。整體規劃見 [docs/german-plan.md](../german-plan.md)。

### 開始前（德文工作另外要讀的）

`src/languages/de/` 裡的：`lexicon.ts`（詞的資料格式 `DeWord`）、`prefixes.ts`（前綴表）、`roots.ts`（詞根的其他拼法）、`testKit.ts`（測試工具）、`allWords.ts`（詞表登記處）、`DeWordChip.tsx` 與 `DeGroups.tsx`（顯示詞用的元件）、`index.ts`（德文模組）。**這些檔案除了下面說的地方，不要改。**

### 德文的規則

- **每個詞都是一筆 `DeWord`**，過 `expectWord`（`testKit.ts`）。格式重點：
  - `text` 是字典形，只有字母（含 ä ö ü ß）：不放冠詞、不放 sich、不放斜線或括號。冠詞由 `gender`、sich 由 `refl` 表示，畫面上會自動加。
  - `morph` 標出構詞：`+` 接不可分的部分（前綴與後綴），`|` 接在可分前綴後面。`ver+stehen`、`an|kommen`、`an|er+kennen`、`Er+fahr+ung`、`ver+ständ+lich`。動詞只標前綴，最後一段是基本動詞；基本動詞單獨不存在時也照樣標（`ver+gessen`、`be+ginnen`：完成式沒有 ge- 就是前綴在起作用）。兩用前綴的動詞用 `|`／`+` 區分意思：`über|setzen`（擺渡）、`über+setzen`（翻譯）。
  - `root` 是詞族代號：基本動詞去掉 -(e)n（stehen → `steh`、tun → `tu`），建在形容詞或名詞上的詞用那個詞的小寫（größer → `groß`、Waffe → `waffe`）。`text` 必須含有 `root`，或含有 `roots.ts` 裡它的其他拼法（Verstand 含 stand）。**需要新的拼法就在 `roots.ts` 那個詞根的那一行加**（或新增一行），這是唯一可以改的共用資料。
  - 名詞一定要有 `gender` 和 `plural`（`'-e'` `'¨-e'` `'-er'` `'¨-er'` `'-n'` `'-en'` `'-s'` `'-'` `'¨-'` `'-nen'` `'-se'`，沒有複數寫 `'ohne'`，不規則的寫整個複數形，例如 `'Kaufleute'`）。
  - 一個意思一筆。同一個動詞兩個意思（unterhalten 娛樂／sich unterhalten 聊天）就是兩筆。同拼法但不同詞（der Band 冊／das Band 帶子）用 `hom: 1`、`hom: 2` 區分。
  - `gloss` 是**這個意思**的中文翻譯；`en` 是英文提示（可省略）；`level` 是自己的估計（可省略），不要說是官方字表。
  - 動詞的完成式助動詞是 sein、或和基本動詞不同時（kommen sein／bekommen haben），要填 `aux`。
- **每份詞表在 `allWords.ts` 的 `WORD_SOURCES` 加一行** `{ source: '<檔名>', words: [...] }`。測試會檢查同一個詞（同詞類、`morph`、`refl`、`hom`）在所有檔案裡的性、複數、詞族、助動詞都一樣：別的工作已經收過的詞，照它的寫法。
- **例句**：過 `isCleanSentence`。練某個動詞的例句過 `expectVerbIn(句子, 詞, 片段)`：片段是句子裡那個動詞的樣子，一段（`['verstanden']`）或可分動詞拆開時兩段（`['erkenne', 'an']`）。例句要自然、B2 程度，用德國標準德語與新正寫法（dass、muss）。**例句自己寫**，不要抄 Duden、DWDS、Goethe／telc 教材或字表（有版權）。
- **顯示**：詞一律用 `DeWordChip`（chip，下面有釋義）或 `DeInlineWord`（句中、表格裡），「線索 → 結果」的規則用 `DeGroups`。不要自己寫冠詞顏色或 sich。專題頁其他部分照日文的做法用 `src/components/TopicKit.tsx`。
- **正確性**：前綴、後綴的「意思」都是傾向，不要寫成絕對；有可靠度的地方標 ★（3 很穩、2 大多數、1 只是傾向），並列出例外。拿不準的詞寧可不放。B2 的使用者會發現錯誤。
- **註冊**：`src/languages/de/index.ts` 只在工作說明指定的陣列（`vocab`、`articles`、`tools`、`grammar`）最後加一項，加上 import。`status`、`tagline` 不要動。

### 德文工作清單

除了 AG-DE-6（要先有 AG-DE-2）和 AG-DE-12（要先有 AG-DE-7），都只依賴已完成的 D0（資料格式與測試工具）。它們都會在 `de/index.ts`、`de/allWords.ts` 加一行，所以**分支依序疊起來**：AG-DE-2 建在 AG-DE-1 上、AG-DE-3 建在 AG-DE-2 上，依此類推；或一次只開兩三個，合併後再開下一批。建議先開前三個（使用者最卡的是前綴），AG-DE-8（動詞＋介系詞）也是優先。各工作都可以在 `roots.ts` 加詞根的拼法（見上面〈德文的規則〉）。

| 代號 | 工作 | 動到的檔案 |
|---|---|---|
| [AG-DE-1](AG-DE-1-prefix-map.md) | 背單字：不可分前綴的用法、可分前綴的意義延伸 | `de/vocab/prefixMap*`、`de/index.ts`、`de/allWords.ts` |
| [AG-DE-2](AG-DE-2-root-matrix.md) | 專題：詞根矩陣（30 個詞根 × 前綴） | `de/topics/rootMatrix*`、`de/index.ts`、`de/allWords.ts` |
| [AG-DE-3](AG-DE-3-confusables.md) | 專題：易混淆動詞組＋填空練習 | `de/topics/confusables*`、`de/index.ts`、`de/allWords.ts` |
| [AG-DE-4](AG-DE-4-two-way.md) | 專題：兩用前綴與重音（ÜBERsetzen／überSETZen） | `de/topics/twoWay*`、`de/index.ts`、`de/allWords.ts` |
| [AG-DE-5](AG-DE-5-suffixes.md) | 背單字：後綴 → 詞類與名詞的性、形容詞後綴辨析、動詞化 | `de/vocab/suffixes*`、`de/index.ts`、`de/allWords.ts` |
| [AG-DE-6](AG-DE-6-ablaut.md) | 專題：母音交替名詞詞族（ziehen → Zug → Bezug）；接到詞根矩陣 | `de/topics/ablaut*`、`de/topics/RootMatrixTopic.tsx`、`de/index.ts`、`de/allWords.ts` |
| [AG-DE-7](AG-DE-7-declension.md) | 變格引擎、變格表工具、變格文法頁 | `de/decline*`、`de/tools/Declension*`、`de/tools/declNouns*`、`de/grammar/declension*`、`de/index.ts`、`de/allWords.ts`、`src/styles.css`（最後加一個 class） |
| [AG-DE-8](AG-DE-8-verb-prep.md) | 專題：動詞＋介系詞（≥ 120 個，依介系詞的傾向分組、對照、da-／wo-、練習） | `de/topics/verbPrep*`、`de/index.ts`、`de/allWords.ts` |
| [AG-DE-9](AG-DE-9-from-english.md) | 背單字：用英文猜德文、德英假朋友 | `de/vocab/english*`、`de/index.ts`、`de/allWords.ts` |
| [AG-DE-10](AG-DE-10-prefix-tool.md) | 工具：前綴拆解器＋動詞三態（Stammformen） | `de/verbs*`、`de/tools/PrefixTool*`、`de/index.ts` |
| [AG-DE-11](AG-DE-11-nvv.md) | 專題：Nomen-Verb-Verbindungen | `de/topics/nvv*`、`de/index.ts`、`de/allWords.ts` |
| [AG-DE-12](AG-DE-12-case-government.md) | 文法：格的支配（Genitiv 介系詞、Dativ／Genitiv 動詞、兩格介系詞） | `de/grammar/government*`、`de/index.ts` |
