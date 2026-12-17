import { morae } from '../ja/kana';
import { analyzeJapanese } from '../ja/pronounce';
import { decompose } from '../ko/hangul';

export type ContrastKind = 'shared' | 'ja-only' | 'ko-only' | 'dialect';

export const KIND_LABEL: Record<ContrastKind, { title: string; desc: string }> = {
  shared: {
    title: '可以通用',
    desc: '兩邊發音動作或音韻規律相近，會一種語言就能順勢帶進另一種。',
  },
  'ja-only': {
    title: '只有日文要注意',
    desc: '韓語標準語沒有這些對立或音韻習慣，講日語時要特別留意。',
  },
  'ko-only': {
    title: '只有韓文要注意',
    desc: '日語沒有這些子音三分、母音對立或收音音變，講韓語時容易混掉。',
  },
  dialect: {
    title: '方言的例外',
    desc: '標準語以外的地區腔調：慶尚道方言與日本關西的音調例外。',
  },
};

export interface JaExample {
  text: string;
  /** Reading in hiragana only (katakana loanwords converted to hiragana too). */
  kana: string;
  gloss: string;
}

export interface KoExample {
  /** Clean Hangul only (spaces allowed for short phrases, no punctuation). */
  text: string;
  gloss: string;
}

export interface SoundContrast {
  id: string;
  kind: ContrastKind;
  title: string;
  body: string;
  ja?: JaExample[];
  ko?: KoExample[];
  /** Rule id from src/languages/ja/rules.ts */
  jaRule?: string;
  /** Rule id from src/languages/ko/rules.ts */
  koRule?: string;
  /** Optional topic page link (used for dialect exceptions). */
  topicLink?: { to: string; label: string };
}

