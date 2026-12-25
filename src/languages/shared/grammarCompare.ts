/**
 * Japanese–Korean grammar structure comparison (日韓文法比較).
 *
 * Shared between the Japanese and Korean topic pages. Organised into four
 * categories so learners who know one language can see what transfers
 * directly, what looks similar but causes transfer mistakes, and what exists
 * only in Japanese or Korean. Every entry links to existing grammar points
 * instead of duplicating full explanations.
 */

export type CompareKind = 'direct' | 'trap' | 'ja-only' | 'ko-only';

export interface CompareExample {
  text: string;
  zh: string;
}

export interface CompareSide {
  pattern: string;
  example: CompareExample;
}

export interface RelatedTopicLink {
  to: string;
  label: string;
}

export interface GrammarCompareEntry {
  id: string;
  kind: CompareKind;
  title: string;
  ja: CompareSide;
  ko: CompareSide;
  note: string;
  jaGrammar?: string[];
  koGrammar?: string[];
  topics?: RelatedTopicLink[];
}

export const KIND_LABEL: Record<CompareKind, { title: string; desc: string }> = {
  direct: {
    title: '可以直接套用',
    desc: '結構與語意高度平行，從一邊學另一邊時最容易直接類推的規則。',
  },
  trap: {
    title: '形似但會套錯',
    desc: '表面看起來很像或常被直接畫上等號，但助詞選擇、接續限制或分工範圍不同，直譯容易出錯。',
  },
  'ja-only': {
    title: '日文有、韓文沒有',
    desc: '日語特有的文法系統或細分，韓語沒有對應的獨立分類或用完全不同的機制表達。',
  },
  'ko-only': {
    title: '韓文有、日文沒有',
    desc: '韓語特有的語尾層級、語音調變或詞形交替機制，日語不會這樣變化。',
  },
};

