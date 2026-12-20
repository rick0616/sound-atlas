# AG-DE-5 背單字：後綴 → 詞類與性、形容詞後綴、動詞化

先讀 [docs/antigravity/README.md](README.md)（尤其最後的〈德文〉）。分支：`ag/AG-DE-5-suffixes`。

## 目標

名詞的性大半可以從後綴看出來（-ung 一定是 die），形容詞的後綴決定語氣（kindlich 像孩子／kindisch 幼稚）。這份工作把這些整理成三個背單字小節，每條規則標可靠度與例外。

規劃見 [docs/german-plan.md](../german-plan.md)〈2b〉〈2c〉〈2d〉，表格直接照那裡的列。

## 範本

- 背單字頁：`src/languages/ja/vocab.ts`、`src/pages/Vocab.tsx`。
- 德文：`src/languages/de/DeGroups.tsx`（`DeGroup` 的欄位就是「線索 → 結果」、星等、例外）。

## 檔案

- `src/languages/de/vocab/suffixes.ts`、`Suffixes.tsx`、`suffixes.test.ts`

## 內容

```ts
import type { DeGroup } from '../DeGroups';
import type { Gender } from '../lexicon';

export interface SuffixGroup extends DeGroup {
  suffix?: string;   // 'ung'（小寫、沒有連字號）；複合詞那組沒有
  gender?: Gender;   // 規則預測的性；形容詞、動詞的組沒有
}
export const NOUN_SUFFIXES: SuffixGroup[];   // 2b
export const ADJ_SUFFIXES: SuffixGroup[];    // 2c 能產後綴（-bar、-los…）
export interface AdjContrast {
  id: string;
  title: string;             // '-lich／-isch'
  pairs: { words: DeWord[]; note: string }[];  // [kindlich, kindisch] + 差別
}
export const ADJ_CONTRASTS: AdjContrast[];   // 2c 辨析
export const VERB_FORMATION: SuffixGroup[];  // 2d
```

### 1. 名詞：後綴 → 性（`NOUN_SUFFIXES`）

照計畫 2b 的表，每個後綴一組（-ung、-heit、-keit 分開），至少 12 組、每組 ≥ 5 個詞。`stars` 先照表上給，之後 Claude 會用字典資料驗證並調整，**不要自己改星等**。例外放 `except`，例如：

- -ung：`except` 放 der Sprung、der Schwung（它們的 ung 是詞根的一部分，`morph` 是 `Sprung`，不是 `Spr+ung`）。
- -ment：`except` 放 der Moment。
- 複合詞那組（`suffix` 不填）：例子是 die Haustür、der Bahnhof…，`note` 說「看最後一個詞」；`except` 放 die Demut、die Anmut（Mut 是 der）。

### 2. 形容詞（`ADJ_SUFFIXES`、`ADJ_CONTRASTS`）

- 能產後綴：-bar、-los、-voll、-reich、-arm、-mäßig、-wert、-würdig、-fähig、-sam，每個 ≥ 4 個詞。
- 辨析：-lich／-isch（kindlich／kindisch、herrlich／herrisch、weiblich／weibisch）、-lich／-ig（geistlich／geistig、verständlich／verständig、zweitäglich／zweitägig）、-lich／-haft（schmerzlich／schmerzhaft）、一個詞根的整組（ehrlich、ehrbar、ehrenhaft、ehrgeizig）。

### 3. 動詞化（`VERB_FORMATION`）

-ieren（studieren、reparieren）、-eln（lächeln、streicheln：反覆、輕微）、-igen（reinigen、beschädigen），每組 ≥ 4 個詞，`cue` 寫來源（「名詞＋-igen」）。形容詞 ＋ ver-／er-／be- 變動詞（verbessern、erleichtern、befreien）屬於 AG-DE-1，這裡只在 note 連到 `/de/vocab/inseparable`，不重複收。

注意：

- **要不要切開後綴**：德語本身的後綴（-ung、-heit、-keit、-schaft、-chen、-lein、-ling、-nis、-er、-ei、-e）要在 `morph` 切開，例：`Frei+heit`、`Er+fahr+ung`、`Lehr+er`、`Größ+e`。外來後綴（-ion、-tät、-enz、-anz、-ie、-ik、-ur、-ment、-um、-ismus、-ist、-ant、-ent）不切，`morph` 就是整個詞，`root` 是整個詞的小寫。
- 要切的組只收**看得出來源**的詞：-e 組收 die Größe（groß）、die Länge（lang）、die Sprache（sprech／sprach）這種，不收 die Lampe；-chen 組收 das Häuschen（Haus），不收 das Mädchen。
- 名詞化動詞（das Lesen、das Essen）不做成一組，在 -chen 組的 note 提一句「動詞原形當名詞也是 das」即可。
- 詞根代號：Freiheit 的 `root` 是 `frei`；kindlich 的 `root` 是 `kind`。需要變音的拼法（Größe 的 größ、täglich 的 täg）加到 `roots.ts`。

## 頁面

三個背單字小節（`VocabSection`，用 `Component`）：

1. id `noun-gender`，title `名詞的性：看後綴`：`DeGroups` 顯示 `NOUN_SUFFIXES`，每組標題旁標出預測的性（用 `Article` 的顏色）。
2. id `adjective-suffixes`，title `形容詞後綴：-lich、-isch、-ig、-bar…`：先 `ADJ_CONTRASTS`（成對並排），再 `ADJ_SUFFIXES`。
3. id `verb-formation`，title `動詞化：-ieren、-eln、-igen`。

## 註冊

- `src/languages/de/index.ts`：`vocab` 加這三節，放在既有小節之後。
- `src/languages/de/allWords.ts`：`WORD_SOURCES` 加 `{ source: 'vocab/suffixes', words: [...] }`（所有組的 `words` 與 `except`、所有辨析的詞）。

## 測試

- 每個 `DeWord` 過 `expectWord`；id 不重複。
- `NOUN_SUFFIXES` ≥ 12 組、每組 ≥ 5 詞；有 `suffix` 的組：每個 `words` 都是名詞、`text` 以後綴結尾、`gender === group.gender`；德語後綴的組（上面那張清單，寫在測試裡）另外檢查 `parseMorph(morph).segments` 最後一段（小寫）等於後綴，外來後綴的組檢查 `morph` 裡沒有 `+`。
- 每個 `except`：要嘛 `gender` 不同，要嘛（德語後綴的組）最後一段不是後綴（Sprung）。
- 固定測試：-ung 組的 `except` 有 Sprung；-ment 組有 Moment（der）；複合詞組的 `except` 有 Demut（die）；-chen、-lein 組沒有例外。
- `ADJ_SUFFIXES`：每個詞 `pos === 'A'`、最後一段等於後綴、每組 ≥ 4；`ADJ_CONTRASTS` 裡有 kindlich／kindisch 這一對。
- `VERB_FORMATION`：每個詞 `pos === 'V'`。
- 頁面渲染：`/de/vocab/noun-gender`、`/de/vocab/adjective-suffixes`、`/de/vocab/verb-formation`。
