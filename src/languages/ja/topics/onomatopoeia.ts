/**
 * Japanese onomatopoeia & mimetic words (オノマトペ：擬声語・擬態語・擬情語).
 *
 * Every clickable `text` / `kana` pair follows `src/languages/ja/testKit.ts`:
 * - `text`: standard Japanese orthography (hiragana or katakana) with no romaji, brackets, or notes
 * - `kana`: pure hiragana reading (including katakana loan/mimetic words like ドキドキ → どきどき)
 * - `examples[].text`: clean natural Japanese sentence containing `item.text`
 * - `ko`: optional Korean equivalent in pure Hangul
 */

export type OnomatopoeiaKind = 'giongo' | 'gitaigo' | 'gijogo';
export type OnomatopoeiaSense = 'taste' | 'texture' | 'visual' | 'sound' | 'motion' | 'emotion' | 'weather';
export type OnomatopoeiaForm = 'abab' | 'a-tsu-b-ri' | 'a-n-b-ri' | 'ab-tsu' | 'a-long';

export interface OnomatopoeiaExample {
  text: string;
  gloss: string;
}

export interface OnomatopoeiaItem {
  id: string;
  text: string;
  kana: string;
  gloss: string;
  kind: OnomatopoeiaKind;
  sense: OnomatopoeiaSense;
  form: OnomatopoeiaForm;
  examples: [OnomatopoeiaExample, OnomatopoeiaExample];
  ko?: string;
  note?: string;
}

export interface VoicingContrastSide {
  text: string;
  kana: string;
  label: string;
  nuance: string;
  example: string;
  gloss: string;
}

export interface VoicingContrast {
  id: string;
  title: string;
  concept: string;
  light: VoicingContrastSide;
  heavy: VoicingContrastSide;
}

export interface VoicingException {
  text: string;
  kana: string;
  kindLabel: string;
  reason: string;
}

export interface KoJaMechanismRow {
  feature: string;
  jaRule: string;
  jaExamples: { text: string; kana: string; gloss: string }[];
  koRule: string;
  koExamples: { text: string; gloss: string }[];
  note: string;
}

export interface UsagePattern {
  id: string;
  pattern: string;
  title: string;
  summary: string;
  examples: { text: string; gloss: string; note?: string }[];
  pitfall?: {
    wrong: string;
    right: string;
    reason: string;
  };
}

export const KIND_LABEL: Record<OnomatopoeiaKind, { title: string; desc: string }> = {
  giongo: {
    title: '擬聲語',
    desc: '模擬自然界、物體或動作發出的實際聲音（日語常合稱「擬音語・擬声語」）。',
  },
  gitaigo: {
    title: '擬態語',
    desc: '描寫事物的外觀、觸感、口感、動作或狀態（沒有實際聲音）。',
  },
  gijogo: {
    title: '擬情語',
    desc: '描寫心理感受、情緒起伏與身體內在感覺。',
  },
};

export const SENSE_LABEL: Record<OnomatopoeiaSense, { title: string; desc: string }> = {
  taste: {
    title: '口感',
    desc: '形容料理的Q彈、酥脆、濃稠、焦香，以及餓肚子的感覺。',
  },
  texture: {
    title: '觸感',
    desc: '形容摸起來的蓬鬆、保濕、黏膩、光滑、粗糙或沁涼。',
  },
  visual: {
    title: '視覺',
    desc: '形容光澤亮度、表情、合身吻合、模糊不清或注視動作。',
  },
  sound: {
    title: '聲音',
    desc: '模擬敲擊、滴水、雷聲、昆蟲嗡嗡聲，乃至鴉雀無聲的靜止感。',
  },
  motion: {
    title: '動作',
    desc: '描寫滾動、旋轉、散落、巧遇、熟睡、偷偷行動或緊抱。',
  },
  emotion: {
    title: '情緒',
    desc: '描寫心動緊張、期待、煩躁、提心吊膽、悠閒、清爽或發呆。',
  },
  weather: {
    title: '天氣',
    desc: '描寫細雨、大雨、零星飄雨、暖陽、寒風呼嘯與風雨驟停。',
  },
};

export const FORM_LABEL: Record<OnomatopoeiaForm, { title: string; desc: string }> = {
  abab: {
    title: 'ABAB',
    desc: '兩拍重複兩次（もちもち、きらきら），描寫持續或反覆的狀態與聲音，數量最多。',
  },
  'a-tsu-b-ri': {
    title: 'AっBり',
    desc: '第二拍促音「っ」、結尾「り」（ぐっすり、しっとり、ぴったり），常描寫完整、到位或紮實的狀態。',
  },
  'a-n-b-ri': {
    title: 'AんBり',
    desc: '第二拍撥音「ん」、結尾「り」（のんびり、ふんわり、ぼんやり），語感比促音型更柔和、舒緩。',
  },
  'ab-tsu': {
    title: 'ABっ',
    desc: '促音「っ」結尾（ちらっ、ドキッ、ぴたっ），描寫短促的一瞬間，句中常接「と」。',
  },
  'a-long': {
    title: 'Aー',
    desc: '單拍拉長音（常收在「っ」或「ん」，如 じーっ、ぼーっ、シーン、ピューッ），描寫凝視、延續或一陣延展感。',
  },
};

