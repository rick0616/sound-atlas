/**
 * Korean reduplicated adjectives & ideophones (첩어 형용사 · 의태어).
 *
 * Keep `item.text`, `item.adverbStem`, `item.pair.text`, `SOUND_SYMBOL_GROUPS`
 * `forms[].text`, and `COLOR_REDUPS` Korean fields as pure Hangul syllables
 * (no spaces or punctuation) so clicking any term cleanly triggers TTS,
 * `analyzeKorean`, and dictionary links.
 */

export type RedupCategory = 'food' | 'texture' | 'visual' | 'feeling';
export type RedupPattern = 'aa' | 'abab' | 'abcb';

export interface RedupItem {
  id: string;
  text: string;
  adverbStem?: string;
  pair?: { text: string; diff: string };
  category: RedupCategory;
  pattern: RedupPattern;
  meaning: string;
  example: { text: string; gloss: string };
  note?: string;
}

export interface SoundSymbolGroup {
  id: string;
  kind: 'vowel' | 'consonant';
  title: string;
  concept: string;
  forms: {
    label: string;
    text: string;
    nuance: string;
    example: string;
    gloss: string;
  }[];
}

export interface ColorRedupRow {
  base: string;
  bright: string;
  dark?: string;
  meaning: string;
  note: string;
}

export const CATEGORY_LABEL: Record<RedupCategory, { title: string; desc: string }> = {
  food: {
    title: '口感・食物',
    desc: '吃播（먹방）、點餐、形容料理酥脆、Q彈、水潤、熱騰騰或受潮必備。',
  },
  texture: {
    title: '觸感・材質',
    desc: '摸起來軟綿、蓬鬆、光滑、乾爽、黏答答、粗糙或硬邦邦。',
  },
  visual: {
    title: '外型・視覺',
    desc: '圓滾滾、凹凸不平、五顏六色、歪七扭八、閃閃發亮或小巧精緻。',
  },
  feeling: {
    title: '情緒・狀態',
    desc: '心動、心神不寧、毛毛的不爽快、驚險、模稜兩可、頭暈或熱鬧吵雜。',
  },
};

export const PATTERN_LABEL: Record<RedupPattern, { title: string; desc: string }> = {
  aa: {
    title: 'AA형（單字重疊）',
    desc: '同一個音節重複兩次＋하다（촉촉하다、빵빵하다、찝찝하다），短促有力。',
  },
  abab: {
    title: 'ABAB형（雙字完全重疊）',
    desc: '兩音節完整重複＋하다（바삭바삭하다、말랑말랑하다），去掉 하다 多半也能直接當副詞用。',
  },
  abcb: {
    title: 'ABCB 變調疊字',
    desc: '後半段換母音或子音的不完全重疊（울퉁불퉁하다、알록달록하다、삐뚤빼뚤하다），特別擅長描寫「不規則、參差、紛雜、生動」。',
  },
};

