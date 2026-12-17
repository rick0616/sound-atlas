/**
 * Japanese keigo (敬語: 尊敬語・謙譲語・丁寧語・美化語) contrasted with Korean
 * speech levels & honorifics (반말 · 존댓말 · 높임법).
 *
 * Every clickable Japanese headword pairs clean written Japanese `text` with
 * hiragana-only `kana` so TTS and external dictionaries receive clean input and
 * `testKit` can verify every word and sentence.
 */

export interface JaWord {
  text: string;
  kana: string;
  gloss?: string;
}

export interface JaSentence {
  text: string;
  kana: string;
  gloss: string;
}

export interface KeigoType {
  id: 'sonkeigo' | 'kenjougo' | 'teineigo' | 'bikago';
  name: string;
  native: string;
  kana: string;
  target: string;
  summary: string;
  examples: JaWord[];
  koEquivalent: string;
  koCompare: string;
}

export type VerbCategory = 'both' | 'sonkeigo' | 'kenjougo';

export interface KeigoVerb {
  id: string;
  category: VerbCategory;
  meaning: string;
  plain: JaWord[];
  sonkeigo: JaWord[];
  kenjougo: JaWord[];
  koHonorific?: string[];
  koHumble?: string[];
  koPlain: string[];
  example: JaSentence;
  note?: string;
}

export interface KeigoFormula {
  id: string;
  kind: 'sonkeigo' | 'kenjougo';
  pattern: string;
  title: string;
  usage: string;
  examples: { base: JaWord; derived: JaWord; gloss: string }[];
  sentence: JaSentence;
  note?: string;
}

export interface LevelCompareRow {
  id: string;
  meaning: string;
  plain: { text: string; kana: string };
  teinei: { text: string; kana: string };
  sonkei: { text: string; kana: string };
  kenjou: { text: string; kana: string };
  koBanmal: string;
  koHaeyo: string;
  koFormalHonorific: string;
  koFormalSelf: string;
}

export interface KeigoScenario {
  id: string;
  label: string;
  who: string;
  recommended: string;
  koDiffers: boolean;
  koDiffTag?: string;
  why: string;
  examples: JaSentence[];
  koCompare: string;
  koExamples: { text: string; gloss: string }[];
  caution: string;
}

export interface KeigoPitfall {
  id: string;
  title: string;
  wrong?: string;
  right?: string;
  body: string;
}

export const KEIGO_TYPES: KeigoType[] = [
  {
    id: 'sonkeigo',
    name: '尊敬語',
    native: '尊敬語',
    kana: 'そんけいご',
    target: '抬高「對方／動作主角」',
    summary:
      '把對方、上司、老師或客人的動作、狀態或所屬事物抬高來表達敬意。絕對不能用在自己或己方（內）的動作上。',
    examples: [
      { text: 'いらっしゃる', kana: 'いらっしゃる', gloss: '在／來／去' },
      { text: 'おっしゃる', kana: 'おっしゃる', gloss: '說' },
      { text: 'ご覧になる', kana: 'ごらんになる', gloss: '看' },
    ],
    koEquivalent: '主體敬語 -(으)시-（계시다・드시다・말씀하시다）',
    koCompare:
      '對應韓語的「主體敬語」-(으)시- 與特殊動詞（계시다、드시다、주무시다、말씀하시다）。差別在於韓語只需加上詞尾 -(으)시- 就能套用幾乎所有動詞；日語除了套公式外，還有一整套必須記憶的特殊替換動詞。',
  },
  {
    id: 'kenjougo',
    name: '謙讓語（I／II）',
    native: '謙譲語',
    kana: 'けんじょうご',
    target: '壓低「自己／己方」的動作',
    summary:
      '日本文化審議會《敬語の指針》把謙讓語分成兩類：「謙讓語 I」壓低自己向對方做的動作（伺う、差し上げる、拝見する）來抬高對象；「謙讓語 II（丁重語）」則沒有特定高層對象，純粹用鄭重詞彙向聽者表禮貌（参る、申す、いたす、存じる，例如電車進站廣播）。',
    examples: [
      { text: '伺う', kana: 'うかがう', gloss: '拜訪／詢問（謙讓語 I）' },
      { text: '拝見する', kana: 'はいけんする', gloss: '拜讀／觀看（謙讓語 I）' },
      { text: '申す', kana: 'もうす', gloss: '叫做／說（謙讓語 II・丁重語）' },
    ],
    koEquivalent: '韓語幾乎沒有獨立系統（僅少數詞如 드리다・여쭈다・뵙다・모시다）',
    koCompare:
      '這是日韓敬語最大的差異！韓語只有極少數「客體謙讓」動詞（드리다 給、여쭈다 問、뵙다 見、모시다 接待），大多數日常動作（去、來、吃、看、做）沒有「降低自己」的專用語，對長輩說自己「要去」照樣用 가다（제가 가겠습니다）；日語卻必須另外換成謙讓動詞。',
  },
  {
    id: 'teineigo',
    name: '丁寧語',
    native: '丁寧語',
    kana: 'ていねいご',
    target: '對「聽者」維持禮貌距離',
    summary:
      '不論動作主角是誰（對方、自己或無生命事物），透過句尾「です」「ます」「ございます」對聽話對象表現禮貌。是現代日語最基本的禮貌骨架，能與尊敬語、謙讓語疊加使用（おっしゃいます、参ります）。',
    examples: [
      { text: '食べます', kana: 'たべます', gloss: '吃（丁寧語）' },
      { text: '静かです', kana: 'しずかです', gloss: '安靜（丁寧語）' },
      { text: 'ございます', kana: 'ございます', gloss: '有／是（鄭重丁寧語）' },
    ],
    koEquivalent: '對聽者語體 해요체（-아요/어요）・합쇼체（-(스)ㅂ니다）',
    koCompare:
      '概念幾乎完全平行！韓語的 해요체 與 합쇼체 同樣只看「聽者」決定句尾，就算主語是天氣或自己，對陌生人、客戶或主管說話一樣要加 -아요/어요 或 -(스)ㅂ니다，對應日語的句尾丁寧語。',
  },
  {
    id: 'bikago',
    name: '美化語',
    native: '美化語',
    kana: 'びかご',
    target: '修飾「事物名稱」讓用詞文雅',
    summary:
      '在名詞前加「お」（多接和語）或「ご」（多接漢語）讓說話顯得有教養，對自己吃喝的事物也能使用。注意區分：「お名前」「ご家族」指對方的事物屬於尊敬語；「お茶」「ご飯」「お菓子」純粹讓用語優雅才是美化語。',
    examples: [
      { text: 'お茶', kana: 'おちゃ', gloss: '茶' },
      { text: 'ご飯', kana: 'ごはん', gloss: '飯' },
      { text: 'お菓子', kana: 'おかし', gloss: '點心／零食' },
    ],
    koEquivalent: '韓語沒有美化語前綴（밥・차・돈 不加美化前綴）',
    koCompare:
      '韓語沒有美化語前綴！韓語對長輩的事物有敬語名詞替換（밥 → 진지/식사、집 → 댁、이름 → 성함、나이 → 연세），這點相當於日語尊敬名詞；但提到自己吃的飯、喝的茶或花錢時，韓語就只說 밥、차、돈，不會另外加前綴。',
  },
];

