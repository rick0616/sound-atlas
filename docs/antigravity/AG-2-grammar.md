# AG-2 文法 30 點（N5～N3）附韓語對照

先讀 [docs/antigravity/README.md](README.md)。分支：`ag/AG-2-grammar`。

## 目標

日文模組的 `grammar` 現在是空陣列，所以沒有「文法」頁。填入約 30 個文法點，頁面會自動出現（`src/pages/Grammar.tsx`，和韓文共用）。這個網站的使用者多半同時學韓文，所以**每個點都附韓語對照**，這是和其他日文教材最大的差別。

## 範本

- `src/languages/ko/grammar.ts`：格式（`GrammarPoint`：`id`、`title`、`pattern`、`level`、`category`、`meaning`、`forms`、`examples`、`notes`）。
- `src/core/types.ts` 的 `GrammarPoint`、`GrammarForm`、`GrammarExample`。**不要改型別。**

## 要做的：`src/languages/ja/grammar.ts`（新檔）

匯出 `GRAMMAR_JA: GrammarPoint[]`，約 30 點，`level` 用 `'N5'`／`'N4'`／`'N3'`，`category` 用：助詞、時態・語體、動詞形、願望・意志、許可・義務、推測・傳聞、條件、授受、比較、其他。

建議清單（可增減，但前幾組要有）：

- 助詞：は／が（主題 vs 主語，**對照 은/는・이/가**，並寫出兩邊不一致的地方，例如疑問詞主語兩邊都用が／이가、日語 は 的對比用法）、を、に／へ、で、と／や、も、から／まで、より
- 語體：です・ます vs 普通形（對照 해요체 vs 반말，但說明日語沒有 합쇼체／해요체 的二分）
- 動詞形：〜ている（**對照 -고 있다／-아 있다**：日語一個形式兩種意思）、〜てある、〜てしまう（-아 버리다）、〜てみる（-아 보다）、〜ておく（-아 두다／놓다）
- 願望・意志：〜たい（-고 싶다）、〜（よ）う／〜つもり（-(으)ㄹ게요・-(으)려고 하다）
- 許可・義務：〜てもいい（-아도 되다）、〜てはいけない（-(으)면 안 되다）、〜なければならない（-아야 하다）
- 推測・傳聞：〜そうだ（樣態 vs 傳聞，分開兩點）、〜らしい、〜でしょう／だろう、〜かもしれない（-(으)ㄹ지도 모르다）
- 條件：〜たら、〜ば、〜と、〜なら（四者分工；韓語多半都是 -(으)면，寫出這一點）
- 授受：あげる／くれる／もらう（**韓語只有 주다／받다**，說明「くれる」的視點）
- 比較：〜より〜のほうが（-보다 더）

### 每個點的寫法

- `forms`：接續方式，`when` 寫詞類或活用形（「動詞て形」「い形容詞」「名詞＋の」），`example` 寫一個活用好的例子。
- `examples`：2～3 句，自然、短、生活化，`gloss` 是繁中翻譯。
- `notes`：第一則固定以「韓語：」開頭，寫韓語對應形式與差異，例如：
  `韓語：-고 있다（進行）／-아 있다（結果狀態）。日語 〜ている 兩種都用：食べている＝먹고 있다，座っている＝앉아 있다。`
  其他 notes 寫常見錯誤、口語縮約（〜ている → 〜てる、〜てしまう → 〜ちゃう）。
- `id` 用英文 kebab-case：`wa-ga`、`te-iru`、`conditional-tara`。

## `src/languages/ja/index.ts`

只改一行，其他不動：

```ts
import { GRAMMAR_JA } from './grammar';
// ...
  grammar: GRAMMAR_JA,
```

## 測試：`src/languages/ja/grammar.test.ts`

- `expectUniqueIds`；`level` 只會是 N5／N4／N3；每個 `category` 至少 1 點、`助詞` 至少 5 點。
- 每句例句過 `isCleanSentence`，`gloss` 非空，每點至少 2 句。
- 每點的 `notes[0]` 以「韓語：」開頭且含韓文（`/[가-힣]/`）。
- `forms` 的 `example` 只含日文（`isCleanSentence`）。

## 不做

- 句子的實際讀音、斷詞、「這句用了哪些文法」（`grammarIn`）：要等斷詞（第 5 階段），由 Claude 做。