export const ONOMATOPOEIA: OnomatopoeiaItem[] = [
  // ---- taste (口感, 8)
  {
    id: 'mochimochi',
    text: 'もちもち',
    kana: 'もちもち',
    gloss: 'Q彈有嚼勁、軟糯彈牙（麻糬、烏龍麵、麵包、水嫩肌膚）',
    kind: 'gitaigo',
    sense: 'taste',
    form: 'abab',
    ko: '쫄깃쫄깃',
    examples: [
      { text: 'この食パンはもちもちしていて美味しいです。', gloss: '這條吐司吃起來Q彈軟糯，非常好吃。' },
      { text: 'もちもちのうどんが食べたくなりました。', gloss: '突然好想吃口感Q彈的烏龍麵。' },
    ],
    note: '日本超商或烘焙店廣告極高頻詞；也可形容洗臉後肌膚水嫩有彈性（もちもち肌）。',
  },
  {
    id: 'sakusaku',
    text: 'さくさく',
    kana: 'さくさく',
    gloss: '輕脆酥鬆、咬下去鬆脆不硬（天婦羅、餅乾、可頌）；做事俐落順暢',
    kind: 'giongo',
    sense: 'taste',
    form: 'abab',
    ko: '바삭바삭',
    examples: [
      { text: '揚げたての天ぷらがさくさくで最高です。', gloss: '剛炸好的天婦羅酥酥脆脆的，棒透了。' },
      { text: '仕事がさくさく進んで早く終わりました。', gloss: '工作進度十分順暢，很快就做完了。' },
    ],
    note: '比 カリカリ 更輕盈蓬鬆；現在也常比喻電腦操作或工作推進「很順不卡」。',
  },
  {
    id: 'karikari',
    text: 'カリカリ',
    kana: 'かりかり',
    gloss: '香脆偏硬的酥脆（煎焦培根、烤吐司邊、章魚燒外皮）；焦躁易怒',
    kind: 'giongo',
    sense: 'taste',
    form: 'abab',
    ko: '바삭바삭',
    examples: [
      { text: 'ベーコンをカリカリに焼くのが好きです。', gloss: '我喜歡把培根煎得焦香酥脆。' },
      { text: '試験前で気が立ってカリカリしています。', gloss: '快考試了，他情緒緊繃、很容易煩躁。' },
    ],
    note: '表酥脆時多寫片假名 カリカリ；指人「為小事動怒、脾氣暴躁」也很常用。',
  },
  {
    id: 'torotoro',
    text: 'とろとろ',
    kana: 'とろとろ',
    gloss: '濃稠滑順、入口即化（融化起司、半熟蛋、燉肉）；昏昏欲睡',
    kind: 'gitaigo',
    sense: 'taste',
    form: 'abab',
    examples: [
      { text: 'チーズがとろとろに溶けて美味しそうです。', gloss: '起司融化得濃稠牽絲，看起來好好吃。' },
      { text: '角煮をとろとろになるまで煮込みました。', gloss: '把控肉慢燉到入口即化的程度。' },
    ],
    note: '也常用於形容眼皮沉重打瞌睡（とろとろと眠る）。',
  },
  {
    id: 'purupuru',
    text: 'ぷるぷる',
    kana: 'ぷるぷる',
    gloss: '水嫩彈跳、ㄉㄨㄞㄉㄨㄞ的（布丁、果凍、膠原蛋白）；冷到發抖',
    kind: 'gitaigo',
    sense: 'taste',
    form: 'abab',
    ko: '탱글탱글',
    examples: [
      { text: 'お皿を揺らすとプリンがぷるぷる揺れます。', gloss: '搖一下盤子，布丁就會ㄉㄨㄞㄉㄨㄞ地晃動。' },
      { text: '寒くて手足がぷるぷる震えています。', gloss: '冷到手腳都在微微發抖。' },
    ],
    note: '半濁音 ぷ 帶有小巧Q彈的可愛感；若換成濁音 ぶるぶる 則是「劇烈打哆嗦」。',
  },
  {
    id: 'pekopeko',
    text: 'ぺこぺこ',
    kana: 'ぺこぺこ',
    gloss: '肚子餓扁了；低頭哈腰、頻頻鞠躬討好',
    kind: 'gitaigo',
    sense: 'taste',
    form: 'abab',
    examples: [
      { text: '朝から何も食べていないのでお腹がぺこぺこです。', gloss: '從早上起什麼都沒吃，肚子餓扁了。' },
      { text: '上司にぺこぺこ頭を下げるのは疲れました。', gloss: '對上司低頭哈腰賠笑真是累壞了。' },
    ],
    note: '「お腹がぺこぺこ」是日常最自然的「好餓」，有時會加促音講「ぺっこぺこ」。',
  },
  {
    id: 'kongari',
    text: 'こんがり',
    kana: 'こんがり',
    gloss: '烤／煎得金黃焦香、色澤誘人（吐司、烤魚、餅乾）',
    kind: 'gitaigo',
    sense: 'taste',
    form: 'a-n-b-ri',
    ko: '노릇노릇',
    examples: [
      { text: 'トーストがこんがりきつね色に焼けました。', gloss: '吐司烤得金黃焦香，呈現金狐色了。' },
      { text: '秋刀魚をこんがり焼いて夕食に出しました。', gloss: '把秋刀魚烤得金黃香酥端上晚餐桌。' },
    ],
    note: '也可以用來形容海邊曬出來均勻健康的「小麥色肌膚」（こんがり日焼けする）。',
  },
  {
    id: 'horotsu',
    text: 'ほろっ',
    kana: 'ほろっ',
    gloss: '輕輕一夾就鬆軟化開（燉肉、酥餅）；眼淚滑落或微微動容',
    kind: 'gitaigo',
    sense: 'taste',
    form: 'ab-tsu',
    examples: [
      { text: 'よく煮込んだ肉が箸でほろっと崩れます。', gloss: '慢燉入味的肉用筷子一撥就鬆軟散開。' },
      { text: '手紙を読んでほろっと涙がこぼれました。', gloss: '讀了信之後，眼淚悄悄滑落下來。' },
    ],
    note: 'ABっ 型短促詞，句中大多接「と」或「っと」修飾動詞。',
  },

  // ---- texture (觸感, 8)
  {
    id: 'fuwafuwa',
    text: 'ふわふわ',
    kana: 'ふわふわ',
    gloss: '蓬鬆柔軟、輕飄飄（鬆餅、棉花糖、白雲、毛毯）',
    kind: 'gitaigo',
    sense: 'texture',
    form: 'abab',
    ko: '폭신폭신',
    examples: [
      { text: 'このカフェのパンケーキはふわふわで人気です。', gloss: '這家咖啡廳的鬆餅蓬鬆柔軟，很受歡迎。' },
      { text: '子猫の毛がふわふわでずっと触っていたいです。', gloss: '小貓的毛軟綿蓬鬆，讓人好想一直摸。' },
    ],
    note: '也能形容人心情飄飄然、做事不踏實（気分がふわふわする）。',
  },
  {
    id: 'shittori',
    text: 'しっとり',
    kana: 'しっとり',
    gloss: '微濕潤澤、保濕柔嫩（保養後肌膚、磅蛋糕）；沉靜柔和的氛圍',
    kind: 'gitaigo',
    sense: 'texture',
    form: 'a-tsu-b-ri',
    ko: '촉촉하다',
    examples: [
      { text: '化粧水をつけたら肌がしっとりしました。', gloss: '擦完化妝水後，皮膚變得水潤柔嫩。' },
      { text: 'このパウンドケーキはしっとりして食べやすいです。', gloss: '這個磅蛋糕口感濕潤不乾，很好入口。' },
    ],
    note: '日本保濕保養品與甜點包裝上最常見的關鍵字，屬於舒服不黏膩的微濕感。',
  },
  {
    id: 'betabeta',
    text: 'べたべた',
    kana: 'べたべた',
    gloss: '黏答答、黏膩不舒服（流汗、糖漿）；過於黏人親暱；到處貼滿',
    kind: 'gitaigo',
    sense: 'texture',
    form: 'abab',
    ko: '끈적끈적',
    examples: [
      { text: '夏は汗で背中がべたべたして気持ち悪いです。', gloss: '夏天流汗讓背部黏答答的，很不舒服。' },
      { text: '人前でべたべたするのは少し恥ずかしいです。', gloss: '在大家面前黏踢踢的，感覺有點害羞。' },
    ],
    note: '和 しっとり 相反，べたべた 是令人不愉快的黏膩。',
  },
  {
    id: 'tsurutsuru',
    text: 'つるつる',
    kana: 'つるつる',
    gloss: '光滑滑溜、不粗糙（溫泉後肌膚、結冰路面）；吸溜吸溜吃麵',
    kind: 'gitaigo',
    sense: 'texture',
    form: 'abab',
    ko: '매끈매끈',
    examples: [
      { text: '道が凍ってつるつるなので気をつけてください。', gloss: '路面結冰滑溜溜的，請小心走。' },
      { text: '冷たいそばをつるつると美味しく食べました。', gloss: '吸溜吸溜地把冰涼的蕎麥麵吃得津津有味。' },
    ],
    note: '也可以形容光頭或沒有毛髮的光滑表面。',
  },
  {
    id: 'sarasara',
    text: 'さらさら',
    kana: 'さらさら',
    gloss: '乾爽滑順不糾結（秀髮、細沙、清爽乳液）；小溪潺潺流過',
    kind: 'gitaigo',
    sense: 'texture',
    form: 'abab',
    ko: '뽀송뽀송',
    examples: [
      { text: '新しいシャンプーを使ったら髪がさらさらになりました。', gloss: '換了新洗髮精之後，頭髮變得柔順乾爽。' },
      { text: '砂浜の砂がさらさらしていて素足でも心地いいです。', gloss: '沙灘上的沙子細緻乾爽，光腳踩也很舒服。' },
    ],
    note: '與 ざらざら 成清濁對比；寫字流暢無阻也說「すらすら」或「さらさら書く」。',
  },
  {
    id: 'zarazara',
    text: 'ざらざら',
    kana: 'ざらざら',
    gloss: '粗糙、摸起來有顆粒刮手（貓舌頭、砂紙、沾沙的手）',
    kind: 'gitaigo',
    sense: 'texture',
    form: 'abab',
    ko: '까칠까칠',
    examples: [
      { text: '猫の舌はざらざらしていて紙やすりのようです。', gloss: '貓咪的舌頭粗粗刺刺的，就像砂紙一樣。' },
      { text: '冬になると乾燥で肌がざらざらします。', gloss: '一到冬天因為乾燥，皮膚摸起來粗糙不平。' },
    ],
    note: '濁音 ざ 讓原本細滑的 さらさら 變成帶有顆粒與摩擦感的不平質感。',
  },
  {
    id: 'funwari',
    text: 'ふんわり',
    kana: 'ふんわり',
    gloss: '輕柔蓬鬆、淡淡飄散（歐姆蛋、柔軟精香氣、輕輕包覆）',
    kind: 'gitaigo',
    sense: 'texture',
    form: 'a-n-b-ri',
    ko: '포근하다',
    examples: [
      { text: '卵をふんわり焼いたオムライスが絶品です。', gloss: '蛋包煎得輕柔蓬鬆的蛋包飯堪稱絕品。' },
      { text: '洗濯物から石けんの香りがふんわり漂います。', gloss: '洗好的衣服淡淡飄出肥皂的清香。' },
    ],
    note: '和 ふわふわ 同源，AんBり 型多了一層柔和包覆或微微飄散的氣氛。',
  },
  {
    id: 'hinyari',
    text: 'ひんやり',
    kana: 'ひんやり',
    gloss: '涼涼的、沁涼舒爽（早晚空氣、冰涼毛巾、磁磚地面）',
    kind: 'gitaigo',
    sense: 'texture',
    form: 'a-n-b-ri',
    examples: [
      { text: '秋になって朝晩の空気がひんやりしてきました。', gloss: '到了秋天，早晚的空氣開始涼涼的了。' },
      { text: '冷たいタオルを額に乗せるとひんやりして気持ちいいです。', gloss: '把冰毛巾敷在額頭上，冰冰涼涼的好舒服。' },
    ],
    note: '指比「冰凍刺骨」溫和、讓人感到清爽或微涼的觸覺。',
  },

  // ---- visual (視覺, 8)
  {
    id: 'kirakira',
    text: 'きらきら',
    kana: 'きらきら',
    gloss: '閃閃發亮、晶瑩剔透（水面陽光、星星、充滿憧憬的眼神）',
    kind: 'gitaigo',
    sense: 'visual',
    form: 'abab',
    ko: '반짝반짝',
    examples: [
      { text: '太陽の光で海面がきらきら輝いています。', gloss: '在陽光照耀下，海面閃閃發亮。' },
      { text: '子どもが目をきらきらさせて夢を語りました。', gloss: '孩子雙眼閃閃發光地說著自己的夢想。' },
    ],
    note: '正面清亮的小亮點，與刺眼強光的 ぎらぎら 剛好相反。',
  },
  {
    id: 'giragira',
    text: 'ぎらぎら',
    kana: 'ぎらぎら',
    gloss: '刺眼耀目、烈日灼人（盛夏太陽、油光、充滿企圖心或貪婪的眼神）',
    kind: 'gitaigo',
    sense: 'visual',
    form: 'abab',
    ko: '이글이글',
    examples: [
      { text: '真夏の太陽がぎらぎら照りつけて暑いです。', gloss: '盛夏的烈日刺眼地曝曬下來，好熱啊。' },
      { text: 'ネオンがぎらぎら光る繁華街を歩きました。', gloss: '走在霓虹燈閃得刺眼的熱鬧商圈。' },
    ],
    note: '濁音 ぎ 賦予強烈、灼熱、刺眼甚至有點壓迫感的視覺效果。',
  },
  {
    id: 'nikoniko',
    text: 'にこにこ',
    kana: 'にこにこ',
    gloss: '笑咪咪、和藹開朗地微笑（不帶惡意的親切笑容）',
    kind: 'gitaigo',
    sense: 'visual',
    form: 'abab',
    ko: '싱글벙글',
    examples: [
      { text: 'あの店員さんはいつもにこにこしていて親切です。', gloss: '那位店員總是笑咪咪的，非常親切。' },
      { text: '赤ちゃんがにこにこ笑うのを見ると癒やされます。', gloss: '看到小寶寶笑咪咪的樣子就被療癒了。' },
    ],
    note: '形容笑一次就微微一笑用 ABっ 型的「にこっ」。',
  },
  {
    id: 'niyaniya',
    text: 'にやにや',
    kana: 'にやにや',
    gloss: '竊笑、壞笑、意味深長地偷笑（打壞主意或自己偷樂）',
    kind: 'gitaigo',
    sense: 'visual',
    form: 'abab',
    examples: [
      { text: 'スマホを見ながら一人でにやにや笑っています。', gloss: '看著手機一個人在那邊偷笑。' },
      { text: '怪しくにやにや笑うので少し怖くなりました。', gloss: '他笑得賊兮兮的，讓人有點發毛。' },
    ],
    note: '與 にこにこ 同為微笑，但 にやにや 常帶點可疑、得意或令人不自在的語感。',
  },
  {
    id: 'pittari',
    text: 'ぴったり',
    kana: 'ぴったり',
    gloss: '剛剛好、完全合身、準時吻合（尺寸、時間、想法完全一致）',
    kind: 'gitaigo',
    sense: 'visual',
    form: 'a-tsu-b-ri',
    examples: [
      { text: 'このジャケットは肩幅がぴったり合います。', gloss: '這件外套的肩寬穿起來剛剛好合身。' },
      { text: '靴のサイズが私の足にぴったりでした。', gloss: '這雙鞋的尺寸跟我的腳完全合腳。' },
    ],
    note: '緊密貼合、沒有絲毫誤差。注意「ぴったりに」通常不自然，直接說「ぴったり合う」。',
  },
  {
    id: 'bonyari',
    text: 'ぼんやり',
    kana: 'ぼんやり',
    gloss: '模糊不清（霧中的山、記憶）；呆呆恍神、心不在焉',
    kind: 'gitaigo',
    sense: 'visual',
    form: 'a-n-b-ri',
    examples: [
      { text: '霧が濃くて遠くの山がぼんやり見えます。', gloss: '霧太濃了，遠處的山看起來模糊不清。' },
      { text: '休日の午後は窓の外をぼんやり眺めて過ごします。', gloss: '假日下午會呆呆地望著窗外度過。' },
    ],
    note: '兼有視覺上的「輪廓模糊」與狀態上的「放空發呆」。',
  },
  {
    id: 'chiratsu',
    text: 'ちらっ',
    kana: 'ちらっ',
    gloss: '瞥一眼、偷瞄一下、一閃而過、隱約露出',
    kind: 'gitaigo',
    sense: 'visual',
    form: 'ab-tsu',
    examples: [
      { text: '時計をちらっと見て席を立ちました。', gloss: '瞥了一眼手錶後便起身離席了。' },
      { text: 'カーテンの隙間から中がちらっと見えました。', gloss: '從窗簾縫隙隱約瞄到了裡面。' },
    ],
    note: '強調只發生在「一瞬間」，若變成頻繁偷瞄好幾眼則是 ちらちら。',
  },
  {
    id: 'jiitsu',
    text: 'じーっ',
    kana: 'じーっ',
    gloss: '目不轉睛地盯著看；一動不動地忍耐或等待',
    kind: 'gitaigo',
    sense: 'visual',
    form: 'a-long',
    examples: [
      { text: '犬が私の手にあるおやつをじーっと見つめています。', gloss: '狗狗目不轉睛地盯著我手上的點心。' },
      { text: '診察が終わるまでじーっと我慢しました。', gloss: '在看診結束前乖乖一動不動忍耐著。' },
    ],
    note: '長音「ー」把視線凝結住，加促音「っ」表示用力屏息不動（也常寫作 じっと）。',
  },

  // ---- sound (聲音, 8)
  {
    id: 'tonton',
    text: 'とんとん',
    kana: 'とんとん',
    gloss: '輕輕叩叩敲門、咚咚切菜、拍肩；進展順利；收支打平',
    kind: 'giongo',
    sense: 'sound',
    form: 'abab',
    ko: '똑똑',
    examples: [
      { text: 'ドアをとんとん叩く音が聞こえました。', gloss: '聽到了輕輕叩叩敲門的聲音。' },
      { text: '準備がとんとん拍子に進んで助かりました。', gloss: '準備工作進展得非常順利，幫了大忙。' },
    ],
    note: '「とんとん拍子」（一帆風順）與「収支がとんとん」（收支打平）都是常見慣用語。',
  },
  {
    id: 'dondon',
    text: 'どんどん',
    kana: 'どんどん',
    gloss: '咚咚重擊猛敲；接連不斷、迅速推進（進步很快、持續增加）',
    kind: 'giongo',
    sense: 'sound',
    form: 'abab',
    ko: '쾅쾅',
    examples: [
      { text: '毎日話していれば会話がどんどん上達します。', gloss: '只要每天開口說，對話能力就會飛快進步。' },
      { text: '遠慮しないでどんどん食べてください。', gloss: '別客氣，儘管大口多吃一點。' },
    ],
    note: '雖然是濁音，但在表示「どんどん上達する」（飛快進步）時語感非常正面積極。',
  },
  {
    id: 'perapera',
    text: 'ぺらぺら',
    kana: 'ぺらぺら',
    gloss: '（外語）非常流利、喋喋不休；紙張薄、快速翻書聲',
    kind: 'giongo',
    sense: 'sound',
    form: 'abab',
    examples: [
      { text: '彼女は日本語も韓国語もぺらぺらです。', gloss: '她日文跟韓文都講得超流利。' },
      { text: '辞書をぺらぺらめくって意味を調べました。', gloss: '嘩啦嘩啦翻動字典查了意思。' },
    ],
    note: '形容外語能力強在日常口語超常見；但若形容人「多嘴愛講八卦」則帶貶義。',
  },
  {
    id: 'potapota',
    text: 'ぽたぽた',
    kana: 'ぽたぽた',
    gloss: '小水滴一滴一滴輕輕落下（沒關緊的水龍頭、汗滴）',
    kind: 'giongo',
    sense: 'sound',
    form: 'abab',
    ko: '똑똑',
    examples: [
      { text: '水道の蛇口から水がぽたぽた落ちています。', gloss: '水龍頭的水正一滴一滴地滴下來。' },
      { text: '走ったあとに額から汗がぽたぽた垂れました。', gloss: '跑完步後，額頭上的汗水一滴滴滑落。' },
    ],
    note: '半濁音 ぽ 給人輕巧小水珠的感覺；大滴黏稠或量大時用 ぼたぼた。',
  },
  {
    id: 'botabota',
    text: 'ぼたぼた',
    kana: 'ぼたぼた',
    gloss: '大滴液體啪嗒啪嗒滴落（屋簷大雨滴、濃稠醬汁、大雨點）',
    kind: 'giongo',
    sense: 'sound',
    form: 'abab',
    ko: '뚝뚝',
    examples: [
      { text: '傘をさしても服に雨粒がぼたぼた落ちます。', gloss: '就算撐了傘，大雨滴還是啪嗒啪嗒掉在衣服上。' },
      { text: 'タレをたくさんつけたので机にぼたぼた垂れました。', gloss: '沾了太多醬汁，結果一大滴一大滴掉到桌上了。' },
    ],
    note: '濁音 ぼ 表現出液體「大顆、厚重、容易弄髒」的質感。',
  },
  {
    id: 'shiin',
    text: 'シーン',
    kana: 'しーん',
    gloss: '鴉雀無聲、一片寂靜（突然冷場、瞬間安靜下來）',
    kind: 'gitaigo',
    sense: 'sound',
    form: 'a-long',
    examples: [
      { text: '冗談を言ったのに教室がシーンとしてしまいました。', gloss: '明明講了笑話，教室卻突然一片死寂。' },
      { text: '終電のあと、駅の前がシーンと静まり返りました。', gloss: '末班車過後，車站前變得鴉雀無聲。' },
    ],
    note: '沒有聲音卻被畫成聲音詞的代表，漫畫裡只要空氣凝固就會寫上大大的「シーン」。',
  },
  {
    id: 'buun',
    text: 'ブーン',
    kana: 'ぶーん',
    gloss: '嗡嗡聲、低沉引擎聲（蚊子、蜜蜂、無人機、摩托車）',
    kind: 'giongo',
    sense: 'sound',
    form: 'a-long',
    examples: [
      { text: '耳元で蚊がブーンと飛んでいて眠れません。', gloss: '蚊子在耳邊嗡嗡飛來飛去，根本睡不著。' },
      { text: '空の上でドローンがブーンと音を立てています。', gloss: '天空中無人機正發出嗡嗡的聲響。' },
    ],
    note: '濁音 ブ 加上長音拉長，精準模擬持續不斷的低頻振動聲。',
  },
  {
    id: 'gorogoro',
    text: 'ごろごろ',
    kana: 'ごろごろ',
    gloss: '轟隆隆打雷、重物滾動；假日待在家無所事事躺著打滾',
    kind: 'giongo',
    sense: 'sound',
    form: 'abab',
    ko: '데굴데굴',
    examples: [
      { text: '遠くで雷がごろごろ鳴り始めました。', gloss: '遠方開始轟隆隆地打起雷來了。' },
      { text: '休日は部屋でごろごろしながら動画を見ます。', gloss: '休假日我都在房間裡躺著打滾看影片。' },
    ],
    note: '既能描寫雷聲和大石頭滾動的擬聲／擬態，也是年輕人講「在家耍廢」的超常用詞。',
  },

  // ---- motion (動作, 9)
  {
    id: 'korokoro',
    text: 'ころころ',
    kana: 'ころころ',
    gloss: '小而輕的東西咕嚕咕嚕滾動；說話立場反反覆覆、瞬間改變',
    kind: 'gitaigo',
    sense: 'motion',
    form: 'abab',
    ko: '대굴대굴',
    examples: [
      { text: '小さなどんぐりが坂道をころころ転がっていきます。', gloss: '小小的橡實沿著斜坡咕嚕咕嚕滾下去。' },
      { text: '気分や意見がころころ変わるのは困ります。', gloss: '心情或意見老是變來變去讓人很傷腦筋。' },
    ],
    note: '清音 こ 對應小巧圓物滾動；大西瓜或保齡球滾動則用濁音 ごろごろ。',
  },
  {
    id: 'kurukuru',
    text: 'くるくる',
    kana: 'くるくる',
    gloss: '輕快地團團轉、旋轉（風車、捲起紙張、靈活轉動、捲髮）',
    kind: 'gitaigo',
    sense: 'motion',
    form: 'abab',
    examples: [
      { text: '風を受けて風車がくるくる回っています。', gloss: '風車迎著風輕快地滴溜溜轉著。' },
      { text: 'パスタをフォークにくるくる巻いて食べました。', gloss: '把義大利麵在叉子上轉一圈捲起來吃。' },
    ],
    note: '清音 く 表示輕盈、小半徑、動作靈巧的旋轉。',
  },
  {
    id: 'guruguru',
    text: 'ぐるぐる',
    kana: 'ぐるぐる',
    gloss: '大幅度繞圈、團團打轉、緊緊纏繞（迷路繞圈、頭暈、纏圍巾）',
    kind: 'gitaigo',
    sense: 'motion',
    form: 'abab',
    examples: [
      { text: '道に迷って同じ場所をぐるぐる回ってしまいました。', gloss: '迷路了，結果在同一個地方繞了好幾圈。' },
      { text: '寒いので首にマフラーをぐるぐる巻きました。', gloss: '因為很冷，把圍巾一圈又一圈緊緊圍在脖子上。' },
    ],
    note: '濁音 ぐ 讓旋轉的範圍更大、力道更重，有時帶有「暈頭轉向、被困住」的意味。',
  },
  {
    id: 'barabara',
    text: 'ばらばら',
    kana: 'ばらばら',
    gloss: '零散四散、支離破碎、意見分歧；大顆粒劈啪散落',
    kind: 'gitaigo',
    sense: 'motion',
    form: 'abab',
    examples: [
      { text: 'チームの意見がばらばらでまとまりません。', gloss: '團隊的意見七零八落，始終無法整合。' },
      { text: '箱を落として中身が床にばらばらに散らばりました。', gloss: '把箱子摔到地上，裡面的東西散落一地。' },
    ],
    note: '和清音 はらはら、半濁音 ぱらぱら 相比，ばらばら 給人雜亂無章或大塊拆散的感覺。',
  },
  {
    id: 'battari',
    text: 'ばったり',
    kana: 'ばったり',
    gloss: '不期而遇、巧遇；突然倒下；聯絡或活動突然中斷',
    kind: 'gitaigo',
    sense: 'motion',
    form: 'a-tsu-b-ri',
    examples: [
      { text: '駅の前で高校時代の友人にばったり会いました。', gloss: '在車站前面巧遇了高中時代的朋友。' },
      { text: 'あまりの暑さに道端でばったり倒れてしまいました。', gloss: '因為實在太熱，在路邊突然昏倒了。' },
    ],
    note: '「ばったり会う」是日語表達「在路上巧遇」最道地的固定說法。',
  },
  {
    id: 'gussuri',
    text: 'ぐっすり',
    kana: 'ぐっすり',
    gloss: '熟睡、睡得很沉很香（一覺到天亮）',
    kind: 'gitaigo',
    sense: 'motion',
    form: 'a-tsu-b-ri',
    examples: [
      { text: '昨日はとても疲れていたのでぐっすり眠れました。', gloss: '昨天實在太累了，所以睡得特別沉、特別香。' },
      { text: '子どもがベッドでぐっすりと寝ています。', gloss: '小孩子正在床上熟睡著。' },
    ],
    note: '濁音開頭的正面例外之一！表示完全放鬆、深沉飽滿的優質睡眠。',
  },
  {
    id: 'kossori',
    text: 'こっそり',
    kana: 'こっそり',
    gloss: '偷偷地、悄悄地、不讓人發現地行動',
    kind: 'gitaigo',
    sense: 'motion',
    form: 'a-tsu-b-ri',
    examples: [
      { text: '家族を起こさないようにこっそり家を出ました。', gloss: '為了不吵醒家人，躡手躡腳地偷偷出門了。' },
      { text: '友達への誕生日プレゼントをこっそり準備しました。', gloss: '偷偷為朋友準備了生日驚喜禮物。' },
    ],
    note: '常和「そっと」（輕輕地）對照，こっそり 更強調「怕被別人發現」的心態。',
  },
  {
    id: 'furatsu',
    text: 'ふらっ',
    kana: 'ふらっ',
    gloss: '隨意逛進、信步順道去；突然頭暈腳步晃了一下',
    kind: 'gitaigo',
    sense: 'motion',
    form: 'ab-tsu',
    examples: [
      { text: '仕事の帰りに駅前の本屋へふらっと寄りました。', gloss: '下班回家的路上，隨意晃進了車站前的書店。' },
      { text: '立ち上がった瞬間にふらっとめまいがしました。', gloss: '站起來的那一瞬間突然暈眩晃了一下。' },
    ],
    note: '「ふらっと立ち寄る」（信步順道進去看看）是很有人情味的日常說法。',
  },
  {
    id: 'gyuutsu',
    text: 'ぎゅーっ',
    kana: 'ぎゅーっ',
    gloss: '緊緊抱住、用力捏緊或擠壓、揪心緊縮感',
    kind: 'gitaigo',
    sense: 'motion',
    form: 'a-long',
    examples: [
      { text: '久しぶりの再会に思わずぎゅーっと抱きしめました。', gloss: '久別重逢，忍不住緊緊抱住了對方。' },
      { text: 'レモンをぎゅーっと絞って料理にかけました。', gloss: '用力把檸檬擠出汁淋在料理上。' },
    ],
    note: '長音越拉越緊，把「使盡力氣緊壓／緊抱」的張力傳達出來（也常寫作 ぎゅっと）。',
  },

  // ---- emotion (情緒, 9)
  {
    id: 'dokidoki',
    text: 'ドキドキ',
    kana: 'どきどき',
    gloss: '撲通撲通心跳加速（緊張、心動、興奮、害怕）',
    kind: 'gijogo',
    sense: 'emotion',
    form: 'abab',
    ko: '두근두근',
    examples: [
      { text: '発表の順番が近づいて胸がドキドキします。', gloss: '快輪到我上台報告了，心臟撲通撲通跳。' },
      { text: '好きな人から連絡が来てドキドキしました。', gloss: '收到喜歡的人傳來的訊息，心動到心跳加速。' },
    ],
    note: '緊張、期待與戀愛的心動都可以用 ドキドキ，和韓語 두근두근 用法幾乎完全重疊。',
  },
  {
    id: 'wakuwaku',
    text: 'わくわく',
    kana: 'わくわく',
    gloss: '滿心期待、雀躍興奮、迫不及待',
    kind: 'gijogo',
    sense: 'emotion',
    form: 'abab',
    examples: [
      { text: '明日の旅行のことを考えるだけでわくわくします。', gloss: '光想到明天的旅行就覺得好期待、好興奮。' },
      { text: '新しいプロジェクトが始まってわくわくしています。', gloss: '新的企劃展開了，讓人滿心雀躍。' },
    ],
    note: '純粹正面的期待與興奮（不像 ドキドキ 也能用在恐怖或緊張）。',
  },
  {
    id: 'iraira',
    text: 'いらいら',
    kana: 'いらいら',
    gloss: '焦躁、煩躁、心浮氣躁、沉不住氣',
    kind: 'gijogo',
    sense: 'emotion',
    form: 'abab',
    examples: [
      { text: '電車がなかなか来なくていらいらします。', gloss: '電車一直不來，讓人好煩躁。' },
      { text: '忙しいときに何度も話しかけられていらいらしました。', gloss: '忙得要命時一直被搭話，讓人心浮氣躁。' },
    ],
    note: '清音卻表示負面情緒的例外之一！因為詞源來自植物細刺扎手（苛立つ）的刺痛感。',
  },
  {
    id: 'harahara',
    text: 'はらはら',
    kana: 'はらはら',
    gloss: '提心吊膽、捏一把冷汗；花瓣或眼淚輕輕飄落',
    kind: 'gijogo',
    sense: 'emotion',
    form: 'abab',
    examples: [
      { text: '試合の最後の展開にはらはらしました。', gloss: '比賽最後的發展讓人看了捏一把冷汗。' },
      { text: '桜の花びらが風に乗ってはらはら散っています。', gloss: '櫻花花瓣乘著風輕輕地紛紛飄落。' },
    ],
    note: '本義是輕薄之物紛紛飄落（桜がはらはら散る），引申為心裡七上八下地捏冷汗。',
  },
  {
    id: 'nonbiri',
    text: 'のんびり',
    kana: 'のんびり',
    gloss: '悠閒自在、慢條斯理、放鬆不趕時間',
    kind: 'gijogo',
    sense: 'emotion',
    form: 'a-n-b-ri',
    examples: [
      { text: '週末は温泉に入ってのんびり過ごしたいです。', gloss: '週末好想泡個溫泉，悠閒放鬆地度過。' },
      { text: '田舎でのんびりと暮らすのが夢です。', gloss: '在鄉下過著悠閒自在的生活是我的夢想。' },
    ],
    note: 'AんBり 型的代表詞，撥音「ん」帶來從容舒緩的節奏。',
  },
  {
    id: 'sukkiri',
    text: 'すっきり',
    kana: 'すっきり',
    gloss: '神清氣爽、暢快痛快；乾淨俐落清爽（版面、穿搭、問題解決）',
    kind: 'gijogo',
    sense: 'emotion',
    form: 'a-tsu-b-ri',
    examples: [
      { text: 'お風呂に入ったら気分がすっきりしました。', gloss: '洗完澡之後，整個人覺得神清氣爽。' },
      { text: '部屋を片づけて机の周りがすっきりしました。', gloss: '整理完房間，書桌周圍變得乾淨俐落。' },
    ],
    note: '無論是心情豁然開朗、鼻塞通暢，還是房間整齊不雜亂都能用 すっきり。',
  },
  {
    id: 'gakkari',
    text: 'がっかり',
    kana: 'がっかり',
    gloss: '失望、洩氣、垂頭喪氣（期待落空）',
    kind: 'gijogo',
    sense: 'emotion',
    form: 'a-tsu-b-ri',
    examples: [
      { text: '楽しみにしていた店が休みでがっかりしました。', gloss: '期待已久的店居然沒開，真是太失望了。' },
      { text: 'テストの結果が悪くてがっかりしています。', gloss: '考試成績不理想，正垂頭喪氣著。' },
    ],
    note: '比 ぼんやり、のんびり 多了促音「っ」，帶出期望瞬間跌落的頓挫感。',
  },
  {
    id: 'dokitsu',
    text: 'ドキッ',
    kana: 'どきっ',
    gloss: '心頭一震、嚇一跳、突然心動或心虛了一下',
    kind: 'gijogo',
    sense: 'emotion',
    form: 'ab-tsu',
    examples: [
      { text: '後ろから急に名前を呼ばれてドキッとしました。', gloss: '突然從背後被叫到名字，心頭嚇了一跳。' },
      { text: '核心を突く質問をされて思わずドキッとしました。', gloss: '被問到切中要害的問題，忍不住心虛了一下。' },
    ],
    note: 'ドキドキ 是持續跳動，ドキッ 則是那一瞬間「心臟漏跳一拍」的感覺。',
  },
  {
    id: 'bootsu',
    text: 'ぼーっ',
    kana: 'ぼーっ',
    gloss: '發呆、放空、頭腦昏沉恍神；火勢猛烈燃燒',
    kind: 'gijogo',
    sense: 'emotion',
    form: 'a-long',
    ko: '멍하니',
    examples: [
      { text: '寝不足で朝から頭がぼーっとしています。', gloss: '睡眠不足，從早上開始腦袋就昏昏沉沉在放空。' },
      { text: '疲れたときは何もしないでぼーっとするのが一番です。', gloss: '累的時候什麼都不做，放空發呆最棒了。' },
    ],
    note: '現代日語講「發呆、放空」最常用「ぼーっとする」（也常寫成 ぼうっとする）。',
  },

  // ---- weather (天氣, 6)
  {
    id: 'shitoshito',
    text: 'しとしと',
    kana: 'しとしと',
    gloss: '細雨綿綿、安靜無聲地下著（梅雨季、微涼細雨）',
    kind: 'giongo',
    sense: 'weather',
    form: 'abab',
    ko: '보슬보슬',
    examples: [
      { text: '朝から冷たい雨がしとしと降っています。', gloss: '從早上起冰涼的細雨就綿綿地下著。' },
      { text: '梅雨の時期はしとしと雨が続いて洗濯物が乾きません。', gloss: '梅雨季節細雨綿綿不斷，洗好的衣服都曬不乾。' },
    ],
    note: '幾乎只用於描寫安靜綿長的細雨。',
  },
  {
    id: 'zaazaa',
    text: 'ざあざあ',
    kana: 'ざあざあ',
    gloss: '大雨傾盆、嘩啦嘩啦下個不停（豪雨、大水流、收音機雜訊）',
    kind: 'giongo',
    sense: 'weather',
    form: 'abab',
    ko: '주룩주룩',
    examples: [
      { text: '夕立で雨がざあざあ降ってきました。', gloss: '午後雷陣雨，大雨嘩啦嘩啦地傾盆而下。' },
      { text: '外がざあざあ降りで出かけるのを諦めました。', gloss: '外面正下著傾盆大雨，只好放棄出門。' },
    ],
    note: '名詞用法「ざあざあ降り」（傾盆大雨）也非常常見。',
  },
  {
    id: 'parapara',
    text: 'ぱらぱら',
    kana: 'ぱらぱら',
    gloss: '稀疏零星落下（小雨）；炒飯粒粒分明；快速翻書頁',
    kind: 'giongo',
    sense: 'weather',
    form: 'abab',
    examples: [
      { text: 'さっきから雨がぱらぱらと降り始めました。', gloss: '剛才開始零零星星飄起雨來了。' },
      { text: '強火で炒めたのでチャーハンがぱらぱらに仕上がりました。', gloss: '用大火快炒，所以炒飯炒得粒粒分明。' },
    ],
    note: '半濁音 ぱ 表微細零星；大顆分散且雜亂則對應濁音 ばらばら。',
  },
  {
    id: 'pokapoka',
    text: 'ぽかぽか',
    kana: 'ぽかぽか',
    gloss: '暖洋洋、和煦溫暖（春陽曬在身上、喝完熱湯後身體暖呼呼）',
    kind: 'gitaigo',
    sense: 'weather',
    form: 'abab',
    ko: '따끈따끈',
    examples: [
      { text: '春の日差しがぽかぽか暖かくて眠くなります。', gloss: '春天的陽光暖洋洋的，讓人好想睡覺。' },
      { text: '生姜スープを飲んだら体の芯までぽかぽかになりました。', gloss: '喝了薑湯之後，身體從裡到外都暖呼呼的。' },
    ],
    note: '半濁音 ぽ 給人輕柔舒適的溫暖感，是春季天氣預報的愛用語。',
  },
  {
    id: 'pyuutsu',
    text: 'ピューッ',
    kana: 'ぴゅーっ',
    gloss: '寒風呼嘯吹過；飛快疾馳而過',
    kind: 'giongo',
    sense: 'weather',
    form: 'a-long',
    examples: [
      { text: '冷たい北風がピューッと吹き抜けていきました。', gloss: '冰冷的北風呼嘯著吹過去了。' },
      { text: '目の前を自転車がピューッと走り去りました。', gloss: '一台腳踏車咻的一聲從眼前飛馳而過。' },
    ],
    note: '若是持續不斷的狂風呼號，則寫作 ビュービュー（濁音更強勁）。',
  },
  {
    id: 'pitatsu',
    text: 'ぴたっ',
    kana: 'ぴたっ',
    gloss: '戛然而止（風雨、哭聲突然停）；緊密貼合、紋絲不動',
    kind: 'gitaigo',
    sense: 'weather',
    form: 'ab-tsu',
    examples: [
      { text: 'さっきまで強かった雨がぴたっと止みました。', gloss: '剛才還下很大的雨突然戛然而止了。' },
      { text: '壁にポスターをぴたっと貼り付けました。', gloss: '把海報平整緊密地貼在牆上。' },
    ],
    note: '與 ぴったり 同源，但 ABっ 型的 ぴたっ 更聚焦在「那一瞬間停住／貼上」。',
  },
];

