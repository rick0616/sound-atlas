# AG-DE-9 背單字：用英文猜德文、德英假朋友

先讀 [docs/antigravity/README.md](README.md)（尤其最後的〈德文〉）。分支：`ag/AG-DE-9-from-english`。

## 目標

使用者會英文。德文和英文同源，很多詞照規則換幾個子音就猜得到（water → Wasser、ship → Schiff），拉丁語源的後綴也幾乎一對一（-tion → die -tion、-ity → die -tät）。反過來，長得像但意思不同的「假朋友」（bekommen ≠ become）要特別記。這份工作做兩個背單字小節。

規劃見 [docs/german-plan.md](../german-plan.md)〈第 5 階段〉。韓文〈用中文猜韓文〉是同樣的做法。

## 範本

- `src/languages/ko/vocab.ts` 與 `ko/vocab.test.ts`（對應表、例外、由測試檢查例子符合對應）。
- 德文：`src/languages/de/DeGroups.tsx`。

## 檔案

- `src/languages/de/vocab/english.ts`、`English.tsx`、`english.test.ts`

## 內容

這份工作的每個 `DeWord` 都要填 `en`（英文同源詞或翻譯）。

```ts
export interface SoundShift {
  id: string;
  en: string;            // 英文那邊的字母：'t'；字首限定寫 '^sl'
  de: string[];          // 德文那邊：['z', 'ss', 'tz']；字首限定寫 ['^schl']
  stars: 1 | 2 | 3;
  note?: string;         // 'st、tr 裡的 t 不變：stone → Stein'
  words: DeWord[];       // ≥ 5，en 是同源的英文詞
  except?: DeWord[];     // 同源但沒變的：Stein（stone）
}
export const SOUND_SHIFTS: SoundShift[];

export interface AffixMatch {
  id: string;
  kind: 'suffix' | 'prefix';
  en: string;            // 'tion'、'ity'、'for'
  de: string;            // 'tion'、'tät'、'ver'
  gender?: Gender;       // 後綴決定的性
  stars: 1 | 2 | 3;
  note?: string;
  words: DeWord[];       // ≥ 4
}
export const AFFIXES: AffixMatch[];

export interface FalseFriend {
  id: string;
  word: DeWord;          // gloss 是真正的意思，en 是正確的英文翻譯
  looksLike: string;     // 長得像的英文：'become'
  looksLikeGloss: string;// 那個英文的意思：'變成'
  example: { sentence: string; pieces: string[]; gloss: string };
}
export const FALSE_FRIENDS: FalseFriend[];
```

子音對應（計畫第 5 階段那幾組，每組 ≥ 5 詞）：t → z／ss／tz、p → pf／ff、k → ch、d → t、th → d、v → b、字首 sl- sm- sn- sw- → schl- schm- schn- schw-。只收**日耳曼語源**的詞（拉丁來的 telefonieren 不收）。

詞綴：後綴 -tion、-ity → -tät、-ize → -isieren、-ic → -isch（electric → elektrisch；-ical → -isch 另一組：typical → typisch）、-ism → -ismus、-ance → -anz、-ence → -enz、-ive → -iv；前綴 be- ＝ be-、for- ≈ ver-（forget／vergessen、forbid／verbieten、forgive／vergeben）、with- ≈ wider-（withstand／widerstehen）、over- ≈ über-、under- ≈ unter-、out- ≈ aus-、un- ＝ un-。

假朋友 ≥ 15 個，從 bekommen、Gift、eventuell、aktuell、sensibel、Rente、spenden、konsequent、Chef、Handy、also、bald、Fabrik、Hose、Mist、Rat、brav 挑你確定的。只是部分不同（意思有重疊）的不收。

## 頁面

兩個背單字小節（`VocabSection`，用 `Component`）：

1. id `from-english`，title `用英文猜德文：子音對應與同源詞綴`：先 `SOUND_SHIFTS`（`DeGroups`，cue 寫「英文 t」、result 寫「德文 z／ss」，每個詞顯示英文），再 `AFFIXES`。
2. id `false-friends`，title `德英假朋友：bekommen 不是 become`：每個一張卡，左邊「長得像：become 變成」、右邊德文詞與真正的意思，下面例句。

## 註冊

- `src/languages/de/index.ts`：`vocab` 加這兩節，放在最後。
- `src/languages/de/allWords.ts`：`WORD_SOURCES` 加 `{ source: 'vocab/english', words: [...] }`。

## 測試

- 每個 `DeWord` 過 `expectWord`，而且有 `en`（只有英文字母與空格）；id 不重複。
- `SOUND_SHIFTS`：每個 `words`：`en` 小寫含有（或以 `^` 開頭的就以…開頭）`en` 的字母，德文 `text` 小寫含有 `de` 其中一個；每個 `except`：`en` 符合、德文**不**含 `de` 任何一個。每組 ≥ 5 詞。
- `AFFIXES`：suffix 的 `en` 以英文後綴結尾、`text` 小寫以德文後綴結尾、有 `gender` 的話名詞的性一致；prefix 的 `en` 以英文前綴開頭、`parseMorph(morph).segments[0]` 小寫等於德文前綴。
- `FALSE_FRIENDS` ≥ 15；`looksLike` 和 `word.en` 不一樣；`looksLike` 的 c 換成 k 之後，和 `word.text` 小寫的前兩個字母一樣（真的長得像：become／bekommen）；例句用 `expectVerbIn`（動詞）或 `pieces[0]` 以 `word.text` 開頭（其他）。
- 頁面渲染：`/de/vocab/from-english`、`/de/vocab/false-friends`。
