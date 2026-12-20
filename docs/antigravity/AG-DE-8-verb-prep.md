# AG-DE-8 專題：動詞＋介系詞（Verben mit Präpositionen）

先讀 [docs/antigravity/README.md](README.md)（尤其最後的〈德文〉）。分支：`ag/AG-DE-8-verb-prep`。只依賴 D0，可以馬上開。

> 這份說明改過：原本的「格的支配」文法頁移到 [AG-DE-12](AG-DE-12-case-government.md)，這份只做動詞＋介系詞，範圍加大。若已照舊版開工，文法頁的部分先拿掉，移到 AG-DE-12。

## 目標

B2 最常錯、也最難一個一個背的是「這個動詞接哪個介系詞、哪一格」：sich freuen **auf**＋Akk（還沒發生）／**über**＋Akk（已經發生）、Angst **vor**＋Dat、sich bewerben **um**（職位）／**bei**（公司）。

一個一個背記不住，所以這份工作把搭配**依介系詞的傾向分成模組**，一次背一組：

- auf＋Akk：期待、等待、依靠、專注（warten auf、sich freuen auf、sich verlassen auf、sich konzentrieren auf）
- an＋Akk：想、相信、習慣（denken an、glauben an、sich gewöhnen an、sich erinnern an）
- an＋Dat：參與、正在做、缺少、懷疑（teilnehmen an、arbeiten an、zweifeln an、leiden an）
- über＋Akk：話題、情緒的原因（sprechen über、sich ärgern über、sich freuen über）
- vor＋Dat：害怕、保護、警告（Angst haben vor、sich fürchten vor、schützen vor、warnen vor）
- um＋Akk：爭取、請求、關心（sich bewerben um、bitten um、sich kümmern um、sich sorgen um）
- nach＋Dat：尋找、詢問、渴望（fragen nach、suchen nach、sich sehnen nach）
- von＋Dat：來源、依賴、談到（abhängen von、träumen von、erzählen von）

這些都是**傾向**（★★），不是規則；每組列出例外。

規劃見 [docs/german-plan.md](../german-plan.md)〈4a〉。

## 範本

- 「線索 → 結果」分組：`src/languages/de/DeGroups.tsx`。
- 專題頁：`src/languages/ja/topics/KeigoTopic.tsx`；`src/components/TopicKit.tsx`（`TopicTabs`、`CategoryChips`、`SentenceRow`、`textMatches`）。
- 填空練習：若 AG-DE-3 已合併，照 `src/languages/de/topics/ConfusablesTopic.tsx` 的做法；沒有就自己寫，結構同日文 `src/languages/ja/tools/WaGaTool.tsx`。

## 檔案

- `src/languages/de/topics/verbPrep.ts`、`VerbPrepTopic.tsx`、`verbPrep.test.ts`

## 內容

```ts
export type PrepCase = 'akk' | 'dat';

/** 一個介系詞＋格的「傾向」：同一組的搭配一起背。 */
export interface PrepSense {
  id: string;           // 'auf-expect'
  prep: string;         // 'auf'
  case: PrepCase;
  cue: string;          // '期待、等待、依靠、專注'
  stars: 1 | 2 | 3;
  note?: string;
}
export const PREP_SENSES: PrepSense[];

export interface PrepExample { sentence: string; pieces: string[]; gloss: string }

export interface VerbPrep {
  id: string;           // 'freuen-auf'
  word: DeWord;         // 動詞（sich freuen）、名詞（Angst）或形容詞（stolz）；gov 填 'auf +Akk'
  prep: string;
  case: PrepCase;
  sense?: string;       // PREP_SENSES 的 id；歸不進任何一組的不填
  object?: string;      // 兩個受詞的動詞，另一個受詞：'jdn.'（jdn. bitten um）、'etw.'
  gloss: string;        // '期待（還沒發生的事）'
  examples: PrepExample[];
  related?: DeWord[];   // 用同一個介系詞的名詞、形容詞：die Freude（über）、abhängig（von）
  contrast?: string[];  // 容易混的其他 id：['freuen-ueber']
}
export const VERB_PREPS: VerbPrep[];

/** da-／wo- 複合詞：('auf', 'da') → 'darauf'、('mit', 'wo') → 'womit'（母音開頭加 r） */
export function prepCompound(prep: string, head: 'da' | 'wo'): string;
```

### 數量與範圍

- `VERB_PREPS` ≥ 120 筆（B1～B2 常用），其中動詞 ≥ 90、名詞或形容詞 ≥ 15（Angst vor、Interesse an、stolz auf、abhängig von、zufrieden mit、verantwortlich für）。
- `PREP_SENSES` 至少上面 8 組，再加 mit＋Dat（處理、開始與結束：sich beschäftigen mit、anfangen mit、aufhören mit）、für＋Akk（支持、興趣、感謝：sich interessieren für、sich entscheiden für、sich bedanken für）、zu＋Dat（結果、邀請：führen zu、einladen zu、gehören zu）、unter＋Dat（受苦：leiden unter）、in＋Akk（進入狀態：sich verlieben in、geraten in）。每組 ≥ 4 筆，至少 75% 的動詞有 `sense`。
- 兩個受詞的動詞至少 10 個：jdn. bitten um、jdn. fragen nach、jdn. erinnern an、jdn. warnen vor、jdn. überzeugen von、jdn. einladen zu、jdn. halten für、sich bei jdm. bedanken für…（`object` 填 `'jdn.'` 或 `'jdm.'`）。

