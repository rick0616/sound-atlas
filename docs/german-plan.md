# 德文區規劃

德文模組（`src/languages/de/`）已開放（`ready`），接下來的順序見 [roadmap.md](roadmap.md)。日文區是從發音做起的；德文區的使用者已經到 B2.2，發音和基本文法不是瓶頸，所以**從單字的結構做起**：前綴動詞、詞族、構詞與詞性、變格。發音引擎排在後面，因為「發音查詢」與歌詞頁需要它，網站本身也以發音為主。

## 要解決的問題

B2 之後，生詞大多是「已知詞根＋前綴／後綴」，難的不是詞根，而是：

1. **前綴動詞分不清**：erhalten／behalten／enthalten／sich verhalten；erfahren／sich verfahren；entlassen／verlassen／erlassen。每個都背過，放在一起就混。
2. **相似詞沒有串成一組**：Zug、Bezug、Anzug、Umzug、beziehen、erziehen 是同一個家族，卻各背各的。
3. **詞性**，分兩件事：
   - 詞類轉換：動詞 → 名詞 → 形容詞（verstehen → Verständnis → verständlich／verständig）
   - 名詞的性：後綴決定大部分的 der／die／das（-ung、-heit、-chen、-ling）
4. **變格**：形容詞詞尾、n-Deklination、名詞化形容詞（der Bekannte／ein Bekannter）、格的支配。

這些都有規律可循，但需要一個共用的骨架，把每個詞拆開、歸到同一個詞族。

## 核心設計：一份構詞資料，所有頁面共用

每個詞記下前綴、詞根、後綴、詞類、性。前綴意義表、詞根矩陣、辨析練習、性別規則、單字卡分組，都**從同一份資料產生**，由測試保證彼此一致。這和韓文〈背單字〉「表格和例字互相檢查」是同一個做法。

```ts
// src/languages/de/lexicon.ts（D0，已完成；這裡只列主要欄位）
export interface DeWord {
  text: string;      // 字典形，乾淨：verstehen、Erfahrung
  morph: string;     // 構詞：ver+stehen、an|kommen、Er+fahr+ung、an|er+kennen
                     //   + 不可分邊界（含後綴），| 可分前綴；去掉 + | 要等於 text
  pos: 'V' | 'N' | 'A' | 'Adv';
  gender?: 'm' | 'f' | 'n';   // 名詞必填
  plural?: string;            // 名詞：'-e' '¨-e' '-er' '¨-er' '-n' '-en' '-s' '-' '¨-'，'ohne'，或整個複數形
  hom?: number;      // 同拼法不同詞：der Band 1／das Band 2
  refl?: boolean;    // sich verlaufen
  gov?: string;      // '+Dat'、'auf +Akk'
  aux?: 'haben' | 'sein' | 'haben/sein';  // 完成式助動詞
  root: string;      // 詞族 id：steh、fahr、zieh（同族共用）
  gloss: string;     // 中文
  en?: string;       // 英文對照，只當記憶提示
  level?: 'B1' | 'B2' | 'C1';  // 我們自己判斷，只當參考
}
```

- 兩用前綴的動詞拼法相同、意思不同，用 `morph` 區分：`über|setzen`（擺渡）、`über+setzen`（翻譯）。
- 由 `morph` 自動推出：可分／不可分、重音位置、Partizip II（übergesetzt／übersetzt）、主句語序（Ich setze … über）。
- 測試檢查：`morph` 拼回 `text`；`|` 前面一定是可分前綴，`+` 開頭一定是不可分或兩用前綴；名詞有 `gender`、`plural`；同一 `root` 的詞真的含有這個詞根（含母音交替的變體，例如 zieh／zog／zug）。

## 網站功能怎麼開

| 區塊 | 開啟條件 | 德文要做的 |
|---|---|---|
| 背單字 | `vocab` 非空 | 前綴意義、後綴 → 詞類與性、用英文猜德文 |
| 專題 | `articles` 非空 | 詞根矩陣、易混淆動詞、兩用前綴與重音、母音交替名詞、動詞＋介系詞、Nomen-Verb-Verbindungen |
| 工具 | `tools` 非空 | 前綴拆解器、名詞性別預測、變格表 |
| 文法 | `grammar` 非空 | 變格規則、格的支配、B2 文法點 |
| 單字卡 | `dictionary`、`analyze` 或 `cardFor` | ✅ 用 `cardFor`（`de/cards.ts`，資料來自 `allWords()`）先開，不等 D2 |
| 發音查詢 | `analyze` | 發音引擎（D4） |
| 歌詞 | `analyze`＋`explain` | 不做，改做句子本（D18） |

D0 已改的共用檔：模組可以用 `vocabIntro` 自訂背單字頁的標題與說明（`LangHome`、`Vocab`）；`letterGroups` 為空時不顯示字母分頁；`WordEntry.say` 讓播放的文字和顯示的詞不同（名詞連冠詞念、反身動詞連 sich 念）。德文的背單字小節都用 `Component` 自己畫，不用 `pairs`。

## 階段

依使用者的痛點排序：前綴 → 詞族與詞性 → 變格 → 發音與閱讀。每個階段都可以單獨合併。

### 第 1 階段：前綴動詞（最優先）

