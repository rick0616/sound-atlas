/**
 * Japanese on'yomi layers (吳音・漢音・唐音) next to Middle Chinese (Baxter
 * 1992 ASCII), Korean and Mandarin. Each reading carries one example word,
 * written [kanji, kana], so the page can show kanji but speak the kana.
 */
export type Ex = [kanji: string, kana: string];

export interface OnReading {
  kana: string;
  ex: Ex;
}

export interface OnRow {
  ch: string;
  mc: string;
  go?: OnReading;
  kan?: OnReading;
  to?: OnReading;
  ko: string;
  cmn: string;
  tags: string[];
}

const r = (kana: string, kanji: string, exKana: string): OnReading => ({ kana, ex: [kanji, exKana] });

export const ON_ROWS: OnRow[] = [
  { ch: '行', mc: 'haeng', go: r('ぎょう', '修行', 'しゅぎょう'), kan: r('こう', '旅行', 'りょこう'), to: r('あん', '行灯', 'あんどん'), ko: '행', cmn: 'xíng', tags: ['voiced', 'eng', 'to'] },
  { ch: '明', mc: 'mjaeng', go: r('みょう', '光明', 'こうみょう'), kan: r('めい', '説明', 'せつめい'), to: r('みん', '明朝', 'みんちょう'), ko: '명', cmn: 'míng', tags: ['eng', 'to'] },
  { ch: '京', mc: 'kjaeng', go: r('きょう', '東京', 'とうきょう'), kan: r('けい', '京浜', 'けいひん'), to: r('きん', '南京', 'なんきん'), ko: '경', cmn: 'jīng', tags: ['eng', 'to'] },
  { ch: '頭', mc: 'duw', go: r('ず', '頭上', 'ずじょう'), kan: r('とう', '先頭', 'せんとう'), to: r('じゅう', '饅頭', 'まんじゅう'), ko: '두', cmn: 'tóu', tags: ['voiced', 'to'] },
  { ch: '子', mc: 'tsiX', go: r('し', '子孫', 'しそん'), kan: r('し', '男子', 'だんし'), to: r('す', '椅子', 'いす'), ko: '자', cmn: 'zǐ', tags: ['to'] },
  { ch: '文', mc: 'mjun', go: r('もん', '文句', 'もんく'), kan: r('ぶん', '文学', 'ぶんがく'), ko: '문', cmn: 'wén', tags: ['nasal'] },
  { ch: '米', mc: 'mejX', go: r('まい', '新米', 'しんまい'), kan: r('べい', '米国', 'べいこく'), ko: '미', cmn: 'mǐ', tags: ['nasal'] },
  { ch: '馬', mc: 'maeX', go: r('め／ま', '絵馬', 'えま'), kan: r('ば', '馬車', 'ばしゃ'), ko: '마', cmn: 'mǎ', tags: ['nasal'] },
  { ch: '物', mc: 'mjut', go: r('もつ', '荷物', 'にもつ'), kan: r('ぶつ', '動物', 'どうぶつ'), ko: '물', cmn: 'wù', tags: ['nasal'] },
  { ch: '男', mc: 'nom', go: r('なん', '長男', 'ちょうなん'), kan: r('だん', '男性', 'だんせい'), ko: '남', cmn: 'nán', tags: ['nasal'] },
  { ch: '人', mc: 'nyin', go: r('にん', '人間', 'にんげん'), kan: r('じん', '人物', 'じんぶつ'), ko: '인', cmn: 'rén', tags: ['ny'] },
  { ch: '日', mc: 'nyit', go: r('にち', '毎日', 'まいにち'), kan: r('じつ', '休日', 'きゅうじつ'), ko: '일', cmn: 'rì', tags: ['ny'] },
  { ch: '大', mc: 'dajH', go: r('だい', '大学', 'だいがく'), kan: r('たい', '大会', 'たいかい'), ko: '대', cmn: 'dà', tags: ['voiced'] },
  { ch: '自', mc: 'dzijH', go: r('じ', '自分', 'じぶん'), kan: r('し', '自然', 'しぜん'), ko: '자', cmn: 'zì', tags: ['voiced'] },
  { ch: '定', mc: 'dengH', go: r('じょう', '定規', 'じょうぎ'), kan: r('てい', '定価', 'ていか'), ko: '정', cmn: 'dìng', tags: ['voiced', 'eng'] },
  { ch: '下', mc: 'haeX', go: r('げ', '下車', 'げしゃ'), kan: r('か', '地下', 'ちか'), ko: '하', cmn: 'xià', tags: ['voiced'] },
  { ch: '生', mc: 'sraeng', go: r('しょう', '一生', 'いっしょう'), kan: r('せい', '学生', 'がくせい'), ko: '생', cmn: 'shēng', tags: ['eng'] },
  { ch: '正', mc: 'tsyengH', go: r('しょう', '正月', 'しょうがつ'), kan: r('せい', '正確', 'せいかく'), ko: '정', cmn: 'zhèng', tags: ['eng'] },
  { ch: '經', mc: 'keng', go: r('きょう', 'お経', 'おきょう'), kan: r('けい', '経済', 'けいざい'), ko: '경', cmn: 'jīng', tags: ['eng'] },
  { ch: '外', mc: 'nguajH', go: r('げ', '外科', 'げか'), kan: r('がい', '外国', 'がいこく'), ko: '외', cmn: 'wài', tags: ['ng'] },
  { ch: '月', mc: 'ngjwot', go: r('がつ', '一月', 'いちがつ'), kan: r('げつ', '月曜', 'げつよう'), ko: '월', cmn: 'yuè', tags: ['ng'] },
  { ch: '間', mc: 'kean', go: r('けん', '世間', 'せけん'), kan: r('かん', '時間', 'じかん'), ko: '간', cmn: 'jiān', tags: [] },
  { ch: '家', mc: 'kae', go: r('け', '平家', 'へいけ'), kan: r('か', '家族', 'かぞく'), ko: '가', cmn: 'jiā', tags: [] },
  { ch: '有', mc: 'hjuwX', go: r('う', '有無', 'うむ'), kan: r('ゆう', '有名', 'ゆうめい'), ko: '유', cmn: 'yǒu', tags: [] },
];

