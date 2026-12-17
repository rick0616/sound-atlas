/**
 * Everyday Japanese spoken fillers, discourse markers, connectors, and aizuchi
 * (フィラー・接続表現・相槌).
 *
 * `text` and `spoken[]` entries are kept clean without leading `〜`, brackets,
 * or punctuation so clicking any term yields clean TTS and pronunciation lookup.
 * Entries containing kanji provide a pure-hiragana `kana` reading.
 */

export type JaFillerCategory = 'pause' | 'shift' | 'aizuchi' | 'emphasis' | 'hedge' | 'connector';
export type JaFillerRegister = 'formal_ok' | 'daily' | 'casual';
export type BossSafety = 'ok' | 'caution' | 'no';

export interface JaFillerExample {
  text: string;
  gloss: string;
}

export interface JaFillerItem {
  id: string;
  text: string;
  /** Pure hiragana reading required when `text` contains kanji or katakana. */
  kana?: string;
  spoken?: string[];
  spokenLabel?: string;
  category: JaFillerCategory;
  register: JaFillerRegister;
  meaning: string;
  ko?: string;
  examples: JaFillerExample[];
  note?: string;
}

export interface AizuchiItem {
  text: string;
  kana?: string;
  meaning: string;
  boss: BossSafety;
  bossNote: string;
  ko?: string;
}

export interface SoFamilyRow {
  written: string;
  kana?: string;
  spoken?: string[];
  meaning: string;
  ko: string;
}

export interface StackedExample {
  text: string;
  gloss: string;
  breakdown: string;
}

export const CATEGORY_LABEL: Record<JaFillerCategory, { title: string; desc: string }> = {
  pause: { title: '猶豫・拖延', desc: '邊想邊說、找詞、開口起頭或爭取思考時間的填充詞（フィラー）。' },
  shift: { title: '話題轉換', desc: '換話題、順帶補充、切換階段或說出實情的談話標記。' },
  aizuchi: { title: '附和・相槌', desc: '聽對方說話時的即時點頭回應與感嘆（相槌），在日語對話中缺了會顯得冷淡。' },
  emphasis: { title: '強調・語氣', desc: '加強語氣、確認共鳴、表達驚訝或下結論的高頻口頭禪。' },
  hedge: { title: '緩衝・委婉', desc: '軟化語氣、模糊評價、降低期待或保留空間的緩衝表達。' },
  connector: { title: '連接詞', desc: '串起因果、轉折、後續展開與提議的口語連接詞。' },
};

export const REGISTER_LABEL: Record<JaFillerRegister, string> = {
  formal_ok: '正式可用',
  daily: '日常',
  casual: '很隨便',
};

export const BOSS_SAFETY_LABEL: Record<BossSafety, string> = {
  ok: '可以用',
  caution: '慎用・看場合',
  no: '不可對上司用',
};