export const SOUND_SYMBOL_GROUPS: SoundSymbolGroup[] = [
  {
    id: 'vowel-round',
    kind: 'vowel',
    title: '圓圓的（ㅗ vs ㅜ）',
    concept: '陽性母音 ㅗ 顯得小巧圓滾、討喜；陰性母音 ㅜ 偏向較大、厚實或個性圓融。',
    forms: [
      {
        label: '陽性母音 ㅗ',
        text: '동글동글하다',
        nuance: '小巧圓滾滾、可愛（小石頭、小狗眼睛、飯糰）',
        example: '강아지 눈이 동글동글해서 너무 귀여워요.',
        gloss: '小狗的眼睛圓滾滾的好可愛。',
      },
      {
        label: '陰性母音 ㅜ',
        text: '둥글둥글하다',
        nuance: '較大的圓形、平滑圓潤，也常用來形容為人處事「圓融」',
        example: '그 친구는 성격이 둥글둥글해서 누구와도 잘 지내요.',
        gloss: '那位朋友個性很圓融，跟誰都處得很好。',
      },
    ],
  },
  {
    id: 'vowel-sparkle',
    kind: 'vowel',
    title: '閃閃發亮（ㅏ vs ㅓ）',
    concept: '陽性母音 ㅏ 偏向細碎靈動的小亮點；陰性母音 ㅓ 偏向大片刺眼或震撼的強光。',
    forms: [
      {
        label: '陽性母音 ㅏ',
        text: '반짝반짝하다',
        nuance: '細碎亮點一閃一閃（星星、亮片、期待發亮的眼神）',
        example: '밤하늘의 별이 반짝반짝 빛나요.',
        gloss: '夜空中的星星一閃一閃地發亮。',
      },
      {
        label: '陰性母音 ㅓ',
        text: '번쩍번쩍하다',
        nuance: '大片強光閃耀（閃電、霓虹燈、金光閃閃）',
        example: '번개가 번쩍번쩍 치고 있어요.',
        gloss: '閃電一直在轟然閃爍。',
      },
    ],
  },
  {
    id: 'vowel-soft',
    kind: 'vowel',
    title: '軟綿 vs 軟爛（ㅏ vs ㅜ/ㅓ）',
    concept: '同樣是「軟」，陽性母音偏向有彈性的軟Q；陰性母音偏向失去支撐的濕軟、軟爛。',
    forms: [
      {
        label: '陽性母音 ㅏ',
        text: '말랑말랑하다',
        nuance: '軟Q有彈性、摸起來很療癒（麻糬、軟糖、貓肉球）',
        example: '이 떡은 말랑말랑해서 식어도 맛있어요.',
        gloss: '這塊年糕軟Q軟Q的，就算冷掉也很好吃。',
      },
      {
        label: '陰性母音 ㅜ/ㅓ',
        text: '물렁물렁하다',
        nuance: '偏濕軟、爛軟沒彈性（過熟的水果、壓下去會陷進去的豆腐）',
        example: '복숭아가 너무 익어서 물렁물렁해졌어요.',
        gloss: '水蜜桃太熟了，變得軟趴趴的。',
      },
    ],
  },
  {
    id: 'vowel-pattern',
    kind: 'vowel',
    title: '五彩 vs 斑駁（ㅏ/ㅗ vs ㅓ/ㅜ）',
    concept: '聲母結構完全相同，只換陰陽母音，語氣就從「繽紛好看」翻成「雜亂髒汙」。',
    forms: [
      {
        label: '陽性 ㅏ/ㅗ',
        text: '알록달록하다',
        nuance: '五顏六色、鮮豔可愛（彩色花朵、糖果、花布），多半是褒義',
        example: '가을 단풍이 알록달록하게 물들었어요.',
        gloss: '秋天的楓葉染得五彩繽紛。',
      },
      {
        label: '陰性 ㅓ/ㅜ',
        text: '얼룩덜룩하다',
        nuance: '大片斑駁、花一塊黑一塊不均勻（衣服沾到污漬、褪色牆面）',
        example: '비에 젖어서 바지가 얼룩덜룩해졌어요.',
        gloss: '被雨淋濕後，褲子變得一塊一塊花花的。',
      },
    ],
  },
  {
    id: 'vowel-golden',
    kind: 'vowel',
    title: '金黃焦香 vs 暗黃陳舊（ㅗ vs ㅜ）',
    concept: '陽性 ㅗ 聽起來像食物剛烤好誘人的金黃；陰性 ㅜ 則像放久了泛黃變暗。',
    forms: [
      {
        label: '陽性母音 ㅗ',
        text: '노릇노릇하다',
        nuance: '煎烤得金黃酥香、剛剛好熟透誘人（烤魚、煎餅、吐司）',
        example: '생선을 노릇노릇하게 구웠어요.',
        gloss: '把魚煎得金黃香酥。',
      },
      {
        label: '陰性母音 ㅜ',
        text: '누릇누릇하다',
        nuance: '偏暗泛黃、沒那麼鮮亮（舊紙張、略微枯黃）',
        example: '오래된 책 페이지가 누릇누릇해요.',
        gloss: '舊書的書頁泛黃了。',
      },
    ],
  },
  {
    id: 'cons-firm',
    kind: 'consonant',
    title: '結實・穩固三階（ㄷ → ㄸ → ㅌ）',
    concept: '平音（ㄷ）是基本程度；緊音（ㄸ）把力道壓緊；送氣音（ㅌ）氣流更強，常見於基礎紮實。',
    forms: [
      {
        label: '平音 ㄷ',
        text: '단단하다',
        nuance: '堅硬、結實、堅定（材質硬、決心堅定）',
        example: '껍질이 꽤 단단해서 조심히 까야 해요.',
        gloss: '外殼相當堅硬，得小心剝開。',
      },
      {
        label: '緊音 ㄸ',
        text: '딴딴하다',
        nuance: '緊實、繃得很硬、硬邦邦（肌肉結實、語氣強硬）',
        example: '운동해서 팔 근육이 딴딴해졌어요.',
        gloss: '運動之後手臂肌肉變得很結實。',
      },
      {
        label: '送氣音 ㅌ',
        text: '탄탄하다',
        nuance: '結構紮實穩固、底氣十足（實力、劇本、財力穩固）',
        example: '이 드라마는 스토리가 정말 탄탄해요.',
        gloss: '這部劇的劇情結構非常紮實。',
      },
    ],
  },
  {
    id: 'cons-dark',
    kind: 'consonant',
    title: '漆黑・渺茫三階（ㄱ → ㄲ → ㅋ）',
    concept: '從「遠到看不見」升級到「黑漆漆」，再到「伸手不見五指、毫無頭緒」。',
    forms: [
      {
        label: '平音 ㄱ',
        text: '감감하다',
        nuance: '杳無音訊、記憶遙遠渺茫（常用 감감무소식）',
        example: '편지를 보냈는데 아직도 소식이 감감해요.',
        gloss: '信寄出去了，到現在還是杳無音訊。',
      },
      {
        label: '緊音 ㄲ',
        text: '깜깜하다',
        nuance: '黑漆漆的、看不見（關燈的房間、深夜沒路燈）',
        example: '밤이라서 골목길이 깜깜해요.',
        gloss: '因為是晚上，巷子裡黑漆漆的。',
      },
      {
        label: '送氣音 ㅋ',
        text: '캄캄하다',
        nuance: '伸手不見五指的漆黑，也常用於「前途一片茫然」',
        example: '정전이 돼서 앞이 캄캄했어요.',
        gloss: '停電了，眼前一片漆黑。',
      },
    ],
  },
  {
    id: 'cons-sticky',
    kind: 'consonant',
    title: '黏答答升級（끈적 → 찐득）',
    concept: '緊音 ㅉ 搭配前收音重音，把「黏呼呼」的不適感拉到最高。',
    forms: [
      {
        label: '一般黏濕',
        text: '끈적끈적하다',
        nuance: '黏答答、黏糊糊（流汗後的皮膚、沾到糖漿的桌面）',
        example: '습도가 높아서 피부가 끈적끈적해요.',
        gloss: '濕度很高，皮膚黏答答的。',
      },
      {
        label: '緊音升級 ㅉ',
        text: '찐득찐득하다',
        nuance: '又濃又黏、甩都甩不掉的超黏稠感（麥芽糖、膠水）',
        example: '꿀이 손에 묻어서 찐득찐득해요.',
        gloss: '蜂蜜沾到手上，變得超黏糊糊的。',
      },
    ],
  },
];