export interface OnFeature {
  id: string;
  title: string;
  body: string;
}

export const ON_FEATURES: OnFeature[] = [
  {
    id: 'nasal',
    title: '吳音 m- n-，漢音 b- d-',
    body: '中古的明母 m-、泥母 n- 在吳音是 ま行、な行，在漢音卻變成 ば行、だ行：文 もん／ぶん、米 まい／べい、馬 ま／ば、男 なん／だん。因為唐代長安話把鼻音唸成帶鼻音的塞音（[mb] [nd]），遣唐使聽到的是「去鼻化」的音。韓語是 ㅁ ㄴ，跟吳音同一邊。',
  },
  {
    id: 'voiced',
    title: '全濁：吳音濁、漢音清',
    body: '中古的濁聲母（b- d- g- dz-、匣母 h-）吳音多半是濁音，漢音是清音：大 だい／たい、自 じ／し、定 じょう／てい、頭 ず／とう、下 げ／か。到了唐代北方，濁音已經清化，所以漢音沒有濁音。韓語不分清濁，一律平音：대、자、정、두、하。',
  },
  {
    id: 'ny',
    title: '日母：吳音 に、漢音 じ',
    body: '人 にん／じん、日 にち／じつ、二 に／じ。吳音反映較早的 ny- 鼻音，漢音反映唐代已擦音化的 ʑ-。韓語經過 ㅿ 再脫落：인、일、이。',
  },
  {
    id: 'eng',
    title: '-eŋ 類：吳音 ょう、漢音 えい',
    body: '庚、清、青韻（-aeng -jaeng -jeng -eng）的字吳音是 -やう／-ょう，漢音是 -えい：生 しょう／せい、正 しょう／せい、京 きょう／けい、經 きょう／けい、明 みょう／めい。韓語統一成 -ㅓㅇ／-ㅐㅇ：생、정、경、명。',
  },
  {
    id: 'ng',
    title: '疑母 ŋ-：日語是 が行、韓語脫落',
    body: '外 げ／がい、月 がつ／げつ、五 ご、牛 ぎゅう、業 ごう／ぎょう。日語把 ŋ- 換成最接近的 g-；韓語詞首不能有 [ŋ]，直接脫落：외、월、오、우、업。',
  },
  {
    id: 'to',
    title: '唐音：宋元以後的新層',
    body: '鎌倉到江戶時代經由禪僧和商人傳入的讀音，叫唐音（唐宋音）。數量少，多半是器物、禪宗用語：行灯 あんどん、椅子 いす、饅頭 まんじゅう、南京 なんきん、明朝 みんちょう、蒲団 ふとん。反映的是近代江南官話的音，聽起來比較像現代中文。',
  },
];