export const JA_FILLERS: JaFillerItem[] = [
  // ---- pause (猶豫・拖延, 8)
  {
    id: 'etto',
    text: 'えっと',
    spoken: ['えーと', 'えーっと'],
    spokenLabel: '拖長音',
    category: 'pause',
    register: 'daily',
    meaning: '嗯…／呃…（思考、回想或組織句子的停頓詞）',
    ko: '음・어',
    examples: [
      { text: 'えっと、明日の予定は何時でしたっけ？', gloss: '嗯…明天的行程是幾點來著？' },
      { text: 'えーと、ちょっと待ってくださいね。', gloss: '呃…請稍等我一下喔。' },
    ],
    note: '日語最常見的想詞起頭。商業簡報或對長輩連發會顯得沒準備，可改用「あの」或保持短暫停頓。',
  },
  {
    id: 'ano',
    text: 'あの',
    spoken: ['あのー', 'あのう'],
    spokenLabel: '拖長音',
    category: 'pause',
    register: 'formal_ok',
    meaning: '那個…／不好意思請教一下…（搭話、請求或思考緩衝）',
    ko: '저기・저기요',
    examples: [
      { text: 'あの、すみません。駅はどちらですか？', gloss: '不好意思，請問車站在哪個方向？' },
      { text: 'あのー、今週の金曜日は少し都合が悪くて。', gloss: '那個…這星期五我稍微不太方便。' },
    ],
    note: '比「えっと」禮貌得多，常用來向陌生人搭話、向主管開口提難題，或委婉拒絕前的鋪陳。',
  },
  {
    id: 'eeto',
    text: 'ええと',
    spoken: ['うーん'],
    spokenLabel: '沉吟思考',
    category: 'pause',
    register: 'daily',
    meaning: '這個嘛…／嗯…（邊想答案邊發出思考音）',
    ko: '글쎄・음',
    examples: [
      { text: 'ええと、名前は確か佐藤さんだったと思います。', gloss: '嗯…名字我記得好像是佐藤先生。' },
      { text: 'うーん、それはちょっと難しいですね。', gloss: '嗯…那個好像有點難呢。' },
    ],
    note: '「ええと」比「えっと」稍微緩和、文雅；「うーん」常帶出猶豫、考量或不太同意的保留態度。',
  },
  {
    id: 'nantoiuka',
    text: '何というか',
    kana: 'なんというか',
    spoken: ['なんていうか', 'なんつーか'],
    spokenLabel: '口語縮約',
    category: 'pause',
    register: 'daily',
    meaning: '該怎麼說呢…／說起來有點像是…（找不到精準詞彙時的緩衝）',
    ko: '뭐랄까',
    examples: [
      { text: '雰囲気が何というか、すごく落ち着いていました。', gloss: '氣氛該怎麼說呢…讓人覺得非常沉靜放鬆。' },
      { text: 'なんていうか、思っていたのとちょっと違いました。', gloss: '怎麼講呢，跟我想像的有點不太一樣。' },
    ],
    note: '相當於英文的 how should I put it。縮約成「なんつーか」時語氣非常隨便，只適合熟人聊天。',
  },
  {
    id: 'are',
    text: 'あれ',
    spoken: ['あれだ'],
    spokenLabel: '想起來時',
    category: 'pause',
    register: 'daily',
    meaning: '那個啦…／叫什麼來著…（一時想不起名詞時替代）',
    ko: '그게・그 뭐지',
    examples: [
      { text: '昨日食べたあれ、名前は何だっけ？', gloss: '昨天吃的那個，叫什麼名字來著？' },
      { text: 'あ、あれだ、駅前の新しいカフェに行こうよ。', gloss: '啊，對了就是那個，我們去車站前新開的咖啡廳吧。' },
    ],
    note: '卡詞時先用「あれ」頂住，常搭配「なんだっけ」一起說；「あれ？」單用升調則是「咦？奇怪？」。',
  },
  {
    id: 'chotto-matte',
    text: 'ちょっと待って',
    kana: 'ちょっとまって',
    spoken: ['ちょまって', 'まって'],
    spokenLabel: '極簡口語',
    category: 'pause',
    register: 'casual',
    meaning: '等一下！／先等一下！（不只叫人等，想到急事或傻眼時也會喊）',
    ko: '잠깐만',
    examples: [
      { text: 'ちょっと待って、今なんて言った？', gloss: '等一下，你剛才說了什麼？' },
      { text: 'まって、それほんとに大丈夫なの？', gloss: '等等，那樣真的沒問題嗎？' },
    ],
    note: '對不熟的人或長輩必須改說「少々お待ちください」或「ちょっと待ってください」。',
  },
  {
    id: 'souda-na',
    text: 'そうだな',
    spoken: ['そうですね', 'そうだね'],
    spokenLabel: '禮貌／柔和',
    category: 'pause',
    register: 'daily',
    meaning: '是啊…／這個嘛…（被問意見時先接話爭取思考時間）',
    ko: '글쎄요・그러게',
    examples: [
      { text: 'そうだな、もう一度最初から考え直してみよう。', gloss: '嗯…也是，從頭再重新想想看吧。' },
      { text: 'そうですね、来週あたりがいいと思います。', gloss: '這個嘛…我想大概下週左右比較好。' },
    ],
    note: '對客戶或上司用「そうですね」先認同並思考，比直接沉默或說「うーん」穩重得多。',
  },
  {
    id: 'nan-dakke',
    text: 'なんだっけ',
    spoken: ['なんでしたっけ'],
    spokenLabel: '禮貌',
    category: 'pause',
    register: 'daily',
    meaning: '是什麼來著？／叫什麼名字來著？（自言自語或向對方確認記憶）',
    ko: '뭐였더라・뭐였지',
    examples: [
      { text: 'あの映画のタイトル、なんだっけ？', gloss: '那部電影的片名叫什麼來著？' },
      { text: 'すみません、次の会議は何時からでしたっけ？', gloss: '不好意思，下一場會議是幾點開始來著？' },
    ],
    note: '語尾「〜っけ」專門用來回憶曾經聽過、卻一時想不起來的資訊。',
  },

  // ---- shift (話題轉換, 8)
  {
    id: 'to-iuka',
    text: 'というか',
    spoken: ['ていうか', 'てか'],
    spokenLabel: '口語縮約',
    category: 'shift',
    register: 'daily',
    meaning: '倒不如說…／話說回來…／應該說…（修正前句或突然切入重點）',
    ko: '아니 근데・말하자면',
    examples: [
      { text: '忙しいというか、単にやる気が出ないだけです。', gloss: '與其說忙，不如說只是提不起勁而已。' },
      { text: 'ていうか、もう終電の時間じゃない？', gloss: '話說回來，已經到末班車的時間了吧？' },
    ],
    note: '越縮越隨便：というか → ていうか → てか。年輕人聊天常把「てか」直接放在句首拉開新話題或吐槽。',
  },
  {
    id: 'tokorode',
    text: 'ところで',
    category: 'shift',
    register: 'formal_ok',
    meaning: '對了／順便一提（把對話正式轉往另一個全新話題）',
    ko: '그런데・그건 그렇고',
    examples: [
      { text: 'ところで、来月の旅行の計画は決まりましたか？', gloss: '對了，下個月的旅行計畫決定好了嗎？' },
      { text: '話は変わりますが、ところで最近お元気ですか？', gloss: '換個話題，話說您最近好嗎？' },
    ],
    note: '口語與書面（信件、報告）都適用，用來把話題明確切換到與前面無關的新主題。',
  },
  {
    id: 'chinamini',
    text: 'ちなみに',
    spoken: ['ちな'],
    spokenLabel: '網路・年輕人縮寫',
    category: 'shift',
    register: 'formal_ok',
    meaning: '順帶一提／附帶說明（補充和主話題有關聯的小資訊）',
    ko: '참고로・그나저나',
    examples: [
      { text: 'ちなみに、明日の店は予約なしでも入れます。', gloss: '順帶一提，明天那家店不用預約也能進去。' },
      { text: 'ちな、私はもう晩ご飯を食べちゃったよ。', gloss: '順便說一下，我已經吃過晚餐囉。' },
    ],
    note: '「ちなみに」正式簡報也常用；縮寫「ちな」非常口語，常見於社群發文與朋友間的訊息。',
  },
  {
    id: 'sou-ieba',
    text: 'そういえば',
    spoken: ['そういや'],
    spokenLabel: '口語縮約',
    category: 'shift',
    register: 'daily',
    meaning: '說起來…／對了，剛才想到…（由眼前的話聯想到某件事）',
    ko: '그러고 보니',
    examples: [
      { text: 'そういえば、この前貸した本はどうだった？', gloss: '說起來，之前借你的那本書覺得怎麼樣？' },
      { text: 'そういや、今日は雨が降るって言ってたね。', gloss: '對了這麼說來，預報有說今天會下雨呢。' },
    ],
    note: '「ところで」是完全換話題，「そういえば」則是順著剛才聊到的關鍵字突然聯想到另一件事。',
  },
  {
    id: 'sate',
    text: 'さて',
    spoken: ['さあ'],
    spokenLabel: '帶動氣氛',
    category: 'shift',
    register: 'formal_ok',
    meaning: '好了！／那麼…（結束寒暄、準備切入正題或開始行動）',
    ko: '자',
    examples: [
      { text: 'さて、そろそろ会議を始めましょうか。', gloss: '那麼，我們差不多開始開會吧。' },
      { text: 'さあ、今日はどこへ遊びに行こうか。', gloss: '好啦，今天要去哪裡玩呢？' },
    ],
    note: '老師上課、主持會議或自己準備起身做事時常用。寫信時也常用「さて、…」從問候轉入正題。',
  },
  {
    id: 'tonikaku',
    text: 'とにかく',
    spoken: ['ともかく'],
    spokenLabel: '較書面',
    category: 'shift',
    register: 'formal_ok',
    meaning: '總之／不管怎樣（先把細節擱一邊，集中到當前最重要的結論）',
    ko: '어쨌든・아무튼',
    examples: [
      { text: '理由はいろいろあるけど、とにかく急ごう。', gloss: '雖然原因有很多，但總之我們先趕快吧。' },
      { text: '値段はともかく、品質はとてもいいです。', gloss: '價格先不論，品質真的非常好。' },
    ],
    note: '口語常說「とにかく」；「ともかく」常搭配「〜はともかく（…先不談）」使用。',
  },
  {
    id: 'toriaezu',
    text: 'とりあえず',
    spoken: ['とりま'],
    spokenLabel: '年輕人縮寫',
    category: 'shift',
    register: 'daily',
    meaning: '先…再說／暫時先…（去居酒屋點第一杯飲料必用的國民級口頭禪）',
    ko: '일단',
    examples: [
      { text: 'とりあえず、生ビールを二つお願いします。', gloss: '先來兩杯生啤酒，麻煩您了。' },
      { text: '予定はまだ決まってないけど、とりま集合しよう。', gloss: '行程還沒定下來，總之先集合再說吧。' },
    ],
    note: '和韓語「일단」一樣高頻，但對上司提議工作方案時一直說「とりあえず」會顯得敷衍，宜改用「まずは」。',
  },
  {
    id: 'jitsu-wa',
    text: '実は',
    kana: 'じつは',
    category: 'shift',
    register: 'formal_ok',
    meaning: '其實…／老實說…（揭露對方不知道的內情、背景或真正原因）',
    ko: '사실은',
    examples: [
      { text: '実は、来月から東京に引っ越すことになりました。', gloss: '其實，我決定下個月要搬去東京了。' },
      { text: 'じつは私もまだその映画を見ていないんです。', gloss: '其實我也還沒看那部電影。' },
    ],
    note: '語氣比「ぶっちゃけ」正式許多，是職場說明實情、或是拉近距離分享秘密時的安全說法。',
  },

  // ---- aizuchi (附和・相槌, 10)
  {
    id: 'un',
    text: 'うん',
    spoken: ['うんうん'],
    spokenLabel: '連續點頭',
    category: 'aizuchi',
    register: 'casual',
    meaning: '嗯／嗯嗯（對平輩或晚輩最基本的附和與點頭同意）',
    ko: '응・어',
    examples: [
      { text: 'うん、わかった。あとで連絡するね。', gloss: '嗯，知道了。等一下再聯絡你喔。' },
      { text: 'うんうん、その気持ちすごくよくわかるよ。', gloss: '嗯嗯，我非常能理解那種心情喔。' },
    ],
    note: '只對朋友、家人或晚輩使用；對不熟的人、店員或上司絕對不可用「うん」，要改說「はい」或「ええ」。',
  },
  {
    id: 'sou-sou',
    text: 'そうそう',
    spoken: ['そそ'],
    spokenLabel: '極簡口語',
    category: 'aizuchi',
    register: 'daily',
    meaning: '對對對！／沒錯就是那樣！（強烈認同或突然想起來）',
    ko: '맞아 맞아',
    examples: [
      { text: 'そうそう、私が言いたかったのはまさにそれだよ。', gloss: '對對對，我想說的正是那個啦。' },
      { text: 'そそ、その店のラーメンが有名なの。', gloss: '對對，那家店的拉麵超有名的。' },
    ],
    note: '重複兩次表達共鳴，也可在話題講到一半突然想起相關小事時喊一聲「そうそう！」切入。',
  },
  {
    id: 'naruhodo',
    text: 'なるほど',
    spoken: ['なるほどね'],
    spokenLabel: '帶感嘆語氣',
    category: 'aizuchi',
    register: 'daily',
    meaning: '原來如此／難怪（聽懂對方邏輯或原因時的領悟）',
    ko: '그렇구나・과연',
    examples: [
      { text: 'なるほど、だから今日は道が空いているんですね。', gloss: '原來如此，難怪今天路上沒什麼車呢。' },
      { text: 'なるほどね、そういう考え方もあるんだ。', gloss: '原來如此啊，還有那種思考方式。' },
    ],
    note: '對上司或長輩慎用！因為「なるほど」暗含「由上對下評價對方說得有道理」的語氣，對上司宜改說「おっしゃる通りです」。',
  },
  {
    id: 'hee',
    text: 'へえ',
    spoken: ['へー'],
    spokenLabel: '拉長語調',
    category: 'aizuchi',
    register: 'daily',
    meaning: '哇喔／真的假的／這樣啊（聽到新奇資訊時的驚訝與興趣）',
    ko: '오・그래요?',
    examples: [
      { text: 'へえ、日本にはそんなお祭りがあるんですね。', gloss: '哇，原來日本還有那樣的祭典啊。' },
      { text: 'へー、知らなかった。面白そうだね。', gloss: '喔喔，我不知道耶。聽起來好有趣。' },
    ],
    note: '語調越拉長代表越佩服或驚訝；但若是平淡地回一聲短「へー」會顯得敷衍。不可對上司使用。',
  },
  {
    id: 'majide',
    text: 'まじで',
    spoken: ['まじ'],
    spokenLabel: '更簡略',
    category: 'aizuchi',
    register: 'casual',
    meaning: '真的假的！／認真的嗎？（驚訝、懷疑或當副詞加強「超…」）',
    ko: '진짜로・헐',
    examples: [
      { text: 'えっ、まじで？明日休講になったの？', gloss: '咦，真的假的？明天停課了嗎？' },
      { text: 'この曲、まじで何回聴いても飽きない。', gloss: '這首歌真的聽幾次都不會膩。' },
    ],
    note: '由「真面目（まじめ）」演變而來。在日劇、綜藝和朋友對話裡出現率極高，但絕對不可用於正式場合。',
  },
  {
    id: 'tashikani',
    text: '確かに',
    kana: 'たしかに',
    spoken: ['たしかにね'],
    spokenLabel: '口語附和',
    category: 'aizuchi',
    register: 'formal_ok',
    meaning: '確實／說得也是（仔細一想認同對方觀點，常為後面接「但是」鋪路）',
    ko: '확실히・하긴',
    examples: [
      { text: '確かに、言われてみればその通りですね。', gloss: '確實，經您這麼一說真是如此呢。' },
      { text: 'たしかにね、値段は少し高いかもしれない。', gloss: '說得也是呢，價格也許是有點高。' },
    ],
    note: '既可單純認同對方，也常在「先認同、再轉折」時當緩衝（確かに便利ですが、少し高いです）。',
  },
  {
    id: 'sou-nanda',
    text: 'そうなんだ',
    spoken: ['そっか', 'そうなんですね'],
    spokenLabel: '縮約／禮貌',
    category: 'aizuchi',
    register: 'daily',
    meaning: '是這樣啊／原來是這樣（溫和承接對方提供的資訊）',
    ko: '그렇구나・그렇군요',
    examples: [
      { text: 'そうなんだ、だからさっき慌てていたんだね。', gloss: '原來是這樣啊，難怪你剛才那麼慌張。' },
      { text: 'そうなんですね。教えていただきありがとうございます。', gloss: '原來如此呢，謝謝您告訴我。' },
    ],
    note: '比「へえ」更自然穩定。禮貌版「そうなんですね」對上司與客戶也很常用；朋友間常縮成「そっか」。',
  },
  {
    id: 'sou-dayone',
    text: 'そうだよね',
    spoken: ['だよね', 'そうですよね'],
    spokenLabel: '縮約／禮貌',
    category: 'aizuchi',
    register: 'daily',
    meaning: '就是說啊／我也覺得（對對方的感想產生強烈共鳴）',
    ko: '그러게・맞아요',
    examples: [
      { text: 'そうだよね、やっぱり一人で全部やるのは大変だよ。', gloss: '就是說啊，果然一個人全部做完太辛苦了。' },
      { text: 'そうですよね、私も同じことを思っていました。', gloss: '說得沒錯呢，我也有一樣的想法。' },
    ],
    note: '「だよね」在年輕人對話極常見，直接表達「我跟你想得一模一樣」；「そうですよね」則是安全的禮貌版。',
  },
  {
    id: 'uso',
    text: 'うそ',
    spoken: ['うそでしょ'],
    spokenLabel: '加確認語氣',
    category: 'aizuchi',
    register: 'casual',
    meaning: '騙人的吧！／不會吧！（聽到意外消息時的反射性驚呼）',
    ko: '거짓말・설마',
    examples: [
      { text: 'うそ、もうテストの結果が出たの？', gloss: '騙人的吧，考試成績已經出來了嗎？' },
      { text: 'うそでしょ、そんな偶然ってあるんだ。', gloss: '不會吧，竟然會有這麼巧的事。' },
    ],
    note: '不是真的指責對方說謊，而是像中文「騙人！」「不會吧！」的單純驚訝感嘆。',
  },
  {
    id: 'sasuga',
    text: 'さすが',
    spoken: ['さすがですね'],
    spokenLabel: '禮貌讚美',
    category: 'aizuchi',
    register: 'formal_ok',
    meaning: '不愧是…／真厲害（符合對方身分、實力的讚嘆）',
    ko: '역시',
    examples: [
      { text: '一発で合格したの？さすがだね！', gloss: '一次就及格了嗎？不愧是你耶！' },
      { text: 'さすがですね、とても参考になりました。', gloss: '真不愧是您，對我很有參考價值。' },
    ],
    note: '和「やっぱり」常被翻成「果然」，但「さすが」專門用來稱讚人表現出色，可對平輩、晚輩或禮貌地誇獎前輩。',
  },

  // ---- emphasis (強調・語氣, 8)
  {
    id: 'yappari',
    text: 'やっぱり',
    spoken: ['やっぱ'],
    spokenLabel: '口語縮約',
    category: 'emphasis',
    register: 'daily',
    meaning: '果然／還是…（結果跟預想一致，或繞了一圈還是決定選原方案）',
    ko: '역시',
    examples: [
      { text: 'いろいろ迷ったけど、やっぱりこれにします。', gloss: '猶豫了半天，果然還是選這個吧。' },
      { text: 'やっぱ冬は温かいおでんが一番だよね。', gloss: '冬天果然還是熱呼呼的關東煮最棒了呢。' },
    ],
    note: '有兩種重要語感：一是「果然不出所料」，二是「思考後還是覺得…」。更書面正式的說法是「やはり」。',
  },
  {
    id: 'hontouni',
    text: '本当に',
    kana: 'ほんとうに',
    spoken: ['ほんとに', 'ほんと'],
    spokenLabel: '口語縮約',
    category: 'emphasis',
    register: 'formal_ok',
    meaning: '真的／非常（加強程度、強調真心感謝或驚訝）',
    ko: '진짜・정말',
    examples: [
      { text: '今日は本当にありがとうございました。', gloss: '今天真的非常感謝您。' },
      { text: 'ほんとに？私もそのドラマ大好きだよ。', gloss: '真的嗎？我也超喜歡那部日劇的。' },
    ],
    note: '正式致謝用「本当に（ほんとうに）」；聊天口語常吞掉長音變「ほんとに」或直接簡省成「ほんと」。',
  },
  {
    id: 'jan',
    text: 'じゃん',
    spoken: ['じゃない'],
    spokenLabel: '原形',
    category: 'emphasis',
    register: 'casual',
    meaning: '…嘛／…不是嗎！（向對方確認彼此都知道或眼前的事實）',
    ko: '-잖아',
    examples: [
      { text: 'ほら、ここに書いてあるじゃん。', gloss: '你看，這裡不是有寫嘛。' },
      { text: '今日の髪型、すごく似合ってるじゃん！', gloss: '今天的髮型超適合你的嘛！' },
    ],
    note: '從「〜ではないか → 〜じゃない」縮約而來，和韓語「-잖아」用法極像，只對親近的人使用，關西對應說法是「〜やん」。',
  },
  {
    id: 'meccha',
    text: 'めっちゃ',
    spoken: ['めちゃ', 'めちゃくちゃ'],
    spokenLabel: '縮約／原形',
    category: 'emphasis',
    register: 'casual',
    meaning: '超級／非常（原本是關西方言，現已普及全日本年輕人）',
    ko: '엄청・완전',
    examples: [
      { text: 'このケーキ、めっちゃ美味しいから食べてみて！', gloss: '這個蛋糕超級好吃，你吃吃看！' },
      { text: '昨日めちゃくちゃ寒かったよね。', gloss: '昨天冷得要命對吧。' },
    ],
    note: '原本寫成「滅茶苦茶」，意思為「亂七八糟」，演變成「超…」。日常口語極常用，但職場與正式書寫宜改用「とても／非常に」。',
  },
  {
    id: 'chou',
    text: '超',
    kana: 'ちょう',
    category: 'emphasis',
    register: 'casual',
    meaning: '超…／爆…（直接接在形容詞或名詞前的程度強調）',
    ko: '완전・너무',
    examples: [
      { text: '昨日のライブ、超楽しかったよ！', gloss: '昨天的演唱會超好玩的！' },
      { text: 'この店、駅から超近いね。', gloss: '這家店離車站超近的耶。' },
    ],
    note: '語氣比「とても」更隨興有活力；在「超特急」「超人気」等名詞複合詞裡是正式漢字詞，但單用當副詞非常口語。',
  },
  {
    id: 'yabai',
    text: 'やばい',
    spoken: ['やば'],
    spokenLabel: '瞬間脱口',
    category: 'emphasis',
    register: 'casual',
    meaning: '糟了／太扯了／超讚（好壞兩極都能用的萬能驚嘆詞）',
    ko: '대박・미쳤다',
    examples: [
      { text: 'やばい、寝坊して遅刻しそう！', gloss: '慘了，睡過頭感覺要遲到了！' },
      { text: 'この店の夜景、やばいくらい綺麗だね。', gloss: '這家店的夜景美得太誇張了吧。' },
    ],
    note: '原本只有負面意思「危險、不妙」，現代口語也常用於「好吃到不行、美到誇張」的正面驚嘆。絕不可對長輩使用。',
  },
  {
    id: 'kekkyoku',
    text: '結局',
    kana: 'けっきょく',
    category: 'emphasis',
    register: 'formal_ok',
    meaning: '結果還是…／說到底（繞了一大圈之後的最終結局）',
    ko: '결국',
    examples: [
      { text: 'いろいろ悩んだけど、結局家にいることにしました。', gloss: '煩惱了老半天，結果還是決定待在家裡。' },
      { text: '結局のところ、時間が一番大事ですね。', gloss: '說到底，時間才是最重要的呢。' },
    ],
    note: '與韓語「결국」同源同義，常帶有一點「忙半天最後還是這樣」的感慨或結論感。',
  },
  {
    id: 'bucchake',
    text: 'ぶっちゃけ',
    spoken: ['ぶっちゃけると'],
    spokenLabel: '接續較完整',
    category: 'emphasis',
    register: 'casual',
    meaning: '老實講／坦白說／不瞞你說（打破客套、直接講真心話）',
    ko: '솔직히 까놓고',
    examples: [
      { text: 'ぶっちゃけ、その会議って意味あるのかな？', gloss: '老實講，那個會議真的有意義嗎？' },
      { text: 'ぶっちゃけると、今月はちょっとお金が厳しいんだ。', gloss: '不瞞你說，這個月手頭稍微有點緊。' },
    ],
    note: '動詞「ぶっちゃける（徹底坦白）」的連用形，語氣非常直接隨便；正式場合請改用「正直に言うと」或「率直に申し上げると」。',
  },

  // ---- hedge (緩衝・委婉, 8)
  {
    id: 'nanka',
    text: 'なんか',
    spoken: ['なんだか'],
    spokenLabel: '原形',
    category: 'hedge',
    register: 'daily',
    meaning: '總覺得…／好像有點…／那個…（日劇出現率最高的萬用緩衝詞）',
    ko: '뭔가・막',
    examples: [
      { text: '今日はなんか気分が乗らないなあ。', gloss: '今天總覺得有點提不起勁啊。' },
      { text: 'なんか最近すごく忙しそうだね。', gloss: '感覺你最近好像很忙耶。' },
    ],
    note: '「何か（なにか）」的口語變化。插在句首或句中能讓語氣變柔和，不顯得武斷；但簡報或對長輩用太多會顯得說話含糊。',
  },
  {
    id: 'maa',
    text: 'まあ',
    spoken: ['まぁ'],
    spokenLabel: '拉長緩和',
    category: 'hedge',
    register: 'daily',
    meaning: '嘛…／還算…／算了別太在意（讓步、給臺階下或保守評價）',
    ko: '뭐・그럭저럭',
    examples: [
      { text: 'まあ、今回は仕方ないから次に頑張ろう。', gloss: '嘛，這次也沒辦法，下次再加油吧。' },
      { text: 'テストはどうだった？ まあまあかな。', gloss: '考試考得怎麼樣？ 就還算可以吧。' },
    ],
    note: '常連用成「まあまあ（還算可以、馬馬虎虎）」，也常在安慰人或總結「大致上還行」時放句首。',
  },
  {
    id: 'ichiou',
    text: '一応',
    kana: 'いちおう',
    category: 'hedge',
    register: 'daily',
    meaning: '姑且／以防萬一先…／大致上（降低別人期待或表示準備妥當）',
    ko: '일단・혹시 몰라서',
    examples: [
      { text: '雨が降るかもしれないから、一応傘を持っていこう。', gloss: '可能會下雨，姑且還是帶把傘出門吧。' },
      { text: '資料は一応完成しましたが、確認をお願いできますか？', gloss: '資料大致上完成了，可以麻煩您確認一下嗎？' },
    ],
    note: '日語極具文化特色的字：說自己完成工作時加「一応」可避免顯得自滿；但對成果本身用「一応」有時會給人「只做到勉強及格」的印象，對上司報告慎用。',
  },
  {
    id: 'chotto',
    text: 'ちょっと',
    spoken: ['ちょっ'],
    spokenLabel: '極短緩衝',
    category: 'hedge',
    register: 'formal_ok',
    meaning: '稍微…／那個有點不太方便…（日語最經典的委婉拒絕信號）',
    ko: '좀',
    examples: [
      { text: 'すみません、その日はちょっと都合が悪くて。', gloss: '不好意思，那天我稍微有點不太方便。' },
      { text: '今ちょっとだけお時間よろしいですか？', gloss: '請問現在方便借用您一點點時間嗎？' },
    ],
    note: '請求別人時加「ちょっと」可降低負擔；別人邀約時說「明日はちょっと…（明天有點…）」即使後面沒說完，對方也聽得懂是委婉拒絕。',
  },
  {
    id: 'betsu-ni',
    text: '別に',
    kana: 'べつに',
    category: 'hedge',
    register: 'daily',
    meaning: '也沒什麼特別…／倒也不是…（搭配否定，表示「並不是、還好」）',
    ko: '별로',
    examples: [
      { text: '嫌いなわけじゃなくて、別に普通だよ。', gloss: '也不是討厭，就覺得還好滿普通的。' },
      { text: '別に急いでないから、ゆっくりで大丈夫ですよ。', gloss: '並不是很趕，慢慢來沒關係喔。' },
    ],
    note: '單回一句冷淡的「別に。」常帶出賭氣或不耐煩感（像中文「沒怎樣啊」），加上「〜じゃないです／大丈夫ですよ」就能柔和表態「沒關係、不介意」。',
  },
  {
    id: 'shoujiki',
    text: '正直',
    kana: 'しょうじき',
    spoken: ['しょうじきにいうと'],
    spokenLabel: '較完整',
    category: 'hedge',
    register: 'daily',
    meaning: '老實說／說實話（預告接下來要講真實感受，多半帶負面或猶豫）',
    ko: '솔직히',
    examples: [
      { text: '正直、今の仕事はちょっときついです。', gloss: '老實說，現在的工作稍微有點吃力。' },
      { text: 'しょうじきにいうと、まだ決心ができていません。', gloss: '說實話，我還沒有下定決心。' },
    ],
    note: '和韓語「솔직히」同漢字同義，比「ぶっちゃけ」禮貌許多；對長輩加上「〜申し上げると」即可用於正式場合。',
  },
  {
    id: 'kamo',
    text: 'かも',
    spoken: ['かもしれない'],
    spokenLabel: '原形',
    category: 'hedge',
    register: 'daily',
    meaning: '說不定…／也許…（把話留餘地，不把判斷說死）',
    ko: '-(으)ㄹ지도',
    examples: [
      { text: 'このやり方のほうがわかりやすいかもね。', gloss: '這種做法說不定比較好懂呢。' },
      { text: '今日は少し帰りが遅くなるかもしれません。', gloss: '今天回家時間也許會稍微晚一點。' },
    ],
    note: '句尾「〜かもしれない」在日常對話常省略後半段變成「〜かも」，讓建議或推測聽起來更不強勢。',
  },
  {
    id: 'mitai-na',
    text: 'みたいな',
    category: 'hedge',
    register: 'casual',
    meaning: '…之類的感覺／大概像那樣（不把說法講死，柔化引述或形容）',
    ko: '약간 이런 느낌',
    examples: [
      { text: '頑張ろうね、みたいな雰囲気で終わったよ。', gloss: '最後就在「大家一起加油吧」那種氣氛下結束了。' },
      { text: '毎日が夏休みみたいな生活だね。', gloss: '每天都像在放暑假一樣的生活呢。' },
    ],
    note: '年輕世代常把「〜みたいな」接在整句引述或形容後面模糊收尾，用來避免語氣太絕對；正式場合不建議使用。',
  },

  // ---- connector (連接詞, 8)
  {
    id: 'dakara',
    text: 'だから',
    spoken: ['だからさ'],
    spokenLabel: '強調語氣',
    category: 'connector',
    register: 'daily',
    meaning: '所以／因此／所以我才說…（口語最常用的因果承接或有點不耐煩地重申）',
    ko: '그래서・그러니까',
    examples: [
      { text: '今日は寒い。だからコートを着ていこう。', gloss: '今天很冷。所以穿大衣出門吧。' },
      { text: 'だからさ、最初から無理だって言ったじゃん！', gloss: '所以我才說嘛，一開始就講過辦不到了啊！' },
    ],
    note: '中性因果在敬語常改說「ですから」或「なので」；單獨重音喊「だから！」常有「我早就跟你講過了吧」的微惱語氣。',
  },
  {
    id: 'demo',
    text: 'でも',
    spoken: ['だって'],
    spokenLabel: '辯解・撒嬌',
    category: 'connector',
    register: 'daily',
    meaning: '可是／但是（口語最常用的反轉起頭）',
    ko: '근데・하지만',
    examples: [
      { text: '高いね。でも品質はすごくよさそう。', gloss: '好貴喔。不過品質看起來很不錯。' },
      { text: 'だって、昨日は本当に時間がなかったんだよ。', gloss: '可是人家昨天真的沒有時間嘛。' },
    ],
    note: '「でも」是日常對話最標準的轉折，正式寫作常改用「しかし」；「だって」則是帶點辯解、委屈或撒嬌感的「可是人家…」。',
  },
  {
    id: 'dakedo',
    text: 'だけど',
    spoken: ['けど', 'ですけど'],
    spokenLabel: '縮約／禮貌',
    category: 'connector',
    register: 'daily',
    meaning: '話雖如此，但是…／不過（比 でも 多一點承接與鋪陳感）',
    ko: '그런데・근데',
    examples: [
      { text: '頑張ってみた。だけど、なかなかうまくいかないね。', gloss: '我試著努力過了。但總是不太順利呢。' },
      { text: 'すみません、ちょっとお聞きしたいんですけど。', gloss: '不好意思，我想稍微請教一下…（鋪陳開頭）' },
    ],
    note: '口語常直接放在句尾當軟化緩衝（〜んですけど），不把後面的拒絕或請求直接說破，留下體貼空間。',
  },
  {
    id: 'sorede',
    text: 'それで',
    spoken: ['そんで'],
    spokenLabel: '口語縮約',
    category: 'connector',
    register: 'daily',
    meaning: '然後呢？／因此、結果就…（催促故事繼續，或接續前事帶來的結果）',
    ko: '그래서・그러고 나서',
    examples: [
      { text: 'それで、そのあとはどうなったの？', gloss: '然後呢，後來變成怎樣了？' },
      { text: 'バスに乗り遅れて、そんでタクシーに乗ったんだ。', gloss: '沒搭上公車，結果就搭了計程車。' },
    ],
    note: '聽別人說故事時單問一句「それで？（然後呢？）」是很自然的催促附和；口語常弱化成「そんで」。',
  },
  {
    id: 'soshitara',
    text: 'そうしたら',
    spoken: ['そしたら'],
    spokenLabel: '口語縮約',
    category: 'connector',
    register: 'daily',
    meaning: '那樣做的話／結果就…（接續動作後發生的事，或假設「要是那樣的話」）',
    ko: '그랬더니・그러면',
    examples: [
      { text: 'ドアを開けてみた。そうしたら猫がいたんだよ。', gloss: '我試著打開門。結果竟然有隻貓在那裡。' },
      { text: 'そしたら、明日の三時に駅前で待ち合わせしよう。', gloss: '那麼，我們明天三點在車站前碰面吧。' },
    ],
    note: '日常對話幾乎都縮寫成「そしたら」；兼有「そうすると（結果…）」與「それなら（那麼…）」兩種意思。',
  },
  {
    id: 'jaa',
    text: 'じゃあ',
    spoken: ['じゃ', 'それじゃ'],
    spokenLabel: '縮約／原形',
    category: 'connector',
    register: 'daily',
    meaning: '那麼…／好，那就…（順著剛才的結論做出決定，或道別前起頭）',
    ko: '그럼',
    examples: [
      { text: 'じゃあ、私は先に帰りますね。お疲れ様！', gloss: '那麼，我先回去了喔。辛苦了！' },
      { text: 'じゃ、また来週会いましょう。', gloss: '那，我們下週再見吧。' },
    ],
    note: '「それでは」的口語縮約（それでは → それじゃ → じゃあ → じゃ），正式場合請保留完整「それでは」。',
  },
  {
    id: 'soredemo',
    text: 'それでも',
    category: 'connector',
    register: 'formal_ok',
    meaning: '即便如此還是…／就算那樣也…（逆接讓步）',
    ko: '그래도',
    examples: [
      { text: '何度も失敗した。それでも彼は諦めなかった。', gloss: '失敗了好幾次。即便如此他還是沒有放棄。' },
      { text: '雨は降っていますが、それでも試合は行われます。', gloss: '雖然正在下雨，不過比賽依然照常舉行。' },
    ],
    note: '對應韓語「그래도」；口語有時也會單獨說「でもさ」來簡短讓步，書面與正式報告則多用「それでも」。',
  },
  {
    id: 'soreni',
    text: 'それに',
    category: 'connector',
    register: 'formal_ok',
    meaning: '而且／再說／再加上（在原本理由或優缺點上再補一筆）',
    ko: '게다가・거기다',
    examples: [
      { text: 'この部屋は広い。それに駅からも近いです。', gloss: '這間房間很寬敞。而且離車站也很近。' },
      { text: 'もう遅いし、それに明日は早いから帰ろう。', gloss: '時間已經晚了，再加上明天要早起，我們回去吧。' },
    ],
    note: '單純按時間或事項並列用「それから（還有、然後）」，要強調「不只這樣、還加上…」時用「それに」。',
  },
];

