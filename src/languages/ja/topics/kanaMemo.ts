/**
 * Kana memorization data: etymological origins of the 46 seion kana (hiragana &
 * katakana), same/different-source pairing, confusion-prone character groups,
 * and a recommended learning sequence.
 *
 * Clickable example words keep `text` strictly in clean kana (no romaji,
 * brackets, or slashes) and `kana` strictly in hiragana so TTS, the
 * pronunciation analyser, and UniDic pitch lookup work seamlessly.
 */
import { toHiragana } from '../kana';
import { LETTER_GROUPS } from '../letters';

export interface KanaOrigin {
  kana: string;
  script: 'hira' | 'kata';
  /** Single CJK Unified Ideograph (U+4E00..U+9FFF) representing the conventional source kanji. */
  source: string;
  /** Which component of the kanji was kept (for katakana, e.g. '左邊（阝）'). */
  part?: string;
  /** Scholarly alternate theories, sound-value notes, or memory hints. */
  note?: string;
  /** True when scholarly sources record notable alternate origin theories. */
  hasAltTheory?: boolean;
}

export interface KanaOriginPair {
  hira: KanaOrigin;
  kata: KanaOrigin;
  roman: string;
  sameSource: boolean;
}

export interface KanaWord {
  text: string;
  /** Hiragana reading for the pronunciation analyser (`toHiragana(text)` for katakana). */
  kana: string;
  gloss: string;
}

export interface ConfusablePair {
  id: string;
  script: 'hira' | 'kata';
  kana: string[];
  tip: string;
  words: KanaWord[];
}

export interface LearningStep {
  id: string;
  title: string;
  body: string;
  words: KanaWord[];
}

const w = (text: string, gloss: string): KanaWord => ({
  text,
  kana: toHiragana(text),
  gloss,
});

/**
 * 92 seion kana origins (46 hiragana + 46 katakana, including ん／ン and を／ヲ)
 * following mainstream Japanese national language references (文化廳、國語辭典字源表).
 * Contested cases (e.g. ヲ、ネ、ホ、つ／ツ、ン、マ) record alternate theories in `note`.
 */
