# AG-11 共用專題：日韓文法比較

先讀 [docs/antigravity/README.md](README.md)。分支：`ag/AG-11-grammar-compare`。

## 目標

日文文法（AG-2，35 點）每點都有一段韓語對照，但散在各點裡。這個專題是**總覽**：會其中一種語言的人，學另一種時哪些可以直接套用、哪些會套錯。同時出現在韓文和日文的專題頁（比照 AG-8）。

分類（`kind`）：

1. **可以直接套用**：語序 SOV、後置助詞、修飾語在前（連體形 ↔ 冠形詞形）、主題 は ↔ 은/는 與主語 が ↔ 이/가 的基本分工、〜たい ↔ -고 싶다、〜てみる ↔ -아/어 보다、〜てもいい ↔ -아도 되다、〜なければならない ↔ -아야 하다、引用 と ↔ -고。
2. **形似但會套錯**：は／が 與 은/는／이/가 不對應的情況（疑問詞主語、從屬子句）、〜ている ↔ -고 있다／-아 있다（結果狀態要用 -아 있다）、に ↔ 에／에게、で ↔ 에서／(으)로、〜から ↔ -아서／-(으)니까、條件 たら／ば／と／なら 對 -(으)면 一個。
3. **日文有、韓文沒有**：謙讓語（AG-4 敬語專題）、授受動詞三分（あげる／くれる／もらう；韓文 주다 一個）、形容動詞（な形容詞）、自他動詞成對（開く／開ける）的系統性。
4. **韓文有、日文沒有**：六種語體（합쇼체…해체，ko〈半語與敬語〉）對日文只有普通體／丁寧體；主體尊敬 -(으)시- 是一個詞尾（日文要換說法）；陰陽母音和縮約（-아/어）；不規則活用的種類（ㅂ、ㄷ、르…）。

每筆指向既有的文法點，讓使用者可以點過去看細節，**不要重寫文法說明**。

## 範本

- `src/languages/shared/falseFriends.ts`、`FalseFriendsTopic.tsx`、`falseFriends.test.ts`（共用專題、日韓並排、兩邊的詞都可點、兩個模組都註冊）。
- 文法點 id：`src/languages/ja/grammar.ts`、`src/languages/ko/grammar.ts`。連結格式照文法頁現有的網址（`#/ja/grammar` 頁上 id 的錨點，先看 `src/pages/Grammar.tsx` 怎麼處理）。

## 檔案

- `src/languages/shared/grammarCompare.ts`、`GrammarCompareTopic.tsx`、`grammarCompare.test.ts`

## 內容

每筆：`{ id, kind, title, ja: { pattern, example: { text, zh } }, ko: { pattern, example: { text, zh } }, note, jaGrammar?: string[] /* ja 文法點 id */, koGrammar?: string[] }`。

- 25～35 筆，每個 `kind` ≥ 5 筆。
- 例句一對一對應：日韓兩句意思相同，示範這一筆說的差異。
- 頁面：`CategoryChips` 依 `kind` 篩選；每筆左右並排日／韓，下面 `note`，再下面「看文法點」連結。

## 註冊

兩個模組都在 `articles` 最後加一項：id `grammar-compare`、title `日韓文法比較`、native `문법 비교 · 文法比較`。

## 測試

- id 不重複；`kind` 合法；每個 `kind` ≥ 5 筆。
- `jaGrammar` 的每個 id 存在於 `ja/grammar.ts`，`koGrammar` 的每個 id 存在於 `ko/grammar.ts`（import 陣列檢查，不要寫死）。
- 日文例句過 `isCleanSentence`；韓文例句含韓文且不含日文假名；`zh`、`note` 非空。
- 「形似但會套錯」的每筆，`note` 要寫出錯誤的套法（測試只檢查非空，內容由審查把關）。
