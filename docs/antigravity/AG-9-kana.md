# AG-9 專題：假名怎麼記

先讀 [docs/antigravity/README.md](README.md)。分支：`ag/AG-9-kana`。

## 目標

字母頁（AG-1）已經有完整的假名表，但只有「是什麼」，沒有「怎麼記」。這個專題給台灣使用者一套記假名的方法，重點是**利用已經會的漢字**：

1. **字源**：每個假名從哪個漢字來。平假名是漢字草書（あ←安、い←以、う←宇、え←衣、お←於），片假名多半取漢字的一部分（ア←阿 的左邊、イ←伊 的左邊、ウ←宇 的上面、エ←江 的右邊、オ←於 的左邊）。看得出字源的就容易記。
2. **平片對照**：同一個音的平假名和片假名字源相同的（か／カ←加、せ／セ←世、ち／チ←千…）一起記；字源不同的（あ安／ア阿、い以／イ伊…）特別標出來。
3. **容易混淆的組**：シ／ツ、ソ／ン、ぬ／め、わ／ね／れ、る／ろ、さ／ち、は／ほ、ク／ケ／タ、ワ／ウ／フ、コ／ユ、ノ／メ、ナ／メ、チ／テ、マ／ア。每組寫出分辨方法（例：シ・ン 的點與撇從左下往右上寫，ツ・ソ 從上往下寫）。
4. **學習順序建議**：先平假名清音（五十音表一行一行來），再濁音（加兩點＝聲帶振動，和注音 ㄍ／ㄎ 不同，要特別說明日文清濁是有聲無聲，不是送氣與否），再拗音，最後片假名。每一步可點例字。

## 範本（照這個做）

- 專題頁結構：`src/languages/ja/topics/LoanwordsTopic.tsx`、`loanwords.ts`、`loanwords.test.ts`。
- 假名清單：`src/languages/ja/letters.ts`（`HIRAGANA`、`KATAKANA`），`src/languages/ja/kana.ts`（平片互轉）。**不要改這兩個檔**，只 import。

## 檔案

- `src/languages/ja/topics/kanaMemo.ts`、`KanaMemoTopic.tsx`、`kanaMemo.test.ts`

## 內容

- `ORIGINS`：清音 46 個 × 平片兩種＝92 筆（含 ん／ン、を／ヲ），每筆 `{ kana, script: 'hira' | 'kata', source: 漢字, part?: string /* 片假名取了哪一部分，例：'左邊' */ }`。
  - **字源要用通行說法**（例如文化廳、國語辭典附錄的假名字源表）。有不同說法的（例：ヲ、ネ、ホ）在 `note` 說明，不要只挑一種當定論。
- `PAIRS`：容易混淆的組，至少 12 組，每組 `{ id, kana: string[], tip, words: { text, kana, gloss }[] }`，每個假名至少一個例字。
- `STEPS`：學習順序 4～6 步，每步 `{ title, body, words }`。
- 頁面：上面一張 46 格的表（平假名、片假名、字源漢字並排，點假名播放），可切換「只看平片字源相同的／不同的」（`CategoryChips`）；下面是混淆組與學習順序。

## 註冊

`src/languages/ja/index.ts` 的 `articles` 最後加一項：id `kana-memo`、title `假名怎麼記`、native `仮名の覚え方`。其他不動。

## 測試

- `ORIGINS` 剛好涵蓋 `letters.ts` 的 `HIRAGANA` 與 `KATAKANA` 每個字，不多不少；`source` 是單一個漢字（CJK 統一漢字範圍）。
- 下面幾筆字源必須正確（寫成固定的測試）：あ安 い以 う宇 か加 さ左 た太 な奈 は波 ま末 や也 ら良 わ和 ん无；ア阿 イ伊 カ加 サ散 タ多 ナ奈 ハ八 マ万 ヤ也 ラ良 ワ和。
- 每個混淆組至少 2 個假名，且都是合法假名（`isKana`／`isKatakana`）；例字過 `expectHeadword`，且含該假名。
- id 不重複，`tip`、`body` 非空。