export const VERB_CATEGORY_LABEL: Record<VerbCategory, string> = {
  both: '尊敬・謙讓都有',
  sonkeigo: '只有尊敬語',
  kenjougo: '只有謙讓語',
};

export const KEIGO_VERBS: KeigoVerb[] = [
  {
    id: 'iru',
    category: 'both',
    meaning: '在（人）／有',
    plain: [{ text: 'いる', kana: 'いる' }],
    sonkeigo: [
      { text: 'いらっしゃる', kana: 'いらっしゃる' },
      { text: 'おいでになる', kana: 'おいでになる' },
    ],
    kenjougo: [{ text: 'おる', kana: 'おる' }],
    koHonorific: ['계시다', '있으시다'],
    koPlain: ['있다'],
    example: {
      text: '社長はいらっしゃいますか。',
      kana: 'しゃちょうはいらっしゃいますか。',
      gloss: '請問社長在嗎？',
    },
    note: '「おる」當謙讓語（丁重語）多說「おります」或「〜ております」；西日本方言平常用「おる」代替「いる」，與敬語無關。',
  },
  {
    id: 'iku',
    category: 'both',
    meaning: '去',
    plain: [{ text: '行く', kana: 'いく' }],
    sonkeigo: [
      { text: 'いらっしゃる', kana: 'いらっしゃる' },
      { text: 'おいでになる', kana: 'おいでになる' },
    ],
    kenjougo: [
      { text: '参る', kana: 'まいる' },
      { text: '伺う', kana: 'うかがう' },
    ],
    koHonorific: ['가시다'],
    koPlain: ['가다'],
    example: {
      text: '明日の午後にそちらへ伺います。',
      kana: 'あしたのごごにそちらへうかがいます。',
      gloss: '我明天下午過去拜訪您那邊。',
    },
    note: '前往「對方那裡」（有尊長對象）用「伺う」（謙讓語 I）；不指向特定高層對象（如「東京へ参ります」）用「参る」（謙讓語 II）。',
  },
  {
    id: 'kuru',
    category: 'both',
    meaning: '來',
    plain: [{ text: '来る', kana: 'くる' }],
    sonkeigo: [
      { text: 'いらっしゃる', kana: 'いらっしゃる' },
      { text: 'お越しになる', kana: 'おこしになる' },
      { text: 'お見えになる', kana: 'おみえになる' },
    ],
    kenjougo: [{ text: '参る', kana: 'まいる' }],
    koHonorific: ['오시다'],
    koPlain: ['오다'],
    example: {
      text: 'よくお越しになりました。',
      kana: 'よくおこしになりました。',
      gloss: '歡迎大駕光臨。（感謝您前來）',
    },
    note: '韓語沒有「來」的謙讓動詞，自己到場時說「제가 왔습니다／가겠습니다」；日語說自己過來則要用「参りました」。',
  },
  {
    id: 'iu',
    category: 'both',
    meaning: '說／講',
    plain: [{ text: '言う', kana: 'いう' }],
    sonkeigo: [{ text: 'おっしゃる', kana: 'おっしゃる' }],
    kenjougo: [
      { text: '申す', kana: 'もうす' },
      { text: '申し上げる', kana: 'もうしあげる' },
    ],
    koHonorific: ['말씀하시다'],
    koHumble: ['말씀드리다'],
    koPlain: ['말하다'],
    example: {
      text: '部長がおっしゃった通りです。',
      kana: 'ぶちょうがおっしゃったとおりです。',
      gloss: '正如部長所說。',
    },
    note: '少數日韓都具備尊敬／謙讓三分的動詞！「〜と申します」是自報姓名用丁重語；對上級進言或道謝則用「申し上げます」。',
  },
  {
    id: 'taberu-nomu',
    category: 'both',
    meaning: '吃／喝',
    plain: [
      { text: '食べる', kana: 'たべる' },
      { text: '飲む', kana: 'のむ' },
    ],
    sonkeigo: [{ text: '召し上がる', kana: 'めしあがる' }],
    kenjougo: [{ text: 'いただく', kana: 'いただく' }],
    koHonorific: ['드시다', '잡수시다'],
    koPlain: ['먹다', '마시다'],
    example: {
      text: 'どうぞ温かいうちに召し上がってください。',
      kana: 'どうぞあたたかいうちにめしあがってください。',
      gloss: '請趁熱享用。',
    },
    note: '「召し上がる」與韓語「드시다」一樣，吃與喝共用同一個尊敬詞。但韓語自己吃飯仍用「먹다」，日語則必須換成謙讓語「いただく」。',
  },
  {
    id: 'miru',
    category: 'both',
    meaning: '看／讀',
    plain: [{ text: '見る', kana: 'みる' }],
    sonkeigo: [{ text: 'ご覧になる', kana: 'ごらんになる' }],
    kenjougo: [{ text: '拝見する', kana: 'はいけんする' }],
    koHonorific: ['보시다'],
    koPlain: ['보다'],
    example: {
      text: 'いただいた資料を拝見いたしました。',
      kana: 'いただいたしりょうをはいけんいたしました。',
      gloss: '我已經拜讀了您給的資料。',
    },
    note: '請客人看商品或資料常說「ご覧ください」。「拝見する」只用於「自己看對方或他人的東西」，不能用於看自己的東西。',
  },
  {
    id: 'suru',
    category: 'both',
    meaning: '做',
    plain: [{ text: 'する', kana: 'する' }],
    sonkeigo: [{ text: 'なさる', kana: 'なさる' }],
    kenjougo: [{ text: 'いたす', kana: 'いたす' }],
    koHonorific: ['하시다'],
    koPlain: ['하다'],
    example: {
      text: '明日はどちらへ出張なさいますか。',
      kana: 'あしたはどちらへしゅっちょうなさいますか。',
      gloss: '請問您明天要去哪裡出差？',
    },
    note: '「する」的複合動詞（確認する → 確認なさる／確認いたす）也跟著變。接「ます」時是「なさいます」（不是 なさります）。',
  },
  {
    id: 'shiru',
    category: 'both',
    meaning: '知道／認識',
    plain: [{ text: '知る', kana: 'しる' }],
    sonkeigo: [{ text: 'ご存じだ', kana: 'ごぞんじだ' }],
    kenjougo: [
      { text: '存じる', kana: 'ぞんじる' },
      { text: '存じ上げる', kana: 'ぞんじあげる' },
    ],
    koHonorific: ['아시다'],
    koPlain: ['알다'],
    example: {
      text: 'はい、よく存じ上げております。',
      kana: 'はい、よくぞんじあげております。',
      gloss: '是的，我非常認識他／很清楚。',
    },
    note: '「ご存じですか」（您知道嗎）是狀態尊敬語，不說「ご存じしています」；「存じ上げる」多指認識某位人物，「存じる」指知道某件事。',
  },
  {
    id: 'kureru',
    category: 'sonkeigo',
    meaning: '給（對方 → 自己）',
    plain: [{ text: 'くれる', kana: 'くれる' }],
    sonkeigo: [{ text: 'くださる', kana: 'くださる' }],
    kenjougo: [],
    koHonorific: ['주시다'],
    koPlain: ['주다'],
    example: {
      text: '先生が丁寧な返事をくださいました。',
      kana: 'せんせいがていねいなへんじをくださいました。',
      gloss: '老師給了我詳細又有禮的回覆。',
    },
    note: '「くださる」的ます形是「くださいます」。接在動詞て形後表示對方為自己做某事：「教えてくださいました」（承蒙您教導）。',
  },
  {
    id: 'neru',
    category: 'sonkeigo',
    meaning: '睡覺／就寢',
    plain: [{ text: '寝る', kana: 'ねる' }],
    sonkeigo: [{ text: 'お休みになる', kana: 'おやすみになる' }],
    kenjougo: [],
    koHonorific: ['주무시다'],
    koPlain: ['자다'],
    example: {
      text: '先生はもうお休みになりました。',
      kana: 'せんせいはもうおやすみになりました。',
      gloss: '老師已經就寢了。',
    },
    note: '不用「お寝になる」，日語慣用「お休みになる」表達長輩就寢或休息，對應韓語的「주무시다」。',
  },
  {
    id: 'kiru',
    category: 'sonkeigo',
    meaning: '穿（衣）／戴',
    plain: [{ text: '着る', kana: 'きる' }],
    sonkeigo: [{ text: 'お召しになる', kana: 'おめしになる' }],
    kenjougo: [],
    koHonorific: ['입으시다'],
    koPlain: ['입다'],
    example: {
      text: 'お召しになっているコートが素敵ですね。',
      kana: 'おめしになっているこーとがすてきですね。',
      gloss: '您身上穿的外套真好看。',
    },
    note: '與「召し上がる」（吃）同源的「召す」演變而來。韓語只需在「입다」後加 -(으)시- 變成「입으시다」。',
  },
  {
    id: 'shinu',
    category: 'sonkeigo',
    meaning: '過世／去世',
    plain: [{ text: '死ぬ', kana: 'しぬ' }],
    sonkeigo: [{ text: 'お亡くなりになる', kana: 'おなくなりになる' }],
    kenjougo: [],
    koHonorific: ['돌아가시다'],
    koPlain: ['죽다'],
    example: {
      text: '昨年、恩師がお亡くなりになりました。',
      kana: 'さくねん、おんしがおなくなりになりました。',
      gloss: '去年恩師過世了。',
    },
    note: '與韓語避諱直說「죽다」、改用「돌아가시다」相同，日語說人過世通常改用「お亡くなりになる」或「亡くなる」。',
  },
  {
    id: 'ageru',
    category: 'kenjougo',
    meaning: '給（自己 → 對方）',
    plain: [{ text: 'あげる', kana: 'あげる' }],
    sonkeigo: [],
    kenjougo: [{ text: '差し上げる', kana: 'さしあげる' }],
    koHumble: ['드리다'],
    koPlain: ['주다'],
    example: {
      text: '先生にお礼の手紙を差し上げました。',
      kana: 'せんせいにおれいのてがみをさしあげました。',
      gloss: '我寫了感謝信給老師。',
    },
    note: '對上級直接說「〜て差し上げます」有時會帶施捨感（像「我幫你做」），商務上為對方服務通常改用「お〜いたします」。',
  },
  {
    id: 'morau',
    category: 'kenjougo',
    meaning: '收到／得到',
    plain: [{ text: 'もらう', kana: 'もらう' }],
    sonkeigo: [],
    kenjougo: [
      { text: 'いただく', kana: 'いただく' },
      { text: '頂戴する', kana: 'ちょうだいする' },
    ],
    koPlain: ['받다'],
    example: {
      text: 'お客様から温かいお言葉をいただきました。',
      kana: 'おきゃくさまからあたたかいおことばをいただきました。',
      gloss: '收到了顧客溫暖的鼓勵。',
    },
    note: '韓語沒有「받다」的謙讓動詞，會用助詞「께」（선생님께 받았습니다）或改從對方角度說「주시다」表敬；日語則要用「いただく」或更書面的「頂戴する」。',
  },
  {
    id: 'au',
    category: 'kenjougo',
    meaning: '見面／拜見',
    plain: [{ text: '会う', kana: 'あう' }],
    sonkeigo: [],
    kenjougo: [{ text: 'お目にかかる', kana: 'おめにかかる' }],
    koHumble: ['뵙다', '뵈다'],
    koPlain: ['만나다'],
    example: {
      text: '初めてお目にかかります。',
      kana: 'はじめておめにかかります。',
      gloss: '初次見面，幸會。',
    },
    note: '直接對應韓語的「뵙다／뵈다」（처음 뵙겠습니다）。注意這是自己「拜見對方」的謙讓語。',
  },
  {
    id: 'kiku',
    category: 'kenjougo',
    meaning: '詢問／聽取',
    plain: [
      { text: '聞く', kana: 'きく' },
      { text: '尋ねる', kana: 'たずねる' },
    ],
    sonkeigo: [],
    kenjougo: [
      { text: '伺う', kana: 'うかがう' },
      { text: '拝聴する', kana: 'はいちょうする' },
      { text: '承る', kana: 'うけたまわる' },
    ],
    koHumble: ['여쭤보다', '여쭈다'],
    koPlain: ['묻다', '듣다'],
    example: {
      text: '一つ伺ってもよろしいでしょうか。',
      kana: 'ひとつうかがってもよろしいでしょうか。',
      gloss: '請問可以向您請教一件事嗎？',
    },
    note: '向長輩或客戶發問用「伺う」（對應韓語 여쭤보다）；領受指示、預約或聽取要求常用「承る」。',
  },
  {
    id: 'miseru',
    category: 'kenjougo',
    meaning: '給…看／展示',
    plain: [{ text: '見せる', kana: 'みせる' }],
    sonkeigo: [],
    kenjougo: [{ text: 'お目にかける', kana: 'おめにかける' }],
    koHumble: ['보여 드리다'],
    koPlain: ['보여 주다'],
    example: {
      text: '新しい商品をお目にかけます。',
      kana: 'あたらしいしょうひんをおめにかけます。',
      gloss: '請讓我向您展示新商品。',
    },
    note: '「お目にかかる」是見面，「お目にかける」是把東西拿給對方看。韓語用「보여 주다」＋謙讓補助動詞「드리다」變成「보여 드리다」。',
  },
  {
    id: 'kariru',
    category: 'kenjougo',
    meaning: '借入',
    plain: [{ text: '借りる', kana: 'かりる' }],
    sonkeigo: [],
    kenjougo: [{ text: '拝借する', kana: 'はいしゃくする' }],
    koPlain: ['빌리다'],
    example: {
      text: 'お時間を少し拝借いたします。',
      kana: 'おじかんをすこしはいしゃくいたします。',
      gloss: '請容我借用您一點時間。',
    },
    note: '向客戶或長輩借用物品、場所或時間時用「拝借する」；日常簡單借用也可用一般公式「お借りする」。',
  },
];

