/**
 * Korean speech levels, honorifics, and timing guide
 * (반말 · 존댓말 · 높임법).
 *
 * Keep `LEVEL_COMPARE` cells and `HONORIFIC_PAIRS` `plain[]`/`honorific[]`
 * entries as clean Hangul (spaces allowed, no punctuation) so clicking any
 * item feeds clean text to TTS, `analyzeKorean`, and external dictionaries.
 */

export type LevelId = 'hapsyo' | 'haeyo' | 'banmal' | 'haera';

export interface SpeechLevelSummary {
  id: LevelId;
  name: string;
  native: string;
  endings: string;
  tone: string;
  when: string;
  grammarId?: string;
  grammarLabel?: string;
}

export interface Scenario {
  id: string;
  label: string;
  who: string;
  recommended: string;
  levelTag: LevelId | 'honorific';
  why: string;
  examples: { text: string; gloss: string }[];
  caution: string;
}

export interface LevelCompareRow {
  meaning: string;
  question?: boolean;
  hapsyo: string;
  haeyo: string;
  banmal: string;
  haera: string;
}

export type HonorificKind = 'subject' | 'object' | 'noun' | 'particle';

export interface HonorificPair {
  kind: HonorificKind;
  plain: string[];
  honorific: string[];
  meaning: string;
  example: string;
  exampleGloss: string;
  note?: string;
}

export interface SwitchPhrase {
  text: string;
  gloss: string;
  who: string;
}

export interface Pitfall {
  id: string;
  title: string;
  wrong?: string;
  right?: string;
  body: string;
}

export const SPEECH_LEVELS: SpeechLevelSummary[] = [
  {
    id: 'hapsyo',
    name: '格式敬語',
    native: '합쇼체',
    endings: '-(스)ㅂ니다 / -(스)ㅂ니까',
    tone: '正式・莊重・有禮貌的距離感',
    when: '面試、簡報、新聞播報、客服人員、對長官報告、初次正式自我介紹。',
    grammarId: 'formal-seumnida',
    grammarLabel: '-(스)ㅂ니다',
  },
  {
    id: 'haeyo',
    name: '禮貌口語',
    native: '해요체',
    endings: '-아요/어요 / -이에요/예요',
    tone: '禮貌・自然・親切柔和',
    when: '大多數場合的安全預設：店員、同事、長輩、初見面的成年人。',
    grammarId: 'polite-ayo',
    grammarLabel: '-아요/어요',
  },
  {
    id: 'banmal',
    name: '半語口語',
    native: '반말 · 해체',
    endings: '-아/어 / -(이)야',
    tone: '親近・直接・不設防',
    when: '好朋友、同年熟人、親近家人、已說好換半語的對象、熟識的小孩。',
  },
  {
    id: 'haera',
    name: '書面／獨白',
    native: '해라체',
    endings: '-다 / -(ㄴ/는)다',
    tone: '中性客觀・自言自語・考題語體',
    when: '新聞報導、百科文章、日記、筆記、考試題目，以及口語裡的自言自語／驚嘆（아, 춥다!）。',
  },
];

