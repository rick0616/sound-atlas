# AG-DE-10 工具：前綴拆解器＋動詞三態

先讀 [docs/antigravity/README.md](README.md)（尤其最後的〈德文〉）。分支：`ag/AG-DE-10-prefix-tool`。

## 目標

使用者遇到一個不熟的動詞（anerkennen、übersetzen、sich verfahren），想知道：它由哪些前綴組成、前綴可不可分、三態（Stammformen）怎麼變、zu 不定式怎麼寫。這份工作做一個工具和它背後的動詞引擎 `de/verbs.ts`（之後閱讀、歌詞要用它把 verstand 還原成 verstehen）。

規劃見 [docs/german-plan.md](../german-plan.md)〈1f〉。介面照下面寫，**不要改名**。

## 範本

- 引擎與工具：`src/languages/ja/conjugate.ts`、`conjugate.test.ts`、`src/languages/ja/tools/ConjugationTool.tsx`；`src/core/types.ts` 的 `LanguageTool`。
- 德文：`src/languages/de/prefixes.ts`（`VERB_PREFIXES`、`prefixInfo`）、`lexicon.ts`（`verbParts`）、`allWords.ts`（`allWords()`）。

## 1. `src/languages/de/verbs.ts`（不 import React）

```ts
export type Aux = 'haben' | 'sein' | 'haben/sein';

export interface StrongVerb {
  inf: string;      // 'kommen'
  pres3: string;    // 'kommt'（er／sie／es）；有變音、換母音的照實寫：'fährt'、'nimmt'
  praet: string;    // 'kam'
  p2: string;       // 'gekommen'
  aux: Aux;
  gloss: string;
}
/** 強變化、混合變化（denken – dachte – gedacht）與不規則動詞（sein、haben、werden、wissen、情態動詞）。 */
export const STRONG_VERBS: StrongVerb[];
/** 常用的弱變化基本動詞（≥ 300），只放原形；給 splitVerb 判斷「詞幹是不是真的動詞」。 */
export const WEAK_VERBS: string[];

export interface Stammformen {
  inf: string;      // 'ankommen'
  pres3: string;    // 'kommt an'（可分動詞拆開寫）
  praet: string;    // 'kam an'
  p2: string;       // 'angekommen'
  zuInf: string;    // 'anzukommen'、'zu verstehen'
  strong: boolean;
  aux?: Aux;        // 只有 STRONG_VERBS 裡、沒有前綴的才給；加前綴後可能改變（kommen sein → bekommen haben），弱變化也可能是 sein（reisen）
}
/** morph 用 DeWord 的寫法：'an|kommen'、'ver+stehen'、'an|er+kennen'、'über+setzen'。 */
export function stammformen(morph: string): Stammformen;

/** 把動詞拆成可能的前綴組合；詞幹是已知動詞的排前面。 */
export function splitVerb(text: string): { morph: string; known: boolean }[];
```

規則：

- 先用 `verbParts` 拆出前綴與基本動詞。基本動詞在 `STRONG_VERBS` 就用它的形；否則照弱變化。**整個字本身在 `STRONG_VERBS`**（vergessen、verlieren、beginnen、gewinnen、empfehlen 這種詞幹單獨不存在的）就直接用整個字。
- 弱變化：詞幹 ＋ -t／-te／ge-…-t；詞幹以 t、d 結尾，或子音＋m／n 結尾（atmen、öffnen、rechnen）加 e：arbeitet、arbeitete、gearbeitet；-eln、-ern 動詞去掉 n 當詞幹（lächelt、lächelte、gelächelt）；-ieren 的完成式不加 ge-（studiert）。
- 不可分前綴：完成式不加 ge-（verstanden、übersetzt、bekommen）。可分前綴：ge- 和 zu 插在可分前綴後面（angekommen、anzukommen）；兩層前綴 `an|er+kennen` → anerkannt（ge- 只看緊貼詞幹的那個前綴：不可分就不加）、anzuerkennen。
- 現在式、過去式：可分前綴移到最後，用空格分開（kommt an、kam an）；不可分的留在前面（versteht、verstand）。
- `splitVerb`：從字首試 `VERB_PREFIXES` 裡的前綴（最多兩層），剩下的詞幹在 `STRONG_VERBS` 或 `WEAK_VERBS` 就是 `known`；兩用前綴兩種都列（über|setzen、über+setzen）；整個字本身在表裡也列一個沒拆的。都不認識就回傳拆最長前綴的那種、`known: false`。