**1a. 不可分前綴的意義地圖**（背單字頁，每個用法一組，標可靠度）

| 前綴 | 用法 | 例子 |
|---|---|---|
| be- | 不及物 → 及物（拿掉介系詞） | antworten auf → beantworten、wohnen in → bewohnen、kämpfen gegen → bekämpfen |
| be- | 名詞／形容詞 → 動詞 | Waffe → bewaffnen、frei → befreien、Grund → begründen |
| er- | 做到、得到結果 | reichen → erreichen、kämpfen → erkämpfen、arbeiten → erarbeiten |
| er- | 進入新狀態（＋形容詞） | rot → erröten、krank → erkranken、müde → ermüden |
| er- | 以某種方式殺死或死去 | erschießen、erschlagen、ertrinken、erfrieren |
| ver- | 做錯（多為 sich） | sich verlaufen、sich verschreiben、sich verhören、sich versprechen |
| ver- | 用盡、到盡頭；因缺少什麼而慢慢死去 | verbrauchen、verschwenden、verblühen、verhungern、verdursten |
| ver- | 使變得（＋形容詞） | verbessern、vergrößern、verkürzen、vereinfachen |
| ver- | 方向反過來、給出去 | kaufen → verkaufen、mieten → vermieten、leihen → verleihen |
| ver- | 封住、蓋住 | verschließen、verdecken、verpacken |
| ent- | 去除、離開 | entfernen、entkommen、entwaffnen、entdecken（掀開蓋子）、enttäuschen（去除錯覺） |
| ent- | 開始、產生 | entstehen、entflammen、entbrennen |
| zer- | 弄成碎片 | zerbrechen、zerstören、zerreißen、zerlegen |
| miss- | 錯、不好 | missverstehen、misstrauen、missbrauchen |
| ge- | 沒有可用的意思，個別背 | gehören、gefallen、gestehen |

er- 和 ver- 有兩組對比特別適合背：er- 是做到、ver- 是做錯（errechnen 算出來／sich verrechnen 算錯）；er- 說出死於什麼方式（erschießen 射死、erfrieren 凍死），ver- 是因為缺少什麼而慢慢死去（verhungern 餓死、verdursten 渴死）。

**1b. 詞根矩陣**（專題頁，約 30 個高頻詞根 × 前綴）

一格一個動詞。空格同樣重要：知道哪個組合不存在，也是在建立模組（空格由字典確認，不憑印象）。初步詞根：stehen、halten、fallen、stellen、legen、setzen、ziehen、nehmen、geben、kommen、fahren、tragen、sprechen、schreiben、suchen、lassen、kennen、raten、richten、greifen、sorgen、decken、schlagen、brechen、schließen、gehen、sehen、treten、bringen、binden。

例：sorgen 一列就是 be-／ver-／ent- 的縮影：besorgen（弄到）、versorgen（供應、照顧）、entsorgen（處理掉）。

**1c. 易混淆動詞組**（專題頁，約 40 組，附填空例句）

例：
- erhalten／behalten／enthalten／sich verhalten／unterhalten
- erfahren／sich verfahren／befahren（名詞 das Verfahren 也放進來）
- entlassen／verlassen／erlassen／überlassen／zulassen
- erkennen／bekennen／verkennen／anerkennen
- beraten／verraten／erraten
- erziehen／beziehen／verziehen／entziehen（另附拼法陷阱 verziehen／verzeihen）
- ersetzen／versetzen／besetzen／entsetzen／übersetzen
- versprechen／besprechen／entsprechen／widersprechen
- ertragen／vertragen／betragen／übertragen／beitragen

每組附 1～2 句填空，選項就是這一組。測試檢查：例句含該動詞的某個變化形（Partizip II、可分動詞拆開的位置都要能辨認）。

**1d. 可分、不可分、兩用前綴與重音**（專題頁，接到發音）

- 可分前綴重讀，ge- 插在中間：ANkommen → angekommen。
- 不可分前綴不重讀、沒有 ge-：verSTEHen → verstanden。
- 兩用前綴（durch-、über-、um-、unter-、hinter-、voll-、wider-、wieder-）靠重音分辨，整理成對照表：

| 可分（具體、空間） | 不可分（抽象、轉義） |
|---|---|
| ÜBERsetzen 擺渡 → übergesetzt | überSETZen 翻譯 → übersetzt |
| UMfahren 撞倒 → umgefahren | umFAHRen 繞過 → umfahren |
| WIEDERholen 拿回來 → wiedergeholt | wiederHOLen 重複 → wiederholt |
| UMgehen mit 對待 → umgegangen | umGEHen 規避 → umgangen |
| DURCHschauen 往裡看 → durchgeschaut | durchSCHAUen 看穿 → durchschaut |

經驗法則「可分＝字面、不可分＝抽象」只標 ★★：有例外，要用例子確認。

**1e. 可分前綴的意義延伸**：an-、auf-、aus-、ab-、ein-、mit-、nach-、vor-、zu-、weg-、zurück-、her-／hin-，各自從空間義延伸到抽象義（aus-：出去 → 結束、完成 austrinken、ausverkauft → 挑選 aussuchen → 熄滅 ausmachen）。

