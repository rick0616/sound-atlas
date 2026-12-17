import { toHiragana } from '../kana';

export interface LoanwordRuleExample {
  text: string;
  kana: string;
  en: string;
  gloss: string;
}

export interface LoanwordRule {
  id: string;
  title: string;
  cue: string;
  result: string;
  note: string;
  examples: LoanwordRuleExample[];
}

export interface AbbreviationItem {
  id: string;
  text: string;
  kana: string;
  full: string;
  fullKana: string;
  en: string;
  gloss: string;
  ko: string;
  note: string;
}

export type WaseiCategory = 'work' | 'daily' | 'fashion' | 'food' | 'meaning';

export interface WaseiItem {
  id: string;
  text: string;
  kana: string;
  category: WaseiCategory;
  gloss: string;
  looksLike: string;
  actual: string;
  ko?: string;
  koSame: boolean;
  note: string;
}

export interface RuleQuizItem extends LoanwordRuleExample {
  ruleId: string;
  ruleTitle: string;
  cue: string;
  result: string;
  ruleNote: string;
}

const ex = (text: string, en: string, gloss: string): LoanwordRuleExample => ({
  text,
  kana: toHiragana(text),
  en,
  gloss,
});

export const LOANWORD_RULES: LoanwordRule[] = [
  {
    id: 'vowel-u',
    title: '子音後補母音（預設）',
    cue: '子音結尾・子音連綴（預設）',
    result: '補 ウ段（-u）',
    note: '日語除了撥音「ン」以外沒有單獨的子音，因此英語的閉音節與子音連綴預設在後面補上最弱的母音 u（ウ段）；只有 t／d 補 o、ch／j 補 i。',
    examples: [
      ex('ミルク', 'milk', '牛奶'),
      ex('デスク', 'desk', '書桌'),
      ex('クラス', 'class', '班級；課程'),
      ex('グループ', 'group', '團體；群組'),
      ex('グラス', 'glass', '玻璃杯'),
    ],
  },
  {
    id: 'vowel-to-do',
    title: 't／d 後補 o',
    cue: '子音 t／d 結尾或連綴',
    result: 'ト／ド（補 o）',
    note: '日語固有假名沒有純粹的 tu／du（ツ是 tsu、ヅ是 zu），所以英語的 t 和 d 後面一律補 o 寫成 ト／ド；而破擦音 ch／j 則習慣補 i（如 ランチ、ページ）。',
    examples: [
      ex('テスト', 'test', '測驗；考試'),
      ex('ベッド', 'bed', '床'),
      ex('カード', 'card', '卡片'),
      ex('ヒント', 'hint', '提示'),
      ex('コート', 'coat', '外套'),
    ],
  },
  {
    id: 'long-r',
    title: '詞尾 -er／-or／-ar 變長音',
    cue: '-er／-or／-ar',
    result: 'ー（長音）',
    note: '日語主要仿照不捲舌的英式發音，把詞尾的 -er／-or／-ar 轉成「ア段＋長音符號 ー」；部分電腦或技術詞在業界規格裡也會省略詞尾長音（如 コンピュータ）。',
    examples: [
      ex('コンピューター', 'computer', '電腦'),
      ex('エレベーター', 'elevator', '電梯'),
      ex('カレンダー', 'calendar', '月曆；日曆'),
      ex('ドクター', 'doctor', '醫師；博士'),
      ex('ハンバーガー', 'hamburger', '漢堡'),
    ],
  },
  {
    id: 'sokuon',
    title: '短母音＋塞音／雙子音變促音',
    cue: '短母音後的雙子音或單塞音',
    result: 'ッ（促音）',
    note: '英語短母音緊接 p／t／k／f 等子音時，片假名會加「ッ」重現急促停頓；外來語甚至允許濁音前的促音（如 バッグ、ベッド），這在固有詞與漢語詞裡幾乎不會出現。',
    examples: [
      ex('バッグ', 'bag', '包包；袋子'),
      ex('キック', 'kick', '踢'),
      ex('サッカー', 'soccer', '足球'),
      ex('カップ', 'cup', '杯子'),
      ex('スタッフ', 'staff', '工作人員'),
    ],
  },
  {
    id: 'th-sound',
    title: 'th 轉サ行／ザ行',
    cue: 'th（無聲 [θ]／有聲 [ð]）',
    result: 'サ行／ザ行',
    note: '日語沒有咬舌的齒擦音 [θ] 與 [ð]，因此無聲 th 對應到サ行（think → シンク、thank → サンク），有聲 th 則對應到ザ行（mother → マザー）。',
    examples: [
      ex('サンキュー', 'thank you', '謝謝'),
      ex('メソッド', 'method', '方法'),
      ex('バスルーム', 'bathroom', '浴室'),
      ex('リズム', 'rhythm', '節奏'),
      ex('レザー', 'leather', '皮革'),
    ],
  },
  {
    id: 'v-to-b',
    title: 'v 併入バ行',
    cue: 'v（[v]）',
    result: 'バ行（偶作 ヴァ行）',
    note: '傳統日語沒有唇齒濁擦音 [v]，外來語多半併入雙唇的バ行；部分現代譯名會用「ヴァ・ヴィ・ヴ・ヴェ・ヴォ」強調原音，但日常口語仍常唸成バ行。',
    examples: [
      ex('ビデオ', 'video', '影片；錄影帶'),
      ex('ビタミン', 'vitamin', '維生素；維他命'),
      ex('バイオリン', 'violin', '小提琴'),
      ex('サービス', 'service', '服務；招待'),
      ex('ビザ', 'visa', '簽證'),
    ],
  },
  {
    id: 'l-r-to-ra',
    title: 'l 與 r 併入ラ行',
    cue: 'l 與 r（詞首・母音間・詞尾 -l）',
    result: 'ラ行（ラ リ ル レ ロ）',
    note: '日語不區分英語的 l 與 r，全部寫成ラ行，詞尾的 -l 則補 u 變成 ル；因此 light 和 right、glass 和 grass 在片假名裡往往完全同音。',
    examples: [
      ex('ラジオ', 'radio', '收音機；廣播'),
      ex('レモン', 'lemon', '檸檬'),
      ex('ルール', 'rule', '規則'),
      ex('ホテル', 'hotel', '飯店；旅館'),
      ex('カメラ', 'camera', '相機'),
    ],
  },
  {
    id: 'f-to-fu',
    title: 'f 用フ系小母音',
    cue: 'f（[f]）',
    result: 'ファ・フィ・フ・フェ・フォ',
    note: '現代外來語利用「フ＋小母音（ァィェォ）」拼出 f 開頭音節；不過較早期借入的詞（像 コーヒー coffee）仍保留舊習慣，用ハ行拼寫。',
    examples: [
      ex('ファン', 'fan', '粉絲；（機器的）風扇'),
      ex('フィルム', 'film', '底片；膠片；薄膜'),
      ex('ファイル', 'file', '檔案；資料夾'),
      ex('カフェ', 'cafe', '咖啡廳'),
      ex('フォーク', 'fork', '叉子'),
    ],
  },
  {
    id: 'ng-ending',
    title: '-ng 補成ング',
    cue: '-ng（含動名詞 -ing）',
    result: 'ング',
    note: '英語詞尾的 -ng 在日語不會只寫成「ン」，而是固定在後面補上「グ」寫成 ング（發音帶出 [ŋɡɯ] 感），看到 -ング 幾乎就能還原成 -ng。',
    examples: [
      ex('ショッピング', 'shopping', '購物'),
      ex('ジョギング', 'jogging', '慢跑'),
      ex('タイミング', 'timing', '時機'),
      ex('ミーティング', 'meeting', '會議'),
      ex('トレーニング', 'training', '訓練；健身'),
    ],
  },
  {
    id: 'tion-ending',
    title: '-tion／-sion 變ション',
    cue: '-tion／-sion',
    result: 'ション（有聲作 ジョン）',
    note: '英語名詞字尾 -tion（[ʃən]）固定轉寫為「ション」；若原音是有聲的 [ʒən]（如 version、television），則寫成濁音「ジョン」。',
    examples: [
      ex('ステーション', 'station', '車站；電台'),
      ex('オプション', 'option', '選項'),
      ex('アクション', 'action', '動作；行動'),
      ex('コミュニケーション', 'communication', '溝通；交流'),
      ex('バージョン', 'version', '版本'),
    ],
  },
  {
    id: 'ture-ending',
    title: '-ture 變チャー',
    cue: '-ture',
    result: 'チャー',
    note: '英語字尾 -ture（[tʃər]）去掉 r 的捲舌並拉長，非常穩定地轉寫成「チャー」。',
    examples: [
      ex('カルチャー', 'culture', '文化'),
      ex('ネイチャー', 'nature', '自然'),
      ex('アドベンチャー', 'adventure', '冒險'),
      ex('ジェスチャー', 'gesture', '手勢；比手畫腳'),
      ex('レクチャー', 'lecture', '講解；講座'),
    ],
  },
  {
    id: 'final-y',
    title: '詞尾 -y 變ー／イ',
    cue: '詞尾 -y（含 -ey／-ee）',
    result: 'ー（長音）或 イ',
    note: '單純的詞尾 [i] 音（-y／-ey／-ee）通常拉長寫成「ー」（如 コピー、パーティー、コーヒー）；若 y 屬於雙母音的一部分（-ay [eɪ]、-oy [ɔɪ]，或 -y 唸 [aɪ]），則寫出「イ」（如 プレイ、ボーイ、スカイ）。',
    examples: [
      ex('コピー', 'copy', '影印；複製'),
      ex('パーティー', 'party', '派對'),
      ex('ファミリー', 'family', '家庭；家族'),
      ex('ストーリー', 'story', '故事；劇情'),
      ex('プレイ', 'play', '遊玩；（比賽中的）表現'),
      ex('コーヒー', 'coffee', '咖啡'),
    ],
  },
];

