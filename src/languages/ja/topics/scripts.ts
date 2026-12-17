/**
 * AG-10: Japanese script usage (表記の使い分け) — when to use 漢字, ひらがな,
 * カタカナ, Japanese-coined kanji (国字), and Meiji/Edo Sino-Japanese coinages
 * (和製漢語) with Korean equivalents.
 */

export type ScriptKind = 'kanji' | 'hiragana' | 'katakana' | 'kokuji' | 'wasei-kango';

export type DemoScript = 'kanji' | 'hiragana' | 'katakana' | 'punct';

export interface DemoSegment {
  text: string;
  script: DemoScript;
}

export interface ScriptExample {
  text: string;
  kana: string;
  gloss: string;
  /** Alternative writing of the same word (e.g. 事 for こと, 綺麗 for きれい). */
  alt?: string;
}

export interface ScriptSentence {
  ja: string;
  kana: string;
  zh: string;
}

export interface ScriptRule {
  id: string;
  kind: ScriptKind;
  title: string;
  body: string;
  examples: ScriptExample[];
  sentence: ScriptSentence;
}

export interface KokujiItem {
  id: string;
  /** Single Japanese-coined kanji character (not in ko-hanja-chars.txt). */
  text: string;
  /** Representative hiragana reading. */
  kana: string;
  /** Representative everyday Japanese word using this character. */
  word: string;
  /** Hiragana reading of `word`. */
  wordKana: string;
  gloss: string;
  /** Structural breakdown (會意構成). */
  parts: string;
  /** Optional later on'yomi (e.g. どう for 働). */
  onYomi?: string;
  note: string;
  sentence: ScriptSentence;
}

export type WaseiOrigin = 'coined' | 'repurposed';

export interface WaseiKangoItem {
  id: string;
  /** Japanese shinjitai spelling. */
  text: string;
  /** Hiragana reading. */
  kana: string;
  gloss: string;
  ko: {
    hangul: string;
    hanja: string;
  };
  origin: WaseiOrigin;
  /** Western term translated (e.g. philosophy, economy, telephone). */
  sourceTerm: string;
  note: string;
  sentence: ScriptSentence;
}

export const SCRIPT_KIND_LABEL: Record<ScriptKind, { title: string; desc: string }> = {
  kanji: {
    title: '漢字',
    desc: '標出名詞與動詞・形容詞的詞幹，在沒有空格的日文裡區分詞界與同音異義詞。',
  },
  hiragana: {
    title: '平假名',
    desc: '負責文法功能（助詞、助動詞、送假名），也用於形式名詞、補助動詞、副詞與柔和語氣。',
  },
  katakana: {
    title: '片假名',
    desc: '標示外來語、擬聲語、動植物學名與口語強調，在句中形成視覺反差。',
  },
  kokuji: {
    title: '國字',
    desc: '日本自造的和製漢字，多以會意組合、只有訓讀，韓文漢字表大多沒有收錄。',
  },
  'wasei-kango': {
    title: '和製漢語',
    desc: '江戶蘭學至明治時期翻譯西方概念所造或轉義的漢字詞，後來大量進入中文與韓文。',
  },
};

export const WASEI_ORIGIN_LABEL: Record<WaseiOrigin, { title: string; desc: string }> = {
  coined: {
    title: '日本新造',
    desc: '利用漢字語素重新組合而成的新詞，不見於古代漢籍或過去並非此義。',
  },
  repurposed: {
    title: '古詞新義',
    desc: '借用中國古典既有的兩字詞形，但在日本被用來翻譯近代西方概念而獲得現代新義。',
  },
};

export const DEMO_SENTENCE: {
  segments: DemoSegment[];
  kana: string;
  allHiragana: string;
  zh: string;
  highlights: ScriptExample[];
} = {
  segments: [
    { text: '私', script: 'kanji' },
    { text: 'は', script: 'hiragana' },
    { text: '毎朝', script: 'kanji' },
    { text: '、', script: 'punct' },
    { text: 'カフェ', script: 'katakana' },
    { text: 'で', script: 'hiragana' },
    { text: 'コーヒー', script: 'katakana' },
    { text: 'を', script: 'hiragana' },
    { text: '飲', script: 'kanji' },
    { text: 'みながら', script: 'hiragana' },
    { text: 'ニュース', script: 'katakana' },
    { text: 'を', script: 'hiragana' },
    { text: '読', script: 'kanji' },
    { text: 'みます', script: 'hiragana' },
    { text: '。', script: 'punct' },
  ],
  kana: 'わたしは まいあさ、かふぇで こーひーを のみながら にゅーすを よみます。',
  allHiragana: 'わたしはまいあさかふぇでこーひーをのみながらにゅーすをよみます。',
  zh: '我每天早上在咖啡館一邊喝咖啡一邊看新聞。',
  highlights: [
    { text: '私', kana: 'わたし', gloss: '我（人稱代名詞，漢字標出實詞）' },
    { text: '毎朝', kana: 'まいあさ', gloss: '每天早上（時間名詞）' },
    { text: 'カフェ', kana: 'かふぇ', gloss: '咖啡館（外來語用片假名）' },
    { text: 'コーヒー', kana: 'こーひー', gloss: '咖啡（外來語用片假名）' },
    { text: '飲む', kana: 'のむ', gloss: '喝（飲為詞幹、む為送假名）' },
    { text: 'ニュース', kana: 'にゅーす', gloss: '新聞（外來語用片假名）' },
    { text: '読む', kana: 'よむ', gloss: '閱讀（読為詞幹、む為送假名）' },
  ],
};