export const AIZUCHI_LIST: AizuchiItem[] = [
  {
    text: 'はい',
    meaning: '是／嗯（最基本、安全的聆聽點頭聲）',
    boss: 'ok',
    bossNote: '對上司、客戶最安全，講電話或報告時適時輕聲回應「はい」代表專心聆聽。',
    ko: '네・예',
  },
  {
    text: 'そうなんですね',
    meaning: '原來是這樣呢（溫和接下對方說明的資訊）',
    boss: 'ok',
    bossNote: '語氣柔和有禮貌，對前輩、上司或客戶都能自然使用。',
    ko: '그렇군요',
  },
  {
    text: 'おっしゃる通りです',
    kana: 'おっしゃるとおりです',
    meaning: '正如您所說（尊敬地完全認同對方觀點）',
    boss: 'ok',
    bossNote: '替代「なるほど」或「確かに」的職場標準敬語，直接肯定上司的見解。',
    ko: '말씀하신 대로예요',
  },
  {
    text: '勉強になります',
    kana: 'べんきょうになります',
    meaning: '受益良多／學到了（感謝對方指點或分享經驗）',
    boss: 'ok',
    bossNote: '聽前輩或長輩分享經驗時非常好用，展現謙虛受教的態度。',
    ko: '많이 배웠습니다',
  },
  {
    text: 'さようでございますか',
    meaning: '原來如此嗎／是這樣嗎（最高敬意的確認）',
    boss: 'ok',
    bossNote: '飯店、客服或面對重要客戶與高階長官時常用的極正式相槌。',
    ko: '그러십니까・그렇습니까',
  },
  {
    text: 'ええ',
    meaning: '是的／嗯（比 はい 稍微柔和的肯定或附和）',
    boss: 'caution',
    bossNote: '聆聽對方長篇說明時穿插使用很自然，但被上司直接點名確認或下指令時仍建議用「はい」。',
    ko: '네・음',
  },
  {
    text: 'なるほど',
    meaning: '原來如此／難怪（表示自己聽懂了邏輯）',
    boss: 'caution',
    bossNote: '職場常見地雷！帶有「我評斷你講得有道理」的微上對下感，對上司或客戶宜改用「勉強になります」或「おっしゃる通りです」。',
    ko: '그렇구나・과연',
  },
  {
    text: '確かに',
    kana: 'たしかに',
    meaning: '確實／說得也是',
    boss: 'caution',
    bossNote: '和「なるほど」類似，單獨對上司說「確かに」略像在審核對方的話，較穩妥會說「おっしゃる通りです」。',
    ko: '확실히・맞습니다',
  },
  {
    text: 'へえ',
    meaning: '哇喔／這樣啊（感到新鮮或驚訝）',
    boss: 'no',
    bossNote: '語氣太輕浮，對上司或長輩用會顯得不夠敬重，宜改說「そうなんですね」或「存じませんでした」。',
    ko: '오・그래요?',
  },
  {
    text: 'うん',
    meaning: '嗯（熟人間的隨意點頭音）',
    boss: 'no',
    bossNote: '相當於韓文半語「응」，對長輩、老師或職場上司絕對不能用，要改說「はい」。',
    ko: '응・어',
  },
  {
    text: 'そうそう',
    meaning: '對對對！（同輩熱絡共鳴）',
    boss: 'no',
    bossNote: '僅限平輩或熟人；對上司重複「そうそう」會顯得沒禮貌。',
    ko: '맞아 맞아',
  },
  {
    text: 'まじで',
    meaning: '真的假的！（誇張驚呼）',
    boss: 'no',
    bossNote: '純粹的朋友間俚語，職場或長輩面前一律改用「本当ですか」。',
    ko: '진짜로・헐',
  },
];