export const KEIGO_FORMULAS: KeigoFormula[] = [
  {
    id: 'o-ni-naru',
    kind: 'sonkeigo',
    pattern: 'お ＋ 連用形 ＋ になる',
    title: '和語動詞尊敬語公式',
    usage:
      '最常用的尊敬語公式，把ます形去掉「ます」接在「お〜になる」之間。單音拍連用形（見る・着る・寝る）及「する」「来る」不套用此公式，要改用特殊敬語或 〜（ら）れる。',
    examples: [
      { base: { text: '読む', kana: 'よむ' }, derived: { text: 'お読みになる', kana: 'およみになる' }, gloss: '閱讀' },
      { base: { text: '待つ', kana: 'まつ' }, derived: { text: 'お待ちになる', kana: 'おまちになる' }, gloss: '等待' },
      { base: { text: '帰る', kana: 'かえる' }, derived: { text: 'お帰りになる', kana: 'おかえりになる' }, gloss: '回去' },
    ],
    sentence: {
      text: '先生はもうお帰りになりました。',
      kana: 'せんせいはもうおかえりになりました。',
      gloss: '老師已經回去了。',
    },
    note: '若要直接請對方動作，可換成「お＋連用形＋ください」（例如：お待ちください）。',
  },
  {
    id: 'o-suru',
    kind: 'kenjougo',
    pattern: 'お ＋ 連用形 ＋ する／いたす',
    title: '和語動詞謙讓語公式',
    usage:
      '壓低自己「面向對方做」的動作（謙讓語 I）。把「する」換成「いたす」語氣更謙恭，商務接待或客服常說「お〜いたします」。',
    examples: [
      { base: { text: '持つ', kana: 'もつ' }, derived: { text: 'お持ちする', kana: 'おもちする' }, gloss: '拿／代提' },
      { base: { text: '送る', kana: 'おくる' }, derived: { text: 'お送りする', kana: 'おおくりする' }, gloss: '寄送／護送' },
      { base: { text: '待つ', kana: 'まつ' }, derived: { text: 'お待ちする', kana: 'おまちする' }, gloss: '等候（對方）' },
    ],
    sentence: {
      text: 'お荷物をお持ちいたします。',
      kana: 'おにもつをおもちいたします。',
      gloss: '我來幫您拿行李。',
    },
    note: '對象必須涉及對方（幫對方拿、寄給對方）；純粹講自己的日常習慣（如自己吃飯、回家）不能用「お〜する」。',
  },
  {
    id: 'rareru',
    kind: 'sonkeigo',
    pattern: '〜（ら）れる',
    title: '尊敬助動詞公式（與受身同形）',
    usage:
      '活用方式與被動形相同：五段未然形＋れる、一段動詞＋られる、来る→来られる、する→される。敬意比「お〜になる」稍輕，新聞播報或對同事常用；要注意一段動詞會與可能形撞型。',
    examples: [
      { base: { text: '読む', kana: 'よむ' }, derived: { text: '読まれる', kana: 'よまれる' }, gloss: '閱讀' },
      { base: { text: '来る', kana: 'くる' }, derived: { text: '来られる', kana: 'こられる' }, gloss: '前來' },
      { base: { text: '参加する', kana: 'さんかする' }, derived: { text: '参加される', kana: 'さんかされる' }, gloss: '參加' },
    ],
    sentence: {
      text: '山本先生は来週の会議に参加されます。',
      kana: 'やまもとせんせいはらいしゅうのかいぎにさんかされます。',
      gloss: '山本老師將參加下週的會議。',
    },
    note: '特別小心不要在已經是特殊敬語的詞後面再加 〜（ら）れる（例如「おっしゃられる」是錯誤的二重敬語）。',
  },
  {
    id: 'go-ni-naru',
    kind: 'sonkeigo',
    pattern: 'ご ＋ 漢語 ＋ になる／なさる',
    title: '漢語（サ變）動詞尊敬語公式',
    usage:
      '「漢語動作名詞＋する」的三類動詞，在前面加「ご」（極少數例外用「お」：お電話、お食事、お仕事、お返事），後面改成「になる」或「なさる」。',
    examples: [
      { base: { text: '利用する', kana: 'りようする' }, derived: { text: 'ご利用になる', kana: 'ごりようになる' }, gloss: '使用' },
      { base: { text: '出席する', kana: 'しゅっせきする' }, derived: { text: 'ご出席になる', kana: 'ごしゅっせきになる' }, gloss: '出席' },
      { base: { text: '確認する', kana: 'かくにんする' }, derived: { text: 'ご確認になる', kana: 'ごかくにんになる' }, gloss: '確認' },
    ],
    sentence: {
      text: '本日の会にご出席になりますか。',
      kana: 'ほんじつのかいにごしゅっせきになりますか。',
      gloss: '請問您今天會出席會議嗎？',
    },
  },
  {
    id: 'go-suru',
    kind: 'kenjougo',
    pattern: 'ご ＋ 漢語 ＋ する／いたす',
    title: '漢語（サ變）動詞謙讓語公式',
    usage:
      '壓低自己向對方進行的漢語動作（通知、介紹、說明、聯絡）。前面加「ご」，把「する」換成「いたす」，最常用於商務書信與櫃檯接待。',
    examples: [
      { base: { text: '案内する', kana: 'あんないする' }, derived: { text: 'ご案内する', kana: 'ごあんないする' }, gloss: '帶路／介紹' },
      { base: { text: '連絡する', kana: 'れんらくする' }, derived: { text: 'ご連絡する', kana: 'ごれんらくする' }, gloss: '聯絡' },
      { base: { text: '説明する', kana: 'せつめいする' }, derived: { text: 'ご説明する', kana: 'ごせつめいする' }, gloss: '說明' },
    ],
    sentence: {
      text: '会場までご案内いたします。',
      kana: 'かいじょうまでごあんないいたします。',
      gloss: '我為您帶路前往會場。',
    },
  },
];

