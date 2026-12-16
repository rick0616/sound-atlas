/**
 * Everyday Korean spoken fillers, discourse markers, and connectors
 * (담화표지 · 접속부사).
 *
 * Keep `text`, `spoken[]`, and `GEU_FAMILY` forms as clean Hangul (spaces
 * allowed, no punctuation) so clicking any word produces clean TTS,
 * pronunciation analysis, dictionary links, and flashcard entries.
 */

export type FillerCategory = 'pause' | 'contrast' | 'cause' | 'add_wrap' | 'hedge' | 'react';
export type FillerRegister = 'spoken' | 'casual' | 'both' | 'polite_pair';

export interface FillerExample {
  text: string;
  gloss: string;
}

export interface FillerItem {
  id: string;
  text: string;
  spoken?: string[];
  spokenLabel?: string;
  category: FillerCategory;
  register: FillerRegister;
  meaning: string;
  examples: FillerExample[];
  note?: string;
}

export interface GeuFamilyRow {
  written: string;
  spoken?: string;
  meaning: string;
  grammarId?: string;
  grammarLabel?: string;
}

export interface StackedExample {
  text: string;
  gloss: string;
  breakdown: string;
}

export const CATEGORY_LABEL: Record<FillerCategory, { title: string; desc: string }> = {
  pause: { title: '思考・起頭', desc: '邊想邊說、找詞、開啟話題或爭取反應時間的口語填充詞（필러）。' },
  contrast: { title: '轉折・對比', desc: '可是、不過、反而、換話題或提出替代方案。' },
  cause: { title: '因果・承接', desc: '所以、就是說、那樣的話、然後、說起來。' },
  add_wrap: { title: '補充・總結', desc: '總之、先…、其實、老實說、本來、反正、而且還。' },
  hedge: { title: '緩衝・強調', desc: '韓國人最常插在句子中間的口頭禪：軟化語氣、模糊表達或加強程度。' },
  react: { title: '附和・反應', desc: '聊天聽對方說話時的回應與感嘆（추임새／리액션），缺了會顯得冷淡。' },
};

export const REGISTER_LABEL: Record<FillerRegister, string> = {
  both: '口語・書面通用',
  spoken: '口語常用',
  casual: '偏親近・正式場合避免',
  polite_pair: '分半語／敬語',
};

