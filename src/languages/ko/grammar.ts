import type { GrammarPoint } from '../../core/types';

/** Starter grammar set (TOPIK I → early TOPIK II). Examples are clickable in the UI. */
export const GRAMMAR: GrammarPoint[] = [
  {
    id: 'topic-eun-neun', title: '主題助詞 은/는', pattern: 'N + 은/는', level: 'TOPIK I', category: '助詞',
    meaning: '標示句子的主題（「至於…」），也用來對比。',
    forms: [
      { when: '有收音', form: '은', example: '책은' },
      { when: '無收音', form: '는', example: '저는' },
    ],
    examples: [
      { text: '저는 대만 사람이에요.', gloss: '我是台灣人。' },
      { text: '오늘은 날씨가 좋아요.', gloss: '今天天氣很好。' },
      { text: '커피는 좋아하지만 차는 안 좋아해요.', gloss: '咖啡喜歡，茶不喜歡。（對比）' },
    ],
    notes: ['은 會連音：책은 [채근]、사람은 [사라믄]。'],
  },
  {
    id: 'subject-i-ga', title: '主格助詞 이/가', pattern: 'N + 이/가', level: 'TOPIK I', category: '助詞',
    meaning: '標示主語；回答「誰／什麼」時的新資訊。',
    forms: [
      { when: '有收音', form: '이', example: '책이' },
      { when: '無收音', form: '가', example: '친구가' },
      { when: '特殊', form: '나→내가、저→제가、너→네가、누구→누가' },
    ],
    examples: [
      { text: '친구가 와요.', gloss: '朋友來了。' },
      { text: '가방이 어디에 있어요?', gloss: '包包在哪裡？' },
      { text: '제가 할게요.', gloss: '我來做。' },
    ],
    notes: ['이 會引起連音與顎化：같이 [가치]、밭이 [바치]、값이 [갑씨]。'],
  },
  {
    id: 'object-eul-reul', title: '受格助詞 을/를', pattern: 'N + 을/를', level: 'TOPIK I', category: '助詞',
    meaning: '標示受詞。',
    forms: [
      { when: '有收音', form: '을', example: '밥을' },
      { when: '無收音', form: '를', example: '커피를' },
    ],
    examples: [
      { text: '밥을 먹어요.', gloss: '吃飯。' },
      { text: '한국어를 공부해요.', gloss: '學韓語。' },
    ],
  },
  {
    id: 'location-e-eseo', title: '에 vs 에서', pattern: 'N + 에 / N + 에서', level: 'TOPIK I', category: '助詞',
    meaning: '에：存在的位置、目的地、時間點。에서：動作發生的地點、起點。',
    examples: [
      { text: '학교에 가요.', gloss: '去學校。（目的地）' },
      { text: '도서관에서 공부해요.', gloss: '在圖書館讀書。（動作地點）' },
      { text: '세 시에 만나요.', gloss: '三點見。（時間）' },
      { text: '집에 고양이가 있어요.', gloss: '家裡有貓。（存在）' },
    ],
  },
  {
    id: 'instrument-ro', title: '(으)로', pattern: 'N + (으)로', level: 'TOPIK I', category: '助詞',
    meaning: '手段、工具、方向、身分。',
    forms: [
      { when: '有收音（ㄹ 除外）', form: '으로', example: '손으로' },
      { when: '無收音或收音 ㄹ', form: '로', example: '버스로、지하철로' },
    ],
    examples: [
      { text: '지하철로 가요.', gloss: '搭地鐵去。' },
      { text: '오른쪽으로 가세요.', gloss: '請往右走。' },
    ],
  },
  {
    id: 'polite-ayo', title: '해요體 -아요/어요', pattern: 'V/A + 아요/어요', level: 'TOPIK I', category: '終結語尾',
    meaning: '日常最常用的禮貌語氣（陳述、疑問、命令都用同一形，靠語調區分）。',
    forms: [
      { when: '詞幹末母音 ㅏ ㅗ', form: '-아요', example: '가다 → 가요、보다 → 봐요' },
      { when: '其他母音', form: '-어요', example: '먹다 → 먹어요、마시다 → 마셔요' },
      { when: '하다', form: '해요', example: '공부하다 → 공부해요' },
    ],
    examples: [
      { text: '지금 뭐 해요?', gloss: '現在在做什麼？' },
      { text: '김치를 먹어요.', gloss: '吃泡菜。' },
      { text: '영화를 봐요.', gloss: '看電影。' },
    ],
    notes: ['母音相遇會縮約：가 + 아요 → 가요、오 + 아요 → 와요、마시 + 어요 → 마셔요。'],
  },
  {
    id: 'formal-seumnida', title: '格式體 -(스)ㅂ니다', pattern: 'V/A + (스)ㅂ니다 / (스)ㅂ니까?', level: 'TOPIK I', category: '終結語尾',
    meaning: '正式場合（新聞、簡報、軍隊、客服）用的敬語。',
    forms: [
      { when: '有收音', form: '-습니다', example: '먹습니다' },
      { when: '無收音', form: '-ㅂ니다', example: '갑니다' },
    ],
    examples: [
      { text: '감사합니다.', gloss: '謝謝。' },
      { text: '처음 뵙겠습니다.', gloss: '初次見面。' },
      { text: '어디에 갑니까?', gloss: '去哪裡？' },
    ],
    notes: ['-습니다 一定鼻音化：[슴니다]。먹습니다 [먹씀니다]（緊音化 + 鼻音化）。'],
  },
  {
    id: 'past', title: '過去式 -았/었-', pattern: 'V/A + 았/었어요', level: 'TOPIK I', category: '時制',
    meaning: '過去發生的事或已完成的狀態。',
    forms: [
      { when: 'ㅏ ㅗ', form: '-았어요', example: '갔어요、봤어요' },
      { when: '其他', form: '-었어요', example: '먹었어요' },
      { when: '하다', form: '했어요', example: '공부했어요' },
    ],
    examples: [
      { text: '어제 친구를 만났어요.', gloss: '昨天見了朋友。' },
      { text: '점심 먹었어요?', gloss: '吃過午餐了嗎？' },
    ],
    notes: ['았/었 的收音 ㅆ 遇子音唸 [ㄷ] 並緊音化：했다 [핻따]、먹었지 [머걷찌]。'],
  },
  {
    id: 'future-l-geoyeyo', title: '-(으)ㄹ 거예요', pattern: 'V/A + (으)ㄹ 거예요', level: 'TOPIK I', category: '時制',
    meaning: '未來計畫或推測。',
    examples: [
      { text: '내일 비가 올 거예요.', gloss: '明天會下雨。' },
      { text: '주말에 뭐 할 거예요?', gloss: '週末要做什麼？' },
    ],
    notes: ['ㄹ 後的 거 會緊音化：할 거예요 [할꺼예요]。'],
  },
  {
    id: 'want-go-sipda', title: '-고 싶다', pattern: 'V + 고 싶다', level: 'TOPIK I', category: '表現',
    meaning: '想要做…（第三人稱用 -고 싶어하다）。',
    examples: [
      { text: '한국에 가고 싶어요.', gloss: '想去韓國。' },
      { text: '뭐 먹고 싶어요?', gloss: '想吃什麼？' },
    ],
    notes: ['먹고 [먹꼬]：收音 ㄱ 後緊音化。'],
  },
  {
    id: 'negation', title: '否定 안 / -지 않다 / 못', pattern: '안 + V、V + 지 않다、못 + V', level: 'TOPIK I', category: '表現',
    meaning: '안／-지 않다：不（意志）；못／-지 못하다：做不到（能力、情況）。',
    examples: [
      { text: '오늘은 안 가요.', gloss: '今天不去。' },
      { text: '매운 음식을 못 먹어요.', gloss: '不能吃辣。' },
      { text: '별로 춥지 않아요.', gloss: '不太冷。' },
    ],
    notes: ['못 + 하다 類：못 해 [모태]（跨詞激音化）；못 먹어 [몬머거]（鼻音化）。'],
  },
  {
    id: 'honorific-seyo', title: '-(으)세요', pattern: 'V + (으)세요', level: 'TOPIK I', category: '終結語尾',
    meaning: '尊敬的請求／命令，或對對方動作的尊敬陳述。',
    examples: [
      { text: '여기 앉으세요.', gloss: '請坐這裡。' },
      { text: '안녕히 가세요.', gloss: '請慢走。' },
    ],
  },
  {
    id: 'and-go', title: '-고（並列、先後）', pattern: 'V/A + 고', level: 'TOPIK I', category: '連接語尾',
    meaning: '「而且」「然後」。',
    examples: [
      { text: '밥을 먹고 커피를 마셔요.', gloss: '吃完飯然後喝咖啡。' },
      { text: '이 식당은 싸고 맛있어요.', gloss: '這家餐廳便宜又好吃。' },
    ],
  },
  {
    id: 'but-jiman', title: '-지만', pattern: 'V/A + 지만', level: 'TOPIK I', category: '連接語尾',
    meaning: '「雖然…但是」。',
    examples: [{ text: '한국어는 어렵지만 재미있어요.', gloss: '韓語雖然難但有趣。' }],
  },
  {
    id: 'reason-aseo', title: '-아서/어서', pattern: 'V/A + 아서/어서', level: 'TOPIK I', category: '連接語尾',
    meaning: '原因（不能接命令／勸誘），或動作先後且相關（가서 → 去了之後在那裡）。',
    examples: [
      { text: '배가 고파서 라면을 먹었어요.', gloss: '肚子餓所以吃了泡麵。' },
      { text: '친구를 만나서 영화를 봤어요.', gloss: '見了朋友（並和他）看了電影。' },
    ],
    notes: ['原因不能和過去式 -았/었- 結合：×먹었어서。'],
  },
  {
    id: 'reason-nikka', title: '-(으)니까', pattern: 'V/A + (으)니까', level: 'TOPIK I', category: '連接語尾',
    meaning: '原因（可接命令／勸誘），或「…之後發現」。',
    examples: [
      { text: '비가 오니까 우산을 가져가세요.', gloss: '在下雨，請帶傘。' },
      { text: '집에 가니까 아무도 없었어요.', gloss: '回到家發現沒人。' },
    ],
  },
  {
    id: 'condition-myeon', title: '-(으)면', pattern: 'V/A + (으)면', level: 'TOPIK I', category: '連接語尾',
    meaning: '「如果」「…的話」。',
    examples: [
      { text: '시간이 있으면 같이 가요.', gloss: '有時間的話一起去吧。' },
      { text: '봄이 되면 꽃이 펴요.', gloss: '春天一到花就開。' },
    ],
  },
  {
    id: 'can-l-su-itda', title: '-(으)ㄹ 수 있다/없다', pattern: 'V + (으)ㄹ 수 있다', level: 'TOPIK I', category: '表現',
    meaning: '能／不能（能力或可能性）。',
    examples: [
      { text: '한국어를 할 수 있어요.', gloss: '會說韓語。' },
      { text: '지금은 갈 수 없어요.', gloss: '現在不能去。' },
    ],
    notes: ['수 會緊音化：할 수 [할쑤]、갈 수 [갈쑤]。'],
  },
  {
    id: 'try-a-boda', title: '-아/어 보다', pattern: 'V + 아/어 보다', level: 'TOPIK I', category: '表現',
    meaning: '嘗試；過去式表示經驗（-아/어 봤어요 = 有…過）。',
    examples: [
      { text: '이거 한번 먹어 보세요.', gloss: '試吃看看這個。' },
      { text: '제주도에 가 봤어요?', gloss: '去過濟州島嗎？' },
    ],
  },
  {
    id: 'adnominal', title: '冠形詞形 -(으)ㄴ / -는 / -(으)ㄹ', pattern: 'V/A + 冠形詞形 + N', level: 'TOPIK I', category: '冠形詞形',
    meaning: '把動詞／形容詞變成修飾名詞的形式（相當於中文的「…的」）。',
    forms: [
      { when: '形容詞（現在）', form: '-(으)ㄴ', example: '예쁜 꽃' },
      { when: '動詞（現在）', form: '-는', example: '먹는 사람' },
      { when: '動詞（過去）', form: '-(으)ㄴ', example: '먹은 음식' },
      { when: '未來／推測', form: '-(으)ㄹ', example: '먹을 음식' },
    ],
    examples: [
      { text: '제가 좋아하는 노래예요.', gloss: '是我喜歡的歌。' },
      { text: '어제 본 영화가 재미있었어요.', gloss: '昨天看的電影很有趣。' },
      { text: '내일 할 일이 많아요.', gloss: '明天要做的事很多。' },
    ],
    notes: ['-는 常引起鼻音化：먹는 [멍는]、있는 [인는]、받는 [반는]。'],
  },
  {
    id: 'intention-ryeogo', title: '-(으)려고', pattern: 'V + (으)려고', level: 'TOPIK II', category: '連接語尾',
    meaning: '「為了…」「打算…」。',
    examples: [{ text: '한국 회사에 취직하려고 한국어를 배워요.', gloss: '為了在韓國公司就業而學韓語。' }],
  },
  {
    id: 'because-gi-ttaemune', title: '-기 때문에', pattern: 'V/A + 기 때문에 / N + 때문에', level: 'TOPIK II', category: '表現',
    meaning: '較書面、較強調的原因。',
    examples: [{ text: '시험이 있기 때문에 공부해야 해요.', gloss: '因為有考試所以得讀書。' }],
  },
  {
    id: 'exclaim-neyo', title: '-네요', pattern: 'V/A + 네요', level: 'TOPIK I', category: '終結語尾',
    meaning: '當下發現、感嘆（「…呢！」）。',
    examples: [
      { text: '한국어를 잘하시네요!', gloss: '您韓語說得真好呢！' },
      { text: '날씨가 좋네요.', gloss: '天氣真好呢。' },
    ],
    notes: ['좋네요 [존네요]：ㅎ 先成 [ㄷ] 再鼻音化。'],
  },
  {
    id: 'confirm-jiyo', title: '-지요 (-죠)', pattern: 'V/A + 지요', level: 'TOPIK I', category: '終結語尾',
    meaning: '確認對方也知道的事（「…對吧」），或委婉的提議。',
    examples: [
      { text: '오늘 춥죠?', gloss: '今天很冷吧？' },
      { text: '같이 가시죠.', gloss: '一起去吧。' },
    ],
  },
];
