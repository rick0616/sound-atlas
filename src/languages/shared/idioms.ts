/**
 * Four-character idioms (四字成語 / 사자성어 / 四字熟語) across Chinese,
 * Korean and Japanese.
 *
 * `ja.kana` separates one chunk per character with spaces (おん こ ち しん) so
 * the page can line readings up character by character; leave spaces out
 * when the Japanese form is a phrase that does not align.
 */
export type IdiomKind = 'same' | 'form' | 'sense' | 'local';

export interface Idiom {
  /** What Chinese actually says (Traditional). Undefined = no set idiom. */
  zh?: string;
  ko?: { hanja: string; hangul: string; note?: string };
  ja?: { kanji: string; kana: string; note?: string };
  meaning: string;
  kind: IdiomKind;
  note?: string;
}

export const KIND_LABEL: Record<IdiomKind, { title: string; desc: string }> = {
  same: { title: '三國通用', desc: '字面和意思都相同，學一次三種語言都能用。' },
  form: { title: '字面不同', desc: '意思相同，但用字、詞序或說法不一樣。' },
  sense: { title: '意思不同', desc: '字一樣，意思卻不同：小心「假朋友」。' },
  local: { title: '某國特有', desc: '只在一兩個語言裡常用。' },
};

const ko = (hanja: string, hangul: string, note?: string) => ({ hanja, hangul, note });
const ja = (kanji: string, kana: string, note?: string) => ({ kanji, kana, note });

