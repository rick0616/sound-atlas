# AG-DE-7 變格引擎、變格表工具、變格文法頁

先讀 [docs/antigravity/README.md](README.md)（尤其最後的〈德文〉）。分支：`ag/AG-DE-7-declension`。

## 目標

形容詞詞尾的 48 格表背不起來，但其實只有一條規則：**一個名詞片語裡，性與格的「訊號」（-r、-s、-m、-n、-e）至少要出現一次；冠詞帶了，形容詞就退成 -e／-en；冠詞沒帶，形容詞自己帶。**這份工作做三件事：

1. 變格引擎 `de/decline.ts`（純邏輯，之後字典、單字卡、閱讀都會用）。
2. 工具〈變格表〉：選名詞、冠詞、形容詞，列出四格單複數，**用顏色標出訊號落在哪個字**；另有練習模式。
3. 文法頁：用「訊號」講形容詞詞尾、n-Deklination、名詞化形容詞。

規劃見 [docs/german-plan.md](../german-plan.md)〈3a〉〈3b〉〈3c〉〈3d〉〈3f〉。介面照下面寫，**不要改名**。

## 範本

- 引擎與工具：`src/languages/ja/conjugate.ts`、`conjugate.test.ts`、`src/languages/ja/tools/ConjugationTool.tsx`；`src/core/types.ts` 的 `LanguageTool`。
- 文法頁資料：`src/languages/ja/grammar.ts`（`GrammarPoint`）、`grammar.test.ts`。

## 1. `src/languages/de/decline.ts`（不 import React）

```ts
import type { DeWord, Gender } from './lexicon';

export type Case = 'nom' | 'akk' | 'dat' | 'gen';
export type Num = 'sg' | 'pl';
/** def der、dies dieser、indef ein、kein kein、poss mein/dein/…、none 沒有冠詞 */
export type Det = 'def' | 'dies' | 'indef' | 'kein' | 'poss' | 'none';
export type Ending = 'e' | 'en' | 'er' | 'es' | 'em';

export const CASES: Case[];                    // ['nom', 'akk', 'dat', 'gen']
export const CASE_LABEL: Record<Case, string>; // '主格 Nominativ' …

export interface NounInfo {
  text: string;
  gender: Gender;
  plural: string | null;  // 完整複數形；null = 沒有複數
  nDekl?: boolean;        // n-Deklination（der Kollege → den Kollegen）
  oblique?: string;       // n-Deklination 單數非主格的形，預設 -e 結尾加 n、其他加 en；不同時要寫：Herr → 'Herrn'、Nachbar → 'Nachbarn'
  genSg?: string;         // 單數屬格，蓋過預設；der Name → 'Namens'、der Film → 'Films'
  sg?: Partial<Record<Case, string>>;  // 其他不規則單數形；das Herz → { dat: 'Herzen', gen: 'Herzens' }
}
/** 從 DeWord 做 NounInfo（複數用 lexicon.ts 的 pluralOf）。 */
export function nounInfo(w: DeWord, extra?: Omit<NounInfo, 'text' | 'gender' | 'plural'>): NounInfo;

export function declineNoun(n: NounInfo, c: Case, num: Num): string | null;  // 沒有複數時複數回傳 null
/** '' 表示沒有冠詞（none，以及 indef 的複數）。poss 傳 'mein' 'dein' 'sein' 'ihr' 'unser' 'euer' 'Ihr'。 */
export function determiner(det: Det, gender: Gender, c: Case, num: Num, poss?: string): string;
export function adjEnding(det: Det, gender: Gender, c: Case, num: Num): Ending;
/** 加詞尾前的形：hoch → hoh、dunkel → dunkl、teuer → teur、其他不變。 */
export function adjStem(adj: string): string;

export interface NP {
  det: string; adj: string; noun: string;
  /** 誰帶了性與格的訊號：冠詞、形容詞、名詞本身（guten Weines 的 -es），或都沒有（ein Mann） */
  signal: 'det' | 'adj' | 'noun' | 'none';
}
export function declineNP(n: NounInfo, det: Det, adj: string | null, c: Case, num: Num, poss?: string): NP | null;
/** 名詞化形容詞，回傳大寫開頭的形：('bekannt', 'indef', 'm', 'nom', 'sg') → 'Bekannter' */
export function nominalized(adj: string, det: Det, gender: Gender, c: Case, num: Num): string;
```

規則：

- 冠詞：der／dieser 類照表；ein、kein、所有格同一套（陽性主格、中性主格與受格沒有詞尾）；ein 沒有複數（`indef` 複數 = 沒有冠詞）；euer 加詞尾時去 e（eure、eurem），unser 不去（unsere）。
- 形容詞：def／dies 後面只有 5 格是 -e（三性主格單數、陰性與中性受格單數），其餘 -en；indef／kein／poss 後面：冠詞沒詞尾的三格用強變化（-er、-es、-es），其餘同 def；none（以及 indef 複數）用強變化，但陽性、中性屬格單數用 -en。
- 名詞：陽性、中性屬格單數加 -es（以 s、ß、x、z、tz、sch 結尾，或只有一個音節且以子音結尾：Hauses、Mannes、Tages）或 -s（其他：Vaters、Autos、Zimmers）；`genSg` 蓋過預設。複數與格加 -n，除非複數已經以 -n 或 -s 結尾（Kindern、Frauen、Autos）。n-Deklination：單數主格以外都用 `oblique`，屬格也是（除非有 `genSg`）。
- `signal`：冠詞有詞尾（不是空字串、也不是沒詞尾的 ein／kein／mein…）→ `det`；否則有形容詞而且是強變化詞尾 → `adj`；否則陽性、中性屬格單數 → `noun`；其他 → `none`。

