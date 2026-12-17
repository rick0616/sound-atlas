# AG-5 專題：擬聲擬態語（オノマトペ）

先讀 [docs/antigravity/README.md](README.md)。分支：`ag/AG-5-onomatopoeia`。

## 目標

新專題頁 `#/ja/topics/onomatopoeia`，比照韓文〈疊字形容詞與擬態詞〉。核心對照：**日語用清濁區分大小輕重**（ころころ 小東西滾／ごろごろ 大東西滾，さらさら／ざらざら），**韓語用母音陰陽與子音強弱**（데굴데굴／대굴대굴／때굴때굴）。

## 範本（照這個做）

- `src/languages/ko/topics/reduplicated.ts`、`ReduplicatedTopic.tsx`、`reduplicated.test.ts`：資料結構、結構篩選（AA／ABAB…）、對比組的呈現。
- `src/languages/ko/index.ts` 的 `reduplicated` 註冊方式。

## 檔案

- `src/languages/ja/topics/onomatopoeia.ts`、`OnomatopoeiaTopic.tsx`、`onomatopoeia.test.ts`

## 內容

1. **45～60 個高頻詞**，每個有：`text`（片假名或平假名，照一般寫法）、`kana`（平假名）、`gloss`、`kind`（擬聲語 giongo／擬態語 gitaigo／擬情語 gijōgo）、`sense`（口感、觸感、視覺、聲音、動作、情緒、天氣）、`form`（ABAB、AっBり、AんBり、ABっ、Aー）、2 個例句（`text`＋`gloss`）、可選的 `ko`（韓語對應擬態語）。
   優先收：もちもち、ふわふわ、さくさく、カリカリ、とろとろ、ぷるぷる、しっとり、べたべた、つるつる、ざらざら、きらきら、ぎらぎら、ドキドキ、わくわく、いらいら、のんびり、ぐっすり、すっきり、ぴったり、ばったり、しとしと、ざあざあ、ぺこぺこ、ぺらぺら、ごろごろ、にこにこ、にやにや…
2. **清濁對比組**（至少 8 組）：ころころ／ごろごろ、さらさら／ざらざら、きらきら／ぎらぎら、とんとん／どんどん、ぱらぱら／ばらばら、はらはら／ばらばら、くるくる／ぐるぐる、ぽたぽた／ぼたぼた。說明「濁音＝大、重、粗、不舒服」的傾向，並標出例外。
3. **和韓語對照**：一個小表說明兩種語言區分強弱的方式；至少 10 個詞附韓語對應（もちもち ↔ 쫄깃쫄깃，ふわふわ ↔ 폭신폭신，ドキドキ ↔ 두근두근），連到 `/ko/topics/reduplicated`。
4. **怎麼用進句子**：〜する（わくわくする）、〜と（ぐっすりと眠る）、〜だ／〜の（ぺこぺこだ）、〜に（ぴったりに？→ 說明哪些不行）。
5. 篩選：`CategoryChips` 依 `sense` 與 `form`，加文字搜尋（`textMatches`）。

## `src/languages/ja/index.ts`

在 `articles` 陣列最後加一項（id `onomatopoeia`、title `擬聲擬態語`、native `オノマトペ`），其他不動。

## 測試

- id 不重複；`kind`、`sense`、`form` 都合法；每個 `sense` ≥ 4 個詞。
- `text`、`kana` 過 `expectHeadword`；`form` 和 `kana` 實際形狀一致（寫一個檢查：ABAB 型的 `kana` 前後兩半相同；AっBり 型第 2 拍是 っ、最後一拍是 り）。
- 清濁對比組的兩個詞都在詞表裡，且 `kana` 只差清濁（把濁點去掉後相同）。
- 例句過 `isCleanSentence` 且含該詞。
- `ko` 欄位含韓文。