export const RULES: ScriptRule[] = [
  // ------------------------------------------------------------------ 漢字 (4)
  {
    id: 'kanji-content-nouns',
    kind: 'kanji',
    title: '實詞與具體名詞寫漢字',
    body: '承擔句子核心意義的名詞（人、地、時間、事物）通常寫成漢字。因為日文寫句子不加空格，漢字的方塊輪廓能讓讀者一眼抓到詞的起點。',
    examples: [
      { text: '学校', kana: 'がっこう', gloss: '學校（教育機構名詞）' },
      { text: '時間', kana: 'じかん', gloss: '時間（抽象與計量名詞）' },
      { text: '手紙', kana: 'てがみ', gloss: '信件（和語固有詞用漢字）' },
      { text: '桜', kana: 'さくら', gloss: '櫻花（植物名；學名多用片假名）' },
    ],
    sentence: {
      ja: '学校へ行く時間がもうない。',
      kana: 'がっこうへ いく じかんが もう ない。',
      zh: '已經沒有時間去學校了。',
    },
  },
  {
    id: 'kanji-stems-okurigana',
    kind: 'kanji',
    title: '動詞・形容詞的語幹寫漢字，語尾用送假名',
    body: '和語動詞與い形容詞通常採「漢字語幹＋平假名送假名（送り仮名）」：不變的詞根放進漢字（如「食」「高」），會隨敬體、過去式、否定形變化的詞尾留在平假名（如「べる」「い」）。',
    examples: [
      { text: '食べる', kana: 'たべる', gloss: '吃（語幹「食」＋送假名「べる」）' },
      { text: '高い', kana: 'たかい', gloss: '高、貴（語幹「高」＋送假名「い」）' },
      { text: '書く', kana: 'かく', gloss: '寫（語幹「書」＋送假名「く」）' },
      { text: '新しい', kana: 'あたらしい', gloss: '新的（語幹「新」＋送假名「しい」）' },
    ],
    sentence: {
      ja: '新しい店で昼ご飯を食べる。',
      kana: 'あたらしい みせで ひるごはんを たべる。',
      zh: '在新開的店裡吃午餐。',
    },
  },
  {
    id: 'kanji-homophones',
    kind: 'kanji',
    title: '區分同音異義詞與細微語義',
    body: '日語的音節數量少，同音詞極多（如 はし 可指橋、筷子、邊緣）。漢字不只能一眼分開同音詞，也能區分「同一個和語詞的不同寫法」（同訓異字，如 暑い 指天氣熱、熱い 指物體燙）。',
    examples: [
      { text: '橋', kana: 'はし', gloss: '橋（對比 箸 はし 筷子、端 はし 邊緣）' },
      { text: '暑い', kana: 'あつい', gloss: '炎熱（對比 熱い 燙、厚い 厚）' },
      { text: '早い', kana: 'はやい', gloss: '時間早（對比 速い 速度快）' },
      { text: '聞く', kana: 'きく', gloss: '聽、詢問（對比 聴く 專心聆聽）' },
    ],
    sentence: {
      ja: '今日は朝からとても暑いですね。',
      kana: 'きょうは あさから とても あついですね。',
      zh: '今天從早上起就很熱呢。',
    },
  },
  {
    id: 'kanji-sino-compounds',
    kind: 'kanji',
    title: '音讀漢語詞與複合名詞寫漢字',
    body: '由漢字音讀構成的兩字詞與複合詞幾乎一律寫漢字。沒有漢字輔助時，像「こうしょう」（交涉・公證・高尚・考證）這類同音漢語在視覺上極難辨認。',
    examples: [
      { text: '準備', kana: 'じゅんび', gloss: '準備（漢語名詞／サ變動詞）' },
      { text: '電車', kana: 'でんしゃ', gloss: '電車（交通工具名詞）' },
      { text: '交渉', kana: 'こうしょう', gloss: '交涉（同音漢語極多，寫漢字才清楚）' },
      { text: '自動販売機', kana: 'じどうはんばいき', gloss: '自動販賣機（複合漢字詞）' },
    ],
    sentence: {
      ja: '出発の準備がやっと終わった。',
      kana: 'しゅっぱつの じゅんびが やっと おわった。',
      zh: '出發的準備終於完成了。',
    },
  },

  // ------------------------------------------------------------------ 平假名 (6)
  {
    id: 'hira-grammar',
    kind: 'hiragana',
    title: '助詞、助動詞與活用詞尾寫平假名',
    body: '句子裡的文法黏著劑——格助詞（を、に、で）、主題助詞（は）、接續助詞（が、から）以及禮貌與時態助動詞（です、ます、ました）一律寫平假名。視覺上會自然退成「文字骨架」，把實詞漢字襯托出來。',
    examples: [
      { text: 'は', kana: 'は', gloss: '主題助詞（發音為 wa）' },
      { text: 'を', kana: 'を', gloss: '受格助詞（發音為 o）' },
      { text: 'です', kana: 'です', gloss: '丁寧判斷助動詞' },
      { text: 'ました', kana: 'ました', gloss: '丁寧過去式助動詞' },
    ],
    sentence: {
      ja: '昨日、友達と映画を見ました。',
      kana: 'きのう、ともだちと えいがを みました。',
      zh: '昨天和朋友看了電影。',
    },
  },
  {
    id: 'hira-formal-nouns',
    kind: 'hiragana',
    title: '形式名詞改寫平假名，區別實詞本義',
    body: 'こと、もの、とき、ところ 在當作實詞（「事情」「物品」「時間」「地點」）時常寫漢字「事・物・時・所」；但當它們只起文法名詞化作用（形式名詞，例如「〜ことがある」「行くとき」）時，現代標準書寫習慣改寫平假名。',
    examples: [
      { text: 'こと', kana: 'こと', gloss: '文法名詞化「…這件事」（實詞寫「事」）', alt: '事' },
      { text: 'もの', kana: 'もの', gloss: '抽象事物、感嘆「…啊」（實物寫「物」）', alt: '物' },
      { text: 'とき', kana: 'とき', gloss: '「…的時候」（具體時刻多寫「時」）', alt: '時' },
      { text: 'ところ', kana: 'ところ', gloss: '「正要…／剛…」情狀（地點寫「所」）', alt: '所' },
    ],
    sentence: {
      ja: '日本へ行ったことがありますか。',
      kana: 'にほんへ いったことが ありますか。',
      zh: '請問你去過日本嗎？',
    },
  },
  {
    id: 'hira-auxiliary-verbs',
    kind: 'hiragana',
    title: '補助動詞寫平假名，與實義動詞區分',
    body: '行く、見る、来る、置く、しまう 在當作「真的去、真的看」等主要動詞時寫漢字；接在て形後面作為補助動詞（〜てみる 試試看、〜ていく 逐漸…、〜てしまう 完／糟了、〜ておく 事先準備）時，現代公文與教科書一律寫成平假名。',
    examples: [
      { text: '食べてみる', kana: 'たべてみる', gloss: '吃吃看（試做義，對比「見る」親眼看）', alt: '食べて見る' },
      { text: '増えていく', kana: 'ふえていく', gloss: '逐漸增加（趨勢義，對比「行く」前往）', alt: '増えて行く' },
      { text: '忘れてしまう', kana: 'わすれてしまう', gloss: '不小心忘了（完了・遺憾義）', alt: '忘れて仕舞う' },
      { text: '買っておく', kana: 'かっておく', gloss: '先買起來放著（預備義）', alt: '買って置く' },
    ],
    sentence: {
      ja: 'せっかく来たから、名物を食べてみる。',
      kana: 'せっかく きたから、めいぶつを たべてみる。',
      zh: '難得來一趟，來吃吃看當地名產。',
    },
  },
  {
    id: 'hira-adverbs-conjunctions',
    kind: 'hiragana',
    title: '副詞與接續詞多寫平假名',
    body: '表示程度、時間或語氣轉折的常用副詞（とても、もう、やはり）和接續詞（しかし、そして、だから），雖然歷史上多曾借用漢字「借字（当て字）」，但現代日文為了版面輕快易讀，大多只寫平假名。',
    examples: [
      { text: 'とても', kana: 'とても', gloss: '非常、很（幾乎不寫漢字）' },
      { text: 'もう', kana: 'もう', gloss: '已經、再（副詞不寫漢字）' },
      { text: 'やはり', kana: 'やはり', gloss: '果然、還是（很少寫「矢張り」）', alt: '矢張り' },
      { text: 'しかし', kana: 'しかし', gloss: '然而、可是（多寫平假名）', alt: '然し' },
      { text: 'たくさん', kana: 'たくさん', gloss: '很多（日常寫平假名）', alt: '沢山' },
    ],
    sentence: {
      ja: '少し迷ったが、やはり行くことにした。',
      kana: 'すこし まよったが、やはり いくことに した。',
      zh: '雖然稍微猶豫了一下，但還是決定要去。',
    },
  },
  {
    id: 'hira-non-joyo',
    kind: 'hiragana',
    title: '常用漢字表外字、表外訓與難寫漢字改寫假名',
    body: '日本新聞與公文書以「常用漢字表」為準。不在表內、或筆畫太繁瑣的漢字（如 綺麗、鬱、癌、醤油、石鹸），常改寫成平假名，或採用「半漢字半假名」（如 うつ病）；其中像 癌 也常見醫療場合寫成片假名 ガン。',
    examples: [
      { text: 'きれい', kana: 'きれい', gloss: '漂亮、乾淨（常用漢字外，多寫平假名）', alt: '綺麗' },
      { text: 'うつ病', kana: 'うつびょう', gloss: '憂鬱症（筆畫繁瑣，常把「鬱」改寫平假名）', alt: '鬱病' },
      { text: 'がん', kana: 'がん', gloss: '癌症（醫療文宣也常見片假名 ガン）', alt: '癌' },
      { text: 'しょうゆ', kana: 'しょうゆ', gloss: '醬油（「醤」非常用漢字）', alt: '醤油' },
      { text: 'せっけん', kana: 'せっけん', gloss: '肥皂（「鹸」非常用漢字）', alt: '石鹸' },
    ],
    sentence: {
      ja: '今夜は星がとてもきれいですね。',
      kana: 'こんやは ほしが とても きれいですね。',
      zh: '今晚的星星真漂亮呢。',
    },
  },
  {
    id: 'hira-soft-tone',
    kind: 'hiragana',
    title: '柔和親切的語氣與兒童・生活讀物',
    body: '同一個詞寫漢字較正式生硬，改寫平假名則顯得溫和、親切、好入口，常見於致謝寒暄、廣告文案、繪本與親子招牌。給學齡前兒童讀的繪本甚至會全篇只用平假名加空格分詞。',
    examples: [
      { text: 'ありがとう', kana: 'ありがとう', gloss: '謝謝（日常幾乎全寫平假名）', alt: '有難う' },
      { text: 'おいしい', kana: 'おいしい', gloss: '好吃（菜單、招牌常寫平假名）', alt: '美味しい' },
      { text: 'やさしい', kana: 'やさしい', gloss: '溫柔、親切（童書或文案常寫平假名）', alt: '優しい' },
      { text: 'こども', kana: 'こども', gloss: '孩子（公共設施與教育標語常見）', alt: '子ども' },
    ],
    sentence: {
      ja: 'いつも手伝ってくれて、本当にありがとう。',
      kana: 'いつも てつだってくれて、ほんとうに ありがとう。',
      zh: '一直以來都這麼幫忙，真的很謝謝你。',
    },
  },

  // ------------------------------------------------------------------ 片假名 (5)
  {
    id: 'kata-loanwords',
    kind: 'katakana',
    title: '外來語與外國人名・地名寫片假名',
    body: '近代以後從歐美等語言借入的外來語、外國人名、外國地名與品牌，現代標準書寫一律用片假名，直接以字形標示「這是外來音譯詞」。',
    examples: [
      { text: 'コーヒー', kana: 'こーひー', gloss: '咖啡（源自荷蘭語 koffie）' },
      { text: 'アメリカ', kana: 'あめりか', gloss: '美國（外國國名）' },
      { text: 'パソコン', kana: 'ぱそこん', gloss: '個人電腦（和製英語縮略詞）' },
      { text: 'ホテル', kana: 'ほてる', gloss: '飯店（源自英語 hotel）' },
      { text: 'フランス', kana: 'ふらんす', gloss: '法國（外國國名）' },
    ],
    sentence: {
      ja: '毎朝ブラックコーヒーを飲みます。',
      kana: 'まいあさ ぶらっくこーひーを のみます。',
      zh: '我每天早上喝黑咖啡。',
    },
  },
  {
    id: 'kata-onomatopoeia',
    kind: 'katakana',
    title: '擬聲語（真實聽到的聲音）常用片假名',
    body: '描摹人、動物或物體發出的具體聲音（擬音語・擬声語）傾向寫成片假名，帶來響亮、清脆的聽覺感；相較之下，描寫觸感、心情或靜態樣貌的擬態語則多寫平假名（偶爾為強調也會改片假名）。',
    examples: [
      { text: 'ワンワン', kana: 'わんわん', gloss: '汪汪（狗叫聲）', alt: 'わんわん' },
      { text: 'ドキドキ', kana: 'どきどき', gloss: '噗通噗通（心跳聲／緊張感）', alt: 'どきどき' },
      { text: 'ニャーニャー', kana: 'にゃーにゃー', gloss: '喵喵（貓叫聲）' },
      { text: 'ガタンゴトン', kana: 'がたんごとん', gloss: '哐噹哐噹（電車行駛聲）' },
    ],
    sentence: {
      ja: '隣の家の犬がワンワン吠えている。',
      kana: 'となりの いえの いぬが わんわん ほえている。',
      zh: '鄰居家的狗正在汪汪叫。',
    },
  },
  {
    id: 'kata-biology',
    kind: 'katakana',
    title: '動植物的學術分類與標準和名',
    body: '在生物學、圖鑑、新聞報導與食品成分表裡，動植物的物種名稱（標準和名）通常寫成片假名，避免同音異字或生僻漢字造成混淆；但在日常散文或料理情境中，仍常寫漢字或平假名。',
    examples: [
      { text: 'ヒト', kana: 'ひと', gloss: '人類（生物學物種名；日常寫 人）', alt: '人' },
      { text: 'イヌ', kana: 'いぬ', gloss: '犬（生物分類；寵物常寫 犬）', alt: '犬' },
      { text: 'サクラ', kana: 'さくら', gloss: '櫻屬植物（圖鑑、氣象新聞常見）', alt: '桜' },
      { text: 'マグロ', kana: 'まぐろ', gloss: '鮪魚（魚類漢字生僻，菜單也寫片假名）', alt: '鮪' },
    ],
    sentence: {
      ja: '今年のサクラは例年より早く咲いた。',
      kana: 'ことしの さくらは れいねんより はやく さいた。',
      zh: '今年的櫻花開得比往年早。',
    },
  },
  {
    id: 'kata-emphasis-slang',
    kind: 'katakana',
    title: '語氣強調、口語俗語與年輕人用語',
    body: '在滿是平假名和漢字的對話或社群貼文中，故意把原本寫平假名或漢字的詞換成片假名，相當於中文加粗或加引號的強調效果。動詞・形容詞也常見只把詞幹寫片假名（如 ヤバい、ムカつく）。',
    examples: [
      { text: 'ダメ', kana: 'だめ', gloss: '不行、不可以（強調禁止時最常見）', alt: '駄目' },
      { text: 'ヤバイ', kana: 'やばい', gloss: '糟糕、超厲害（口語也常寫 ヤバい）', alt: 'やばい' },
      { text: 'マジ', kana: 'まじ', gloss: '真的假的、認真（口語俗語）', alt: '本気' },
      { text: 'ガチ', kana: 'がち', gloss: '認真的、貨真價實（年輕人常用）' },
      { text: 'スゴイ', kana: 'すごい', gloss: '好厲害（強調語氣時寫片假名）', alt: '凄い' },
    ],
    sentence: {
      ja: 'ここで写真を撮るのはダメですよ。',
      kana: 'ここで しゃしんを とるのは だめですよ。',
      zh: '在這裡拍照是不行的喔。',
    },
  },
  {
    id: 'kata-visual-and-history',
    kind: 'katakana',
    title: '避開難寫漢字、醒目標示與歷史沿革',
    body: '日常高頻但漢字筆畫多或表外字的物品（眼鏡、鍵、鋏），也常改寫片假名以求好讀醒目；此外在二戰前的日本公文、法令與早期電報中，片假名曾是正式與電傳書寫的標準文字。',
    examples: [
      { text: 'メガネ', kana: 'めがね', gloss: '眼鏡（日常極常寫片假名）', alt: '眼鏡' },
      { text: 'カギ', kana: 'かぎ', gloss: '鑰匙（標示牌與日常書寫常見）', alt: '鍵' },
      { text: 'ゴミ', kana: 'ごみ', gloss: '垃圾（分類標示與公告幾乎都寫片假名）', alt: 'ごみ' },
      { text: 'ハサミ', kana: 'はさみ', gloss: '剪刀（避開難字「鋏」）', alt: '鋏' },
      { text: 'マンガ', kana: 'まんが', gloss: '漫畫（出版與招牌常見片假名）', alt: '漫画' },
    ],
    sentence: {
      ja: 'ゴミは決められた日に出してください。',
      kana: 'ごみは きめられた ひに だしてください。',
      zh: '垃圾請在規定的日子拿出來丟。',
    },
  },

  // ------------------------------------------------------------------ 國字 (3)
  {
    id: 'kokuji-kaii',
    kind: 'kokuji',
    title: '會意造字：借漢字偏旁拼出日本固有詞',
    body: '日本為了寫出中國字書裡沒有的本土生活與地理詞彙，模仿漢字「會意」原則把現成偏旁組合起來。這類「國字（和製漢字）」幾乎不會出現在韓文漢字表裡。',
    examples: [
      { text: '働く', kana: 'はたらく', gloss: '工作（人＋動＝人活動勞動）' },
      { text: '峠', kana: 'とうげ', gloss: '山嶺最高點、隘口（山＋上＋下）' },
      { text: '畑', kana: 'はたけ', gloss: '旱田、菜園（火＋田，燒墾種作）' },
      { text: '辻', kana: 'つじ', gloss: '十字路口（辶＋十）' },
    ],
    sentence: {
      ja: '兄は東京の会社で働くことになった。',
      kana: 'あには とうきょうの かいしゃで はたらくことに なった。',
      zh: '哥哥決定要去東京的公司工作了。',
    },
  },
  {
    id: 'kokuji-kun-only',
    kind: 'kokuji',
    title: '多數只有訓讀，少數後來衍生音讀或傳回中文',
    body: '因為國字最初是為日本固有和語造的，絕大多數只有訓讀（如 込 こむ、枠 わく、匂う におう）。只有極少數後來依偏旁類推音讀（例如 働 讀作 どう，構成 労働、稼働），或如「腺（せん）」般進入現代中文與韓文。',
    examples: [
      { text: '込む', kana: 'こむ', gloss: '進入、擁擠（只有訓讀）' },
      { text: '枠', kana: 'わく', gloss: '框、框架（只有訓讀）' },
      { text: '匂う', kana: 'におう', gloss: '散發氣味（只有訓讀）' },
      { text: '労働', kana: 'ろうどう', gloss: '勞動（少數使用國字「働」音讀 どう 的漢字詞）' },
    ],
    sentence: {
      ja: 'オンラインで講座に申し込む。',
      kana: 'おんらいんで こうざに もうしこむ。',
      zh: '在網路上報名課程。',
    },
  },
  {
    id: 'kokuji-nature-life',
    kind: 'kokuji',
    title: '自然物產、魚類與日本禮俗裡的國字',
    body: '日本列島特有的海產、林木、氣候現象與傳統禮教（躾），也留下大量國字。其中一部分（如 鱈 進入繁體中文「鱈魚」）後來還被漢字圈鄰近語言借用，但韓文大多仍用固有詞或漢字義譯而沒有該字。',
    examples: [
      { text: '榊', kana: 'さかき', gloss: '楊桐（木＋神，神道供奉之常綠樹）' },
      { text: '鰯', kana: 'いわし', gloss: '沙丁魚（魚＋弱，捕獲後易腐敗）' },
      { text: '鱈', kana: 'たら', gloss: '鱈魚（魚＋雪，冬雪時節捕獲的魚）' },
      { text: '躾', kana: 'しつけ', gloss: '教養、規矩（身＋美）' },
    ],
    sentence: {
      ja: '冬は温かい鱈の鍋がおいしい。',
      kana: 'ふゆは あたたかい たらの なべが おいしい。',
      zh: '冬天吃熱騰騰的鱈魚火鍋很美味。',
    },
  },

  // ------------------------------------------------------------------ 和製漢語 (4)
  {
    id: 'wasei-meiji-coinage',
    kind: 'wasei-kango',
    title: '明治時期新造的西方概念譯詞',
    body: '幕末至明治時期，日本學者為了翻譯歐洲科學、哲學與制度詞彙，利用漢字語素新造了大量雙字與三字漢語（如 哲学、電話、科学、国際）。這些詞後來透過留學生與翻譯書進入中文與韓文。',
    examples: [
      { text: '哲学', kana: 'てつがく', gloss: '哲學（對譯 philosophy）' },
      { text: '電話', kana: 'でんわ', gloss: '電話（對譯 telephone）' },
      { text: '科学', kana: 'かがく', gloss: '科學（對譯 science）' },
      { text: '国際', kana: 'こくさい', gloss: '國際（對譯 international）' },
    ],
    sentence: {
      ja: 'あとで母に電話をかけます。',
      kana: 'あとで ははに でんわを かけます。',
      zh: '等一下我要打電話給媽媽。',
    },
  },
  {
    id: 'wasei-classical-repurpose',
    kind: 'wasei-kango',
    title: '借古漢語詞形，賦予近代新義',
    body: '並非所有流行於明治後的漢語都是日本憑空造出：像 経済、社会、文化、革命 在中國古典典籍裡原本就存在（如「經世濟民」「社日集會」「湯武革命」），明治時期被拿來對譯西方新概念後，才以現代新義反傳東亞各地。',
    examples: [
      { text: '経済', kana: 'けいざい', gloss: '經濟（古義「經世濟民」→ economy）' },
      { text: '社会', kana: 'しゃかい', gloss: '社會（古義祭社聚會 → society）' },
      { text: '文化', kana: 'ぶんか', gloss: '文化（古義「文治教化」→ culture）' },
      { text: '革命', kana: 'かくめい', gloss: '革命（古義「改朝受命」→ revolution）' },
    ],
    sentence: {
      ja: '大学で日本経済を研究しています。',
      kana: 'だいがくで にほんけいざいを けんきゅうしています。',
      zh: '我在大學研究日本經濟。',
    },
  },
  {
    id: 'wasei-ko-closeness',
    kind: 'wasei-kango',
    title: '為什麼韓文漢字詞與日文特別像',
    body: '韓語的現代學術、自然科學與公文詞彙大量受日語近代漢語影響，並依韓國漢字音直接讀出。甚至連台灣中文改用別種譯名的詞（如台灣說「氧氣、氫氣、資訊」，日韓卻同樣寫作「酸素、水素、情報」），日韓兩邊往往完全一致。',
    examples: [
      { text: '酸素', kana: 'さんそ', gloss: '氧氣（韓：산소 酸素）' },
      { text: '水素', kana: 'すいそ', gloss: '氫氣（韓：수소 水素）' },
      { text: '情報', kana: 'じょうほう', gloss: '資訊、情報（韓：정보 情報）' },
      { text: '神経', kana: 'しんけい', gloss: '神經（韓：신경 神經）' },
    ],
    sentence: {
      ja: '最新の情報を確認しておきます。',
      kana: 'さいしんの じょうほうを かくにんしておきます。',
      zh: '我先確認一下最新資訊。',
    },
  },
  {
    id: 'wasei-japan-only',
    kind: 'wasei-kango',
    title: '只留在日語裡的日常生活和製漢語',
    body: '還有另一類和製漢語早從中世或近世就從和語訓讀轉為音讀（如 返り事→返事、心を配る→心配、おおね→大根、札を改める→改札），它們雖然字面全是漢字、也讀音讀，但多只通行於日語，並沒有進入中文或韓文。',
    examples: [
      { text: '大根', kana: 'だいこん', gloss: '白蘿蔔（原讀 おおね，轉音讀 だいこん）' },
      { text: '返事', kana: 'へんじ', gloss: '回覆、答覆（來自和語 返り事）' },
      { text: '心配', kana: 'しんぱい', gloss: '擔心（來自 心を配る 音讀化）' },
      { text: '改札', kana: 'かいさつ', gloss: '車站剪票口（來自 札を改める）' },
    ],
    sentence: {
      ja: '駅の改札の前で待ち合わせましょう。',
      kana: 'えきの かいさつの まえで まちあわせましょう。',
      zh: '我們在車站剪票口前碰面吧。',
    },
  },
];