## 2. 工具 `src/languages/de/tools/PrefixTool.tsx`

- 輸入一個動詞原形（可以加 sich），列出 `splitVerb` 的每個可能：前綴 chip（可分、不可分用不同樣式，旁邊是 `prefixInfo(...).note`），下面一行 Stammformen 與 zu 不定式：「kommen – kommt – kam – ist gekommen」「ankommen – kommt an – kam an – angekommen」（有 `aux` 才在分詞前寫 ist／hat）。
- 如果 `allWords()` 裡有這個詞（同 `morph`），顯示它的釋義（`glossLine`）與同詞族（同 `root`）的其他動詞，用 `DeWordChip`。
- 若德文模組有 vocab 小節 `inseparable` 或 `separable`（AG-DE-1），前綴 chip 連到那裡（用 `useLang()` 檢查，沒有就不連）。
- 上面放幾個範例按鈕：anerkennen、übersetzen、verstehen、aufstehen、studieren、einladen。

## 註冊

- `src/languages/de/index.ts`：`tools` 最後加 id `prefix-split`、title `前綴拆解器`、description 一句。
- 這份工作沒有新的 `DeWord`，不加 `WORD_SOURCES`。

## 測試

`verbs.test.ts`（表格測試）：

| morph | pres3 | praet | p2 | zuInf |
|---|---|---|---|---|
| `kommen` | kommt | kam | gekommen | zu kommen |
| `an|kommen` | kommt an | kam an | angekommen | anzukommen |
| `be+kommen` | bekommt | bekam | bekommen | zu bekommen |
| `ver+stehen` | versteht | verstand | verstanden | zu verstehen |
| `auf|stehen` | steht auf | stand auf | aufgestanden | aufzustehen |
| `über|setzen` | setzt über | setzte über | übergesetzt | überzusetzen |
| `über+setzen` | übersetzt | übersetzte | übersetzt | zu übersetzen |
| `an|er+kennen` | erkennt an | erkannte an | anerkannt | anzuerkennen |
| `ein|laden` | lädt ein | lud ein | eingeladen | einzuladen |
| `studieren` | studiert | studierte | studiert | zu studieren |
| `aus|probieren` | probiert aus | probierte aus | ausprobiert | auszuprobieren |
| `arbeiten` | arbeitet | arbeitete | gearbeitet | zu arbeiten |
| `lächeln` | lächelt | lächelte | gelächelt | zu lächeln |
| `ver+gessen` | vergisst | vergaß | vergessen | zu vergessen |
| `mit|bringen` | bringt mit | brachte mit | mitgebracht | mitzubringen |

- `stammformen('kommen').aux === 'sein'`；`stammformen('an|kommen').aux`、`stammformen('arbeiten').aux` 是 undefined。
- `STRONG_VERBS` ≥ 150、`inf` 不重複、全部是小寫字母；每筆 `p2` 以 ge 開頭（除非 `inf` 本身以不可分前綴開頭，例如 beginnen、vergessen）；`WEAK_VERBS` ≥ 300、不和 `STRONG_VERBS` 重複。
- `splitVerb`：verstehen 第一個是 `ver+stehen`（known）；übersetzen 同時有 `über|setzen`、`über+setzen`；anerkennen 有 `an|er+kennen`；studieren 只有 `studieren`；beantworten 有 `be+antworten`。
- 一致性：`allWords()` 裡每個動詞跑 `stammformen(w.morph)` 不丟例外；`stammformen` 有給 `aux` 的，和那個 `DeWord` 的 `aux`（沒填就是 haben）相容：一樣，或其中一個是 `haben/sein`。
- 頁面渲染：`/de/tools` 出現前綴拆解器。
