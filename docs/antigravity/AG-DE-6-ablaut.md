# AG-DE-6 專題：母音交替名詞詞族

先讀 [docs/antigravity/README.md](README.md)（尤其最後的〈德文〉）。分支：`ag/AG-DE-6-ablaut`，**疊在 AG-DE-2 之後**（要改 `RootMatrixTopic.tsx`）。

## 目標

強變化動詞的詞幹常常不加後綴直接當名詞，母音換成過去式或分詞的母音：ziehen – zog – gezogen → der Zug → Anzug、Bezug、Umzug、Vorzug、Entzug。把這些名詞接到詞根矩陣下面，背一個詞根就同時背到動詞和名詞。

規劃見 [docs/german-plan.md](../german-plan.md)〈2a〉，那張表的 10 個家族都要收。

## 範本

- 專題頁：`src/languages/ja/topics/LoanwordsTopic.tsx`；`src/components/TopicKit.tsx`。
- 德文：`src/languages/de/roots.ts`（Zug 在 zieh 的拼法裡）、`DeWordChip.tsx`；AG-DE-2 的 `src/languages/de/topics/rootMatrix.ts`。

## 檔案

- `src/languages/de/topics/ablaut.ts`、`AblautTopic.tsx`、`ablaut.test.ts`
- 修改 `src/languages/de/topics/RootMatrixTopic.tsx`：「依詞根」的卡片下面，若 `ABLAUT` 有同 id 的家族，加一列「名詞」（基本名詞＋加前綴的名詞），連到這個專題頁。

## 內容

```ts
export interface AblautPair {
  noun: DeWord;      // der Zufall
  verb: DeWord;      // zufallen
  same: boolean;     // 意思是否還對得上：Zufall（巧合）≠ zufallen（落到某人身上）→ false
  note?: string;
}
export interface AblautFamily {
  id: string;                 // 詞根代號，同 DeWord.root：'zieh'
  verb: DeWord;               // ziehen
  principal: string;          // 'ziehen – zog – gezogen'
  base: DeWord | { bound: string; gender: Gender };
                              // der Zug；不能單獨用的寫 { bound: 'trag', gender: 'm' }（Vertrag、Beitrag…）
  nouns: DeWord[];            // 加前綴的名詞 ≥ 4
  pairs: AblautPair[];        // 名詞 vs 同前綴動詞，特別是意思已經分開的
  note?: string;
}
export const ABLAUT: AblautFamily[];
```

至少 15 個家族：計畫 2a 表上的 10 個（zieh、steh、fall、schließ、greif、sprech、trag、nehm、komm、geb），其餘可從 schlag（Schlag、Vorschlag、Anschlag）、schreib（Schrift、Vorschrift、Unterschrift）、brech（Bruch、Ausbruch、Einbruch）、fahr（Fahrt、Abfahrt、Ausfahrt）、geh（Gang、Ausgang、Zugang）、seh（Sicht、Absicht、Aussicht）、werf（Wurf、Entwurf、Vorwurf）、fließ（Fluss、Einfluss、Überfluss）、schieß（Schuss、Beschuss）、bind（Bund、Verbund）挑。

收之前確認那個詞真的屬於這個家族：Abschluss 屬於 schließen，不屬於 schießen；有後綴的（Erfahrung、Bündnis）不是母音交替名詞，不收。

`pairs` 每個家族至少 2 組，至少一半的家族有一組 `same: false`。例：Zufall／zufallen（false）、Umstand／umstehen（false）、Anspruch／ansprechen（false）、Vorschlag／vorschlagen（true）、Ankunft／ankommen（true）。

注意：

- 名詞的 `morph`：`An+zug`、`Wider+stand`、`Unter+schrift`（名詞不用 `|`）。`root` 是家族 id。
- 性：沒有後綴的動詞詞幹名詞多為陽性（der Zug），-t 結尾的多為陰性（die Fahrt、die Schrift、die Ankunft）。複合名詞的性跟最後一段。
- 需要的拼法若 `roots.ts` 沒有（例如 schlag 的 schlag 已有、geh 的 gang 已有），就在那一行加。

## 頁面

`TopicTabs` 兩個分頁：

1. **詞族**：一個家族一張卡：動詞與三個主要形（`principal`）→ 基本名詞（或「-trag（不單獨用）」）→ 加前綴的名詞，用 `DeWordChip`（`showMorph`）；下面是 `pairs`，`same: false` 的標「意思已分開」。開頭一段說明母音怎麼換、性的傾向。
2. **猜猜看**：出一個加前綴的名詞（只給德文），使用者選它屬於哪個動詞（四選一，選項是其他家族的動詞），答完顯示意思與家族。

## 註冊

- `src/languages/de/index.ts`：`articles` 加 id `ablaut`、title `母音交替名詞：Zug、Stand、Fall 一整族`、native `Ablaut`、summary 一句。
- `src/languages/de/allWords.ts`：`WORD_SOURCES` 加 `{ source: 'topics/ablaut', words: [...] }`（所有 `verb`、DeWord 的 `base`、`nouns`、`pairs` 裡的詞）。

## 測試

- 每個 `DeWord` 過 `expectWord`；id 不重複；≥ 15 個家族，2a 表上 10 個 id 都在。
- 每個家族：`verb.root === id`、`verb.morph` 沒有前綴、`principal` 以 `verb.text` 開頭、有三段（用 ` – ` 分隔）。
- 每個 `nouns`：`pos === 'N'`、`root === id`、`text` 小寫以 base 的拼法（`base.text` 或 `bound`）小寫結尾、`gender` 等於 base 的 `gender`、`morph` 至少兩段；每個家族 ≥ 4 個。
- `pairs`：`noun` 與 `verb` 的 `root` 都是 id，而且 `verbParts(verb.morph).prefixes[0].text` 的小寫等於 `noun` 的第一段小寫；每個家族 ≥ 2 組，`same: false` 的家族數 ≥ 一半。
- 固定測試：zieh 家族有 Anzug、Umzug；steh 家族有 Verstand；schließ 家族有 Abschluss；komm 家族的 base 是 `{ bound: 'kunft', gender: 'f' }`。
- 頁面渲染：`/de/topics/ablaut`、`/de/topics/root-matrix`（名詞列出現）。
