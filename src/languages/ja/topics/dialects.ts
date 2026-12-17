/**
 * Japanese regional dialects (方言 · 〜弁).
 *
 * Keep `vocab[].text`, `SAME_SENTENCE` cells, `EAST_WEST` words and
 * `JA_FALSE_FRIENDS[].word` as clean kana/kanji (no spaces or punctuation) so
 * clicking a term feeds TTS and the external dictionaries cleanly.
 */

export type JaDialectRegionId =
  | 'hokkaido'
  | 'tohoku'
  | 'kanto'
  | 'chubu'
  | 'kansai'
  | 'chugoku'
  | 'shikoku'
  | 'kyushu'
  | 'okinawa';

export interface JaDialectExample {
  dialect: string;
  standard: string;
  gloss: string;
  note?: string;
}

export interface JaDialectVocab {
  text: string;
  standard: string;
  gloss: string;
}

export interface JaDialectRegion {
  id: JaDialectRegionId;
  name: string;
  short: string;
  native: string;
  cities: string;
  tag: string;
  accent: string;
  summary: string;
  features: string[];
  endings: string[];
  examples: JaDialectExample[];
  vocab: JaDialectVocab[];
}

export const JA_DIALECT_REGIONS: JaDialectRegion[] = [
  {
    id: 'hokkaido',
    name: '北海道',
    short: '北海道',
    native: '北海道弁 · 浜言葉',
    cities: '札幌・函館・旭川',
    tag: '移民混合・接近標準語',
    accent: '東京式；沿海漁村（浜言葉）帶東北腔',
    summary: '明治以後各地移民混居形成的新方言。內陸（札幌）的話很接近標準語，沿海漁村的「浜言葉」則保留不少東北方言色彩。',
    features: [
      '推量・勸誘用「〜べ／〜べさ」（＝だろう／しよう），確認用「〜っしょ」（＝でしょ）。',
      '自發形「〜さる」：表示不是故意、自然變成那樣，例如「押ささる」（不小心按到）、「書かさる」（筆自己就寫得出來）。',
      '「投げる」可當「丟棄」、「こわい」可當「累」，和東北話一樣；手套是用「履く」的（手袋を履く）。',
    ],
    endings: ['-べ / -べさ', '-っしょ', '-さる', 'したっけ'],
    examples: [
      { dialect: 'なまら寒いっしょ。', standard: 'すごく寒いでしょう。', gloss: '超冷的對吧。' },
      { dialect: 'ゴミ投げといて。', standard: 'ゴミを捨てておいて。', gloss: '幫我把垃圾丟掉。', note: '「投げる」＝捨てる，外地人會以為要用扔的。' },
      { dialect: 'したっけ、また明日。', standard: 'じゃあ、また明日。', gloss: '那，明天見。', note: '「したっけ」原意是「そうしたら」，也當道別語用。' },
      { dialect: 'このボタン押ささった。', standard: 'このボタンを（うっかり）押してしまった。', gloss: '這個按鈕不小心被我按到了。' },
    ],
    vocab: [
      { text: 'なまら', standard: 'とても', gloss: '超級、非常' },
      { text: 'したっけ', standard: 'じゃあね', gloss: '那麼／再見' },
      { text: 'しばれる', standard: 'ひどく冷える', gloss: '冷到結凍' },
      { text: 'こわい', standard: '疲れた', gloss: '累（不是可怕）' },
      { text: 'なげる', standard: '捨てる', gloss: '丟掉（垃圾）' },
      { text: 'めんこい', standard: 'かわいい', gloss: '可愛' },
      { text: 'はんかくさい', standard: 'ばかばかしい', gloss: '蠢、傻里傻氣' },
    ],
  },
  {
    id: 'tohoku',
    name: '東北',
    short: '東北',
    native: '東北弁 · ズーズー弁',
    cities: '青森・秋田・盛岡・仙台',
    tag: 'ズーズー弁・極短對話',
    accent: '北奧羽為東京式變體；宮城・福島等南奧羽為無アクセント（不分高低）',
    summary: '「し／す」「ち／つ」不分、詞中清音濁化，被叫做「ズーズー弁」。津輕（青森西部）話連其他日本人都需要字幕。',
    features: [
      '「し／す」「ち／つ」「じ／ず」合併（すし 聽起來像 すす），所以叫ズーズー弁（一つ仮名弁）。',
      '詞中的 か行・た行 濁化：柿 かき →［かぎ］、的 まと →［まど］；原本的濁音前面則帶鼻音：窓 まど →［まんど］。',
      '推量・勸誘用「〜べ」（行ぐべ＝行こう、雨だべ＝雨だろう）；仙台說「〜だっちゃ」。',
      '津輕弁以極短對話聞名：「どさ？」「ゆさ。」＝「去哪？」「去澡堂。」（さ＝へ，ゆ＝湯）。',
    ],
    endings: ['-べ', '-だっちゃ（仙台）', '-はんで（青森，＝だから）', 'んだ（＝そうだ）'],
    examples: [
      { dialect: 'どさ？ ゆさ。', standard: 'どこへ行くの？ お風呂へ。', gloss: '去哪？——去澡堂。', note: '津輕弁：「さ」是方向助詞（＝へ）。' },
      { dialect: 'んだんだ。', standard: 'そうそう。', gloss: '對對對。' },
      { dialect: '明日、雨だべ。', standard: '明日は雨だろう。', gloss: '明天會下雨吧。' },
      { dialect: 'じぇじぇじぇ！', standard: 'ええっ！', gloss: '咦咦咦！（驚訝）', note: '岩手縣久慈一帶的驚嘆詞，因 2013 年 NHK 晨間劇《小海女》（あまちゃん）爆紅。' },
    ],
    vocab: [
      { text: 'んだ', standard: 'そうだ', gloss: '對、沒錯' },
      { text: 'いぎなり', standard: 'とても', gloss: '非常（仙台）' },
      { text: 'たげ', standard: 'とても', gloss: '非常（津輕）' },
      { text: 'わがね', standard: 'だめだ', gloss: '不行（津輕・秋田）' },
      { text: 'おしょうしな', standard: 'ありがとう', gloss: '謝謝（山形置賜）' },
      { text: 'めんこい', standard: 'かわいい', gloss: '可愛' },
      { text: 'じぇじぇじぇ', standard: 'ええっ', gloss: '驚嘆詞（岩手）' },
    ],
  },
  {
    id: 'kanto',
    name: '關東（東京）',
    short: '關東',
    native: '東京方言 · 共通語',
    cities: '東京・橫濱・千葉・水戶',
    tag: '共通語基準',
    accent: '東京式（課本與 NHK 用的音調）；北關東（茨城・栃木）為無アクセント',
    summary: '共通語（標準語）以東京山手的話為基礎，是課本、新聞與動畫的基準音。下町的江戶腔和北關東的「〜っぺ」也屬於這一區。',
    features: [
      '江戶腔（下町）把「ひ」唸成「し」：ひがし → しがし、潮干狩り → しおしがり；ai 變 ee：うまい → うめぇ、すごい → すげぇ。',
      '北關東（茨城・栃木）沒有辨義的高低音調，語尾常帶「〜だっぺ」「〜だべ」。',
      '現在全國年輕人都在說的「〜じゃん」，一般認為源自中部（三河・遠州）的「〜じゃん（か）」，經橫濱傳進東京後擴散。',
      '「〜ちゃう」（＝〜てしまう）、「〜てる」（＝〜ている）等縮約是東京口語的特色。',
    ],
    endings: ['-じゃん', '-ちゃう', '-だっぺ（茨城）', '-べ'],
    examples: [
      { dialect: 'てやんでぇ、べらぼうめ！', standard: '何を言ってやがる、ばかやろう！', gloss: '你說什麼鬼話，混帳！', note: '江戶っ子的經典罵人話，現在多半只在時代劇聽到。' },
      { dialect: 'これ、うめぇじゃん。', standard: 'これ、おいしいね。', gloss: '這個超好吃耶。' },
      { dialect: 'そうだっぺ。', standard: 'そうだろう。', gloss: '對吧。', note: '茨城・栃木（北關東）。' },
    ],
    vocab: [
      { text: 'うめぇ', standard: 'おいしい', gloss: '好吃（ai → ee）' },
      { text: 'すげぇ', standard: 'すごい', gloss: '好厲害' },
      { text: 'しおしがり', standard: '潮干狩り', gloss: '趕海（ひ → し）' },
      { text: 'かたす', standard: '片付ける', gloss: '收拾' },
      { text: 'いじやける', standard: '腹が立つ', gloss: '生氣、焦躁（茨城）' },
      { text: 'でれすけ', standard: 'だらしない人', gloss: '散漫的人（栃木・茨城）' },
    ],
  },
  {
    id: 'chubu',
    name: '中部（名古屋）',
    short: '中部',
    native: '名古屋弁 · 北陸方言',
    cities: '名古屋・岐阜・靜岡・金澤・新潟',
    tag: '東西交界・〜みゃあ',
    accent: '名古屋為東京式；北陸（富山・金澤）屬京阪式系統',
    summary: '東西方言的交界帶。名古屋話很有代表性：斷定說東邊的「だ」，否定卻用西邊的「〜ん」。',
    features: [
      '名古屋腔把 ai 合成一個長母音［æː］：エビフライ → えびふりゃー、大根 → でゃーこん，這就是「〜みゃあ」腔的由來。',
      '「でら／どえりゃあ」＝非常，「だで」＝だから，「〜まい」＝〜しよう（やろまい＝一起做吧），「〜がや」加強語氣。',
      '學校用語也不同：名古屋說「放課」＝下課休息時間、「B紙」＝大張海報紙、「ケッタ」＝腳踏車。',
      '北陸：金澤「〜まっし」（＝〜なさい）、富山「きときと」（＝新鮮）。',
    ],
    endings: ['-がや', '-だで', '-まい', '-みゃあ', '-まっし（金澤）'],
    examples: [
      { dialect: 'でら うみゃあでかんわ。', standard: 'すごくおいしくてたまらない。', gloss: '好吃得不得了。', note: '「〜でかん」＝〜てたまらない。' },
      { dialect: 'はよ 食べてみゃあ。', standard: '早く食べてみなよ。', gloss: '快吃吃看嘛。' },
      { dialect: 'みんなで やろまい。', standard: 'みんなでやろう。', gloss: '大家一起做吧。' },
      { dialect: 'こっち 来てみまっし。', standard: 'こっちに来てみなさい。', gloss: '過來看看。', note: '金澤（石川）。' },
    ],
    vocab: [
      { text: 'でら', standard: 'とても', gloss: '非常' },
      { text: 'だで', standard: 'だから', gloss: '所以' },
      { text: 'だちかん', standard: 'だめだ', gloss: '不行' },
      { text: 'えらい', standard: '疲れた', gloss: '累（不是了不起）' },
      { text: 'ケッタ', standard: '自転車', gloss: '腳踏車' },
      { text: '放課', standard: '休み時間', gloss: '下課時間' },
      { text: 'きときと', standard: '新鮮', gloss: '新鮮、活跳跳（富山）' },
    ],
  },
  {
    id: 'kansai',
    name: '近畿（關西）',
    short: '近畿',
    native: '関西弁 · 京言葉',
    cities: '大阪・京都・神戶・奈良',
    tag: '京阪式音調・〜へん',
    accent: '京阪式（高起／低起兩系列，常和東京相反）',
    summary: '日本最強勢的方言，靠搞笑藝人和綜藝節目在全國通行。從平安時代到江戶時代中期，京都話一直是日本的「標準音」。',
    features: [
      '音調和東京常相反：「箸」「橋」的高低剛好顛倒（見下方〈東京 vs 關西的音調〉）；單拍名詞拉長：目 → めー、手 → てー、木 → きー。',
      '斷定「だ」→「や」；否定「〜ない」→「〜へん／〜ん」（行かへん、知らん）；輕敬語「〜はる」（先生が来はる）。',
      'ウ音便：買った → こうた、白くなる → 白うなる。',
      '大阪直率、愛吐槽；京都說話委婉，舞妓用「〜どす」，還有著名的「ぶぶ漬けでもどうどす？」（客套話，其實是暗示該回去了）。',
    ],
    endings: ['-や', '-へん / -ひん', '-はる', '-やん', '-ねん', '-どす（京都）'],
    examples: [
      { dialect: 'ほんまに おおきに。', standard: '本当にありがとう。', gloss: '真的很謝謝。' },
      { dialect: 'そんなん あかんやん。', standard: 'そんなのだめじゃない。', gloss: '那樣不行啦。' },
      { dialect: 'なんでやねん！', standard: 'どうしてだよ！', gloss: '為什麼啦！', note: '漫才裡ツッコミ（吐槽）的招牌句。' },
      { dialect: '知らんけど。', standard: '知らないけど。', gloss: '我也不確定啦。', note: '講了一堆之後補一句，表示「別太當真」；2022 年入選新語・流行語大賞前 10 名。' },
    ],
    vocab: [
      { text: 'ほんま', standard: '本当', gloss: '真的' },
      { text: 'おおきに', standard: 'ありがとう', gloss: '謝謝' },
      { text: 'あかん', standard: 'だめ', gloss: '不行' },
      { text: 'めっちゃ', standard: 'とても', gloss: '超級（已擴散到全國）' },
      { text: 'しんどい', standard: '疲れた', gloss: '累、吃力' },
      { text: 'ほかす', standard: '捨てる', gloss: '丟掉' },
      { text: 'なおす', standard: '片付ける', gloss: '收好（不是修理）' },
    ],
  },
  {
    id: 'chugoku',
    name: '中國地方（廣島）',
    short: '中國',
    native: '広島弁 · 岡山弁 · 出雲弁',
    cities: '廣島・岡山・山口・松江',
    tag: '〜じゃけえ・ぶち',
    accent: '東京式（雖在西日本，音調卻和東京同型）',
    summary: '「中國地方」指本州西端，不是中國。這裡是西日本「じゃ」系方言的代表，廣島腔因黑道電影《無仁義之戰》給人硬派的印象。',
    features: [
      '斷定用「じゃ」：そうじゃ、じゃけえ（＝だから）；山口說「〜ちょる」（＝〜ている）。',
      '區分「正在」與「已經」：雨が降りよる＝正在下雨；雨が降っとる＝已經下過、地面濕了。標準語兩者都是「降っている」。',
      '「ぶち／ぶり」＝非常（廣島・山口），岡山說「でーれー」。',
      '島根的出雲方言母音像東北話，被稱為「西日本的ズーズー弁」。',
    ],
    endings: ['-じゃ', '-じゃけえ', '-よる / -とる', '-んさい', '-ちょる（山口）'],
    examples: [
      { dialect: 'ぶち うまいけえ 食べてみんさい。', standard: 'すごくおいしいから食べてみなさい。', gloss: '超好吃的，吃吃看嘛。' },
      { dialect: '何しよるん？', standard: '何をしているの？', gloss: '在幹嘛？' },
      { dialect: 'そうじゃろ。', standard: 'そうだろう。', gloss: '對吧。' },
      { dialect: '外、雨降りよるよ。', standard: '外で今、雨が降っているよ。', gloss: '外面正在下雨喔。', note: '「降りよる」是進行中；若是「降っとる」則強調已經下過（地上濕了）。' },
    ],
    vocab: [
      { text: 'ぶち', standard: 'とても', gloss: '非常' },
      { text: 'じゃけえ', standard: 'だから', gloss: '所以' },
      { text: 'いけん', standard: 'だめ', gloss: '不行' },
      { text: 'でーれー', standard: 'とても', gloss: '非常（岡山）' },
      { text: 'たいぎい', standard: '面倒だ', gloss: '懶得、麻煩' },
      { text: 'はぶてる', standard: 'すねる', gloss: '鬧彆扭' },
    ],
  },
  {
    id: 'shikoku',
    name: '四國',
    short: '四國',
    native: '土佐弁 · 伊予弁 · 讃岐弁 · 阿波弁',
    cities: '高知・松山・高松・德島',
    tag: '坂本龍馬的〜ぜよ',
    accent: '多屬京阪式系統（和關西相近）',
    summary: '四國的音調大多和關西一樣是京阪式。高知的土佐弁因坂本龍馬題材的戲劇而全國有名。',
    features: [
      '土佐弁：「〜ぜよ」（加強語氣）、「〜やき」（＝だから）、「〜が？」（疑問）。',
      '土佐弁也分「正在」與「已經」：何しゆう？＝正在做什麼；何しちゅう？＝做了什麼（結果狀態）。',
      '「こじゃんと」＝非常、很多；「まっこと」＝真的。',
      '讚岐（香川）的「〜まい」是命令（はよしまい＝快做），和名古屋的「〜まい」（＝一起做吧）意思不同。',
    ],
    endings: ['-ぜよ', '-やき / -けん', '-ゆう / -ちゅう', '-まい（讚岐）'],
    examples: [
      { dialect: '日本の夜明けは近いぜよ。', standard: '日本の夜明けは近いぞ。', gloss: '日本的黎明就要來了！', note: '常被當作坂本龍馬的名言，其實是後世小說與戲劇的創作。' },
      { dialect: '何しゆうが？', standard: '何をしているの？', gloss: '在幹嘛？' },
      { dialect: '雨やき 行かん。', standard: '雨だから行かない。', gloss: '下雨所以不去。' },
      { dialect: 'はよ しまい。', standard: '早くしなさい。', gloss: '快點做啦。', note: '讚岐（香川）。' },
    ],
    vocab: [
      { text: 'こじゃんと', standard: 'とても', gloss: '非常、很多' },
      { text: 'まっこと', standard: '本当に', gloss: '真的' },
      { text: 'やき', standard: 'だから', gloss: '所以' },
      { text: 'いごっそう', standard: '頑固者', gloss: '頑固有骨氣的土佐男人' },
      { text: 'はちきん', standard: '気の強い女性', gloss: '個性強悍的土佐女人' },
    ],
  },
  {
    id: 'kyushu',
    name: '九州',
    short: '九州',
    native: '博多弁 · 熊本弁 · 鹿児島弁',
    cities: '福岡・長崎・熊本・鹿兒島',
    tag: '〜ばい・〜たい・〜と？',
    accent: '福岡為東京式；熊本一帶無アクセント；鹿兒島・長崎為只有兩種型的「二型」',
    summary: '保留不少古日語的痕跡。鹿兒島話與其他地方差異大到有「薩摩語」之稱。',
    features: [
      '形容詞「〜い」說成「〜か」：よか（＝良い）、うまか（＝おいしい），源自古語的「〜かり」。',
      '句尾「〜ばい」（告訴對方新資訊）和「〜たい」（強調理所當然）；疑問「〜と？」（何しよると？），「〜けん」（＝だから），「ばってん」（＝けれども）。',
      '鹿兒島話詞尾大量促音化：くつ（靴）、くち（口）、くび（首）都唸成「くっ」。',
    ],
    endings: ['-ばい', '-たい', '-と？', '-けん', 'ばってん'],
    examples: [
      { dialect: '好いとうよ。', standard: '好きだよ。', gloss: '我喜歡你。', note: '博多弁的告白，常被票選為「最可愛的方言」。' },
      { dialect: 'なんしよると？', standard: '何をしているの？', gloss: '在幹嘛？' },
      { dialect: 'よかよか、気にせんでよか。', standard: 'いいよいいよ、気にしなくていい。', gloss: '沒事沒事，別在意。' },
      { dialect: 'あいがとさげもした。', standard: 'ありがとうございました。', gloss: '謝謝您。', note: '鹿兒島。' },
    ],
    vocab: [
      { text: 'ばり', standard: 'とても', gloss: '非常（博多）' },
      { text: 'よか', standard: '良い', gloss: '好、不錯' },
      { text: 'ばってん', standard: 'けれども', gloss: '可是' },
      { text: 'がばい', standard: 'とても', gloss: '非常（佐賀）' },
      { text: 'わっぜ', standard: 'とても', gloss: '非常（鹿兒島）' },
      { text: 'つまらん', standard: 'だめ', gloss: '不行（不是無聊）' },
    ],
  },
  {
    id: 'okinawa',
    name: '沖繩',
    short: '沖繩',
    native: 'ウチナーグチ · 琉球諸語',
    cities: '那霸・首里・宮古・八重山',
    tag: '獨立語言・UNESCO 瀕危',
    accent: '琉球語自成體系；年輕人多說帶沖繩腔的日語「ウチナーヤマトゥグチ」',
    summary: '琉球語和日語同源，但互通度很低。2009 年 UNESCO 把奄美、國頭、沖繩、宮古、八重山、與那國等琉球語列為瀕危語言。',
    features: [
      '母音 e → i、o → u：雨 あめ → あみ、心 こころ → くくる；沖縄 おきなわ → うちなー（ki 也變成 chi）。',
      '招呼語：めんそーれ（歡迎）、はいさい／はいたい（你好，男性／女性用）、にふぇーでーびる（謝謝）。',
      '日常說的多半是「ウチナーヤマトゥグチ」：日語語法加沖繩詞彙，例如「でーじ」（非常）、「なんくるないさ」（總會有辦法）、「だからよー」（就是說啊）。',
    ],
    endings: ['-さ / -さー', '-ねー', '-でーびる（敬語）'],
    examples: [
      { dialect: 'めんそーれ、沖縄へ。', standard: 'ようこそ、沖縄へ。', gloss: '歡迎來到沖繩。' },
      { dialect: 'なんくるないさ。', standard: 'なんとかなるさ。', gloss: '船到橋頭自然直。' },
      { dialect: 'でーじ おいしいさー。', standard: 'とてもおいしいよ。', gloss: '超好吃的啦。' },
      { dialect: 'にふぇーでーびる。', standard: 'ありがとうございます。', gloss: '謝謝您。' },
    ],
    vocab: [
      { text: 'めんそーれ', standard: 'いらっしゃいませ', gloss: '歡迎' },
      { text: 'はいさい', standard: 'こんにちは', gloss: '你好（男性用）' },
      { text: 'にふぇーでーびる', standard: 'ありがとうございます', gloss: '謝謝' },
      { text: 'でーじ', standard: 'とても', gloss: '非常' },
      { text: 'ちむどんどん', standard: '胸がどきどきする', gloss: '心頭小鹿亂撞（2022 年 NHK 晨間劇名）' },
      { text: 'うちなーんちゅ', standard: '沖縄の人', gloss: '沖繩人' },
    ],
  },
];

