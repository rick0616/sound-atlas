# AG-3 工具：動詞活用表、は／が 選擇器

先讀 [docs/antigravity/README.md](README.md)。分支：`ag/AG-3-tools`。

## 目標

日文模組的 `tools` 現在是空的。做兩個工具，頁面（`#/ja/tools`）會自動出現：

1. **動詞・形容詞活用表**：輸入辭書形，選類別（可自動猜），列出所有常用活用形。
2. **は／が 選擇器**：比照韓文的助詞選擇器，用情境題判斷該用 は 還是 が。

活用的邏輯之後會被歌詞解釋（反推原形）重複使用，所以**介面照下面寫，不要改名**。

## 範本

- `src/languages/ko/ParticleHelper.tsx` 與 `src/languages/ko/index.ts` 的 `tools` 註冊方式。
- `src/core/types.ts` 的 `LanguageTool`。

## 1. `src/languages/ja/conjugate.ts`（新檔，純邏輯，不 import React）

```ts
export type WordClass = 'godan' | 'ichidan' | 'suru' | 'kuru' | 'i-adj' | 'na-adj';

export type FormId =
  | 'dict' | 'masu' | 'masen' | 'mashita' | 'nai' | 'nakatta' | 'ta' | 'te'
  | 'potential' | 'passive' | 'causative' | 'causative-passive'
  | 'volitional' | 'imperative' | 'prohibitive' | 'ba' | 'tara' | 'tai';

export interface FormInfo { id: FormId; label: string; /** 韓語對應，例如 -아요、-지 않다 */ ko: string }
export const FORMS: FormInfo[];

/** 輸入、輸出都是平假名。不適用的形（形容詞的使役等）回傳 null。 */
export function conjugate(dict: string, cls: WordClass, form: FormId): string | null;

/** 從字形猜類別，可能有多個（かえる：帰る godan／変える ichidan），最可能的在前。 */
export function guessClass(dict: string): WordClass[];
```

- 輸入是**平假名辭書形**（`かく`、`たべる`、`する`、`くる`、`たかい`、`しずか`）。複合する動詞（`べんきょうする`）要能處理。
- 形容詞只回傳適用的形：い形容詞（くない、かった、くて、ければ、かったら），な形容詞以語幹輸入（しずかだ／じゃない／だった／で／なら）。
- 必須處理的例外：`いく` → `いって`／`いった`；`ある` → `ない`；`いい` → `よくない`；`いらっしゃる`・`くださる`・`なさる`・`おっしゃる`・`ござる` 的 ます形（`いらっしゃいます`）與命令形（`ください`）；`とう`（問う）→ `とうて`。
- `godan` 的 る 動詞（`かえる`、`はいる`、`しる`、`きる`（切る）、`はしる`、`いる`（要る））在 `guessClass` 要排在可能的 godan 之前或並列，寫在一個 `GODAN_RU` 清單。

## 2. `src/languages/ja/tools/ConjugationTool.tsx`（新檔）

- 輸入框（平假名辭書形），類別下拉（預設用 `guessClass` 第一個，有多個時顯示提示「也可能是…」）。
- 表格三欄：形名稱、活用結果（用 `InlineWord` 可點）、韓語對應。
- 預設帶入一個例子（`かく`），下方列 6～8 個可點的範例動詞（各類別都有）。

## 3. `src/languages/ja/tools/WaGaTool.tsx`（新檔）＋ `src/languages/ja/tools/waGa.ts`（資料）

- 15～25 題情境，每題一句有空格的句子、正解（は／が）、為什麼（繁中一兩句）、對應的韓語句（은/는・이/가 是否一致）。
- 規則分類：新資訊 vs 已知主題、疑問詞主語、對比、從屬子句內的主語、好き・わかる・できる 的對象、自然現象／眼前描述、總記（「〜が〜だ」強調是誰）。用 `CategoryChips` 篩選。
- 點選答案後顯示對錯與說明。

## 4. `src/languages/ja/index.ts`

只改 `tools` 與 import，其他不動：

```ts
import ConjugationTool from './tools/ConjugationTool';
import WaGaTool from './tools/WaGaTool';
// ...
  tools: [
    { id: 'conjugation', title: '動詞・形容詞活用表', description: '…', Component: ConjugationTool },
    { id: 'wa-ga', title: 'は／が 選擇器', description: '…', Component: WaGaTool },
  ],
```

## 測試：`src/languages/ja/conjugate.test.ts`、`tools/waGa.test.ts`

- 至少 25 個動詞 × 全部適用的形，用**表格驅動**的期望值（手寫期望，不要用 `conjugate` 自己產生期望）。每個類別至少 3 個動詞；godan 每種詞尾（う く ぐ す つ ぬ ぶ む る）至少一個。
- 上面列的每個例外各一條。
- `guessClass`：`たべる` → ichidan 在前、`かえる` 含兩者、`する`／`くる`、`たかい` → i-adj。
- 所有輸出過 `isKana`。
- waGa 資料：id 不重複、每題的正解只有 は 或 が、說明非空、韓語句含韓文、每個規則分類至少 2 題。

## 不做

- 漢字輸入（要字典，第 5 階段）。
- 歌詞裡的反推原形：Claude 之後會用 `conjugate` 做。
