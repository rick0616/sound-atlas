# AG-DE-3 專題：易混淆動詞組＋填空練習

先讀 [docs/antigravity/README.md](README.md)（尤其最後的〈德文〉）。分支：`ag/AG-DE-3-confusables`。

## 目標

使用者每個詞都背過，放在一起就混：erhalten／behalten／enthalten／sich verhalten。這份工作收 40 組易混淆的詞，每組寫出**怎麼分**，並附填空例句：句子挖空，選項就是這一組的詞。

規劃見 [docs/german-plan.md](../german-plan.md)〈1c〉。

## 範本

- 專題頁：`src/languages/ja/topics/LoanwordsTopic.tsx`（有小練習）、`src/components/TopicKit.tsx`（`SentenceRow`、`Chip`、`TopicTabs`）。
- 德文：`src/languages/de/DeWordChip.tsx`、`testKit.ts` 的 `expectVerbIn`。

## 檔案

- `src/languages/de/topics/confusables.ts`、`ConfusablesTopic.tsx`、`confusables.test.ts`

## 內容

```ts
export interface ClozeItem {
  answer: number;     // 正確答案是 words 的第幾個
  sentence: string;   // 完整句子
  pieces: string[];   // 答案在句子裡的樣子：['erhalten']，可分動詞拆開時 ['erkenne', 'an']
  gloss: string;      // 整句中文翻譯
}
export interface ConfusableSet {
  id: string;
  title: string;      // 'erhalten／behalten／enthalten／sich verhalten'
  words: DeWord[];    // ≥ 2；多為動詞，也可以有名詞（das Verfahren）
  tip: string;        // 怎麼分：一兩句，抓住差別
  items: ClozeItem[]; // 每個詞至少一題
}
export const CONFUSABLES: ConfusableSet[];
```

至少 40 組。下面這些一定要有（id 照寫）：

| id | 詞 |
|---|---|
| `halten` | erhalten、behalten、enthalten、sich verhalten |
| `fahren` | erfahren、sich verfahren、das Verfahren |
| `lassen` | entlassen、verlassen、erlassen、überlassen |
| `kennen` | erkennen、bekennen、anerkennen |
| `raten` | beraten、verraten、erraten |
| `stellen` | bestellen、erstellen、herstellen、darstellen、feststellen、vorstellen |
| `ziehen` | erziehen、beziehen、entziehen；另加 verzeihen（拼法陷阱：verziehen／verzeihen） |
| `setzen` | ersetzen、versetzen、besetzen、übersetzen（翻譯） |
| `sprechen` | versprechen、besprechen、entsprechen、widersprechen |
| `tragen` | ertragen、vertragen、betragen、übertragen、beitragen |
| `sorgen` | besorgen、versorgen、entsorgen |
| `greifen` | begreifen、ergreifen、angreifen、eingreifen |
| `richten` | berichten、errichten、unterrichten、einrichten |
| `kommen` | bekommen、entkommen、umkommen、ankommen |

其餘自己挑 B2 常混的（例：mieten／vermieten、leihen／verleihen／ausleihen、sich erinnern／erinnern／merken、lernen／lehren、legen／liegen、setzen／sitzen、stellen／stehen）。

注意：

- 例句要讓**只有一個答案說得通**；兩個都通的題目不要放。
- 例句時態要多樣（現在式、完成式、過去式、zu 不定式），可分動詞至少有一半是拆開的。
- 釋義給「在這個意思下」的翻譯；多義詞（versprechen 承諾／sich versprechen 口誤）是兩筆不同的 `DeWord`（`refl` 不同）。

## 頁面

`TopicTabs` 兩個分頁：

1. **對照表**：每組一張卡，詞用 `DeWordChip`，下面是 `tip`，可展開看所有例句（`SentenceRow`，答案的片段加粗）。
2. **填空練習**：可選「全部」或某一組，隨機出題。句子裡答案的每個片段換成「＿＿＿」，選項是那一組的詞（顯示 sich 與冠詞），點了之後顯示對錯、完整句子（可播放）、翻譯與 `tip`，再按「下一題」。記錄這一輪答對幾題（存在元件 state 就好，不用存檔）。

## 註冊

- `src/languages/de/index.ts`：`articles` 加 id `confusables`、title `易混淆動詞：一組一組分清楚`、native `Verwechslungsgefahr`、summary 一句。
- `src/languages/de/allWords.ts`：`WORD_SOURCES` 加 `{ source: 'topics/confusables', words: CONFUSABLES.flatMap((s) => s.words) }`。

## 測試

- 每個 `DeWord` 過 `expectWord`；id 不重複；至少 40 組，上表的 id 與詞都在（固定測試）。
- 每組 ≥ 2 個詞，`tip` 非空；每個詞至少一題；`answer` 在範圍內。
- 每題：動詞用 `expectVerbIn(sentence, words[answer], pieces, …)`；名詞只有一段，而且以名詞的 `text` 開頭。每個片段在句子裡**只出現一次**（挖空才不會有歧義）。`gloss` 是中文。
- 至少一半的可分動詞題目是拆開的（兩段）。
- 頁面渲染：`/de/topics/confusables` 畫得出來。