export const REDUPLICATED: RedupItem[] = [
  // ---- food (口感・食物, 11)
  {
    id: 'basakbasak',
    text: '바삭바삭하다',
    adverbStem: '바삭바삭',
    category: 'food',
    pattern: 'abab',
    meaning: '酥脆、卡滋卡滋（炸雞、餅乾、煎餅邊緣）',
    example: { text: '이 집 치킨은 식어도 바삭바삭해요.', gloss: '這家店的炸雞就算冷掉還是很酥脆。' },
    note: '日常吃播常直接簡稱「바삭하다」；發生緊音化與激音化唸 [바삭빠사카다]。',
  },
  {
    id: 'jjolgitjjolgit',
    text: '쫄깃쫄깃하다',
    adverbStem: '쫄깃쫄깃',
    category: 'food',
    pattern: 'abab',
    meaning: 'Q彈有嚼勁（年糕、烏龍麵、魷魚、珍珠）',
    example: { text: '떡볶이 떡이 정말 쫄깃쫄깃하네요.', gloss: '辣炒年糕的年糕真的好Q彈呢。' },
    note: '吃播必學詞！常省一半說「쫄깃하다」或「쫀득쫀득하다」（偏軟糯黏牙的Q，像麻糬或布朗尼）。',
  },
  {
    id: 'mallangmallang',
    text: '말랑말랑하다',
    adverbStem: '말랑말랑',
    pair: { text: '물렁물렁하다', diff: '陰性母音：偏濕軟爛軟（熟透水果），無彈性' },
    category: 'food',
    pattern: 'abab',
    meaning: '軟Q、軟綿有彈性（棉花糖、軟糖、麻糬）',
    example: { text: '갓 만든 떡이라서 아주 말랑말랑해요.', gloss: '剛做好的年糕，所以非常軟Q。' },
    note: '也可以用來形容頭腦靈活、不死板（말랑말랑한 생각）。',
  },
  {
    id: 'chokchok',
    text: '촉촉하다',
    category: 'food',
    pattern: 'aa',
    meaning: '濕潤多汁、水潤保濕（蛋糕、肉汁、敷完面膜的皮膚）',
    example: { text: '겉은 바삭하고 속은 촉촉해요.', gloss: '外皮酥脆，裡面多汁濕潤。（外酥內嫩）' },
    note: '韓國人超愛說「겉바속촉」（겉은 바삭하고 속은 촉촉하다 的縮寫）。保養品廣告也天天出現。',
  },
  {
    id: 'ttakkeunttakkeun',
    text: '따끈따끈하다',
    adverbStem: '따끈따끈',
    category: 'food',
    pattern: 'abab',
    meaning: '熱騰騰、剛出爐暖呼呼（熱湯、剛烤好的麵包、最新消息）',
    example: { text: '겨울에는 따끈따끈한 국물이 최고예요.', gloss: '冬天還是熱騰騰的湯最棒了。' },
    note: '比喻用法超常見：「따끈따끈한 신곡 / 뉴스」（剛出爐熱騰騰的新歌／最新消息）。',
  },
  {
    id: 'noreutnoreut',
    text: '노릇노릇하다',
    adverbStem: '노릇노릇',
    pair: { text: '누릇누릇하다', diff: '陰性母音：偏暗泛黃（舊紙、枯黃）' },
    category: 'food',
    pattern: 'abab',
    meaning: '烤／煎得金黃焦香（烤肉、煎餅、吐司）',
    example: { text: '전을 앞뒤로 노릇노릇하게 부쳤어요.', gloss: '把煎餅兩面煎得金黃酥香。' },
    note: '注意收音變化：ㅅ 先鼻音化成 ㄴ，後面 ㅅ+ㅎ 激音化成 ㅌ，唸 [노른노르타다]。',
  },
  {
    id: 'taenggeultaenggeul',
    text: '탱글탱글하다',
    adverbStem: '탱글탱글',
    category: 'food',
    pattern: 'abab',
    meaning: '飽滿彈牙、水嫩緊實（果凍、鮮蝦、魚蛋、水煮蛋蛋白）',
    example: { text: '새우 살이 탱글탱글해서 씹는 맛이 좋아요.', gloss: '蝦肉好彈牙，口感很棒。' },
    note: '跟 탱탱하다 同源，疊成 ABAB 後多了圓潤彈跳的可愛感，常用於生鮮海產與果凍。',
  },
  {
    id: 'kkudeokkkudeok',
    text: '꾸덕꾸덕하다',
    adverbStem: '꾸덕꾸덕',
    category: 'food',
    pattern: 'abab',
    meaning: '濃稠綿密、微微收乾的濃郁感（希臘優格、濃起司、布朗尼）',
    example: { text: '요즘 꾸덕꾸덕한 그릭요거트가 인기예요.', gloss: '最近濃郁綿密的希臘優格很受歡迎。' },
    note: '這幾年韓國甜點與咖啡廳打卡超高頻詞（常簡說 꾸덕하다），形容「濃到用湯匙挖不會滴下來」的口感。',
  },
  {
    id: 'sagaksagak',
    text: '사각사각하다',
    adverbStem: '사각사각',
    pair: { text: '서걱서걱하다', diff: '陰性母音：偏粗大鬆散的「沙沙」聲（大塊西瓜、雪堆、生蘿蔔）' },
    category: 'food',
    pattern: 'abab',
    meaning: '清脆爽口、咬下去「咔嚓咔嚓」（蘋果、水梨、高麗菜絲）',
    example: { text: '아침에 먹는 사과는 사각사각해서 상쾌해요.', gloss: '早上吃的蘋果脆脆的好清爽。' },
    note: '바삭 是油炸／烘烤的「酥脆」；사각 則專指水果、生菜富含水分的「清脆」。',
  },
  {
    id: 'nungnuk',
    text: '눅눅하다',
    category: 'food',
    pattern: 'aa',
    meaning: '受潮軟掉、悶濕不脆（放久的洋芋片、梅雨季的棉被）',
    example: { text: '봉지를 안 닫았더니 과자가 눅눅해졌어요.', gloss: '沒把袋子封起來，餅乾受潮軟掉了。' },
    note: '是 바삭바삭하다 的反義詞。因為 ㄱ+ㄴ 鼻音化與 ㄱ+ㅎ 激音化，唸作 [눙누카다]。',
  },
  {
    id: 'singsing',
    text: '싱싱하다',
    category: 'food',
    pattern: 'aa',
    meaning: '新鮮生猛、水靈靈（剛摘的蔬菜、現撈海鮮）',
    example: { text: '시장에서 싱싱한 야채를 사 왔어요.', gloss: '從市場買了新鮮的蔬菜回來。' },
    note: '比漢字詞 신선하다 更口語生動，買菜、挑水果或看生魚片時最常講。',
  },

  // ---- texture (觸感・材質, 10)
  {
    id: 'bodeulbodeul',
    text: '보들보들하다',
    adverbStem: '보들보들',
    pair: { text: '부들부들하다', diff: '陰性母音：軟塌無力、或嚇到／氣到「微微發抖」' },
    category: 'texture',
    pattern: 'abab',
    meaning: '柔柔滑滑、毛絨軟綿（小貓毛、嬰兒臉頰、柔軟毛毯）',
    example: { text: '고양이 털이 보들보들해서 계속 만지고 싶어요.', gloss: '貓咪的毛好柔好軟，讓人一直想摸。' },
  },
  {
    id: 'poksinpoksin',
    text: '폭신폭신하다',
    adverbStem: '폭신폭신',
    category: 'texture',
    pattern: 'abab',
    meaning: '蓬鬆柔軟、踩／躺下去有彈性（羽絨枕、鬆餅、雪地）',
    example: { text: '호텔 침대가 폭신폭신해서 잠이 잘 와요.', gloss: '飯店的床好蓬鬆柔軟，很好睡。' },
    note: '發生緊音化，唸 [폭씬폭씬하다]。',
  },
  {
    id: 'pposongpposong',
    text: '뽀송뽀송하다',
    adverbStem: '뽀송뽀송',
    category: 'texture',
    pattern: 'abab',
    meaning: '乾爽蓬鬆、不油不濕（曬過太陽的棉被、控油蜜粉後的臉）',
    example: { text: '빨래를 햇볕에 말렸더니 뽀송뽀송해요.', gloss: '衣服在太陽下曬乾後，變得很乾爽蓬鬆。' },
    note: '韓國美妝品與洗衣精廣告愛用詞，跟 끈적끈적하다（黏濕）剛好相反。',
  },
  {
    id: 'maekkeunmaekkeun',
    text: '매끈매끈하다',
    adverbStem: '매끈매끈',
    category: 'texture',
    pattern: 'abab',
    meaning: '光滑平順、零顆粒感（陶瓷、剝殼水煮蛋、修長的腿）',
    example: { text: '도자기 표면이 매끈매끈해요.', gloss: '陶瓷的表面非常光滑。' },
    note: '跟 미끌미끌하다 的差別：매끈 是「平滑好摸」，미끌 是「滑溜到快跌倒」。',
  },
  {
    id: 'mikkeulmikkeul',
    text: '미끌미끌하다',
    adverbStem: '미끌미끌',
    category: 'texture',
    pattern: 'abab',
    meaning: '滑溜溜、很滑易打滑（結冰路面、肥皂、塗滿乳液的手）',
    example: { text: '비가 와서 계단이 미끌미끌하니 조심하세요.', gloss: '下雨階梯很滑，請小心走。' },
  },
  {
    id: 'kkachilkkachil',
    text: '까칠까칠하다',
    adverbStem: '까칠까칠',
    category: 'texture',
    pattern: 'abab',
    meaning: '粗糙刺刺的；脾氣急躁愛挑剔（鬍渣、乾燥皮膚、人很難搞）',
    example: { text: '면도를 안 해서 턱이 까칠까칠해요.', gloss: '沒刮鬍子，下巴摸起來刺刺粗粗的。' },
    note: '形容人「오늘 왜 이렇게 까칠해?」（今天幹嘛那麼機車／脾氣那麼刺？）在韓劇裡極常見！',
  },
  {
    id: 'kkeunjeokkkeunjeok',
    text: '끈적끈적하다',
    adverbStem: '끈적끈적',
    pair: { text: '찐득찐득하다', diff: '緊音升級：又濃又黏、甩都甩不掉' },
    category: 'texture',
    pattern: 'abab',
    meaning: '黏答答、黏糊糊（流汗、濕熱空氣、沾到糖水）',
    example: { text: '여름에는 조금만 걸어도 몸이 끈적끈적해요.', gloss: '夏天就算只走一下路，身體也黏答答的。' },
  },
  {
    id: 'ttakttak',
    text: '딱딱하다',
    category: 'texture',
    pattern: 'aa',
    meaning: '硬邦邦；氣氛僵硬死板（放硬的麵包、生硬的語氣）',
    example: { text: '분위기가 너무 딱딱해서 농담을 못 하겠어요.', gloss: '氣氛太僵硬了，讓人不敢開玩笑。' },
    note: '也常指「說話公事公辦、文章很生硬」。',
  },
  {
    id: 'chukchuk',
    text: '축축하다',
    category: 'texture',
    pattern: 'aa',
    meaning: '濕濕冷冷、令人不舒服的潮濕（濕襪子、被雨淋濕的衣服）',
    example: { text: '비가 들어가서 양말이 축축해요.', gloss: '雨水滲進來，襪子濕濕黏黏的。' },
    note: '촉촉하다 是舒服的「水潤」，換成陰性母音 ㅜ 的 축축하다 就變成討厭的「潮濕」！',
  },
  {
    id: 'taengtaeng',
    text: '탱탱하다',
    category: 'texture',
    pattern: 'aa',
    meaning: '緊緻飽滿、有彈性（膠原蛋白肌膚、灌飽氣的球、緊實的麵條）',
    example: { text: '면발이 탱탱해서 끝까지 안 불어요.', gloss: '麵條很有彈性，吃到最後都沒泡爛。' },
  },

  // ---- visual (外型・視覺, 12)
  {
    id: 'donggeuldonggeul',
    text: '동글동글하다',
    adverbStem: '동글동글',
    pair: { text: '둥글둥글하다', diff: '陰性母音：較大的圓形、性格圓融' },
    category: 'visual',
    pattern: 'abab',
    meaning: '小巧圓滾滾、圓嘟嘟（小臉、飯糰、玻璃珠）',
    example: { text: '아기 볼이 동글동글해서 만지고 싶어요.', gloss: '寶寶的臉頰圓嘟嘟的讓人好想捏。' },
  },
  {
    id: 'banjjakbanjjak',
    text: '반짝반짝하다',
    adverbStem: '반짝반짝',
    pair: { text: '번쩍번쩍하다', diff: '陰性母音：大片強光閃耀（閃電、金光）' },
    category: 'visual',
    pattern: 'abab',
    meaning: '一閃一閃亮晶晶（星星、閃亮的眼睛、剛打蠟的地板）',
    example: { text: '호기심에 눈이 반짝반짝 빛났어요.', gloss: '因為好奇，眼睛閃閃發亮。' },
  },
  {
    id: 'ultungbultung',
    text: '울퉁불퉁하다',
    adverbStem: '울퉁불퉁',
    pair: { text: '올록볼록하다', diff: '陽性母音：小巧可愛的凹凸（積木、立體貼紙、馬卡龍餅乾紋）' },
    category: 'visual',
    pattern: 'abcb',
    meaning: '坑坑巴巴、凹凸不平（碎石路、粗糙樹皮、不平的牆面）',
    example: { text: '시골길이 울퉁불퉁해서 차가 많이 흔들려요.', gloss: '鄉間小路坑坑巴巴的，車子晃得好厲害。' },
    note: 'ABCB 變調疊字的代表！從 ㅗ/ㅜ 母音對比可以明顯看出「大的坑洞 vs 小的起伏」。',
  },
  {
    id: 'allokdallok',
    text: '알록달록하다',
    adverbStem: '알록달록',
    pair: { text: '얼룩덜룩하다', diff: '陰性母音：斑駁花髒、褪色不均（帶負面髒污感）' },
    category: 'visual',
    pattern: 'abcb',
    meaning: '五顏六色、五彩繽紛（花海、彩色糖果、童裝）',
    example: { text: '아이들이 알록달록한 풍선을 들고 있어요.', gloss: '孩子們拿著五顏六色的氣球。' },
  },
  {
    id: 'ppittulppaettul',
    text: '삐뚤빼뚤하다',
    adverbStem: '삐뚤빼뚤',
    category: 'visual',
    pattern: 'abcb',
    meaning: '歪七扭八、東倒西歪（寫醜的字、剪歪的紙、排歪的隊伍）',
    example: { text: '처음 쓴 한글이라서 글씨가 삐뚤빼뚤해요.', gloss: '因為是第一次寫韓文字，字跡歪七扭八的。' },
  },
  {
    id: 'gubulgubul',
    text: '구불구불하다',
    adverbStem: '구불구불',
    category: 'visual',
    pattern: 'abab',
    meaning: '彎彎曲曲、九彎十八拐（山路、河流、自然捲頭髮）',
    example: { text: '산길이 구불구불해서 운전할 때 조심해야 돼요.', gloss: '山路彎彎曲曲的，開車的時候要小心。' },
    note: '如果是比較小巧可愛的彎曲（例如捲麵、小卷髮），也可以用陽性母音 꼬불꼬불하다 / 고불고불하다。',
  },
  {
    id: 'deulssuknalssuk',
    text: '들쑥날쑥하다',
    adverbStem: '들쑥날쑥',
    category: 'visual',
    pattern: 'abcb',
    meaning: '參差不齊、高低起伏不定（牙齒不整齊、成績或氣溫忽高忽低）',
    example: { text: '요즘 날씨가 들쑥날쑥해서 감기 걸리기 쉬워요.', gloss: '最近天氣忽冷忽熱不穩定，很容易感冒。' },
    note: '來自 들다（進）＋ 날다（出）的韻律變形！受鼻音化與激音化影響唸 [들쑹날쑤카다]。',
  },
  {
    id: 'agijagi',
    text: '아기자기하다',
    category: 'visual',
    pattern: 'abcb',
    meaning: '小巧精緻、溫馨可愛（選物店、咖啡廳擺設、小村莊）',
    example: { text: '이 동네는 아기자기한 카페가 많아요.', gloss: '這一帶有好多小巧精緻的咖啡廳。' },
    note: '韓國人稱讚小店「很有佈置感、很可愛」最常用這個詞，很少只講單純的 예쁘다。',
  },
  {
    id: 'omiljomil',
    text: '오밀조밀하다',
    category: 'visual',
    pattern: 'abcb',
    meaning: '五官精緻小巧、事物緊湊精細（巴掌臉上的五官、密集小巷）',
    example: { text: '동생은 이목구비가 오밀조밀하게 생겼어요.', gloss: '妹妹的五官長得小巧精緻。' },
  },
  {
    id: 'ulgeutbulgeut',
    text: '울긋불긋하다',
    adverbStem: '울긋불긋',
    category: 'visual',
    pattern: 'abcb',
    meaning: '紅紅綠綠、花花綠綠（楓葉與花海、臉上泛紅長痘、登山裝顏色）',
    example: { text: '가을이 되면 산이 울긋불긋해져요.', gloss: '一到秋天，整座山就會變得紅黃交錯。' },
  },
  {
    id: 'kkamkkam',
    text: '깜깜하다',
    pair: { text: '캄캄하다', diff: '送氣音 ㅋ 升級：伸手不見五指、毫無希望' },
    category: 'visual',
    pattern: 'aa',
    meaning: '黑漆漆、烏漆抹黑；一點也不懂（完全沒概念）',
    example: { text: '아직 새벽 5시라 밖이 깜깜해요.', gloss: '現在才清晨五點，外面黑漆漆的。' },
    note: '「그쪽은 제가 완전 깜깜해요」（那方面我完全一竅不通）也是常見口語。',
  },
  {
    id: 'ppangppang',
    text: '빵빵하다',
    category: 'visual',
    pattern: 'aa',
    meaning: '鼓鼓飽滿的；陣容／條件超強（鼓鼓的錢包、冷氣超強、卡司超豪華）',
    example: { text: '가게 안이 에어컨이 빵빵해서 시원해요.', gloss: '店裡冷氣開超強，好涼快。' },
    note: '台灣人聽了一定超有親切感：不僅指氣球「鼓鼓的」，還能指冷氣、Wi-Fi、電池、音響、演員陣容「超給力」！',
  },

  // ---- feeling (情緒・狀態, 12)
  {
    id: 'dugeundugeun',
    text: '두근두근하다',
    adverbStem: '두근두근',
    category: 'feeling',
    pattern: 'abab',
    meaning: '撲通撲通、小鹿亂撞（心動、期待或緊張心跳加速）',
    example: { text: '발표하기 전이라서 심장이 두근두근해요.', gloss: '因為快要上台報告了，心臟撲通撲通跳。' },
  },
  {
    id: 'singsungsaengsung',
    text: '싱숭생숭하다',
    category: 'feeling',
    pattern: 'abcb',
    meaning: '心神不寧、心思浮動定不下來（換季、要離職／畢業／戀愛前）',
    example: { text: '봄바람이 부니까 마음이 싱숭생숭해요.', gloss: '春風一吹，心裡就浮躁定不下來。' },
    note: '很難以單一中文翻譯的韓文情緒代表詞：既有期待又有點不安、坐立難安的微妙心境。',
  },
  {
    id: 'jjipjjip',
    text: '찝찝하다',
    category: 'feeling',
    pattern: 'aa',
    meaning: '心裡毛毛的、疙瘩不痛快；身體悶悶黏黏不乾爽',
    example: { text: '사과를 못 받아서 기분이 좀 찝찝해요.', gloss: '沒得到道歉，心裡覺得怪疙瘩不爽快的。' },
    note: '韓國人每天都會用到的神詞！沒洗澡躺床、事情沒收尾、被敷衍都能說「아, 찝찝해」。',
  },
  {
    id: 'aseulaseul',
    text: '아슬아슬하다',
    adverbStem: '아슬아슬',
    category: 'feeling',
    pattern: 'abab',
    meaning: '驚險萬分、差一點就…、壓線剛好（趕上最後一班車、驚險過關）',
    example: { text: '마감 시간에 아슬아슬하게 도착했어요.', gloss: '在截止時間前壓線驚險趕到了。' },
  },
  {
    id: 'alssongdalssong',
    text: '알쏭달쏭하다',
    category: 'feeling',
    pattern: 'abcb',
    meaning: '模稜兩可、似懂非懂、搞不清對方心意（曖昧不明、猜謎題）',
    example: { text: '그 사람 마음이 알쏭달쏭해서 모르겠어요.', gloss: '那個人的心意模糊不明，讓人猜不透。' },
  },
  {
    id: 'sikkeulbeokjeok',
    text: '시끌벅적하다',
    category: 'feeling',
    pattern: 'abcb',
    meaning: '熱鬧吵雜、人聲鼎沸（聚餐、市場、過節慶祝）',
    example: { text: '오랜만에 가족들이 다 모여서 집이 시끌벅적해요.', gloss: '難得家人都聚在一起，家裡熱鬧滾滾。' },
    note: '比單純嫌吵的 시끄럽다 多了「熱鬧喧騰、聚在一起」的畫面感。',
  },
  {
    id: 'singgeulbeonggeul',
    text: '싱글벙글하다',
    adverbStem: '싱글벙글',
    category: 'feeling',
    pattern: 'abcb',
    meaning: '笑嘻嘻、合不攏嘴（藏不住的開心笑容）',
    example: { text: '좋은 일이 있는지 아침부터 싱글벙글 웃고 있어요.', gloss: '不知道是不是有什麼好事，從早上就一直笑嘻嘻的。' },
  },
  {
    id: 'eojireojil',
    text: '어질어질하다',
    adverbStem: '어질어질',
    category: 'feeling',
    pattern: 'abab',
    meaning: '頭暈目眩、暈頭轉向（發燒、站在高處往下看、事情太多頭昏）',
    example: { text: '잠을 못 자서 그런지 머리가 어질어질해요.', gloss: '可能是沒睡好，頭暈暈的。' },
    note: '注意連音：어질 + 어질 唸成 [어지러질하다]。',
  },
  {
    id: 'dapdap',
    text: '답답하다',
    category: 'feeling',
    pattern: 'aa',
    meaning: '胸悶憋屈；受不了對方反應慢、溝通不順（急死人）',
    example: { text: '창문을 안 열어서 방이 너무 답답해요.', gloss: '沒開窗戶，房間裡好悶。' },
    note: '看劇看到主角一直不告白或聽不懂人話時，韓國觀眾常喊「아 진짜 답답해!」（真是急死人了／好憋屈！）。',
  },
  {
    id: 'seopseop',
    text: '섭섭하다',
    category: 'feeling',
    pattern: 'aa',
    meaning: '失落、有點遺憾／小失望（被忘記、離別依依不捨、沒收到期待的回應）',
    example: { text: '같이 못 가게 돼서 정말 섭섭해요.', gloss: '不能一起去真是太遺憾失落了。' },
    note: '比「生氣」柔和很多，偏向對親近的人表達「有點小失落、小傷心」；也常講「시원섭섭하다」（又鬆一口氣又有點捨不得，如畢業或離職）。',
  },
  {
    id: 'tigyeoktaegyeok',
    text: '티격태격하다',
    adverbStem: '티격태격',
    category: 'feeling',
    pattern: 'abcb',
    meaning: '拌嘴鬥嘴、小打小鬧（情侶或兄妹常鬥嘴）',
    example: { text: '둘이 매일 티격태격해도 사이는 좋아요.', gloss: '那兩個人雖然每天拌嘴，感情卻很好。' },
    note: '注意不是真的大吵架（싸우다），而是像歡喜冤家那樣拌嘴。',
  },
  {
    id: 'umuljjumul',
    text: '우물쭈물하다',
    adverbStem: '우물쭈물',
    category: 'feeling',
    pattern: 'abcb',
    meaning: '支支吾吾、猶豫吞吐、拿不定主意',
    example: { text: '할 말이 있으면 우물쭈물하지 말고 말해 봐요.', gloss: '有話要說就別支支吾吾的，說出來吧。' },
  },
];