**1f. 工具：前綴拆解器**：輸入動詞原形，顯示前綴＋詞根、可分或不可分、重音、三態（kommt an – kam an – angekommen）與 zu 不定式、這個前綴的用法（連到 1a），以及同詞根的其他前綴動詞（連到 1b）。輸入變化形（übergesetzt）要等 D6 的詞形還原。

### 第 2 階段：詞族與構詞（詞性）

**2a. 母音交替名詞（Ablaut）**：強變化動詞的詞幹不加後綴直接當名詞，母音常換成過去式或分詞的母音。動詞矩陣下面加一列名詞，背一次就同時涵蓋動詞和名詞：

| 動詞 | 名詞 | 加前綴的名詞 |
|---|---|---|
| ziehen – zog – gezogen | der Zug | Anzug、Bezug、Umzug、Vorzug、Entzug |
| stehen – stand | der Stand | Verstand、Zustand、Umstand、Abstand、Widerstand |
| fallen | der Fall | Unfall、Zufall、Einfall、Beifall、Abfall |
| schließen – schloss | der Schluss | Beschluss、Abschluss、Anschluss、Entschluss |
| greifen – griff | der Griff | Begriff、Angriff、Eingriff、Zugriff |
| sprechen – gesprochen | der Spruch | Anspruch、Widerspruch、Einspruch |
| tragen | -trag | Vertrag、Beitrag、Auftrag、Betrag |
| nehmen – nahm | -nahme | Annahme、Ausnahme、Teilnahme、Maßnahme |
| kommen | -kunft | Ankunft、Zukunft、Auskunft、Herkunft |
| geben | die Gabe | Aufgabe、Ausgabe、Angabe |

要標出意思已經分開的（zufallen ≠ Zufall），以及性的傾向：無後綴的動詞詞幹名詞多為陽性（der Zug、der Fall），-t 結尾的多為陰性（die Fahrt、die Schrift、die Ankunft）。

**2b. 後綴 → 詞類與性**（背單字頁，標可靠度與例外）

| 後綴 | 結果 | 例外或注意 |
|---|---|---|
| -ung、-heit、-keit、-schaft、-ion、-tät、-enz／-anz | die ★★★ | der Sprung、der Schwung（ung 是詞根的一部分，不是後綴） |
| -e | die ★★ | n-Deklination 的陽性名詞（der Junge、der Name）、das Auge、das Ende |
| -ie | die ★★★ | das Genie（D2 字典實測 98.7%，原本標 ★★） |
| -ei、-ik、-ur | die ★★ | das Abitur |
| -chen、-lein、名詞化動詞（das Lesen） | das ★★★ | — |
| -ment、-um | das ★★ | der Moment（das Moment 另有意思）、der Konsum |
| Ge-…(-e) 集合名詞 | das ★★ | der Geschmack、der Gedanke、die Geduld |
| -nis | das／die ★ | das Ergebnis、das Verständnis；die Erlaubnis、die Kenntnis |
| -ling、-ismus、-ig | der ★★★ | — |
| -er（動詞 → 行為者） | der ★★★ | 不是從動詞來的 -er 不準：die Mutter、das Fenster |
| -ant、-ent、-ist（人） | der ★★★ | das Talent、das Patent（不是人） |
| 複合詞 | 看最後一個詞 ★★★ | -mut：der Mut，但 die Demut、die Anmut |

星等**不是憑感覺給的**：D2 的字典資料進來後，測試用實際詞表算出比例（★★★ ≥ 95%、★★ ≥ 80%、★ 只是傾向），和表上的星等對不上就失敗。韓文 C7 也是用資料驗證規則。

**2c. 形容詞後綴的辨析**（相似詞的另一大來源）

- -lich／-isch：kindlich（像孩子、中性）／kindisch（幼稚、貶義）；herrlich／herrisch；weiblich／weibisch
- -lich／-ig：geistlich（宗教的）／geistig（精神的）；verständlich（可理解的）／verständig（明理的）；zweitäglich（每兩天）／zweitägig（為期兩天）
- -lich／-haft：schmerzlich（心痛）／schmerzhaft（身體痛）
- 一個詞根的整組：ehrlich、ehrbar、ehrenhaft、ehrgeizig
- 能產的後綴：-bar（可被…：machbar、essbar）、-los／-voll、-reich／-arm、-mäßig、-wert／-würdig、-fähig

**2d. 動詞化**：-ieren、-eln（反覆、小：lächeln、streicheln）、-igen（reinigen、beschädigen）、be-／ver-／er- ＋形容詞（接回 1a）。

**2e. 工具：名詞性別預測**：輸入名詞，依後綴猜性並顯示可靠度；字典查得到就顯示正確答案、複數，並列出同後綴的例外。複合詞先拆開再看最後一個詞（Haus＋Tür → die Haustür），連接音 -s-／-n-／-es- 也標出來（Arbeitszeit、Sonnenschein）。

### 第 3 階段：變格（Deklination）

**3a. 變格引擎 `de/decline.ts`**：比照日文 `ja/conjugate.ts`，介面由本計畫先定，可以用表格測試完整驗證：

