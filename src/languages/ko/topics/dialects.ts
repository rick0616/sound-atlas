/**
 * South Korean regional dialects and accents (사투리 · 지역 방언).
 *
 * Keep `DialectRegion.vocab[].text`, `SAME_SENTENCE` cells, and
 * `DIALECT_FALSE_FRIENDS[].word` as clean Hangul (spaces allowed, no
 * punctuation) so clicking any term cleanly feeds TTS, `analyzeKorean`,
 * and external dictionaries.
 */

export type DialectRegionId = 'seoul' | 'gyeongsang' | 'jeolla' | 'chungcheong' | 'gangwon' | 'jeju';

export interface DialectExample {
  dialect: string;
  standard: string;
  gloss: string;
  note?: string;
}

export interface DialectVocab {
  text: string;
  standard: string;
  gloss: string;
}

export interface DialectRegion {
  id: DialectRegionId;
  name: string;
  native: string;
  cities: string;
  tag: string;
  pitchNote: string;
  summary: string;
  features: string[];
  endings: string[];
  examples: DialectExample[];
  vocab: DialectVocab[];
}

export interface SameSentenceRow {
  meaning: string;
  question?: boolean;
  seoul: string;
  gyeongsang: string;
  jeolla: string;
  chungcheong: string;
  gangwon: string;
  jeju: string;
}

export interface DialectFalseFriend {
  word: string;
  region: string;
  standardSense: string;
  dialectSense: string;
  example: string;
  gloss: string;
}