export const SCENARIOS: Scenario[] = [
  {
    id: 'first-same-age',
    label: '初見面的同齡人',
    who: '第一次見面、剛交換聯絡方式的同年朋友／同學',
    recommended: '先用 해요체（禮貌口語）',
    levelTag: 'haeyo',
    why: '就算同年，初次見面（초면）直接講半語仍算沒禮貌。先用 해요체 聊，熟一點再提議「말 놓을까요?」（換半語吧）。',
    examples: [
      { text: '혹시 몇 년생이세요? 저랑 동갑이네요!', gloss: '請問您幾年生的呢？跟我同年耶！' },
      { text: '우리 말 편하게 놓을까요?', gloss: '我們要不要講半語比較輕鬆？' },
    ],
    caution: '就算剛確認同年，也先問一句再切換，不要突然丟出半語。',
  },
  {
    id: 'close-friend',
    label: '熟識好友／同年死黨',
    who: '已經講好半語的朋友、同班很久的同學、親近的兄弟姊妹',
    recommended: '使用 반말（半語）',
    levelTag: 'banmal',
    why: '熟朋友之間一直講敬語，反而像在刻意保持距離或在冷戰。講 반말 才是親近的表現。',
    examples: [
      { text: '야, 오늘 저녁에 뭐 먹어?', gloss: '欸，今天晚餐吃什麼？' },
      { text: '나 지금 출발했어. 좀만 기다려.', gloss: '我現在出發了，等我一下喔。' },
    ],
    caution: '對朋友講 반말，但提到長輩的動作時仍要加 -(으)시-（例如 엄마 오셨어?）。',
  },
  {
    id: 'older-close',
    label: '親近的學長姐／哥姐',
    who: '關係不錯的學長姐、社團前輩、年長一點的朋友',
    recommended: '해요체 為主（等對方提議再換半語）',
    levelTag: 'haeyo',
    why: '對方年紀或輩分比自己大，原則上保持 해요체；要不要換半語（말 놓기）通常由年長的一方先說「말 편하게 해」（講半語就好）。',
    examples: [
      { text: '언니, 오늘 시간 괜찮아요?', gloss: '姊姊，今天有空嗎？' },
      { text: '오빠, 혹시 이거 어떻게 하는지 알아요?', gloss: '哥哥，你知道這個怎麼用嗎？' },
    ],
    caution: '對方說可以講半語，但直接切換還是彆扭的話，可以先保留稱謂（언니/오빠/형/누나）搭配半語，或保留句尾 요，即「반존대」（半敬語）。',
  },
  {
    id: 'stranger-adult',
    label: '店員・司機・陌生路人',
    who: '咖啡廳店員、計程車司機、路邊問路的人、服務人員',
    recommended: '一律用 해요체（禮貌口語）',
    levelTag: 'haeyo',
    why: '陌生成年人之間，不管對方看起來年紀多大，都用 해요체。就算自己比較年長，對年輕店員講半語也會被當成沒禮貌、擺架子。',
    examples: [
      { text: '저기요, 아이스 아메리카노 한 잔 주세요.', gloss: '不好意思，請給我一杯冰美式。' },
      { text: '여기 세워 주시면 돼요. 감사합니다.', gloss: '停這裡就可以了，謝謝。' },
    ],
    caution: '點餐或問路時，句首加「저기요」（不好意思）或「혹시」（請問…）再接 해요체，聽起來更客氣。',
  },
  {
    id: 'child-junior',
    label: '小孩・小很多的晚輩',
    who: '親友家的小朋友、小學生、自己熟識的小晚輩',
    recommended: '熟識小孩用 반말；陌生國中生以上先用 해요체',
    levelTag: 'banmal',
    why: '對國小以下的小孩通常直接講半語；不認識的國高中生或只差幾歲的晚輩，先用 해요체 最不失禮。',
    examples: [
      { text: '몇 살이야? 이거 먹을래?', gloss: '你幾歲呀？要吃這個嗎？' },
      { text: '학생, 지갑 떨어뜨렸어요.', gloss: '同學，你錢包掉了。' },
    ],
    caution: '不確定時選 해요체 不會錯；對晚輩講 해요체 只會顯得有禮貌。',
  },
  {
    id: 'formal-event',
    label: '面試・簡報・正式客戶',
    who: '求職面試官、上台簡報聽眾、正式商業客戶、典禮場合',
    recommended: '합쇼체（格式敬語）＋ 敬語詞彙',
    levelTag: 'hapsyo',
    why: '正式場合用 -(스)ㅂ니다 / -(스)ㅂ니까 最得體，自稱也要換成 저 / 저희。',
    examples: [
      { text: '안녕하십니까. 오늘 발표를 맡은 김민지입니다.', gloss: '您好。我是今天負責簡報的金敏智。' },
      { text: '말씀하신 부분은 다시 확인해서 보고드리겠습니다.', gloss: '您提到的部分，我會再次確認後向您報告。' },
    ],
    caution: '整場都用 합쇼체 可能太緊繃，簡報問答時可以 합쇼체 為主、穿插 해요체；面試的開頭與結尾則一定用 합쇼체。',
  },
  {
    id: 'workplace',
    label: '職場同事・主管日常',
    who: '公司同事、前輩（선배）、直屬主管（팀장님 / 과장님）',
    recommended: '해요체 為主；報告／對高層混用 합쇼체',
    levelTag: 'haeyo',
    why: '職場日常討論多用 해요체，對高層、正式報告或 Email 切到 합쇼체。很多公司就算同年也不隨便改半語，靠敬語維持界線。',
    examples: [
      { text: '팀장님, 이 자료 검토 좀 부탁드려요.', gloss: '組長，這份資料麻煩您看一下。' },
      { text: '회의는 3시에 시작하겠습니다.', gloss: '會議將於三點開始。' },
    ],
    caution: '私下和同事講 반말，在會議上或有外人、上司在場時也要切回敬語。',
  },
  {
    id: 'elders',
    label: '長輩・老師・朋友父母',
    who: '教授、老師、父母輩親戚、朋友的爸媽、高齡長者',
    recommended: '해요체／합쇼체 ＋ 主體敬語 -(으)시- 與特殊詞彙',
    levelTag: 'honorific',
    why: '對長輩不只句尾加 요 或 습니다，動詞和名詞也要一起換：吃用 드시다、睡用 주무시다、在用 계시다，主格助詞視情況換成 께서。',
    examples: [
      { text: '할머니, 진지 잡수셨어요?', gloss: '奶奶，您吃過飯了嗎？' },
      { text: '선생님께서 아직 연구실에 계세요.', gloss: '老師現在還在研究室裡。' },
    ],
    caution: '對祖父母提到自己的父母時，傳統「壓尊法（압존법）」不加 -(으)시-；現在加或不加都可以，見「地雷」第 3 條。',
  },
  {
    id: 'online-writing',
    label: '網路留言・日記・社群貼文',
    who: 'IG/YouTube 留言區、論壇發問、筆記／日記／作文',
    recommended: '對網友用 해요체；日記／新聞／心得用 해라체',
    levelTag: 'haera',
    why: '韓國網路很忌諱「초면에 반말」（對不認識的人講半語），留言一定用 해요체。寫日記、書評、百科或新聞稿則用中性的 해라체（-다）。',
    examples: [
      { text: '영상 너무 잘 봤어요! 혹시 배경음악 제목 알 수 있을까요?', gloss: '影片看得很開心！請問可以知道背景音樂的歌名嗎？' },
      { text: '오늘은 날씨가 맑아서 한강에 산책을 다녀왔다.', gloss: '今天天氣晴朗，去漢江散了步。' },
    ],
    caution: '在留言區打 반말，很容易被回「왜 초면에 반말이세요?」（幹嘛一上來就講半語？）。',
  },
];