```ts
export type Case = 'nom' | 'akk' | 'dat' | 'gen';
export type Det = 'def' | 'indef' | 'none' | 'kein' | 'poss' | 'dies';  // 冠詞類型
export interface NounInfo { text: string; gender: 'm' | 'f' | 'n'; plural: string; nDekl?: boolean; genSg?: string }
export function declineNP(noun: NounInfo, det: Det, adj: string | null, c: Case, num: 'sg' | 'pl'): {
  det: string; adj: string; noun: string;
  /** 哪個字帶了性與格的「訊號」，給畫面標色用 */
  signal: 'det' | 'adj' | 'none';
};
```

**3b. 規則頁：用「訊號」理解形容詞詞尾**，48 格變成 3 條規則：

1. 一個名詞片語裡，性與格的訊號（-r、-s、-m、-n、-e）至少要出現一次。
2. 冠詞已經帶了訊號 → 形容詞退成 -e 或 -en；弱變化只有 5 格是 -e（三性的 Nominativ 單數，以及陰性、中性的 Akkusativ 單數），其餘都是 -en。
3. 冠詞沒帶訊號（ein 在陽性主格、中性主格與受格，或沒有冠詞）→ 訊號移到形容詞上：ein guter Mann、ein gutes Kind、guter Wein。唯一的例外是陽性、中性的 Genitiv 單數：名詞已經有 -s，形容詞用 -en（guten Weines）。

**3c. n-Deklination**：哪些名詞（以 -e 結尾的陽性人、動物：der Kollege、der Löwe；-ant、-ent、-ist、-oge、-at、-graf：der Student、der Biologe、der Soldat）、der Herr（Herrn／Herren）、Genitiv 加 -ns 的一組（der Name、Gedanke、Glaube、Wille、Buchstabe、Friede、Funke、Same）、das Herz（des Herzens）。名單由測試對字典檢查。

**3d. 名詞化形容詞**：der Bekannte／ein Bekannter／Bekannte（無冠詞複數）、der Deutsche、der Beamte（但 die Beamtin）、etwas Neues、nichts Besonderes、alles Gute。B2 很常錯，可以直接用 3a 的引擎產生。

**3e. 格的支配**：

- Genitiv 介系詞：wegen、trotz、während、statt、aufgrund、innerhalb、außerhalb、angesichts、hinsichtlich、bezüglich、infolge、mithilfe
- Dativ 動詞：helfen、danken、gehören、gefallen、folgen、begegnen、vertrauen、widersprechen、schaden、nützen
- Genitiv 動詞（B2～C1）：bedürfen、gedenken、sich bedienen、sich vergewissern、jdn. einer Sache beschuldigen／verdächtigen／berauben

**3f. 工具：變格表＋練習**：輸入名詞（字典帶出性、複數、n-Deklination），選冠詞類型、可加形容詞，列出四格的單數與複數，並用顏色標出訊號落在哪個字。練習模式隨機出題填詞尾。

### 第 4 階段：B2 搭配

**4a. 動詞＋介系詞**（和前綴一樣優先）：一個一個背記不住，所以依介系詞＋格的傾向分成模組一起背，例如 auf＋Akk 多是期待、等待、依靠（warten auf、sich verlassen auf），vor＋Dat 多是害怕、保護（Angst vor、warnen vor），um＋Akk 多是爭取、請求（sich bewerben um、bitten um），標 ★★ 並列出例外。辨析也是重點，例如 sich freuen auf（還沒發生的事）／über（已經發生或眼前的事）；antworten auf etw.／etw. beantworten（把 1a 的 be- 及物化接回來）；sich interessieren für／interessiert sein an；名詞跟著動詞用同一個介系詞（die Antwort auf、die Freude über）；da-／wo- 複合詞（darauf、worauf）。

**4b. Nomen-Verb-Verbindungen**：zur Verfügung stellen、in Frage kommen、in Kauf nehmen、zum Ausdruck bringen、in Betracht ziehen、in Anspruch nehmen、Rücksicht nehmen auf、eine Rolle spielen。這裡的名詞很多是動詞詞幹名詞（Anspruch 屬於 2a 的 sprech 家族；Ausdruck、Betracht 不換母音），兩頁互相連結。

### 第 5 階段：用英文猜德文（背單字頁）

比照韓文〈用中文猜韓文〉，對 B2 學習者也有用：

- 子音對應（只適用日耳曼語源的詞；t、p、k 三組來自第二次子音推移）：t → z／ss（ten → zehn、water → Wasser）、p → pf／f（apple → Apfel、ship → Schiff）、k → ch（make → machen）、d → t（day → Tag）、th → d（thank → danken）、v → b（give → geben、over → über）、字首 sl- sm- sn- sw- → schl- schm- schn- schw-（sleep → schlafen、snow → Schnee）
- 拉丁語源後綴與性：-tion → die -tion、-ity → die -tät、-ize → -isieren、-ic → -isch、-ism → der -ismus
- 前綴同源：be- ＝ 英文 be-（befriend）；ver- ≈ 英文 for-（forget／vergessen、forbid／verbieten、forgive／vergeben）；er- ≈ 英文 a-（awake／erwachen）；Antwort 的 ant- 和 answer 的 an- 同源
- 德英假朋友：bekommen ≠ become、Gift（毒）、eventuell（也許）、aktuell（目前的）、sensibel（敏感）、Rente（退休金）、spenden（捐）、konsequent（一致、貫徹）

