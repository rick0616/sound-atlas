# AG-DE-4 專題：兩用前綴（可分／不可分，重音決定）

先讀 [docs/antigravity/README.md](README.md)（尤其最後的〈德文〉）。分支：`ag/AG-DE-4-two-way`。

## 目標

über-、um-、unter-、durch-、wider-、wieder-、hinter-、voll- 這幾個前綴可分也可不可分：**重音在前綴就可分、意思多半具體；重音在詞根就不可分、意思多半抽象**。同一個拼法常常兩種都有：

| 可分 | 不可分 |
|---|---|
| ÜBERsetzen 擺渡：Er setzt uns über. — übergesetzt | überSETZen 翻譯：Sie übersetzt den Text. — übersetzt |
| UMfahren 撞倒：Er fährt das Schild um. — umgefahren | umFAHRen 繞過：Er umfährt die Stadt. — umfahren |

這份工作收 15 組以上的這種成對動詞，並做成可以聽、可以練的頁面。

規劃見 [docs/german-plan.md](../german-plan.md)〈1d〉。

## 範本

- 專題頁：`src/languages/ja/topics/KeigoTopic.tsx`、`keigo.ts`、`keigo.test.ts`；共用元件 `src/components/TopicKit.tsx`（`SentenceRow`、`TopicTabs`）。
- 德文：`src/languages/de/prefixes.ts`（哪些前綴兩用、`note` 裡的重音寫法）、`testKit.ts` 的 `expectVerbIn`。

## 檔案

- `src/languages/de/topics/twoWay.ts`、`TwoWayTopic.tsx`、`twoWay.test.ts`

## 內容

```ts
export interface TwoWayExample {
  sentence: string;
  pieces: string[];     // 同 AG-DE-3：動詞在句子裡的樣子；可分拆開時兩段
  gloss: string;
}
export interface TwoWayPair {
  id: string;            // 'uebersetzen'（只用 a-z 與 -）
  sep: DeWord;           // 'über|setzen'
  insep: DeWord;         // 'über+setzen'
  stressSep: string;     // 'ÜBERsetzen'：重讀的那段大寫
  stressInsep: string;   // 'überSETZen'
  p2Sep: string;         // 'übergesetzt'
  p2Insep: string;       // 'übersetzt'
  examples: { sep: TwoWayExample[]; insep: TwoWayExample[] };  // 各 ≥ 2
  note?: string;
}
export const TWO_WAY: TwoWayPair[];
```

一定要有：übersetzen、umfahren、wiederholen（拿回來／重複）、umgehen（對待 mit／迴避）、durchschauen（看穿 vs 從頭看過）、unterhalten（放在下面／娛樂、聊天：可分那個是 `unter|halten`）、überlegen（披上／考慮）、umstellen（改變排列／包圍）、durchbrechen（折斷／突破）、übergehen（轉到／忽略）。其餘可從 überziehen、unterstellen、umschreiben、durchsetzen、übertreten 等挑——**只收兩個意思都常用、你確定兩種都存在的**；不確定就不要收。

另外寫一節「只能一種的」：常用但只有一種用法的兩用前綴動詞（例：unterschreiben、widersprechen 只有不可分；umsteigen、wiederkommen 只有可分），各 3 個以上，放在 `ONLY_ONE: { prefix: string; words: DeWord[] }[]`。

注意：

- 不可分的完成式沒有 ge-，可分的把 ge- 放在前綴後面：übergesetzt／übersetzt。
- `aux` 要對（umgehen 對待 sein、umgehen 迴避 haben；übergehen 轉到 sein、übergehen 忽略 haben）。
- 例句裡可分動詞至少一句是拆開的，不可分的至少一句用完成式。

## 頁面

`TopicTabs` 三個分頁：

1. **規則**：一段說明（重音在前面 → 可分、具體；重音在後面 → 不可分、抽象，★★：有例外），兩組範例並排，重讀的部分用 `<strong>` 標出來，可播放（`SentenceRow` 或 `DeWordChip`）。
2. **成對動詞**：每組一張卡，左右兩欄：可分／不可分，各列重音、完成式、釋義、例句。
3. **聽重音練習**：出一組的某一句（只顯示句子、不顯示是哪一欄），使用者選「可分」或「不可分」，答完顯示另一個意思的例句做對照。

## 註冊

- `src/languages/de/index.ts`：`articles` 加 id `two-way`、title `兩用前綴：重音決定可不可分`、native `trennbar oder untrennbar`、summary 一句。
- `src/languages/de/allWords.ts`：`WORD_SOURCES` 加 `{ source: 'topics/twoWay', words: [...TWO_WAY.flatMap((p) => [p.sep, p.insep]), ...ONLY_ONE.flatMap((o) => o.words)] }`。

## 測試

- 每個 `DeWord` 過 `expectWord`；id 不重複；≥ 15 組；上面一定要有的都在。
- 每組：`sep.text === insep.text`；`sep.morph` 和 `insep.morph` 只差在第一個前綴後面是 `|` 還是 `+`；前綴在 `prefixes.ts` 的 kind 是 `both`。
- `stressSep.toLowerCase() === sep.text.toLowerCase()`，大寫的部分剛好是前綴；`stressInsep` 同理，大寫的部分在詞根裡、不在前綴裡。
- 完成式規則：`p2Insep` 以前綴開頭，而且 `p2Sep === prefix + 'ge' + p2Insep.slice(prefix.length)`（übersetzt → übergesetzt、umgangen → umgegangen）。
- 每個例句用 `expectVerbIn`（sep 用 sep 的 `DeWord`、insep 用 insep 的）；可分那邊至少一句是兩段；`gloss` 是中文。
- `ONLY_ONE` 每個 prefix ≥ 3 個詞，前綴 kind 是 `both`。
- 頁面渲染：`/de/topics/two-way` 畫得出來。