/** Middle Chinese codas in Japanese, with historical kana and fossils. */
export const CODAS: { coda: string; ja: string; ko: string; examples: Ex[]; fossil: string }[] = [
  {
    coda: '-p',
    ja: 'ふ → う（長音）',
    ko: 'ㅂ',
    examples: [['十', 'じゅう'], ['法', 'ほう'], ['合', 'ごう'], ['急', 'きゅう']],
    fossil: '歷史假名寫作 じふ、ほふ、がふ、きふ；ふ 後來變 う，跟前面的母音合成長音。但在 か さ た は 行前面變促音，-p 的痕跡就留下來了：十本 じっぽん、合戦 かっせん、法被 はっぴ。',
  },
  {
    coda: '-t',
    ja: 'つ／ち',
    ko: 'ㄹ',
    examples: [['一', 'いち'], ['八', 'はち'], ['日', 'にち'], ['物', 'ぶつ']],
    fossil: '日語補一個母音（-tu／-ti），韓語則弱化成 ㄹ。所以 いち＝일、はち＝팔、ぶつ＝물：看到日語 つ／ち 結尾，韓語多半是 ㄹ 收音。',
  },
  {
    coda: '-k',
    ja: 'く／き',
    ko: 'ㄱ',
    examples: [['学', 'がく'], ['国', 'こく'], ['駅', 'えき'], ['歴', 'れき']],
    fossil: '在 か 行前變促音：学校 がっこう、国家 こっか。韓語整齊地保留 ㄱ：학교、국가。',
  },
  {
    coda: '-m／-n',
    ja: 'ん',
    ko: 'ㅁ／ㄴ',
    examples: [['三', 'さん'], ['心', 'しん'], ['山', 'さん'], ['新', 'しん']],
    fossil: '日語後來把 -m 和 -n 都併成 ん，但「連聲」露了餡：-m 後面接母音變 ま 行，-n 後面變 な 行。三位 さんみ、陰陽 おんみょう（-m）對比 天皇 てんのう、観音 かんのん、反応 はんのう（-n）。韓語至今分得清清楚楚：삼 vs 산、심 vs 신。',
  },
  {
    coda: '-ŋ',
    ja: 'う／い',
    ko: 'ㅇ',
    examples: [['東', 'とう'], ['相', 'そう'], ['京', 'きょう'], ['生', 'せい']],
    fossil: '古日語沒有 [ŋ] 收尾，於是用 う 或 い 代替：東 とう、生 せい。韓語保留 ㅇ：동、생。所以日語長音 -う／-い 的字，韓語常常是 ㅇ 收音。',
  },
];

/** Practical Korean → Japanese guessing rules for Sino-vocabulary. */
export const KO_JA: { ko: string; ja: string; examples: [ch: string, ko: string, ja: string][] }[] = [
  { ko: '收音 ㄹ', ja: 'つ／ち', examples: [['一', '일', 'いち'], ['發', '발', 'はつ'], ['室', '실', 'しつ'], ['物', '물', 'ぶつ']] },
  { ko: '收音 ㄱ', ja: 'く／き', examples: [['學', '학', 'がく'], ['國', '국', 'こく'], ['驛', '역', 'えき'], ['力', '력', 'りょく']] },
  { ko: '收音 ㅂ', ja: '長音 う', examples: [['十', '십', 'じゅう'], ['法', '법', 'ほう'], ['合', '합', 'ごう'], ['急', '급', 'きゅう']] },
  { ko: '收音 ㅇ', ja: '長音 う／い', examples: [['東', '동', 'とう'], ['相', '상', 'そう'], ['生', '생', 'せい'], ['京', '경', 'きょう']] },
  { ko: '收音 ㄴ ㅁ', ja: 'ん', examples: [['山', '산', 'さん'], ['三', '삼', 'さん'], ['新', '신', 'しん'], ['心', '심', 'しん']] },
  { ko: '初聲 ㅎ', ja: 'か 行', examples: [['韓', '한', 'かん'], ['學', '학', 'がく'], ['火', '화', 'か'], ['海', '해', 'かい']] },
  { ko: '初聲 ㅇ（疑母）', ja: 'が 行', examples: [['外', '외', 'がい'], ['牛', '우', 'ぎゅう'], ['五', '오', 'ご'], ['業', '업', 'ぎょう']] },
  { ko: '初聲 ㅇ（日母）', ja: 'に／じ', examples: [['人', '인', 'にん／じん'], ['日', '일', 'にち／じつ'], ['二', '이', 'に'], ['肉', '육', 'にく']] },
];