export const CONTRASTS: SoundContrast[] = [
  // ------------------------------------------------------------------ shared (5)
  {
    id: 'flap-r',
    kind: 'shared',
    title: 'ら行 ↔ ㄹ：詞中都是閃音 [ɾ]',
    body: '日語的 ら・り・る・れ・ろ 和韓語母音之間的 ㄹ 都是舌尖輕彈齒齦的閃音 [ɾ]，不是捲舌音也不是英文的 r。差別在位置：韓語 ㄹ 在收音會變邊音 [l]（말、물），且漢字詞詞首因頭音法則幾乎不用 ㄹ；日語 ら行 詞首詞中都唸閃音。',
    ja: [
      { text: '桜', kana: 'さくら', gloss: '櫻花' },
      { text: '空', kana: 'そら', gloss: '天空' },
      { text: '旅行', kana: 'りょこう', gloss: '旅行' },
    ],
    ko: [
      { text: '사랑', gloss: '愛' },
      { text: '나라', gloss: '國家' },
      { text: '머리', gloss: '頭' },
    ],
  },
  {
    id: 'nasal-place-assimilation',
    kind: 'shared',
    title: '撥音 ん ↔ 鼻音位置同化（ㅁ／ㄴ／ㅇ）',
    body: '日語撥音 ん 會配合後面子音的發音部位同化成雙唇 [m]（さんぽ）、齒齦 [n]（おんな）、軟顎 [ŋ]（てんき）。韓語雖在拼寫上把 ㅁ [m]、ㄴ [n]、ㅇ [ŋ] 分開，但收音塞音遇鼻音時的鼻音化同樣遵守「同部位鼻音」原則（ㅂ→ㅁ、ㄷ→ㄴ、ㄱ→ㅇ）。差異在日語詞尾 ん 是小舌鼻音 [ɴ]，母音與 や行前是鼻化母音。',
    ja: [
      { text: '散歩', kana: 'さんぽ', gloss: '散步，ん 唸 [m]' },
      { text: '女', kana: 'おんな', gloss: '女人，ん 唸 [n]' },
      { text: '天気', kana: 'てんき', gloss: '天氣，ん 唸 [ŋ]' },
    ],
    ko: [
      { text: '합니다', gloss: '做，ㅂ→ㅁ' },
      { text: '있는', gloss: '有的，ㅆ→ㄴ' },
      { text: '국물', gloss: '湯，ㄱ→ㅇ' },
    ],
    jaRule: 'hatsuon',
    koRule: 'nasalization',
  },
  {
    id: 'sokuon-tensification',
    kind: 'shared',
    title: '促音 っ ↔ 收音後的緊音化（停一拍再發）',
    body: '日語促音 っ 是嘴巴先擺好下一個子音的位置、閉氣停頓一拍再發聲（がっこう [gakkoː]）；韓語不送氣收音 [ㄱ ㄷ ㅂ] 後面接平音觸發緊音化（학교 [학꾜]、국밥 [국빱]），聽感上同樣是「先閉塞停住再緊實釋放」，兩邊母語者通常能很快掌握對方的節奏。差別在日語促音本身佔完整一拍並能直接辨義（きて／きって）。',
    ja: [
      { text: '学校', kana: 'がっこう', gloss: '學校' },
      { text: '切手', kana: 'きって', gloss: '郵票，有促音' },
      { text: '来て', kana: 'きて', gloss: '來，無促音對照' },
    ],
    ko: [
      { text: '학교', gloss: '學校' },
      { text: '국밥', gloss: '湯飯' },
      { text: '먹다', gloss: '吃' },
    ],
    jaRule: 'sokuon',
    koRule: 'tensification',
  },
  {
    id: 'palatal-i-sibilant',
    kind: 'shared',
    title: 'し・ち・じ ↔ 시・지・치：遇 [i] 一起顎化',
    body: '日語 さ行・た行・ざ行 接母音 い 時會往硬顎移動，唸成 [ɕi]（し）、[tɕi]（ち）、[dʑi]（じ）。韓語同樣在母音 ㅣ 與含 [j] 的母音前顎化：ㅅ 接 ㅣ 唸成 [ɕi]（시간、시계），收音 ㄷ／ㅌ 接後綴 이 更直接顎化成 [지]／[치]（같이 [가치]）。',
    ja: [
      { text: '時間', kana: 'じかん', gloss: '時間' },
      { text: '七', kana: 'しち', gloss: '七' },
      { text: '近い', kana: 'ちかい', gloss: '近的' },
    ],
    ko: [
      { text: '시간', gloss: '時間' },
      { text: '시계', gloss: '時鐘／手錶' },
      { text: '같이', gloss: '一起' },
    ],
    koRule: 'palatalization',
  },
  {
    id: 'intervocalic-voicing',
    kind: 'shared',
    title: '詞中平音濁化：韓語母音間 ㄱ ㄷ ㅂ ㅈ ≈ 日語濁音',
    body: '韓語平音 ㄱ ㄷ ㅂ ㅈ 在詞首無聲不送氣，但夾在母音或鼻音之間時會自然變成有聲音 [g d b dʑ]（如 가구 的第二個字唸 [gu]、바다 的第二個字唸 [da]）。這個詞中聲帶振動的動作，正是日語濁音 が・だ・ば・ざ 行在任何位置都要發的音；會韓語的人可用韓語「詞中」的 가・다・바 來找日語詞首濁音的感覺。',
    ja: [
      { text: '家具', kana: 'かぐ', gloss: '家具，詞中濁音' },
      { text: '学生', kana: 'がくせい', gloss: '學生，詞首也要有聲' },
      { text: '窓', kana: 'まど', gloss: '窗戶' },
    ],
    ko: [
      { text: '가구', gloss: '家具，詞首 [k]・詞中 [g]' },
      { text: '바다', gloss: '海，詞首 [p]・詞中 [d]' },
      { text: '바보', gloss: '傻瓜，詞首 [p]・詞中 [b]' },
    ],
  },

  // ------------------------------------------------------------------ ja-only (9)
  {
    id: 'voiced-voiceless',
    kind: 'ja-only',
    title: '清濁是有聲／無聲之分，詞首濁音不能清化',
    body: '日語清音（か・た・ぱ・さ）與濁音（が・だ・ば・ざ）靠聲帶是否振動嚴格區分，詞首也必須分清楚（学校 がっこう ≠ 格好 かっこう、大学 だいがく ≠ 退学 たいがく）。韓語沒有清濁音位對立，平音在詞首一律無聲，因此韓語母語者學日語最常把詞首 が・だ・ば 唸成 か・た・ぱ。',
    ja: [
      { text: '学校', kana: 'がっこう', gloss: '學校，詞首濁音' },
      { text: '格好', kana: 'かっこう', gloss: '樣子，詞首清音' },
      { text: '大学', kana: 'だいがく', gloss: '大學，詞首濁音' },
      { text: '退学', kana: 'たいがく', gloss: '退學，詞首清音' },
    ],
    ko: [
      { text: '가구', gloss: '家具，詞首無聲、詞中有聲屬同音位' },
      { text: '고기', gloss: '肉，首尾兩個 ㄱ 同音位' },
    ],
  },
  {
    id: 'long-vowels',
    kind: 'ja-only',
    title: '長短母音嚴格辨義（一拍 vs 兩拍）',
    body: '日語長母音佔完整兩拍，是否拉長直接改變詞義：おばさん（阿姨）vs おばあさん（奶奶）、雪 ゆき vs 勇気 ゆうき。現代首爾韓語年輕世代已幾乎喪失傳統長短母音對立（눈「眼睛／雪」多唸同長），學日語時若沒把長音拉滿兩拍，很容易聽成另一個詞。',
    ja: [
      { text: 'おばさん', kana: 'おばさん', gloss: '阿姨，短音 4 拍' },
      { text: 'おばあさん', kana: 'おばあさん', gloss: '奶奶，長音 5 拍' },
      { text: '雪', kana: 'ゆき', gloss: '雪，2 拍' },
      { text: '勇気', kana: 'ゆうき', gloss: '勇氣，3 拍' },
    ],
    ko: [
      { text: '눈', gloss: '眼睛／雪，現代首爾話多不分長短' },
      { text: '밤', gloss: '夜晚／栗子，多靠語境分辨' },
    ],
    jaRule: 'long-vowels',
  },
  {
    id: 'mora-vs-syllable',
    kind: 'ja-only',
    title: '節奏單位不同：日語計「拍」（モーラ），韓語計「音節」',
    body: '日語以等長的「拍」（モーラ）計節奏，撥音 ん、促音 っ 與長音後半都各佔一整拍：学校 がっこう（が・っ・こ・う）、新聞 しんぶん（し・ん・ぶ・ん）、韓国 かんこく（か・ん・こ・く）都是 4 拍。韓語則以方塊字音節為單位，학교、신문、한국 都只有 2 個音節，收音不另算一拍。套用韓語節奏唸日語，常會把 ん・っ・長音縮短。',
    ja: [
      { text: '学校', kana: 'がっこう', gloss: '學校，4 拍' },
      { text: '新聞', kana: 'しんぶん', gloss: '報紙，4 拍' },
      { text: '韓国', kana: 'かんこく', gloss: '韓國，4 拍' },
    ],
    ko: [
      { text: '학교', gloss: '學校，2 音節' },
      { text: '신문', gloss: '報紙，2 音節' },
      { text: '한국', gloss: '韓國，2 音節' },
    ],
    jaRule: 'long-vowels',
  },
  {
    id: 'tokyo-pitch-accent',
    kind: 'ja-only',
    title: '東京式高低音調（アクセント）辨義',
    body: '日語標準語靠每一拍的高／低以及下降位置（核）分辨同音詞，如 はし 可區分 箸（筷子，頭高 [1]）、橋（橋，尾高 [2]）與 端（邊緣，平板 [0]），雨（頭高）與 飴（平板）亦同。現代首爾標準韓語沒有字詞級的高低音調，學日語時要留意下降點，而不是套用韓語句首語調。',
    ja: [
      { text: '箸', kana: 'はし', gloss: '筷子，頭高 [1]' },
      { text: '橋', kana: 'はし', gloss: '橋，尾高 [2]' },
      { text: '雨', kana: 'あめ', gloss: '雨，頭高 [1]' },
      { text: '飴', kana: 'あめ', gloss: '糖果，平板 [0]' },
    ],
    ko: [
      { text: '다리', gloss: '橋／腿，同音無字詞高低調' },
      { text: '비', gloss: '雨，無字詞音調' },
    ],
    jaRule: 'accent',
  },
  {
    id: 'tsu-affricate',
    kind: 'ja-only',
    title: 'つ [tsɯ]：韓語沒有的無聲齒齦塞擦音',
    body: '日語 つ 是舌尖先抵住上齒齦再放開的無聲塞擦音 [tsɯ]，與硬顎的 ち [tɕi]、擦音 す [sɯ] 不同。韓語沒有 [ts] 音位，韓語母語者容易把 つ 唸成 ㅊ（추）或 ㅈ（주），把 つくえ（書桌）唸成 ちゅくえ。',
    ja: [
      { text: '机', kana: 'つくえ', gloss: '書桌' },
      { text: '次', kana: 'つぎ', gloss: '下一個' },
      { text: '津波', kana: 'つなみ', gloss: '海嘯' },
      { text: '好き', kana: 'すき', gloss: '喜歡，擦音對照' },
    ],
    ko: [
      { text: '추위', gloss: '寒冷，硬顎送氣 [tɕʰ]' },
      { text: '쓰다', gloss: '寫／苦，緊擦音 [s͈]' },
    ],
  },
  {
    id: 'za-zu-ze-zo',
    kind: 'ja-only',
    title: 'ざ・ず・ぜ・ぞ [z / dz]：韓語沒有有聲齒齦擦音',
    body: '日語 ざ・ず・ぜ・ぞ 在詞首常唸成有聲塞擦音 [dz]，在詞中母音間多為有聲擦音 [z]（只有 じ 是硬顎 [dʑ]）。韓語沒有 [z] 音位，外來語的 z 也一律寫成 ㅈ（제로、주스），因此韓語母語者常把 ざ・ず・ぜ・ぞ 唸成硬顎的 じゃ・じゅ・じぇ・じょ（如把 全部 ぜんぶ 唸成 じぇんぶ）。',
    ja: [
      { text: '全部', kana: 'ぜんぶ', gloss: '全部' },
      { text: '地図', kana: 'ちず', gloss: '地圖' },
      { text: '風', kana: 'かぜ', gloss: '風' },
      { text: '家族', kana: 'かぞく', gloss: '家人' },
    ],
    ko: [
      { text: '제로', gloss: 'zero，韓語以 ㅈ 轉寫 z' },
      { text: '지그재그', gloss: 'zigzag，z 同樣寫成 ㅈ' },
    ],
  },
  {
    id: 'vowel-devoicing',
    kind: 'ja-only',
    title: '母音無聲化：い・う 夾在無聲子音間聲帶不震動',
    body: '東京標準語中，高母音 い [i]、う [ɯ] 夾在無聲子音（か・さ・た・は・ぱ 行）之間，或句尾 です／ます 的 す，母音常無聲化、只剩氣音（すき [sɯ̥kʲi]、ひと [çi̥to]、です [desɯ̥]），但仍佔一拍。韓語雖在快速口語偶爾弱化高母音，但不會像東京日語那樣形成規律性的無聲化。',
    ja: [
      { text: '好き', kana: 'すき', gloss: '喜歡' },
      { text: '人', kana: 'ひと', gloss: '人' },
      { text: '地下鉄', kana: 'ちかてつ', gloss: '地下鐵' },
      { text: 'です', kana: 'です', gloss: '是，禮貌體' },
    ],
    ko: [
      { text: '스키', gloss: '滑雪，詞首 ㅡ 不如東京話規律無聲化' },
      { text: '기차', gloss: '火車，詞首 기 清楚發聲' },
    ],
    jaRule: 'devoicing',
  },
  {
    id: 'moraic-n-before-vowel',
    kind: 'ja-only',
    title: '撥音 ん 接母音／や行不連音（ほんや ≠ ほにゃ）',
    body: '日語撥音 ん 遇到母音、や行、わ行時不能連音，必須唸成鼻化母音 [ɰ̃] 並保住一拍：禁煙 きんえん（4 拍）≠ 記念 きねん（3 拍）、本屋 ほんや ≠ ほにゃ。韓語收音 ㄴ 接母音時卻必須連音（한옥 [하녹]、산에 [사네]），會韓語的人唸日語 ん＋母音時特別容易不小心連過去。',
    ja: [
      { text: '禁煙', kana: 'きんえん', gloss: '禁菸，4 拍不連音' },
      { text: '記念', kana: 'きねん', gloss: '紀念，3 拍對照' },
      { text: '本屋', kana: 'ほんや', gloss: '書店，不連音' },
      { text: '単位', kana: 'たんい', gloss: '學分／單位' },
    ],
    ko: [
      { text: '한옥', gloss: '韓屋，ㄴ 連音成 [하녹]' },
      { text: '산에', gloss: '在山上，ㄴ 連音成 [사네]' },
    ],
    jaRule: 'hatsuon',
    koRule: 'liaison',
  },
  {
    id: 'ja-u-and-f',
    kind: 'ja-only',
    title: '日語 う 不圓唇 [ɯ] 與 ふ 雙唇擦音 [ɸ]',
    body: '日語 う [ɯ] 嘴唇幾乎不往前突出，位置介於韓語圓唇的 ㅜ 與扁平的 ㅡ 之間；韓語常以 ㅜ 轉寫日語 う段（富士山 → 후지산），但實際嘴型沒那麼圓。連帶地，日語 ふ 是上下唇微靠吹氣的雙唇擦音 [ɸɯ]，不是咬唇的 [f]，也不同於韓語喉擦音 ㅎ（후）。',
    ja: [
      { text: '富士山', kana: 'ふじさん', gloss: '富士山，[ɸɯ]' },
      { text: '冬', kana: 'ふゆ', gloss: '冬天' },
      { text: '海', kana: 'うみ', gloss: '海，不圓唇 [ɯ]' },
    ],
    ko: [
      { text: '후지산', gloss: '富士山，以 ㅎ＋ㅜ 轉寫' },
      { text: '우유', gloss: '牛奶，ㅜ 明顯圓唇' },
      { text: '그릇', gloss: '碗，ㅡ 不圓唇對照' },
    ],
  },

  // ------------------------------------------------------------------ ko-only (8)
  {
    id: 'three-way-stops',
    kind: 'ko-only',
    title: '平音／激音／緊音三分（ㄱ・ㅋ・ㄲ 等）',
    body: '韓語塞音與塞擦音分為平音（ㅂ・ㄷ・ㄱ・ㅈ）、激音／送氣音（ㅍ・ㅌ・ㅋ・ㅊ）、緊音（ㅃ・ㄸ・ㄲ・ㅉ）三套，都不是靠清濁區分。日語只有清濁二分（か／が），沒有送氣與緊音的詞首音位對立，日語母語者常聽不出 불（火）／풀（草）／뿔（角）或 달（月亮）／탈（面具）／딸（女兒）的差別。',
    ko: [
      { text: '불', gloss: '火，平音' },
      { text: '풀', gloss: '草，激音' },
      { text: '뿔', gloss: '角，緊音' },
      { text: '달', gloss: '月亮，平音' },
      { text: '탈', gloss: '面具，激音' },
      { text: '딸', gloss: '女兒，緊音' },
    ],
    ja: [
      { text: '柿', kana: 'かき', gloss: '柿子，清音' },
      { text: '鍵', kana: 'かぎ', gloss: '鑰匙，濁音，靠聲帶振動區分' },
    ],
  },
  {
    id: 'seven-codas',
    kind: 'ko-only',
    title: '七種不除阻收音（받침）與代表音中和',
    body: '韓語音節尾可收 7 種實際子音 [ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅇ]，其中塞音收音 [ㄱ ㄷ ㅂ] 一律不放開（unreleased），拼寫上 27 種收音在詞尾或子音前都中和為這 7 個代表音（꽃 [꼳]、옷 [옫]、낮 [낟] 同音）。日語除了撥音 ん 之外不收子音尾，日語母語者唸韓語收音時常不自覺在後面多補一個母音。',
    ko: [
      { text: '밥', gloss: '飯，收音 ㅂ' },
      { text: '국', gloss: '湯，收音 ㄱ' },
      { text: '꽃', gloss: '花，代表音 [꼳]' },
      { text: '물', gloss: '水，邊音收音 ㄹ' },
    ],
    ja: [
      { text: '本', kana: 'ほん', gloss: '書，只有撥音 ん 收尾' },
      { text: '国', kana: 'こく', gloss: '國家，中古 -k 補母音成 く' },
    ],
    koRule: 'neutralization',
  },
  {
    id: 'ko-liaison',
    kind: 'ko-only',
    title: '連音化（연음화）：收音遇母音直接滑向下一字',
    body: '韓語收音後面接 ㅇ 開頭的母音助詞或詞尾時，收音會移到下一個音節當初聲（한국어 [한구거]、음악 [으막]、옷을 [오슬]），雙收音則把第二個子音移過去（닭이 [달기]）。日語沒有會往後滑動的字尾子音，習慣一拍一拍分開唸，學韓語時若忘記連音會顯得生硬斷裂。',
    ko: [
      { text: '한국어', gloss: '韓語' },
      { text: '음악', gloss: '音樂' },
      { text: '옷을', gloss: '把衣服' },
      { text: '있어요', gloss: '有／在' },
    ],
    ja: [
      { text: '韓国語', kana: 'かんこくご', gloss: '韓語，各拍界線清楚' },
      { text: '音楽', kana: 'おんがく', gloss: '音樂，沒有收音滑動' },
    ],
    koRule: 'liaison',
  },
  {
    id: 'ko-nasalization-liquidization',
    kind: 'ko-only',
    title: '連鎖音變：鼻音化與流音化（拼寫與讀音大幅分歧）',
    body: '韓語拼寫保留詞根原形，實際發音常觸發鼻音化（국물 [궁물]）、ㄹ 鼻音化（독립 [동닙]）、流音化（신라 [실라]、연락 [열락]），甚至連環套用（읽는다 [잉는다]）。日語假名拼寫大多已反映最終讀音（例如 連絡 れんらく 不流音化、独立 どくりつ 照字面唸），不像韓語需要看相鄰子音即時推算音變。',
    ko: [
      { text: '국물', gloss: '湯，鼻音化' },
      { text: '연락', gloss: '聯絡，流音化' },
      { text: '독립', gloss: '獨立，ㄹ 鼻音化' },
      { text: '읽는다', gloss: '在讀，雙收音＋鼻音化' },
    ],
    ja: [
      { text: '連絡', kana: 'れんらく', gloss: '聯絡，不流音化' },
      { text: '独立', kana: 'どくりつ', gloss: '獨立，寫法即讀音' },
    ],
    koRule: 'nasalization',
  },
  {
    id: 'ko-aspiration-h',
    kind: 'ko-only',
    title: 'ㅎ 激音化與 ㅎ 脫落',
    body: '韓語的 ㅎ 遇到 ㄱ・ㄷ・ㅂ・ㅈ（不論前後）會合併成送氣音 ㅋ・ㅌ・ㅍ・ㅊ（좋다 [조타]、입학 [이팍]、축하 [추카]）；收音 ㅎ（含 ㄶ・ㅀ）遇到母音則直接脫落（좋아요 [조아요]、많아 [마나]）。日語 は行 不當收音，也不會與鄰近子音合併出送氣音。',
    ko: [
      { text: '좋다', gloss: '好，激音化' },
      { text: '입학', gloss: '入學，激音化' },
      { text: '축하', gloss: '祝賀，激音化' },
      { text: '좋아요', gloss: '好，ㅎ 脫落' },
    ],
    ja: [
      { text: '入学', kana: 'にゅうがく', gloss: '入學，無激音化' },
      { text: '祝賀', kana: 'しゅくが', gloss: '祝賀，對照韓語 축하' },
    ],
    koRule: 'aspiration',
  },
  {
    id: 'eo-vs-o',
    kind: 'ko-only',
    title: 'ㅓ [ʌ] vs ㅗ [o]：日語只有一個 お',
    body: '日語只有 5 個基本母音，沒有 ㅓ 與 ㅗ 的區別；韓語則嚴格區分不圓唇、口腔較開的 ㅓ 與圓唇的 ㅗ，直接辨義：커피（咖啡）vs 코피（鼻血）、벌（蜜蜂）vs 볼（臉頰）。日語母語者聽 ㅓ 和 ㅗ 常混成同一個 お，唸 ㅓ 時容易不小心嘟嘴變成 ㅗ。',
    ko: [
      { text: '커피', gloss: '咖啡，ㅓ' },
      { text: '코피', gloss: '鼻血，ㅗ' },
      { text: '벌', gloss: '蜜蜂，ㅓ' },
      { text: '볼', gloss: '臉頰，ㅗ' },
    ],
    ja: [
      { text: 'コーヒー', kana: 'こーひー', gloss: '咖啡，只有 お' },
      { text: '音', kana: 'おと', gloss: '聲音，單一 お' },
    ],
    koRule: 'vowel',
  },
  {
    id: 'eu-vs-u',
    kind: 'ko-only',
    title: 'ㅡ [ɯ] vs ㅜ [u]：不圓唇與圓唇高母音對立',
    body: '韓語把不圓唇的 ㅡ（嘴角微拉平）和圓唇的 ㅜ（嘴唇明顯突出）分為兩個音位：들（原野）vs 둘（二）、그（那個）vs 구（九）。日語只有單一不圓唇傾向的 う [ɯ]，沒有圓唇／不圓唇的高後母音對立，學韓語時唸 ㅜ 要刻意把嘴唇收圓。',
    ko: [
      { text: '들', gloss: '原野，ㅡ' },
      { text: '둘', gloss: '二，ㅜ' },
      { text: '그', gloss: '那個，ㅡ' },
      { text: '구', gloss: '九，ㅜ' },
    ],
    ja: [
      { text: '海', kana: 'うみ', gloss: '海，單一 う' },
      { text: '靴', kana: 'くつ', gloss: '鞋子，不分 ㅡ／ㅜ' },
    ],
    koRule: 'vowel',
  },
  {
    id: 'ae-e-merger',
    kind: 'ko-only',
    title: 'ㅐ／ㅔ 現代首爾話已幾乎合流（拼寫分、讀音近）',
    body: '韓語拼寫嚴格區分 ㅐ 與 ㅔ，但現代首爾標準語裡兩者的發音已幾乎合併，連母語者靠聽覺也常分不出 개（狗）／게（螃蟹）或 내（我的）／네（你的），口語因此常把 네 唸成 니 來區隔。日語的 え 只有單一拼法，沒有這種「拼法二分、發音合一」的母音合流問題。',
    ko: [
      { text: '개', gloss: '狗，ㅐ' },
      { text: '게', gloss: '螃蟹，ㅔ' },
      { text: '내', gloss: '我的，ㅐ' },
      { text: '네', gloss: '你的，ㅔ・口語常唸 니' },
    ],
    ja: [
      { text: '駅', kana: 'えき', gloss: '車站，單一 え' },
      { text: '映画', kana: 'えいが', gloss: '電影，拼法差異只在長音' },
    ],
    koRule: 'vowel',
  },

  // ------------------------------------------------------------------ dialect (2)
  {
    id: 'gyeongsang-pitch',
    kind: 'dialect',
    title: '慶尚道方言保留高低音調（和日語一樣用高低辨義）',
    body: '南韓標準語雖無字詞聲調，但慶尚道（釜山、大邱等）與江原道嶺東方言承襲中世韓語的高低音調，拼寫相同的詞靠音高分意思，這點和日語的高低音調系統相通。詳見韓文方言專題。',
    ko: [
      { text: '이의 이승', gloss: '2的2次方、2的e次方、e的2次方⋯，慶尚道靠高低區分' },
      { text: '가가 가가', gloss: '那孩子是那孩子嗎，慶尚方言' },
    ],
    ja: [
      { text: '箸', kana: 'はし', gloss: '筷子，東京頭高' },
      { text: '橋', kana: 'はし', gloss: '橋，東京尾高' },
    ],
    jaRule: 'accent',
    topicLink: { to: '/ko/topics/dialects', label: '看韓文〈南韓各地區方言與腔調〉專題' },
  },
  {
    id: 'kansai-pitch',
    kind: 'dialect',
    title: '日本關西（京阪式）音調常與東京相反',
    body: '日語音調本身也因地區而異：關西（大阪、京都）的京阪式音調分為高起式與低起式，東京的 箸（はしが HLL）／橋（はしが LHL）與 雨（あめが HLL）／飴（あめが LHH），在關西常剛好相反（箸が LLH、橋が HLL、雨が LHL、飴が HHH）。詳見日文方言專題。',
    ja: [
      { text: '雨', kana: 'あめ', gloss: '雨，東京 HLL／關西 LHL' },
      { text: '飴', kana: 'あめ', gloss: '糖果，東京 LHH／關西 HHH' },
    ],
    ko: [
      { text: '비', gloss: '雨，首爾話無音調' },
      { text: '사탕', gloss: '糖果，無音調' },
    ],
    jaRule: 'accent',
    topicLink: { to: '/ja/topics/dialects', label: '看日文〈日本方言〉專題' },
  },
];