export const ORIGINS: KanaOrigin[] = [
  // ---- あ行
  { kana: 'あ', script: 'hira', source: '安' },
  {
    kana: 'ア',
    script: 'kata',
    source: '阿',
    part: '左邊（阝）',
    note: '取「阿」左旁「阝」行書簡化變形；與平假名「あ」（安）不同源。',
  },
  { kana: 'い', script: 'hira', source: '以' },
  {
    kana: 'イ',
    script: 'kata',
    source: '伊',
    part: '左邊（亻）',
    note: '取「伊」左旁單人旁「亻」；與平假名「い」（以）不同源。',
  },
  { kana: 'う', script: 'hira', source: '宇' },
  { kana: 'ウ', script: 'kata', source: '宇', part: '上面（宀）' },
  { kana: 'え', script: 'hira', source: '衣' },
  {
    kana: 'エ',
    script: 'kata',
    source: '江',
    part: '右邊（工）',
    note: '「江」訓讀 え（入り江）。平安初期 ア行 e 和 ヤ行 ye 還分開時，「江」用來寫 ye；兩音合併後成為現在的「エ」。',
  },
  { kana: 'お', script: 'hira', source: '於' },
  {
    kana: 'オ',
    script: 'kata',
    source: '於',
    part: '左邊（方）',
    note: '古代「方」旁手寫常作三畫（近似「オ」形），並非取「才」字。',
  },

  // ---- か行
  { kana: 'か', script: 'hira', source: '加' },
  { kana: 'カ', script: 'kata', source: '加', part: '左邊（力）' },
  { kana: 'き', script: 'hira', source: '幾' },
  {
    kana: 'キ',
    script: 'kata',
    source: '幾',
    part: '草體上部',
    note: '通說取「幾」草體上部（或由平假名「き」省去底部）；另有源自「起」前三畫（土）之說。',
    hasAltTheory: true,
  },
  { kana: 'く', script: 'hira', source: '久' },
  {
    kana: 'ク',
    script: 'kata',
    source: '久',
    part: '前兩畫',
    note: '「久」吳音讀作 ku（如「久遠 くおん」），片假名取楷書前兩畫。',
  },
  { kana: 'け', script: 'hira', source: '計' },
  {
    kana: 'ケ',
    script: 'kata',
    source: '介',
    part: '省略第三畫',
    note: '「介」吳音讀作 ke；通說省略第三畫並將中豎寫成撇，另有源自「箇」古略字「个」變形之說。',
    hasAltTheory: true,
  },
  { kana: 'こ', script: 'hira', source: '己' },
  { kana: 'コ', script: 'kata', source: '己', part: '前兩畫' },

  // ---- さ行
  { kana: 'さ', script: 'hira', source: '左' },
  {
    kana: 'サ',
    script: 'kata',
    source: '散',
    part: '左上前三畫',
    note: '通說取「散」左上前三畫（簡化）；另有源自寫經略字「薩」草字頭（菩薩常省寫作「ササ」）之說。',
    hasAltTheory: true,
  },
  { kana: 'し', script: 'hira', source: '之' },
  {
    kana: 'シ',
    script: 'kata',
    source: '之',
    part: '草體變形',
    note: '與「し」同源於「之」草體，末筆改往右上挑起而成「シ」。',
  },
  { kana: 'す', script: 'hira', source: '寸' },
  {
    kana: 'ス',
    script: 'kata',
    source: '須',
    part: '右下最後兩畫',
    note: '取行書「須」右下最後兩畫（相當於楷書「頁」部末兩筆）。',
  },
  { kana: 'せ', script: 'hira', source: '世' },
  { kana: 'セ', script: 'kata', source: '世', part: '行草省畫' },
  {
    kana: 'そ',
    script: 'hira',
    source: '曾',
    note: '日文字源表常寫作日本新字體「曽」的草書。',
  },
  {
    kana: 'ソ',
    script: 'kata',
    source: '曾',
    part: '上面兩畫',
    note: '取「曾」（新字體「曽」）最上方兩點，寫法由上往下。',
  },

  // ---- た行
  { kana: 'た', script: 'hira', source: '太' },
  {
    kana: 'タ',
    script: 'kata',
    source: '多',
    part: '上半部（夕）',
    note: '取「多」上半部前三畫，字源為「多」而非單獨的「夕」字。',
  },
  {
    kana: 'ち',
    script: 'hira',
    source: '知',
    note: '源自「知」的草體；與片假名「チ」（千）字源不同。',
  },
  {
    kana: 'チ',
    script: 'kata',
    source: '千',
    part: '全字變形',
    note: '取「千」的訓讀 ち（千代 ちよ），字形就是「千」。',
  },
  {
    kana: 'つ',
    script: 'hira',
    source: '川',
    note: '通說為「川」草體，學界亦有「州」、「鬥」草體等諸說，尚無定論。',
    hasAltTheory: true,
  },
  {
    kana: 'ツ',
    script: 'kata',
    source: '川',
    part: '全字點化',
    note: '通說為「川」三筆點化而成，亦有源自「州」草體、「津」本字偏旁或「門」草體等諸說。',
    hasAltTheory: true,
  },
  { kana: 'て', script: 'hira', source: '天' },
  { kana: 'テ', script: 'kata', source: '天', part: '前三畫' },
  { kana: 'と', script: 'hira', source: '止' },
  {
    kana: 'ト',
    script: 'kata',
    source: '止',
    part: '前兩畫',
    note: '通說取「止」前兩畫（古音 to）；另有取「外」右旁（卜）之說。',
    hasAltTheory: true,
  },

  // ---- な行
  { kana: 'な', script: 'hira', source: '奈' },
  {
    kana: 'ナ',
    script: 'kata',
    source: '奈',
    part: '前兩畫',
    note: '通說取「奈」起首兩畫；江戶時期亦有源自「南」（吳音 na）前兩畫之說。',
    hasAltTheory: true,
  },
  {
    kana: 'に',
    script: 'hira',
    source: '仁',
    note: '「仁」吳音讀作 ni（如「仁王 におう」）。',
  },
  {
    kana: 'ニ',
    script: 'kata',
    source: '二',
    part: '全字',
    note: '通說取漢數字「二」（吳音 ni）全字；江戶時期亦有取「仁」右旁之說。',
    hasAltTheory: true,
  },
  {
    kana: 'ぬ',
    script: 'hira',
    source: '奴',
    note: '「奴」吳音讀作 nu。',
  },
  {
    kana: 'ヌ',
    script: 'kata',
    source: '奴',
    part: '右邊（又）',
    note: '取「奴」右旁「又」。',
  },
  {
    kana: 'ね',
    script: 'hira',
    source: '祢',
    note: '「祢」（「禰」古略體，吳音 ne）的草書，右旁草化為繞圈。',
  },
  {
    kana: 'ネ',
    script: 'kata',
    source: '祢',
    part: '左邊（礻）',
    note: '通說取「祢」（「禰」古略體）左旁示部；古訓點曾並存「子」形異體，俗說亦有推測源自「根」者。',
    hasAltTheory: true,
  },
  { kana: 'の', script: 'hira', source: '乃' },
  { kana: 'ノ', script: 'kata', source: '乃', part: '第一畫（左撇）' },

  // ---- は行
  { kana: 'は', script: 'hira', source: '波' },
  {
    kana: 'ハ',
    script: 'kata',
    source: '八',
    part: '全字',
    note: '取「八」（はち）的第一個音。',
  },
  { kana: 'ひ', script: 'hira', source: '比' },
  { kana: 'ヒ', script: 'kata', source: '比', part: '右邊（匕）' },
  { kana: 'ふ', script: 'hira', source: '不' },
  { kana: 'フ', script: 'kata', source: '不', part: '前兩畫' },
  {
    kana: 'へ',
    script: 'hira',
    source: '部',
    note: '源自「部」右旁「阝」草化，故與片假名「ヘ」幾乎同形。',
  },
  {
    kana: 'ヘ',
    script: 'kata',
    source: '部',
    part: '右邊（阝）',
    note: '取「部」右旁「阝」簡化，所以和平假名「へ」幾乎同形。',
  },
  { kana: 'ほ', script: 'hira', source: '保' },
  {
    kana: 'ホ',
    script: 'kata',
    source: '保',
    part: '右下（木）',
    note: '通說取「保」右下的「木」；另有其他說法。',
    hasAltTheory: true,
  },

  // ---- ま行
  { kana: 'ま', script: 'hira', source: '末' },
  {
    kana: 'マ',
    script: 'kata',
    source: '万',
    part: '古略體省畫',
    note: '通說源自「万」（「萬」古略體）省去第二畫；亦有源自「末」前兩畫或兩者字形混同之說。',
    hasAltTheory: true,
  },
  { kana: 'み', script: 'hira', source: '美' },
  {
    kana: 'ミ',
    script: 'kata',
    source: '三',
    part: '全字微斜',
    note: '取「三」的訓讀（み，如三日 みっか），三橫略微傾斜。',
  },
  { kana: 'む', script: 'hira', source: '武' },
  { kana: 'ム', script: 'kata', source: '牟', part: '上部（厶）' },
  {
    kana: 'め',
    script: 'hira',
    source: '女',
    note: '取「女」的訓讀（め，如女神 めがみ）草書化。',
  },
  { kana: 'メ', script: 'kata', source: '女', part: '最後兩畫' },
  { kana: 'も', script: 'hira', source: '毛' },
  { kana: 'モ', script: 'kata', source: '毛', part: '省去首撇' },

  // ---- や行
  { kana: 'や', script: 'hira', source: '也' },
  { kana: 'ヤ', script: 'kata', source: '也', part: '行草省畫' },
  { kana: 'ゆ', script: 'hira', source: '由' },
  {
    kana: 'ユ',
    script: 'kata',
    source: '由',
    part: '末兩畫變形',
    note: '通說為「由」最後兩畫變形；另有源自「弓」（訓讀 ゆみ）前兩畫之說。',
    hasAltTheory: true,
  },
  {
    kana: 'よ',
    script: 'hira',
    source: '與',
    note: '日文字源表常寫作略體「与」的草書。',
  },
  {
    kana: 'ヨ',
    script: 'kata',
    source: '與',
    part: '右上部（略體「与」末兩畫）',
    note: '取「與」（略體「与」）結構簡化，日文字源表多標「与」末兩畫。',
  },

  // ---- ら行
  { kana: 'ら', script: 'hira', source: '良' },
  { kana: 'ラ', script: 'kata', source: '良', part: '前兩畫' },
  { kana: 'り', script: 'hira', source: '利' },
  { kana: 'リ', script: 'kata', source: '利', part: '右邊（刂）' },
  { kana: 'る', script: 'hira', source: '留' },
  { kana: 'ル', script: 'kata', source: '流', part: '右下最後兩畫' },
  {
    kana: 'れ',
    script: 'hira',
    source: '礼',
    note: '「礼」是「禮」的古略體，れ 是它的草書。',
  },
  {
    kana: 'レ',
    script: 'kata',
    source: '礼',
    part: '右邊（乚）',
    note: '取「礼」（「禮」古略體）右旁末筆「乚」。',
  },
  { kana: 'ろ', script: 'hira', source: '呂' },
  { kana: 'ロ', script: 'kata', source: '呂', part: '上半部（口）' },

  // ---- わ行・ん
  { kana: 'わ', script: 'hira', source: '和' },
  {
    kana: 'ワ',
    script: 'kata',
    source: '和',
    part: '右邊（口）省底橫',
    note: '通說取「和」右旁「口」省去底橫；另有其他說法。',
    hasAltTheory: true,
  },
  {
    kana: 'を',
    script: 'hira',
    source: '遠',
    note: '源自「遠」草體；現代幾乎只用於受詞助詞，讀音同「お」。',
  },
  {
    kana: 'ヲ',
    script: 'kata',
    source: '乎',
    part: '上部前三畫',
    note: '通說取「乎」（吳音 wo）上部前三畫變形；另有源自「遠」草體省略或與「越」相關等異說。',
    hasAltTheory: true,
  },
  {
    kana: 'ん',
    script: 'hira',
    source: '无',
    note: '「無」的古略體，在萬葉假名原讀「む」，草書化後演變為撥音「ん」。',
  },
  {
    kana: 'ン',
    script: 'kata',
    source: '尓',
    part: '上部前兩畫',
    note: '通說之一為「尓」（「爾」略體）上部；另有源自漢文訓點撥音符號（梵字空點／V 形記號）、「二」或「无」簡化等諸說，尚無單一定論。',
    hasAltTheory: true,
  },
];

