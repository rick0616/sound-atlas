# AG-12 共用專題：日韓發音比較與漢字音對應

先讀 [docs/antigravity/README.md](README.md)。分支：`ag/AG-12-sound-compare`。

## 目標

兩部分，同時出現在韓文和日文的專題頁：

### A. 發音系統比較

分類（`kind`）：

1. **可以通用**：ら行 ↔ ㄹ（都是閃音）；撥音 ん 會依後面的音變成 [m] [n] [ŋ]，和 ㄴ／ㅁ／ㅇ 的位置同化類似；促音 っ ↔ 收音後的緊音化（학교 [학꾜]、がっこう），都是「停一拍再發」。
2. **只有日文要注意**：清濁是有聲／無聲（が ≠ か），韓語母語者常把詞首 が 唸成 か；長音是辨義的（おばさん／おばあさん）；每拍等長（モーラ），韓語是音節；東京式音調（ja 規則頁〈音調〉）；つ、ざ・ず・ぜ・ぞ 韓語沒有；母音無聲化。
3. **只有韓文要注意**：平音／激音／緊音三分（가／카／까），日語母語者分不出；七種收音、連音、鼻音化等音變（ko 規則頁）；ㅓ／ㅗ、ㅡ／ㅜ 的對立日語沒有；ㅐ／ㅔ 現代已合流。
4. **方言的例外**：慶尚道方言有音調，和日語一樣用高低辨義（只提一句，連到 ko 方言專題）。

每筆附日韓各一組可點的例詞，示範那個差異（最小對立組最好）。指向既有規則頁的 id（`src/languages/ja/rules.ts`、`src/languages/ko/rules.ts`）。

### B. 漢字音對應：從韓文漢字音猜日文音讀

會韓文漢字詞的人，看到日文漢語可以猜音讀，反之亦然。整理**收音（韻尾）的對應**，這是最穩定的：

| 韓文收音 | 日文音讀結尾 | 例 |
|---|---|---|
| ㄱ | く／き | 학 學 がく、역 驛 えき、석 石 せき |
| ㄹ | つ／ち | 일 一 いち、발 發 はつ、물 物 ぶつ |
| ㅂ | う（舊假名 ふ），常合成長音 | 합 合 ごう、법 法 ほう、십 十 じゅう |
| ㅇ | う／い（長音） | 공 公 こう、생 生 せい、동 東 とう |
| ㄴ／ㅁ | ん | 산 山 さん、남 南 なん、음 音 おん |
| 無收音 | 無韻尾 | 가 家 か、사 社 しゃ |

以及常見例外（促音化：學校 학교 がっこう、一個 いっこ；吳音／漢音兩讀：生 しょう／せい）。聲母的對應不穩定，**只收規律性高的**，不要列一長串猜測。

可以參考既有的〈音讀速記〉（`src/languages/ja/vocab.ts`，注音 → 音讀），兩邊口徑要一致。

## 範本

- `src/languages/shared/falseFriends.ts`、`FalseFriendsTopic.tsx`、`falseFriends.test.ts`。

## 檔案

- `src/languages/shared/soundCompare.ts`、`SoundCompareTopic.tsx`、`soundCompare.test.ts`

## 內容

- `CONTRASTS`：A 部分 20～30 筆，`{ id, kind, title, body, ja?: { text, kana, gloss }[], ko?: { text, gloss }[], jaRule?: string, koRule?: string }`，每個 `kind`（方言除外）≥ 4 筆。
- `FINALS`：B 部分的對應表，每列 `{ koFinal: 'ㄱ'|'ㄹ'|'ㅂ'|'ㅇ'|'ㄴ'|'ㅁ'|'', jaEndings: string[], note }`。
- `PAIRS`：B 部分例子 40～60 筆，`{ hanja: string /* 一個漢字 */, ko: string /* 一個韓文音節 */, ja: string /* 平假名音讀 */, exception?: string }`。
- 頁面：A 部分 `CategoryChips` 依 `kind` 篩選；B 部分一張表＋一個小練習：隨機給一個韓文漢字音（有漢字提示），選日文音讀（四選一），選完顯示對應的收音規則。

## 註冊

兩個模組都在 `articles` 最後加一項：id `sound-compare`、title `日韓發音比較`、native `발음 비교 · 発音比較`。

## 測試

- id 不重複；`kind` 合法；`jaRule` 存在於 `ja/rules.ts`、`koRule` 存在於 `ko/rules.ts`。
- 日文例詞過 `expectHeadword`；韓文例詞過 `isCleanKorean`。
- `PAIRS`：`ko` 是一個音節且 `sinoIssue(ko)` 為 null（`src/languages/ko/sino.ts`）；`ko` 確實是該漢字在 `public/data/ko-hanja-chars.txt` 的讀音之一（用 `fs.readFileSync` 讀）；`ja` 是平假名。
- **沒有 `exception` 的每一筆都要符合 `FINALS`**：取 `ko` 的收音，`ja` 的結尾必須在該列的 `jaEndings` 裡（ㅂ、ㅇ 列允許長音形式，規則寫在 `FINALS` 裡，測試照它檢查）。這是這份工作最重要的測試。
- 每一列 `FINALS` 至少 5 筆例子。