// ================================================================== Part B

export type KoFinal = 'ㄱ' | 'ㄹ' | 'ㅂ' | 'ㅇ' | 'ㄴ' | 'ㅁ' | '';

export interface FinalMapping {
  koFinal: KoFinal;
  label: string;
  jaEndings: string[];
  jaLabel: string;
  longVowel?: boolean;
  mcCoda: string;
  note: string;
}

export const FINALS: FinalMapping[] = [
  {
    koFinal: 'ㄱ',
    label: 'ㄱ',
    jaEndings: ['く', 'き'],
    jaLabel: 'く／き',
    mcCoda: '-k（入聲）',
    note: '中古 -k 入聲在韓語完整保留為收音 ㄱ，日語則補母音成 く 或 き（多數為 く；石 せき、驛 えき 等前母音字常為 き）。組詞遇 か 行前常促音化（學校 がっこう、國家 こっか）。',
  },
  {
    koFinal: 'ㄹ',
    label: 'ㄹ',
    jaEndings: ['つ', 'ち'],
    jaLabel: 'つ／ち',
    mcCoda: '-t（入聲）',
    note: '中古 -t 入聲在韓語弱化成收音 ㄹ，日語補母音成 つ 或 ち（多數為 つ；一 いち、日 にち、七 しち、八 はち 等為 ち）。組詞遇 か・さ・た・は 行前常促音化（出發 しゅっぱつ、一切 いっさい）。',
  },
  {
    koFinal: 'ㅂ',
    label: 'ㅂ',
    jaEndings: ['う'],
    jaLabel: 'う（舊假名 ふ，常合成長音）',
    longVowel: true,
    mcCoda: '-p（入聲）',
    note: '中古 -p 入聲在韓語保留為收音 ㅂ，古日語借成 ふ（合 がふ、法 ほふ），後音變為 う 並與前母音合成長音（ごう、ほう、にゅう）。少數慣用音改唸 つ（雜 ざつ、接 せつ、執 しつ、壓 あつ）。',
  },
  {
    koFinal: 'ㅇ',
    label: 'ㅇ',
    jaEndings: ['う', 'い'],
    jaLabel: 'う／い（長音）',
    longVowel: true,
    mcCoda: '-ŋ（軟顎鼻音）',
    note: '中古 -ŋ 在韓語是收音 ㅇ，日語轉成長音 う（おう／ゅう）或 い（えい）。韓文 -엉／-영／-앵 類常有漢音 えい 與吳音 ょう 兩讀（生 せい／しょう、京 けい／きょう、明 めい／みょう）。',
  },
  {
    koFinal: 'ㄴ',
    label: 'ㄴ',
    jaEndings: ['ん'],
    jaLabel: 'ん',
    mcCoda: '-n（齒齦鼻音）',
    note: '中古 -n 在韓語是收音 ㄴ，日語一律對應撥音 ん，對應極為穩定。',
  },
  {
    koFinal: 'ㅁ',
    label: 'ㅁ',
    jaEndings: ['ん'],
    jaLabel: 'ん',
    mcCoda: '-m（雙唇鼻音）',
    note: '中古 -m 在韓語保留為收音 ㅁ（三 삼 vs 山 산），日語則和 -n 合併成同一個撥音 ん（皆為 さん）。韓→日很穩，日→韓需靠字義或台語／粵語區分。',
  },
  {
    koFinal: '',
    label: '無收音',
    jaEndings: [''],
    jaLabel: '無韻尾（單拍）',
    mcCoda: '無子音韻尾',
    note: '中古純母音開音節兩邊皆無子音韻尾，日語多為單拍（家 か、社 しゃ、五 ご）。但中古複母音（-ai、-au、-ou 等）在韓語縮成單母音 ㅐ／ㅗ／ㅜ 而無收音，日語常保留第二拍 い／う（如高 고／こう、海 해／かい），屬常見例外。',
  },
];