const hiraLetters = LETTER_GROUPS.find((g) => g.id === 'hiragana')?.letters ?? [];
const originByKey = new Map(ORIGINS.map((o) => [`${o.script}:${o.kana}`, o]));

/** 46 paired Gojūon entries joining hiragana and katakana origins. */
export const KANA_PAIRS: KanaOriginPair[] = hiraLetters.map((l) => {
  const hira = originByKey.get(`hira:${l.glyph}`)!;
  const kata = originByKey.get(`kata:${l.name!}`)!;
  return {
    hira,
    kata,
    roman: l.roman,
    sameSource: hira.source === kata.source,
  };
});

export const ORIGIN_FILTER_LABEL: Record<'same' | 'diff', { title: string; desc: string }> = {
  same: {
    title: '平片字源相同',
    desc: '平假名與片假名來自同一個漢字：記一組就同時記兩個字（如 か／カ←加、せ／セ←世）。',
  },
  diff: {
    title: '平片字源不同',
    desc: '平假名與片假名來自不同漢字：分開拆解才不會把兩邊的筆畫或聯想混在一起（如 あ安／ア阿、ち知／チ千）。',
  },
};

export const SCRIPT_FILTER_LABEL: Record<'hira' | 'kata', { title: string; desc: string }> = {
  hira: {
    title: '平假名混淆組',
    desc: '圓弧繞圈、收尾有鉤與否容易看混的平假名。',
  },
  kata: {
    title: '片假名混淆組',
    desc: '點撇方向、筆畫數與轉角最容易誤認的片假名。',
  },
};