export const RULE_QUIZ_ITEMS: RuleQuizItem[] = Array.from(
  { length: Math.max(...LOANWORD_RULES.map((r) => r.examples.length)) },
  (_, idx) =>
    LOANWORD_RULES.flatMap((rule) => {
      const item = rule.examples[idx];
      return item
        ? [
            {
              ...item,
              ruleId: rule.id,
              ruleTitle: rule.title,
              cue: rule.cue,
              result: rule.result,
              ruleNote: rule.note,
            },
          ]
        : [];
    }),
).flat();

const abbr = (
  id: string,
  text: string,
  full: string,
  en: string,
  gloss: string,
  ko: string,
  note: string,
): AbbreviationItem => ({
  id,
  text,
  kana: toHiragana(text),
  full,
  fullKana: toHiragana(full),
  en,
  gloss,
  ko,
  note,
});

export const ABBREVIATIONS: AbbreviationItem[] = [
  abbr(
    'pasokon',
    'パソコン',
    'パーソナルコンピューター',
    'personal computer',
    '個人電腦',
    '컴퓨터',
    '日語各取前 2 拍拼成 4 拍「パソ＋コン」；韓語直接保留後半「컴퓨터」，兩邊簡稱方向相反。',
  ),
  abbr(
    'eakon',
    'エアコン',
    'エアコンディショナー',
    'air conditioner',
    '冷氣；空調',
    '에어컨',
    '日韓幾乎同源，取前半「air con」；日語把 air 轉為 エア、con 寫成 コン（4 拍），韓語寫成 에어컨（3 音節）。',
  ),
  abbr(
    'sumaho',
    'スマホ',
    'スマートフォン',
    'smartphone',
    '智慧型手機',
    '스마트폰',
    '日語把 6 拍縮成 3 拍「スマ＋ホ」（フォ簡化成ホ）；韓語則完整音譯「스마트폰」。',
  ),
  abbr(
    'konbini',
    'コンビニ',
    'コンビニエンスストア',
    'convenience store',
    '便利商店',
    '편의점',
    '日語截頭保留前 4 拍；韓語不走外來語縮寫，而是翻譯成漢字詞「편의점（便宜店）」。',
  ),
  abbr(
    'rimokon',
    'リモコン',
    'リモートコントロール',
    'remote control',
    '遙控器',
    '리모컨',
    '日韓同樣採用「2＋2」截頭縮法（remote＋control）；日語 4 拍「リモ＋コン」，韓語作「리모컨」。',
  ),
  abbr(
    'depato',
    'デパート',
    'デパートメントストア',
    'department store',
    '百貨公司',
    '백화점',
    '日語保留開頭 4 拍；韓語使用漢字詞「백화점（百貨店）」。',
  ),
  abbr(
    'anime',
    'アニメ',
    'アニメーション',
    'animation',
    '動畫',
    '애니',
    '日語縮到前 3 拍，後來還反輸出進英語成為專指日本動畫的 anime；韓語多用「애니」（或全稱 애니메이션）。',
  ),
  abbr(
    'apuri',
    'アプリ',
    'アプリケーション',
    'application',
    '應用程式；App',
    '앱',
    '日語取前 3 拍「アプリ」；韓語則貼近英語縮寫 App，單音節寫成「앱」。',
  ),
  abbr(
    'terebi',
    'テレビ',
    'テレビジョン',
    'television',
    '電視',
    '텔레비전',
    '日語簡稱「テレビ」（3 拍）；韓語標準寫「텔레비전」，日常口語也常說 티비（TV）。',
  ),
  abbr(
    'supa',
    'スーパー',
    'スーパーマーケット',
    'supermarket',
    '超級市場；超市',
    '마트',
    '日語保留前半「スーパー」（4 拍）；韓語口語雖也有 슈퍼，但最常見超市通稱是保留後半的「마트（mart）」。',
  ),
];