export const KOKUJI: KokujiItem[] = [
  {
    id: 'hataraku',
    text: '働',
    kana: 'はたらく',
    word: '働く',
    wordKana: 'はたらく',
    gloss: '工作、勞動',
    parts: '亻（人）＋ 動',
    onYomi: 'どう',
    note: '少數衍生出音讀「どう」的國字，構成「労働（ろうどう）」「稼働（かどう）」等詞。中文與韓文都直接寫「動」（勞動／노동），韓文漢字表沒有「働」字。',
    sentence: {
      ja: '駅前のカフェでアルバイトとして働く。',
      kana: 'えきまえの かふぇで あるばいととして はたらく。',
      zh: '在車站前的咖啡館打工。',
    },
  },
  {
    id: 'touge',
    text: '峠',
    kana: 'とうげ',
    word: '峠',
    wordKana: 'とうげ',
    gloss: '山嶺最高點、隘口；難關',
    parts: '山 ＋ 上 ＋ 下',
    note: '山路「上到頂點再往下走」的境界就是峠；也常比喻人生或病情最關鍵的「關卡（峠を越す）」。韓文無此字，以 고개（固有詞）表達。',
    sentence: {
      ja: '紅葉の季節に車で峠を越える。',
      kana: 'こうようの きせつに くるまで とうげを こえる。',
      zh: '在楓葉季節開車翻越山嶺。',
    },
  },
  {
    id: 'hatake',
    text: '畑',
    kana: 'はたけ',
    word: '畑',
    wordKana: 'はたけ',
    gloss: '旱田、菜園（相對於水田 田）',
    parts: '火 ＋ 田',
    note: '古時放火燒荒開墾出來的旱田，因此左火右田（也有「白＋田」寫成「畠」的異體，同樣是國字）。常見於日本姓氏，韓文漢字表無此字。',
    sentence: {
      ja: '祖父は家の裏の畑で野菜を育てている。',
      kana: 'そふは いえの うらの はたけで やさいを そだてている。',
      zh: '爺爺在房子後面的菜園種蔬菜。',
    },
  },
  {
    id: 'komu',
    text: '込',
    kana: 'こむ',
    word: '込む',
    wordKana: 'こむ',
    gloss: '進入、裝入、匯聚；擁擠',
    parts: '辶 ＋ 入',
    note: '只有訓讀，極高頻地出現在日常複合動詞（申し込む 報名、振り込む 匯款、引っ込む 退縮），「擁擠」義則有時寫「混む」。韓文漢字表無此字。',
    sentence: {
      ja: 'オンラインで日本語の講座に申し込む。',
      kana: 'おんらいんで にほんごの こうざに もうしこむ。',
      zh: '在網路上報名日語課程。',
    },
  },
  {
    id: 'niou',
    text: '匂',
    kana: 'におう',
    word: '匂う',
    wordKana: 'におう',
    gloss: '散發氣味（多指好聞的香氣或氣息）',
    parts: '勹 ＋ ヒ（一般認為源自「匀」的字形變化，成字過程尚無定論）',
    note: '只有訓讀「におう／におい」，現代日常多指味道（難聞的臭味改寫「臭う」）。中國古典字書與韓文漢字表皆未收錄。',
    sentence: {
      ja: '庭の梅の花がほのかに匂う。',
      kana: 'にわの うめの はなが ほのかに におう。',
      zh: '院子裡的梅花散發著淡淡清香。',
    },
  },
  {
    id: 'waku',
    text: '枠',
    kana: 'わく',
    word: '枠',
    wordKana: 'わく',
    gloss: '框、邊框；名額、範圍限制',
    parts: '木 ＋ 九 ＋ 十',
    note: '原指木製的線軸或框架，現代常引申為「名額、預算框架（予算の枠）」。只有訓讀，韓文無此字（邊框常用 틀、名額多用 몫／정원）。',
    sentence: {
      ja: '大切な予定を赤い枠で囲む。',
      kana: 'たいせつな よていを あかい わくで かこむ。',
      zh: '把重要的行程用紅框圈起來。',
    },
  },
  {
    id: 'tsuji',
    text: '辻',
    kana: 'つじ',
    word: '辻',
    wordKana: 'つじ',
    gloss: '十字路口、街角',
    parts: '辶 ＋ 十',
    note: '道路呈「十」字交叉的地方。也是日本常見姓氏與慣用語「辻褄が合う（前後吻合、自圓其說）」的用字；韓文漢字表無此字。',
    sentence: {
      ja: '次の辻を左へ曲がってください。',
      kana: 'つぎの つじを ひだりへ まがってください。',
      zh: '請在下一個十字路口左轉。',
    },
  },
  {
    id: 'sakaki',
    text: '榊',
    kana: 'さかき',
    word: '榊',
    wordKana: 'さかき',
    gloss: '楊桐（神道儀式供奉用的常綠樹）',
    parts: '木 ＋ 神',
    note: '神道神社與家中神棚必備的常綠枝葉，以「木＋神」直觀造字。只有訓讀，也常見於日本姓氏與地名；韓文漢字表無此字。',
    sentence: {
      ja: '毎月一日に神棚の榊を新しくする。',
      kana: 'まいつき ついたちに かみだなの さかきを あたらしく する。',
      zh: '每個月一號把神棚上的楊桐枝換新。',
    },
  },
  {
    id: 'shitsuke',
    text: '躾',
    kana: 'しつけ',
    word: '躾',
    wordKana: 'しつけ',
    gloss: '教養、禮儀規範；訓育（孩子或寵物）',
    parts: '身 ＋ 美',
    note: '「身」與「美」合起來表示把舉止規矩修整得端正得體，常作名詞或「躾ける」。只有訓讀，中文與韓文皆無此字（韓文說 예절 교육／훈련）。',
    sentence: {
      ja: 'ペットの犬に基本的な躾をする。',
      kana: 'ぺっとの いぬに きほんてきな しつけを する。',
      zh: '教導寵物狗基本的規矩。',
    },
  },
  {
    id: 'tako',
    text: '凧',
    kana: 'たこ',
    word: '凧',
    wordKana: 'たこ',
    gloss: '風箏',
    parts: '几（風框）＋ 巾（布）',
    note: '取「風（几）」與「布（巾）」會意表示迎風飄起的風箏（紙鳶），只有訓讀。因為和章魚「蛸（たこ）」同音，漢字寫法完全分開。',
    sentence: {
      ja: 'お正月に広い公園で凧を揚げる。',
      kana: 'おしょうがつに ひろい こうえんで たこを あげる。',
      zh: '新年時在寬敞的公園放風箏。',
    },
  },
  {
    id: 'iwashi',
    text: '鰯',
    kana: 'いわし',
    word: '鰯',
    wordKana: 'いわし',
    gloss: '沙丁魚',
    parts: '魚 ＋ 弱',
    note: '離水後極易死去腐敗的「弱」魚，是日本料理與菜單上非常有代表性的魚偏旁國字（日常書寫也常寫成片假名 イワシ）。韓文稱 정어리。',
    sentence: {
      ja: '市場で新鮮な鰯を五匹買った。',
      kana: 'いちばで しんせんな いわしを ごひき かった。',
      zh: '在市場買了五條新鮮的沙丁魚。',
    },
  },
  {
    id: 'tara',
    text: '鱈',
    kana: 'たら',
    word: '鱈',
    wordKana: 'たら',
    gloss: '鱈魚',
    parts: '魚 ＋ 雪',
    note: '在寒冬下雪時節盛產、魚肉雪白的魚。「鱈」字後來反向傳入中文成為「鱈魚」的標準寫法，但韓文漢字表沒有此字，韓語稱 대구（大口）。',
    sentence: {
      ja: '寒い日の夕食には温かい鱈の鍋がいい。',
      kana: 'さむい ひの ゆうしょくには あたたかい たらの なべが いい。',
      zh: '寒冷日子的晚餐最適合吃熱呼呼的鱈魚鍋。',
    },
  },
  {
    id: 'nagi',
    text: '凪',
    kana: 'なぎ',
    word: '凪',
    wordKana: 'なぎ',
    gloss: '風平浪靜（海面起風與停風之間的無風時刻）',
    parts: '几（風框）＋ 止',
    note: '表示「風止住」的海上氣象詞，早晚交替時常說「朝凪（あさなぎ）」「夕凪（ゆうなぎ）」，常用於人名與文學作品。韓文漢字表無此字。',
    sentence: {
      ja: '夕方の海は風が止んで穏やかな凪になった。',
      kana: 'ゆうがたの うみは かぜが やんで おだやかな なぎに なった。',
      zh: '傍晚的海面風停了，變得風平浪靜。',
    },
  },
  {
    id: 'sasa',
    text: '笹',
    kana: 'ささ',
    word: '笹',
    wordKana: 'ささ',
    gloss: '小竹、細竹葉（常作壽司擺盤墊葉）',
    parts: '竹 ＋ 世',
    note: '指枝葉細小的低矮竹類（壽司盒裡常見的塑膠綠葉裝飾叫 バラン，就是模擬笹葉）。只有訓讀，常見於日本姓氏「笹川」等，韓文漢字表無此字。',
    sentence: {
      ja: '七夕の日に笹の葉へ願い事を書く。',
      kana: 'たなばたの ひに ささの はへ ねがいごとを かく。',
      zh: '在七夕那天把願望寫在細竹葉的詩籤上。',
    },
  },
];