/** One row per region (transposed: nine columns would not fit). */
export const SAME_MEANINGS = ['非常・超級', '因為是學生（所以…）', '不知道', '不行・不可以'] as const;

export const SAME_SENTENCE: { region: JaDialectRegionId; city: string; cells: [string, string, string, string] }[] = [
  { region: 'hokkaido', city: '札幌', cells: ['なまら', '学生だから', '知らない', 'だめ'] },
  { region: 'tohoku', city: '青森（津輕）', cells: ['たげ', '学生だはんで', '知らね', 'わがね'] },
  { region: 'kanto', city: '東京（共通語）', cells: ['すごく', '学生だから', '知らない', 'だめ'] },
  { region: 'chubu', city: '名古屋', cells: ['でら', '学生だで', '知らん', 'だちかん'] },
  { region: 'kansai', city: '大阪', cells: ['めっちゃ', '学生やから', '知らん', 'あかん'] },
  { region: 'chugoku', city: '廣島', cells: ['ぶち', '学生じゃけえ', '知らん', 'いけん'] },
  { region: 'shikoku', city: '高知', cells: ['こじゃんと', '学生やき', '知らん', 'いかん'] },
  { region: 'kyushu', city: '福岡', cells: ['ばり', '学生やけん', '知らん', 'いかん'] },
  { region: 'okinawa', city: '那霸', cells: ['でーじ', '学生やくとぅ', '知らん', 'ならん'] },
];

