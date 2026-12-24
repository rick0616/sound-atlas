/**
 * German verb prefix usage data for AG-DE-1 (背單字：前綴的用法):
 * inseparable prefix senses, er-/ver-/be-/ent- contrasts, and separable
 * prefix meaning chains from concrete spatial senses to abstract ones.
 */
import type { DeWord } from '../lexicon';

export interface PrefixSense {
  id: string;
  prefix: string;
  cue: string;
  result: string;
  stars: 1 | 2 | 3;
  note?: string;
  examples: { from?: string; word: DeWord }[];
  except?: DeWord[];
}

export interface Contrast {
  id: string;
  title: string;
  body: string;
  pairs: [DeWord, DeWord][];
}

export interface SeparableChain {
  id: string;
  prefix: string;
  core: string;
  steps: { meaning: string; words: DeWord[] }[];
  note?: string;
}

const v = (
  text: string,
  morph: string,
  root: string,
  gloss: string,
  extra: Partial<DeWord> = {},
): DeWord => ({ text, morph, pos: 'V', root, gloss, ...extra });

export const INSEPARABLE_ORDER = ['be', 'er', 'ver', 'ent', 'zer', 'miss', 'ge'] as const;

// Shared entries reused across INSEPARABLE and CONTRASTS so facts stay identical.
const beantworten = v('beantworten', 'be+antworten', 'antwort', '回答（問題、信件）', { gov: '+Akk', en: 'answer' });
const bewohnen = v('bewohnen', 'be+wohnen', 'wohn', '居住在（某處）', { gov: '+Akk', en: 'inhabit' });
const bekämpfen = v('bekämpfen', 'be+kämpfen', 'kämpf', '對抗、打擊', { gov: '+Akk', en: 'combat' });
const besprechen = v('besprechen', 'be+sprechen', 'sprech', '討論、商談', { gov: '+Akk', en: 'discuss' });
const errechnen = v('errechnen', 'er+rechnen', 'rechn', '計算出結果', { gov: '+Akk', en: 'calculate' });
const verrechnen = v('verrechnen', 'ver+rechnen', 'rechn', '算錯', { refl: true, en: 'miscalculate' });
const erfrieren = v('erfrieren', 'er+frieren', 'frier', '凍死', { aux: 'sein', en: 'freeze to death' });
const ertrinken = v('ertrinken', 'er+trinken', 'trink', '溺死、淹死', { aux: 'sein', en: 'drown' });
const ersticken = v('ersticken', 'er+sticken', 'stick', '窒息而死／悶死', { aux: 'haben/sein', en: 'suffocate' });
const verhungern = v('verhungern', 'ver+hungern', 'hunger', '餓死', { aux: 'sein', en: 'starve to death' });
const verdursten = v('verdursten', 'ver+dursten', 'durst', '渴死', { aux: 'sein', en: 'die of thirst' });
const entdecken = v('entdecken', 'ent+decken', 'deck', '發現、揭開', { gov: '+Akk', en: 'discover' });
const verdecken = v('verdecken', 'ver+decken', 'deck', '遮住、掩蓋', { gov: '+Akk', en: 'cover up' });
const verriegeln = v('verriegeln', 'ver+riegeln', 'riegel', '閂上、鎖死', { gov: '+Akk', en: 'bolt / lock' });
const verschlüsseln = v('verschlüsseln', 'ver+schlüsseln', 'schlüssel', '加密、編碼', { gov: '+Akk', en: 'encrypt' });
const verpacken = v('verpacken', 'ver+packen', 'pack', '包裝、打包', { gov: '+Akk', en: 'pack / wrap' });