export const DIALECT_REGIONS: DialectRegion[] = [
  {
    id: 'seoul',
    name: '首爾・京畿',
    native: '서울 · 경기 / 표준어',
    cities: '首爾・仁川・水原',
    tag: '標準語基準',
    pitchNote: '無傳統辨義聲調（年輕世代出現句首音高分化）',
    summary: '南韓標準語（표준어）以「有教養的現代首爾話」為準，是新聞、課本與韓劇最常見的基準音。',
    features: [
      '現代首爾話幾乎已把 ㅐ 與 ㅔ 合併；傳統長短母音對立（如 눈「雪／眼睛」）在年輕世代也多半消失。',
      '雖然沒有慶尚道那種字詞聲調，但首爾年輕人口語有明顯的「句首音高分化」：平音（ㄱㄷㅂㅈ）起頭音高較低、緊音和送氣音起頭較高。',
      '語速通常較快、句尾常微幅上揚（尤其是問句或撒嬌語氣）；口語裡的 -고 / -요 有時聽起來會略帶 -구 / -우 的色彩。',
    ],
    endings: ['-아요/어요', '-잖아요', '-거든요', '-구 (口語)'],
    examples: [
      { dialect: '어디 가요?', standard: '어디 가요?', gloss: '去哪裡？' },
      { dialect: '밥 먹었어요?', standard: '밥 먹었어요?', gloss: '吃飯了嗎？' },
      { dialect: '진짜 그런 거예요?', standard: '진짜 그런 거예요?', gloss: '真的那樣嗎？', note: '口語快速唸時，「거예요」常聽起來接近 [거에요] 或帶輕微升調。' },
    ],
    vocab: [
      { text: '진짜', standard: '진짜', gloss: '真的' },
      { text: '엄청', standard: '매우', gloss: '非常、超級' },
      { text: '부추', standard: '부추', gloss: '韭菜（各地差異極大）' },
      { text: '고구마', standard: '고구마', gloss: '地瓜' },
      { text: '어서 오세요', standard: '어서 오세요', gloss: '歡迎光臨' },
    ],
  },
  {
    id: 'gyeongsang',
    name: '慶尚道',
    native: '경상도 · 동남 방언',
    cities: '釜山・大邱・蔚山・慶州',
    tag: '保留中世聲調',
    pitchNote: '有高低音調（성조），同拼寫靠音高分意思',
    summary: '韓劇與綜藝出現率最高的方言。語氣爽朗直率、帶點硬漢感，直接保留了 15 世紀中世韓語的高低聲調。',
    features: [
      '保留高低音調（성조）：例如 2²（이의 이승）和 e²（이의 이승）或「가가 가가?」（那傢伙是他嗎？），拼寫完全一樣全靠高低音區分。',
      '常把 ㅓ 和 ㅡ 合併（尤其大邱・慶北一帶，音樂 음악 聽起來接近 음막），雙母音常簡化成單母音（사과 → 사가、과자 → 가자）。',
      '詞首容易緊音化：국수 → [국쑤]（麵）、소주 → [쏘주]（燒酒）、선생님 → [썬생님]。',
      '疑問句嚴格區分「是非問句 -나/-가」與「疑問詞問句 -노/-고」，混用一眼就會被在地人認出不是本地人。',
    ],
    endings: ['-나 / -노', '-심더 (-습니다)', '-예 (-요)', '-가 / -고'],
    examples: [
      { dialect: '밥 묵었나?', standard: '밥 먹었어요?', gloss: '吃飯了嗎？', note: '是非問句用 -나；慶尚口語「먹다」常說成「묵다」。' },
      { dialect: '어디 가노?', standard: '어디 가요?', gloss: '要去哪裡？', note: '有疑問詞「어디」，所以必須用 -노（不能用 -나）。' },
      { dialect: '니 지금 머라카노?', standard: '너 지금 뭐라고 하는 거야?', gloss: '你現在在講什麼啦？', note: '「뭐라고 하노」快速縮約成「머라카노」。' },
      { dialect: '단디 챙겨라.', standard: '제대로 챙겨라.', gloss: '好好收好／確實準備好。' },
    ],
    vocab: [
      { text: '억수로', standard: '매우', gloss: '非常、超級' },
      { text: '단디', standard: '제대로', gloss: '好好地、確實地' },
      { text: '정구지', standard: '부추', gloss: '韭菜' },
      { text: '맞제', standard: '맞지', gloss: '對吧？' },
      { text: '아이가', standard: '아니야', gloss: '不是嗎？／不是啦' },
      { text: '머라카노', standard: '뭐라고 해', gloss: '在說什麼呀' },
      { text: '와', standard: '왜', gloss: '為什麼' },
    ],
  },
  {
    id: 'jeolla',
    name: '全羅道',
    native: '전라도 · 서남 방언',
    cities: '光州・全州・麗水・木浦',
    tag: '濃郁語調・萬能 거시기',
    pitchNote: '無字詞聲調，句尾波浪起伏與拉長明顯',
    summary: '語氣親切熱情、戲劇張力強，句子尾音常帶著波浪般的「-잉」與獨特動詞結尾，料理文化也最有代表性。',
    features: [
      '招牌語尾包括親切拉長的 -잉、強調語氣的 -랑께（-라니까）、已完成動作 -부렀어（-버렸어），以及敬語 -쇼 / -씨요。',
      '擁有韓語界最出名的萬用代名詞「거시기」：想不起物體名字、人物名字甚至動詞時都可以先用它頂替。',
      '母音「ㅣ 逆行同化（움라우트）」特別活躍：고기 → 괴기（肉）、아기 → 애기（小孩）、학교 → 핵교（學校）、먹이다 → 멕이다。',
    ],
    endings: ['-잉', '-랑께', '-부렀어', '-쇼 / -씨요'],
    examples: [
      { dialect: '아따, 날씨가 허벌나게 덥네잉.', standard: '아이고, 날씨가 엄청 덥네요.', gloss: '哎呀，天氣超級熱的耶。' },
      { dialect: '괜찮당께, 걱정 마쇼.', standard: '괜찮다니까요, 걱정 마세요.', gloss: '就說沒關係嘛，別擔心。' },
      { dialect: '시방 어디 가요?', standard: '지금 어디 가요?', gloss: '現在要去哪裡？' },
      { dialect: '거시기 좀 갖다 줘.', standard: '그거 좀 가져다줘.', gloss: '把那個啥拿過來一下。' },
    ],
    vocab: [
      { text: '거시기', standard: '그것', gloss: '那個啥（萬用代名詞）' },
      { text: '허벌나게', standard: '매우', gloss: '超級、不得了地' },
      { text: '시방', standard: '지금', gloss: '現在（漢字「時方」）' },
      { text: '아따', standard: '아이고', gloss: '哎呀（感嘆詞）' },
      { text: '워매', standard: '어머', gloss: '天哪、哎呀' },
      { text: '괜찮당께', standard: '괜찮다니까', gloss: '都說沒關係嘛' },
      { text: '솔', standard: '부추', gloss: '韭菜' },
    ],
  },
  {
    id: 'chungcheong',
    name: '忠清道',
    native: '충청도 방언',
    cities: '大田・清州・天安・公州',
    tag: '招牌 -유・慢拍冷幽默',
    pitchNote: '語速偏慢、句尾溫和拉長，與標準語互通度高',
    summary: '把標準語句尾「-요」換成柔和的「-유」，講話節奏從容不迫，以含蓄婉轉的「忠清道式冷幽默」聞名。',
    features: [
      '最容易辨認的特徵是敬語語尾 -요 變成 -유（안녕하세요 → 안녕하세유、괜찮아요 → 괜찮아유），以及 그래 → 그려、거야 → 겨。',
      '整體語速偏慢、母音拉得比較開（어디 → 워디、왜 → 워째），聽起來特別溫和親切、沒壓力。',
      '和全羅道一樣常出現 ㅣ 逆行同化（고기 → 괴기），語彙跟首爾話距離較近，外地人最容易聽懂。',
    ],
    endings: ['-유 (-요)', '그려 (그래)', '-겨 (-거야)', '-당께 / -유'],
    examples: [
      { dialect: '안녕하세유, 밥 먹었어유?', standard: '안녕하세요, 밥 먹었어요?', gloss: '您好呀，吃飯了嗎？' },
      { dialect: '괜찮아유, 천천히 와유.', standard: '괜찮아요, 천천히 와요.', gloss: '沒關係唷，慢慢來唷。' },
      { dialect: '그려유, 맞어유.', standard: '그래요, 맞아요.', gloss: '是呀，沒錯呀。' },
      { dialect: '워디 가는 겨?', standard: '어디 가는 거야?', gloss: '要去哪裡呀？' },
    ],
    vocab: [
      { text: '그려유', standard: '그래요', gloss: '是呀、對呀' },
      { text: '괜찮아유', standard: '괜찮아요', gloss: '沒關係唷' },
      { text: '워디', standard: '어디', gloss: '哪裡' },
      { text: '암만', standard: '당연하지', gloss: '當然囉、可不是嗎' },
      { text: '기여', standard: '그래', gloss: '是啊、沒錯' },
      { text: '겁나게', standard: '엄청', gloss: '超級、非常' },
    ],
  },
  {
    id: 'gangwon',
    name: '江原道',
    native: '강원도 · 영동/영서 방언',
    cities: '春川・原州（嶺西）／江陵・束草（嶺東）',
    tag: '太白山脈分東西・-드래요',
    pitchNote: '嶺西近首爾無聲調；嶺東（江陵・束草）保留高低聲調',
    summary: '被太白山脈一分為二：山脈西側（春川）接近首爾話，東側海岸（江陵・束草）卻保有和慶尚道類似的高低聲調。',
    features: [
      '地理上分成「嶺西（영서）」與「嶺東（영동）」：去春川聽起來跟首爾差不多，到了江陵、束草就會聽到明顯的聲調起伏。',
      '大眾最熟知的招牌語尾是 -드래요（-더라고요）和 -래요（-예요），帶有爽朗樸實的地方風味（如電影《歡迎來到東莫村》）。',
      '疑問句常出現 -나 / -니（어데 가나?「去哪裡？」），在嶺東沿海也會保留不少古詞彙。',
    ],
    endings: ['-드래요', '-래요 (-예요)', '-나 / -니', '-시유'],
    examples: [
      { dialect: '이거 강원도 감자래요.', standard: '이거 강원도 감자예요.', gloss: '這個是江原道馬鈴薯喔。' },
      { dialect: '어제 눈이 무지 많이 왔드래요.', standard: '어제 눈이 엄청 많이 왔더라고요.', gloss: '昨天雪下得超級多呢。' },
      { dialect: '어데 가나?', standard: '어디 가요?', gloss: '要去哪裡呀？' },
    ],
    vocab: [
      { text: '감자래요', standard: '감자예요', gloss: '是馬鈴薯喔' },
      { text: '왔드래요', standard: '왔더라고요', gloss: '聽說／看到來了呢' },
      { text: '강냉이', standard: '옥수수', gloss: '玉米' },
      { text: '어데', standard: '어디', gloss: '哪裡' },
      { text: '무지', standard: '매우', gloss: '非常、超多' },
    ],
  },
  {
    id: 'jeju',
    name: '濟州語',
    native: '제주어 · 제주 방언',
    cities: '濟州市・西歸浦',
    tag: '獨立語言等級・保留 ㆍ',
    pitchNote: '無本土聲調，保留 15 世紀消失母音 ㆍ（아래아），與本土互通度低',
    summary: '與南韓本土差距最大、聯合國教科文組織列為瀕危語言的「濟州語」，首爾人若沒看字幕也往往聽不懂。',
    features: [
      '許多語言學家直接把它歸為與韓語同一語系、但獨立分支的「濟州語（Jejueo）」，而不只是普通方言。',
      '唯一仍保留 15 世紀《訓民正音》字母「ㆍ（아래아，發近短 [ɒ] 的音）」的活語言；島外韓語早在 18 世紀就失去這個音。',
      '敬語語尾用 -마씸 / -우다 / -수다（如 혼저 옵서예「歡迎光臨」、폭싹 속았수다「辛苦了」），疑問句常用 -우꽈 / -수광。',
      '保留大量高麗・朝鮮古語與海洋島嶼詞彙，近年常在濟州背景韓劇（如《我們的藍調時光》《苦盡柑來遇見你》）聽見。',
    ],
    endings: ['-마씸', '-수다 / -우다', '-수꽈 / -우광', '-옵서예'],
    examples: [
      { dialect: '혼저 옵서예!', standard: '어서 오세요!', gloss: '歡迎光臨！（快請進！）', note: '濟州機場與餐廳門口最常看到的歡迎語。' },
      { dialect: '폭싹 속았수다.', standard: '정말 수고하셨습니다.', gloss: '真的非常辛苦了。', note: '濟州語「속다」不是受騙，而是「勞累、辛苦」（也就是韓劇《苦盡柑來遇見你》的韓文原名）。' },
      { dialect: '어디 감수광?', standard: '어디 가세요?', gloss: '要去哪裡呀？' },
      { dialect: '고맙수다.', standard: '고맙습니다.', gloss: '謝謝您。' },
    ],
    vocab: [
      { text: '혼저 옵서예', standard: '어서 오세요', gloss: '歡迎光臨' },
      { text: '폭싹 속았수다', standard: '정말 수고하셨습니다', gloss: '真的辛苦了' },
      { text: '고맙수다', standard: '고맙습니다', gloss: '謝謝' },
      { text: '하르방', standard: '할아버지', gloss: '爺爺（石頭爺爺 돌하르방）' },
      { text: '할망', standard: '할머니', gloss: '奶奶' },
      { text: '삼춘', standard: '어르신', gloss: '長輩・鄰居叔伯阿姨（不分性別）' },
      { text: '맨도롱 또똣', standard: '기분 좋게 따뜻한', gloss: '心情舒爽的溫暖' },
      { text: '감저', standard: '고구마', gloss: '地瓜（不是馬鈴薯！）' },
    ],
  },
];