export const VOICING_CONTRASTS: VoicingContrast[] = [
  {
    id: 'koro-goro',
    title: '滾動：ころころ vs ごろごろ',
    concept: '清音「こ」是小巧輕快的物品滾動；濁音「ご」變成大塊重物滾動、雷聲或人在沙發打滾。',
    light: {
      text: 'ころころ',
      kana: 'ころころ',
      label: '清音 こ',
      nuance: '小巧、輕快地滾動（彈珠、橡實、小鈴鐺）',
      example: '小さなどんぐりがころころ転がります。',
      gloss: '小小的橡實咕嚕咕嚕滾動。',
    },
    heavy: {
      text: 'ごろごろ',
      kana: 'ごろごろ',
      label: '濁音 ご',
      nuance: '厚重滾動、轟隆打雷、人躺著打滾耍廢',
      example: '雷がごろごろ鳴って雨が降りそうです。',
      gloss: '雷聲轟隆隆地響，感覺快下雨了。',
    },
  },
  {
    id: 'sara-zara',
    title: '觸感：さらさら vs ざらざら',
    concept: '清音「さ」是細緻滑順、毫無阻礙；濁音「ざ」立刻變成有顆粒、粗糙刮手。',
    light: {
      text: 'さらさら',
      kana: 'さらさら',
      label: '清音 さ',
      nuance: '乾爽柔順、細緻不黏膩（秀髮、細沙、清流）',
      example: '風になびくさらさらの髪がきれいです。',
      gloss: '隨風飄逸的柔順秀髮好漂亮。',
    },
    heavy: {
      text: 'ざらざら',
      kana: 'ざらざら',
      label: '濁音 ざ',
      nuance: '顆粒粗糙、刮手不平（貓舌頭、砂紙、乾裂皮膚）',
      example: '砂がついた手がざらざらしています。',
      gloss: '沾到沙子的手摸起來粗粗刺刺的。',
    },
  },
  {
    id: 'kira-gira',
    title: '光澤：きらきら vs ぎらぎら',
    concept: '清音「き」是可愛清亮的小閃爍；濁音「ぎ」是刺眼、灼熱甚至帶壓迫感的強光。',
    light: {
      text: 'きらきら',
      kana: 'きらきら',
      label: '清音 き',
      nuance: '星光、水波、晶瑩亮眼的正面閃耀',
      example: '夜空の星がきらきら輝いています。',
      gloss: '夜空中的星星閃閃發亮。',
    },
    heavy: {
      text: 'ぎらぎら',
      kana: 'ぎらぎら',
      label: '濁音 ぎ',
      nuance: '烈日刺眼、油光、過於強烈銳利的眼神',
      example: '真夏の太陽がぎらぎら照りつけます。',
      gloss: '盛夏的太陽刺眼地直射下來。',
    },
  },
  {
    id: 'ton-don',
    title: '敲擊：とんとん vs どんどん',
    concept: '清音「と」是輕巧有節奏的小聲敲；濁音「ど」力道與音量大增，還引申為勢如破竹。',
    light: {
      text: 'とんとん',
      kana: 'とんとん',
      label: '清音 と',
      nuance: '輕叩門板、切菜咚咚聲、進展平順',
      example: '肩をとんとんと優しく叩きました。',
      gloss: '輕輕拍了拍對方的肩膀。',
    },
    heavy: {
      text: 'どんどん',
      kana: 'どんどん',
      label: '濁音 ど',
      nuance: '重敲大門、接連不斷、勢頭猛烈地推進',
      example: 'ドアをどんどん叩く音が響きました。',
      gloss: '咚咚重敲門板的聲音響了起來。',
    },
  },
  {
    id: 'para-bara',
    title: '散落：ぱらぱら vs ばらばら',
    concept: '半濁音「ぱ」是細小微粒零星散開（不混亂）；濁音「ば」是大塊四散、支離破碎。',
    light: {
      text: 'ぱらぱら',
      kana: 'ぱらぱら',
      label: '半濁音 ぱ',
      nuance: '零星小雨、炒飯粒粒分明、輕快翻書頁',
      example: '雨がぱらぱらと降り始めました。',
      gloss: '雨零零星星地開始飄落了。',
    },
    heavy: {
      text: 'ばらばら',
      kana: 'ばらばら',
      label: '濁音 ば',
      nuance: '大塊散落一地、團體四分五裂、意見分歧',
      example: 'みんなの予定がばらばらで合いません。',
      gloss: '大家的行程七零八落，湊不到一起。',
    },
  },
  {
    id: 'hara-bara',
    title: '飄與散：はらはら vs ばらばら',
    concept: '清音「は」是輕薄花瓣優雅飄落；濁音「ば」是沉重或雜亂地四散崩解。',
    light: {
      text: 'はらはら',
      kana: 'はらはら',
      label: '清音 は',
      nuance: '花瓣・雪花輕輕飄落、令人捏一把冷汗',
      example: '桜の花びらがはらはらと舞い落ちます。',
      gloss: '櫻花花瓣輕輕飄落下來。',
    },
    heavy: {
      text: 'ばらばら',
      kana: 'ばらばら',
      label: '濁音 ば',
      nuance: '雜亂無章地散落、徹底解體不齊',
      example: '強風で書類がばらばらに飛び散りました。',
      gloss: '強風把文件吹得散落四處。',
    },
  },
  {
    id: 'kuru-guru',
    title: '旋轉：くるくる vs ぐるぐる',
    concept: '清音「く」是小巧靈活的轉圈；濁音「ぐ」是大範圍盤繞、緊緊纏住或頭暈轉向。',
    light: {
      text: 'くるくる',
      kana: 'くるくる',
      label: '清音 く',
      nuance: '小風車輕快旋轉、手指捲髮、表情靈動',
      example: '小さな風車がくるくる回ります。',
      gloss: '小風車輕快地轉啊轉。',
    },
    heavy: {
      text: 'ぐるぐる',
      kana: 'ぐるぐる',
      label: '濁音 ぐ',
      nuance: '繞大圈迷路、重重纏繞、腦袋暈頭轉向',
      example: '同じ場所をぐるぐる歩きました。',
      gloss: '在同一個地方繞了一圈又一圈。',
    },
  },
  {
    id: 'pota-bota',
    title: '滴落：ぽたぽた vs ぼたぼた',
    concept: '半濁音「ぽ」是一顆顆清澈小水滴；濁音「ぼ」是又大又重、令人困擾的液體啪嗒墜落。',
    light: {
      text: 'ぽたぽた',
      kana: 'ぽたぽた',
      label: '半濁音 ぽ',
      nuance: '小水滴或汗珠一滴滴落（點狀輕盈感）',
      example: '額の汗がぽたぽた落ちます。',
      gloss: '額頭上的汗珠一滴一滴滴落。',
    },
    heavy: {
      text: 'ぼたぼた',
      kana: 'ぼたぼた',
      label: '濁音 ぼ',
      nuance: '大顆水滴或濃稠醬汁啪嗒掉落（沉重易弄髒）',
      example: 'ソースがテーブルにぼたぼた垂れました。',
      gloss: '醬汁一大滴一大滴地滴到桌上了。',
    },
  },
];

