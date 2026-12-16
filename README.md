# Sound Atlas

韓文（日文規劃中）發音學習網站：字母、收音／雙收音、音變規則、發音查詢、文法。

- **字母**：40 個字母（14 基本子音、5 雙子音、10 基本母音、11 複合母音）＋ 11 個雙收音。點一個字母，就列出它在「詞首初聲／詞中初聲／收音／雙收音」的例字，以及平音‧緊音‧送氣音等對比組。
- **YouGlish 式互動**：網站上任何單字都能點。點了會播放發音（瀏覽器 TTS）、顯示實際發音與每一步音變，並附 YouGlish / Naver / Forvo / Wiktionary 連結。
- **發音查詢**：輸入任何詞或句子 → `[實際發音]`、羅馬字（依發音）、推導過程（例如 읽는다 → 겹받침 → 익는다 → 비음화 → 잉는다）。
- **音變規則**：連音、收音代表音、雙收音、ㅎ 脫落、激音化、緊音化、鼻音化、ㄹ 鼻音化、流音化、顎化、ㄴ 添加、母音、사이시옷、ㅎ 弱化。每條附說明、表格、可點的例字。
- **背單字（漢字詞速記）**：用中文猜韓文。注音韻母 → 韓文母音（ㄠ→ㅗ、ㄡ→ㅜ、ㄨ→ㅗ、ㄧㄥ→ㅕ…，附 ★ 可靠度與例外）、收音（ㄥ→ㅇ、台語 -m/-k/-t/-p → ㅁ/ㄱ/ㄹ/ㅂ）、聲母（ㄉㄊ＋ㄧ→ㅈㅊ、ㄖ→ㅇ…）、頭音法則、字族、假朋友；附「是不是漢字詞」檢查器與看漢字猜韓文的練習。
- **文法**：24 個 TOPIK I～II 文法點，例句可播放並一鍵看整句發音。
- **工具**：助詞選擇器（은/는、이/가、을/를、(으)로…）。

## 開發

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # 發音引擎測試（vitest）
npm run build    # 輸出到 dist/
```

推到 `main` 後 GitHub Actions 會跑測試、build，並部署到 GitHub Pages（repo Settings → Pages → Source 選「GitHub Actions」）。

## 架構

```
src/
  core/
    types.ts          LanguageModule 介面：所有語言共用的契約
    registry.ts       註冊語言（新增語言只改這裡）
    tts.ts            Web Speech API 包裝
  components/         語言無關的 UI（WordPanel 抽屜、AnalysisView、WordChip）
  pages/              語言無關的頁面，透過 /:lang/... 路由讀取模組
  languages/
    ko/
      hangul.ts       音節分解／組合
      pronounce.ts    規則引擎（每條規則一個 pass，記錄推導）
      lexicon.ts      拼寫看不出來的例外（ㄴ 添加、漢字詞緊音化…）
      jamo.ts         字母資料＋「點字母給例字」邏輯
      words.ts        例字表（字母頁的例字由這裡自動掃描產生）
      rules.ts        規則教學內容
      grammar.ts      文法點
      vocab.ts        背單字：漢字音對應表、字族、假朋友（每格的例字由 vocab.test.ts 檢查）
      sino.ts         「可能是漢字音嗎」判斷（收音、緊音、ㅋ、ㅡ…）＋ SinoCheck.tsx
      pronounce.test.ts
    ja/
      index.ts        日文骨架（假名表、外部連結），尚無引擎
```

### 新增或擴充語言（例如日文）

1. 在 `src/languages/<code>/` 實作 `LanguageModule`（見 `src/core/types.ts`）。
2. 在 `src/core/registry.ts` 加入。
3. 有 `analyze` 就會自動出現「發音查詢」；`rules`／`vocab`／`grammar`／`tools` 非空就會出現對應頁面。

日文建議的下一步：`words.ts`（例字）、`rules.ts`（連濁、促音、撥音同化 ん→[m/n/ŋ]、長音、母音無聲化、アクセント）、一個 kana → 實際讀音的 analyzer。

### 發音引擎的限制

- 依《표준 발음법》推導。需要知道詞的內部構造的規則（ㄴ 添加、漢字詞 ㄹ 後緊音化、無 사이시옷 的複合詞緊音化、ㄴㄹ→[ㄴㄴ]）靠 `lexicon.ts`；查不到時結果下方會提示「可能有例外」。
- 跨詞只處理連讀常見的：激音化（못 해 [모태]）、鼻音化（못 먹어 [몬머거]）、-(으)ㄹ 後依存名詞緊音化（할 수 [할쑤]）。
- 背單字的對應表：每組可設 `check`（初聲 i／母音 v／收音 f 允許哪些字母），測試會確認 `pairs` 全部符合、`except` 全部不符合，表格就不會和例字互相矛盾。
- 新增例外：在 `lexicon.ts` 加一行，並在 `pronounce.test.ts` 加測試。`rules.ts` 裡 `automatic: true` 的例字都會被測試檢查。

### 預留

- YouGlish 內嵌播放器需要 API key；目前用外部連結。若要內嵌，可在 `WordPanel.tsx` 加一個 provider，key 放 `VITE_YOUGLISH_KEY`。
- TTS 依賴系統語音。macOS：系統設定 → 輔助使用 → 朗讀內容 → 系統語音 → 管理語音，加入韓文（Yuna）／日文語音。