export const LEVEL_COMPARE: LevelCompareRow[] = [
  {
    meaning: '吃飯了嗎？',
    question: true,
    hapsyo: '식사하셨습니까',
    haeyo: '밥 먹었어요',
    banmal: '밥 먹었어',
    haera: '밥 먹었니',
  },
  {
    meaning: '謝謝',
    hapsyo: '감사합니다',
    haeyo: '고마워요',
    banmal: '고마워',
    haera: '고맙다',
  },
  {
    meaning: '對不起',
    hapsyo: '죄송합니다',
    haeyo: '미안해요',
    banmal: '미안해',
    haera: '미안하다',
  },
  {
    meaning: '知道了',
    hapsyo: '알겠습니다',
    haeyo: '알겠어요',
    banmal: '알았어',
    haera: '알았다',
  },
  {
    meaning: '沒關係',
    hapsyo: '괜찮습니다',
    haeyo: '괜찮아요',
    banmal: '괜찮아',
    haera: '괜찮다',
  },
  {
    meaning: '請稍等',
    hapsyo: '잠시만 기다려 주십시오',
    haeyo: '잠깐만 기다려 주세요',
    banmal: '잠깐만 기다려',
    haera: '기다려라',
  },
  {
    meaning: '我是台灣人',
    hapsyo: '저는 대만 사람입니다',
    haeyo: '저는 대만 사람이에요',
    banmal: '난 대만 사람이야',
    haera: '나는 대만 사람이다',
  },
];

