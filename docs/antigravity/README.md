# 給 Antigravity 的日文區工作說明

日文區的分工見 [docs/japanese-plan.md](../japanese-plan.md)〈分工〉。這個資料夾裡每個 `AG-*.md` 是一個可以單獨交給 Antigravity 的工作：把整份檔案貼給它（或叫它讀這個檔），一個工作開一個分支、一個 PR。

每份工作說明都假設 Antigravity 先讀過本檔。下面的規則所有工作都適用。

## 開始前

1. 從最新的 `main` 開分支：`ag/<工作代號>-<簡短名稱>`，例如 `ag/AG-2-grammar`。
2. 讀：`README.md`（架構）、`src/core/types.ts`（介面）、`src/languages/ja/index.ts`（日文模組）、`src/languages/ja/testKit.ts`（測試工具），以及工作說明裡點名的韓文對應檔案。韓文區是範本，照它的格式做。
3. `npm ci`，確認 `npm test` 在開工前是綠的。

## 規則

- **不要改套件**：不新增、不升級、不移除任何 dependency，不動 `package.json`、`package-lock.json`、`tsconfig.json`、`vite.config.ts`。
- **只動工作說明列出的檔案**。新檔案放在說明指定的位置。`src/languages/ja/index.ts` 只加說明裡寫的那幾行（import ＋ 註冊），不要重排或改別的欄位，因為其他工作同時也在改這個檔。
- **不要改** `src/core/changelog.ts`、`README.md`、`src/pages/Guide.tsx`、`docs/japanese-plan.md`：這些在合併時統一更新。改成在 PR 說明裡附一行建議的更新紀錄文字。
- **語言**：介面文字、說明、釋義一律用**繁體中文（台灣用語）**。日文例子用自然的現代標準語（東京話），除非工作本身是方言。
- **可點的詞要乾淨**：`text` 只放日文本身（漢字、假名），不放羅馬字、括號、斜線、註解。讀音另外放 `kana` 欄位，一律**平假名**（片假名外來語也轉成平假名，例：ラーメン → `らーめん`）。用 `src/languages/ja/testKit.ts` 的 `expectHeadword`、`isCleanSentence` 檢查。
- **每份資料都要有測試**：比照韓文的 `src/languages/ko/topics/*.test.ts`，至少檢查 id 不重複、必填欄位不為空、可點的詞乾淨、每個分類有足夠的項目，以及工作說明列的內容檢查。
- **正確性優先於數量**：不確定的讀音、用法、語源寧可不放。不要編造出處、統計數字或「研究指出」。
- **元件**：專題頁用 `src/components/TopicKit.tsx`（`SentenceRow`、`SpokenLine`、`WordWithPron`、`CategoryChips`、`Chip`、`textMatches`）和 `src/components/WordChip.tsx` 的 `InlineWord`，不要另寫一套。樣式沿用現有 CSS class，需要新的就加在最少的地方。

## 交件前

- `npm test` 全綠，`npm run build` 成功（會跑型別檢查）。
- `npm run dev` 打開 `http://localhost:5173/#/ja/...` 實際看過頁面：能點的詞點了會開抽屜並播放。
- PR 標題用一句中文說做了什麼；說明寫：做了什麼、動了哪些檔、建議的更新紀錄一行、還沒做或不確定的地方。

## 工作清單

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