對應表的 `words` 由測試檢查（例子確實符合該對應、例外確實不符），同 `ko/vocab.test.ts`。

### 第 6 階段：字典、單字卡、發音、閱讀

- **字典（D2）**：Wiktextract（kaikki.org）的德文資料，取自英文 Wiktionary（CC BY-SA）：詞類、性、複數、變化形、IPA、詞源、衍生詞。取常用詞子集放 `public/data/de-dict.tsv`，延遲載入。常用度用 FrequencyWords 的 OpenSubtitles 2018 詞頻表（內容 CC BY-SA 4.0，已寫進 README〈資料來源〉）。不收 Goethe／telc 的官方字表（有版權）。✅ 已完成：`public/data/de-dict.tsv`（約 3.2 萬個字典形）與 `de-forms.tsv`（變化形 → 字典形），測試在 `src/languages/de/dictionary.test.ts`。Wiktionary 詞源裡現成的構詞拆解也匯入了，見 D8。
- **單字卡（D5a ✅）**：背面列出同族的詞，順序是同形詞、同一組易混淆詞、同前綴的名詞或動詞、其餘詞族；每一組字都能「整組加入單字卡」。辨析填空排進複習是 D5b。
  - 是不是同一張卡看 `core/cards.ts` 的 `wordKey`：字典形＋`say`（冠詞、sich、介系詞）＋`sense`（可分／不可分、形容詞）。`de/cards.test.ts` 保證 `allWords()` 裡兩個不同的詞不會變成同一張；新增的詞撞在一起時測試會失敗，要在 `lexicon.ts` 的 `senseOf()` 加上標籤。
  - 新專題的單字用 `DeWordChip`／`DeInlineWord` 顯示就能收卡，每組後面放 `DeAddSet`；和介系詞一起背的加 `colloc`。
  - 卡片、抽屜和查詢頁的音標都用 `cardFor` 的 `spelled`（über|setzen）查。`cardFor` 也接受變化形，並附上 `id`（查詢頁的 `lemma=`、`WordBrief`）、拆解與例句；同樣可能的字不只一個時不猜。
  - 站上的例句存在卡片的 `example`，不放進 `sentence`：`sentence` 是判斷同一張卡的一部分，改例句會讓同一個字變成兩張。
  - 字典面板的「加入單字卡」先用 `cardFor`，站上沒有的字用 `DictEntry.say`（der Kater）帶冠詞，所以從哪裡收都是同一張。
- **發音引擎（D4）**：拼寫 → IPA，每條規則一個 pass，比照韓文、日文：詞尾清化（Tag [taːk]）、ich／ach 音、-ig [ɪç]、母音長短（重複子音前短、h 與 ie 表長）、r 的母音化（-er [ɐ]）、詞素開頭的 sp／st [ʃp ʃt]、母音開頭詞素前的喉塞音（be|obachten）、重音（詞根第一音節；不可分前綴不重讀、可分前綴重讀；-ieren、-tät、-ion 重讀）。詞素邊界取自第 1 階段的 `morph` 與字典；字典有 IPA 時以字典為準，引擎負責顯示推導步驟。開啟「發音查詢」，1d 的重音對照也能直接播放。
- **閱讀（D6；歌詞不做，改做句子本 D18）**：用字典的變化形表還原原形（verstand → verstehen），並把句子裡拆開的可分動詞重組（Ich rufe dich morgen an → anrufen），這兩項 `inText.ts` 已完成；`grammarIn` 標出 Perfekt、Passiv、Konjunktiv II、zu-Infinitiv、關係子句。

## 共通原則

- 可點的詞保持乾淨：`text` 只放德文本身（含 ä ö ü ß），不放冠詞、斜線、括號。名詞在畫面上前面加冠詞並依性上色（der／die／das 三色），播放時連冠詞一起念，幫助記性別。
- 例子與表格由測試檢查：前綴表的例子要真的以該前綴開頭、詞根矩陣的每格都要拆得回該詞根、辨析例句要含目標詞、性別表的例子性別要對（✅ D2：各頁名詞的性與複數、可分動詞都對過字典）。
- 說明、釋義用繁體中文（台灣用語）；釋義可附英文，因為很多德文詞用英文解釋更準。
- 正確性優先於數量。不確定的用法、詞源不放；不編造統計數字。B2 程度的使用者會發現錯誤，一個錯的例子比少一個例子更傷。

## 分工

原則同日文區：**引擎、介面、跨檔案的架構由 Claude 做；內容量大、各自獨立、可以用測試把關的資料與專題交給 Antigravity**。德文的 AG 工作說明見 [docs/antigravity/README.md](antigravity/README.md)〈德文〉。