export const COLOR_REDUPS: ColorRedupRow[] = [
  {
    base: '노랗다',
    bright: '노릇노릇하다',
    dark: '누릇누릇하다',
    meaning: '黃色 → 金黃焦香 / 泛黃',
    note: '陽性 노릇노릇 形容料理烤熟誘人；陰性 누릇누릇 偏泛黃舊物。',
  },
  {
    base: '빨갛다',
    bright: '발긋발긋하다',
    dark: '불긋불긋하다',
    meaning: '紅色 → 紅潤微紅 / 暗紅泛紅',
    note: '害羞或冷風吹拂臉頰微紅用 발긋발긋；楓葉斑點或皮膚過敏大片泛紅常用 불긋불긋。',
  },
  {
    base: '파랗다',
    bright: '파릇파릇하다',
    dark: '푸릇푸릇하다',
    meaning: '藍・綠 → 翠綠鮮嫩 / 青翠深綠',
    note: '春天剛冒芽的新葉或朝氣蓬勃的年輕感用 파릇파릇（陽性 ㅏ）。',
  },
  {
    base: '까맣다',
    bright: '까뭇까뭇하다',
    dark: '거뭇거뭇하다',
    meaning: '黑色 → 點點小黑 / 大片黑灰斑',
    note: '小雀斑或細小黑點用 까뭇까뭇；臉色暗沉、鬍渣或牆壁大塊黑斑用 거뭇거뭇。',
  },
  {
    base: '하얗다',
    bright: '희끗희끗하다',
    meaning: '白色 → 夾雜花白（白髮、薄雪）',
    note: '常用在「머리가 희끗희끗하다」（兩鬢花白）或地上零星殘雪。',
  },
];