### 一定要有（id 照寫）

`freuen-auf`、`freuen-ueber`、`interessieren-fuer`、`interessiert-an`、`angst-vor`、`teilnehmen-an`、`abhaengen-von`、`kuemmern-um`、`warten-auf`、`denken-an`、`erinnern-an`、`antworten-auf`、`bestehen-aus`、`bestehen-auf`、`gewoehnen-an`、`verlassen-auf`、`beschweren-ueber`、`verzichten-auf`、`bewerben-um`、`bewerben-bei`、`leiden-an`、`leiden-unter`、`halten-von`、`halten-fuer`、`nachdenken-ueber`、`sprechen-ueber`、`sprechen-mit`、`ankommen-auf`（es kommt darauf an）。

`antworten-auf` 的 note 提 be- 及物化（auf eine Frage antworten = eine Frage beantworten），若德文模組有 vocab 小節 `inseparable`（AG-DE-1）就連過去。

### 對照組（`contrast`）

至少 12 組，兩邊互指：freuen auf／über、bestehen aus／auf、bewerben um／bei、leiden an／unter、halten von／für、denken an／nachdenken über、sprechen mit／über／von、sich kümmern um／sich sorgen um、Angst vor／Angst um、sich entschuldigen bei／für、teilnehmen an／sich beteiligen an、sich interessieren für／interessiert sein an。

### 例句

- 動詞每筆 ≥ 2 句，名詞、形容詞 ≥ 1 句，**自己寫**、B2 程度、時態多樣。
- 全部例句裡至少 20 句用 da-／wo- 複合詞（Ich freue mich darauf, dass…／Worauf wartest du?），至少 8 句是問人的（Auf wen wartest du?：指人不用 wo-）。

注意：

- 一律 Dat 的介系詞（mit、von、zu、aus、bei、nach、seit）和一律 Akk 的（für、um、gegen、durch、ohne），`case` 要對。兩格介系詞跟動詞是固定一格：über 幾乎都 Akk、vor 幾乎都 Dat（★★，頁面上說明）。
- 同一個動詞不同介系詞是不同筆，但 `DeWord` 的 `morph`、`refl`、`root`、`aux` 要一樣（`allWords` 會檢查）；`gov` 各自填自己的。
- 意思已經不同的（bestehen aus 由…組成／bestehen auf 堅持）`gloss` 要分清楚。

## 頁面 `VerbPrepTopic.tsx`

`TopicTabs` 四個分頁：

1. **依介系詞**：一排介系詞 chip（`CategoryChips`，標 Akk／Dat）；選了用 `DeGroups` 列出那個介系詞的每個 `PrepSense`（cue → 搭配），最後列「其他」（沒有 `sense` 的）。每筆可展開看例句與 `related`。上面有搜尋框（德文或中文）。
2. **對照**：所有對照組並排，各附一句例句。
3. **da-／wo-**：說明複合詞怎麼做（母音開頭加 r）、什麼時候用（指事物；指人用介系詞＋代名詞：auf ihn、auf wen），以及 da- 帶出子句（Ich freue mich darauf, dass…／darauf, … zu …），例句從資料裡挑。
4. **練習**，三種題型可選：
   - 選介系詞：例句挖掉介系詞（或複合詞），四選一。
   - 選格：給「warten auf ＿ Bus」這類題目，選 den／dem（名詞自己出，用常見的陽性名詞）。
   - wo- 還是 wer：給答案句，選正確的問句（Worauf…?／Auf wen…?）。
   答完顯示正確答案、格、所屬的 `PrepSense` 與完整例句（可播放）。記錄這一輪答對幾題。

## 註冊

- `src/languages/de/index.ts`：`articles` 加 id `verb-prep`、title `動詞＋介系詞：sich freuen auf 還是 über`、native `Verben mit Präpositionen`、summary 一句。
- `src/languages/de/allWords.ts`：`WORD_SOURCES` 加 `{ source: 'topics/verbPrep', words: VERB_PREPS.flatMap((v) => [v.word, ...(v.related ?? [])]) }`。

## 測試 `verbPrep.test.ts`

- 每個 `DeWord` 過 `expectWord`；id 不重複；數量下限（≥ 120、動詞 ≥ 90、名詞或形容詞 ≥ 15、兩個受詞 ≥ 10）；上面一定要有的都在。
- `word.gov === \`${prep} +${case === 'akk' ? 'Akk' : 'Dat'}\``。
- `sense` 指到存在的 `PrepSense`，而且 `prep`、`case` 和它一樣；每個 `PrepSense` ≥ 4 筆；有 `sense` 的動詞 ≥ 75%。
- `contrast` 指到存在的 id、兩邊互指；對照組 ≥ 12。
- 一律 Dat／一律 Akk 的介系詞，`case` 要對。
- 例句：動詞用 `expectVerbIn`；名詞、形容詞的 `pieces` 只有一段，以 `word.text` 開頭（形容詞可能有詞尾）。句子裡有 `prep` 這個字，或有 `prepCompound(prep, 'da')`／`prepCompound(prep, 'wo')`；動詞 ≥ 2 句、其他 ≥ 1 句；複合詞的句子 ≥ 20；`gloss` 是中文。
- `prepCompound`：auf → darauf／worauf、an → daran／woran、über → darüber、mit → damit／womit、für → dafür／wofür、um → darum、aus → daraus、von → davon、nach → danach、vor → davor、in → darin、zu → dazu。
- 頁面渲染：`/de/topics/verb-prep`。