/** 東西対立: the classic east/west split, roughly along 糸魚川（親不知）– 浜名湖. */
export interface EastWestRow {
  feature: string;
  east: string[];
  west: string[];
  note?: string;
}

export const EAST_WEST: EastWestRow[] = [
  { feature: '斷定（是～）', east: ['雨だ'], west: ['雨や', '雨じゃ'], note: '關西「や」，中國・四國・九州部分地區「じゃ」。' },
  { feature: '否定（不～）', east: ['行かない'], west: ['行かん', '行かへん'], note: '名古屋雖說「だ」，否定卻用西邊的「ん」。' },
  { feature: '（人）在', east: ['いる'], west: ['おる'] },
  { feature: '「買了」', east: ['買った'], west: ['こうた'], note: 'ウ音便：かう → こう。' },
  { feature: '形容詞＋なる', east: ['白くなる'], west: ['白うなる'], note: 'ウ音便：しろく → しろう。' },
  { feature: '命令（起來！）', east: ['起きろ'], west: ['起きい', '起きよ'] },
];

/**
 * 東京式 vs 京阪式 on two-mora nouns + が (金田一's word classes).
 * H/L per mora, the last letter being the particle が.
 */
export interface PitchPair {
  word: string;
  kana: string;
  gloss: string;
  cls: number;
  tokyo: string;
  kansai: string;
}

