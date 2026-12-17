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
    endings: '-아요/어요 / -(이)예요',
    tone: '禮貌・自然・親切柔和',
    when: '日常 90% 場合的安全預設值：店員、同事、長輩、朋友、初見面的成年人。',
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
    why: '韓國雖然很看重年齡，但就算是同齡人，初次見面（초면）直接講半語仍會被認為沒禮貌。大家都會先用 해요체 聊天，熟一點再一起提議「말 놓을까요?」（換半語吧）。',
    examples: [
      { text: '혹시 몇 년생이세요? 저랑 동갑이네요!', gloss: '請問您幾年生的呢？跟我同年耶！' },
      { text: '우리 말 편하게 놓을까요?', gloss: '我們要不要講半語比較輕鬆？' },
    ],
    caution: '即使雙方都剛得知彼此同年，也最好由其中一方口頭問一句再切換，不要沒打招呼就突然丟出半語。',
  },
  {
    id: 'close-friend',
    label: '熟識好友／同年死黨',
    who: '已經講好半語的朋友、同班很久的同學、親近的兄弟姊妹',
    recommended: '使用 반말（半語）',
    levelTag: 'banmal',
    why: '已經很親近的朋友之間如果一直講敬語，反而像在故意拉開距離或生氣冷戰。切換成 반말 才是親近的表現。',
    examples: [
      { text: '야, 오늘 저녁에 뭐 먹어?', gloss: '欸，今天晚餐吃什麼？' },
      { text: '나 지금 출발했어. 좀만 기다려.', gloss: '我現在出發了，等我一下喔。' },
    ],
    caution: '如果朋友的爸媽或長輩也在場、或是討論到老師／父母的動作，即使對朋友講 반말，提到長輩時還是要加 -(으)시-（例如 엄마 오셨어?）。',
  },
  {
    id: 'older-close',
    label: '親近的學長姐／哥姐',
    who: '關係不錯的學長姐、社團前輩、年長一點的朋友',
    recommended: '해요체 為主（等對方提議再換半語）',
    levelTag: 'haeyo',
    why: '只要對方年紀或輩分比自己大，原則上應該保持 해요체；是不是要「말 놓기（換半語）」通常由年長或前輩那一方主動說「말 편하게 해（講半語就好）」。',
    examples: [
      { text: '언니, 오늘 시간 괜찮아요?', gloss: '姊姊，今天有空嗎？' },
      { text: '오빠, 혹시 이거 어떻게 하는지 알아요?', gloss: '哥哥，你知道這個怎麼用嗎？' },
    ],
    caution: '就算對方說「你可以講半語沒關係」，如果覺得直接切半語還是怪怪的，也可以先保留稱謂（언니/오빠/형/누나）搭配半語，或加一個 요 維持「반존대（半敬語）」。',
  },
  {
    id: 'stranger-adult',
    label: '店員・司機・陌生路人',
    who: '咖啡廳店員、計程車司機、路邊問路的人、服務人員',
    recommended: '一律用 해요체（禮貌口語）',
    levelTag: 'haeyo',
    why: '陌生的成年人之間不管對方看起來是不是比自己年輕，標準禮貌都是 해요체。在韓國就算自己年紀比較大，對年輕店員講半語也會被視為沒教養（갑질）。',
    examples: [
      { text: '저기요, 아이스 아메리카노 한 잔 주세요.', gloss: '不好意思，請給我一杯冰美式。' },
      { text: '여기 세워 주시면 돼요. 감사합니다.', gloss: '停這裡就可以了，謝謝。' },
    ],
    caution: '點餐或問路在句首加「저기요」（不好意思請問）或「혹시」（請問…），再接해요체 會比單講動詞更親切。',
  },
  {
    id: 'child-junior',
    label: '小孩・小很多的晚輩',
    who: '親友家的小朋友、小學生、自己熟識的小晚輩',
    recommended: '熟識小孩用 반말；陌生國中生以上先用 해요체',
    levelTag: 'banmal',
    why: '對國小以下的小孩通常自然講半語（반말）；但如果是街上不認識的國高中生或年紀只差幾歲的晚輩，先用禮貌的 해요체 最不失禮。',
    examples: [
      { text: '몇 살이야? 이거 먹을래?', gloss: '你幾歲呀？要吃這個嗎？' },
      { text: '학생, 혹시 지갑 떨어뜨렸어요.', gloss: '同學，不好意思你錢包掉了。' },
    ],
    caution: '不確定對方是不是未成年或不想失禮時，選 해요체 永遠不會錯；對小晚輩講 해요체 只會讓人覺得你很有氣質。',
  },
  {
    id: 'formal-event',
    label: '面試・簡報・正式客戶',
    who: '求職面試官、上台簡報聽眾、正式商業客戶、典禮場合',
    recommended: '합쇼체（格式敬語）＋ 敬語詞彙',
    levelTag: 'hapsyo',
    why: '正式場合需要展現專業度與莊重感，用 -(스)ㅂ니다 / -(스)ㅂ니까 最得體；同時記得把自己換成 저 / 저희，避免語氣過於隨意。',
    examples: [
      { text: '안녕하십니까. 오늘 발표를 맡은 김민지입니다.', gloss: '您好。我是今天負責簡報的金敏智。' },
      { text: '말씀하신 부분은 다시 확인해서 보고드리겠습니다.', gloss: '您提到的部分，我會再次確認後向您報告。' },
    ],
    caution: '整場一直用 합쇼체 有時會太緊繃，實務簡報中回答問題時可以「합쇼체 為主、適度穿插해요체」；但面試開頭與結尾務必用 합쇼체。',
  },
  {
    id: 'workplace',
    label: '職場同事・主管日常',
    who: '公司同事、前輩（선배）、直屬主管（팀장님 / 과장님）',
    recommended: '해요체 為主；報告／對高層混用 합쇼체',
    levelTag: 'haeyo',
    why: '韓國現代職場日常討論多用 해요체 保持專業又不僵硬；跟高層或寫正式報告、Email 時切到 합쇼체。很多辦公室就算同年同事也不隨便改半語，靠敬語維持界線。',
    examples: [
      { text: '팀장님, 이 자료 검토 좀 부탁드려요.', gloss: '組長，這份資料麻煩您看一下。' },
      { text: '회의는 3시에 시작하겠습니다.', gloss: '會議將於三點開始。' },
    ],
    caution: '即使私下和前輩、同事已經很熟講 반말，只要回到會議室、或有外人／上司在場，務必馬上切回敬語（해요체／합쇼체）。',
  },
  {
    id: 'elders',
    label: '長輩・老師・朋友父母',
    who: '教授、老師、父母輩親戚、朋友的爸媽、高齡長者',
    recommended: '해요체／합쇼체 ＋ 主體敬語 -(으)시- 與特殊詞彙',
    levelTag: 'honorific',
    why: '對長輩不只是句尾加 요 或 습니다，更重要的是「動詞和名詞要一起升級」：吃飯要用 드시다、睡覺要用 주무시다、在不在要用 계시다，主格助詞視情況換 께서。',
    examples: [
      { text: '할머니, 진지 잡수셨어요?', gloss: '奶奶，您吃過飯了嗎？' },
      { text: '선생님께서 아직 연구실에 계세요.', gloss: '老師現在還在研究室裡。' },
    ],
    caution: '對長輩提到自己的父母時（例如跟朋友爸媽聊自己爸爸），以前會講「壓尊法」不加 -(으)시-，但現代韓國人對父母大多還是習慣加上 -(으)시-（只是用 저 稱自己即可）。',
  },
  {
    id: 'online-writing',
    label: '網路留言・日記・社群貼文',
    who: 'IG/YouTube 留言區、論壇發問、筆記／日記／作文',
    recommended: '對網友用 해요체；日記／新聞／心得用 해라체',
    levelTag: 'haera',
    why: '韓國網路文化極度忌諱「초면에 반말」（對不認識的網友講半語），留言發問或稱讚一定要用 해요체。反過來，寫個人日記、書評、維基百科或新聞稿，則要用客觀中性的 해라체（-다）。',
    examples: [
      { text: '영상 너무 잘 봤어요! 혹시 배경음악 제목 알 수 있을까요?', gloss: '影片看得很開心！請問可以知道背景音樂的歌名嗎？' },
      { text: '오늘은 날씨가 맑아서 한강에 산책을 다녀왔다.', gloss: '今天天氣晴朗，去漢江散了步。' },
    ],
    caution: '在韓國論壇或留言區直接打 반말，很容易瞬間歪樓被大家回「왜 초면에 반말이세요?」（幹嘛一上來就講半語？）。',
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
    note: '日常最常用 드시다；잡수시다 語氣更尊崇，常對祖輩或非常年長的長輩用。',
  },
  {
    kind: 'subject',
    plain: ['자다'],
    honorific: ['주무시다'],
    meaning: '睡覺',
    example: '할아버지, 안녕히 주무셨어요?',
    exampleGloss: '爺爺，您睡得好嗎？（早安）',
    note: '早安問候「잘 잤어?」的敬語版本就是「안녕히 주무셨어요?」。',
  },
  {
    kind: 'subject',
    plain: ['있다'],
    honorific: ['계시다', '있으시다'],
    meaning: '在／有',
    example: '사장님 지금 자리에 계세요?',
    exampleGloss: '社長現在在位子上嗎？',
    note: '人「在某處」用 계시다；如果是長輩「擁有時間、物品、事情」則用 있으시다（시간 있으세요?）。',
  },
  {
    kind: 'subject',
    plain: ['말하다'],
    honorific: ['말씀하시다'],
    meaning: '說話／告訴',
    example: '선생님께서 말씀하신 대로 했어요.',
    exampleGloss: '照老師說的那樣做了。',
    note: '「말씀」也可當作自己對長輩說話的謙稱名詞（한 말씀 드리겠습니다）。',
  },
  {
    kind: 'subject',
    plain: ['아프다'],
    honorific: ['편찮으시다'],
    meaning: '生病／不舒服',
    example: '요즘 할머니께서 많이 편찮으세요.',
    exampleGloss: '最近奶奶身體很不舒服。',
    note: '口語也有人直接把 아프다 變成 아프시다，但對長輩用 편찮으시다 更得體。',
  },
  {
    kind: 'subject',
    plain: ['죽다'],
    honorific: ['돌아가시다'],
    meaning: '過世／去世',
    example: '작년에 외할아버지께서 돌아가셨어요.',
    exampleGloss: '去年外公過世了。',
    note: '來自「돌아가다（回去）」＋ -(으)시-，不要對人的去世直接說 죽다。',
  },

  // ---- object (客體謙讓)
  {
    kind: 'object',
    plain: ['주다'],
    honorific: ['드리다'],
    meaning: '給（晚輩 → 長輩）',
    example: '내일 다시 전화드릴게요.',
    exampleGloss: '明天我再打電話給您。',
    note: '常用在幫對方做某事：보내 드리다（寄給您）、알려 드리다（告訴您）、도움을 드리다（幫助您）。',
  },
  {
    kind: 'object',
    plain: ['묻다'],
    honorific: ['여쭤보다', '여쭈다'],
    meaning: '詢問／請教',
    example: '하나만 여쭤봐도 될까요?',
    exampleGloss: '請問可以問您一件事嗎？',
    note: '在餐廳、辦公室或向老師發問時，說「여쭤보다」比「물어보다」禮貌許多。',
  },
  {
    kind: 'object',
    plain: ['보다', '만나다'],
    honorific: ['뵙다'],
    meaning: '見面／拜見',
    example: '내일 사무실에서 뵙겠습니다.',
    exampleGloss: '明天在辦公室見。',
    note: '「처음 뵙겠습니다」（初次見面）、「다음에 또 봬요」（下次再見）都是從 뵙다 變化來的。',
  },
  {
    kind: 'object',
    plain: ['데리다'],
    honorific: ['모시다'],
    meaning: '帶（人）／接送／招待',
    example: '제가 공항까지 모셔다 드릴게요.',
    exampleGloss: '我送您到機場吧。',
    note: '帶小孩是 데려가다，接送長輩、父母或重要客戶一定要用 모시고 가다 / 모시다。',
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
    note: '對聽者放低自己用 저희，但說「우리 나라」（我國）、「우리 엄마」（我媽媽）時仍習慣用 우리。',
  },
  {
    kind: 'noun',
    plain: ['밥'],
    honorific: ['진지', '식사'],
    meaning: '飯／餐點',
    example: '식사 먼저 하세요.',
    exampleGloss: '請先用餐。',
    note: '진지 非常傳統尊敬（多用於祖父母）；現代日常對主管、老師、客人更常說 식사（食事）。',
  },
  {
    kind: 'noun',
    plain: ['나이'],
    honorific: ['연세'],
    meaning: '年齡／年紀',
    example: '할아버지 연세가 어떻게 되세요?',
    exampleGloss: '請問爺爺高壽？',
    note: '來自漢字「年歲」。對年紀相近的大人禮貌問年齡通常只用 나이가 어떻게 되세요?。',
  },
  {
    kind: 'noun',
    plain: ['이름'],
    honorific: ['성함'],
    meaning: '名字／姓名',
    example: '성함이 어떻게 되세요?',
    exampleGloss: '請問您貴姓大名？',
    note: '來自漢字「姓銜」。預約、訂位、櫃檯登記時幾乎天天會聽到。',
  },
  {
    kind: 'noun',
    plain: ['생일'],
    honorific: ['생신'],
    meaning: '生日',
    example: '어머니 생신 축하드려요!',
    exampleGloss: '祝媽媽生日快樂！',
    note: '來自漢字「生辰」。對長輩祝壽通常搭配 축하드려요（敬語祝賀）。',
  },
  {
    kind: 'noun',
    plain: ['집'],
    honorific: ['댁'],
    meaning: '家／府上',
    example: '부모님 댁에 다녀왔어요.',
    exampleGloss: '我剛回父母家一趟回來。',
    note: '來自漢字「宅」。也可指「那位（長輩）」的意思，例如 그 댁 따님（那家的千金）。',
  },

  // ---- particle (助詞替換)
  {
    kind: 'particle',
    plain: ['이', '가'],
    honorific: ['께서'],
    meaning: '主格助詞（…가/이）',
    example: '선생님께서 곧 오실 거예요.',
    exampleGloss: '老師馬上就會來了。',
    note: '口語裡對長輩常省略成 선생님 곧 오실 거예요 或用 선생님이…，但正式書面與敬重場合用 께서。',
  },
  {
    kind: 'particle',
    plain: ['에게', '한테'],
    honorific: ['께'],
    meaning: '對象助詞（給…／對…）',
    example: '부모님께 선물을 드렸어요.',
    exampleGloss: '送了禮物給父母。',
    note: '給朋友用 친구한테，給長輩或老師則一定要換成 께，動詞通常配 드리다／여쭈다。',
  },
];