export interface SinoPair {
  hanja: string;
  jaKanji?: string;
  ko: string;
  ja: string;
  jaAlt?: string;
  gloss: string;
  exception?: string;
}

export const PAIRS: SinoPair[] = [
  // ㄱ (7)
  { hanja: '學', jaKanji: '学', ko: '학', ja: 'がく', gloss: '學習' },
  { hanja: '國', jaKanji: '国', ko: '국', ja: 'こく', gloss: '國家' },
  { hanja: '驛', jaKanji: '駅', ko: '역', ja: 'えき', gloss: '車站' },
  { hanja: '石', ko: '석', ja: 'せき', gloss: '石頭' },
  { hanja: '木', ko: '목', ja: 'もく', gloss: '樹木' },
  { hanja: '敵', ko: '적', ja: 'てき', gloss: '敵人' },
  { hanja: '讀', jaKanji: '読', ko: '독', ja: 'どく', gloss: '閱讀' },

  // ㄹ (7)
  { hanja: '一', ko: '일', ja: 'いち', gloss: '一' },
  { hanja: '發', jaKanji: '発', ko: '발', ja: 'はつ', gloss: '出發、發出' },
  { hanja: '物', ko: '물', ja: 'ぶつ', jaAlt: 'もつ', gloss: '物品' },
  { hanja: '日', ko: '일', ja: 'にち', jaAlt: 'じつ', gloss: '日、太陽' },
  { hanja: '月', ko: '월', ja: 'げつ', jaAlt: 'がつ', gloss: '月亮、月份' },
  { hanja: '八', ko: '팔', ja: 'はち', gloss: '八' },
  { hanja: '鐵', jaKanji: '鉄', ko: '철', ja: 'てつ', gloss: '鐵' },

  // ㅂ (7 regular + 4 exceptions)
  { hanja: '合', ko: '합', ja: 'ごう', gloss: '符合、合計' },
  { hanja: '法', ko: '법', ja: 'ほう', gloss: '法律、方法' },
  { hanja: '入', ko: '입', ja: 'にゅう', gloss: '進入' },
  { hanja: '急', ko: '급', ja: 'きゅう', gloss: '急迫' },
  { hanja: '業', ko: '업', ja: 'ぎょう', gloss: '事業、職業' },
  { hanja: '習', ko: '습', ja: 'しゅう', gloss: '學習、習慣' },
  { hanja: '答', ko: '답', ja: 'とう', gloss: '回答' },
  {
    hanja: '雜',
    jaKanji: '雑',
    ko: '잡',
    ja: 'ざつ',
    gloss: '雜亂',
    exception: '中古 -p 本應變 ざふ→ぞう，現代以慣用音 ざつ 為主（組詞常促音化，如 雑誌 ざっし）。',
  },
  {
    hanja: '接',
    ko: '접',
    ja: 'せつ',
    gloss: '連接',
    exception: '中古 -p 本應變 せふ→しょう，現代多用慣用音 せつ（直接 ちょくせつ、接近 せっきん）。',
  },
  {
    hanja: '執',
    ko: '집',
    ja: 'しつ',
    gloss: '執持',
    exception: '中古 -p 的慣用音，現代多唸 しつ（執筆 しっぴつ），而非 しゅう。',
  },
  {
    hanja: '壓',
    jaKanji: '圧',
    ko: '압',
    ja: 'あつ',
    gloss: '壓力',
    exception: '中古 -p 的慣用音，現代唸 あつ（圧力 あつりょく），而非 おう。',
  },

  // ㅇ (7 regular + 1 exception)
  { hanja: '公', ko: '공', ja: 'こう', gloss: '公共' },
  { hanja: '生', ko: '생', ja: 'せい', jaAlt: 'しょう', gloss: '生命、學生' },
  { hanja: '東', ko: '동', ja: 'とう', gloss: '東方' },
  { hanja: '中', ko: '중', ja: 'ちゅう', gloss: '中間' },
  { hanja: '京', ko: '경', ja: 'けい', jaAlt: 'きょう', gloss: '京城' },
  { hanja: '明', ko: '명', ja: 'めい', jaAlt: 'みょう', gloss: '明亮' },
  { hanja: '方', ko: '방', ja: 'ほう', gloss: '方向、方法' },
  {
    hanja: '夢',
    ko: '몽',
    ja: 'む',
    gloss: '夢',
    exception: '中古 -ŋ 進入吳音後縮為單拍 む（夢中 むちゅう、悪夢 あくむ），不呈長音。',
  },

  // ㄴ (7)
  { hanja: '山', ko: '산', ja: 'さん', gloss: '山' },
  { hanja: '天', ko: '천', ja: 'てん', gloss: '天空' },
  { hanja: '人', ko: '인', ja: 'じん', jaAlt: 'にん', gloss: '人' },
  { hanja: '新', ko: '신', ja: 'しん', gloss: '新' },
  { hanja: '電', ko: '전', ja: 'でん', gloss: '電' },
  { hanja: '漢', ko: '한', ja: 'かん', gloss: '漢字、漢代' },
  { hanja: '文', ko: '문', ja: 'ぶん', jaAlt: 'もん', gloss: '文字、文化' },

  // ㅁ (7)
  { hanja: '南', ko: '남', ja: 'なん', gloss: '南方' },
  { hanja: '三', ko: '삼', ja: 'さん', gloss: '三' },
  { hanja: '音', ko: '음', ja: 'おん', gloss: '聲音' },
  { hanja: '心', ko: '심', ja: 'しん', gloss: '心' },
  { hanja: '金', ko: '금', ja: 'きん', gloss: '金、金錢' },
  { hanja: '品', ko: '품', ja: 'ひん', gloss: '物品、品質' },
  { hanja: '點', jaKanji: '点', ko: '점', ja: 'てん', gloss: '點、分數' },

  // '' 無收音 (7 regular + 2 exceptions)
  { hanja: '家', ko: '가', ja: 'か', gloss: '家庭' },
  { hanja: '社', ko: '사', ja: 'しゃ', gloss: '社會、公司' },
  { hanja: '子', ko: '자', ja: 'し', gloss: '子、孩子' },
  { hanja: '五', ko: '오', ja: 'ご', gloss: '五' },
  { hanja: '古', ko: '고', ja: 'こ', gloss: '古老' },
  { hanja: '二', ko: '이', ja: 'に', gloss: '二' },
  { hanja: '地', ko: '지', ja: 'ち', gloss: '土地' },
  {
    hanja: '高',
    ko: '고',
    ja: 'こう',
    gloss: '高',
    exception: '中古原為複母音 -au（豪韻），韓語縮成單母音 ㅗ 而無收音，日語保留第二拍 う 成為長音 こう。',
  },
  {
    hanja: '海',
    ko: '해',
    ja: 'かい',
    gloss: '海',
    exception: '中古原為複母音 -ai（咍韻），韓語縮成單母音 ㅐ 而無收音，日語保留第二拍 い 成為雙母音 かい。',
  },
];