export const SAME_SENTENCE: SameSentenceRow[] = [
  {
    meaning: '吃飯了嗎？',
    question: true,
    seoul: '밥 먹었어요',
    gyeongsang: '밥 묵었나',
    jeolla: '밥 묵었소',
    chungcheong: '밥 먹었어유',
    gangwon: '밥 먹었나',
    jeju: '밥 먹었수꽈',
  },
  {
    meaning: '去哪裡？',
    question: true,
    seoul: '어디 가요',
    gyeongsang: '어디 가노',
    jeolla: '어디 가요',
    chungcheong: '워디 가유',
    gangwon: '어데 가나',
    jeju: '어디 감수광',
  },
  {
    meaning: '在幹嘛？',
    question: true,
    seoul: '뭐 해요',
    gyeongsang: '뭐 하노',
    jeolla: '뭐 허요',
    chungcheong: '뭐 해유',
    gangwon: '뭐 하나',
    jeju: '무신 거 햄수광',
  },
  {
    meaning: '是這樣嗎？',
    question: true,
    seoul: '그래요',
    gyeongsang: '그라나',
    jeolla: '그려',
    chungcheong: '그려유',
    gangwon: '그랬드래요',
    jeju: '경허우꽈',
  },
  {
    meaning: '沒關係',
    seoul: '괜찮아요',
    gyeongsang: '괜찮심더',
    jeolla: '괜찮당께',
    chungcheong: '괜찮아유',
    gangwon: '괜찮드래요',
    jeju: '괜찮수다',
  },
  {
    meaning: '非常・超級',
    seoul: '엄청',
    gyeongsang: '억수로',
    jeolla: '허벌나게',
    chungcheong: '겁나게',
    gangwon: '무지',
    jeju: '폭싹',
  },
];