export const SO_FAMILY: SoFamilyRow[] = [
  { written: 'それで', spoken: ['そんで'], meaning: '所以、然後（接續前面原因或故事下一步）', ko: '그래서・그러고 나서' },
  { written: 'それから', meaning: '還有、在那之後（按時間先後或並列補充）', ko: '그리고・그다음에' },
  { written: 'そして', meaning: '然後、並且（較書面的並列與時間順序）', ko: '그리고' },
  { written: 'それに', meaning: '而且、再加上（在同方向上再追加理由）', ko: '게다가・거기다' },
  { written: 'それでも', meaning: '即便如此還是…（讓步轉折）', ko: '그래도' },
  { written: 'そうしたら', spoken: ['そしたら'], meaning: '那樣做的話、結果就…（假設或隨後發現）', ko: '그랬더니・그러면' },
  { written: 'それじゃあ', spoken: ['それじゃ', 'じゃあ', 'じゃ'], meaning: '那麼、好那就…（承接結論或準備告辭）', ko: '그럼' },
  { written: 'そういえば', spoken: ['そういや'], meaning: '說起來、對了剛才想到…（由話題聯想）', ko: '그러고 보니' },
  { written: 'それなのに', spoken: ['なのに'], meaning: '明明那樣卻…（帶不滿或驚訝的逆接）', ko: '그런데도' },
  { written: 'それとも', meaning: '還是說…（兩者擇一的問句連接）', ko: '아니면' },
];