export const GRAMMAR_COMPARE: GrammarCompareEntry[] = [
  // ---- direct: 可以直接套用 (10)
  {
    id: 'sov-word-order',
    kind: 'direct',
    title: '基本語序都是 SOV（動詞放句尾）',
    ja: {
      pattern: '主語 + 受詞 + 動詞',
      example: {
        text: '私は毎日ご飯を食べます。',
        zh: '我每天吃飯。',
      },
    },
    ko: {
      pattern: '주어 + 목적어 + 동사',
      example: {
        text: '저는 매일 밥을 먹어요.',
        zh: '我每天吃飯。',
      },
    },
    note: '日韓同屬「主語＋受詞＋動詞」語序，否定、過去、疑問或禮貌語氣全部集中黏在句尾的述語上；只要把詞彙一格一格替換，整句骨架幾乎完全重合。',
    jaGrammar: ['particle-wo'],
    koGrammar: ['object-eul-reul'],
  },
  {
    id: 'postpositions',
    kind: 'direct',
    title: '後置助詞黏在名詞後面',
    ja: {
      pattern: '名詞 + は／が／を／に／で…',
      example: {
        text: '図書館で日本語の本を読みます。',
        zh: '在圖書館讀日文書。',
      },
    },
    ko: {
      pattern: '명사 + 은·는／이·가／을·를／에／에서…',
      example: {
        text: '도서관에서 일본어 책을 읽어요.',
        zh: '在圖書館讀日文書。',
      },
    },
    note: '和中文把「在」「把」放前面不同，日韓都把表示地點、對象、工具、所有（の／의）的助詞黏在名詞後面，只要助詞跟對，前面各成分的語序相對彈性。',
    jaGrammar: ['particle-wo', 'particle-de'],
    koGrammar: ['object-eul-reul', 'location-e-eseo'],
  },
  {
    id: 'modifier-before-noun',
    kind: 'direct',
    title: '修飾語一律放在名詞前面（連體形 ↔ 冠形詞形）',
    ja: {
      pattern: '形容詞／動詞子句 + 名詞',
      example: {
        text: '昨日見た映画はとても面白かったです。',
        zh: '昨天看的電影非常有趣。',
      },
    },
    ko: {
      pattern: '형용사／동사 관형절 + 명사',
      example: {
        text: '어제 본 영화는 아주 재미있었어요.',
        zh: '昨天看的電影非常有趣。',
      },
    },
    note: '日韓都沒有英文 that / which 這類放在名詞後面的關係代名詞，整個修飾子句直接放在被修飾的名詞前面（昨日見た 映画 ＝ 어제 본 영화）。',
    jaGrammar: ['tense-past-ta'],
    koGrammar: ['adnominal'],
  },
  {
    id: 'wa-ga-basic',
    kind: 'direct',
    title: '主題 は ↔ 은/는 與主語 が ↔ 이/가 的基本分工',
    ja: {
      pattern: '主題・對比 は ／ 新資訊・疑問詞主語 が',
      example: {
        text: 'コーヒーは飲みますが、紅茶は飲みません。',
        zh: '咖啡喝，但紅茶不喝。',
      },
    },
    ko: {
      pattern: '주제・대조 은/는 ／ 새 정보・의문사 주어 이/가',
      example: {
        text: '커피는 마시지만 홍차는 안 마셔요.',
        zh: '咖啡喝，但紅茶不喝。',
      },
    },
    note: '在引入新資訊、描述眼前現象、疑問詞作主語（誰が＝누가）時兩邊都用 が／이・가；在已知主題、一般陳述與兩項對比（把受詞換成主題標記）時兩邊都用 は／은・는，核心邏輯完全相通。',
    jaGrammar: ['wa-ga'],
    koGrammar: ['topic-eun-neun', 'subject-i-ga'],
    topics: [{ to: '/ja/tools?tab=wa-ga', label: '日文工具：は／が 選擇器' }],
  },
  {
    id: 'particle-mo-do',
    kind: 'direct',
    title: '「也」與疑問詞全面否定：も ↔ -도',
    ja: {
      pattern: 'N + も ／ 疑問詞 + も + 否定',
      example: {
        text: '私もコーヒーを飲みます。',
        zh: '我也喝咖啡。',
      },
    },
    ko: {
      pattern: 'N + 도 ／ 아무 + 도 + 부정',
      example: {
        text: '저도 커피를 마셔요.',
        zh: '我也喝咖啡。',
      },
    },
    note: '兩邊一樣用 も／-도 取代主題・主格・受格助詞，也可疊加在地點助詞後（にも＝에도、でも＝에서도），連「疑問詞＋も／-도＋否定」表「誰都不／什麼都不」（誰もいない＝아무도 없어요）都完全平行。',
    jaGrammar: ['particle-mo'],
  },
  {
    id: 'want-tai-gosipda',
    kind: 'direct',
    title: '表達願望：〜たい ↔ -고 싶다',
    ja: {
      pattern: 'Vます形語幹 + たい',
      example: {
        text: '夏休みに日本へ行きたいです。',
        zh: '暑假想去日本。',
      },
    },
    ko: {
      pattern: 'V + 고 싶다',
      example: {
        text: '여름방학에 일본에 가고 싶어요.',
        zh: '暑假想去日本。',
      },
    },
    note: '兩邊都以第一人稱與對第二人稱問句為原則，談第三人稱「他想…」時兩邊也同樣必須改用專屬詞尾（〜たがる ↔ -고 싶어하다）；唯一要留意的只有受詞助詞在日語常改用 が。',
    jaGrammar: ['want-tai'],
    koGrammar: ['want-go-sipda'],
  },
  {
    id: 'try-temiru-aboda',
    kind: 'direct',
    title: '嘗試做做看：〜てみる ↔ -아/어 보다',
    ja: {
      pattern: 'Vて形 + みる',
      example: {
        text: 'この料理、食べてみてください。',
        zh: '這道菜請吃吃看。',
      },
    },
    ko: {
      pattern: 'V + 아/어 보다',
      example: {
        text: '이 요리 한번 먹어 보세요.',
        zh: '這道菜請吃吃看。',
      },
    },
    note: '兩邊都是「動詞連接形＋看（みる／보다）」構成「做做看」；請注意韓語過去式 -아/어 봤어요 常直接表示「曾經…過」的經驗，日語表達經驗則習慣改用 〜たことがある。',
    jaGrammar: ['te-miru'],
    koGrammar: ['try-a-boda'],
  },
  {
    id: 'allow-temoii-adodoeda',
    kind: 'direct',
    title: '請求與給予許可：〜てもいい ↔ -아/어도 되다',
    ja: {
      pattern: 'Vて形 + もいい',
      example: {
        text: 'ここに座ってもいいですか？',
        zh: '我可以坐這裡嗎？',
      },
    },
    ko: {
      pattern: 'V + 아/어도 되다',
      example: {
        text: '여기에 앉아도 돼요?',
        zh: '我可以坐這裡嗎？',
      },
    },
    note: '字面同樣是「即使…也可以／行」，連名詞、形容詞也能比照套用（明日でもいい＝내일이어도 돼요），詢問許可或允許對方都可直接對應。',
    jaGrammar: ['te-mo-ii'],
  },
  {
    id: 'must-nakereba-ayaha',
    kind: 'direct',
    title: '表達義務與必須：〜なければならない ↔ -아/어야 하다',
    ja: {
      pattern: 'Vない形語幹 + ければならない',
      example: {
        text: '明日は六時に起きなければなりません。',
        zh: '明天必須六點起床。',
      },
    },
    ko: {
      pattern: 'V + 아/어야 하다／되다',
      example: {
        text: '내일은 여섯 시에 일어나야 해요.',
        zh: '明天必須六點起床。',
      },
    },
    note: '語用功能完全對應，都在日常裡用來表達「必須、非做不可」；差別只在結構方向：日語用雙重否定「不做就不行」，韓語用正向條件「做了才行」。',
    jaGrammar: ['nakereba-naranai'],
  },
  {
    id: 'quote-to-go',
    kind: 'direct',
    title: '引用與轉述想法：と ↔ -고',
    ja: {
      pattern: '普通形 + と + 思う／言う',
      example: {
        text: 'この映画はとても面白いと思います。',
        zh: '我覺得這部電影非常有趣。',
      },
    },
    ko: {
      pattern: '-다고／-(느)ㄴ다고 + 생각하다／말하다',
      example: {
        text: '이 영화는 아주 재미있다고 생각해요.',
        zh: '我覺得這部電影非常有趣。',
      },
    },
    note: '兩邊都把引用子句放在前面，子句內維持基本體（普通形），後面再用 と／-고 接思考或說話動詞（と思う＝-다고 생각하다、と言う＝-다고 말하다）。',
    jaGrammar: ['desu-masu-plain', 'souda-hearsay'],
  },

  // ---- trap: 形似但會套錯 (10)
  {
    id: 'ga-vs-eul-stative',
    kind: 'trap',
    title: '好惡・能力・願望的對象：が 對 을/를',
    ja: {
      pattern: 'N + が + 好きだ／わかる／できる／〜たい',
      example: {
        text: '私は日本語が好きです。',
        zh: '我喜歡日文。',
      },
    },
    ko: {
      pattern: 'N + 을/를 + 좋아하다／알다／할 수 있다／-고 싶다',
      example: {
        text: '저는 일본어를 좋아해요.',
        zh: '我喜歡日文。',
      },
    },
    note: '這是雙語學習者最高頻的助詞地雷！日語的 好きだ、わかる、できる 把對象標成 が（〜たい 則 が、を 都常用），韓語的 좋아하다、알다、할 수 있다 與 -고 싶다 卻用受格 을/를。不能寫成 ×私は日本語を好きです，也不能在韓語套成 ×저는 일본어가 알아요。',
    jaGrammar: ['wa-ga', 'want-tai'],
    koGrammar: ['subject-i-ga', 'object-eul-reul', 'want-go-sipda'],
    topics: [{ to: '/ja/tools?tab=wa-ga', label: '日文工具：は／が 選擇器' }],
  },
  {
    id: 'wa-ga-mismatch-question',
    kind: 'trap',
    title: '疑問句與從屬子句裡的 は／が 與 은/는・이/가',
    ja: {
      pattern: '既知物 + は + どこ・何ですか？ ／ 從屬子句主語 + が',
      example: {
        text: 'かばんはどこにありますか？',
        zh: '包包在哪裡？',
      },
    },
    ko: {
      pattern: '물건 + 이/가 + 어디에 있어요? ／ 관형절 주어 + 이/가',
      example: {
        text: '가방이 어디에 있어요?',
        zh: '包包在哪裡？',
      },
    },
    note: '「誰が来ますか＝누가 와요?」（疑問詞本身當主語）兩邊一致，但當疑問詞在後面問「某物在哪裡／是什麼」時，日語必須把被問的事物當主題用 は，韓語卻常直接用 이/가，不能誤套成 ×かばんがどこにありますか？；另外在修飾名詞或 たら・とき 從屬子句內，日語原則上只能用 が（誤套成 ×雨は降ったら 就錯了），韓語在修飾子句雖也用 이/가，在部分對比或連接子句裡仍比日語常保留 은/는。',
    jaGrammar: ['wa-ga'],
    koGrammar: ['topic-eun-neun', 'subject-i-ga'],
    topics: [{ to: '/ja/tools?tab=wa-ga', label: '日文工具：は／が 選擇器' }],
  },
  {
    id: 'te-iru-vs-go-a-itda',
    kind: 'trap',
    title: '進行與結果狀態：〜ている 對 -고 있다／-아·어 있다',
    ja: {
      pattern: 'Vて形 + いる（進行・結果狀態共用）',
      example: {
        text: '窓が開いています。',
        zh: '窗戶開著。',
      },
    },
    ko: {
      pattern: '-고 있다（進行） ／ -아/어 있다（結果狀態）',
      example: {
        text: '창문이 열려 있어요.',
        zh: '窗戶開著。',
      },
    },
    note: '日語 〜ている 一形包辦「動作正在進行」與「動作完成後的狀態持續」；韓語卻嚴格拆成兩個形式：進行用 -고 있다（먹고 있다），靜止的結果狀態（開著、坐著、站著）必須用 -아/어 있다。把 開いている／座っている 直譯成 ×창문이 열리고 있어요（會變成「正在慢慢打開中」）或 ×앉고 있어요（會變成「正在坐下去的動作」）都是常見錯誤。',
    jaGrammar: ['te-iru', 'te-aru'],
  },
  {
    id: 'ni-vs-e-ege',
    kind: 'trap',
    title: '對象與地點：に 對 에／에게（與例外 会う）',
    ja: {
      pattern: '場所・時間・人物 + に',
      example: {
        text: '友達にプレゼントをあげました。',
        zh: '送了禮物給朋友。',
      },
    },
    ko: {
      pattern: '장소・시간 + 에 ／ 사람 + 에게・한테',
      example: {
        text: '친구에게 선물을 줬어요.',
        zh: '送了禮物給朋友。',
      },
    },
    note: '日語一個 に 同時標示場所、時間與人物對象，韓語卻分地點時間 에 與人物 에게／한테（口語），不能對人套用 ×친구에 선물을 줬어요。另外「見朋友」是反向地雷：日語說 友達に会う（用 に），韓語 만나다 卻是他動詞，必須用受格 친구를 만나요，說成 ×친구에게 만나요 是錯的。',
    jaGrammar: ['particle-ni-e'],
    koGrammar: ['location-e-eseo', 'object-eul-reul'],
  },
  {
    id: 'de-vs-eseo-ro',
    kind: 'trap',
    title: '動作地點與工具手段：で 對 에서／(으)로',
    ja: {
      pattern: '動作場所・交通工具・手段 + で',
      example: {
        text: '毎日バスで会社に行きます。',
        zh: '每天搭公車去公司。',
      },
    },
    ko: {
      pattern: '동작 장소 + 에서 ／ 수단・도구 + (으)로',
      example: {
        text: '매일 버스로 회사에 가요.',
        zh: '每天搭公車去公司。',
      },
    },
    note: '日語的 で 同時管「動作發生地點」與「交通工具・手段・原因」，韓語卻分成地點 에서 與手段 (으)로。從日語直譯的人常把「搭公車」套成 ×버스에서 가요（에서 是動作地點或起點，不表示手段），要用 버스로 가요。',
    jaGrammar: ['particle-de'],
    koGrammar: ['location-e-eseo', 'instrument-ro'],
  },
  {
    id: 'kara-vs-aseo-nikka',
    kind: 'trap',
    title: '原因連接：〜から／〜ので 對 -아서·어서／-(으)니까',
    ja: {
      pattern: '普通形 + から／ので（前可過去、後可接請求）',
      example: {
        text: '雨が降っているから、傘を持って行ってください。',
        zh: '正在下雨，請帶傘出門。',
      },
    },
    ko: {
      pattern: '-아서/어서（不可接命令） ／ -(으)니까（可接命令・勸誘）',
      example: {
        text: '비가 오니까 우산을 가져가세요.',
        zh: '正在下雨，請帶傘出門。',
      },
    },
    note: '日語 〜から（偏主觀）與 〜ので（偏客觀委婉）都可以接在過去形後面，後面也都能接請求；但韓語的 -아서/어서 絕對不能接命令・勸誘，前面也不能加過去式 -았/었-。直接把 から 套成 ×비가 와서 우산을 가져가세요 或寫成 ×어제 바빴어서 못 갔어요 都會不合語法，要改用 -(으)니까 與 바빠서。',
    jaGrammar: ['reason-kara-node'],
    koGrammar: ['reason-aseo', 'reason-nikka', 'because-gi-ttaemune'],
  },
  {
    id: 'conditionals-4-vs-1',
    kind: 'trap',
    title: '條件句：日語四分（たら／ば／と／なら）對韓語 -(으)면',
    ja: {
      pattern: '〜たら／〜ば／〜と／〜なら（依語境分工）',
      example: {
        text: '駅に着いたら、電話してください。',
        zh: '到了車站之後，請打電話給我。',
      },
    },
    ko: {
      pattern: 'V/A + (으)면（涵蓋大多數條件句）',
      example: {
        text: '역에 도착하면 전화해 주세요.',
        zh: '到了車站之後，請打電話給我。',
      },
    },
    note: '韓語一個 -(으)면 幾乎涵蓋假設、時序先後與一般條件，但日語拆成四種，各有後句限制：與其說「如果…請…」時必須用 〜たら（或 〜なら），直接把 -(으)면 套成 ×駅に着くと、電話してください（〜と 後不可接命令請求）或動作同主語的 ×駅に着けば、電話してください 都會出錯。',
    jaGrammar: ['conditional-tara', 'conditional-ba', 'conditional-to', 'conditional-nara'],
    koGrammar: ['condition-myeon'],
  },
  {
    id: 'kara-vs-buteo-eseo',
    kind: 'trap',
    title: '起點助詞：から 對時間 부터／空間 에서',
    ja: {
      pattern: '時間・場所 + から〜まで',
      example: {
        text: '家から駅まで歩いて十分かかります。',
        zh: '從家裡走到車站要花十分鐘。',
      },
    },
    ko: {
      pattern: '시간 + 부터 ／ 장소 + 에서〜까지',
      example: {
        text: '집에서 역까지 걸어서 십 분 걸려요.',
        zh: '從家裡走到車站要花十分鐘。',
      },
    },
    note: '日語不管時間還是空間起點一律用 から，韓語卻原則上分「時間부터」與「空間에서」（雖然順序、序列偶爾也用 부터）。如果照日語 から 一招套到底，會說出不自然的 ×집부터 학교에 가요 或錯用成 ×아홉 시에서 시작해요。',
    jaGrammar: ['particle-kara-made'],
    koGrammar: ['location-e-eseo'],
  },
  {
    id: 'future-plan-vs-guess',
    kind: 'trap',
    title: '未來計畫與推測：-(으)ㄹ 거예요 不能一律套 〜でしょう',
    ja: {
      pattern: '非過去形／〜つもり（計畫） ／ 〜でしょう（推測）',
      example: {
        text: '来週大阪へ行きます。',
        zh: '下週要去大阪。',
      },
    },
    ko: {
      pattern: '-(으)ㄹ 거예요（計畫・推測共用）',
      example: {
        text: '다음 주에 오사카에 갈 거예요.',
        zh: '下週要去大阪。',
      },
    },
    note: '韓語的 -(으)ㄹ 거예요 既能說「明天會下雨（推測）」，也能說「我下週要去大阪（個人計畫）」；但日語 〜でしょう／だろう 幾乎只用在推測或確認。若從韓語直譯成 ×来週私は大阪へ行くでしょう，聽起來會像在猜自己行蹤一樣奇怪，自己的計畫應直接用非過去形 行きます 或 〜つもりです。',
    jaGrammar: ['tense-past-ta', 'deshou-darou', 'volitional-tsumori'],
    koGrammar: ['future-l-geoyeyo'],
  },
  {
    id: 'negation-an-mot',
    kind: 'trap',
    title: '否定：韓語區分意志 안 與能力 못，日語靠可能形否定',
    ja: {
      pattern: 'Vない（不） ／ V可能形ない（不能）',
      example: {
        text: '辛い食べ物は食べられません。',
        zh: '我不能吃辣的食物。',
      },
    },
    ko: {
      pattern: '안 + V（不） ／ 못 + V（不能）',
      example: {
        text: '매운 음식을 못 먹어요.',
        zh: '我不能吃辣的食物。',
      },
    },
    note: '韓語在動詞前放 안 表示「主觀不想做」，放 못 表示「能力或客觀條件做不到」，想說「怕辣吃不了」卻說成 ×매운 음식을 안 먹어요，會讓人以為只是不想吃（應說 못 먹어요）；同樣地，日語只用普通否定 食べません 也只表示「我不吃」，表達不了做不到，必須活用成可能形否定 食べられません。',
    koGrammar: ['negation', 'can-l-su-itda'],
    topics: [{ to: '/ja/tools', label: '日文工具：動詞・形容詞活用表' }],
  },

  // ---- ja-only: 日文有、韓文沒有 (6)
  {
    id: 'ja-kenjougo',
    kind: 'ja-only',
    title: '系統化的謙讓語與內外（ウチ・ソト）降己敬人',
    ja: {
      pattern: 'お／ご + V + する・参る・申す・伺う・拝見する',
      example: {
        text: '明日の午後、私が参ります。',
        zh: '明天下午由我過去。',
      },
    },
    ko: {
      pattern: '제가 + 일반 동사 + -(스)ㅂ니다（僅少數客體詞如 드리다・뵙다）',
      example: {
        text: '내일 오후에 제가 가겠습니다.',
        zh: '明天下午由我去。',
      },
    },
    note: '日語敬語除了「丁寧語（對聽者禮貌）」與「尊敬語（抬高對方）」，還有一整套壓低己方動作的「謙讓語」，連帶要求對外人提到自家上司時降格稱呼；韓語僅有 드리다、여쭈다、뵙다、모시다 等少數客體謙讓詞，自己「去、看、吃」仍維持原動詞，對外人提到自家主管也照常使用敬語。',
    jaGrammar: ['desu-masu-plain'],
    koGrammar: ['formal-seumnida'],
    topics: [
      { to: '/ja/topics/keigo', label: '日文專題：敬語' },
      { to: '/ko/topics/speech-levels', label: '韓文專題：半語與敬語' },
    ],
  },
  {
    id: 'ja-giving-receiving',
    kind: 'ja-only',
    title: '授受動詞依視點三分（あげる／くれる／もらう）',
    ja: {
      pattern: '（て）あげる／（て）くれる／（て）もらう',
      example: {
        text: '友達が駅まで迎えに来てくれました。',
        zh: '朋友來車站接我了。',
      },
    },
    ko: {
      pattern: '（-아/어）주다（不分方向）／받다（收物品）',
      example: {
        text: '친구가 역까지 마중 나와 줬어요.',
        zh: '朋友來車站接我了。',
      },
    },
    note: '日語只要涉及物品給予或「為某人做某事」，就必須嚴格依「我方視點」三選一：往外給 あげる、別人給我方 くれる、我方從別人收到／請別人幫忙 もらう；韓語動作授受統一用 -아/어 주다（不分給誰或誰給我），也沒有像 〜てもらう 這樣把受惠者放主詞的獨立補助動詞。',
    jaGrammar: ['ageru-kureru-morau', 'te-ageru-kureru-morau'],
  },
  {
    id: 'ja-na-adjectives',
    kind: 'ja-only',
    title: '形容詞分成兩大詞類：い形容詞 vs な形容詞（形容動詞）',
    ja: {
      pattern: 'い形容詞 + N ／ な形容詞 + な + N',
      example: {
        text: 'ここはとても静かな部屋です。',
        zh: '這裡是非常安靜的房間。',
      },
    },
    ko: {
      pattern: '형용사統一加 -(으)ㄴ + N',
      example: {
        text: '여기는 아주 조용한 방이에요.',
        zh: '這裡是非常安靜的房間。',
      },
    },
    note: '日語把描述性質的詞分成兩大類：い形容詞（高い）自己就能變化且直接接名詞；な形容詞（静かだ）結尾規則幾乎和名詞相同，修飾名詞時一定要插 な。韓語則把所有形容詞統一當作「形容詞」並以 -다 結尾，不論固有詞或漢字詞＋하다，修飾名詞一律按收音規則加 -(으)ㄴ。',
    jaGrammar: ['desu-masu-plain', 'tense-past-ta'],
    koGrammar: ['adnominal'],
    topics: [{ to: '/ja/tools', label: '日文工具：動詞・形容詞活用表' }],
  },
  {
    id: 'ja-transitivity-pairs',
    kind: 'ja-only',
    title: '大量成對的自他動詞系統（開く／開ける、閉まる／閉める）',
    ja: {
      pattern: '自動詞（Nが〜） ↔ 他動詞（Nを〜）成對',
      example: {
        text: '自動でドアが開くのに、今日は手で開けました。',
        zh: '門平常會自動打開，今天卻是用手打開的。',
      },
    },
    ko: {
      pattern: '능동사 + 피동・사동 접미사（열다／열리다）或 -하다／-되다',
      example: {
        text: '자동으로 문이 열리는데 오늘은 손으로 열었어요.',
        zh: '門平常會自動打開，今天卻是用手打開的。',
      },
    },
    note: '日語擁有數百組同詞根但不同詞尾的自他動詞配對（開く／開ける、消える／消す、並ぶ／並べる），必須分開記憶才能決定搭配 が 還是 を；韓語雖然也有少數自他配對或 -하다／-되다 切換，大多數情況則是從同一個動詞加上被動・使動詞綴（-이/히/리/기-）衍生，系統較統一。',
    jaGrammar: ['te-iru', 'te-aru'],
  },
  {
    id: 'ja-te-aru',
    kind: 'ja-only',
    title: '他動詞結果存續：〜てある（暗含人為刻意安排）',
    ja: {
      pattern: 'N + が + 他動詞て形 + ある',
      example: {
        text: '机の上にメモが置いてあります。',
        zh: '桌上放著一張便條紙。',
      },
    },
    ko: {
      pattern: '피동사 -아/어 있다 或 -아/어 놓다',
      example: {
        text: '책상 위에 메모가 놓여 있어요.',
        zh: '桌上放著一張便條紙。',
      },
    },
    note: '日語用「原受詞＋が＋他動詞て形＋ある」強調「有人事先刻意做完並維持現狀」（如窓が開けてある＝窗戶是人故意打開著的），藉此和純狀態「自動詞＋ている」（窓が開いている）細分；韓語要麼用被動詞＋-아/어 있다 表單純狀態，要麼用 -아/어 놓았다 強調事前動作，沒有完全對應的單一結構。',
    jaGrammar: ['te-aru', 'te-oku'],
  },
  {
    id: 'ja-to-vs-ya',
    kind: 'ja-only',
    title: '名詞並列嚴分全部列舉 と 與部分舉例 や',
    ja: {
      pattern: 'N + と + N（全部） ／ N + や + N（など，舉例）',
      example: {
        text: '机の上に本やノートなどがあります。',
        zh: '桌上有書和筆記本之類的東西。',
      },
    },
    ko: {
      pattern: 'N + 하고／와・과／(이)랑 + N（등）',
      example: {
        text: '책상 위에 책하고 공책 등이 있어요.',
        zh: '桌上有書和筆記本之類的東西。',
      },
    },
    note: '日語在列舉名詞時習慣先用助詞本身區分「這就是全部（と）」或「只是舉幾個例子（や）」（另有口語列舉 とか）；韓語的 하고、와/과、(이)랑 並不區分是否全部列完，想表示「之類的」通常靠在最後加上 등 或 -(이)나 來補充。',
    jaGrammar: ['particle-to-ya'],
  },

  // ---- ko-only: 韓文有、日文沒有 (6)
  {
    id: 'ko-speech-levels',
    kind: 'ko-only',
    title: '多層終結語體（六種語體中的 합쇼체・해요체・해체・해라체）',
    ja: {
      pattern: '丁寧体（です・ます） ／ 普通体（だ・辞書形）',
      example: {
        text: '明日は会社へ行きます。',
        zh: '明天要去公司。',
      },
    },
    ko: {
      pattern: '합쇼체 -(스)ㅂ니다 ／ 해요체 -아요·어요 ／ 해체 -아·어 ／ 해라체 -는다',
      example: {
        text: '내일은 회사에 갑니다.',
        zh: '明天要去公司。',
      },
    },
    note: '傳統韓語語法區分六種終結語體，現代日常仍廣泛並用至少四層：正式莊重的 합쇼체、親切禮貌的 해요체、親近的半語 해체，以及書面或獨白的 해라체；日語現代則基本只有丁寧體（です・ます）與普通體（だ・辞書形）兩級，對客戶與對不熟的同事通常都用丁寧體。',
    jaGrammar: ['desu-masu-plain'],
    koGrammar: ['formal-seumnida', 'polite-ayo'],
    topics: [
      { to: '/ko/topics/speech-levels', label: '韓文專題：半語與敬語' },
      { to: '/ja/topics/keigo', label: '日文專題：敬語' },
    ],
  },
  {
    id: 'ko-subject-honorific-si',
    kind: 'ko-only',
    title: '單一詞尾表主體尊敬：-(으)시-',
    ja: {
      pattern: 'お + Vます形語幹 + になる ／ 特殊尊敬動詞',
      example: {
        text: '先生がこの本をお読みになりました。',
        zh: '老師讀了這本書。',
      },
    },
    ko: {
      pattern: 'V/A語幹 + (으)시-（幾乎所有用言通用）',
      example: {
        text: '선생님께서 이 책을 읽으셨어요.',
        zh: '老師讀了這本書。',
      },
    },
    note: '韓語只要在幾乎任何動詞或形容詞詞幹後插入單一先語末語尾 -(으)시-，就能把句子主語抬高（即使用半語跟朋友說話，提到長輩也會說 할머니가 오셨어）；日語雖然也有 お〜になる 公式，但大量常用動詞必須背誦特殊替換詞（いらっしゃる、おっしゃる、召し上がる等），且對一般形容詞很少這樣插詞尾。',
    koGrammar: ['honorific-seyo'],
    topics: [
      { to: '/ko/topics/speech-levels', label: '韓文專題：半語與敬語' },
      { to: '/ja/topics/keigo', label: '日文專題：敬語' },
    ],
  },
  {
    id: 'ko-vowel-harmony-contraction',
    kind: 'ko-only',
    title: '陰陽母音調和與母音縮約（-아/어）',
    ja: {
      pattern: '依動詞分類變化，無母音陰陽調和',
      example: {
        text: '週末に友達と映画を見ます。',
        zh: '週末和朋友看電影。',
      },
    },
    ko: {
      pattern: '陽母音 ㅏ・ㅗ → -아- ／ 其他 → -어-（＋母音縮約）',
      example: {
        text: '주말에 친구와 영화를 봐요.',
        zh: '週末和朋友看電影。',
      },
    },
    note: '韓語接 -아요/어요、過去式 -았/었-、原因 -아서/어서 時，必須看詞幹最後一個母音的陰陽性來決定選 아 或 어，沒有收音時還會進一步縮約成同一音節（보다 → 봐요、마시다 → 마셔요、하다 → 해요）；日語活用則是按五段・一段・不規則的語尾音節行段變化，沒有母音陰陽協調機制。',
    koGrammar: ['polite-ayo', 'past', 'reason-aseo'],
  },
  {
    id: 'ko-irregular-conjugation',
    kind: 'ko-only',
    title: '多種不規則活用（ㅂ・ㄷ・ㄹ・르・ㅅ・ㅎ・ㅡ）',
    ja: {
      pattern: '僅少數個別不規則詞（する・来る・行く・いい）',
      example: {
        text: '今日はとても寒いです。',
        zh: '今天非常冷。',
      },
    },
    ko: {
      pattern: '依詞幹收音分多套不規則變化（如 춥다 → 추워요）',
      example: {
        text: '오늘은 아주 추워요.',
        zh: '今天非常冷。',
      },
    },
    note: '日語的不規則動詞幾乎只有 する 與 来る（外加 行く 的音便等個別例外），規律度很高；韓語則依照詞幹末字收音形成 ㅂ、ㄷ、ㄹ、르、ㅅ、ㅎ、ㅡ 等多組系統性不規則活用（如 춥다 → 추워요、듣다 → 들어요、모르다 → 몰라요），這源自中世韓語音素演變留下的痕跡。',
    koGrammar: ['polite-ayo', 'adnominal'],
    topics: [
      { to: '/ko/topics/history', label: '韓文專題：韓語發音史' },
      { to: '/ja/tools', label: '日文工具：動詞・形容詞活用表' },
    ],
  },
  {
    id: 'ko-batchim-alternation',
    kind: 'ko-only',
    title: '助詞與語尾依收音（받침）二選一交替',
    ja: {
      pattern: '助詞形態固定（は・が・を・に・で 不變形）',
      example: {
        text: '私は本を読みます。',
        zh: '我讀書。',
      },
    },
    ko: {
      pattern: '無收音／有收音二選一（은/는・이/가・을/를・(으)로）',
      example: {
        text: '저는 책을 읽어요.',
        zh: '我讀書。',
      },
    },
    note: '韓語的助詞和大量語尾都會隨前面名詞或詞幹有沒有收音而切換形態（如 은/는、이/가、을/를、(으)로、-(스)ㅂ니다），連接 ㄹ 收音還有額外例外（(으)로 直接選 로）；日語的助詞拼寫則是固定單一形式，不會隨前面名詞結尾音節改變。',
    jaGrammar: ['wa-ga', 'particle-wo'],
    koGrammar: ['topic-eun-neun', 'subject-i-ga', 'object-eul-reul', 'instrument-ro'],
    topics: [{ to: '/ko/tools', label: '韓文工具：助詞選擇器' }],
  },
  {
    id: 'ko-adnominal-tenses',
    kind: 'ko-only',
    title: '冠形詞形明確區分現在・過去・未來三時態',
    ja: {
      pattern: '非過去形（現在・未來共用） ／ た形（過去） + 名詞',
      example: {
        text: '明日読む本を買いました。',
        zh: '買了明天要讀的書。',
      },
    },
    ko: {
      pattern: '現在 -는 ／ 過去 -(으)ㄴ ／ 未來 -(으)ㄹ + 명사',
      example: {
        text: '내일 읽을 책을 샀어요.',
        zh: '買了明天要讀的書。',
      },
    },
    note: '修飾名詞時，日語與句尾一樣只有「非過去（現在與未來共用，如 読む本）」與「過去（読んだ本）」兩分；韓語動詞冠形詞形則強制三選一，嚴格標記動作正在做（읽는 책）、已經做過（읽은 책）還是還沒做・將要做（읽을 책）。',
    jaGrammar: ['tense-past-ta'],
    koGrammar: ['adnominal'],
  },
];