## 2. 工具 `src/languages/de/tools/DeclensionTool.tsx`

- 名詞清單 `src/languages/de/tools/declNouns.ts`：`export const DECL_NOUNS: { word: DeWord; info: NounInfo }[]`，≥ 40 個常用名詞，三性都有，含 ≥ 10 個 n-Deklination（Kollege、Junge、Student、Präsident、Mensch、Nachbar、Herr、Name、Gedanke、Löwe…）與 das Herz。也可以自己輸入：名詞、性、複數、是否 n-Deklination。
- 選冠詞類型（所有格再選 mein／dein…）、輸入形容詞（可留空），列出 4 格 × 單複數的表；每格三個字，帶訊號的那個字加 class `de-signal`（加在 `src/styles.css` 最後，淺色、深色模式都要看得清楚）。下面一行說明這一格為什麼是這個詞尾（引用規則 1～3）。
- 練習模式：隨機挑名詞、冠詞、形容詞、格、數，顯示「mit ＿＿ (ein) ＿＿ (alt) Freund」這種題目，使用者打冠詞與形容詞，按「檢查」顯示對錯與正確答案。

## 3. 文法頁 `src/languages/de/grammar/declension.ts`

`export const GRAMMAR_DECLENSION: GrammarPoint[]`，`category` 都是 `'變格'`，`level` 用 `'B1'`／`'B2'`，至少這些 id：

| id | 內容 |
|---|---|
| `signal-rule` | 訊號規則：三條規則取代 48 格（計畫 3b 的寫法） |
| `adj-after-der` | der／dieser 後面：-e 或 -en |
| `adj-after-ein` | ein／kein／mein 後面：三格要自己帶訊號 |
| `adj-no-article` | 沒有冠詞：形容詞像冠詞，屬格例外 -en（guten Weines） |
| `n-deklination` | 哪些名詞、Herr、Name 類（-ns）、das Herz |
| `nominalized-adj` | der Bekannte／ein Bekannter、der Deutsche、der Beamte（但 die Beamtin）、etwas Neues、nichts Besonderes、alles Gute |
| `genitive-s` | -s 還是 -es |
| `dative-plural` | 複數與格加 -n |

每點的 `forms` 用 `{ when, form, example }` 列對照，`examples` ≥ 3 句（自己寫）。

## 註冊

- `src/languages/de/index.ts`：`tools` 加 id `declension`、title `變格表`、description 一句；`grammar` 改成 `[...GRAMMAR_DECLENSION]`（之後 AG-DE-12 會在後面加自己的）。
- `src/languages/de/allWords.ts`：`WORD_SOURCES` 加 `{ source: 'tools/declNouns', words: DECL_NOUNS.map((d) => d.word) }`。

## 測試

`decline.test.ts`（表格測試，每一列寫成 `[輸入…, 期待]`）：

- `declineNoun`：Mann 屬格單數 Mannes、與格複數 Männern；Frau 屬格單數 Frau；Kind 與格複數 Kindern；Auto 屬格 Autos、與格複數 Autos；Haus 屬格 Hauses；Vater 屬格 Vaters；Kollege 受格單數 Kollegen；Student 與格單數 Studenten；Herr 受格單數 Herrn、主格複數 Herren；Name 屬格 Namens、與格 Namen；Herz 受格 Herz、與格 Herzen、屬格 Herzens。
- `declineNP`（三個字用空格接起來比，空字串省略）與 `signal`：

| 名詞 | det | adj | 格 | 數 | 結果 | signal |
|---|---|---|---|---|---|---|
| Mann | indef | gut | nom | sg | ein guter Mann | adj |
| Mann | def | gut | akk | sg | den guten Mann | det |
| Kind | def | klein | nom | sg | das kleine Kind | det |
| Frau | dies | jung | dat | sg | dieser jungen Frau | det |
| Haus | poss unser | alt | akk | sg | unser altes Haus | adj |
| Wohnung | poss euer | neu | dat | sg | eurer neuen Wohnung | det |
| Wein | none | gut | gen | sg | guten Weines | noun |
| Wasser | none | kalt | dat | sg | kaltem Wasser | adj |
| Freund | kein | gut | nom | pl | keine guten Freunde | det |
| Freund | none | gut | nom | pl | gute Freunde | adj |
| Freund | indef | gut | dat | pl | guten Freunden | adj |
| Berg | def | hoch | nom | sg | der hohe Berg | det |
| Zimmer | indef | dunkel | nom | sg | ein dunkles Zimmer | adj |
| Auto | none | teuer | nom | pl | teure Autos | adj |
| Mann | indef | （無） | nom | sg | ein Mann | none |

- `nominalized`：bekannt def m nom sg → Bekannte；indef m nom sg → Bekannter；none pl nom → Bekannte；def m dat sg → Bekannten；deutsch def f nom sg → Deutsche；neu none n nom sg → Neues。
- 全表一致性：對 `DECL_NOUNS` 每個名詞、每種冠詞、有無形容詞、4 格 × 2 數都跑一次，不丟例外；`signal` 不是 `none` 的格，訊號那個字真的以 r、s、m、n、e 結尾。
- `declNouns`：每個 `word` 過 `expectWord`，`info` 和 `nounInfo(word, …)` 一致（性、複數）。
- `grammar/declension.test.ts`：id 不重複、上表 id 都在、每點 `examples` ≥ 3、例句過 `isCleanSentence`、`gloss` 是中文。
- 頁面渲染：`/de/tools`、`/de/grammar` 畫得出來（工具與文法頁出現）。