export const INSEPARABLE: PrefixSense[] = [
  {
    id: 'be-transitive',
    prefix: 'be',
    cue: 'be- ＋不及物動詞',
    result: '變成及物：拿掉介系詞，直接接受詞',
    stars: 3,
    note: '原來的介系詞受詞變成直接受詞（+Akk）；完成式多改用 haben（如 kommen 用 sein，但 bekommen 用 haben）。',
    examples: [
      { from: 'antworten auf', word: beantworten },
      { from: 'wohnen in', word: bewohnen },
      { from: 'kämpfen gegen', word: bekämpfen },
      { from: 'sprechen über', word: besprechen },
      { from: 'treten in', word: v('betreten', 'be+treten', 'tret', '踏入、進入', { gov: '+Akk', aux: 'haben', en: 'enter' }) },
    ],
    except: [
      v('begegnen', 'be+gegnen', 'gegn', '遇見（接 Dat，不變及物）', { gov: '+Dat', aux: 'sein', en: 'encounter' }),
    ],
  },
  {
    id: 'be-denominal',
    prefix: 'be',
    cue: 'be- ＋名詞／形容詞',
    result: '變成動詞：配備、賦予、使具有某狀態',
    stars: 2,
    note: '把名詞或形容詞直接動詞化（部分會變音或加 -igen），表示「加上某物」或「使成為某狀態」。',
    examples: [
      { from: 'frei', word: v('befreien', 'be+freien', 'frei', '解放、使自由', { gov: '+Akk', en: 'free / liberate' }) },
      { from: 'Waffe', word: v('bewaffnen', 'be+waffnen', 'waffe', '武裝、配備武器', { gov: '+Akk', en: 'arm' }) },
      { from: 'Grund', word: v('begründen', 'be+gründen', 'grund', '說明理由、建立', { gov: '+Akk', en: 'justify / found' }) },
      { from: 'Wasser', word: v('bewässern', 'be+wässern', 'wasser', '灌溉、澆水', { gov: '+Akk', en: 'irrigate' }) },
      { from: 'ruhig', word: v('beruhigen', 'be+ruhigen', 'ruhig', '安撫、使平靜', { gov: '+Akk', en: 'calm down' }) },
    ],
  },
  {
    id: 'er-achieve',
    prefix: 'er',
    cue: 'er- ＋動詞',
    result: '做到、透過動作得到結果',
    stars: 2,
    note: '強調動作的「達成」或「得到成果」：arbeiten 是工作，erarbeiten 是努力整理／爭取出來。',
    examples: [
      { from: 'reichen', word: v('erreichen', 'er+reichen', 'reich', '達到、聯絡上', { gov: '+Akk', en: 'reach / achieve' }) },
      { from: 'kämpfen', word: v('erkämpfen', 'er+kämpfen', 'kämpf', '奮力爭取到', { gov: '+Akk', en: 'win by fighting' }) },
      { from: 'arbeiten', word: v('erarbeiten', 'er+arbeiten', 'arbeit', '努力擬出、研擬', { gov: '+Akk', en: 'work out' }) },
      { from: 'rechnen', word: errechnen },
      { from: 'raten', word: v('erraten', 'er+raten', 'rat', '猜中、猜出來', { gov: '+Akk', en: 'guess right' }) },
      { from: 'finden', word: v('erfinden', 'er+finden', 'find', '發明、構想出', { gov: '+Akk', en: 'invent' }) },
    ],
  },
  {
    id: 'er-state',
    prefix: 'er',
    cue: 'er- ＋形容詞／動詞',
    result: '進入新狀態（變得…、開始…）',
    stars: 2,
    note: '表示狀態轉變的不及物動詞完成式多用 sein；兼有及物用法時（如 ermüden）則依及物與否用 haben／sein。',
    examples: [
      { from: 'rot', word: v('erröten', 'er+röten', 'rot', '臉紅、變紅', { aux: 'sein', en: 'blush' }) },
      { from: 'krank', word: v('erkranken', 'er+kranken', 'krank', '生病、罹患', { gov: 'an +Dat', aux: 'sein', en: 'fall ill' }) },
      { from: 'wach', word: v('erwachen', 'er+wachen', 'wach', '甦醒、醒來', { aux: 'sein', en: 'awaken' }) },
      { from: 'müde', word: v('ermüden', 'er+müden', 'müde', '感到疲倦／使疲倦', { aux: 'haben/sein', en: 'grow tired / tire' }) },
      { from: 'blind', word: v('erblinden', 'er+blinden', 'blind', '失明', { aux: 'sein', en: 'go blind' }) },
    ],
  },
  {
    id: 'er-death',
    prefix: 'er',
    cue: 'er- ＋動作動詞（致死／身亡）',
    result: '以某種方式殺死或死去',
    stars: 2,
    note: '只是傾向（★★）：er- 點出致命方式（射、打、溺、凍）；不及物表「身亡」用 sein，及物表「殺死」用 haben。',
    examples: [
      { word: v('erschießen', 'er+schießen', 'schieß', '槍殺、射死', { gov: '+Akk', en: 'shoot dead' }) },
      { word: ertrinken },
      { word: v('erschlagen', 'er+schlagen', 'schlag', '打死、砸死', { gov: '+Akk', en: 'beat to death' }) },
      { word: erfrieren },
      { word: ersticken },
    ],
  },
  {
    id: 'ver-mistake',
    prefix: 'ver',
    cue: 'sich ver- ＋動詞',
    result: '做錯、弄錯（多為反身動詞 sich）',
    stars: 2,
    note: '只是傾向（★★）；很多常用 ver- 動詞看不出任何前綴規則（如 vergessen 忘記、verlieren 遺失、verstehen 理解），這些個別背即可，不要硬歸類。',
    examples: [
      { from: 'laufen', word: v('verlaufen', 'ver+laufen', 'lauf', '迷路、走錯路', { refl: true, en: 'get lost' }) },
      { from: 'rechnen', word: verrechnen },
      { from: 'schreiben', word: v('verschreiben', 'ver+schreiben', 'schreib', '寫錯字', { refl: true, en: 'make a slip of the pen' }) },
      { from: 'sprechen', word: v('versprechen', 'ver+sprechen', 'sprech', '說錯話、口誤', { refl: true, en: 'misspeak' }) },
      { from: 'hören', word: v('verhören', 'ver+hören', 'hör', '聽錯', { refl: true, en: 'mishear' }) },
      { from: 'wählen', word: v('verwählen', 'ver+wählen', 'wähl', '撥錯電話號碼', { refl: true, en: 'dial the wrong number' }) },
    ],
  },
  {
    id: 'ver-exhaust',
    prefix: 'ver',
    cue: 'ver- ＋消耗／生理動詞',
    result: '用盡、耗光；因缺少而慢慢死去',
    stars: 2,
    note: '只是傾向（★★）：把資源用光多為及物（haben），因缺乏養分或水分而漸漸枯萎、死去多為不及物（sein）。',
    examples: [
      { from: 'brauchen', word: v('verbrauchen', 'ver+brauchen', 'brauch', '消耗、用盡', { gov: '+Akk', en: 'consume' }) },
      { from: 'hungern', word: verhungern },
      { from: 'dursten', word: verdursten },
      { from: 'blühen', word: v('verblühen', 'ver+blühen', 'blüh', '凋謝、枯萎', { aux: 'sein', en: 'wither' }) },
      { word: v('verschwenden', 'ver+schwenden', 'schwend', '浪費、揮霍', { gov: '+Akk', en: 'waste' }) },
    ],
  },
  {
    id: 'ver-become',
    prefix: 'ver',
    cue: 'ver- ＋形容詞（或比較級）',
    result: '使變得更…、使成為…',
    stars: 3,
    note: '構詞力很強，常接形容詞或比較級（besser → verbessern、größer → vergrößern），多數為及物動詞。',
    examples: [
      { from: 'besser', word: v('verbessern', 'ver+bessern', 'besser', '改善、改進', { gov: '+Akk', en: 'improve' }) },
      { from: 'groß', word: v('vergrößern', 'ver+größern', 'groß', '放大、擴大', { gov: '+Akk', en: 'enlarge' }) },
      { from: 'kurz', word: v('verkürzen', 'ver+kürzen', 'kurz', '縮短', { gov: '+Akk', en: 'shorten' }) },
      { from: 'einfach', word: v('vereinfachen', 'ver+einfachen', 'einfach', '簡化', { gov: '+Akk', en: 'simplify' }) },
      { from: 'lang', word: v('verlängern', 'ver+längern', 'lang', '延長、拉長', { gov: '+Akk', en: 'extend' }) },
    ],
  },
  {
    id: 'ver-reverse',
    prefix: 'ver',
    cue: 'ver- ＋交易／移轉動詞',
    result: '方向反過來、給出去',
    stars: 2,
    note: '原動詞多半是「取得、收進來」，加 ver- 後方向翻轉為「轉手給別人」。',
    examples: [
      { from: 'kaufen', word: v('verkaufen', 'ver+kaufen', 'kauf', '賣出、販售', { gov: '+Akk', en: 'sell' }) },
      { from: 'mieten', word: v('vermieten', 'ver+mieten', 'miet', '出租', { gov: '+Akk', en: 'rent out' }) },
      { from: 'leihen', word: v('verleihen', 'ver+leihen', 'leih', '借出、頒發', { gov: '+Akk', en: 'lend / award' }) },
      { from: 'erben', word: v('vererben', 'ver+erben', 'erb', '遺贈、遺傳給', { gov: '+Akk', en: 'bequeath' }) },
    ],
  },
  {
    id: 'ver-seal',
    prefix: 'ver',
    cue: 'ver- ＋關閉／遮蓋動詞',
    result: '封住、關緊、蓋住',
    stars: 2,
    note: '常和 ent-（解開、揭開）成反義對照，例如 verdecken（遮住）／entdecken（揭開、發現）。',
    examples: [
      { from: 'schließen', word: v('verschließen', 'ver+schließen', 'schließ', '鎖緊、封閉', { gov: '+Akk', en: 'lock / seal' }) },
      { from: 'decken', word: verdecken },
      { from: 'packen', word: verpacken },
      { from: 'Riegel', word: verriegeln },
      { from: 'Schlüssel', word: verschlüsseln },
    ],
  },
  {
    id: 'ent-remove',
    prefix: 'ent',
    cue: 'ent- ＋動詞／名詞',
    result: '去除、離開、揭開',
    stars: 3,
    note: '很多抽象詞其實都是「把某物拿掉」：entdecken 是掀開蓋子（發現）、enttäuschen 是去除錯覺（使失望）。另三個常見詞 empfangen、empfehlen、empfinden 的 emp- 原是 ent- 遇 f 變音，個別記即可。',
    examples: [
      { from: 'fern', word: v('entfernen', 'ent+fernen', 'fern', '移除、去掉', { gov: '+Akk', en: 'remove' }) },
      { from: 'decken', word: entdecken },
      { from: 'kommen', word: v('entkommen', 'ent+kommen', 'komm', '逃脫、脫身', { gov: '+Dat', aux: 'sein', en: 'escape' }) },
      { from: 'Waffe', word: v('entwaffnen', 'ent+waffnen', 'waffe', '解除武裝', { gov: '+Akk', en: 'disarm' }) },
      { from: 'täuschen', word: v('enttäuschen', 'ent+täuschen', 'täusch', '使失望', { gov: '+Akk', en: 'disappoint' }) },
      { from: 'sorgen', word: v('entsorgen', 'ent+sorgen', 'sorg', '處理掉、棄置回收', { gov: '+Akk', en: 'dispose of' }) },
    ],
  },
  {
    id: 'ent-begin',
    prefix: 'ent',
    cue: 'ent- ＋變化／燃燒動詞',
    result: '開始、產生、形成',
    stars: 1,
    note: '只是傾向（★）：集中在 entstehen、entbrennen、entflammen 等少數高頻詞，表示事件或狀態開始出現。',
    examples: [
      { from: 'stehen', word: v('entstehen', 'ent+stehen', 'steh', '產生、形成', { aux: 'sein', en: 'arise / emerge' }) },
      { word: v('entflammen', 'ent+flammen', 'flamm', '燃起、激起', { aux: 'haben/sein', en: 'ignite / flare up' }) },
      { word: v('entbrennen', 'ent+brennen', 'brenn', '爆發、燃起', { aux: 'sein', en: 'break out' }) },
      { word: v('entzünden', 'ent+zünden', 'zünd', '點燃、引發', { gov: '+Akk', en: 'ignite' }) },
      { word: v('entwickeln', 'ent+wickeln', 'wickel', '發展、開發', { gov: '+Akk', en: 'develop' }) },
    ],
  },
  {
    id: 'zer-shatter',
    prefix: 'zer',
    cue: 'zer- ＋動詞',
    result: '弄成碎片、徹底毀壞或拆散',
    stars: 3,
    note: '不可分前綴中語意最穩定的一個；不及物表「自行碎裂」時完成式用 sein。',
    examples: [
      { word: v('zerstören', 'zer+stören', 'stör', '摧毀、破壞', { gov: '+Akk', en: 'destroy' }) },
      { from: 'brechen', word: v('zerbrechen', 'zer+brechen', 'brech', '打碎／碎裂', { aux: 'haben/sein', en: 'shatter' }) },
      { from: 'reißen', word: v('zerreißen', 'zer+reißen', 'reiß', '撕碎／裂開', { aux: 'haben/sein', en: 'tear apart' }) },
      { from: 'legen', word: v('zerlegen', 'zer+legen', 'leg', '拆解、分解', { gov: '+Akk', en: 'disassemble' }) },
      { from: 'schneiden', word: v('zerschneiden', 'zer+schneiden', 'schneid', '剪碎、切碎', { gov: '+Akk', en: 'cut to pieces' }) },
    ],
  },
  {
    id: 'miss-wrong',
    prefix: 'miss',
    cue: 'miss- ＋動詞',
    result: '錯、不好、失敗',
    stars: 3,
    note: '與英文 mis-（misunderstand、misuse）同源，幾乎都帶負面或「弄錯、失敗」的意思。',
    examples: [
      { from: 'verstehen', word: v('missverstehen', 'miss+ver+stehen', 'steh', '誤解、會錯意', { gov: '+Akk', en: 'misunderstand' }) },
      { from: 'trauen', word: v('misstrauen', 'miss+trauen', 'trau', '不信任、懷疑', { gov: '+Dat', en: 'distrust' }) },
      { from: 'brauchen', word: v('missbrauchen', 'miss+brauchen', 'brauch', '濫用、虐待', { gov: '+Akk', en: 'misuse / abuse' }) },
      { word: v('misslingen', 'miss+lingen', 'ling', '失敗、沒成功', { aux: 'sein', en: 'fail' }) },
      { from: 'achten', word: v('missachten', 'miss+achten', 'acht', '忽視、無視', { gov: '+Akk', en: 'disregard' }) },
    ],
  },
  {
    id: 'ge-opaque',
    prefix: 'ge',
    cue: 'ge- ＋動詞',
    result: '沒有可用的意思，個別背',
    stars: 1,
    note: '古義已磨損，無法從前綴推測意思；只需記住它不可分、不重讀，且完成式不重複加 ge-（gehört、gefallen、gestanden、gelungen）。',
    examples: [
      { word: v('gehören', 'ge+hören', 'hör', '屬於', { gov: '+Dat', en: 'belong to' }) },
      { word: v('gefallen', 'ge+fallen', 'fall', '使喜歡、合意', { gov: '+Dat', aux: 'haben', en: 'please' }) },
      { word: v('gestehen', 'ge+stehen', 'steh', '坦白、招認', { gov: '+Akk', en: 'confess' }) },
      { word: v('gelingen', 'ge+lingen', 'ling', '成功、辦成', { gov: '+Dat', aux: 'sein', en: 'succeed' }) },
    ],
  },
];