export const VOICING_EXCEPTIONS: VoicingException[] = [
  {
    text: 'ぐっすり',
    kana: 'ぐっすり',
    kindLabel: '濁音卻非常正面舒適',
    reason: '「ぐっすり眠る」形容毫無雜念、香甜安穩的熟睡，這裡的濁音表「深沉、徹底」，而不是負面不舒服。',
  },
  {
    text: 'どんどん',
    kana: 'どんどん',
    kindLabel: '濁音用於積極進步',
    reason: '當「どんどん」表示「勢如破竹、飛快進步」（どんどん上手になる）時，完全沒有不舒服的語氣，而是強調速度與氣勢。',
  },
  {
    text: 'いらいら',
    kana: 'いらいら',
    kindLabel: '全清音卻是負面情緒',
    reason: '沒有任何濁音，卻表示「焦躁發火」。詞源來自植物的細刺（苛），描寫像小針一直扎著心頭那種坐立難安。',
  },
  {
    text: 'ぺこぺこ',
    kana: 'ぺこぺこ',
    kindLabel: '半濁音表飢餓與卑微',
    reason: '半濁音常給人輕巧可愛感，但「お腹がぺこぺこ」（餓扁）和「上司にぺこぺこ」（低頭哈腰）分別描寫凹陷的肚子與鞠躬幅度。',
  },
];