export const FILLERS: FillerItem[] = [
  // ---- pause (思考・起頭)
  {
    id: 'eum',
    text: '음',
    spoken: ['어'],
    spokenLabel: '也常說',
    category: 'pause',
    register: 'spoken',
    meaning: '嗯…／呃…（思考、組織句子時的停頓音）',
    examples: [
      { text: '음, 오늘은 뭐 먹지?', gloss: '嗯…今天吃什麼好呢？' },
      { text: '어, 그러니까 내 말은 그게 아니라…', gloss: '呃，我的意思是，不是那個啦…' },
    ],
    note: '음 偏思考、斟酌；어 則常在開口準備接話或回答問題前一秒脫口而出。跟長輩或簡報場合盡量少連發。',
  },
  {
    id: 'geuge',
    text: '그게',
    spoken: ['그', '그 뭐지'],
    spokenLabel: '相關',
    category: 'pause',
    register: 'spoken',
    meaning: '那個…／就是那個…／叫什麼來著（一時想不起詞彙時）',
    examples: [
      { text: '그게… 이름이 뭐였지?', gloss: '那個…叫什麼名字來著？' },
      { text: '어제 그 뭐지, 새로 생긴 카페에 갔어요.', gloss: '昨天去了那個什麼，新開的那家咖啡廳。' },
    ],
    note: '그게 是 그것이 的縮約，用來填補找詞的空白；完全卡詞時常直接接 그 뭐지 / 그 뭐더라（那個什麼來著）。',
  },
  {
    id: 'itjanayo',
    text: '있잖아요',
    spoken: ['있잖아'],
    spokenLabel: '半語',
    category: 'pause',
    register: 'polite_pair',
    meaning: '欸你知道嗎／跟你說喔／就是啊（開話題或拉回注意力）',
    examples: [
      { text: '있잖아요, 저 다음 주에 한국 가요.', gloss: '跟你說喔，我下週要去韓國。' },
      { text: '야, 있잖아. 어제 진짜 웃긴 일 있었어.', gloss: '欸你知道嗎，昨天發生超好笑的事。' },
    ],
    note: '標準發音為 [읻짜나요]，但快速口語常把收音 ㅆ 滑掉唸成接近 [이짜나요]。對長輩或非常正式場合少用。',
  },
  {
    id: 'mworalkka',
    text: '뭐랄까',
    spoken: ['뭐라고 할까'],
    spokenLabel: '原形',
    category: 'pause',
    register: 'spoken',
    meaning: '該怎麼說呢／算是…（不好精準形容時的緩衝）',
    examples: [
      { text: '분위기가 뭐랄까, 조금 어색했어요.', gloss: '氣氛該怎麼說呢…有點尷尬。' },
      { text: '뭐라고 할까, 생각보다 덜 달았어요.', gloss: '要怎麼講呢，比想像中不甜。' },
    ],
    note: '類似英文的 how should I put it / kind of，讓聽者有心理準備你要做個不太精準的比喻或感受描寫。',
  },
  {
    id: 'geulsseyo',
    text: '글쎄요',
    spoken: ['글쎄'],
    spokenLabel: '半語',
    category: 'pause',
    register: 'polite_pair',
    meaning: '這個嘛…／不太好說耶…（猶豫、保留意見或委婉拒絕）',
    examples: [
      { text: '글쎄요, 저도 잘 모르겠어요.', gloss: '這個嘛…我也不太清楚耶。' },
      { text: '글쎄, 그건 좀 어려울 것 같은데.', gloss: '嗯…那個好像有點難耶。' },
    ],
    note: '比直接回 모르겠어요（不知道）或 안 돼요（不行）柔和很多，是韓國人很常用的委婉緩衝。',
  },
  {
    id: 'ja',
    text: '자',
    category: 'pause',
    register: 'spoken',
    meaning: '好！／來！（切換話題、準備開始做事或收尾時的起頭詞）',
    examples: [
      { text: '자, 이제 시작해 볼까요?', gloss: '好，那我們現在開始吧？' },
      { text: '자, 여기 보세요!', gloss: '來，看這裡！' },
    ],
    note: '老師上課、主持人切換環節、朋友準備點餐或結帳收尾時都會說 한 마디「자」。',
  },
  {
    id: 'jamkkanman',
    text: '잠깐만',
    spoken: ['잠시만요'],
    spokenLabel: '敬語',
    category: 'pause',
    register: 'polite_pair',
    meaning: '等一下／先停一下（想到什麼或話卡住時也常用）',
    examples: [
      { text: '잠깐만, 아까 뭐라고 했어요?', gloss: '等一下，剛才說什麼？' },
      { text: '잠시만요, 확인 좀 해 볼게요.', gloss: '請稍等一下，我確認看看。' },
    ],
    note: '不只是叫別人別走，韓國人自己講到一半突然靈光一閃或忘記要講什麼，也會先喊一句 잠깐만。',
  },

  // ---- contrast (轉折・對比)
  {
    id: 'geureonde',
    text: '그런데',
    spoken: ['근데'],
    spokenLabel: '口語縮約',
    category: 'contrast',
    register: 'both',
    meaning: '可是／不過；對了（切換話題）',
    examples: [
      { text: '비가 와요. 근데 우산이 없어요.', gloss: '下雨了。可是我沒帶傘。' },
      { text: '근데 점심은 뭐 먹었어요?', gloss: '對了，午餐吃什麼了？' },
    ],
    note: '日常對話幾乎都說 근데，幾乎取代了課本常教的 그러나。除了「但是」，也常拿來自然地轉換話題。',
  },
  {
    id: 'geureochiman',
    text: '그렇지만',
    spoken: ['그치만'],
    spokenLabel: '口語縮約',
    category: 'contrast',
    register: 'both',
    meaning: '雖然如此，但是…（比 근데 語氣略完整、稍微柔和）',
    examples: [
      { text: '조금 비싸요. 그렇지만 품질이 좋아요.', gloss: '有點貴。不過品質很好。' },
      { text: '그치만 나도 어쩔 수 없었어.', gloss: '話是這樣說，但我也沒辦法啊。' },
    ],
    note: '그렇지만 因為 ㅎ+ㅈ 激音化唸 [그러치만]；口語常常把 러 省掉直接說 그치만。',
  },
  {
    id: 'geuraedo',
    text: '그래도',
    category: 'contrast',
    register: 'both',
    meaning: '即便如此，還是…／不過至少…（讓步後拉回來）',
    examples: [
      { text: '힘들었지만 그래도 재미있었어요.', gloss: '雖然很累，但還是很有趣。' },
      { text: '늦었지만 그래도 가는 게 낫죠.', gloss: '雖然晚了，不過還是去比較好吧。' },
    ],
    note: '即使承認前面不好、有困難，還是往正面或既定行動拉回來，常帶安慰、鼓勵或妥協的語氣。',
  },
  {
    id: 'ani',
    text: '아니',
    category: 'contrast',
    register: 'casual',
    meaning: '欸不是…／拜託…／我就說…（口語驚訝、吐槽或急著解釋）',
    examples: [
      { text: '아니, 그게 아니라 내가 말한 건…', gloss: '欸不是，不是那樣，我說的是…' },
      { text: '아니, 근데 진짜 너무 맛있지 않아요?', gloss: '欸不是，這真的太好吃了吧？' },
    ],
    note: '放在句首時往往不是在否定「不」，而是像台灣口語的「欸不是…」「奇怪耶…」。超級常和 근데 連用成 아니 근데。',
  },
  {
    id: 'animyeon',
    text: '아니면',
    spoken: ['아님'],
    spokenLabel: '口語縮約',
    category: 'contrast',
    register: 'spoken',
    meaning: '不然的話／還是說…（提出替代選項）',
    examples: [
      { text: '지하철 타고 갈까요, 아니면 버스 탈까요?', gloss: '搭地鐵去好，還是搭公車？' },
      { text: '내일 만나자. 아님 모레도 괜찮고.', gloss: '明天見吧。不然的話後天也可以。' },
    ],
    note: '口語常縮成 아님，用在想不到對方要不要接受 A 方案時，快速補上 B 方案。',
  },
  {
    id: 'ohiryeo',
    text: '오히려',
    category: 'contrast',
    register: 'both',
    meaning: '反而／倒不如說（結果和預期相反）',
    examples: [
      { text: '우산을 쓰니까 오히려 더 불편해요.', gloss: '撐傘反而更不方便。' },
      { text: '걱정했는데 오히려 잘됐어요.', gloss: '原本很擔心，結果反而變得更好了。' },
    ],
    note: '常跟 -(으)ㄹ까 봐 或預期相反的結果搭配，強調「沒變壞，反而是另一邊」。',
  },
  {
    id: 'maksang',
    text: '막상',
    category: 'contrast',
    register: 'spoken',
    meaning: '真的到那時候／實際一做才發現（想像與現實有落差）',
    examples: [
      { text: '막상 해 보니까 생각보다 쉬웠어요.', gloss: '實際做看看之後，比想像中簡單。' },
      { text: '가고 싶었는데 막상 가려니까 귀찮아졌어요.', gloss: '原本很想去，真要出發了又覺得懶。' },
    ],
    note: '因為 ㄱ+ㅅ 相遇，發生緊音化唸 [막쌍]。非常道地，中文常要翻成「真的…的時候才…」。',
  },

  // ---- cause (因果・承接)
  {
    id: 'geuraeseo',
    text: '그래서',
    category: 'cause',
    register: 'both',
    meaning: '所以／因此（中性因果；也可單獨反問「然後呢？」）',
    examples: [
      { text: '늦잠을 잤어요. 그래서 택시를 탔어요.', gloss: '睡過頭了。所以搭了計程車。' },
      { text: '그래서? 그다음에 어떻게 됐어요?', gloss: '所以呢？後來怎麼樣了？' },
    ],
    note: '客觀說明前因後果；如果聽對方講故事講到一半，單說「그래서?」就是催對方快講後續的「然後呢？」。',
  },
  {
    id: 'geureonikka',
    text: '그러니까',
    spoken: ['그니까', '그니까요'],
    spokenLabel: '口語縮約',
    category: 'cause',
    register: 'spoken',
    meaning: '所以我才說嘛／就是說啊／我的意思是…',
    examples: [
      { text: '그니까 내 말은 지금 당장 가자는 게 아니야.', gloss: '我的意思是，不是說現在馬上就要去啦。' },
      { text: '요즘 물가가 너무 비싸죠? — 그니까요!', gloss: '最近物價太貴了吧？ — 就是說啊！' },
    ],
    note: '比 그래서 多了「解釋自己的話」「下結論」或「強烈共鳴附和」的語氣。口語常縮成 그니까，尾音也常帶成 그니깐。',
  },
  {
    id: 'geureomyeon',
    text: '그러면',
    spoken: ['그럼'],
    spokenLabel: '口語縮約',
    category: 'cause',
    register: 'both',
    meaning: '那麼／那這樣的話…（接對方說的話下結論或提議）',
    examples: [
      { text: '오늘 바빠요? 그럼 내일 만날까요?', gloss: '今天忙嗎？那明天見好嗎？' },
      { text: '그럼 저는 먼저 가 볼게요.', gloss: '那我就先走了喔。' },
    ],
    note: '日常對話十次有九次直接說 그럼；單獨回應「당연하지! 그럼!」也有「那當然！」的意思。',
  },
  {
    id: 'geurigo',
    text: '그리고',
    category: 'cause',
    register: 'both',
    meaning: '然後／而且（並列動作或補充新資訊）',
    examples: [
      { text: '커피를 마셨어요. 그리고 집에 갔어요.', gloss: '喝了咖啡。然後回家了。' },
      { text: '그리고 한 가지 더 말씀드릴 게 있어요.', gloss: '而且還有一件事要跟您說。' },
    ],
    note: '最基本也最安全的承接詞，用在敘事「接著做什麼」或「再補一點」。',
  },
  {
    id: 'geureodaga',
    text: '그러다가',
    spoken: ['그러다'],
    spokenLabel: '口語縮約',
    category: 'cause',
    register: 'spoken',
    meaning: '（正那樣做）結果就…／不然等一下會…',
    examples: [
      { text: '계속 웃었어. 그러다가 배가 다 아팠어.', gloss: '一直笑，結果笑到肚子都痛了。' },
      { text: '그러다 감기 걸려요.', gloss: '再這樣下去會感冒喔。' },
    ],
    note: '表示某個狀態持續到一半突然轉出另一個結果；單說 그러다 + 不好後果（늦겠다、다치겠다）則常用來提醒或警告。',
  },
  {
    id: 'geureogo-boni',
    text: '그러고 보니',
    spoken: ['그러고 보니까'],
    spokenLabel: '口語常說',
    category: 'cause',
    register: 'spoken',
    meaning: '說起來…／這麼一想…（聊到一半突然意識到某件事）',
    examples: [
      { text: '그러고 보니 오늘이 금요일이네요.', gloss: '說起來，今天是星期五呢。' },
      { text: '그러고 보니까 아까 그 사람 목소리가 낯익었어요.', gloss: '這麼一想，剛才那個人的聲音好耳熟喔。' },
    ],
    note: '對方的一句話讓你突然聯想到另一件事時用，口語更常加 까 唸成 그러고 보니까。',
  },

  // ---- add_wrap (補充・總結)
  {
    id: 'amuteun',
    text: '아무튼',
    spoken: ['암튼', '여튼'],
    spokenLabel: '口語縮約',
    category: 'add_wrap',
    register: 'spoken',
    meaning: '總之／不管怎樣（收束離題、快速切回重點）',
    examples: [
      { text: '아무튼 고마워요!', gloss: '總之謝謝你！' },
      { text: '암튼 내일 꼭 와야 해.', gloss: '不管怎樣明天一定要來喔。' },
    ],
    note: '聊天講偏了想拉回正題，或懶得再解釋細節時用。傳訊息常打縮寫 암튼；여튼 則是 하여튼 的口語縮約。',
  },
  {
    id: 'eojjaetdeun',
    text: '어쨌든',
    category: 'add_wrap',
    register: 'both',
    meaning: '不管怎樣／無論如何（比 아무튼 略穩重一點）',
    examples: [
      { text: '어쨌든 잘 해결돼서 다행이에요.', gloss: '不管怎樣能順利解決真是太好了。' },
      { text: '이유야 어쨌든 일단 사과부터 해요.', gloss: '不管理由是什麼，總之先道歉吧。' },
    ],
    note: '收音 ㅆ 先代表音化成 ㄷ，再使後面的 ㄷ 緊音化，標準發音是 [어짿뜬]。',
  },
  {
    id: 'ildan',
    text: '일단',
    category: 'add_wrap',
    register: 'both',
    meaning: '先…／總之先…（安排順序或先處理眼前步驟）',
    examples: [
      { text: '배고프니까 일단 밥부터 먹자.', gloss: '肚子餓了，總之先吃飯吧。' },
      { text: '일단 해 보고 나중에 결정해요.', gloss: '先做看看，之後再決定吧。' },
    ],
    note: '來自漢字「一旦」。因為是漢字詞 ㄹ+ㄷ，發生緊音化唸 [일딴]，不要唸成 [일단]。',
  },
  {
    id: 'sasil',
    text: '사실',
    spoken: ['사실은'],
    spokenLabel: '常加助詞',
    category: 'add_wrap',
    register: 'both',
    meaning: '其實／事實上（鋪陳真心話或澄清，比 솔직히 柔和）',
    examples: [
      { text: '사실 저도 오늘 처음 왔어요.', gloss: '其實我今天也是第一次來。' },
      { text: '사실은 어제 잠을 못 잤어요.', gloss: '其實我昨天沒睡好。' },
    ],
    note: '漢字「事實」。用來交代背景實情或稍微修正對方的誤解，沒有「要說重話」的侵略感。',
  },
  {
    id: 'soljiki',
    text: '솔직히',
    category: 'add_wrap',
    register: 'both',
    meaning: '老實說／說真的（直白講出內心想法）',
    examples: [
      { text: '솔직히 조금 실망했어요.', gloss: '老實說有點失望。' },
      { text: '솔직히 말하면 별로 안 가고 싶어요.', gloss: '老實講，不太想去。' },
    ],
    note: '來自漢字「率直」＋ 히。受漢字詞 ㄹ+ㅈ 緊音化與 ㄱ+ㅎ 激音化影響，唸作 [솔찌키]。',
  },
  {
    id: 'wollae',
    text: '원래',
    category: 'add_wrap',
    register: 'both',
    meaning: '本來／原本就…（說明常態、習慣或本質）',
    examples: [
      { text: '여기는 원래 줄이 길어요.', gloss: '這裡本來排隊就很長。' },
      { text: '원래 매운 걸 잘 못 먹어요.', gloss: '我本來就不太能吃辣。' },
    ],
    note: '漢字「原來」。ㄴ+ㄹ 相遇發生流音化，唸作 [월래]。常常用來安慰對方「這裡本來就這樣，別在意」。',
  },
  {
    id: 'eochapi',
    text: '어차피',
    category: 'add_wrap',
    register: 'spoken',
    meaning: '反正／橫豎都是…（帶看開或無奈的語氣）',
    examples: [
      { text: '어차피 늦었으니까 천천히 가요.', gloss: '反正都遲到了，慢慢走吧。' },
      { text: '어차피 내일 다시 해야 돼요.', gloss: '反正明天還得重做一次。' },
    ],
    note: '漢字「於此彼」。表示不管選哪邊、做或不做，結果都一樣，跟台灣口語「反正…」幾乎一樣好用。',
  },
  {
    id: 'gyeolguk',
    text: '결국',
    category: 'add_wrap',
    register: 'both',
    meaning: '結果／到頭來／最後還是…（總結繞了一圈後的最終結果）',
    examples: [
      { text: '고민하다가 결국 안 샀어요.', gloss: '猶豫了半天，最後還是沒買。' },
      { text: '결국 혼자 다 했네요.', gloss: '結果最後還是自己全做完了呢。' },
    ],
    note: '漢字「結局」。注意漢字詞 ㄹ 只會讓 ㄷ ㅅ ㅈ 緊音化，遇到 ㄱ 不緊音化，所以唸 [결국]（不是 [결꾹]）。',
  },
  {
    id: 'gedaga',
    text: '게다가',
    spoken: ['심지어'],
    spokenLabel: '更強調',
    category: 'add_wrap',
    register: 'both',
    meaning: '而且還…／甚至還…（疊加理由或更誇張的狀況）',
    examples: [
      { text: '이 집은 싸요. 게다가 양도 많아요.', gloss: '這家店很便宜，而且份量還很多。' },
      { text: '오늘 비도 오고 심지어 바람도 많이 불어요.', gloss: '今天不但下雨，甚至風還超大。' },
    ],
    note: '게다가 用於中性的「再加上…」；심지어（甚至）在現代口語裡頻率極高，常帶「沒想到連這樣也…」的驚訝感。',
  },
  {
    id: 'yereul-deulmyeon',
    text: '예를 들면',
    spoken: ['말하자면'],
    spokenLabel: '換句話說',
    category: 'add_wrap',
    register: 'both',
    meaning: '舉例來說／換句話說（解釋或具體化前面的內容）',
    examples: [
      { text: '예를 들면 김치찌개 같은 거요.', gloss: '舉例來說，像是泡菜鍋那樣的東西。' },
      { text: '말하자면 친구랑 동업하는 셈이에요.', gloss: '換句話說，等於是跟朋友合夥。' },
    ],
    note: '말하자면 在快速口語裡 ㅎ 常弱化，聽起來接近 [마라자면]。',
  },

  // ---- hedge (緩衝・強調)
  {
    id: 'yakgan',
    text: '약간',
    category: 'hedge',
    register: 'spoken',
    meaning: '有點…／算是…（現代韓語超高頻緩衝詞，軟化斷言）',
    examples: [
      { text: '오늘 날씨가 약간 쌀쌀하네요.', gloss: '今天天氣有點涼呢。' },
      { text: '그 사람 스타일이 약간 독특해요.', gloss: '那個人的風格算是有點獨特。' },
    ],
    note: '漢字「若干」。因為 ㄱ+ㄱ 相遇，唸 [약깐]。現在年輕人說話很常把 약간 當英文 like / kind of 用，插在形容詞前讓語氣不那麼武斷。',
  },
  {
    id: 'mak',
    text: '막',
    category: 'hedge',
    register: 'casual',
    meaning: '就一直…／狂…／隨便…／超…（最道地的口語強調與隨意副詞）',
    examples: [
      { text: '바람이 막 불어서 머리가 다 날렸어요.', gloss: '風狂吹，頭髮都吹亂了。' },
      { text: '아무 말이나 막 하지 마.', gloss: '不要什麼話都亂講啦。' },
    ],
    note: '幾乎無法用單一中文詞翻譯的口語靈魂字：可以是「猛烈、不停」，也可以是「隨便、沒顧忌」，或單純替畫面加張力。正式報告避免使用。',
  },
  {
    id: 'geunyang',
    text: '그냥',
    category: 'hedge',
    register: 'spoken',
    meaning: '就…／隨便／沒什麼特別原因',
    examples: [
      { text: '왜 왔어? — 그냥 보고 싶어서.', gloss: '幹嘛來？ — 就想見你啊。' },
      { text: '고민하지 말고 그냥 사요.', gloss: '別猶豫了，就買吧。' },
    ],
    note: '用法和台灣口語裡的「就…」「沒事就…」幾乎完全重疊，也能用來淡淡帶過不想解釋的原因。',
  },
  {
    id: 'jom',
    text: '좀',
    spoken: ['조금'],
    spokenLabel: '原形',
    category: 'hedge',
    register: 'spoken',
    meaning: '稍微／有點／拜託一下（請求變委婉、評價變柔和）',
    examples: [
      { text: '창문 좀 열어 주세요.', gloss: '請幫忙開一下窗戶。' },
      { text: '가격이 좀 비싸긴 하네요.', gloss: '價格是有點貴沒錯呢。' },
    ],
    note: '雖然是 조금 的縮約，但功能遠超過「一點點」：在請求句裡加 좀 會顯得客氣自然，不加有時聽起來像命令；在批評前加 좀 則能緩和語氣。',
  },
  {
    id: 'jinjja',
    text: '진짜',
    spoken: ['진짜로'],
    spokenLabel: '強調',
    category: 'hedge',
    register: 'spoken',
    meaning: '真的／超級／真假（口語最高頻的程度強調與反問）',
    examples: [
      { text: '여기 떡볶이 진짜 맛있어요!', gloss: '這家的辣炒年糕真的超好吃！' },
      { text: '내일 휴강이래요. — 진짜요?', gloss: '聽說明天停課耶。 — 真的嗎？' },
    ],
    note: '口語裡比 정말 更常聽到 진짜，既能當副詞「超…」，也能單獨當疑問句「진짜? / 진짜요?」。',
  },
  {
    id: 'wanjeon',
    text: '완전',
    category: 'hedge',
    register: 'casual',
    meaning: '完全／超…（取代課本 매우、아주 的年輕人口語）',
    examples: [
      { text: '오늘 완전 내 스타일이야.', gloss: '今天這完全是我的菜。' },
      { text: '밖이 완전 추워요.', gloss: '外面超冷的。' },
    ],
    note: '漢字「完全」。原本是「完全地」，但在口語裡直接拿來修飾任何形容詞當「超、爆」用，長輩或書面語較少這樣接。',
  },
  {
    id: 'doege',
    text: '되게',
    spoken: ['엄청'],
    spokenLabel: '同類高頻',
    category: 'hedge',
    register: 'spoken',
    meaning: '非常／超級（日常對話最常替代 매우、아주 的副詞）',
    examples: [
      { text: '한국어를 되게 잘하시네요.', gloss: '您韓語說得非常好呢。' },
      { text: '사람이 엄청 많아요.', gloss: '人超級多。' },
    ],
    note: '되게 在自然口語裡常聽起來接近 [데게]；엄청（原意為「極其、不得了」）同樣是日常口語高頻詞，寫正式作文則會避開。',
  },
  {
    id: 'ttak',
    text: '딱',
    category: 'hedge',
    register: 'spoken',
    meaning: '剛好／正好／乾脆俐落（精準吻合的感覺）',
    examples: [
      { text: '이 사이즈가 딱 맞아요.', gloss: '這個尺寸剛剛好。' },
      { text: '딱 하나만 더 살게요.', gloss: '我就再買一個就好。' },
    ],
    note: '緊音 ㄸ 開頭，帶著「卡得剛剛好」「不多不少正好」的爽快語感。',
  },
  {
    id: 'hoksi',
    text: '혹시',
    category: 'hedge',
    register: 'both',
    meaning: '請問／該不會／萬一…（向人開口提問必加的禮貌緩衝）',
    examples: [
      { text: '혹시 화장실이 어디에 있어요?', gloss: '不好意思請問洗手間在哪裡？' },
      { text: '혹시 내일 시간 있으세요?', gloss: '請問明天方便嗎／有空嗎？' },
    ],
    note: '漢字「或是」。因為 ㄱ+ㅅ 緊音化，唸作 [혹씨]。向店員、路人或不太熟的人提問時，開頭加個 혹시 會客氣非常多。',
  },
  {
    id: 'amuraedo',
    text: '아무래도',
    category: 'hedge',
    register: 'both',
    meaning: '怎麼想都…／果然還是…（委婉說出推測或判斷）',
    examples: [
      { text: '아무래도 감기에 걸린 것 같아요.', gloss: '怎麼看都像是感冒了。' },
      { text: '아무래도 오늘은 못 갈 것 같아요.', gloss: '看來今天應該去不了了。' },
    ],
    note: '常搭配 -(으)ㄴ/는 것 같다，拿來委婉提出「雖然不敢百分百保證，但看來是這樣」的推測或拒絕。',
  },

  // ---- react (附和・反應)
  {
    id: 'majayo',
    text: '맞아요',
    spoken: ['맞아'],
    spokenLabel: '半語',
    category: 'react',
    register: 'polite_pair',
    meaning: '對啊／沒錯！（最常用的共鳴附和，常連說兩次）',
    examples: [
      { text: '맞아요, 저도 그렇게 생각했어요.', gloss: '對啊，我也是那樣想的。' },
      { text: '맞아 맞아, 나도 거기 가 봤어.', gloss: '對對對，我也去過那裡。' },
    ],
    note: '連音唸 [마자요]。韓國人聊天時很重視給反應，對方講到同感處常連喊 맞아 맞아 或 맞아요 맞아요。',
  },
  {
    id: 'geureochi',
    text: '그렇지',
    spoken: ['그치', '그쵸'],
    spokenLabel: '口語縮約',
    category: 'react',
    register: 'polite_pair',
    meaning: '對吧？／就是說啊！（確認共識或附和）',
    examples: [
      { text: '여기 분위기 좋지? — 그치, 완전 좋아.', gloss: '這裡氣氛不錯吧？ — 對吧，超棒的。' },
      { text: '요즘 너무 덥죠? — 그쵸, 밖에 못 나가겠어요.', gloss: '最近超熱對吧？ — 對啊，根本不敢出門。' },
    ],
    note: '그렇지 激音化唸 [그러치]，口語直接縮成 그치；敬語 그렇죠 則縮成 그쵸。尾音上揚是問「對吧？」，平降是認同「對啊」。',
  },
  {
    id: 'geureogeyo',
    text: '그러게요',
    spoken: ['그러게'],
    spokenLabel: '半語',
    category: 'react',
    register: 'polite_pair',
    meaning: '就是說啊／誰說不是呢（附和對方的感慨或無奈）',
    examples: [
      { text: '시간이 진짜 빠르네요. — 그러게요, 벌써 12월이에요.', gloss: '時間過得真快呢。 — 就是說啊，已經十二月了。' },
      { text: '그러게 말이야, 왜 아직도 안 오지?', gloss: '誰說不是呢，怎麼還不來啊？' },
    ],
    note: '比起單純答 맞아요，그러게요 更多了一點「我也同感、真讓人感嘆／無奈」的語氣。',
  },
  {
    id: 'geureokuna',
    text: '그렇구나',
    spoken: ['그렇군요'],
    spokenLabel: '敬語',
    category: 'react',
    register: 'polite_pair',
    meaning: '原來如此／這樣啊（聽到新資訊時的標準回應）',
    examples: [
      { text: '아, 그렇군요! 이제 이해했어요.', gloss: '啊，原來如此！我懂了。' },
      { text: '아, 그래서 늦었구나. 그렇구나.', gloss: '啊，難怪遲到了，原來是這樣啊。' },
    ],
    note: 'ㅎ+ㄱ 激音化唸 [그러쿠나] / [그러쿠뇨]。跟敬語對象（老師、同事、店員）說話時，請用 그렇군요 或 아, 네 搭配。',
  },
  {
    id: 'hagin',
    text: '하긴',
    spoken: ['하기는'],
    spokenLabel: '原形',
    category: 'react',
    register: 'spoken',
    meaning: '說的也是／倒也是啦（細想後認同對方觀點）',
    examples: [
      { text: '하긴, 주말이라서 사람이 많을 수밖에 없지.', gloss: '說的也是，畢竟是週末，人多也是難免。' },
      { text: '하긴 너 말도 맞네.', gloss: '倒也是，你說得也有道理。' },
    ],
    note: '當自己原本有點抱怨或猶豫，聽完對方解釋覺得「仔細想想確實是這樣」時用。',
  },
  {
    id: 'eojjeonji',
    text: '어쩐지',
    category: 'react',
    register: 'spoken',
    meaning: '難怪！／我就說怎麼…（恍然大悟、前後對起來時）',
    examples: [
      { text: '어쩐지 오늘 길에 사람이 없더라니.', gloss: '難怪今天路上都沒人。' },
      { text: '어쩐지 아까부터 표정이 안 좋더라고요.', gloss: '難怪剛才開始臉色就不好。' },
    ],
    note: '可單獨喊一句「어쩐지!」表示「難怪！」，也可以放句首接剛剛困惑的現象。',
  },
  {
    id: 'seolma',
    text: '설마',
    spoken: ['설마요'],
    spokenLabel: '敬語',
    category: 'react',
    register: 'polite_pair',
    meaning: '該不會吧…／不會吧！（不敢相信或希望不要發生）',
    examples: [
      { text: '설마 지갑을 집에 두고 온 건 아니지?', gloss: '你該不會把錢包忘在家裡了吧？' },
      { text: '오늘 또 야근이에요? — 에이, 설마요.', gloss: '今天又要加班嗎？ — 唉，不會吧。' },
    ],
    note: '半語問句常單用 설마?；對不熟的人想柔和否定對方的壞猜測，可以回 설마요。',
  },
  {
    id: 'aigo',
    text: '아이고',
    spoken: ['어머'],
    spokenLabel: '偏柔和',
    category: 'react',
    register: 'spoken',
    meaning: '哎呀／天哪（驚訝、心疼、疲憊、無奈全能用）',
    examples: [
      { text: '아이고, 오늘 하루 종일 걸었더니 다리 아파.', gloss: '哎呀，今天走了一整天腿好酸。' },
      { text: '어머, 이걸 다 준비하셨어요?', gloss: '哎呀，這些都是您準備的嗎？' },
    ],
    note: '아이고 是國民級感嘆詞，看語調表達累、嚇一跳、心疼或哭笑不得；어머 則較偏向柔和的驚訝。',
  },
  {
    id: 'heol',
    text: '헐',
    spoken: ['대박'],
    spokenLabel: '正面驚嘆',
    category: 'react',
    register: 'casual',
    meaning: '傻眼・天哪／太扯了・超厲害（極高頻口語反應）',
    examples: [
      { text: '헐, 진짜? 그게 말이 돼?', gloss: '傻眼，真的嗎？那合理嗎？' },
      { text: '헐 대박, 1등 했어?', gloss: '天哪太扯了吧，拿到第一名了？' },
    ],
    note: '헐 好壞驚訝都能用（驚訝、傻眼、不可置信）；대박 則偏向「超讚、太厲害、中大獎」的正向驚嘆。兩者都只用於平輩或朋友，正式場合與長輩前避免。',
  },
];