export const LEVEL_COMPARE: LevelCompareRow[] = [
  {
    id: 'look',
    meaning: '看資料',
    plain: { text: '資料を見る。', kana: 'しりょうをみる。' },
    teinei: { text: '資料を見ます。', kana: 'しりょうをみます。' },
    sonkei: { text: '資料をご覧になります。', kana: 'しりょうをごらんになります。' },
    kenjou: { text: '資料を拝見します。', kana: 'しりょうをはいけんします。' },
    koBanmal: '자료 봐.',
    koHaeyo: '자료 봐요.',
    koFormalHonorific: '자료를 보십니다.',
    koFormalSelf: '자료를 봅니다.',
  },
  {
    id: 'eat',
    meaning: '吃飯',
    plain: { text: 'ご飯を食べる。', kana: 'ごはんをたべる。' },
    teinei: { text: 'ご飯を食べます。', kana: 'ごはんをたべます。' },
    sonkei: { text: 'お食事を召し上がります。', kana: 'おしょくじをめしあがります。' },
    kenjou: { text: 'お食事をいただきます。', kana: 'おしょくじをいただきます。' },
    koBanmal: '밥 먹어.',
    koHaeyo: '밥 먹어요.',
    koFormalHonorific: '식사를 드십니다.',
    koFormalSelf: '밥을 먹습니다.',
  },
  {
    id: 'say',
    meaning: '那樣說',
    plain: { text: 'そう言う。', kana: 'そういう。' },
    teinei: { text: 'そう言います。', kana: 'そういいます。' },
    sonkei: { text: 'そうおっしゃいます。', kana: 'そうおっしゃいます。' },
    kenjou: { text: 'そう申し上げます。', kana: 'そうもうしあげます。' },
    koBanmal: '그렇게 말해.',
    koHaeyo: '그렇게 말해요.',
    koFormalHonorific: '그렇게 말씀하십니다.',
    koFormalSelf: '그렇게 말씀드립니다.',
  },
  {
    id: 'go',
    meaning: '明天去那邊',
    plain: { text: '明日そこへ行く。', kana: 'あしたそこへいく。' },
    teinei: { text: '明日そこへ行きます。', kana: 'あしたそこへいきます。' },
    sonkei: { text: '明日そちらへいらっしゃいます。', kana: 'あしたそちらへいらっしゃいます。' },
    kenjou: { text: '明日そちらへ伺います。', kana: 'あしたそちらへうかがいます。' },
    koBanmal: '내일 거기 가.',
    koHaeyo: '내일 거기 가요.',
    koFormalHonorific: '내일 그쪽으로 가십니다.',
    koFormalSelf: '내일 그쪽으로 가겠습니다.',
  },
  {
    id: 'stay',
    meaning: '在辦公室',
    plain: { text: '事務所にいる。', kana: 'じむしょにいる。' },
    teinei: { text: '事務所にいます。', kana: 'じむしょにいます。' },
    sonkei: { text: '事務所にいらっしゃいます。', kana: 'じむしょにいらっしゃいます。' },
    kenjou: { text: '事務所におります。', kana: 'じむしょにおります。' },
    koBanmal: '사무실에 있어.',
    koHaeyo: '사무실에 있어요.',
    koFormalHonorific: '사무실에 계십니다.',
    koFormalSelf: '사무실에 있습니다.',
  },
  {
    id: 'know',
    meaning: '知道那位老師',
    plain: { text: 'その先生を知っている。', kana: 'そのせんせいをしっている。' },
    teinei: { text: 'その先生を知っています。', kana: 'そのせんせいをしっています。' },
    sonkei: { text: 'その先生をご存じです。', kana: 'そのせんせいをごぞんじです。' },
    kenjou: { text: 'その先生を存じ上げております。', kana: 'そのせんせいをぞんじあげております。' },
    koBanmal: '그 선생님 알아.',
    koHaeyo: '그 선생님 알아요.',
    koFormalHonorific: '그 선생님을 아십니다.',
    koFormalSelf: '그 선생님을 알고 있습니다.',
  },
  {
    id: 'wait',
    meaning: '在這裡等',
    plain: { text: 'ここで待つ。', kana: 'ここでまつ。' },
    teinei: { text: 'ここで待ちます。', kana: 'ここでまちます。' },
    sonkei: { text: 'こちらでお待ちになります。', kana: 'こちらでおまちになります。' },
    kenjou: { text: 'こちらでお待ちしております。', kana: 'こちらでおまちしております。' },
    koBanmal: '여기서 기다려.',
    koHaeyo: '여기서 기다려요.',
    koFormalHonorific: '이쪽에서 기다리십니다.',
    koFormalSelf: '이쪽에서 기다리겠습니다.',
  },
];