export const KO_JA_MECHANISMS: KoJaMechanismRow[] = [
  {
    feature: '大小・輕重對比',
    jaRule: '靠子音「清音／半濁音 ↔ 濁音」對立',
    jaExamples: [
      { text: 'ころころ', kana: 'ころころ', gloss: '小東西輕快滾' },
      { text: 'ごろごろ', kana: 'ごろごろ', gloss: '大東西重重滾' },
    ],
    koRule: '主要靠「陽性母音（ㅏ・ㅗ）↔ 陰性母音（ㅓ・ㅜ）」切換大小與明暗',
    koExamples: [
      { text: '대굴대굴', gloss: '小東西輕巧滾（陽性 ㅐ）' },
      { text: '데굴데굴', gloss: '較大東西滾（陰性 ㅓ）' },
    ],
    note: '核心原理完全不同：日語換的是「聲帶振不振動（清濁）」，韓語先換「口腔開合的母音（陰陽）」。',
  },
  {
    feature: '強弱升級階梯',
    jaRule: '通常只有兩階：清音／半濁音 → 濁音（少數三階：は／ぱ／ば）',
    jaExamples: [
      { text: 'きらきら', kana: 'きらきら', gloss: '清亮閃爍' },
      { text: 'ぎらぎら', kana: 'ぎらぎら', gloss: '刺眼強光' },
    ],
    koRule: '子音「平音 → 緊音 → 送氣音」三階疊加母音陰陽，組出超多細微層次',
    koExamples: [
      { text: '반짝반짝', gloss: '陽性 ㅏ：細碎閃亮' },
      { text: '번쩍번쩍', gloss: '陰性 ㅓ：大片強光閃耀' },
      { text: '때굴때굴', gloss: '緊音 ㄸ：滾得更有力' },
    ],
    note: '日語沒有韓文的緊音（ㄸ／ㄲ／ㅃ）與送氣音三元對立，所以日語多半呈現兩兩成對的「清 ↔ 濁」。',
  },
  {
    feature: '液體・聲音質感',
    jaRule: '半濁音 ぱ行／ぽ 偏輕細清脆；濁音 ば行／ぼ 偏大顆厚重',
    jaExamples: [
      { text: 'ぽたぽた', kana: 'ぽたぽた', gloss: '小水滴滴落' },
      { text: 'ぼたぼた', kana: 'ぼたぼた', gloss: '大滴啪嗒滴落' },
    ],
    koRule: '常以緊音收縮成小點感（똑똑），或換陰性母音 ㅜ 拉出大水滴感（뚝뚝）',
    koExamples: [
      { text: '똑똑', gloss: '陽性 ㅗ：小水滴輕滴／輕敲' },
      { text: '뚝뚝', gloss: '陰性 ㅜ：大滴接連墜落' },
    ],
    note: '兩種語言都能「用嘴型大小模擬水滴大小」：日語用 ぽ/ぼ，韓語用 ㅗ/ㅜ。',
  },
  {
    feature: '進到句子的詞性',
    jaRule: '大多當副詞（可直接修飾或加「と」），一部分接「する／だ／の」',
    jaExamples: [
      { text: 'わくわく', kana: 'わくわく', gloss: 'わくわくする（當動詞）' },
      { text: 'ぐっすり', kana: 'ぐっすり', gloss: 'ぐっすり眠る（直接當副詞）' },
    ],
    koRule: '多數直接＋「-하다」變完整形容詞或動詞；ABAB 型才容易拿掉 -하다 當副詞',
    koExamples: [
      { text: '쫄깃쫄깃하다', gloss: '＋-하다 作形容詞' },
      { text: '촉촉하다', gloss: 'AA 型不能單講「× 촉촉」' },
    ],
    note: '日語「もちもちのパン」能接「の」修飾名詞；韓語則換成形容詞詞尾「-한」（쫄깃쫄깃한 빵）。',
  },
];