export const IDIOMS: Idiom[] = [
  // ---- same
  { zh: '溫故知新', ko: ko('溫故知新', '온고지신'), ja: ja('温故知新', 'おん こ ち しん'), meaning: '溫習舊知識而得到新體會（《論語》）', kind: 'same' },
  { zh: '臥薪嘗膽', ko: ko('臥薪嘗膽', '와신상담'), ja: ja('臥薪嘗胆', 'が しん しょう たん'), meaning: '忍辱負重，刻苦自勵以圖雪恥', kind: 'same' },
  { zh: '四面楚歌', ko: ko('四面楚歌', '사면초가'), ja: ja('四面楚歌', 'し めん そ か'), meaning: '四面受敵、孤立無援', kind: 'same' },
  { zh: '起死回生', ko: ko('起死回生', '기사회생'), ja: ja('起死回生', 'き し かい せい'), meaning: '把垂危的局面救回來', kind: 'same' },
  { zh: '大器晚成', ko: ko('大器晩成', '대기만성'), ja: ja('大器晩成', 'たい き ばん せい'), meaning: '有大才能的人較晚成就', kind: 'same' },
  { zh: '東奔西走', ko: ko('東奔西走', '동분서주'), ja: ja('東奔西走', 'とう ほん せい そう'), meaning: '到處奔波忙碌', kind: 'same' },
  { zh: '千差萬別', ko: ko('千差萬別', '천차만별'), ja: ja('千差万別', 'せん さ ばん べつ'), meaning: '差別極多', kind: 'same' },
  { zh: '半信半疑', ko: ko('半信半疑', '반신반의'), ja: ja('半信半疑', 'はん しん はん ぎ'), meaning: '有點相信又有點懷疑', kind: 'same' },
  { zh: '單刀直入', ko: ko('單刀直入', '단도직입'), ja: ja('単刀直入', 'たん とう ちょく にゅう'), meaning: '直截了當，不繞圈子', kind: 'same' },
  { zh: '優柔寡斷', ko: ko('優柔不斷', '우유부단'), ja: ja('優柔不断', 'ゆう じゅう ふ だん'), meaning: '猶豫不決', kind: 'form', note: '中文說「優柔寡斷」，韓日都是「優柔不斷」。' },
  { zh: '一長一短', ko: ko('一長一短', '일장일단'), ja: ja('一長一短', 'いっ ちょう いっ たん'), meaning: '各有優缺點', kind: 'same' },
  { zh: '電光石火', ko: ko('電光石火', '전광석화'), ja: ja('電光石火', 'でん こう せっ か'), meaning: '極短的時間；動作極快', kind: 'same' },
  { zh: '苦盡甘來', ko: ko('苦盡甘來', '고진감래'), ja: ja('苦尽甘来', 'く じん かん らい', '日語少用'), meaning: '苦日子過去，好日子到來', kind: 'same' },
  { zh: '錦上添花', ko: ko('錦上添花', '금상첨화'), ja: ja('錦上添花', 'きん じょう てん か', '日語少用'), meaning: '好上加好', kind: 'same' },
  { zh: '以心傳心', ko: ko('以心傳心', '이심전심'), ja: ja('以心伝心', 'い しん でん しん'), meaning: '不用說話，心意相通', kind: 'same', note: '原為禪宗語。韓日日常常用；中文日常更常說「心照不宣」「心有靈犀」。' },

  // ---- form
  { zh: '一舉兩得', ko: ko('一石二鳥', '일석이조'), ja: ja('一石二鳥', 'いっ せき に ちょう'), meaning: '做一件事得到兩種好處', kind: 'form', note: '「一石二鳥」譯自英語 kill two birds with one stone；中文傳統說法是「一舉兩得」「一箭雙鵰」。' },
  { zh: '異口同聲', ko: ko('異口同聲', '이구동성'), ja: ja('異口同音', 'い く どう おん'), meaning: '大家說法一致', kind: 'form', note: '日語是「同音」，中韓是「同聲」。' },
  { ko: ko('一喜一悲', '일희일비'), ja: ja('一喜一憂', 'いっ き いち ゆう'), meaning: '隨情況變化忽喜忽憂', kind: 'form', note: '韓語「悲」、日語「憂」。中文沒有固定成語。' },
  { zh: '自作自受', ko: ko('自業自得', '자업자득'), ja: ja('自業自得', 'じ ごう じ とく'), meaning: '自己做的事自己承擔後果', kind: 'form', note: '「業」是佛教的 karma。注意日語「業」唸吳音 ごう（佛經用吳音）。' },
  { zh: '自吹自擂', ko: ko('自畫自讚', '자화자찬'), ja: ja('自画自賛', 'じ が じ さん'), meaning: '自己誇獎自己', kind: 'form', note: '原指在自己的畫上題讚詞。' },
  { zh: '百折不撓', ko: ko('七顚八起', '칠전팔기'), ja: ja('七転八起', 'しち てん はっ き'), meaning: '多次失敗仍不屈服', kind: 'form', note: '日語口語更常說「七転び八起き」（ななころびやおき）。' },
  { zh: '不屈不撓', ko: ko('不撓不屈', '불요불굴'), ja: ja('不撓不屈', 'ふ とう ふ くつ'), meaning: '堅強不屈', kind: 'form', note: '同樣四個字，中文詞序相反。' },
  { zh: '津津有味', ko: ko('興味津津', '흥미진진'), ja: ja('興味津々', 'きょう み しん しん'), meaning: '非常有趣', kind: 'form', note: '韓日把「興味」放前面；々 是日文的重複符號。' },
  { zh: '光明正大', ko: ko('公明正大', '공명정대'), ja: ja('公明正大', 'こう めい せい だい'), meaning: '正直無私', kind: 'form', note: '中文「光明」，韓日「公明」。' },
  { zh: '五十步笑百步', ko: ko('五十步百步', '오십보백보'), ja: ja('五十歩百歩', 'ご じっ ぽ ひゃっ ぽ'), meaning: '程度不同，本質一樣', kind: 'form', note: '出自《孟子》。韓日省略「笑」。' },
  { zh: '塞翁失馬', ko: ko('塞翁之馬', '새옹지마'), ja: ja('塞翁が馬', 'さい おう が うま'), meaning: '禍福無常', kind: 'form', note: '日語常說「人間万事塞翁が馬」。' },
  { zh: '漁翁得利', ko: ko('漁夫之利', '어부지리'), ja: ja('漁夫の利', 'ぎょ ふ の り'), meaning: '兩方相爭，第三者得利', kind: 'form', note: '中文的「之」，日語換成助詞「の」「が」。' },
  { zh: '他山之石', ko: ko('他山之石', '타산지석'), ja: ja('他山の石', 'た ざん の いし'), meaning: '借別人的錯誤或經驗來改進自己', kind: 'form' },
  { zh: '竹馬之交', ko: ko('竹馬故友', '죽마고우'), ja: ja('竹馬の友', 'ちく ば の とも'), meaning: '從小一起長大的朋友', kind: 'form', note: '中文「青梅竹馬」專指男女童年玩伴，意思不同。' },
  { zh: '千載難逢', ko: ko('千載一遇', '천재일우'), ja: ja('千載一遇', 'せん ざい いち ぐう'), meaning: '千年難遇的好機會', kind: 'form' },
  { zh: '耳邊風', ko: ko('馬耳東風', '마이동풍'), ja: ja('馬耳東風', 'ば じ とう ふう'), meaning: '把別人的話當耳邊風', kind: 'form', note: '典出李白詩「如東風射馬耳」，韓日濃縮成四字。' },
  { zh: '人盡其才', ko: ko('適材適所', '적재적소'), ja: ja('適材適所', 'てき ざい てき しょ'), meaning: '把合適的人放在合適的位置', kind: 'form' },
  { zh: '一樣米養百樣人', ko: ko('十人十色', '십인십색'), ja: ja('十人十色', 'じゅう にん と いろ'), meaning: '人各有所好、各不相同', kind: 'form', note: '日語後兩字用訓讀：十 と、色 いろ。' },
  { zh: '甜言蜜語', ko: ko('甘言利說', '감언이설'), ja: ja('巧言令色', 'こう げん れい しょく'), meaning: '用好聽的話騙人', kind: 'form', note: '日語用《論語》的「巧言令色」。' },
  { zh: '雪上加霜', ko: ko('雪上加霜', '설상가상'), ja: ja('泣きっ面に蜂', 'なきっつらにはち'), meaning: '禍不單行', kind: 'form', note: '日語用俗語「哭喪的臉又被蜂螫」。' },
  { zh: '過猶不及', ko: ko('過猶不及', '과유불급'), ja: ja('過ぎたるは猶及ばざるが如し', 'すぎたるはなおおよばざるがごとし'), meaning: '做得過頭和做得不夠一樣不好', kind: 'form', note: '日語把《論語》原句訓讀成一整句。' },
  { zh: '結草銜環', ko: ko('結草報恩', '결초보은'), meaning: '死後也要報恩', kind: 'form', note: '韓語非常常用；日語幾乎不用。' },

  // ---- sense
  {
    ko: ko('八方美人', '팔방미인', '褒義：多才多藝、樣樣精通'),
    ja: ja('八方美人', 'はっ ぽう び じん', '貶義：對誰都討好、八面玲瓏'),
    meaning: '韓語是稱讚，日語是批評', kind: 'sense', note: '中文幾乎不用，意思接近日語的「八面玲瓏」。',
  },
  {
    zh: '朝三暮四',
    ko: ko('朝三暮四', '조삼모사', '耍小聰明騙人'),
    ja: ja('朝三暮四', 'ちょう さん ぼ し', '只看眼前差別，沒發現結果一樣'),
    meaning: '中文：反覆無常', kind: 'sense', note: '原典是《莊子》狙公分橡實給猴子：早三晚四猴子生氣，早四晚三就高興。韓日保留原意，現代中文轉成「變來變去」。',
  },
  {
    zh: '言語道斷',
    ko: ko('言語道斷', '언어도단', '荒唐得說不出話'),
    ja: ja('言語道断', 'ごん ご どう だん', '豈有此理、不可原諒'),
    meaning: '中文：佛教語，道理深奧無法言說', kind: 'sense', note: '原本是讚嘆「妙不可言」，韓日轉成「離譜到不像話」。日語唸吳音 ごんご（佛經）。',
  },
  {
    zh: '一刀兩斷',
    ko: ko('一刀兩斷', '일도양단', '果斷處理'),
    ja: ja('一刀両断', 'いっ とう りょう だん', '當機立斷'),
    meaning: '中文：斷絕關係', kind: 'sense', note: '中文說「跟他一刀兩斷」，韓日是「快刀斬亂麻」式的果斷。',
  },
  {
    ko: ko('心機一轉', '심기일전'),
    ja: ja('心機一転', 'しん き いっ てん'),
    meaning: '轉換心情、重新出發', kind: 'sense', note: '中文的「心機」是城府、算計，所以「心機一轉」對中文讀者容易誤解。',
  },

  // ---- local
  { zh: '答非所問', ko: ko('東問西答', '동문서답'), meaning: '答非所問', kind: 'local', note: '韓語常用：問東答西。' },
  { ja: ja('一期一会', 'いち ご いち え'), meaning: '一生只有一次的相遇，要珍惜', kind: 'local', note: '茶道用語；近年中文也從日語借用。' },
  { ja: ja('油断大敵', 'ゆ だん たい てき'), meaning: '疏忽大意是最大的敵人', kind: 'local' },
  { ko: ko('我田引水', '아전인수'), ja: ja('我田引水', 'が でん いん すい'), meaning: '只顧自己的利益', kind: 'local', note: '韓日都常用，中文沒有對應成語。' },
];