export const GEU_FAMILY: GeuFamilyRow[] = [
  { written: '그리고', meaning: '然後、而且（並列／承接）', grammarId: 'and-go', grammarLabel: '-고' },
  { written: '그런데', spoken: '근데', meaning: '可是、不過；對了（換話題）' },
  { written: '그래서', meaning: '所以、因此（中性因果）', grammarId: 'reason-aseo', grammarLabel: '-아서/어서' },
  { written: '그러니까', spoken: '그니까', meaning: '所以我才說、就是說啊（補充／強調）', grammarId: 'reason-nikka', grammarLabel: '-(으)니까' },
  { written: '그래도', meaning: '即便如此還是…、不過至少…' },
  { written: '그러면', spoken: '그럼', meaning: '那麼、那這樣的話…', grammarId: 'condition-myeon', grammarLabel: '-(으)면' },
  { written: '그렇지만', spoken: '그치만', meaning: '雖然如此，但是…', grammarId: 'but-jiman', grammarLabel: '-지만' },
  { written: '그러다가', spoken: '그러다', meaning: '正那樣時結果…、再這樣會…' },
  { written: '그러고 보니', spoken: '그러고 보니까', meaning: '說起來…、這麼一想…' },
  { written: '그러게', spoken: '그러게요', meaning: '就是說啊、誰說不是呢（共鳴附和）' },
];

