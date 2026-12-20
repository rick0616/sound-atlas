# AG-DE-1 背單字：前綴的用法

先讀 [docs/antigravity/README.md](README.md)（尤其最後的〈德文〉）。分支：`ag/AG-DE-1-prefix-map`。

## 目標

使用者 B2 程度，最卡的是 be-／er-／ver-／ent- 這些不可分前綴分不清。這份工作把每個前綴的**常見用法**整理成「線索 → 結果」，每個用法附一組動詞，並把最容易混的幾組做成對比。可分前綴另做一節：每個前綴從空間義延伸到抽象義的鏈。

整體規劃見 [docs/german-plan.md](../german-plan.md)〈1a〉〈1e〉。

## 範本

- 背單字頁的資料與元件：`src/languages/ja/vocab.ts`（`VocabSection` 的寫法）、`src/pages/Vocab.tsx`（頁面怎麼顯示 `body`、`Component`）。
- 德文的元件：`src/languages/de/DeGroups.tsx`（「線索 → 結果」）、`DeWordChip.tsx`。

## 檔案

- `src/languages/de/vocab/prefixMap.ts`（資料）、`PrefixMap.tsx`（元件）、`prefixMap.test.ts`

## 內容

```ts
export interface PrefixSense {
  id: string;          // 'be-transitive'
  prefix: string;      // 'be'（prefixes.ts 裡的不可分前綴）
  cue: string;         // 'be- ＋不及物動詞'
  result: string;      // '變成及物：拿掉介系詞，直接接受詞'
  stars: 1 | 2 | 3;
  note?: string;
  examples: { from?: string; word: DeWord }[];  // from：原本的說法，例如 'antworten auf'、'rot'（可省略）
  except?: DeWord[];
}
export const INSEPARABLE: PrefixSense[];

export interface Contrast {
  id: string;
  title: string;       // 'er- 做到、ver- 做錯'
  body: string;
  pairs: [DeWord, DeWord][];   // [errechnen, sich verrechnen]
}
export const CONTRASTS: Contrast[];

export interface SeparableChain {
  id: string;
  prefix: string;      // 'aus'（可分前綴）
  core: string;        // '出去'
  steps: { meaning: string; words: DeWord[] }[];  // 從具體到抽象
  note?: string;
}
export const SEPARABLE: SeparableChain[];
```

至少要有（意思用自己的話寫，例子可以多於這些）：

| 前綴 | 用法 | 一定要有的例子 |
|---|---|---|
| be- | 不及物 → 及物 | beantworten（from: antworten auf）、bewohnen（wohnen in） |
| be- | 名詞／形容詞 → 動詞 | befreien（from: frei） |
| er- | 做到、得到結果 | erreichen |
| er- | 進入新狀態 | erröten（from: rot）、erkranken |
| er- | 以某種方式殺死或死去 | erschießen、ertrinken（`aux: 'sein'`） |
| ver- | 做錯（多為 sich） | sich verlaufen、sich verrechnen |
| ver- | 用盡；因缺少而慢慢死去 | verbrauchen、verhungern（`aux: 'sein'`） |
| ver- | 使變得（＋形容詞） | verbessern、vergrößern |
| ver- | 方向反過來、給出去 | verkaufen（from: kaufen）、vermieten |
| ent- | 去除、離開 | entfernen、entdecken |
| ent- | 開始、產生 | entstehen（`aux: 'sein'`） |
| zer- | 弄成碎片 | zerstören |
| miss- | 錯、不好 | missverstehen |
| ge- | 沒有可用的意思，個別背 | gehören、gefallen |

對比（`CONTRASTS`）至少三組：er- 做到／ver- 做錯（errechnen／sich verrechnen）；er- 說出死法／ver- 因缺少而死（erfrieren／verhungern）；be- ＋受詞／原動詞＋介系詞（beantworten／antworten auf）。

可分前綴（`SEPARABLE`）至少 10 個：an、auf、aus、ab、ein、mit、nach、vor、zu、weg（可加 zurück、her、hin）。每個至少 3 步、每步至少 2 個動詞。例：aus 出去（ausgehen）→ 結束、做完（austrinken）→ 挑出來（aussuchen）→ 熄滅、關掉（ausmachen）。

注意：

- 詞根代號照 README〈德文〉：vergrößern 的 `root` 是 `groß`，所以要在 `roots.ts` 加一行 `groß: ['größ']`；erröten 的 `root` 是 `rot`，加 `rot: ['röt']`。
- 完成式用 sein 的要填 `aux`。
- 「做錯」「慢慢死去」這些都是傾向（★★），不要寫成規則；ver- 有很多詞看不出任何用法（vergessen、verlieren），在 note 說「這些個別背」即可，不要硬歸類。

## 頁面

三個背單字小節（`VocabSection`，用 `Component` 顯示）：

1. id `inseparable`，title `不可分前綴：be-、er-、ver-、ent-、zer-…`：每個前綴一段，段內用 `DeGroups` 列出用法；有 `from` 的例子顯示成「antworten auf → beantworten」。
2. id `er-ver-be`，title `對比：er- 和 ver-、be- 和介系詞`：`CONTRASTS`，每組兩個詞並排。
3. id `separable`，title `可分前綴：從空間到抽象`：每個前綴一張卡，步驟用箭頭連起來。

`summary` 各寫一句。

## 註冊

- `src/languages/de/index.ts`：`vocab` 加這三節（照上面順序）。
- `src/languages/de/allWords.ts`：`WORD_SOURCES` 加 `{ source: 'vocab/prefixMap', words: [...] }`，包含這份工作所有的 `DeWord`。

## 測試

- 每個 `DeWord` 過 `expectWord`；id 不重複。
- `INSEPARABLE`：每個例子的第一個前綴就是該用法的 `prefix`，而且是不可分（`morph` 用 `+`）；be、er、ver、ent、zer、miss、ge 都有用法；be ≥ 2、er ≥ 3、ver ≥ 4、ent ≥ 2 個用法；每個用法 ≥ 4 個例子（ge ≥ 3）。
- 上表「一定要有的例子」都在對應的前綴底下（寫成固定測試），verlaufen 是 `refl`，ertrinken、verhungern、entstehen 的 `aux` 是 sein。
- `from` 有的話是乾淨的德文（只有字母與空格）。
- `SEPARABLE`：每個例子的第一個前綴就是 `prefix` 且是可分（`morph` 用 `|`）；至少 10 個前綴，每個 ≥ 3 步、每步 ≥ 2 詞。
- `CONTRASTS` ≥ 3 組，每組 ≥ 1 對。
- 頁面渲染測試：`/de/vocab/inseparable`、`/de/vocab/er-ver-be`、`/de/vocab/separable` 都畫得出來（可以在自己的測試裡用 `renderToString`，見 `src/pages/pages.smoke.test.tsx` 的寫法）。
