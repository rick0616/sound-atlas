/**
 * Sino-Korean readings next to Middle Chinese and other Sinoxenic / Chinese
 * readings. Middle Chinese uses Baxter's (1992) ASCII transcription
 * (X = 上聲, H = 去聲, ' = 影母 glottal stop); every row links to Wiktionary
 * and 韻典網 so readers can check it against other reconstructions.
 */
export interface SinoRow {
  /** Traditional character. */
  ch: string;
  gloss: string;
  /** Baxter transcription. */
  mc: string;
  /** Korean reading; "륙/육" = original / after 두음 법칙. */
  ko: string;
  /** Japanese on'yomi, 吳音/漢音 where they differ. */
  ja: string;
  /** Taiwanese Hokkien literary (文讀) reading, Tâi-lô. */
  nan: string;
  /** MOE 臺灣台語常用詞辭典 audio file id (without .mp3), when available. */
  nanAudio?: string;
  /** Mandarin pinyin. */
  cmn: string;
  /** Cantonese Jyutping. */
  yue: string;
  /** Feature ids this row illustrates (see SINO_FEATURES). */
  tags: string[];
}

export const SINO_ROWS: SinoRow[] = [
  { ch: '一', gloss: '一', mc: "'jit", ko: '일', ja: 'ichi', nan: 'it', nanAudio: '2(1)', cmn: 'yī', yue: 'jat1', tags: ['t'] },
  { ch: '七', gloss: '七', mc: 'tshit', ko: '칠', ja: 'shichi', nan: 'tshit', nanAudio: '40(1)', cmn: 'qī', yue: 'cat1', tags: ['t'] },
  { ch: '八', gloss: '八', mc: 'peat', ko: '팔', ja: 'hachi', nan: 'pat', nanAudio: '48(1)', cmn: 'bā', yue: 'baat3', tags: ['t'] },
  { ch: '月', gloss: '月', mc: 'ngjwot', ko: '월', ja: 'gatsu/getsu', nan: 'gua̍t', nanAudio: '802(1)', cmn: 'yuè', yue: 'jyut6', tags: ['t', 'ng'] },
  { ch: '佛', gloss: '佛', mc: 'bjut', ko: '불', ja: 'butsu', nan: 'hu̍t', nanAudio: '2864(1)', cmn: 'fó', yue: 'fat6', tags: ['t', 'f'] },
  { ch: '物', gloss: '物', mc: 'mjut', ko: '물', ja: 'motsu/butsu', nan: 'bu̍t', nanAudio: '4326(1)', cmn: 'wù', yue: 'mat6', tags: ['t', 'm'] },
  { ch: '十', gloss: '十', mc: 'dzyip', ko: '십', ja: 'jū', nan: 'si̍p', nanAudio: '55(1)', cmn: 'shí', yue: 'sap6', tags: ['p'] },
  { ch: '法', gloss: '法', mc: 'pjop', ko: '법', ja: 'hō', nan: 'huat', nanAudio: '4263(1)', cmn: 'fǎ', yue: 'faat3', tags: ['p', 'f'] },
  { ch: '業', gloss: '業', mc: 'ngjaep', ko: '업', ja: 'gō/gyō', nan: 'gia̍p', nanAudio: '9574(1)', cmn: 'yè', yue: 'jip6', tags: ['p', 'ng'] },
  { ch: '學', gloss: '學', mc: 'haewk', ko: '학', ja: 'gaku', nan: 'ha̍k', nanAudio: '11608(1)', cmn: 'xué', yue: 'hok6', tags: ['k', 'velar'] },
  { ch: '國', gloss: '國', mc: 'kwok', ko: '국', ja: 'koku', nan: 'kok', nanAudio: '7071(1)', cmn: 'guó', yue: 'gwok3', tags: ['k'] },
  { ch: '六', gloss: '六', mc: 'ljuwk', ko: '륙/육', ja: 'roku', nan: 'lio̍k', nanAudio: '579(1)', cmn: 'liù', yue: 'luk6', tags: ['k', 'l'] },
  { ch: '歷', gloss: '歷', mc: 'lek', ko: '력/역', ja: 'reki', nan: 'li̍k', nanAudio: '53(1)', cmn: 'lì', yue: 'lik6', tags: ['k', 'l'] },
  { ch: '三', gloss: '三', mc: 'sam', ko: '삼', ja: 'san', nan: 'sam', nanAudio: '162(1)', cmn: 'sān', yue: 'saam1', tags: ['nasal'] },
  { ch: '心', gloss: '心', mc: 'sim', ko: '심', ja: 'shin', nan: 'sim', nanAudio: '792(1)', cmn: 'xīn', yue: 'sam1', tags: ['nasal'] },
  { ch: '南', gloss: '南', mc: 'nom', ko: '남', ja: 'nan', nan: 'lâm', nanAudio: '4701(1)', cmn: 'nán', yue: 'naam4', tags: ['nasal'] },
  { ch: '金', gloss: '金', mc: 'kim', ko: '금', ja: 'kon/kin', nan: 'kim', nanAudio: '4490(1)', cmn: 'jīn', yue: 'gam1', tags: ['nasal', 'velar'] },
  { ch: '東', gloss: '東', mc: 'tuwng', ko: '동', ja: 'tō', nan: 'tong', nanAudio: '4188(1)', cmn: 'dōng', yue: 'dung1', tags: ['nasal'] },
  { ch: '京', gloss: '京', mc: 'kjaeng', ko: '경', ja: 'kyō/kei', nan: 'king', nanAudio: '9810(1)', cmn: 'jīng', yue: 'ging1', tags: ['velar'] },
  { ch: '江', gloss: '江', mc: 'kaewng', ko: '강', ja: 'kō', nan: 'kang', nanAudio: '2583(1)', cmn: 'jiāng', yue: 'gong1', tags: ['velar'] },
  { ch: '家', gloss: '家', mc: 'kae', ko: '가', ja: 'ke/ka', nan: 'ka', nanAudio: '5879(1)', cmn: 'jiā', yue: 'gaa1', tags: ['velar'] },
  { ch: '我', gloss: '我', mc: 'ngaX', ko: '아', ja: 'ga', nan: 'ngóo', nanAudio: '3140(1)', cmn: 'wǒ', yue: 'ngo5', tags: ['ng'] },
  { ch: '五', gloss: '五', mc: 'nguX', ko: '오', ja: 'go', nan: 'ngóo', nanAudio: '566(1)', cmn: 'wǔ', yue: 'ng5', tags: ['ng'] },
  { ch: '牛', gloss: '牛', mc: 'ngjuw', ko: '우', ja: 'gyū', nan: 'giû', cmn: 'niú', yue: 'ngau4', tags: ['ng'] },
  { ch: '人', gloss: '人', mc: 'nyin', ko: '인', ja: 'nin/jin', nan: 'jîn', nanAudio: '45(1)', cmn: 'rén', yue: 'jan4', tags: ['ny'] },
  { ch: '日', gloss: '日', mc: 'nyit', ko: '일', ja: 'nichi/jitsu', nan: 'ji̍t', nanAudio: '801(1)', cmn: 'rì', yue: 'jat6', tags: ['ny', 't'] },
  { ch: '來', gloss: '來', mc: 'loj', ko: '래/내', ja: 'rai', nan: 'lâi', nanAudio: '3529(1)', cmn: 'lái', yue: 'loi4', tags: ['l'] },
  { ch: '李', gloss: '李', mc: 'liX', ko: '리/이', ja: 'ri', nan: 'lí', nanAudio: '3217(1)', cmn: 'lǐ', yue: 'lei5', tags: ['l'] },
  { ch: '女', gloss: '女', mc: 'nrjoX', ko: '녀/여', ja: 'nyo/jo', nan: 'lú', nanAudio: '190(1)', cmn: 'nǚ', yue: 'neoi5', tags: ['l'] },
  { ch: '年', gloss: '年', mc: 'nen', ko: '년/연', ja: 'nen', nan: 'liân', nanAudio: '2287(1)', cmn: 'nián', yue: 'nin4', tags: ['l'] },
  { ch: '大', gloss: '大', mc: 'dajH', ko: '대', ja: 'dai/tai', nan: 'tāi', nanAudio: '187(1)', cmn: 'dà', yue: 'daai6', tags: ['voiced'] },
  { ch: '天', gloss: '天', mc: 'then', ko: '천', ja: 'ten', nan: 'thian', nanAudio: '783(1)', cmn: 'tiān', yue: 'tin1', tags: ['voiced'] },
  { ch: '漢', gloss: '漢', mc: 'xanH', ko: '한', ja: 'kan', nan: 'hàn', nanAudio: '10609(1)', cmn: 'hàn', yue: 'hon3', tags: ['velar'] },
  { ch: '文', gloss: '文', mc: 'mjun', ko: '문', ja: 'mon/bun', nan: 'bûn', nanAudio: '796(1)', cmn: 'wén', yue: 'man4', tags: ['m'] },
  { ch: '萬', gloss: '萬', mc: 'mjonH', ko: '만', ja: 'man/ban', nan: 'bān', nanAudio: '9861(1)', cmn: 'wàn', yue: 'maan6', tags: ['m'] },
];