export const GYEONGSANG_Q = {
  yesNo: {
    title: '是非問句（回答「是 / 不是」）→ -나 / -가',
    rule: '句子裡沒有「誰、什麼、哪裡、為什麼」等疑問詞時用。',
    items: [
      { text: '밥 묵었나?', gloss: '吃飯了嗎？（對／還沒）' },
      { text: '진짜가?', gloss: '真的嗎？（是／不是）' },
      { text: '집에 있나?', gloss: '在家嗎？（在／不在）' },
    ],
  },
  wh: {
    title: '疑問詞問句（回答具體內容）→ -노 / -고',
    rule: '句子裡有 뭐（什麼）、어디（哪裡）、누구（誰）、와（為什麼）時用。',
    items: [
      { text: '뭐 하노?', gloss: '在幹嘛？（不能說 × 뭐 하나?）' },
      { text: '어디 가노?', gloss: '去哪裡？（不能說 × 어디 가나?）' },
      { text: '와 그라노?', gloss: '幹嘛這樣？（為什麼那樣？）' },
    ],
  },
};

export const DIALECT_FALSE_FRIENDS: DialectFalseFriend[] = [
  {
    word: '속다',
    region: '濟州語',
    standardSense: '受騙、上當',
    dialectSense: '辛苦、勞累（常用過去式敬語 속았수다）',
    example: '오늘 하루 종일 폭싹 속았수다.',
    gloss: '今天一整天真是辛苦了。',
  },
  {
    word: '감저',
    region: '濟州語',
    standardSense: '像標準語 감자（馬鈴薯）',
    dialectSense: '地瓜（고구마）；馬鈴薯在濟州叫 지슬',
    example: '할망이 군 감저를 주셨어요.',
    gloss: '奶奶給了我烤地瓜。',
  },
  {
    word: '삼춘',
    region: '濟州語',
    standardSense: '叔叔（삼촌，僅限男性親戚）',
    dialectSense: '不分男女的長輩／鄰居親切稱呼（大叔、阿姨都能叫）',
    example: '삼춘, 오늘 고기 많이 잡았수꽈?',
    gloss: '大叔／阿姨，今天捕到很多魚嗎？',
  },
  {
    word: '시방',
    region: '全羅・忠清',
    standardSense: '容易誤聽成髒話（씨발）',
    dialectSense: '現在、此刻（來自漢字「時方」＝ 지금）',
    example: '시방 막 집에 들어왔어유.',
    gloss: '現在剛回到家而已唷。',
  },
  {
    word: '거시기',
    region: '全羅道',
    standardSense: '常被外地人誤會是奇怪的詞',
    dialectSense: '萬用代名詞「那個啥／那誰」（想不起詞或不便直說時用）',
    example: '거시기한테 거시기 좀 전해 줘.',
    gloss: '幫我把那個啥轉交給那位。',
  },
  {
    word: '단디',
    region: '慶尚道',
    standardSense: '無對應（容易誤以為英文 dandy）',
    dialectSense: '好好地、牢牢地、確實地（제대로、단단히）',
    example: '문 단디 닫고 나가라.',
    gloss: '把門好好關緊再出去喔。',
  },
  {
    word: '정구지',
    region: '慶尚道',
    standardSense: '標準語是 부추（韭菜）',
    dialectSense: '慶尚道叫 정구지，全羅・江原常叫 솔，濟州叫 세우리',
    example: '국밥에 정구지를 듬뿍 넣어 먹어요.',
    gloss: '豬肉湯飯裡加滿滿的韭菜一起吃。',
  },
];