export const WASEI_KANGO: WaseiKangoItem[] = [
  {
    id: 'tetsugaku',
    text: '哲学',
    kana: 'てつがく',
    gloss: '哲學',
    ko: { hangul: '철학', hanja: '哲學' },
    origin: 'coined',
    sourceTerm: 'philosophy',
    note: '明治初年西周最初借「希哲学」翻譯 philosophy，後來簡稱「哲学」（1874 年《百一新論》），取代當時並行的「理学」「窮理学」，再傳入中文與韓文。',
    sentence: {
      ja: '大学で西洋の哲学を学んでいます。',
      kana: 'だいがくで せいようの てつがくを まなんでいます。',
      zh: '我在大學學習西洋哲學。',
    },
  },
  {
    id: 'denwa',
    text: '電話',
    kana: 'でんわ',
    gloss: '電話',
    ko: { hangul: '전화', hanja: '電話' },
    origin: 'coined',
    sourceTerm: 'telephone',
    note: '貝爾發明 telephone 後，明治工部省電信局於 1883 年正式採用「電話」（電＋話），比照「電信」「電報」系列命名，隨後普及整個漢字文化圈。',
    sentence: {
      ja: '仕事が終わったら必ず電話をください。',
      kana: 'しごとが おわったら かならず でんわを ください。',
      zh: '工作結束後請務必打電話給我。',
    },
  },
  {
    id: 'kagaku',
    text: '科学',
    kana: 'かがく',
    gloss: '科學',
    ko: { hangul: '과학', hanja: '科學' },
    origin: 'coined',
    sourceTerm: 'science',
    note: '古典漢語偶見「科學」指「科舉之學」，與現代義無關；明治時期日本學者以「分科之學」新造此詞翻譯 science，經《哲学字彙》等書定型後傳入中韓。',
    sentence: {
      ja: '子どものころから科学の実験が好きでした。',
      kana: 'こどもの ころから かがくの じっけんが すきでした。',
      zh: '從小就喜歡做科學實驗。',
    },
  },
  {
    id: 'keizai',
    text: '経済',
    kana: 'けいざい',
    gloss: '經濟',
    ko: { hangul: '경제', hanja: '經濟' },
    origin: 'repurposed',
    sourceTerm: 'economy',
    note: '注意屬於「古詞新義」：中國古籍已有「經世濟民（治理天下、救濟百姓）」簡稱「經濟」，明治時代借此詞形對譯西方 political economy，才轉成現代的財經義。',
    sentence: {
      ja: '新聞で世界の経済の動きを読む。',
      kana: 'しんぶんで せかいの けいざいの うごきを よむ。',
      zh: '在報紙上閱讀世界經濟的動向。',
    },
  },
  {
    id: 'shakai',
    text: '社会',
    kana: 'しゃかい',
    gloss: '社會',
    ko: { hangul: '사회', hanja: '社會' },
    origin: 'repurposed',
    sourceTerm: 'society',
    note: '「社」原指祭祀土地神的鄉里組織，唐宋文獻偶見「社會」指村民祭社集會。明治譯者福地源一郎等人借其詞形翻譯 society 後，現代「社會」義才傳回中韓。',
    sentence: {
      ja: '卒業したら一人の大人として社会に出る。',
      kana: 'そつぎょうしたら ひとりの おとなとして しゃかいに でる。',
      zh: '畢業後要作為一個大人踏入社會。',
    },
  },
  {
    id: 'shukan',
    text: '主観',
    kana: 'しゅかん',
    gloss: '主觀',
    ko: { hangul: '주관', hanja: '主觀' },
    origin: 'coined',
    sourceTerm: 'subjectivity',
    note: '與「客観」成對構成的哲學用語，收錄於 1881 年井上哲次郎等人編纂的《哲学字彙》，韓語也用同形同義的 주관（主觀）。',
    sentence: {
      ja: '報告書には主観を入れずに事実だけを書く。',
      kana: 'ほうこくしょには しゅかんを いれずに じじつだけを かく。',
      zh: '報告書裡不摻入主觀看法，只寫事實。',
    },
  },
  {
    id: 'kyakkan',
    text: '客観',
    kana: 'きゃっかん',
    gloss: '客觀',
    ko: { hangul: '객관', hanja: '客觀' },
    origin: 'coined',
    sourceTerm: 'objectivity',
    note: '與「主観」同時期定型的成對概念詞，對譯英語 objectivity / object，連帶衍生出「客観的（객관적）」，成為中韓日三語共同高頻詞。',
    sentence: {
      ja: '問題を解決するには客観的な視点が必要だ。',
      kana: 'もんだいを かいけつするには きゃっかんてきな してんが ひつようだ。',
      zh: '要解決問題需要客觀的視角。',
    },
  },
  {
    id: 'shinkei',
    text: '神経',
    kana: 'しんけい',
    gloss: '神經',
    ko: { hangul: '신경', hanja: '神經' },
    origin: 'coined',
    sourceTerm: 'nerve',
    note: '早於明治維新：1774 年江戶蘭學者杉田玄白等人翻譯荷蘭解剖書《解体新書》時，合漢醫的「神気」與「経脈」創製「神経」，是日本蘭學譯詞的代表作。',
    sentence: {
      ja: '細かいところまで神経を使う仕事だ。',
      kana: 'こまかい ところまで しんけいを つかう しごとだ。',
      zh: '這是一份連細節都要費盡心思的工作。',
    },
  },
  {
    id: 'sanso',
    text: '酸素',
    kana: 'さんそ',
    gloss: '氧氣（元素名）',
    ko: { hangul: '산소', hanja: '酸素' },
    origin: 'coined',
    sourceTerm: 'oxygen',
    note: '江戶末期宇田川榕菴為化學譯著所造（「酸」＋「素」）。台灣中文改採「氧氣」，但韓語沿用日語譯詞 산소（酸素），因此看到 산소 要聯想日語「酸素」而不是字面找氧。',
    sentence: {
      ja: '植物は光合成をして酸素を作り出す。',
      kana: 'しょくぶつは こうごうせいをして さんそを つくりだす。',
      zh: '植物進行光合作用製造氧氣。',
    },
  },
  {
    id: 'suiso',
    text: '水素',
    kana: 'すいそ',
    gloss: '氫氣（元素名）',
    ko: { hangul: '수소', hanja: '水素' },
    origin: 'coined',
    sourceTerm: 'hydrogen',
    note: '同樣出自宇田川榕菴，依字源「生成水的元素」造出「水素」。台灣中文稱「氫氣」，韓國則延續日本命名寫作 수소（水素）。',
    sentence: {
      ja: '水は水素と酸素からできている。',
      kana: 'みずは すいそと さんそから できている。',
      zh: '水是由氫和氧組成的。',
    },
  },
  {
    id: 'jouhou',
    text: '情報',
    kana: 'じょうほう',
    gloss: '資訊、情報、消息',
    ko: { hangul: '정보', hanja: '情報' },
    origin: 'coined',
    sourceTerm: 'information',
    note: '明治時期先見於兵書對譯敵情報告，後在日俄戰爭前後於報刊普及成一般「消息、資訊」義。台灣日常較常說「資訊」，韓語則和日語一樣廣泛使用 정보（情報）。',
    sentence: {
      ja: '旅行の前に現地の交通情報を調べておく。',
      kana: 'りょこうの まえに げんちの こうつうじょうほうを しらべておく。',
      zh: '出發旅行前先把當地的交通資訊查好。',
    },
  },
  {
    id: 'bigaku',
    text: '美学',
    kana: 'びがく',
    gloss: '美學',
    ko: { hangul: '미학', hanja: '美學' },
    origin: 'coined',
    sourceTerm: 'aesthetics',
    note: '明治初年曾試過「美妙学」「審美学」，中江兆民《維氏美学》已用「美学」，《哲学字彙》1912 年第三版也正式改定為「美学」，中韓隨後沿用至今。',
    sentence: {
      ja: '彼女の作品には独特の美学が感じられる。',
      kana: 'かのじょの さくひんには どくとくの びがくが かんじられる。',
      zh: '從她的作品裡能感受到獨特的美學。',
    },
  },
  {
    id: 'kokusai',
    text: '国際',
    kana: 'こくさい',
    gloss: '國際',
    ko: { hangul: '국제', hanja: '國際' },
    origin: 'coined',
    sourceTerm: 'international',
    note: '明治時期從「各國交際」縮合造出「国際」以對應 international（如「国際公法」），現已成為中、日、韓最基礎的漢字詞之一。',
    sentence: {
      ja: '来月、東京で国際会議が開かれます。',
      kana: 'らいげつ、とうきょうで こくさいかいぎが ひらかれます。',
      zh: '下個月將在東京召開國際會議。',
    },
  },
  {
    id: 'toshokan',
    text: '図書館',
    kana: 'としょかん',
    gloss: '圖書館',
    ko: { hangul: '도서관', hanja: '圖書館' },
    origin: 'coined',
    sourceTerm: 'library',
    note: '明治初年日本曾使用「書籍館」「文庫」，1870 年代末起漸由「図書館」統一，屬於典型的「二字語基＋館」和製三字漢語，韓語同樣使用 도서관（圖書館）。',
    sentence: {
      ja: '週末は静かな図書館で本を借りて読みます。',
      kana: 'しゅうまつは しずかな としょかんで ほんを かりて よみます。',
      zh: '週末會在安靜的圖書館借書來看。',
    },
  },
];