export const JA_STACKED_EXAMPLES: StackedExample[] = [
  {
    text: 'えっと、なんか、やっぱ今日はやめておこうかな。',
    gloss: '嗯…總覺得，今天果然還是先算了好了。',
    breakdown: 'えっと（思考停頓）＋ なんか（模糊感覺）＋ やっぱ（繞一圈後的結論）',
  },
  {
    text: 'あの、ぶっちゃけ、ていうかそれってちょっと無理じゃない？',
    gloss: '那個，老實說，應該說那樣有點太勉強了吧？',
    breakdown: 'あの（開口緩衝）＋ ぶっちゃけ（先聲明講真話）＋ ていうか（切回重點）＋ ちょっと（軟化批評）',
  },
  {
    text: 'うんうん、たしかに、まあ一応確認しておいたほうがいいかもね。',
    gloss: '嗯嗯，確實啦，嘛以防萬一還是先確認一下比較好說不定呢。',
    breakdown: 'うんうん（附和）＋ たしかに（認同）＋ まあ（緩和）＋ 一応（降風險）＋ かも（不把話說死）',
  },
  {
    text: 'そういえば、こないだの店、めっちゃ美味しかったじゃん。',
    gloss: '說起來，前陣子那家店不是超級好吃的嘛。',
    breakdown: 'そういえば（聯想切題）＋ めっちゃ（程度強調）＋ じゃん（確認對方共鳴）',
  },
  {
    text: 'うそ、まじで？へえ、そうだったんだ、すごいね。',
    gloss: '騙人的吧，真的假的？哇，原來是這樣喔，好厲害耶。',
    breakdown: 'うそ（反射驚呼）＋ まじで（追問確認）＋ へえ（感到新奇）＋ そうだったんだ（接納消化）',
  },
  {
    text: 'とりあえず、なんか困ったら、じゃまた連絡してね。',
    gloss: '總之，要是遇到什麼困難的話，那就再聯絡我喔。',
    breakdown: 'とりあえず（總之先定調）＋ なんか（泛指什麼）＋ じゃ（收尾道別）',
  },
];