export const STACKED_EXAMPLES: StackedExample[] = [
  {
    text: '아니, 근데 진짜 약간 좀 그렇지 않아?',
    gloss: '欸不是，但這真的有點那個吧（不太對勁吧）？',
    breakdown: '아니（起頭吐槽）＋ 근데（轉折）＋ 진짜（強調）＋ 약간（緩衝）＋ 좀（軟化）＋ 그렇지 않아（確認共識）',
  },
  {
    text: '음… 그러니까 뭐랄까, 그냥 좀 애매해요.',
    gloss: '嗯…就是說啊，該怎麼說呢，就有點曖昧／很難講。',
    breakdown: '음（思考停頓）＋ 그러니까（整理重點）＋ 뭐랄까（找詞緩衝）＋ 그냥（就…）＋ 좀（緩和評價）',
  },
  {
    text: '있잖아요, 어제 막 비가 엄청 왔는데, 그래도 갔어요.',
    gloss: '跟你說喔，昨天雨超狂地一直下，但就算這樣我還是去了。',
    breakdown: '있잖아요（拉開話題）＋ 막（生動強調）＋ 엄청（超級）＋ 그래도（讓步拉回）',
  },
  {
    text: '아무튼 일단 한번 해 보고, 아니면 그때 다시 얘기해요.',
    gloss: '總之先試做看看，不行的話到時候再說吧。',
    breakdown: '아무튼（總結收束）＋ 일단（先…）＋ 아니면（提出替代方案）',
  },
  {
    text: '어쩐지! 하긴 원래 그랬어. 맞아 맞아.',
    gloss: '難怪！說的也是，本來就那樣。對對對。',
    breakdown: '어쩐지（恍然大悟）＋ 하긴（細想認同）＋ 원래（原本常態）＋ 맞아 맞아（雙重附和）',
  },
];