export interface InitialHint {
  id: string;
  koInitial: string;
  jaRow: string;
  note: string;
  examples: { hanja: string; jaKanji?: string; ko: string; ja: string }[];
}

export const INITIAL_HINTS: InitialHint[] = [
  {
    id: 'h-to-k',
    koInitial: 'ㅎ',
    jaRow: 'か行（少數が行）',
    note: '古日語沒有喉擦音 [h]（當時 は行是 [p]），因此中古漢語曉・匣母借成 か行；和 화 わ、話 화 わ 屬吳音例外。',
    examples: [
      { hanja: '韓', ko: '한', ja: 'かん' },
      { hanja: '漢', ko: '한', ja: 'かん' },
      { hanja: '海', ko: '해', ja: 'かい' },
      { hanja: '火', ko: '화', ja: 'か' },
      { hanja: '學', jaKanji: '学', ko: '학', ja: 'がく' },
    ],
  },
  {
    id: 'bp-to-h',
    koInitial: 'ㅂ／ㅍ',
    jaRow: 'は・ば行',
    note: '古代日語 は行原本唸雙唇塞音 [p]，所以中古漢語的唇音（韓語讀 ㅂ／ㅍ）借進日語都落在 は行（或濁音 ば行）。',
    examples: [
      { hanja: '法', ko: '법', ja: 'ほう' },
      { hanja: '發', jaKanji: '発', ko: '발', ja: 'はつ' },
      { hanja: '白', ko: '백', ja: 'はく' },
      { hanja: '半', ko: '반', ja: 'はん' },
      { hanja: '平', ko: '평', ja: 'へい' },
      { hanja: '品', ko: '품', ja: 'ひん' },
    ],
  },
  {
    id: 'ng-to-g',
    koInitial: 'ㅇ（中古疑母 ŋ-）',
    jaRow: 'が行',
    note: '國語與韓語詞首把中古疑母 [ŋ-] 脫落成零聲母（韓語寫成 ㅇ），日語則用 が行保留（台語唸 g-／ng- 開頭的字往往是這一批）。',
    examples: [
      { hanja: '五', ko: '오', ja: 'ご' },
      { hanja: '外', ko: '외', ja: 'がい' },
      { hanja: '牛', ko: '우', ja: 'ぎゅう' },
      { hanja: '語', ko: '어', ja: 'ご' },
      { hanja: '業', ko: '업', ja: 'ぎょう' },
      { hanja: '月', ko: '월', ja: 'げつ' },
    ],
  },
  {
    id: 'ny-to-jn',
    koInitial: 'ㅇ（中古日母 ny-）',
    jaRow: 'な行（吳音）／ざ行（漢音）',
    note: '中古日母在韓語經 ㅿ 脫落成零聲母 ㅇ，日語則依借入時代分成吳音 な行（にん、にち）與漢音 ざ行（じん、じつ）兩層。',
    examples: [
      { hanja: '人', ko: '인', ja: 'じん' },
      { hanja: '日', ko: '일', ja: 'にち' },
      { hanja: '二', ko: '이', ja: 'に' },
      { hanja: '肉', ko: '육', ja: 'にく' },
      { hanja: '入', ko: '입', ja: 'にゅう' },
      { hanja: '熱', ko: '열', ja: 'ねつ' },
    ],
  },
  {
    id: 'dt-palatal',
    koInitial: 'ㅈ／ㅊ（中古 ㄉㄊ＋ㄧ 口蓋化）',
    jaRow: 'た・だ行',
    note: '韓語把 ㄷ／ㅌ＋ㅣ 顎化成 ㅈ／ㅊ（天 천、電 전），日語沒有這波顎化，依然留在 た・だ行（天 てん、電 でん）。',
    examples: [
      { hanja: '天', ko: '천', ja: 'てん' },
      { hanja: '電', ko: '전', ja: 'でん' },
      { hanja: '定', ko: '정', ja: 'てい' },
      { hanja: '弟', ko: '제', ja: 'てい' },
      { hanja: '鐵', jaKanji: '鉄', ko: '철', ja: 'てつ' },
    ],
  },
];