/** Kana whose origin has notable scholarly alternate theories. */
export const CONTESTED_ORIGINS: KanaOrigin[] = ORIGINS.filter((o) => o.hasAltTheory);

/** Confusion-prone kana groups with visual cues and clean example words. */
export const PAIRS: ConfusablePair[] = [
  // ---- 片假名（9 組）
  {
    id: 'shi-tsu',
    script: 'kata',
    kana: ['シ', 'ツ'],
    tip: '看「點的位置」與「長撇方向」：「シ」的兩點偏左且由上往下排列，末筆從左下往右上挑起（整體面向右方）；「ツ」的兩點橫向排在上方，末筆從右上往左下撇落（字源「川」三筆皆往下落）。',
    words: [
      w('シール', '貼紙'),
      w('ツアー', '旅行團'),
      w('シーツ', '床單'),
    ],
  },
  {
    id: 'so-n',
    script: 'kata',
    kana: ['ソ', 'ン'],
    tip: '與 シ／ツ 相同原則：「ン」先寫左上方較平的點，末筆從左下往右上挑起；「ソ」先寫上方較直的一點，末筆從右上往左下撇落（字源「曽」上方兩點也是往下收）。',
    words: [
      w('ソース', '醬汁；來源'),
      w('パン', '麵包'),
      w('パソコン', '個人電腦'),
    ],
  },
  {
    id: 'ku-ke-ta',
    script: 'kata',
    kana: ['ク', 'ケ', 'タ'],
    tip: '比「橫畫」與「中點」：「ク」（久）只有 2 畫、中間全空；「タ」（多）像「ク」中間多一點「丶」，頂端不往右平伸；「ケ」（介）左上一撇後接一條往右平伸的橫畫，再從橫畫中段往下寫長撇。',
    words: [
      w('クラス', '班級；課程'),
      w('ケーキ', '蛋糕'),
      w('タクシー', '計程車'),
      w('ネクタイ', '領帶'),
    ],
  },
  {
    id: 'wa-u-fu',
    script: 'kata',
    kana: ['ワ', 'ウ', 'フ'],
    tip: '數筆畫一秒分辨：「フ」只有 1 畫，沒有左邊小豎；「ワ」有 2 畫，多了左邊短豎（口字省底橫）；「ウ」有 3 畫，頂端再多一點變成寶蓋頭「宀」（宇）。',
    words: [
      w('ワイン', '葡萄酒'),
      w('ウイルス', '病毒'),
      w('フルーツ', '水果'),
    ],
  },
  {
    id: 'ko-yu',
    script: 'kata',
    kana: ['コ', 'ユ'],
    tip: '看底橫有沒有伸出頭：「コ」（己）的底橫剛好接到右邊的豎，開口朝左；「ユ」（由）上面短、底橫長，往右突出到豎的外面。',
    words: [
      w('コーヒー', '咖啡'),
      w('ユーロ', '歐元'),
      w('コンビニ', '便利商店'),
      w('ユーモア', '幽默'),
    ],
  },
  {
    id: 'no-me',
    script: 'kata',
    kana: ['ノ', 'メ'],
    tip: '「ノ」只有單純 1 畫左撇（乃）；「メ」多了一筆短頓點交叉在撇的中間（女的末兩畫），在「メール」「カメラ」裡常出現，別看漏中間那一點。',
    words: [
      w('ノート', '筆記本'),
      w('メモ', '便條；筆記'),
      w('ピアノ', '鋼琴'),
      w('メニュー', '菜單'),
    ],
  },
  {
    id: 'na-me',
    script: 'kata',
    kana: ['ナ', 'メ'],
    tip: '看交叉的是「橫」還是「點」：「ナ」是橫畫與左撇垂直相交（十的左彎，來自「奈」）；「メ」是左撇與向右下的斜點交叉（像打叉 ×，來自「女」）。',
    words: [
      w('ナイフ', '刀子'),
      w('メール', '電子郵件'),
      w('バナナ', '香蕉'),
      w('カメラ', '相機'),
    ],
  },
  {
    id: 'chi-te',
    script: 'kata',
    kana: ['チ', 'テ'],
    tip: '看第一畫方向：「チ」頂端是一撇（千的起筆），第二畫才寫長橫，中豎往下左撇；「テ」最上面是短橫（天的首畫），第二畫長橫，第三畫才從中間往下撇。',
    words: [
      w('チーズ', '起司'),
      w('テスト', '考試；測驗'),
      w('チケット', '門票；車票'),
      w('テレビ', '電視'),
    ],
  },
  {
    id: 'ma-a',
    script: 'kata',
    kana: ['マ', 'ア'],
    tip: '「マ」先寫橫折撇，下方只點一點（共 2 畫，第二筆是點）；「ア」先寫橫折撇，下面改寫一道往下彎的長撇（像「了」不帶勾）。',
    words: [
      w('マスク', '口罩'),
      w('アイス', '冰；冰淇淋'),
      w('スマホ', '智慧型手機'),
      w('アニメ', '動畫'),
    ],
  },

  // ---- 平假名（6 組）
  {
    id: 'nu-me',
    script: 'hira',
    kana: ['ぬ', 'め'],
    tip: '兩字只差最後一個小圈：「め」（女）寫到底直接收尾，「ぬ」（奴）末端多繞一個小圓圈（記法：ぬ＝め＋最後多打一個結）。注意兩字都不是左右對稱。',
    words: [
      w('いぬ', '狗'),
      w('ぬの', '布'),
      w('あめ', '雨；糖果'),
      w('めがね', '眼鏡'),
    ],
  },
  {
    id: 'wa-ne-re',
    script: 'hira',
    kana: ['わ', 'ね', 'れ'],
    tip: '左邊都有一豎一折，只看右下角收尾：「わ」（和）右半直接圓弧收進來；「ね」（祢）右半繞成一個封閉小圈；「れ」（礼）右半先往下彎再往右上方勾起（不打圈）。',
    words: [
      w('わたし', '我'),
      w('ねこ', '貓'),
      w('れきし', '歷史'),
      w('わすれる', '忘記'),
    ],
  },
  {
    id: 'ru-ro',
    script: 'hira',
    kana: ['る', 'ろ'],
    tip: '「る」（留）結尾捲進一個小圓圈，「ろ」（呂）結尾直接收筆不打圈（記法：る＝ろ＋小圈，像「ぬ＝め＋小圈」的同一套規律）。',
    words: [
      w('くるま', '車子'),
      w('くろ', '黑色'),
      w('よる', '夜晚'),
      w('いろいろ', '各式各樣'),
    ],
  },
  {
    id: 'sa-chi',
    script: 'hira',
    kana: ['さ', 'ち'],
    tip: '看肚子的朝向：「ち」（知）像阿拉伯數字 5，下方圓弧往右凸出；「さ」（左）斜筆往右下斜出，圓弧往左包回來（像左右鏡像的 5），手寫體常與上方斜筆斷開。',
    words: [
      w('さくら', '櫻花'),
      w('ちず', '地圖'),
      w('あさ', '早上'),
      w('くち', '嘴巴'),
    ],
  },
  {
    id: 'ha-ho',
    script: 'hira',
    kana: ['は', 'ほ'],
    tip: '看右半邊橫畫與出頭：「は」（波）右邊只有 1 橫，且豎畫往上穿出橫畫；「ほ」（保）右邊有 2 橫，且豎畫止於頂端橫畫之下（不出頭）。',
    words: [
      w('はな', '花；鼻子'),
      w('ほし', '星星'),
      w('はし', '筷子；橋；邊緣'),
      w('ほん', '書'),
    ],
  },
  {
    id: 'a-o',
    script: 'hira',
    kana: ['あ', 'お'],
    tip: '看右上有沒有一點：「お」（於）是一橫、一豎往下繞一個圈，右上多一點；「あ」（安）沒有點，中間那一筆是斜的，下面繞成一個大圈。',
    words: [
      w('あき', '秋天'),
      w('おと', '聲音'),
      w('あおい', '藍色的'),
    ],
  },
];