| 代號 | 誰 | 工作 | 階段 | 依賴 |
|---|---|---|---|---|
| D0 ✅ | Claude | 模組骨架 `de/index.ts`（`status: 'planned'`，有內容後改 `preview`；`ttsLang: 'de-DE'`；外部連結 DWDS／Duden／Wiktionary／YouGlish／Verbformen／Forvo）、`de/lexicon.ts` 資料格式、`de/prefixes.ts` 前綴表（不可分／可分／兩用＋重音）、`de/roots.ts` 詞根的母音交替拼法、`de/testKit.ts`（乾淨的詞、`morph` 拼回 `text`、前綴合法、詞根對得上、名詞有性與複數、例句裡找得到動詞）、`de/allWords.ts`（跨檔案一致性）、顯示元件 `DeWordChip`／`DeGroups`、共用頁面的德文分支、AG-DE 工作說明 | — | 無 |
| AG-DE-1 ✅ | Antigravity | 背單字：不可分前綴意義地圖（1a）＋可分前綴的意義延伸（1e） | 1 | D0 |
| AG-DE-2 ✅ | Antigravity | 專題：詞根矩陣 30 個詞根（1b） | 1 | D0 |
| AG-DE-3 ✅ | Antigravity | 專題：易混淆動詞 40 組＋填空例句（1c） | 1 | D0 |
| AG-DE-4 ✅ | Antigravity | 專題：兩用前綴與重音（1d） | 1 | D0 |
| AG-DE-5 ✅ | Antigravity | 背單字：後綴 → 詞類與性（2b）、形容詞後綴辨析（2c）、動詞化（2d） | 2 | D0 |
| AG-DE-6 ✅ | Antigravity | 專題：母音交替名詞詞族（2a），接到 AG-DE-2 的矩陣 | 2 | AG-DE-2 |
| D2 ✅ | Claude | 字典管線 `scripts/build_de_dict.py`（Wiktextract 子集＋詞頻表，先確認授權）、`dictionary`／`partsOfSpeech`；查詢頁由 `Breakdown.tsx` 決定何時顯示；用字典驗證 2b 的星等與 3c 的名單；工具〈名詞性別預測〉（2e） | 2、6 | D0 |
| AG-DE-7 ✅ | Antigravity | 變格引擎 `de/decline.ts`（介面見 3a）＋工具〈變格表〉＋文法頁：訊號規則、n-Deklination、名詞化形容詞（3a～3d、3f） | 3 | D0 |
| AG-DE-8 ✅ | Antigravity | 專題：動詞＋介系詞（4a），≥ 120 個，依介系詞的傾向分組 | 4 | D0 |
| AG-DE-9 ✅ | Antigravity | 背單字：用英文猜德文、德英假朋友（第 5 階段） | 5 | D0 |
| AG-DE-10 ✅ | Antigravity | 動詞引擎 `de/verbs.ts`（強變化表、Stammformen、Partizip II、zu 不定式、拆前綴）＋工具〈前綴拆解器〉（1f） | 1 | D0 |
| AG-DE-11 ✅ | Antigravity | 專題：Nomen-Verb-Verbindungen（4b） | 4 | D0 |
| AG-DE-12 ✅ | Antigravity | 文法：格的支配（3e） | 3 | AG-DE-7 |
| D3 | Claude | 審查並合併 AG-DE PR；更新紀錄、說明頁、README | — | 各 AG |
| D4 ✅ | Claude | 發音引擎 `de/pronounce.ts`＋規則頁 `de/rules.ts`，開啟「發音查詢」；模組改為 `ready` | 6 | D0 |
| D5a ✅ | Claude | 單字卡：`de/cards.ts`（同族詞、構詞、詞性）、每一組字「整組加入」、同形詞分開成卡（見下） | 6 | D0 |
| D5b | Claude | 辨析填空排進複習（roadmap R8）。單字卡本身的填空已完成（`de/quiz.ts`），剩易混淆動詞的選擇題 | 6 | D5a |
| D7 ✅ | Claude | 拆字查詢 `de/breakdown.ts`＋`Breakdown.tsx`（首・根・尾、詞族、變化形與中文反查、推測複合詞）；新聞與職場單字 `de/focus/`（540 個，一行一字，格式見 `focus/format.ts`）；前綴後綴意思表；接上 D5a 的單字卡（`CardInfo.id`／`etymology`／`example`） | 6 | D4 |
| D8 ✅ | Claude | 匯入字典的構詞拆解：`build_de_dict.py` 讀詞源模板（af、compound、surf、deverbal…），拼得回原字的才收，寫進 `de-dict.tsv` 第 10 欄；`de/dictParts.ts` 一路拆到底，站上有的字用站上的拆法；零件的中文意思在 `de/dictGlosses.ts`。站外約 9,700 個字有拆解，測試拿 1,185 個站上手拆的字對照，只有 8 個切點不同。查詢時字典的字和變化形撞在一起（Macht／machen）由 `dictionary.ts` 的 `dictFirst` 決定。字典沒收的複合詞見 D9 | 6 | D2、D7 |
| D9 ✅ | Claude | 新聞複合詞：`de/compounds.ts` 把字典沒收的詞（Haushaltsplanung、US-Notenbank）切成字典裡的詞。所有切法都算成本（詞少、詞常見、連接音符合字典複合詞的習慣），取最低的，太貴就不拆；先顯示整個詞，再用 `partsWithin` 拆到底，性與複數照最後一個詞。拿字典有寫拆法的 5,700 個複合名詞當考題（把原字藏起來），約 96% 切在同樣的地方（可能再切細一點）。`dict.ts` 的 `byEnding` 依詞尾還原表上沒有的變化形。字典多收 `scripts/de_news_words.txt` 的約 7,450 個詞（tagesschau 報導出現 10 次以上、Wiktionary 有收）。人名、地名偶爾會被切錯，常見的列在 `NAMES`；連字號前的縮寫與地名的中文在 `HYPHENATED` | 6 | D8 |
| D10 ✅ | Claude | 記憶救星：單字卡一句（`Card.memo`，三種語言共用）；德文拆解每一塊一句（`core/pieceMemos.ts`，id 如 `de:pre:zer`，跨字共用、可同步），`breakdown.ts` 的 `memoPiece` 決定哪些拼法算同一塊：詞根照 `ROOTS`（wurf、werf → werfen），前後綴照意思表的同一列（-heit、-keit） | 6 | D7、D5a |
| D11 ✅ | Claude | 英文對照：每個 `DeWord` 都要有 `en`（testKit 會檢查），顯示時由 `englishOf` 加上假朋友的「≠ become」；翻譯和同源字不同時寫成 `throw, hurl（同源 smite）`。詞根與前後綴的英文和同源字在 `focus/pieces.ts` 的第 4、5 欄，同源只收 Wiktionary 查得到同一來源的，長得像的不收。例句只有中文 | 6 | D7、D5a |
| D12 ✅ | Claude | 用英文找德文（`byEnglish.ts`）：先列站上 `en` 相符的字，再列字典釋義相符的字，整個釋義相符排在只含這個字的前面，同分時常用字在前；括號裡的說明、同源字、已不用的意思不算。站上有的德文字優先當德文，和英文同形不同義的列在 `LOOK_ALIKES`（測試會核對）；其他同形字由 `germanFirst` 照詞頻決定 | 3 | D11 |
| D13 ✅ | Claude | 片語查詢（`phrases.ts`）：把 `nvv.ts` 和 `verbPrep.ts` 併成一份清單，id 為 `P:<原 id>`，用德文、中文、英文都能查，也從整句裡找出名詞＋動詞片語；卡片帶例句。近義詞：每組在 `topics/synonymData.ts`，格式是「@id｜中文｜英文、!怎麼分、字｜用法｜例句｜翻譯」，其他清單沒有的字列在同一個檔案最後，由 `synonymWords.ts` 登記到 `allWords.ts`；沒有寫到的字由 `sameMeaning` 找英文相同、中文也有共同字的，畫面上標明是自動找的 | 4 | D12 |
| D14 ✅ | Claude | 近義詞補名詞：每組動詞、形容詞多一行 `=die Verzögerung 延誤｜…`，`nounSets` 讓名詞頁也顯示同一組。字典補充檔 `de-more.tsv`／`de-site.tsv`（`build_de_more.py`、`more.ts`）：中文意思、近義詞、例句。Wiktionary 的近義詞收得很寬（arbeiten → wirken），所以 `sharesMeaning` 要求中文有共同的字才列；站上 2,076 個字裡約 1,490 個有近義詞可看。外來字（`focus/loanRoots.ts`）：約 490 個詞根加固定字尾，沒列到的詞根用釋義裡拼法相近的英文字認（`foreignParts`），長得像的列在 `NOT_LOAN`。字典的字改用 `DictDetail`，版面和站上的字相同 | 4 | D13 |
| D15 ✅ | Claude | 口語：`focus/talk.ts`（第三個 `FocusArea`）、專題〈口語德文〉與〈Denglisch〉。接話在 `topics/replies.ts`，一行一句「接話｜意思｜英文｜對誰說 1–3｜對方的話｜中文｜整句回答｜中文」，經 `phrases.ts` 進入查詢與單字卡（id 也是 `P:<id>`，沒有拆解的主詞，所以 `Phrase.word` 可省略）。英文來的詞幹不照德文規則唸，列在 `pronounce.ts` 的 `STEM_IPA`。Denglisch 的變化形與性由測試和字典核對 | 5 | D13 |
| D16 ✅ | Claude | 例句補齊：站上每個字都有例句和中文（`focus/examples.ts`，介系詞搭配沿用 `verbPrep.ts` 的例句；測試要求每句都用到該字）。新增單字清單時要一併寫例句，否則測試不過。字典詞的例句在 `de-examples.tsv`（`build_de_examples.py`），新聞常見而語料沒有好句子的字寫在 `scripts/de_examples.txt`，會優先採用。值不值得背（`worth.ts`、`Worth.tsx`）：取新聞篇數與字幕名次較常見的一邊分級；語料少見但工作、生活需要的字列在 `NEEDED`，職場清單的字自動算在內，口語清單的字另標 `talk`。新增單字後要重跑 `build_de_freq.py` 和 `build_de_more.py`，否則新字沒有標示 | 4 | D14 |
| D17 ✅ | Claude | 專題〈連接詞〉：`topics/connectors.ts` 一行一個（種類＋格＋語體｜平常說法｜意思｜英文｜用法｜例句），`topics/connectorPairs.ts` 是易混淆對照、動詞位置與練習。不在單字清單裡的經 `phrases.ts` 進入查詢、例句點字與單字卡（id 為 `P:c-<id>`），已在清單裡的（jedoch、angesichts）沿用原本的字，查詢頁多一段用法（`Connector.tsx`）。新聞篇數由 `scripts/count_de_connectors.py` 算；字形和別的用法分不開的在該行標 `*`，不顯示。改了字或別名要重跑 | 4 | D13 |
| D18 ✅ | Claude | 句子本（`core/quotes.ts`）：貼上句子與網址、點回原文、抽骨架、仿寫、回譯，查單字時列出收過的句子 | 6 | D16 |
| D20 ✅ | Claude | 專題〈複合名詞什麼時候加 s〉：`fugen.ts` 是規則（`FUGE_RULES`，照順序，第一個符合的算）、切複合詞與查詢；`topics/fugenWords.ts` 是八個問題、要背的詞、陷阱與練習，寫成 `Arbeit+s+platz｜工作崗位`。每題的百分比由 `topics/fugen.test.ts` 對 `public/data/de-fugen.tsv` 重算；改規則或重跑 `scripts/build_de_fugen.py` 後數字變了，測試會指出要改哪一個 | 4 | D13 |
| D21 ✅ | Claude | 連接詞專題的「da- 和 wo-」分頁：`topics/connectorTwins.ts`（成對的字、不能換的字、英文對照、練習；動詞寫在 `*…*` 裡，測試會檢查位置）與 `topics/TwinsTab.tsx`。放在同一個專題，因為差別就是動詞位置。篇數也由 `scripts/count_de_connectors.py` 算（`TWIN_NEWS`），加一對要重跑；查詢頁由 `Connector.tsx` 的 `TwinLink` 連過來 | 2 | D17 |
| D22 ✅ | Claude | 句子本標重點：`Quote.marks` 是「原因 → 字的位置」（和 `slots` 一樣是 `wordsOf` 的位置，字數變了就清掉），`highlights` 換成文字範圍，`reasonsOf` 給標籤與匯出。出處由 `lastSource` 從最後收的一句取得（24 小時內），不放在表單狀態裡，離開頁面才不會不見 | 2 | D18 |
| D23 ✅ | Claude | 單字卡依文章分組：`topics.ts` 的 `sortArticles` 用例句對回句子本，不存進卡片，所以舊卡片也有、文章改名會跟著變。和主題分開列，網址 `?article=`；送到 Anki 是 `文章::` 標籤 | 1 | D18 |
| D6 | Claude | 整篇閱讀：貼上文章，標出值得背但還沒收的字，邊讀邊收句子。詞形還原與可分動詞重組已由 `inText.ts` 完成；**不做德文歌詞**（使用者已 B2～C1，改做句子本 D18） | 6 | D18 |
| D19 | Claude | 句子本延伸：句型依功能分類（讓步、對比、因果、引述、下結論）當寫作工具箱；新聞句換成口語；每週用收過的骨架寫短文 | 6 | D18 |

