# AG-DE-11 專題：Nomen-Verb-Verbindungen

先讀 [docs/antigravity/README.md](README.md)（尤其最後的〈德文〉）。分支：`ag/AG-DE-11-nvv`。

## 目標

B2 的書面語、考試寫作大量用「名詞＋功能動詞」代替單一動詞：zur Verfügung stellen（＝ bereitstellen）、in Betracht ziehen（＝ erwägen）、Rücksicht nehmen auf。介系詞和動詞都是固定的，換掉就錯。這份工作收 ≥ 30 個，依功能動詞分組，附對應的單一動詞與練習。

規劃見 [docs/german-plan.md](../german-plan.md)〈4b〉。

## 範本

- 專題頁：AG-DE-3 的 `src/languages/de/topics/ConfusablesTopic.tsx`（練習的做法）、`src/components/TopicKit.tsx`。

## 檔案

- `src/languages/de/topics/nvv.ts`、`NvvTopic.tsx`、`nvv.test.ts`

## 內容

```ts
export interface Nvv {
  id: string;            // 'zur-verfuegung-stellen'
  phrase: string;        // 'zur Verfügung stellen'、'Rücksicht nehmen auf'
  noun: DeWord;          // die Verfügung
  verb: DeWord;          // stellen
  prep?: string;         // 後面還要接的介系詞：'auf'（Rücksicht nehmen auf）
  simple?: DeWord;       // 意思相近的單一動詞：bereitstellen
  gloss: string;
  register: '書面' | '中性';
  example: { sentence: string; pieces: string[]; gloss: string };  // pieces 是動詞的樣子
}
export const NVV: Nvv[];
```

一定要有：zur Verfügung stellen、in Frage kommen、in Kauf nehmen、zum Ausdruck bringen、in Betracht ziehen、in Anspruch nehmen、Rücksicht nehmen auf、eine Rolle spielen、eine Entscheidung treffen、Kritik üben an、in Kraft treten、zur Sprache bringen。其餘從 stellen、bringen、kommen、nehmen、ziehen、treffen、finden、setzen、stehen 這些功能動詞挑。

注意：

- `phrase` 只有字母與空格；冠詞、介系詞縮寫（zur、zum、im）照實寫。
- `noun` 的形是原形（Verfügung），不是在片語裡的形。
- `verb` 用基本動詞（`stellen`），它在 `allWords` 裡會和其他工作的同一個動詞比對 `aux`，要一致（kommen、treten 是 sein）。

## 頁面

`TopicTabs` 兩個分頁：

1. **依動詞**：一排功能動詞 chip，選了列出那個動詞的所有片語：片語（可播放）、釋義、單一動詞對照、例句。名詞若在詞根矩陣或母音交替名詞（AG-DE-2、AG-DE-6）出現過，旁邊加連結（用 `useLang()` 檢查文章存在才顯示）。
2. **練習**：給片語的名詞部分（「zur Verfügung ＿＿」），四選一選動詞；答完顯示完整片語與例句。

## 註冊

- `src/languages/de/index.ts`：`articles` 加 id `nvv`、title `Nomen-Verb-Verbindungen：名詞＋功能動詞`、native `Funktionsverbgefüge`、summary 一句。
- `src/languages/de/allWords.ts`：`WORD_SOURCES` 加 `{ source: 'topics/nvv', words: NVV.flatMap((n) => [n.noun, n.verb, ...(n.simple ? [n.simple] : [])]) }`。

## 測試

- 每個 `DeWord` 過 `expectWord`；id 不重複；≥ 30 筆；上面一定要有的都在。
- `phrase` 過 `isCleanSentence`；含有 `noun.text`；以 `verb.text` 結尾，有 `prep` 時以 `verb.text + ' ' + prep` 結尾。
- `example`：`expectVerbIn(sentence, verb, pieces, …)`；句子含有 `noun.text`；有 `prep` 的句子裡有那個介系詞或它的 da-／wo- 複合詞；`gloss` 是中文。
- 每個功能動詞（依 `verb.text` 分）≥ 2 筆的至少 6 個。
- 頁面渲染：`/de/topics/nvv`。