export const SCENARIOS: KeigoScenario[] = [
  {
    id: 'boss-to-client',
    label: '對客戶提自己的上司',
    who: '在外部客戶或廠商面前，談到自己公司的社長、部長或課長',
    recommended: '丁寧語＋謙讓語（不加尊敬語・不加さん）',
    koDiffers: true,
    koDiffTag: '日韓不同：內外原則',
    why: '日語嚴格區分「內（ウチ）」與「外（ソト）」。對外部客戶說話時，自己公司的社長、部長都屬於「己方（內）」，因此不能對自家上司用尊敬語（不可說 いらっしゃる、おっしゃる），姓氏後也不加「さん」或「様」，動詞改用謙讓語或一般丁寧語。',
    examples: [
      {
        text: '部長の田中はただいま席を外しております。',
        kana: 'ぶちょうのたなかはただいませきをはずしております。',
        gloss: '我們部長田中現在正好不在位子上。',
      },
      {
        text: '社長の佐藤から後ほどお電話いたします。',
        kana: 'しゃちょうのさとうからのちほどおでんわいたします。',
        gloss: '稍後將由我們社長佐藤致電給您。',
      },
    ],
    koCompare:
      '韓語的習慣恰好相反！韓國國立國語院《標準語言禮節》（2011）建議職場不用舊式「壓尊法（압존법）」；實務上對客戶提到自己公司的課長或社長，一般也照樣加尊稱 -님 與主體敬語 -(으)시-（例如 과장님께서、사장님께서），不像日語那樣降格。',
    koExamples: [
      { text: '김 부장님께서는 지금 잠깐 자리를 비우셨습니다.', gloss: '金部長現在暫時不在位子上。（對客戶仍加 -님 與 -시-）' },
      { text: '저희 사장님께서 오후에 다시 연락드리겠습니다.', gloss: '我們社長下午會再與您聯繫。' },
    ],
    caution: '日語對客戶若誤說「田中社長はいらっしゃいません」，等於把自家老闆抬高於客戶之上；但轉回公司內部對田中社長本人說話時，仍要立刻切回尊敬語。',
  },
  {
    id: 'family-to-outsider',
    label: '對外人提到自己的家人',
    who: '跟老師、鄰居、朋友或同事談到自己的爸爸、媽媽或兄姊',
    recommended: '謙稱家族詞（父・母）＋ 丁寧語',
    koDiffers: true,
    koDiffTag: '日韓不同：對外提家人',
    why: '和公司一樣，自己的家人對外人屬於「內」。跟外人說話（尤其是正式場合）時不宜稱自己的父母為「お父さん」「お母さん」，要換成謙稱的「父（ちち）」「母（はは）」「兄（あに）」「姉（あね）」，動作也不能用尊敬語（不說 母がいらっしゃいます）。',
    examples: [
      {
        text: '父は先週、京都へ出張しました。',
        kana: 'ちちはせんしゅう、きょうとへしゅっちょうしました。',
        gloss: '我爸爸上週去京都出差了。',
      },
      {
        text: '母が先生によろしくと申しておりました。',
        kana: 'ははがせんせいによろしくともうしておりました。',
        gloss: '家母託我向老師問好。（對老師用謙讓語 申す）',
      },
    ],
    koCompare:
      '韓語對外人（老師、朋友或同事）提到自己父母時，雖然「我媽」會說成 저희 어머니，但描述父母的動作依然可用主體敬語 -(으)시-（오셨어요、말씀하셨어요）。只有對祖父母提到父母時，舊式 압존법 才曾主張不加敬語，現代規範也改為可加可不加。',
    koExamples: [
      { text: '저희 어머니께서 선생님께 안부 전해 달라고 하셨어요.', gloss: '我媽媽託我向老師問候。（對外人提到媽媽仍用 께서 與 -시-）' },
      { text: '아버지는 지난주에 출장 가셨습니다.', gloss: '我爸爸上週出差去了。' },
    ],
    caution: '此規則只適用於「對外人談起自家親人」；對別人的父母要反過來加上敬稱「お父様」「お母様」並使用尊敬語。',
  },
  {
    id: 'talking-to-parents',
    label: '在家跟父母・祖父母說話',
    who: '在家庭內部，晚輩直接跟爸爸媽媽、爺爺奶奶對話',
    recommended: '普通形（タメ口），不用です・ます',
    koDiffers: true,
    koDiffTag: '日韓不同：家庭對話',
    why: '現代日本家庭幾乎不分長幼都講普通形（タメ口）。對親生父母或祖父母說「お母さん、ご飯を食べましたか」，反而會讓家人覺得生疏見外，甚至像在發脾氣。',
    examples: [
      {
        text: 'お母さん、今日のご飯は何。',
        kana: 'おかあさん、きょうのごはんはなに。',
        gloss: '媽，今天晚餐吃什麼？',
      },
      {
        text: 'おじいちゃん、もうすぐ出かけるよ。',
        kana: 'おじいちゃん、もうすぐでかけるよ。',
        gloss: '爺爺，差不多要出門囉。',
      },
    ],
    koCompare:
      '韓國雖然也有許多家庭講 반말，但仍有不少子女從小習慣對父母說 해요체（禮貌口語）；對祖父母則通常使用 해요체 並搭配 진지・잡수시다・주무시다 等敬語詞彙。',
    koExamples: [
      { text: '엄마, 오늘 저녁 뭐예요?', gloss: '媽，今天晚餐吃什麼？（許多韓國家長習慣孩子說 해요체）' },
      { text: '할아버지, 진지 잡수셨어요?', gloss: '爺爺，您吃過飯了嗎？（對祖父母常用敬語詞彙）' },
    ],
    caution: '例外是「配偶的父母」（公婆・岳父母），對他們在日語仍屬於準長輩，通常維持丁寧語（です・ます），再視親近程度酌加尊敬語。',
  },
  {
    id: 'age-vs-seniority',
    label: '比自己年長的同期同事',
    who: '同一年進公司（同期）或同屆入學，但對方實際年齡比自己大幾歲',
    recommended: '先用丁寧語，熟了依關係換普通形（不因年齡算前輩）',
    koDiffers: true,
    koDiffTag: '日韓不同：資歷 vs 年齡',
    why: '日本職場與社團敬語的關鍵軸是「進入組織的先後（先輩・後輩）」與「同期關係」，而不是絕對年齡。同一年進公司的同期，即使對方年紀大兩三歲，彼此往往對等相稱、熟悉後講普通形；相反地，早一年進公司的前輩就算年齡較小，依然要講敬語。',
    examples: [
      {
        text: '同期だから、敬語は使わなくていいよ。',
        kana: 'どうきだから、けいごはつかわなくていいよ。',
        gloss: '我們是同期，不用講敬語沒關係喔。',
      },
      {
        text: '来週のミーティング、何時からだっけ。',
        kana: 'らいしゅうのみーてぃんぐ、なんじからだっけ。',
        gloss: '下週的會議是幾點開始來著？',
      },
    ],
    koCompare:
      '韓語極度重視「出生年份（나이 서열）」。就算同期進公司或同系同學，只要對方年紀比較大，晚輩通常仍稱呼 형／누나／오빠／언니 或職場稱謂並維持 해요체，幾乎不會在沒徵得同意前直接對年長同期講 반말。',
    koExamples: [
      { text: '동기라도 형이니까 편하게 말 못 놓겠어요.', gloss: '雖然是同期，但因為是哥哥，沒辦法隨便講半語。' },
      { text: '선배님, 이 부분 다시 확인해 주실 수 있을까요?', gloss: '前輩，這部分可以麻煩您再確認一下嗎？' },
    ],
    caution: '不確定對方是否介意時先維持「です・ます」最保險；就算私下說好不用敬語，在公開會議或客戶面前仍要切回丁寧語。',
  },
  {
    id: 'part-time-customer',
    label: '打工・服務業對客人',
    who: '便利商店、餐廳、飯店或櫃檯店員面對顧客',
    recommended: '丁寧語（ございます）＋ 謙讓語（いたす・伺う）＋ 尊敬語',
    koDiffers: false,
    why: '服務業對顧客必須使用標準接客敬語：壓低己方動作（お持ちいたします、確認いたします）、抬高客人動作（お召し上がりになりますか），句子常以「ございます」「〜でしょうか」收尾。',
    examples: [
      {
        text: '店内でお召し上がりになりますか。',
        kana: 'てんないでおめしあがりになりますか。',
        gloss: '請問您要內用嗎？',
      },
      {
        text: '少々お待ちくださいませ。',
        kana: 'しょうしょうおまちくださいませ。',
        gloss: '請稍候一下。',
      },
    ],
    koCompare:
      '與韓語服務業大致相同，對顧客多用高規格的 합쇼체（-(스)ㅂ니다 / -(스)ㅂ니까，也常混用親切的 해요체），並搭配敬語詞彙與客體謙讓（드리다、확인해 드리겠습니다、잠시만 기다려 주십시오）。',
    koExamples: [
      { text: '매장에서 드시고 가시겠습니까?', gloss: '請問您要在店內享用嗎？' },
      { text: '잠시만 기다려 주십시오.', gloss: '請稍等一下。' },
    ],
    caution: '打工時最容易脫口而出「〜になります」「よろしかったでしょうか」等「打工敬語」，記熟正確版本（〜でございます、よろしいでしょうか）能大幅提升專業度。',
  },
  {
    id: 'teacher-professor',
    label: '對老師・大學教授',
    who: '學校老師、指導教授、補習班老師',
    recommended: '丁寧語 ＋ 適度尊敬語／謙讓語',
    koDiffers: false,
    why: '老師屬於明確的「目上（上級・長輩）」。對話保持「です・ます」，提到老師的動作時用尊敬語（おっしゃる、いらっしゃる），自己請教或繳作業則用謙讓語（伺う、提出いたします）。',
    examples: [
      {
        text: '先生、レポートを提出いたしました。',
        kana: 'せんせい、れぽーとをていしゅついたしました。',
        gloss: '老師，我已經把報告交出去了。',
      },
      {
        text: '来週の授業は休講になりますか。',
        kana: 'らいしゅうのじゅぎょうはきゅうこうになりますか。',
        gloss: '請問下週的課會停課嗎？',
      },
    ],
    koCompare:
      '韓語對老師、教授同樣保持敬語（口語用 해요체、書信與報告常配 합쇼체），發問用 여쭤보다，提到老師的動作加 -(으)시- 或使用 말씀하시다、계시다。',
    koExamples: [
      { text: '교수님, 과제 제출했습니다.', gloss: '教授，作業我交出去了。' },
      { text: '선생님께 하나만 여쭤봐도 될까요?', gloss: '請問可以向老師請教一件事嗎？' },
    ],
    caution: '寫 Email 給日本教授時，稱呼要寫「〇〇先生」而不是「〇〇様」，主旨與結尾語氣要比日常口語更鄭重。',
  },
  {
    id: 'friends-parent',
    label: '去朋友家・對朋友的父母',
    who: '拜訪朋友家時，跟朋友的爸爸媽媽打招呼或聊天',
    recommended: '丁寧語 ＋ 基本敬語表現（不需過度商業化）',
    koDiffers: false,
    why: '朋友的父母不是自己家人，屬於「外」的長輩。進門說「お邪魔します」，離開說「お邪魔しました」，吃點心說「いただきます」，對話保持丁寧語即可，過度堆砌商務謙讓語反而顯得生硬。',
    examples: [
      {
        text: 'お邪魔します。今日はありがとうございます。',
        kana: 'おじゃまします。きょうはありがとうございます。',
        gloss: '打擾了，今天謝謝您的招待。',
      },
      {
        text: 'このケーキ、とてもおいしいです。',
        kana: 'このけーき、とてもおいしいです。',
        gloss: '這個蛋糕真的很好吃。',
      },
    ],
    koCompare:
      '韓語拜訪朋友家也完全一致：對朋友本人講 반말，轉頭對朋友的父母立刻切回 해요체，並對長輩稱呼與動作加上敬語（어머님、아버님、드시다）。',
    koExamples: [
      { text: '어머님, 안녕하세요. 오늘 초대해 주셔서 감사합니다.', gloss: '伯母您好，謝謝您今天的邀請。' },
      { text: '정말 맛있게 잘 먹었습니다.', gloss: '真的很好吃，謝謝款待。' },
    ],
    caution: '當著朋友父母的面跟朋友講普通形沒問題，但談到自己父母時記得仍要用謙稱「父・母」。',
  },
  {
    id: 'business-phone',
    label: '商業電話應答',
    who: '在公司接聽外部客戶、合作夥伴的來電或致電洽公',
    recommended: '定型商務敬語（ございます・おります・申します）',
    koDiffers: false,
    why: '電話裡看不到臉部表情，因此日語電話敬語特別講究固定套句：自報家門用丁重語「〜と申します」，轉接與請對方等候用「お繋ぎいたします」「少々お待ちくださいませ」，同時嚴守內外原則。',
    examples: [
      {
        text: 'いつもお世話になっております。株式会社青空の鈴木と申します。',
        kana: 'いつもおせわになっております。かぶしきがいしゃあおぞらのすずきともうします。',
        gloss: '承蒙您一直以來的照顧。我是青空株式會社的鈴木。',
      },
      {
        text: '恐れ入りますが、もう一度お名前を伺ってもよろしいでしょうか。',
        kana: 'おそれいりますが、もういちどおなまえをうかがってもよろしいでしょうか。',
        gloss: '不好意思，請問可以再請教一次您的大名嗎？',
      },
    ],
    koCompare:
      '韓語商業電話也高度定型化，通常以「감사합니다. ○○회사 ○○○입니다.」接聽，全程使用 합쇼체 並搭配 성함（大名）、연락처（聯絡方式）等敬語名詞，差別只在轉述自家主管時韓語仍要加 -님 與 -(으)시-。',
    koExamples: [
      { text: '감사합니다. 하늘상사 김민지입니다.', gloss: '您好（謝謝來電），這裡是天空商事金敏智。' },
      { text: '실례지만 성함이 어떻게 되십니까?', gloss: '不好意思，請問您貴姓大名？' },
    ],
    caution: '稱呼對方公司用「御社（口語）」或「貴社（書面）」，稱自己公司一律降稱為「弊社」。',
  },
  {
    id: 'boss-internal',
    label: '公司內部對直屬上司',
    who: '在公司內部直接向課長、部長報告或請示',
    recommended: '丁寧語 ＋ 基本尊敬語・謙讓語',
    koDiffers: false,
    why: '在公司內部直接面對上司時，上司就是「目上（上級）」，稱呼時直接叫「職稱（部長、課長）」即可（職稱本身含敬意，不疊加「さん」），請示與回報搭配尊敬語・謙讓語。',
    examples: [
      {
        text: '部長、資料をご確認いただけますでしょうか。',
        kana: 'ぶちょう、しりょうをごかくにんいただけますでしょうか。',
        gloss: '部長，這份資料方便請您確認一下嗎？',
      },
      {
        text: '承知いたしました。すぐに対応いたします。',
        kana: 'しょうちいたしました。すぐにたいおういたします。',
        gloss: '我知道了，我立刻處理。',
      },
    ],
    koCompare:
      '韓語對直屬上司同樣稱呼職稱加 -님（부장님、과장님），日常討論用 해요체，正式報告與領命則切到 합쇼체（알겠습니다、검토 부탁드립니다）。',
    koExamples: [
      { text: '부장님, 이 자료 검토 부탁드립니다.', gloss: '部長，麻煩您審閱這份資料。' },
      { text: '알겠습니다. 바로 확인해서 말씀드리겠습니다.', gloss: '好的，我馬上確認後向您報告。' },
    ],
    caution: '對上司絕對不要回答「了解しました」（語氣偏向平輩或上對下），請改說「承知いたしました」或「かしこまりました」。',
  },
  {
    id: 'first-time-stranger',
    label: '初見面的成年人・路人・店員',
    who: '在路上問路、咖啡廳點餐、剛認識的新朋友或網友',
    recommended: '丁寧語（です・ます），不需過度謙讓語',
    koDiffers: false,
    why: '面對陌生人、店員或剛認識的成年人，使用清楚自然的「です・ます」就非常得體了。問路或點餐前加一句緩衝詞「すみません」，親切又禮貌，硬套過度鄭重的商業敬語反而會產生距離感。',
    examples: [
      {
        text: 'すみません、駅はどちらですか。',
        kana: 'すみません、えきはどちらですか。',
        gloss: '不好意思，請問車站在哪一邊？',
      },
      {
        text: 'ホットコーヒーを一つお願いします。',
        kana: 'ほっとこーひーをひとつおねがいします。',
        gloss: '請給我一杯熱咖啡。',
      },
    ],
    koCompare:
      '與韓語的 해요체 預設規則幾乎完全相同！只要對象是不認識的成年人或店員，都從 해요체 起手，句首加「저기요」（不好意思）或「실례지만」（冒昧請問）。',
    koExamples: [
      { text: '저기요, 역이 어느 쪽이에요?', gloss: '不好意思，請問車站在哪一邊？' },
      { text: '따뜻한 아메리카노 한 잔 주세요.', gloss: '請給我一杯熱美式咖啡。' },
    ],
    caution: '就算自己年齡比店員大，也不要用命令式或普通形點餐；在網路留言區對陌生網友發文也一樣要維持丁寧語。',
  },
];