為什麼這樣分：

- **檢查工具放在 D0**：前綴表、詞根拼法與 `testKit` 是所有 AG 資料的檢查工具，錯了全部的測試都跟著錯，所以和資料格式一起由 Claude 先做好。原本的 D1（拆解器與 Partizip II）因此只剩可以用表格測試把關的部分，改成 AG-DE-10。
- **AG-DE-7 外包**：變格是封閉的表格，介面寫死後可以用完整的變格表測試，和日文 AG-3 的活用表同一個情況。
- **衝突只在 `de/index.ts`**：每個 AG 只在 `vocab`／`articles`／`tools`／`grammar` 加自己的一項。照日文的經驗，同時開的 AG 分支依序疊起來（AG-DE-2 建在 AG-DE-1 上，依此類推），合併時就不會衝突。第一批 AG-DE-1～5 都從 main 開出，彼此在 `de/index.ts`、`de/allWords.ts`、`de/roots.ts` 衝突，由 Claude 另開整合分支合併。

### 執行順序

1. D0 ✅。先開 AG-DE-1、AG-DE-2、AG-DE-3（前綴，使用者最卡的地方）與 AG-DE-8（動詞＋介系詞），分支依序疊起來。
2. 接著 AG-DE-4、AG-DE-10（兩用前綴、拆解器），再來 AG-DE-5、AG-DE-6（構詞與性；AG-DE-6 要等 AG-DE-2）。
3. AG-DE-7 → AG-DE-12（變格與格的支配）、AG-DE-9、AG-DE-11 隨時可開，看想先背什麼。
4. ✅ 第一批 AG（AG-DE-1～5）合併後（D3），模組 `status` 從 `planned` 改為 `preview`。
5. D2 ✅ 字典：已用字典驗證 AG-DE-5 的星等（-ie 改為 ★★★）與 AG-DE-7 的 n-Deklination 名單（全部相符）。
6. D4 ✅、D5b、D6：發音、辨析填空進複習、閱讀。D4 完成後改為 `ready`（已改）。

## 待決定

- 「詞性」兩種意思（詞類轉換、名詞的性）都排進第 2 階段了；如果只在意其中一種，可以調整 AG-DE-5 的範圍。
- 程度範圍：目前以 B2 為主、少量 C1（Genitiv 動詞、Nomen-Verb-Verbindungen）。要不要往 C1 延伸，等第 1、2 階段用過再決定。
- 要不要做德文的發音引擎（D4）：對 B2.2 來說價值比較低，但「發音查詢」和歌詞頁需要它。可以先只靠字典的 IPA 開啟查詢頁，引擎之後再做。