export const CONTRASTS: Contrast[] = [
  {
    id: 'er-vs-ver-result',
    title: 'er- 做到、ver- 做錯',
    body: '同一個基本動詞加 er- 常表示「成功得出結果、看清」，加 ver-（多為 sich）則常表示「做錯、誤判、教偏」。',
    pairs: [
      [errechnen, verrechnen],
      [
        v('erkennen', 'er+kennen', 'kenn', '認出、看清', { gov: '+Akk', en: 'recognize' }),
        v('verkennen', 'ver+kennen', 'kenn', '誤判、看錯', { gov: '+Akk', en: 'misjudge' }),
      ],
      [
        v('erziehen', 'er+ziehen', 'zieh', '教育、養育', { gov: '+Akk', en: 'educate' }),
        v('verziehen', 'ver+ziehen', 'zieh', '溺愛、寵壞', { gov: '+Akk', en: 'spoil' }),
      ],
    ],
  },
  {
    id: 'er-vs-ver-death',
    title: 'er- 說出死法、ver- 因缺少而死',
    body: '同樣表示身亡，er- 指出致命方式（凍、溺、窒息），ver- 多表示因缺少食物、水或血液而逐漸耗盡；不及物用法完成式都用 sein。',
    pairs: [
      [erfrieren, verhungern],
      [ertrinken, verdursten],
      [
        ersticken,
        v('verbluten', 'ver+bluten', 'blut', '失血過多而死', { aux: 'sein', en: 'bleed to death' }),
      ],
    ],
  },
  {
    id: 'be-vs-prep',
    title: 'be- ＋受詞、原動詞＋介系詞',
    body: '加上 be- 後，原本介系詞後的受詞改成直接受詞（+Akk），語氣更精簡，是 B2 寫作與新聞常見的轉換。',
    pairs: [
      [beantworten, v('antworten', 'antworten', 'antwort', '回答', { gov: 'auf +Akk', en: 'reply to' })],
      [bewohnen, v('wohnen', 'wohnen', 'wohn', '居住', { gov: 'in +Dat', en: 'live in' })],
      [bekämpfen, v('kämpfen', 'kämpfen', 'kämpf', '戰鬥、對抗', { gov: 'gegen +Akk', en: 'fight against' })],
      [besprechen, v('sprechen', 'sprechen', 'sprech', '說話、談論', { gov: 'über +Akk', en: 'talk about' })],
    ],
  },
  {
    id: 'ent-vs-ver-seal',
    title: 'ent- 打開與去除、ver- 封住與遮蓋',
    body: '同一個詞根配 ver- 常是「蓋上、封起來、鎖住」，配 ent- 則反向表示「揭開、拆封、解鎖」。',
    pairs: [
      [entdecken, verdecken],
      [v('entriegeln', 'ent+riegeln', 'riegel', '解鎖、拉開門閂', { gov: '+Akk', en: 'unlock' }), verriegeln],
      [v('entschlüsseln', 'ent+schlüsseln', 'schlüssel', '解密、解碼', { gov: '+Akk', en: 'decrypt' }), verschlüsseln],
      [v('entpacken', 'ent+packen', 'pack', '拆封、解壓縮', { gov: '+Akk', en: 'unpack' }), verpacken],
    ],
  },
];