/** Recommended 5-step sequence for learning kana efficiently. */
export const STEPS: LearningStep[] = [
  {
    id: 'seion',
    title: '先記平假名清音（五十音一行一行來）',
    body: '平假名在日常文章出現頻率最高，先按「あ行 → か行 → さ行…」一行一行記熟 46 個清音。先用「母音＋子音」抓出每一行的規律（例如 か き く け こ 都是 k-），再對照上面的漢字草書字源（あ←安、か←加、た←太、な←奈），很快就能看形讀音。',
    words: [
      w('あおい', '藍色的'),
      w('あき', '秋天'),
      w('さくら', '櫻花'),
      w('にほん', '日本'),
      w('おはよう', '早安'),
    ],
  },
  {
    id: 'dakuon',
    title: '接著學濁音與半濁音（加兩點「゛」與小圈「゜」）',
    body: '不用背新字母：把清音的 か・さ・た・は 行右上角加上兩點「゛」就變濁音（が・ざ・だ・ば 行），は 行加上小圈「゜」就變半濁音（ぱ 行）。要特別留意：日文的清音／濁音區分的是「聲帶有沒有振動」（無聲 vs 有聲），和台灣注音 ㄍ／ㄎ、ㄉ／ㄊ、ㄅ／ㄆ 區分的「送氣與否」不同。唸 が 行時可以借用台語「我（góa）」開頭那種聲帶先振動的濁音感覺；另外「じ＝ぢ」「ず＝づ」在現代標準語同音。',
    words: [
      w('かき', '柿子；牡蠣'),
      w('かぎ', '鑰匙'),
      w('あさ', '早上'),
      w('あざ', '瘀青；痣'),
      w('たす', '加上'),
      w('だす', '拿出'),
      w('はなび', '煙火'),
      w('てんぷら', '天婦羅'),
    ],
  },
  {
    id: 'yoon-special',
    title: '補齊拗音（きゃ・しゃ…）與特殊拍（っ・長音）',
    body: 'い段假名（き・し・ち・に・ひ・み・り 及濁音）後面縮小寫上「ゃ・ゅ・ょ」，兩個字只合佔一拍，和拆成兩拍唸（如「びょういん 醫院」4 拍 vs「びよういん 美容院」5 拍）意思完全不同。同時一併建立日語「拍（モーラ）」的感覺：促音「っ」要停頓一拍、長音（あ段＋あ、お段＋う 等）要把母音完整拉滿兩拍。',
    words: [
      w('きょう', '今天'),
      w('しゃしん', '照片'),
      w('びょういん', '醫院'),
      w('びよういん', '美容院'),
      w('きって', '郵票'),
      w('おばあさん', '奶奶；外婆'),
    ],
  },
  {
    id: 'katakana',
    title: '再學片假名清濁音與長音「ー」（先同源、再異源）',
    body: '有了平假名基礎後，片假名不用從零開始死背：先挑出 30 個「平片字源相同」的字組（如 か／カ←加、せ／セ←世、も／モ←毛），利用同一個漢字把兩套字形綁在一起；接著專攻 16 個「字源不同」的組（あ安／ア阿、ち知／チ千 等），再透過常見外來語單字與長音符號「ー」一起讀熟，記憶最穩。',
    words: [
      w('コーヒー', '咖啡'),
      w('カメラ', '相機'),
      w('ラーメン', '拉麵'),
      w('コンビニ', '便利商店'),
      w('タクシー', '計程車'),
      w('レストラン', '餐廳'),
    ],
  },
  {
    id: 'confusable-foreign',
    title: '最後攻克易混淆字形與片假名外來音（ティ・ファ…）',
    body: '片假名最容易卡關的不是不會背，而是「シ／ツ」「ソ／ン」「ク／ケ／タ」長太像看錯字。把上面整理好的 15 組混淆組拿出來對比書寫方向，同時認識現代外來語常見的組合音（ファ、ティ、ディ、シェ、チェ、ウィ 等），就能順暢讀出路牌、菜單與歌詞裡的片假名。',
    words: [
      w('シーツ', '床單'),
      w('パソコン', '個人電腦'),
      w('カフェ', '咖啡廳'),
      w('パーティー', '派對'),
      w('チェック', '檢查；確認'),
      w('スマートフォン', '智慧型手機'),
    ],
  },
];