export interface SinoFeature {
  id: string;
  title: string;
  body: string;
}

export const SINO_FEATURES: SinoFeature[] = [
  {
    id: 't',
    title: '入聲 -t → ㄹ',
    body:
      '中古漢語的 -t 韻尾在韓語一律變成 ㄹ：一 일、七 칠、八 팔、月 월、佛 불。台語、粵語還是 -t，華語已經消失。為什麼是 ㄹ？一個常見的解釋是：韓國借入漢字音時所依據的北方漢語，-t 已經弱化成類似 -r 的音。15 世紀《東國正韻》嫌 ㄹ 不像入聲，硬是寫成 ㄹ＋ㆆ（ㅭ），叫「以影補來」。',
  },
  {
    id: 'p',
    title: '入聲 -p 保留為 ㅂ',
    body: '十 십、法 법、業 업、入 입。台語、粵語也還有 -p，華語已經沒有了。日語變成 -fu → -u（十 jifu → jū、法 hofu → hō）。',
  },
  {
    id: 'k',
    title: '入聲 -k 保留為 ㄱ',
    body: '學 학、國 국、六 륙、歷 력。日語在 -k 後面補母音：gaku、koku、roku、reki。',
  },
  {
    id: 'nasal',
    title: '鼻音韻尾 -m -n -ŋ 全部保留',
    body: '三 삼 vs 山 산、心 심 vs 新 신、金 금 vs 斤 근：韓語、台語、粵語都分 -m 和 -n，華語已經把 -m 併進 -n（三 sān＝山 shān 的韻母）。',
  },
  {
    id: 'velar',
    title: 'ㄱ ㅎ 沒有顎化',
    body: '華語的 j q x 很多來自 g k h 在 i/ü 前面顎化：京 jīng、金 jīn、江 jiāng、家 jiā、學 xué。韓語借入時還沒顎化，所以是 경、금、강、가、학，比華語更接近中古音。中古的曉母 x-、匣母 h- 都變成 ㅎ（漢 한、學 학）。',
  },
  {
    id: 'ng',
    title: '疑母 ŋ- 消失',
    body: '中古漢語有 ŋ- 開頭的字（疑母）：我 ngaX、五 nguX、牛 ngjuw、月 ngjwot、業 ngjaep。韓語在詞首不能發 [ŋ]，所以直接脫落：아、오、우、월、업。粵語（ngo5、ng5、ngau4）和台語文讀（ngóo、giû、gia̍p）保留得比較多。',
  },
  {
    id: 'ny',
    title: '日母 → ㅿ → ∅',
    body: '日母（大約 ny-）在 15 世紀寫成 ㅿ（人 \u1140\u1175\u11AB、日 \u1140\u1175\u11AF），ㅿ 消失後就成了不發音的 ㅇ：人 인、日 일、二 이、肉 육。日語吳音是 n-（nin、nichi），漢音是 j-（jin、jitsu），華語是 r-。',
  },
  {
    id: 'l',
    title: '來母 l-、泥母 n- 與頭音法則',
    body: '來母 l- → ㄹ（來 래、李 리、六 륙、歷 력），泥母 n- → ㄴ（女 녀、年 년）。但韓語固有詞詞首不出現 ㄹ，[i]/[j] 前也不能有 ㄴ，所以南韓拼寫套用頭音法則：래 → 내、리 → 이、녀 → 여；北韓照本音寫。',
  },
  {
    id: 'voiced',
    title: '全濁聲母清化、送氣不穩定',
    body: '中古漢語有一套濁音 b- d- g- dz-（全濁），韓語沒有對應，全部變成平音：大 dajH → 대、同 duwng → 동。次清（送氣）的字多半對應 ㅊ ㅌ ㅍ ㅋ（天 then → 천、七 tshit → 칠），但例外很多：八 peat 是不送氣的幫母，韓語卻是 팔。',
  },
  {
    id: 'f',
    title: '沒有 f：唇齒音回到 ㅂ ㅍ',
    body: '華語、粵語、台語文讀的 f-/h- 很多來自中古的雙唇音（非敷奉母）：法 fǎ、佛 fó、風 fēng、分 fēn。韓語沒有 f，這些字是 ㅂ ㅍ：법、불、풍、분，看起來反而更接近更早的唇音。',
  },
  {
    id: 'm',
    title: '微母 m- 保留',
    body: '文 mjun、物 mjut、萬 mjonH、武 mjuX：華語變成 w-（wén、wù、wàn），台語變成 b-（bûn、bu̍t、bān），韓語和粵語保留 m-：문、물、만、무。',
  },
];

