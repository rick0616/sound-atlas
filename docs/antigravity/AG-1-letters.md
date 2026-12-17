# AG-1 字母頁補完

先讀 [docs/antigravity/README.md](README.md)。分支：`ag/AG-1-letters`。

## 目標

日文字母頁（`#/ja/letters`）現在只有清音 46×2，點了沒有例字。做成和韓文字母頁（`#/ko/letters`）一樣：點一個假名，列出它在不同位置的例字，以及對比組。

## 範本

- `src/languages/ko/words.ts`：例字表的格式（`詞|釋義` 一行一個，字母頁由它自動掃描產生例字）與 `MINIMAL_SETS`。
- `src/languages/ko/jamo.ts`：`LETTER_GROUPS`、`Letter` 的 `note`／`ipa`／`related`，以及 `examplesForLetter`（`scan` 掃描例字表）。
- `src/languages/ja/kana.ts`：已有 `morae()`、`romaji()`、`toHiragana()`，直接用。

## 要做的

### 1. `src/languages/ja/words.ts`（新檔）

例字表，一行 `表記|よみ|釋義`：

```
学校|がっこう|學校
ありがとう|ありがとう|謝謝
ラーメン|らーめん|拉麵
```

- 300～400 個常用詞（JLPT N5～N4 程度），名詞、動詞、形容詞、外來語都要有。
- `よみ` 一律平假名；片假名詞也轉平假名。
- 每個假名（含濁音、拗音）至少 3 個例字，每種特殊拍的每種位置（見下）至少 3 個。寫一個測試確認。
- 匯出 `JA_WORDS: { text: string; kana: string; gloss: string }[]`，以及給模組用的 `WORDS: WordEntry[]`：`{ text, gloss, pron: kana }`（`text` 全是假名且等於讀音時省略 `pron`）。
- 匯出 `MINIMAL_SETS`，至少包含：清濁（か／が、さ／ざ、た／だ、は／ば／ぱ）、長短音（おばさん／おばあさん、ここ／こうこう、ゆき／ゆうき）、促音有無（きて／きって、さか／さっか）、拗音 vs 兩拍（びょういん／びよういん、きょう／きよう）、ん 有無。

### 2. `src/languages/ja/letters.ts`（新檔）

把 `index.ts` 裡的 `ROWS`／`kana()` 搬過來並擴充成 `LETTER_GROUPS`：

| 組 | 內容 |
|---|---|
| 平假名（清音） | 現有 46 個 |
| 片假名（清音） | 現有 46 個 |
| 濁音・半濁音 | が～ぽ 25 個（平假名，`related` 指向對應清音） |
| 拗音 | きゃ～ぴょ 33 個（平假名，`parts: ['き','ゃ']`） |
| 片假名外來音 | ファ フィ フェ フォ ティ ディ トゥ ドゥ ウィ ウェ ウォ ヴァ ヴィ ヴ ヴェ ヴォ シェ ジェ チェ ツァ（`note` 說明對應的外語音） |
| 特殊拍 | っ ん ー（`note` 說明各自的實際讀音，見下） |

每個字母填 `roman`（平文式）、`ipa`、`note`（一兩句，用中文母語者聽得懂的比較，例如「し 近注音ㄒ，不是 si」「ふ 是雙唇吹氣，不是 f」「つ 近注音ㄘ」「ら行 是閃音，介於 l 和 d 之間」）。不需要每個都寫 `note`，寫有用的就好。

### 3. `examplesForLetter(id)`（放在 `letters.ts`）

依讀音（`kana`）掃描 `JA_WORDS`，每組最多 12 個：

- 一般假名：「詞首」「詞中／詞尾」。片假名的字母掃 `text` 裡含該片假名的詞。
- 濁音 が行：另加提示「詞中的 が行 傳統上唸鼻濁音 [ŋ]（NHK 式），年輕人多唸 [g]」。
- `っ`：分「＋か行 [kk]」「＋さ行 [ss]」「＋た行 [tt]」「＋ぱ行 [pp]」四組。
- `ん`：分「＋ま・ば・ぱ行 → [m]」「＋た・だ・な・ら行 → [n]」「＋か・が行 → [ŋ]」「詞尾 → [ɴ]」「＋母音・や行・わ行・さ行・は行 → 鼻化母音」五組。
- `ー`：掃 `text` 裡有 ー 的詞；另外給平假名長音的組：「おう・おお → [oː]」「えい → [eː]」「う段＋う → [uː]」（掃 `kana`）。
- 最後附上 `MINIMAL_SETS` 裡含該字母的對比組（同 `ko/jamo.ts`）。

### 4. `src/languages/ja/index.ts`

只改三個欄位，其他不動：

```ts
import { LETTER_GROUPS, examplesForLetter } from './letters';
import { WORDS } from './words';
// ...
  letterGroups: LETTER_GROUPS,
  examplesForLetter,
  words: WORDS,
```

刪掉 `index.ts` 裡搬走的 `ROWS`、`toKatakana`、`kana()`。

## 測試：`src/languages/ja/words.test.ts`、`letters.test.ts`

- 每個詞過 `expectHeadword(text, kana, ...)`；`kana` 拆拍（`morae`）後每拍都在已知假名內。
- 片假名詞的 `kana` 等於 `toHiragana(text)`。
- 不重複的 `text`。
- 每個字母、`っ`／`ん` 的每一組、`ー` 的每一組，`examplesForLetter` 都至少回傳 3 個例字。
- `MINIMAL_SETS` 的每個詞都在 `JA_WORDS` 裡。

## 不做

- 實際讀音（[gakkoː] 這類）由 Claude 的發音引擎負責，這裡不要自己寫轉換。
- 音調（アクセント）。
