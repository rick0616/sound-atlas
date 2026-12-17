# AG-6 專題：口語填充詞、連接詞與附和

先讀 [docs/antigravity/README.md](README.md)。分支：`ag/AG-6-fillers`。

## 目標

新專題頁 `#/ja/topics/fillers`，比照韓文〈口語填充詞與連接詞〉。教科書少教、日劇和綜藝天天聽到的：えっと、あの、なんか、やっぱ、ていうか、〜じゃん、まあ、とりあえず、一応、ぶっちゃけ，還有附和（相槌）：うん、そうそう、なるほど、へえ、まじで、たしかに。

## 範本（照這個做）

- `src/languages/ko/topics/fillers.ts`、`FillersTopic.tsx`、`fillers.test.ts`：`category`、`register`、`spoken`（口語縮約）、例句、疊用例句、「그-」家族表。
- `src/languages/ko/index.ts` 的 `fillers` 註冊方式。

## 檔案

- `src/languages/ja/topics/fillers.ts`、`FillersTopic.tsx`、`fillers.test.ts`

## 內容

1. **45～55 個詞**，每個有 `text`、`kana`（有漢字時）、`category`（猶豫・拖延／話題轉換／附和・相槌／強調・語氣／緩衝・委婉／連接詞）、`register`（正式可用／日常／很隨便）、`meaning`、`spoken`（口語變體：やっぱり → やっぱ、というか → ていうか → てか、本当に → ほんとに → ほんと）、2 句例句、可選的 `ko`（韓語對應：なんか ↔ 뭔가・막、やっぱり ↔ 역시、ていうか ↔ 아니 근데）。
2. **相槌專區**：說明日語相槌比韓語頻繁、在對方話還沒說完就插入；列 10 個以上，標出「對上司可以用嗎」。
3. **「そ-」家族表**（比照韓文的「그-」家族）：それで、それから、そして、それに、それでも、そうしたら → そしたら、それじゃ → じゃあ → じゃ。寫書面形與口語形。
4. **疊用例句**（5～8 句）：「えっと、なんか、やっぱ…」這種真實的疊法，每句附翻譯。
5. 篩選：`CategoryChips` 依 `category`、`register`，加文字搜尋。

## `src/languages/ja/index.ts`

在 `articles` 陣列最後加一項（id `fillers`、title `口語填充詞與附和`、native `フィラー・相槌`），其他不動。頁面放一個連到 `/ko/topics/fillers` 的 `Link`。

## 測試

- id 不重複；`category`、`register` 合法；每個 `category` ≥ 5 個詞。
- `text`、`spoken` 每一項過 `expectHeadword`（不含「〜」；句尾語氣如 〜じゃん 存成 `じゃん`）。
- 例句過 `isCleanSentence`，且至少有一句含該詞或其 `spoken` 形。
- 「そ-」家族表的每一列書面形與口語形都乾淨。
- `ko` 欄位含韓文。