/** The 23 initials of 訓民正音 and the Middle Chinese initial (字母) each example character belongs to. */
export const HUNMIN_INITIALS: { place: string; rows: [jamo: string, example: string, initial: string, cls: string][] }[] = [
  { place: '牙音（軟顎）', rows: [['ㄱ', '君', '見', '全清'], ['ㅋ', '快', '溪', '次清'], ['ㄲ', '虯', '群', '全濁'], ['ㆁ', '業', '疑', '不清不濁']] },
  { place: '舌音（舌尖）', rows: [['ㄷ', '斗', '端', '全清'], ['ㅌ', '呑', '透', '次清'], ['ㄸ', '覃', '定', '全濁'], ['ㄴ', '那', '泥', '不清不濁']] },
  { place: '脣音（雙唇）', rows: [['ㅂ', '彆', '幫', '全清'], ['ㅍ', '漂', '滂', '次清'], ['ㅃ', '步', '並', '全濁'], ['ㅁ', '彌', '明', '不清不濁']] },
  { place: '齒音（齒齦塞擦／擦）', rows: [['ㅈ', '卽', '精', '全清'], ['ㅊ', '侵', '清', '次清'], ['ㅉ', '慈', '從', '全濁'], ['ㅅ', '戌', '心', '全清'], ['ㅆ', '邪', '邪', '全濁']] },
  { place: '喉音', rows: [['ㆆ', '挹', '影', '全清'], ['ㅎ', '虛', '曉', '次清'], ['ㆅ', '洪', '匣', '全濁'], ['ㅇ', '欲', '以（喻）', '不清不濁']] },
  { place: '半舌音', rows: [['ㄹ', '閭', '來', '不清不濁']] },
  { place: '半齒音', rows: [['ㅿ', '穰', '日', '不清不濁']] },
];

/** Characters with several Korean readings that mirror several Middle Chinese readings. */
export const MULTI_READINGS: { ch: string; readings: [ko: string, mc: string, sense: string, example: string][] }[] = [
  { ch: '樂', readings: [['악', 'ngaewk', '音樂', '음악'], ['락', 'lak', '快樂', '쾌락'], ['요', 'ngaewH', '喜好', '요산요수']] },
  { ch: '惡', readings: [['악', "'ak", '惡（壞）', '악인'], ['오', "'uH", '厭惡', '증오']] },
  { ch: '行', readings: [['행', 'haeng', '行走', '행동'], ['항', 'hang', '行列（輩分）', '항렬']] },
  { ch: '度', readings: [['도', 'duH', '程度', '정도'], ['탁', 'dak', '揣度', '촌탁']] },
  { ch: '復', readings: [['복', 'bjuwk', '恢復', '회복'], ['부', 'bjuwH', '再、又', '부활']] },
];