export const PITCH_PAIRS: PitchPair[] = [
  { word: '箸', kana: 'はし', gloss: '筷子', cls: 4, tokyo: 'HLL', kansai: 'LLH' },
  { word: '橋', kana: 'はし', gloss: '橋', cls: 2, tokyo: 'LHL', kansai: 'HLL' },
  { word: '端', kana: 'はし', gloss: '邊緣', cls: 1, tokyo: 'LHH', kansai: 'HHH' },
  { word: '雨', kana: 'あめ', gloss: '雨', cls: 5, tokyo: 'HLL', kansai: 'LHL' },
  { word: '飴', kana: 'あめ', gloss: '糖果', cls: 1, tokyo: 'LHH', kansai: 'HHH' },
];

export interface JaFalseFriend {
  word: string;
  region: string;
  standardSense: string;
  dialectSense: string;
  example: string;
  gloss: string;
}

export const JA_FALSE_FRIENDS: JaFalseFriend[] = [
  {
    word: 'なおす',
    region: '關西・九州',
    standardSense: '修理（直す）',
    dialectSense: '收好、放回原位（＝片付ける）',
    example: 'このおもちゃ、なおしといて。',
    gloss: '把這個玩具收好。（不是修好！）',
  },
  {
    word: '投げる',
    region: '北海道・東北',
    standardSense: '扔、投擲',
    dialectSense: '丟棄（＝捨てる）',
    example: 'ゴミ投げてきて。',
    gloss: '去把垃圾丟掉。',
  },
  {
    word: 'こわい',
    region: '北海道・東北',
    standardSense: '可怕（怖い）',
    dialectSense: '累、疲倦（＝疲れた）',
    example: '今日は歩きすぎて こわい。',
    gloss: '今天走太多路，好累。',
  },
  {
    word: 'えらい',
    region: '中部・關西',
    standardSense: '了不起（偉い）',
    dialectSense: '累、吃力（＝しんどい）',
    example: '階段上るの えらいわ。',
    gloss: '爬樓梯好累喔。',
  },
  {
    word: 'つまらん',
    region: '福岡・山口',
    standardSense: '無聊',
    dialectSense: '不行、沒用（＝だめ）',
    example: 'そげなことしたら つまらんよ。',
    gloss: '做那種事不行喔。',
  },
  {
    word: 'だからよ',
    region: '沖繩・北海道',
    standardSense: '所以呢（接下來要說理由）',
    dialectSense: '就是說啊、對啊（附和對方）',
    example: 'だからよー、ほんとそれ。',
    gloss: '就是說啊，真的是這樣。',
  },
  {
    word: 'いきる',
    region: '關西',
    standardSense: '活著（生きる）',
    dialectSense: '逞強、得意忘形（イキる）',
    example: 'あいつ、最近イキってんな。',
    gloss: '那傢伙最近很囂張耶。',
  },
];
