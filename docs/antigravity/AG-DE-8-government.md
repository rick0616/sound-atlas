# AG-DE-8 文法：格的支配；專題：動詞＋介系詞

先讀 [docs/antigravity/README.md](README.md)（尤其最後的〈德文〉）。分支：`ag/AG-DE-8-government`，**疊在 AG-DE-7 之後**（兩個都改 `grammar`）。

## 目標

B2 常錯的是「這個動詞要接什麼」：sich freuen **auf**（還沒發生）／**über**（已經發生）、Angst **vor** ＋ Dat、helfen ＋ Dat、wegen ＋ Gen。這份工作做：

1. 文法頁：Genitiv 介系詞、Dativ 動詞、Genitiv 動詞、兩格介系詞（wo／wohin）、da-／wo- 複合詞。
2. 專題〈動詞＋介系詞〉：≥ 60 個固定搭配，依介系詞分組，附辨析與填空練習。

規劃見 [docs/german-plan.md](../german-plan.md)〈3e〉〈4a〉。

## 範本

- 文法頁資料：`src/languages/ja/grammar.ts`（`GrammarPoint`）；AG-DE-7 的 `src/languages/de/grammar/declension.ts`。
- 專題頁：AG-DE-3 的 `src/languages/de/topics/ConfusablesTopic.tsx`（填空練習的做法）、`src/components/TopicKit.tsx`。

## 檔案

- `src/languages/de/grammar/government.ts`、`government.test.ts`
- `src/languages/de/topics/verbPrep.ts`、`VerbPrepTopic.tsx`、`verbPrep.test.ts`

## 1. 文法頁 `GRAMMAR_GOVERNMENT: GrammarPoint[]`

`category` 都是 `'格的支配'`，至少這些 id：

| id | 內容 |
|---|---|
| `genitive-prepositions` | wegen、trotz、während、statt、aufgrund、innerhalb、außerhalb、angesichts、hinsichtlich、bezüglich、infolge、mithilfe；口語 wegen／trotz ＋ Dat 的現象（說明是口語，不要說是錯） |
| `dative-verbs` | helfen、danken、gehören、gefallen、folgen、begegnen（sein）、vertrauen、widersprechen、schaden、nützen、gratulieren、antworten（＋人）|
| `genitive-verbs` | bedürfen、gedenken、sich bedienen、sich vergewissern、jdn. einer Sache beschuldigen／verdächtigen／berauben（B2～C1，書面） |
| `two-way-prepositions` | an、auf、hinter、in、neben、über、unter、vor、zwischen：wohin ＋ Akk、wo ＋ Dat；legen／liegen、stellen／stehen、setzen／sitzen、hängen 成對 |
| `da-wo-compounds` | darauf／worauf：母音開頭加 r；指人不用（auf ihn、auf wen） |

每點 `examples` ≥ 3 句（自己寫），`forms` 列對照。

## 2. 專題 `verbPrep.ts`

```ts
export interface VerbPrep {
  id: string;            // 'freuen-auf'
  word: DeWord;          // 動詞（sich freuen）、名詞（Angst）或形容詞（interessiert）
  prep: string;          // 'auf'
  case: 'akk' | 'dat';
  gloss: string;         // '期待（還沒發生的事）'
  example: { sentence: string; pieces: string[]; gloss: string };
  noun?: DeWord;         // 用同一個介系詞的名詞：die Freude（über）
  contrast?: string;     // 對照的另一筆 id：'freuen-ueber'
}
export const VERB_PREPS: VerbPrep[];
/** da-／wo- 複合詞：('auf', 'da') → 'darauf'、('mit', 'wo') → 'womit' */
export function prepCompound(prep: string, head: 'da' | 'wo'): string;
```

≥ 60 筆。一定要有（id 照寫）：`freuen-auf`、`freuen-ueber`、`interessieren-fuer`、`interessiert-an`、`angst-vor`、`teilnehmen-an`、`abhaengen-von`、`kuemmern-um`、`warten-auf`、`denken-an`、`erinnern-an`、`antworten-auf`（`contrast` 寫 be- 及物化：note 裡提 etwas beantworten，連到 `/de/vocab/inseparable`）、`bestehen-aus`、`bestehen-auf`、`gewoehnen-an`、`verlassen-auf`、`beschweren-ueber`、`verzichten-auf`、`bewerben-um`、`bewerben-bei`。

注意：

- 一律只有 akk 或 dat 的介系詞要對：mit、von、zu、aus、bei、nach、seit ＋ Dat；für、um、gegen、durch、ohne ＋ Akk。兩格介系詞跟動詞固定一格：über 幾乎都 Akk，vor 幾乎都 Dat（★★，頁面上說明）。
- 例句裡介系詞要出現（或用 da-／wo- 複合詞），一部分句子故意用 darauf／worauf，練到複合詞。

## 頁面 `VerbPrepTopic.tsx`

`TopicTabs` 三個分頁：

1. **依介系詞**：一排介系詞 chip（`CategoryChips`），選了列出那個介系詞的搭配，標 Akk／Dat；上面有搜尋框。
2. **對照**：所有有 `contrast` 的成對並排（freuen auf／über、bestehen aus／auf、bewerben um／bei…）。
3. **填空**：隨機出例句，介系詞（或複合詞）挖空，四選一（選項是其他介系詞），答完顯示格與解釋。

## 註冊

- `src/languages/de/index.ts`：`grammar` 在 `...GRAMMAR_DECLENSION` 後面加 `...GRAMMAR_GOVERNMENT`；`articles` 加 id `verb-prep`、title `動詞＋介系詞：sich freuen auf 還是 über`、native `Verben mit Präpositionen`、summary 一句。
- `src/languages/de/allWords.ts`：`WORD_SOURCES` 加 `{ source: 'topics/verbPrep', words: VERB_PREPS.flatMap((v) => (v.noun ? [v.word, v.noun] : [v.word])) }`。

## 測試

- `government.test.ts`：id 不重複、上表 id 都在、每點 `examples` ≥ 3、例句過 `isCleanSentence`、`gloss` 是中文；`genitive-prepositions` 的 `forms` 或內容涵蓋上面 12 個介系詞。
- `verbPrep.test.ts`：
  - 每個 `DeWord` 過 `expectWord`；id 不重複；≥ 60 筆；上面一定要有的都在。
  - `contrast` 指到存在的 id，而且兩邊互指。
  - 一律 Dat／一律 Akk 的介系詞，`case` 要對。
  - 例句：動詞用 `expectVerbIn`；名詞、形容詞的 `pieces` 只有一段，且以 `word.text` 開頭（形容詞可能有詞尾）。句子裡有 `prep` 這個字，或有 `prepCompound(prep, 'da')`／`prepCompound(prep, 'wo')`；全部例句裡至少 5 句用複合詞。
  - `prepCompound`：auf → darauf／worauf、an → daran、über → darüber、mit → damit／womit、für → dafür、um → darum、aus → daraus、von → davon。
- 頁面渲染：`/de/grammar`、`/de/topics/verb-prep`。
