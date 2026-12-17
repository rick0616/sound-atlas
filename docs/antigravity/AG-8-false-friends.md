# AG-8 共用專題：日韓同形異義漢字詞

先讀 [docs/antigravity/README.md](README.md)。分支：`ag/AG-8-false-friends`。

## 目標

新共用專題，同時出現在韓文和日文的專題頁（比照〈中日韓四字成語〉的做法）。日韓漢字詞七成以上同形同義（學校 학교 がっこう），所以真正要記的是**不一樣的那些**：

- **日韓意思不同**：同一組漢字，日語和韓語各指不同的東西。例：工夫（日 くふう：花心思想辦法／韓 공부：讀書）、大丈夫（日 だいじょうぶ：沒問題／韓 대장부：男子漢）、愛人（日 あいじん：婚外情對象／韓 애인：戀人）、迷惑（日 めいわく：麻煩、困擾／韓 미혹：迷惑、被蠱惑）。
- **部分重疊**：核心義相同，但用法或常用義有偏差。
- **同義不同詞**：同一個意思，日韓用不同的漢字詞。例：讀書 ＝ 日 勉強 べんきょう ／ 韓 공부（工夫）；信 ＝ 日 手紙 てがみ ／ 韓 편지（便紙）；郵票 ＝ 日 切手 きって ／ 韓 우표（郵票）。
- **日韓相同、中文不同**：台灣使用者最容易踩的。例：新聞（日 しんぶん＝韓 신문＝報紙；中文是新聞報導）、汽車（日 きしゃ＝韓 기차＝火車；中文是車子）。

上面的例子只是示意。**每一筆都要確認是現代常用義才收**；常見的錯誤是把日中假朋友（手紙、娘）誤當成日韓假朋友，或以為日韓用字不同、其實相同（平和＝평화、写真＝사진、紹介＝소개 都是日韓同形同義）。

## 範本（照這個做）

- `src/languages/shared/idioms.ts`、`IdiomsTopic.tsx`、`idioms.test.ts`：共用資料的結構、`kind` 分類、逐字讀音對齊（`Aligned` 元件）。
- `src/languages/ko/index.ts` 與 `src/languages/ja/index.ts` 裡 `idioms` 的註冊方式。
- 韓文漢字詞的讀音可用 `src/languages/ko/vocab.test.ts` 用到的方式檢查韓文是否為整齊的 1 字 1 音節。

## 檔案

- `src/languages/shared/falseFriends.ts`、`FalseFriendsTopic.tsx`、`falseFriends.test.ts`

## 內容

每筆：`id`、`kind`（日韓意思不同／部分重疊／同義不同詞／日韓相同中文不同）、`ja: { kanji, kana, gloss }`、`ko: { hanja, hangul, gloss }`、`zh?: string`（中文（台灣）的意思，有差異時才寫）、`note`、各一句例句（日、韓各附翻譯）。

- 40～60 筆，**正確性最重要**：每筆的日韓意思都必須是現代常用義，不確定就不收。
- 頁面：`CategoryChips` 依 `kind` 篩選；每筆並排顯示日／韓／中；兩邊的詞都可點（日文詞用 `getLanguage('ja')`、韓文詞用 `getLanguage('ko')`，照 `IdiomsTopic.tsx`）。

## 註冊

兩個模組都在 `articles` 陣列最後加一項（id `false-friends`、title `日韓同形異義漢字詞`、native `동형이의어 · 同形異義語`），其他不動。

## 測試

- id 不重複；`kind` 合法；每個 `kind` ≥ 5 筆。
- `ja.kanji`、`ja.kana` 過 `expectHeadword`（`src/languages/ja/testKit.ts`）；`ko.hangul` 過 `src/languages/ko/topics/testKit.ts` 的 `isCleanKorean`，且 `ko.hanja` 與 `ko.hangul` 字數相同。
- 例句：日文過 `isCleanSentence` 並含 `ja.kanji`；韓文含 `ko.hangul`。
- 所有 `gloss`、`note` 非空。