export const SWITCH_PHRASES: SwitchPhrase[] = [
  {
    text: '우리 말 놓을까요?',
    gloss: '我們要不要換成講半語？',
    who: '同齡人／已聊熟的新朋友',
  },
  {
    text: '저희 나이가 같네요! 말 편하게 할까요?',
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
    body: '韓國服務業常為了過度客氣，把 -(으)시- 加在咖啡、尺寸、價格上面。文法上「咖啡」不是人，不能用 -(으)시-！聽得懂店員這樣說就好，自己說時不必跟著用。',
  },
  {
    id: 'gyesida-vs-isseusida',
    title: '2. 계시다 和 있으시다 搞混',
    wrong: '시간 계세요? / 질문 계세요?',
    right: '선생님 계세요? / 시간 있으세요?',
    body: '계시다 只用在「尊敬的人在不在某地」；如果是問長輩「有沒有時間、東西、問題」，因為主語是時間或東西（屬於長輩的事物），必須用 있으시다。',
  },
  {
    id: 'self-or-apjonbeop',
    title: '3. 對自己加 -(으)시-，或誤用舊式「壓尊法」',
    wrong: '제가 어제 가셨어요',
    right: '제가 어제 갔어요 / 과장님이 오셨습니다',
    body: '絕對不能對自己的動作加 -(으)시-。另外舊式教科書常講「壓尊法（압존법）」：跟爺爺說爸爸時不加 -(으)시-，在職場跟部長說課長也不加。但現代韓國國立國語院早已放寬：在職場對上司提到另一位同事／前輩，或對親友提到自己長輩時，直接講敬語反而更自然。',
  },
  {
    id: 'dangsin',
    title: '4. 把 당신 當成禮貌的「您」',
    wrong: '당신은 어디 가세요?',
    right: '선생님, 어디 가세요?（用稱謂或直接省略主語）',
    body: '課本翻譯常寫 당신 = 您，但在現實生活裡對陌生人喊 당신 很容易聽起來像在吵架挑釁（通常是夫妻互稱「親愛的」或吵架才用）。韓語禮貌稱呼要用職稱、關係稱謂（선생님、사장님、언니、이름+씨）或乾脆省略主語。',
  },
  {
    id: 'online-and-public',
    title: '5. 網路留言「초면에 반말」，或職場公開場合忘記切回敬語',
    body: '韓國網友之間只要不認識，留言一律用 해요체；直接留 반말 很容易被當成挑釁。另外在公司裡就算私下和前輩或同事講 반말，只要回到會議室、簡報或有外部客戶在場，通常都要切回敬語才專業。',
  },
];