export const HONORIFIC_KIND_LABEL: Record<HonorificKind, string> = {
  subject: '主體敬語（動作主角）',
  object: '客體謙讓（動作對象）',
  noun: '名詞替換',
  particle: '助詞替換',
};

export const HONORIFIC_PAIRS: HonorificPair[] = [
  // ---- subject (主體敬語)
  {
    kind: 'subject',
    plain: ['먹다', '마시다'],
    honorific: ['드시다', '잡수시다'],
    meaning: '吃／喝',
    example: '맛있게 드세요.',
    exampleGloss: '請慢用。',
    note: '日常多用 드시다（吃、喝都行）；잡수시다 只指吃，更尊敬，多對祖父母輩用。',
  },
  {
    kind: 'subject',
    plain: ['자다'],
    honorific: ['주무시다'],
    meaning: '睡覺',
    example: '할아버지, 안녕히 주무셨어요?',
    exampleGloss: '爺爺，您睡得好嗎？（早安）',
    note: '「잘 잤어?」（睡得好嗎）的敬語版。',
  },
  {
    kind: 'subject',
    plain: ['있다'],
    honorific: ['계시다', '있으시다'],
    meaning: '在／有',
    example: '사장님 지금 자리에 계세요?',
    exampleGloss: '社長現在在位子上嗎？',
    note: '長輩本人「在」用 계시다；長輩「有」時間、東西時用 있으시다（시간 있으세요?）。',
  },
  {
    kind: 'subject',
    plain: ['말하다'],
    honorific: ['말씀하시다'],
    meaning: '說話／告訴',
    example: '선생님께서 말씀하신 대로 했어요.',
    exampleGloss: '照老師說的那樣做了。',
    note: '말씀 也能當自己說話的謙稱（한 말씀 드리겠습니다）。',
  },
  {
    kind: 'subject',
    plain: ['아프다'],
    honorific: ['편찮으시다'],
    meaning: '生病／不舒服',
    example: '요즘 할머니께서 많이 편찮으세요.',
    exampleGloss: '最近奶奶身體很不舒服。',
    note: '아프시다 也有人用，但說長輩生病用 편찮으시다 更得體。',
  },
  {
    kind: 'subject',
    plain: ['죽다'],
    honorific: ['돌아가시다'],
    meaning: '過世／去世',
    example: '작년에 외할아버지께서 돌아가셨어요.',
    exampleGloss: '去年外公過世了。',
    note: '돌아가다（回去）＋ -(으)시-。說人過世不要直接用 죽다。',
  },

  // ---- object (客體謙讓)
  {
    kind: 'object',
    plain: ['주다'],
    honorific: ['드리다'],
    meaning: '給（晚輩 → 長輩）',
    example: '내일 다시 전화드릴게요.',
    exampleGloss: '明天我再打電話給您。',
    note: '也接在動詞後表示為對方做事：보내 드리다（寄給您）、알려 드리다（告訴您）。',
  },
  {
    kind: 'object',
    plain: ['묻다'],
    honorific: ['여쭤보다', '여쭈다'],
    meaning: '詢問／請教',
    example: '하나만 여쭤봐도 될까요?',
    exampleGloss: '請問可以問您一件事嗎？',
    note: '向老師、主管、長輩發問時，여쭤보다 比 물어보다 禮貌得多。',
  },
  {
    kind: 'object',
    plain: ['보다', '만나다'],
    honorific: ['뵙다', '뵈다'],
    meaning: '見面／拜見',
    example: '내일 사무실에서 뵙겠습니다.',
    exampleGloss: '明天在辦公室見。',
    note: '「처음 뵙겠습니다」用 뵙다；「다음에 또 봬요」的 봬요 是 뵈다＋어요（뵈어요）的縮約，寫成 뵈요 是常見錯字。',
  },
  {
    kind: 'object',
    plain: ['데리다'],
    honorific: ['모시다'],
    meaning: '帶（人）／接送／招待',
    example: '제가 공항까지 모셔다 드릴게요.',
    exampleGloss: '我送您到機場吧。',
    note: '帶小孩用 데려가다；接送長輩或重要客戶要用 모시다（모시고 가다）。',
  },

  // ---- noun (名詞替換)
  {
    kind: 'noun',
    plain: ['나'],
    honorific: ['저'],
    meaning: '我（謙稱）',
    example: '저는 내일 못 갈 것 같아요.',
    exampleGloss: '我明天好像去不了。',
    note: '接主格助詞 가 時會縮成 제가（半語是 내가）。',
  },
  {
    kind: 'noun',
    plain: ['우리'],
    honorific: ['저희'],
    meaning: '我們（謙稱）',
    example: '저희 회사에 오신 걸 환영합니다.',
    exampleGloss: '歡迎來到我們公司。',
    note: '對聽者謙稱用 저희；但「我國」只說 우리나라，不說 저희 나라；把聽者算在內時也要用 우리。',
  },
  {
    kind: 'noun',
    plain: ['밥'],
    honorific: ['진지', '식사'],
    meaning: '飯／餐點',
    example: '식사 먼저 하세요.',
    exampleGloss: '請先用餐。',
    note: '진지 很傳統，多對祖父母用；對主管、老師、客人多說 식사（食事）。',
  },
  {
    kind: 'noun',
    plain: ['나이'],
    honorific: ['연세'],
    meaning: '年齡／年紀',
    example: '할아버지 연세가 어떻게 되세요?',
    exampleGloss: '請問爺爺高壽？',
    note: '漢字「年歲」。問年紀相近的成年人，用 나이가 어떻게 되세요 就夠禮貌。',
  },
  {
    kind: 'noun',
    plain: ['이름'],
    honorific: ['성함'],
    meaning: '名字／姓名',
    example: '성함이 어떻게 되세요?',
    exampleGloss: '請問您貴姓大名？',
    note: '漢字「姓銜」。預約、訂位、櫃檯登記時常聽到。',
  },
  {
    kind: 'noun',
    plain: ['생일'],
    honorific: ['생신'],
    meaning: '生日',
    example: '어머니 생신 축하드려요!',
    exampleGloss: '祝媽媽生日快樂！',
    note: '漢字「生辰」。祝長輩生日搭配 축하드려요。',
  },
  {
    kind: 'noun',
    plain: ['집'],
    honorific: ['댁'],
    meaning: '家／府上',
    example: '부모님 댁에 다녀왔어요.',
    exampleGloss: '我回了一趟父母家。',
    note: '漢字「宅」，也指別人的家庭，例如 그 댁 따님（那家的千金）。',
  },

  // ---- particle (助詞替換)
  {
    kind: 'particle',
    plain: ['이', '가'],
    honorific: ['께서'],
    meaning: '主格助詞（…가/이）',
    example: '선생님께서 곧 오실 거예요.',
    exampleGloss: '老師馬上就會來了。',
    note: '口語常省略助詞或用 이/가（선생님이 곧 오실 거예요），正式場合用 께서。',
  },
  {
    kind: 'particle',
    plain: ['에게', '한테'],
    honorific: ['께'],
    meaning: '對象助詞（給…／對…）',
    example: '부모님께 선물을 드렸어요.',
    exampleGloss: '送了禮物給父母。',
    note: '給朋友用 친구한테，給長輩、老師換成 께，動詞通常配 드리다／여쭈다。',
  },
];