export interface SokuonCompound {
  hanja: string;
  ko: string;
  jaText: string;
  jaKana: string;
  note: string;
}

export const SOKUON_COMPOUNDS: SokuonCompound[] = [
  { hanja: '學校', ko: '학교', jaText: '学校', jaKana: 'がっこう', note: '學 がく → がっ（接 か行）' },
  { hanja: '國家', ko: '국가', jaText: '国家', jaKana: 'こっか', note: '國 こく → こっ（接 か行）' },
  { hanja: '出發', ko: '출발', jaText: '出発', jaKana: 'しゅっぱつ', note: '出 しゅつ → しゅっ，兼半濁音化 は→ぱ' },
  { hanja: '一個', ko: '일개', jaText: '一個', jaKana: 'いっこ', note: '一 いち → いっ（接 か行）' },
  { hanja: '雜誌', ko: '잡지', jaText: '雑誌', jaKana: 'ざっし', note: '雜 ざつ → ざっ（接 さ行）' },
];

export interface GoKanDual {
  hanja: string;
  ko: string;
  kan: { word: string; kana: string };
  go: { word: string; kana: string };
}

export const GO_KAN_DUALS: GoKanDual[] = [
  { hanja: '生', ko: '생', kan: { word: '学生', kana: 'がくせい' }, go: { word: '一生', kana: 'いっしょう' } },
  { hanja: '京', ko: '경', kan: { word: '京浜', kana: 'けいひん' }, go: { word: '東京', kana: 'とうきょう' } },
  { hanja: '明', ko: '명', kan: { word: '説明', kana: 'せつめい' }, go: { word: '光明', kana: 'こうみょう' } },
  { hanja: '正', ko: '정', kan: { word: '正確', kana: 'せいかく' }, go: { word: '正月', kana: 'しょうがつ' } },
];

