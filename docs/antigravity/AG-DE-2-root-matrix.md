# AG-DE-2 專題：詞根矩陣

先讀 [docs/antigravity/README.md](README.md)（尤其最後的〈德文〉）。分支：`ag/AG-DE-2-root-matrix`。

## 目標

同一個詞根加上不同前綴，就是一整排意思相近又不同的動詞：stehen → verstehen、bestehen、entstehen、gestehen、aufstehen、widerstehen。把 30 個高頻詞根排成「詞根 × 前綴」的矩陣，讓使用者一次看到一整個家族。可以從兩個方向看：**依詞根**（一個詞根的所有前綴動詞）和**依前綴**（一個前綴跨所有詞根，看出它的用法）。

規劃見 [docs/german-plan.md](../german-plan.md)〈1b〉。

## 範本

- 專題頁結構：`src/languages/ja/topics/LoanwordsTopic.tsx`、`loanwords.ts`、`loanwords.test.ts`；分頁籤用 `TopicTabs`，篩選用 `CategoryChips`、`textMatches`（`src/components/TopicKit.tsx`）。
- 德文元件：`src/languages/de/DeWordChip.tsx`。

## 檔案

- `src/languages/de/topics/rootMatrix.ts`、`RootMatrixTopic.tsx`、`rootMatrix.test.ts`

## 內容

```ts
export interface RootRow {
  id: string;       // 詞根代號，同 DeWord.root：'steh'
  verb: DeWord;     // 基本動詞 stehen（morph 'stehen'）
  verbs: DeWord[];  // 加前綴的動詞；一個意思一筆（unterhalten 娛樂、sich unterhalten 聊天是兩筆）
  note?: string;    // 這個家族的重點或陷阱
}
export const ROOT_ROWS: RootRow[];
/** 表頭的前綴順序：不可分、兩用、可分。 */
export const COLUMNS: string[];
```

30 個詞根（代號）：steh、halt、fall、stell、leg、setz、zieh、nehm、geb、komm、fahr、trag、sprech、schreib、such、lass、kenn、rat、richt、greif、sorg、deck、schlag、brech、schließ、geh、seh、tret、bring、bind。

每個詞根挑**常用的**前綴動詞（B1～C1），每排至少 6 個、至少 3 個不可分、2 個可分。下面這些一定要有：

| 詞根 | 一定要有 |
|---|---|
| steh | verstehen、bestehen、entstehen、gestehen、aufstehen、widerstehen |
| halt | behalten、erhalten、enthalten、sich verhalten、unterhalten（`unter+halten`） |
| sorg | besorgen、versorgen、entsorgen |
| zieh | erziehen、beziehen、entziehen、anziehen、umziehen（搬家，`um|ziehen`，`aux: 'sein'`） |
| nehm | unternehmen（`unter+nehmen`）、übernehmen（`über+nehmen`）、annehmen、teilnehmen、wahrnehmen |
| komm | bekommen、entkommen、ankommen、umkommen |
| fahr | erfahren、sich verfahren、abfahren |
| such | besuchen、versuchen、untersuchen（`unter+suchen`） |
| kenn | erkennen、bekennen、anerkennen（`an|er+kennen`） |

注意：

- 完成式助動詞要對：kommen sein，但 bekommen haben；fahren 大多 sein，erfahren haben。和基本動詞不同、或是 sein 的，都要填 `aux`（基本動詞本身也是）。
- 兩用前綴（über、um、unter、durch、wider、wieder）的動詞，`|`／`+` 要和意思一致：unterhalten「娛樂、維持」是 `unter+halten`。
- 矩陣的空格**不要**寫「不存在」：沒收的組合就留空。

## 頁面

`TopicTabs` 兩個分頁：

1. **依詞根**：每個詞根一張卡，標題是基本動詞（可點），下面把前綴動詞分成「不可分」「兩用」「可分」三列，用 `DeWordChip`（`showMorph`）。上面有搜尋框（德文或中文都能搜）。
2. **依前綴**：一排前綴 chip，選一個就列出所有詞根裡用這個前綴的動詞與釋義，讓使用者看出前綴的用法。若德文模組有 `vocab` 小節 `inseparable`（AG-DE-1），在不可分前綴旁加連結到 `/de/vocab/inseparable`（用 `useLang()` 檢查，沒有就不顯示）。

## 註冊

- `src/languages/de/index.ts`：`articles` 加 id `root-matrix`、title `詞根矩陣：一個詞根，一整排前綴動詞`、native `Wortfamilien`、summary 一句。
- `src/languages/de/allWords.ts`：`WORD_SOURCES` 加 `{ source: 'topics/rootMatrix', words: ROOT_ROWS.flatMap((r) => [r.verb, ...r.verbs]) }`。

## 測試

- 每個 `DeWord` 過 `expectWord`；`ROOT_ROWS` 剛好是上面 30 個代號、不重複。
- 每排：`verb.root === id`、`verb.morph` 沒有前綴；每個 `verbs` 的 `root === id`、`verbParts(morph).base === verb.text`；同一排沒有重複的（`morph`＋`refl`）；數量與不可分／可分的下限。
- `COLUMNS` 涵蓋所有用到的前綴，而且都在 `prefixes.ts`。
- 上表「一定要有」的都在（寫成固定測試），umziehen（搬家）`aux` 是 sein、bekommen 不是 sein。
- 頁面渲染：`/de/topics/root-matrix` 畫得出來。
