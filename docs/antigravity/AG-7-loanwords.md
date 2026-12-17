# AG-7 專題：外來語與和製英語

先讀 [docs/antigravity/README.md](README.md)。分支：`ag/AG-7-loanwords`。

## 目標

新專題頁 `#/ja/topics/loanwords`。兩件事：

1. **英語 → 片假名的規則**：知道規則就能從英文猜片假名（和反過來）。
2. **和製英語**：看起來是英語、其實英語不這樣說的詞；其中很多**經日語借進韓語**（サラリーマン ↔ 샐러리맨、ノートパソコン ↔ 노트북 不同、ホッチキス ↔ 호치키스），這是日韓對照的亮點。

## 範本

- 結構可參考 `src/languages/ja/vocab.ts`（規則＋例字成組）與 `src/languages/ko/topics/NorthSouth.tsx`（外來語段落）。
- 資料＋元件＋測試的分法照 `src/languages/ko/topics/fillers.ts`／`FillersTopic.tsx`／`fillers.test.ts`。

## 檔案

- `src/languages/ja/topics/loanwords.ts`、`LoanwordsTopic.tsx`、`loanwords.test.ts`

## 內容

1. **轉寫規則**（10～14 條），每條 `cue`（英語拼寫或音）→ `result`（片假名），4～6 個例字，例字存 `{ text: 'コーヒー', en: 'coffee', gloss: '咖啡' }`：
   - 子音後補母音（多半 u，t/d 後補 o：ベッド、テスト）
   - 長音：-er/-or/-ar → ー（コンピューター）
   - th → s/z（サンキュー）、v → b（バス）、l/r → ら行、f → ふ系（ファン）
   - -ng → ング、-tion → ション、-ture → チャー
   - 雙子音 → 促音（バッグ、キック）
   - 尾 -y → ー／イ（コピー、パーティー）
2. **縮略**（8～12 個）：パソコン、エアコン、スマホ、コンビニ、リモコン、デパート、アニメ。附原文與韓語（韓語的縮法不同：편의점、에어컨、스마트폰）。
3. **和製英語**（25～35 個），每個有 `text`、`gloss`、`looksLike`（看起來像的英文）、`actual`（英語真正的說法）、`ko`（韓語怎麼說，可選）、`koSame`（韓語是否也用同一個和製英語）。例：サラリーマン（office worker；샐러리맨 ✓）、ノートパソコン（laptop；노트북）、マンション（apartment；아파트）、コンセント（outlet；콘센트 ✓）、ガソリンスタンド（gas station；주유소）、ワンピース（dress；원피스 ✓）、ホッチキス（stapler；호치키스 ✓）、シャープペンシル（mechanical pencil；샤프 ✓）、バイク、クーラー、フライドポテト、オーダーメイド、ペットボトル、サイン、ナイーブ、テンション。
4. **「猜英文」小練習**：顯示片假名，按一下揭曉英文與規則。用 `useState` 就好，不需要新元件庫。

## `src/languages/ja/index.ts`

在 `articles` 陣列最後加一項（id `loanwords`、title `外來語與和製英語`、native `カタカナ語・和製英語`），其他不動。

## 測試

- id 不重複；規則每條 ≥ 4 個例字；和製英語 ≥ 25 個。
- 所有 `text` 過 `isKatakana`（混有漢字的如 ノートパソコン 也是片假名；有漢字的詞另存 `kana`）。
- `en`、`looksLike`、`actual` 只含 ASCII 英文字母、空格、連字號。
- `ko` 含韓文；`koSame` 為 true 的至少 6 個。