export const WASEI_CATEGORY_LABEL: Record<WaseiCategory, { title: string; desc: string }> = {
  work: { title: '職場・3C・文具', desc: '辦公室、學校與數位生活中常見的和製英語。' },
  daily: { title: '生活・居家', desc: '住宅、家電與日常用品，不少直接傳進韓語。' },
  fashion: { title: '穿搭・購物', desc: '服飾、尺寸與消費服務相關詞彙。' },
  food: { title: '飲食・外出', desc: '餐點、交通與外出常見的和製說法。' },
  meaning: { title: '語意偏移', desc: '英語裡確實有這個字，但在日語裡意思大幅轉變。' },
};

const wasei = (
  id: string,
  text: string,
  category: WaseiCategory,
  gloss: string,
  looksLike: string,
  actual: string,
  ko: string | undefined,
  koSame: boolean,
  note: string,
): WaseiItem => ({
  id,
  text,
  kana: toHiragana(text),
  category,
  gloss,
  looksLike,
  actual,
  ko,
  koSame,
  note,
});

export const WASEI_EIGO: WaseiItem[] = [
  // work (6)
  wasei(
    'sarariman',
    'サラリーマン',
    'work',
    '上班族（公司受薪員工）',
    'salary man',
    'office worker',
    '샐러리맨',
    true,
    '由 salary＋man 造出的典型和製英語，後來原封不動借進韓語作 샐러리맨。',
  ),
  wasei(
    'notopasokon',
    'ノートパソコン',
    'work',
    '筆記型電腦；筆電',
    'note personal computer',
    'laptop',
    '노트북',
    false,
    '日語說 ノートパソコン（簡稱 ノートPC）；韓語則直接音譯 notebook 作 노트북（英語雖有 notebook computer 的說法，但現在一般說 laptop），兩邊造法不同。',
  ),
  wasei(
    'hotchikisu',
    'ホッチキス',
    'work',
    '訂書機',
    'Hotchkiss',
    'stapler',
    '호치키스',
    true,
    '源自早期引進日本的美國製造商 E. H. Hotchkiss Co.，以品牌名變成訂書機通稱；韓語也沿用作 호치키스。',
  ),
  wasei(
    'shapupenshiru',
    'シャープペンシル',
    'work',
    '自動鉛筆（常簡稱 シャーペン）',
    'sharp pencil',
    'mechanical pencil',
    '샤프',
    true,
    '源自夏普（Sharp）創辦人早川德次發明的「Ever-Ready Sharp Pencil」，商品名成為通稱；韓語同樣借用簡稱 샤프。',
  ),
  wasei(
    'kanningu',
    'カンニング',
    'work',
    '考試作弊',
    'cunning',
    'cheating on an exam',
    '커닝',
    true,
    '英語 cunning 指「狡猾、精明」，日語轉指「作弊」；韓語也借進相同用法，標準寫法 커닝（口語常寫 컨닝）。',
  ),
  wasei(
    'homupeji',
    'ホームページ',
    'work',
    '網站（泛指整個官網，不只首頁）',
    'homepage',
    'website',
    '홈페이지',
    true,
    '英語 homepage 只指入口首頁，日語與韓語都常用 ホームページ／홈페이지 指整個網站。',
  ),

  // daily (6)
  wasei(
    'manshon',
    'マンション',
    'daily',
    '鋼筋水泥社區大樓（集合住宅）',
    'mansion',
    'apartment',
    '아파트',
    false,
    '英語 mansion 是「豪宅莊園」；日語指現代化集合住宅大樓，韓語則借用 apartment 縮成 아파트。',
  ),
  wasei(
    'konsento',
    'コンセント',
    'daily',
    '電源插座',
    'concent',
    'power outlet',
    '콘센트',
    true,
    '一般認為來自英語 concentric plug（同心圓插頭）的截短，語源並無定論，後來指牆上的插座；韓語也用 콘센트。',
  ),
  wasei(
    'kura',
    'クーラー',
    'daily',
    '冷氣機',
    'cooler',
    'air conditioner',
    '에어컨',
    false,
    '英語 cooler 是「保冷箱」或「降溫裝置」；日語口語常叫 クーラー（或 エアコン），韓語則幾乎固定說 에어컨。',
  ),
  wasei(
    'pettobotoru',
    'ペットボトル',
    'daily',
    '寶特瓶',
    'PET bottle',
    'plastic bottle',
    '페트병',
    false,
    '取材質聚對苯二甲酸乙二酯（PET）加上 bottle；韓語保留前半 페트，後半換成漢字詞「병（瓶）」。',
  ),
  wasei(
    'wanrumu',
    'ワンルーム',
    'daily',
    '單間套房',
    'one room',
    'studio apartment',
    '원룸',
    true,
    '日語把房廳合一的單人套房叫 ワンルーム，韓語也原樣借進成為租屋用語 원룸。',
  ),
  wasei(
    'bebika',
    'ベビーカー',
    'daily',
    '嬰兒推車',
    'baby car',
    'stroller',
    '유모차',
    false,
    '日語把 baby＋car 拼成嬰兒車（美式英語為 stroller、英式為 pushchair）；韓語用漢字詞 유모차（乳母車）。',
  ),

  // fashion (6)
  wasei(
    'wanpisu',
    'ワンピース',
    'fashion',
    '連身裙；洋裝',
    'one piece',
    'dress',
    '원피스',
    true,
    '英語 one-piece dress 簡化而來，單講 one piece 在英語常被理解成連身泳衣；韓語同樣說 원피스。',
  ),
  wasei(
    'odameido',
    'オーダーメイド',
    'fashion',
    '客製化；量身訂做',
    'order-made',
    'custom-made',
    '맞춤',
    false,
    '日語把 order＋made 拼在一起表示「依訂單製作」；英語說 custom-made／tailor-made，韓語用固有詞 맞춤。',
  ),
  wasei(
    'furisaizu',
    'フリーサイズ',
    'fashion',
    '均碼；單一尺寸',
    'free size',
    'one size fits all',
    '프리사이즈',
    true,
    '用 free＋size 表達「不限尺碼」，韓語也直接借作 프리사이즈；英語標示通常寫 one size。',
  ),
  wasei(
    'paka',
    'パーカー',
    'fashion',
    '連帽上衣；帽 T',
    'parka',
    'hoodie',
    '후드티',
    false,
    '英語 parka 通常指防寒大衣；日語用來指連帽衛衣。韓語則把 hood＋T-shirt 縮成 후드티。',
  ),
  wasei(
    'waishatsu',
    'ワイシャツ',
    'fashion',
    '正式襯衫（不限白色）',
    'white shirt',
    'dress shirt',
    '와이셔츠',
    true,
    '由 white shirt 轉寫成 ワイシャツ 後，顏色已經不限白色；韓語借入並同樣簡稱為 와이셔츠。',
  ),
  wasei(
    'afutasabisu',
    'アフターサービス',
    'fashion',
    '售後服務',
    'after service',
    'after-sales service',
    '애프터서비스',
    true,
    '英語要寫 after-sales service 或 customer support；日韓兩邊都習慣簡稱「after service」（애프터서비스）。',
  ),

  // food (6)
  wasei(
    'gasorinsutando',
    'ガソリンスタンド',
    'food',
    '加油站',
    'gasoline stand',
    'gas station',
    '주유소',
    false,
    '日語用 gasoline＋stand 指加油站（美式英語為 gas station、英式 petrol station）；韓語用漢字詞 주유소（注油所）。',
  ),
  wasei(
    'baiku',
    'バイク',
    'food',
    '機車；摩托車',
    'bike',
    'motorcycle',
    '오토바이',
    false,
    '英語 bike 多指腳踏車（或視語境簡稱）；日語 バイク 專指摩托車（腳踏車用 自転車）。韓語則說 오토바이，借自日語另一個和製英語 オートバイ（auto＋bicycle）。',
  ),
  wasei(
    'furaidopoteto',
    'フライドポテト',
    'food',
    '薯條',
    'fried potato',
    'French fries',
    '감자튀김',
    false,
    '英語用 French fries（英式 chips）；日語直接組成 fried potato，韓語用固有詞 감자튀김（炸馬鈴薯）。',
  ),
  wasei(
    'baikingu',
    'バイキング',
    'food',
    '自助餐；吃到飽',
    'Viking',
    'buffet',
    '뷔페',
    false,
    '源自東京的飯店把北歐式自助餐命名為「バイキング」（取維京人豪邁享用的形象），後來變成吃到飽通稱；韓語借法語作 뷔페。',
  ),
  wasei(
    'shukurimu',
    'シュークリーム',
    'food',
    '泡芙',
    'shoe cream',
    'cream puff',
    '슈크림',
    true,
    '由法語 choux（泡芙麵糊）加英語 cream 混成，發音常被誤以為是「shoe cream」；韓語也借成 슈크림。',
  ),
  wasei(
    'handoru',
    'ハンドル',
    'food',
    '方向盤（汽車）；龍頭把手（腳踏車）',
    'handle',
    'steering wheel',
    '핸들',
    true,
    '英語 handle 指門把或提把，汽車方向盤應說 steering wheel；日韓都直接用 ハンドル／핸들 指方向盤。',
  ),

  // meaning (6)
  wasei(
    'sain',
    'サイン',
    'meaning',
    '親筆簽名',
    'sign',
    'signature',
    '사인',
    true,
    '英語名詞 sign 是「標誌、符號」，簽名名詞是 signature（或名人簽名 autograph）；日韓都常用 サイン／사인 當名詞「簽名」。',
  ),
  wasei(
    'naibu',
    'ナイーブ',
    'meaning',
    '心思細膩；容易受傷',
    'naive',
    'sensitive',
    '섬세하다',
    false,
    '英語 naive 指「天真幼稚、缺乏經驗」；日語常帶有「敏感細膩」的正面／中性含義。韓語借詞 나이브하다 仍接近英語原意，與日語不同。',
  ),
  wasei(
    'tenshon',
    'テンション',
    'meaning',
    '情緒高漲；興致；嗨度',
    'tension',
    'excitement',
    '텐션',
    true,
    '英語 tension 多指「緊張、壓力」；日語「テンションが高い」反而是「超嗨、興致高昂」，韓語近年也借入相同語意（텐션）。',
  ),
  wasei(
    'kuremu',
    'クレーム',
    'meaning',
    '客訴；投訴',
    'claim',
    'complaint',
    '클레임',
    true,
    '英語 claim 是「主張、索賠」，日語轉成專指消費者的「客訴抱怨」；韓語商務與服務業也借用 클레임。',
  ),
  wasei(
    'sumato',
    'スマート',
    'meaning',
    '身材修長苗條；俐落優雅',
    'smart',
    'slim',
    '날씬하다',
    false,
    '在日語日常形容體型時，スマート 多指「纖細修長、動作俐落」，未必是英語常用的「聰明」。',
  ),
  wasei(
    'sukinshippu',
    'スキンシップ',
    'meaning',
    '肢體接觸；親密互動',
    'skinship',
    'physical affection',
    '스킨십',
    true,
    '由英語 skin＋詞尾 -ship 造出的和製英語，指家人或伴侶間的肢體親近，後來也直接借入韓語作 스킨십。',
  ),
];