export const SEPARABLE: SeparableChain[] = [
  {
    id: 'sep-an',
    prefix: 'an',
    core: '靠近、接觸',
    steps: [
      {
        meaning: '靠近、抵達',
        words: [
          v('ankommen', 'an|kommen', 'komm', '抵達、到達', { aux: 'sein', en: 'arrive' }),
          v('anfassen', 'an|fassen', 'fass', '觸摸、碰', { gov: '+Akk', en: 'touch' }),
          v('anziehen', 'an|ziehen', 'zieh', '穿上；吸引', { gov: '+Akk', en: 'put on (clothes); attract' }),
        ],
      },
      {
        meaning: '開啟、啟動（接通）',
        words: [
          v('anmachen', 'an|machen', 'mach', '打開（燈、開關）', { gov: '+Akk', en: 'turn on' }),
          v('anschalten', 'an|schalten', 'schalt', '開啟（電器）', { gov: '+Akk', en: 'switch on' }),
        ],
      },
      {
        meaning: '開始動作、開頭',
        words: [
          v('anfangen', 'an|fangen', 'fang', '開始', { en: 'begin, start' }),
          v('anlaufen', 'an|laufen', 'lauf', '啟動、開跑', { aux: 'sein', en: 'start up, get going' }),
          v('anmelden', 'an|melden', 'meld', '報名、登記', { gov: '+Akk', en: 'register, sign up' }),
        ],
      },
      {
        meaning: '面向某人、請求或接受',
        words: [
          v('ansprechen', 'an|sprechen', 'sprech', '搭話、提及', { gov: '+Akk', en: 'address, bring up' }),
          v('annehmen', 'an|nehmen', 'nehm', '接受、假設', { gov: '+Akk', en: 'accept; assume' }),
          v('anbieten', 'an|bieten', 'biet', '提供', { gov: '+Dat +Akk', en: 'offer' }),
        ],
      },
    ],
    note: '開關電器常與 aus- 相對（anmachen／ausmachen、anschalten／ausschalten）。',
  },
  {
    id: 'sep-auf',
    prefix: 'auf',
    core: '向上、打開',
    steps: [
      {
        meaning: '向上、起身',
        words: [
          v('aufstehen', 'auf|stehen', 'steh', '站起來、起床', { aux: 'sein', en: 'stand up, get up' }),
          v('aufheben', 'auf|heben', 'heb', '撿起；保留；廢除', { gov: '+Akk', en: 'pick up; keep; repeal' }),
          v('aufsteigen', 'auf|steigen', 'steig', '上升、晉升', { aux: 'sein', en: 'rise, be promoted' }),
        ],
      },
      {
        meaning: '打開、敞開',
        words: [
          v('aufmachen', 'auf|machen', 'mach', '打開（門、窗）', { gov: '+Akk', en: 'open' }),
          v('aufschließen', 'auf|schließen', 'schließ', '用鑰匙開鎖', { gov: '+Akk', en: 'unlock' }),
        ],
      },
      {
        meaning: '浮現、引起注意',
        words: [
          v('auffallen', 'auf|fallen', 'fall', '引人注目', { gov: '+Dat', aux: 'sein', en: 'stand out, be noticeable' }),
          v('auftauchen', 'auf|tauchen', 'tauch', '浮現、突然出現', { aux: 'sein', en: 'turn up, surface' }),
          v('auftreten', 'auf|treten', 'tret', '登台；出現（問題）', { aux: 'sein', en: 'perform; occur' }),
        ],
      },
      {
        meaning: '停止、徹底做完',
        words: [
          v('aufhören', 'auf|hören', 'hör', '停止', { gov: 'mit +Dat', en: 'stop' }),
          v('aufgeben', 'auf|geben', 'geb', '放棄；託運', { gov: '+Akk', en: 'give up; check in (luggage)' }),
          v('aufessen', 'auf|essen', 'ess', '吃光、吃完', { gov: '+Akk', en: 'eat up' }),
        ],
      },
    ],
    note: '開關門窗常與 zu- 相對（aufmachen／zumachen、aufschließen／zuschließen）。',
  },
  {
    id: 'sep-aus',
    prefix: 'aus',
    core: '出去、向外',
    steps: [
      {
        meaning: '出去、離開內部',
        words: [
          v('ausgehen', 'aus|gehen', 'geh', '外出、出門', { aux: 'sein', en: 'go out' }),
          v('aussteigen', 'aus|steigen', 'steig', '下車；退出', { aux: 'sein', en: 'get off; drop out' }),
          v('auswandern', 'aus|wandern', 'wander', '移民出國', { aux: 'sein', en: 'emigrate' }),
        ],
      },
      {
        meaning: '結束、做完、耗盡',
        words: [
          v('austrinken', 'aus|trinken', 'trink', '喝光、喝完', { gov: '+Akk', en: 'drink up' }),
          v('aussterben', 'aus|sterben', 'sterb', '滅絕、絕跡', { aux: 'sein', en: 'die out' }),
          v('ausarbeiten', 'aus|arbeiten', 'arbeit', '詳盡擬定', { gov: '+Akk', en: 'work out, draw up' }),
        ],
      },
      {
        meaning: '挑出來、選出',
        words: [
          v('aussuchen', 'aus|suchen', 'such', '挑選、選出', { gov: '+Akk', en: 'pick out, choose' }),
          v('auswählen', 'aus|wählen', 'wähl', '選擇、篩選', { gov: '+Akk', en: 'select' }),
        ],
      },
      {
        meaning: '熄滅、關掉',
        words: [
          v('ausmachen', 'aus|machen', 'mach', '關掉（燈、電器）', { gov: '+Akk', en: 'turn off' }),
          v('ausschalten', 'aus|schalten', 'schalt', '關閉（電源）', { gov: '+Akk', en: 'switch off' }),
        ],
      },
    ],
    note: '空間移動與 ein- 相對（aussteigen／einsteigen）；燈光與電器常與 an- 相對。',
  },
  {
    id: 'sep-ab',
    prefix: 'ab',
    core: '脫離、向下',
    steps: [
      {
        meaning: '離開出發點、脫離',
        words: [
          v('abfahren', 'ab|fahren', 'fahr', '出發、發車', { aux: 'sein', en: 'depart' }),
          v('abfliegen', 'ab|fliegen', 'flieg', '起飛', { aux: 'sein', en: 'take off' }),
          v('abholen', 'ab|holen', 'hol', '去接、領取', { gov: '+Akk', en: 'pick up, collect' }),
        ],
      },
      {
        meaning: '減少、下降、拆減',
        words: [
          v('abnehmen', 'ab|nehmen', 'nehm', '減少、減重；取下', { en: 'decrease, lose weight; take off' }),
          v('abbauen', 'ab|bauen', 'bau', '拆除、削減', { gov: '+Akk', en: 'dismantle, cut back' }),
        ],
      },
      {
        meaning: '取消、拒絕、中斷',
        words: [
          v('absagen', 'ab|sagen', 'sag', '取消（約定）', { gov: '+Akk', en: 'cancel' }),
          v('ablehnen', 'ab|lehnen', 'lehn', '拒絕、否決', { gov: '+Akk', en: 'reject, decline' }),
          v('abbrechen', 'ab|brechen', 'brech', '中斷、中止', { gov: '+Akk', en: 'break off, abort' }),
        ],
      },
      {
        meaning: '結束、告一段落',
        words: [
          v('abschließen', 'ab|schließen', 'schließ', '完成、締結；鎖上', { gov: '+Akk', en: 'complete, conclude; lock' }),
          v('abschalten', 'ab|schalten', 'schalt', '關掉；放鬆', { gov: '+Akk', en: 'turn off; switch off, relax' }),
        ],
      },
    ],
    note: '增減與答應／取消常與 zu- 相對（abnehmen／zunehmen、absagen／zusagen）。',
  },
  {
    id: 'sep-ein',
    prefix: 'ein',
    core: '進入、向內',
    steps: [
      {
        meaning: '進入內部',
        words: [
          v('einsteigen', 'ein|steigen', 'steig', '上車、登機', { aux: 'sein', en: 'get on, board' }),
          v('eintreten', 'ein|treten', 'tret', '進入；發生', { aux: 'sein', en: 'enter; occur' }),
          v('einladen', 'ein|laden', 'lad', '邀請；裝載', { gov: '+Akk', en: 'invite; load' }),
        ],
      },
      {
        meaning: '融入、適應、上手',
        words: [
          v('einleben', 'ein|leben', 'leb', '適應新環境', { refl: true, en: 'settle in' }),
          v('einarbeiten', 'ein|arbeiten', 'arbeit', '熟悉工作、上手', { refl: true, en: 'get up to speed, learn the job' }),
        ],
      },
      {
        meaning: '引進、納入、介入',
        words: [
          v('einführen', 'ein|führen', 'führ', '引進、實施；進口', { gov: '+Akk', en: 'introduce; import' }),
          v('eingreifen', 'ein|greifen', 'greif', '介入、干預', { en: 'intervene' }),
          v('einbeziehen', 'ein|be+ziehen', 'zieh', '納入考量', { gov: '+Akk', en: 'include, involve' }),
        ],
      },
      {
        meaning: '進入靜止、停止',
        words: [
          v('einschlafen', 'ein|schlafen', 'schlaf', '睡著、入睡', { aux: 'sein', en: 'fall asleep' }),
          v('einstellen', 'ein|stellen', 'stell', '停止；雇用；調整', { gov: '+Akk', en: 'stop; hire; adjust' }),
        ],
      },
    ],
    note: 'ein- 就是介系詞 in 當動詞前綴時的拼法，常與 aus- 相對（einsteigen／aussteigen）。',
  },
  {
    id: 'sep-mit',
    prefix: 'mit',
    core: '一起、隨同',
    steps: [
      {
        meaning: '跟隨、隨身攜帶',
        words: [
          v('mitkommen', 'mit|kommen', 'komm', '一起來、跟上', { aux: 'sein', en: 'come along; keep up' }),
          v('mitbringen', 'mit|bringen', 'bring', '帶來、隨身帶', { gov: '+Akk', en: 'bring along' }),
          v('mitnehmen', 'mit|nehmen', 'nehm', '帶走、順道載', { gov: '+Akk', en: 'take along' }),
        ],
      },
      {
        meaning: '共同參與、協作',
        words: [
          v('mitmachen', 'mit|machen', 'mach', '參加、一起做', { gov: 'bei +Dat', en: 'join in, take part' }),
          v('mitarbeiten', 'mit|arbeiten', 'arbeit', '協作、參與工作', { gov: 'an +Dat', en: 'collaborate, work on' }),
          v('mitbestimmen', 'mit|be+stimmen', 'stimm', '共同決定', { en: 'have a say' }),
        ],
      },
      {
        meaning: '分享、傳達、察覺',
        words: [
          v('mitteilen', 'mit|teilen', 'teil', '告知、通知', { gov: '+Dat +Akk', en: 'inform, notify' }),
          v('mitfühlen', 'mit|fühlen', 'fühl', '感同身受', { en: 'sympathize' }),
          v('mitkriegen', 'mit|kriegen', 'krieg', '（口語）注意到、聽懂', { gov: '+Akk', en: 'notice, catch (informal)' }),
        ],
      },
    ],
    note: '意義延伸很直覺：從物理上「跟著一起」轉到心理或社群上的「參與、分享、領會」。',
  },
  {
    id: 'sep-nach',
    prefix: 'nach',
    core: '在後、跟隨',
    steps: [
      {
        meaning: '跟在後面、追隨',
        words: [
          v('nachlaufen', 'nach|laufen', 'lauf', '追著…跑', { gov: '+Dat', aux: 'sein', en: 'run after' }),
          v('nachfolgen', 'nach|folgen', 'folg', '接任、跟隨', { gov: '+Dat', aux: 'sein', en: 'follow, succeed' }),
        ],
      },
      {
        meaning: '照著做、模仿',
        words: [
          v('nachmachen', 'nach|machen', 'mach', '模仿、學著做', { gov: '+Akk', en: 'imitate, copy' }),
          v('nachsprechen', 'nach|sprechen', 'sprech', '跟著念、複誦', { gov: '+Akk', en: 'repeat (after sb)' }),
        ],
      },
      {
        meaning: '事後補做、追查確認',
        words: [
          v('nachholen', 'nach|holen', 'hol', '補做、補課', { gov: '+Akk', en: 'catch up on, make up for' }),
          v('nachfragen', 'nach|fragen', 'frag', '追問、再確認', { en: 'ask, inquire' }),
          v('nachschlagen', 'nach|schlagen', 'schlag', '查字典、查閱', { gov: '+Akk', en: 'look up' }),
        ],
      },
      {
        meaning: '深思；讓步、減弱',
        words: [
          v('nachdenken', 'nach|denken', 'denk', '思考、深思', { gov: 'über +Akk', en: 'think, reflect' }),
          v('nachgeben', 'nach|geben', 'geb', '讓步、屈服', { gov: '+Dat', en: 'give in' }),
          v('nachlassen', 'nach|lassen', 'lass', '減弱、鬆懈', { en: 'ease off, subside' }),
        ],
      },
    ],
    note: '常與 vor- 相對（vormachen 示範／nachmachen 模仿）；接對象時不少詞用 +Dat。',
  },
  {
    id: 'sep-vor',
    prefix: 'vor',
    core: '在前、預先',
    steps: [
      {
        meaning: '在前方、往前',
        words: [
          v('vorgehen', 'vor|gehen', 'geh', '走在前頭；採取行動', { aux: 'sein', en: 'go ahead; proceed' }),
          v('vorziehen', 'vor|ziehen', 'zieh', '偏好、優先選擇', { gov: '+Akk', en: 'prefer' }),
        ],
      },
      {
        meaning: '在眾人面前呈現、示範',
        words: [
          v('vorstellen', 'vor|stellen', 'stell', '介紹、呈現', { gov: '+Akk', en: 'introduce, present' }),
          v('vorlesen', 'vor|lesen', 'les', '朗讀給…聽', { gov: '+Dat +Akk', en: 'read aloud' }),
          v('vormachen', 'vor|machen', 'mach', '示範給…看', { gov: '+Dat +Akk', en: 'show how to do' }),
        ],
      },
      {
        meaning: '時間提前、預先安排',
        words: [
          v('vorbestellen', 'vor|be+stellen', 'stell', '預訂', { gov: '+Akk', en: 'pre-order, reserve' }),
          v('vorbeugen', 'vor|beugen', 'beug', '預防', { gov: '+Dat', en: 'prevent' }),
          v('vorsehen', 'vor|sehen', 'seh', '預定、規劃', { gov: '+Akk', en: 'plan, provide for' }),
        ],
      },
      {
        meaning: '計畫、提議、發生',
        words: [
          v('vorhaben', 'vor|haben', 'hab', '打算、計畫', { gov: '+Akk', en: 'intend, plan' }),
          v('vorkommen', 'vor|kommen', 'komm', '發生、出現；顯得', { aux: 'sein', en: 'happen, occur; seem' }),
          v('vorschlagen', 'vor|schlagen', 'schlag', '建議、提議', { gov: '+Akk', en: 'suggest, propose' }),
        ],
      },
    ],
    note: '從空間「在前面」延伸到時間「事先」與社交場合「在大家面前攤開」。',
  },
  {
    id: 'sep-zu',
    prefix: 'zu',
    core: '朝向、閉合',
    steps: [
      {
        meaning: '關上、封閉',
        words: [
          v('zumachen', 'zu|machen', 'mach', '關上（門、窗）', { gov: '+Akk', en: 'close, shut' }),
          v('zuschließen', 'zu|schließen', 'schließ', '鎖上', { gov: '+Akk', en: 'lock' }),
        ],
      },
      {
        meaning: '朝向對象、專注於',
        words: [
          v('zuhören', 'zu|hören', 'hör', '傾聽、專心聽', { gov: '+Dat', en: 'listen' }),
          v('zuschauen', 'zu|schauen', 'schau', '觀看、旁觀', { gov: '+Dat', en: 'watch' }),
          v('zugehen', 'zu|gehen', 'geh', '朝…走過去', { gov: 'auf +Akk', aux: 'sein', en: 'walk toward' }),
        ],
      },
      {
        meaning: '增加、添上',
        words: [
          v('zunehmen', 'zu|nehmen', 'nehm', '增加、變重', { en: 'increase, gain weight' }),
          v('zulegen', 'zu|legen', 'leg', '增加、添購', { en: 'add, gain' }),
        ],
      },
      {
        meaning: '答應、同意、允許',
        words: [
          v('zusagen', 'zu|sagen', 'sag', '答應、接受邀請', { gov: '+Dat', en: 'accept, say yes' }),
          v('zustimmen', 'zu|stimmen', 'stimm', '同意、贊成', { gov: '+Dat', en: 'agree' }),
          v('zulassen', 'zu|lassen', 'lass', '允許、准許', { gov: '+Akk', en: 'allow, permit' }),
        ],
      },
    ],
    note: '閉合與 auf- 相對（zumachen／aufmachen），增減與允拒常與 ab- 相對（zunehmen／abnehmen、zusagen／absagen）。',
  },
  {
    id: 'sep-weg',
    prefix: 'weg',
    core: '離開、移走',
    steps: [
      {
        meaning: '離開原地',
        words: [
          v('weggehen', 'weg|gehen', 'geh', '走開、離開', { aux: 'sein', en: 'go away, leave' }),
          v('wegfahren', 'weg|fahren', 'fahr', '開車離開', { aux: 'sein', en: 'drive away' }),
          v('weglaufen', 'weg|laufen', 'lauf', '逃跑、跑開', { aux: 'sein', en: 'run away' }),
        ],
      },
      {
        meaning: '丟掉、拿走、清走',
        words: [
          v('wegwerfen', 'weg|werfen', 'werf', '丟掉、扔掉', { gov: '+Akk', en: 'throw away' }),
          v('wegnehmen', 'weg|nehmen', 'nehm', '拿走、搶走', { gov: '+Dat +Akk', en: 'take away' }),
          v('wegräumen', 'weg|räumen', 'räum', '收起來、清走', { gov: '+Akk', en: 'clear away' }),
        ],
      },
      {
        meaning: '省略、取消、忽視',
        words: [
          v('weglassen', 'weg|lassen', 'lass', '省略、不放進去', { gov: '+Akk', en: 'leave out, omit' }),
          v('wegfallen', 'weg|fallen', 'fall', '取消、不再適用', { aux: 'sein', en: 'be dropped, no longer apply' }),
          v('wegsehen', 'weg|sehen', 'seh', '視而不見、移開視線', { en: 'look away' }),
        ],
      },
    ],
    note: '從具體「離開這裡」延伸到抽象「從選項、計畫或視線裡拿掉」。',
  },
  {
    id: 'sep-zurueck',
    prefix: 'zurück',
    core: '回到原處、往回',
    steps: [
      {
        meaning: '返回原處',
        words: [
          v('zurückkommen', 'zurück|kommen', 'komm', '回來、返回', { aux: 'sein', en: 'come back' }),
          v('zurückkehren', 'zurück|kehren', 'kehr', '歸來、重返', { aux: 'sein', en: 'return' }),
        ],
      },
      {
        meaning: '歸還、退回、回覆',
        words: [
          v('zurückgeben', 'zurück|geben', 'geb', '歸還、退還', { gov: '+Dat +Akk', en: 'give back' }),
          v('zurückschicken', 'zurück|schicken', 'schick', '寄回、退貨', { gov: '+Akk', en: 'send back' }),
          v('zurückrufen', 'zurück|rufen', 'ruf', '回電；召回', { gov: '+Akk', en: 'call back; recall' }),
        ],
      },
      {
        meaning: '撤回、克制、歸因',
        words: [
          v('zurückziehen', 'zurück|ziehen', 'zieh', '撤回（申請等）', { gov: '+Akk', en: 'withdraw' }),
          v('zurückhalten', 'zurück|halten', 'halt', '抑制、保留', { gov: '+Akk', en: 'hold back' }),
          v('zurückführen', 'zurück|führen', 'führ', '歸因於、追溯到', { gov: 'auf +Akk', en: 'attribute, trace back' }),
        ],
      },
    ],
    note: 'zurückführen auf +Akk 是 B2 寫作高頻詞，字面就是「往回引導到（原因）」。',
  },
  {
    id: 'sep-hin',
    prefix: 'hin',
    core: '朝遠方去、指向那邊',
    steps: [
      {
        meaning: '朝遠處移動、放下',
        words: [
          v('hingehen', 'hin|gehen', 'geh', '去那裡、前往', { aux: 'sein', en: 'go there' }),
          v('hinlegen', 'hin|legen', 'leg', '平放、放下', { gov: '+Akk', en: 'lay down, put down' }),
          v('hinfallen', 'hin|fallen', 'fall', '跌倒、摔下去', { aux: 'sein', en: 'fall down' }),
        ],
      },
      {
        meaning: '指向、提醒、暗示',
        words: [
          v('hinweisen', 'hin|weisen', 'weis', '指出、提醒注意', { gov: 'auf +Akk', en: 'point out' }),
          v('hindeuten', 'hin|deuten', 'deut', '顯示、暗示', { gov: 'auf +Akk', en: 'indicate, suggest' }),
        ],
      },
      {
        meaning: '忍受、接受；設法辦到',
        words: [
          v('hinnehmen', 'hin|nehmen', 'nehm', '忍受、無奈接受', { gov: '+Akk', en: 'accept, put up with' }),
          v('hinkriegen', 'hin|kriegen', 'krieg', '（口語）搞定、辦到', { gov: '+Akk', en: 'manage, pull off (informal)' }),
        ],
      },
    ],
    note: '常與 her-（朝說話者這邊來）相對：hingehen 是去那邊，herkommen 是來這邊。',
  },
];

export const PREFIX_MAP_WORDS: DeWord[] = [
  ...INSEPARABLE.flatMap((s) => [...s.examples.map((e) => e.word), ...(s.except ?? [])]),
  ...CONTRASTS.flatMap((c) => c.pairs.flat()),
  ...SEPARABLE.flatMap((chain) => chain.steps.flatMap((st) => st.words)),
];