/* ---------- 清音・濁音・半濁音 */

/** [kana of one 行, its consonant]: ['かきくけこ', 'k']. */
export type VoicingCell = [kana: string, consonant: string];

/** One 行 across the three kinds: 清音 → 濁音 (゛) → 半濁音 (゜, only は行). */
export interface VoicingRow {
  seion: VoicingCell;
  dakuon: VoicingCell;
  handakuon?: VoicingCell;
}

export const VOICING_ROWS: VoicingRow[] = [
  { seion: ['かきくけこ', 'k'], dakuon: ['がぎぐげご', 'g'] },
  { seion: ['さしすせそ', 's'], dakuon: ['ざじずぜぞ', 'z'] },
  { seion: ['たちつてと', 't'], dakuon: ['だぢづでど', 'd'] },
  { seion: ['はひふへほ', 'h'], dakuon: ['ばびぶべぼ', 'b'], handakuon: ['ぱぴぷぺぽ', 'p'] },
];

/** 「本」counts long things and shows all three sounds of は行. */
export const HON_WORDS: KanaWord[] = [
  w('いっぽん', '一支（p）'),
  w('にほん', '兩支（h）'),
  w('さんぼん', '三支（b）'),
];

export interface HandakuPlace {
  id: string;
  title: string;
  body: string;
  words: KanaWord[];
}