export const PITFALLS: KeigoPitfall[] = [
  {
    id: 'double-keigo',
    title: '1. 二重敬語（重複疊加兩個同類型敬語）',
    wrong: 'おっしゃられる ／ ご覧になられる ／ お帰りになられる',
    right: 'おっしゃる ／ ご覧になる ／ お帰りになる',
    body: '「おっしゃる」「ご覧になる」「お帰りになる」本身就已經是尊敬語，後面再硬加尊敬助動詞「〜（ら）れる」就變成二重敬語，屬於文法錯誤。同理，「お伺いする」本來也是「伺う」＋「お〜する」的謙讓重疊。（不過「お召し上がりになる」「お伺いする」「お伺いいたす」已經習慣定著，文化審議會《敬語の指針》視為可以接受的例外。）',
  },
  {
    id: 'baito-ninarimasu',
    title: '2. 打工敬語①：「〜になります」「〜のほうになります」',
    wrong: 'こちら、コーヒーになります ／ お会計のほうになります',
    right: 'こちら、コーヒーでございます ／ お会計でございます',
    body: '便利商店或餐廳打工很常聽到把「です」換成「〜になります」，還加上多餘的「〜のほう」（方向）。「なる」原意是「變成（狀態變化）」，咖啡不會「變成」咖啡；「のほう」只該用在比較或指方向時。端上餐點與結帳請改用「でございます」。',
  },
  {
    id: 'baito-past-kara',
    title: '3. 打工敬語②：「よろしかったでしょうか」「一万円からお預かりします」',
    wrong: 'ご注文は以上でよろしかったでしょうか ／ 一万円からお預かりします',
    right: 'ご注文は以上でよろしいでしょうか ／ 一万円お預かりします',
    body: '向客人確認「現在」點餐內容時，不需要用過去式「よろしかった」（聽起來像「剛剛本來可以嗎」），改用現在式「よろしいでしょうか」才自然。收銀說「一万円から」多出不必要的起點助詞「から」，直接說「一万円お預かりします」即可（金額剛好時說「ちょうどいただきます」）。',
  },
  {
    id: 'sasete-itadaku',
    title: '4. 「させていただく」過度使用與「さ入れ言葉」',
    wrong: '本日お休みさせていただきます ／ 読まさせていただきます',
    right: '本日お休みをいただきます ／ 読ませていただきます',
    body: '「〜させていただく」原本必須同時符合「獲得對方許可」與「自己因此受惠」兩個條件。沒有經過許可或單純交代自家動向（例如店休、自我介紹），連發「させていただく」容易顯得冗長做作，改用「〜いたします」更俐落。另外，五段動詞的使役形本來是「読ませる」「休ませる」，多插一個「さ」說成「読まさせていただきます」「休まさせていただきます」，稱為「さ入れ言葉」，同樣是常見語病。',
  },
  {
    id: 'boss-taboo',
    title: '5. 對上司誤用「ご苦労様」「了解しました」「なるほど」',
    wrong: '部長、ご苦労様でした ／ 了解しました ／ なるほどですね',
    right: '部長、お疲れ様でした ／ 承知いたしました ／ おっしゃる通りです',
    body: '「ご苦労様」是上對下的慰勞語，對前輩、上司或客戶應改說「お疲れ様でした」。「了解しました」偏向平輩間確認訊息，對上級應改為「承知いたしました」或「かしこまりました」。「なるほど」帶有從高處評斷「你說得有道理」的語感，附和長輩時改用「おっしゃる通りです」最得體。',
  },
];
