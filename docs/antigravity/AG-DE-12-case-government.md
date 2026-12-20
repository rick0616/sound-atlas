# AG-DE-12 文法：格的支配

先讀 [docs/antigravity/README.md](README.md)（尤其最後的〈德文〉）。分支：`ag/AG-DE-12-case-government`，**疊在 AG-DE-7 之後**（兩個都改 `grammar`）。

> 這份原本是 AG-DE-8 的前半；動詞＋介系詞拆出去成為 [AG-DE-8](AG-DE-8-verb-prep.md)。

## 目標

除了動詞＋介系詞，「這個字要接哪一格」還有幾種：Genitiv 介系詞（wegen、trotz）、要接 Dativ 的動詞（helfen、gefallen）、書面的 Genitiv 動詞（bedürfen）、兩格介系詞（wohin ＋ Akk、wo ＋ Dat）。這份工作做成文法頁。

規劃見 [docs/german-plan.md](../german-plan.md)〈3e〉。

## 範本

- `src/languages/ja/grammar.ts`（`GrammarPoint`）、`grammar.test.ts`；AG-DE-7 的 `src/languages/de/grammar/declension.ts`。

## 檔案

- `src/languages/de/grammar/government.ts`、`government.test.ts`

## 內容 `GRAMMAR_GOVERNMENT: GrammarPoint[]`

`category` 都是 `'格的支配'`，`level` 用 `'B1'`／`'B2'`／`'C1'`，至少這些 id：

| id | 內容 |
|---|---|
| `genitive-prepositions` | wegen、trotz、während、statt、aufgrund、innerhalb、außerhalb、angesichts、hinsichtlich、bezüglich、infolge、mithilfe；口語 wegen／trotz ＋ Dat 的現象（說明是口語，不要說是錯） |
| `dative-verbs` | helfen、danken、gehören、gefallen、folgen、begegnen（sein）、vertrauen、widersprechen、schaden、nützen、gratulieren、antworten（＋人） |
| `genitive-verbs` | bedürfen、gedenken、sich bedienen、sich vergewissern、jdn. einer Sache beschuldigen／verdächtigen／berauben（B2～C1，書面） |
| `two-way-prepositions` | an、auf、hinter、in、neben、über、unter、vor、zwischen：wohin ＋ Akk、wo ＋ Dat；legen／liegen、stellen／stehen、setzen／sitzen、hängen 成對 |
| `fixed-prepositions` | 一律 Dat（aus、bei、mit、nach、seit、von、zu、gegenüber）、一律 Akk（durch、für、gegen、ohne、um、bis） |

每點 `examples` ≥ 3 句（自己寫），`forms` 用 `{ when, form, example }` 列對照。動詞＋介系詞不在這裡講：`dative-verbs` 的 notes 加一句，指向專題〈動詞＋介系詞〉（`/de/topics/verb-prep`）。

## 註冊

- `src/languages/de/index.ts`：`grammar` 在 `...GRAMMAR_DECLENSION` 後面加 `...GRAMMAR_GOVERNMENT`。
- 沒有新的 `DeWord`，不加 `WORD_SOURCES`。

## 測試 `government.test.ts`

- id 不重複、上表 id 都在、每點 `examples` ≥ 3、例句過 `isCleanSentence`、`gloss` 是中文。
- `genitive-prepositions` 的內容（`forms`、`examples`、`meaning` 合起來）涵蓋上面 12 個介系詞；`fixed-prepositions` 涵蓋上面 14 個。
- 頁面渲染：`/de/grammar` 出現這些文法點。