export const SWITCH_PHRASES: SwitchPhrase[] = [
  {
    text: '우리 말 놓을까요?',
    gloss: '我們要不要換成講半語？',
    who: '同齡人／已聊熟的新朋友',
  },
  {
    text: '우리 나이가 같네요! 말 편하게 할까요?',
    gloss: '我們同年耶！要不要輕鬆一點講半語？',
    who: '剛對完出生年份的同齡人',
  },
  {
    text: '말 편하게 해.',
    gloss: '不用客氣，講半語就好。',
    who: '年長方／前輩對晚輩主動提議',
  },
  {
    text: '말 편하게 하셔도 돼요.',
    gloss: '您可以輕鬆講（講半語）沒關係喔。',
    who: '告訴對方不需要再對自己用敬語',
  },
  {
    text: '저도 말 편하게 해도 될까요?',
    gloss: '那我也可以講半語嗎？',
    who: '對方釋出善意後，禮貌確認是否雙向切換',
  },
  {
    text: '아직은 존댓말이 더 편해요.',
    gloss: '我現在還是講敬語比較習慣。',
    who: '想禮貌婉拒換半語、保留一點距離時',
  },
];

export const PITFALLS: Pitfall[] = [
  {
    id: 'object-honorific',
    title: '1. 咖啡廳「物件敬語」（사물 존칭）',
    wrong: '커피 나오셨습니다 / 사이즈가 없으세요',
    right: '커피 나왔습니다 / 사이즈가 없어요',
    body: '服務業為了客氣，常把 -(으)시- 加在咖啡、尺寸、價格上。但咖啡不是人，不能用 -(으)시-。聽得懂就好，自己不要跟著用。',
  },
  {
    id: 'gyesida-vs-isseusida',
    title: '2. 계시다 和 있으시다 搞混',
    wrong: '시간 계세요? / 질문 계세요?',
    right: '선생님 계세요? / 시간 있으세요?',
    body: '계시다 只用在長輩本人「在不在」；問長輩「有沒有時間、東西、問題」時，主語是時間或東西，要用 있으시다。',
  },
  {
    id: 'self-or-apjonbeop',
    title: '3. 對自己加 -(으)시-，或誤用舊式「壓尊法」',
    wrong: '제가 어제 가셨어요',
    right: '제가 어제 갔어요 / 과장님이 오셨습니다',
    body: '自己的動作不能加 -(으)시-。另外，舊式「壓尊法（압존법）」主張對爺爺提到爸爸時不加 -(으)시-、在職場對部長提到課長也不加。國立國語院《標準語言禮節》（2011）改為：家庭內加不加都可以，職場則不用壓尊法，照樣對課長用敬語。',
  },
  {
    id: 'dangsin',
    title: '4. 把 당신 當成禮貌的「您」',
    wrong: '당신은 어디 가세요?',
    right: '선생님, 어디 가세요?（用稱謂或直接省略主語）',
    body: '課本常把 당신 譯成「您」，但對陌生人說 당신 聽起來像在吵架（現實中多是夫妻互稱或吵架時用）。禮貌稱呼要用職稱、關係稱謂（선생님、사장님、언니、이름+씨），或乾脆省略主語。',
  },
  {
    id: 'online-and-public',
    title: '5. 網路留言「초면에 반말」，或職場公開場合忘記切回敬語',
    body: '對不認識的網友留言一律用 해요체，留 반말 容易被當成挑釁。公司裡私下講 반말 的同事，在會議、簡報或有客戶在場時也要切回敬語。',
  },
];