// ================================================================== helpers

/** Coda mora of a Japanese single-kanji on'yomi reading, or '' for a 1-mora open reading. */
export function jaOnEnding(ja: string): string {
  const ms = morae(ja);
  if (ms.length <= 1) return '';
  return ms[ms.length - 1];
}

/** Look up the FINALS row matching a single Hangul syllable's coda. */
export function getFinalMapping(koSyllable: string): FinalMapping | undefined {
  const syl = decompose(koSyllable);
  if (!syl) return undefined;
  return FINALS.find((row) => row.koFinal === syl.f);
}

/** Check whether a SinoPair satisfies its FINALS coda rule (including long-vowel check for ㅂ/ㅇ). */
export function matchesFinalRule(pair: SinoPair): boolean {
  const row = getFinalMapping(pair.ko);
  if (!row) return false;
  if (!row.jaEndings.includes(jaOnEnding(pair.ja))) return false;
  if (row.longVowel && !analyzeJapanese(pair.ja).output.endsWith('ー')) return false;
  return true;
}

export interface QuizQuestion {
  pair: SinoPair;
  options: string[];
  rule: FinalMapping;
}

function shuffleWith<T>(items: T[], rand: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Build a 4-option multiple-choice question for a SinoPair, prioritizing distractors with different codas. */
export function buildQuizQuestion(
  pair: SinoPair,
  pool: readonly SinoPair[],
  rand: () => number = Math.random,
): QuizQuestion {
  const rule = getFinalMapping(pair.ko);
  if (!rule) {
    throw new Error(`No final mapping for Korean syllable "${pair.ko}"`);
  }

  const seen = new Set<string>([pair.ja]);
  if (pair.jaAlt) seen.add(pair.jaAlt);

  const differentCoda: string[] = [];
  const sameCoda: string[] = [];
  for (const item of pool) {
    if (seen.has(item.ja)) continue;
    seen.add(item.ja);
    if (rule.jaEndings.includes(jaOnEnding(item.ja))) {
      sameCoda.push(item.ja);
    } else {
      differentCoda.push(item.ja);
    }
  }

  const distractors = [
    ...shuffleWith(differentCoda, rand),
    ...shuffleWith(sameCoda, rand),
  ].slice(0, 3);

  const options = shuffleWith([pair.ja, ...distractors], rand);
  return { pair, options, rule };
}