export const USAGE_PATTERNS: UsagePattern[] = [
  {
    id: 'suru',
    pattern: '〜する',
    title: '動作・心理狀態動詞化（わくわくする、ドキドキする、いらいらする）',
    summary: '特別是擬情語與部分動作詞，接上「する」就成為自動詞；加「〜している」表示正在處於該狀態。',
    examples: [
      { text: '発表の前はいつもドキドキします。', gloss: '上台報告前總是會心跳加速。' },
      { text: '旅行が楽しみでわくわくしています。', gloss: '好期待去旅行，現在滿心雀躍。' },
      { text: '肌が乾燥してざらざらする。', gloss: '皮膚乾燥摸起來粗粗的。' },
    ],
  },
  {
    id: 'to',
    pattern: '〜と',
    title: '修飾動詞（ぐっすりと眠る、きらきらと光る）',
    summary: 'ABAB 型、AっBり、AんBり 後面的「と」常可省略；但 ABっ 型（ちらっ、ドキッ）與 Aー 型（じーっ、ぼーっ）幾乎一定要接「と」。',
    examples: [
      { text: '疲れていたのでぐっすりと眠りました。', gloss: '因為很累，所以沉沉睡了一覺。（「と」可省）' },
      { text: '時計をちらっと見て部屋を出た。', gloss: '瞥了一眼手錶便走出房間。（「と」通常不省）' },
      { text: '窓の外をぼーっと眺めていた。', gloss: '一直呆呆地望著窗外發呆。' },
    ],
  },
  {
    id: 'da-no',
    pattern: '〜だ／〜の',
    title: '當形容詞述語與修飾名詞（ぺこぺこだ、もちもちのパン）',
    summary: '描寫性質或狀態的擬態語可當作「な形容詞」使用，放句尾用「〜だ／〜です」，修飾名詞最常用「〜の」（或「〜な」）。',
    examples: [
      { text: '朝から何も食べていないからお腹がぺこぺこだ。', gloss: '從早上起都沒吃東西，肚子餓扁了。' },
      { text: 'もちもちのパンを買ってきました。', gloss: '買了口感Q彈的麵包回來。' },
      { text: 'ふわふわな毛布にくるまって寝ました。', gloss: '蓋著蓬鬆軟綿的毛毯睡覺了。' },
    ],
  },
  {
    id: 'ni',
    pattern: '〜に',
    title: '表示「變成的結果」才用 〜に，不能隨便加！',
    summary: '「〜に」不是萬用副詞記號，只用在「經過某個動作而變成那個狀態」（把培根煎成酥脆、起司融化成濃稠、身體暖起來）。單純修飾狀態或瞬間動作時不能加「に」。',
    examples: [
      { text: 'ベーコンをカリカリに焼く。', gloss: '把培根煎得（變成）酥酥脆脆的。' },
      { text: 'チーズがとろとろに溶けました。', gloss: '起司融化得（變成）濃稠滑順了。' },
      { text: '体がぽかぽかに温まりました。', gloss: '身體暖呼呼地暖和起來了。' },
    ],
    pitfall: {
      wrong: 'ぴったりに合う ／ ぐっすりに眠る ／ ドキッにする',
      right: 'ぴったり合う ／ ぐっすり眠る ／ ドキッとする',
      reason: '「ぴったり」「ぐっすり」本身就已經是副詞（直接修飾或接「と」），不是「變成某個結果」，在這裡加上「に」就不自然（但表時間的「3時ぴったりに着いた」可以用 に）；「ドキッ」等 ABっ 型則固定接「とする」。',
    },
  },
];

/** Curated ordering for the Korean-Japanese correspondence quick table. */
export const KO_JA_FEATURED_IDS = [
  'mochimochi',
  'fuwafuwa',
  'dokidoki',
  'sakusaku',
  'shittori',
  'betabeta',
  'tsurutsuru',
  'sarasara',
  'zarazara',
  'purupuru',
  'kongari',
  'kirakira',
  'giragira',
  'nikoniko',
  'korokoro',
  'gorogoro',
  'potapota',
  'botabota',
  'shitoshito',
  'zaazaa',
] as const;

export function findOnomatopoeia(text: string): OnomatopoeiaItem | undefined {
  return ONOMATOPOEIA.find((item) => item.text === text);
}