/** Where ぱ行 shows up: native words almost never start with p. */
export const HANDAKU_PLACES: HandakuPlace[] = [
  {
    id: 'after-n-tsu',
    title: 'ん、っ 後面（半濁音化）',
    body: '漢字詞裡，前一個字以 ん 或 っ 結尾、後一個字是は行，は行就變成ぱ行：散 さん＋步 ほ → さんぽ，出 しゅつ＋發 はつ → しゅっぱつ。',
    words: [
      w('さんぽ', '散步'),
      w('しゅっぱつ', '出發'),
      w('しんぱい', '擔心'),
      w('いっぱい', '一杯；滿滿的'),
    ],
  },
  {
    id: 'mimetic',
    title: '擬聲擬態語',
    body: '清音和半濁音給人小、輕、細的感覺，濁音則是大、重、亂。同一組擬聲擬態語常常は・ば・ぱ 三種都有，意思跟著變。',
    words: [
      w('はらはら', '花瓣輕輕飄落；提心吊膽'),
      w('ばらばら', '零散四散、支離破碎'),
      w('ぱらぱら', '零星落下；快速翻頁'),
      w('ぽたぽた', '小水滴一滴滴落下'),
      w('ぼたぼた', '大滴液體啪嗒滴落'),
    ],
  },
  {
    id: 'loanword',
    title: '外來語',
    body: '外語的 p 一律寫成ぱ行，所以片假名的 パ ピ プ ペ ポ 很常見。',
    words: [
      w('パン', '麵包'),
      w('ピアノ', '鋼琴'),
      w('パソコン', '個人電腦'),
      w('プール', '游泳池'),
    ],
  },
];

/** ぱ／ば minimal pairs: only the vocal folds tell them apart. */
export const PA_BA_PAIRS: [KanaWord, KanaWord][] = [
  [w('パス', '通行證；傳球'), w('バス', '公車')],
  [w('パン', '麵包'), w('バン', '廂型車')],
  [w('ぱらぱら', '零星落下'), w('ばらばら', '零散四散')],
];
