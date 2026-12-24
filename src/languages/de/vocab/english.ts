/**
 * English-German cognates (Germanic consonant shifts, Latin/Greek affixes,
 * shared prefixes) and German-English false friends (AG-DE-9).
 * Spec: docs/antigravity/AG-DE-9-from-english.md, docs/german-plan.md〈第 5 階段〉.
 */
import type { DeWord, Gender } from '../lexicon';

export interface SoundShift {
  id: string;
  /** English letter(s); leading '^' restricts match to word start (e.g. '^sl'). */
  en: string;
  /** German letter(s); leading '^' restricts match to word start (e.g. '^schl'). */
  de: string[];
  stars: 1 | 2 | 3;
  note?: string;
  words: DeWord[];
  except?: DeWord[];
}

export interface AffixMatch {
  id: string;
  kind: 'suffix' | 'prefix';
  en: string;
  de: string;
  gender?: Gender;
  stars: 1 | 2 | 3;
  note?: string;
  words: DeWord[];
}

export interface FalseFriend {
  id: string;
  word: DeWord;
  looksLike: string;
  looksLikeGloss: string;
  example: { sentence: string; pieces: string[]; gloss: string };
}

const n = (
  text: string,
  morph: string,
  gender: Gender,
  plural: string,
  root: string,
  gloss: string,
  en: string,
  extra: Partial<DeWord> = {},
): DeWord => ({ text, morph, pos: 'N', gender, plural, root, gloss, en, ...extra });

/** Foreign-suffix noun: keep morph unsplit and root as lowercase whole word (matching suffixes.ts). */
const fn = (
  text: string,
  gender: Gender,
  plural: string,
  gloss: string,
  en: string,
  extra: Partial<DeWord> = {},
): DeWord => ({ text, morph: text, pos: 'N', gender, plural, root: text.toLowerCase(), gloss, en, ...extra });

const v = (
  text: string,
  morph: string,
  root: string,
  gloss: string,
  en: string,
  extra: Partial<DeWord> = {},
): DeWord => ({ text, morph, pos: 'V', root, gloss, en, ...extra });

const a = (
  text: string,
  morph: string,
  root: string,
  gloss: string,
  en: string,
  extra: Partial<DeWord> = {},
): DeWord => ({ text, morph, pos: 'A', root, gloss, en, ...extra });

const adv = (
  text: string,
  morph: string,
  root: string,
  gloss: string,
  en: string,
  extra: Partial<DeWord> = {},
): DeWord => ({ text, morph, pos: 'Adv', root, gloss, en, ...extra });

// Shared entries reused across groups within this file.
const SPRECHEN = v('sprechen', 'sprechen', 'sprech', '說、交談', 'speak');
const TRINKEN = v('trinken', 'trinken', 'trink', '喝、飲用', 'drink');
const DENKEN = v('denken', 'denken', 'denk', '想、思考', 'think');
const DANKEN = v('danken', 'danken', 'dank', '感謝', 'thank', { gov: '+Dat' });
const BEKOMMEN = v('bekommen', 'be+kommen', 'komm', '收到、得到', 'receive', { aux: 'haben', gov: '+Akk' });
const FABRIK = fn('Fabrik', 'f', '-en', '工廠', 'factory');

export const SOUND_SHIFTS: SoundShift[] = [
  {
    id: 't-z-ss',
    en: 't',
    de: ['z', 'ss', 'ß', 'tz'],
    stars: 2,
    note: '第二次子音推移：字首與子音後變 z（ten → zehn、salt → Salz），短母音後常寫 ss 或 tz，長母音後寫 ß。st、tr、cht、nt 裡的 t 通常不變（stone → Stein）。',
    words: [
      n('Zeit', 'Zeit', 'f', '-en', 'zeit', '時間、時代', 'time'),
      n('Zahn', 'Zahn', 'm', '¨-e', 'zahn', '牙齒', 'tooth'),
      n('Salz', 'Salz', 'n', '-e', 'salz', '鹽', 'salt'),
      n('Herz', 'Herz', 'n', '-en', 'herz', '心臟、內心', 'heart'),
      n('Wasser', 'Wasser', 'n', 'ohne', 'wasser', '水', 'water'),
      v('essen', 'essen', 'ess', '吃', 'eat'),
      n('Fuß', 'Fuß', 'm', '¨-e', 'fuß', '腳、足', 'foot'),
      v('sitzen', 'sitzen', 'sitz', '坐著', 'sit'),
      n('Hitze', 'Hitze', 'f', 'ohne', 'hitz', '炎熱、高溫', 'heat'),
    ],
    except: [
      n('Stein', 'Stein', 'm', '-e', 'stein', '石頭（st 不變）', 'stone'),
      n('Stern', 'Stern', 'm', '-e', 'stern', '星星（st 不變）', 'star'),
      n('Nacht', 'Nacht', 'f', '¨-e', 'nacht', '夜晚（cht 不變）', 'night'),
      a('treu', 'treu', 'treu', '忠誠的（tr 不變）', 'true'),
      n('Winter', 'Winter', 'm', '-', 'winter', '冬天（nt 不變）', 'winter'),
    ],
  },
  {
    id: 'p-pf-ff',
    en: 'p',
    de: ['pf', 'ff', 'f'],
    stars: 2,
    note: '第二次子音推移：字首與部分子音後常變 pf，母音後變 ff，字尾或 l／r 後多為 f。但 sp- 開頭的 p 不變（speak → sprechen）。',
    words: [
      n('Apfel', 'Apfel', 'm', '¨-', 'apfel', '蘋果', 'apple'),
      n('Pfad', 'Pfad', 'm', '-e', 'pfad', '小徑、道路', 'path'),
      n('Tropfen', 'Tropfen', 'm', '-', 'tropf', '水滴、液滴', 'drop'),
      n('Schiff', 'Schiff', 'n', '-e', 'schiff', '船', 'ship'),
      a('offen', 'offen', 'offen', '開著的、坦率的', 'open'),
      v('hoffen', 'hoffen', 'hoff', '希望', 'hope'),
      n('Waffe', 'Waffe', 'f', '-n', 'waffe', '武器', 'weapon'),
      v('helfen', 'helfen', 'helf', '幫助', 'help', { gov: '+Dat' }),
      a('scharf', 'scharf', 'scharf', '鋒利的、辛辣的', 'sharp'),
    ],
    except: [
      SPRECHEN,
      v('springen', 'springen', 'spring', '跳躍（sp 不變）', 'jump, spring', { aux: 'sein' }),
      v('spinnen', 'spinnen', 'spinn', '紡紗；說胡話（sp 不變）', 'spin; be crazy'),
    ],
  },
  {
    id: 'k-ch',
    en: 'k',
    de: ['ch'],
    stars: 2,
    note: '母音後的 k 在標準德語推移為 ch（make → machen、book → Buch）。字首的 k 與子音後的 k 保留為 k（king → König、drink → trinken）。',
    words: [
      v('machen', 'machen', 'mach', '做、製造', 'make'),
      v('brechen', 'brechen', 'brech', '折斷、打破、違反', 'break', { aux: 'haben/sein' }),
      SPRECHEN,
      n('Buch', 'Buch', 'n', '¨-er', 'buch', '書', 'book'),
      n('Woche', 'Woche', 'f', '-n', 'woche', '星期、週', 'week'),
      n('Milch', 'Milch', 'f', 'ohne', 'milch', '牛奶', 'milk'),
      v('suchen', 'suchen', 'such', '尋找、搜尋', 'look for, seek'),
      v('wachen', 'wachen', 'wach', '守夜、醒著看守', 'be awake, keep watch（同源 wake）'),
    ],
    except: [
      n('König', 'König', 'm', '-e', 'könig', '國王（字首不變）', 'king'),
      TRINKEN,
      DENKEN,
      DANKEN,
      n('Werk', 'Werk', 'n', '-e', 'werk', '作品、工廠（rk 不變）', 'work'),
    ],
  },
  {
    id: 'd-t',
    en: 'd',
    de: ['t'],
    stars: 2,
    note: '日耳曼語原本的 d 在德語多推移成 t（day → Tag、good → gut）。但在 n 後面的 nd 通常維持不變（hand → Hand、land → Land）。',
    words: [
      n('Tag', 'Tag', 'm', '-e', 'tag', '一天、白天', 'day'),
      n('Tür', 'Tür', 'f', '-en', 'tür', '門', 'door'),
      n('Tochter', 'Tochter', 'f', '¨-', 'tochter', '女兒', 'daughter'),
      TRINKEN,
      a('tief', 'tief', 'tief', '深的', 'deep'),
      v('tun', 'tun', 'tu', '做', 'do'),
      n('Traum', 'Traum', 'm', '¨-e', 'traum', '夢、夢想', 'dream'),
      a('gut', 'gut', 'gut', '好的', 'good'),
      n('Brot', 'Brot', 'n', '-e', 'brot', '麵包', 'bread'),
      n('Bett', 'Bett', 'n', '-en', 'bett', '床', 'bed'),
    ],
    except: [
      n('Hand', 'Hand', 'f', '¨-e', 'hand', '手（nd 不變）', 'hand'),
      n('Land', 'Land', 'n', '¨-er', 'land', '國家、陸地（nd 不變）', 'country, land'),
      v('binden', 'binden', 'bind', '綁、繫、束縛', 'bind'),
      n('Wind', 'Wind', 'm', '-e', 'wind', '風（nd 不變）', 'wind'),
    ],
  },
  {
    id: 'th-d',
    en: 'th',
    de: ['d'],
    stars: 3,
    note: '古日耳曼語的摩擦音 th（þ）在德語穩定對應 d（thank → danken、brother → Bruder）。少數如 father／mother／weather 的 th 是英語後來在 -er 前才變出的，原本也是 d，所以德語對應 t。',
    words: [
      DANKEN,
      DENKEN,
      a('dick', 'dick', 'dick', '厚的、胖的', 'thick, fat'),
      a('dünn', 'dünn', 'dünn', '薄的、瘦的', 'thin'),
      n('Ding', 'Ding', 'n', '-e', 'ding', '東西、事物', 'thing'),
      n('Durst', 'Durst', 'm', 'ohne', 'durst', '口渴', 'thirst'),
      n('Bruder', 'Bruder', 'm', '¨-', 'bruder', '兄弟', 'brother'),
      n('Erde', 'Erde', 'f', 'ohne', 'erd', '地球、土地', 'earth'),
      n('Bad', 'Bad', 'n', '¨-er', 'bad', '浴室、沐浴', 'bath, bathroom'),
    ],
    except: [
      n('Vater', 'Vater', 'm', '¨-', 'vater', '父親（德語為 t）', 'father'),
      n('Mutter', 'Mutter', 'f', '¨-', 'mutter', '母親（德語為 t）', 'mother'),
      n('Wetter', 'Wetter', 'n', 'ohne', 'wetter', '天氣（德語為 t）', 'weather'),
    ],
  },
  {
    id: 'v-b',
    en: 'v',
    de: ['b'],
    stars: 2,
    note: '英文母音間與字尾的 v，很多在德語對應 b（give → geben、over → über）。但若英語 v 來自古日耳曼語的 f（如 oven、shovel），德語仍寫 f。',
    words: [
      v('geben', 'geben', 'geb', '給、給予', 'give'),
      v('haben', 'haben', 'hab', '有、擁有', 'have'),
      v('leben', 'leben', 'leb', '生活、活著', 'live'),
      v('lieben', 'lieben', 'lieb', '愛', 'love'),
      v('treiben', 'treiben', 'treib', '驅動、從事、漂浮', 'drive', { aux: 'haben/sein' }),
      n('Silber', 'Silber', 'n', 'ohne', 'silber', '銀', 'silver'),
      n('Grab', 'Grab', 'n', '¨-er', 'grab', '墳墓', 'grave'),
      n('Leber', 'Leber', 'f', '-n', 'leber', '肝臟', 'liver'),
      n('Taube', 'Taube', 'f', '-n', 'taube', '鴿子', 'dove, pigeon'),
      v('weben', 'weben', 'web', '編織', 'weave'),
    ],
    except: [
      n('Ofen', 'Ofen', 'm', '¨-', 'ofen', '烤箱、火爐（德語為 f）', 'oven'),
      n('Schaufel', 'Schaufel', 'f', '-n', 'schaufel', '鏟子（德語為 f）', 'shovel'),
      n('Hafen', 'Hafen', 'm', '¨-', 'hafen', '港口（德語為 f）', 'harbor, port（同源 haven）'),
    ],
  },
  {
    id: 'sl-schl',
    en: '^sl',
    de: ['^schl'],
    stars: 3,
    note: '日耳曼語字首 s 在 l、m、n、w 前，德語拼寫一律變成 sch（唸 /ʃ/）。',
    words: [
      v('schlafen', 'schlafen', 'schlaf', '睡覺', 'sleep'),
      v('schlagen', 'schlagen', 'schlag', '打、敲擊、擊敗', 'hit, beat（同源 slay）'),
      n('Schleim', 'Schleim', 'm', '-e', 'schleim', '黏液', 'slime'),
      n('Schlitz', 'Schlitz', 'm', '-e', 'schlitz', '細縫、開衩', 'slit'),
      v('schlüpfen', 'schlüpfen', 'schlüpf', '溜進、悄悄穿上', 'slip', { aux: 'sein' }),
      v('schlummern', 'schlummern', 'schlummer', '淺睡、沉睡', 'slumber'),
    ],
  },
  {
    id: 'sm-schm',
    en: '^sm',
    de: ['^schm'],
    stars: 3,
    words: [
      a('schmal', 'schmal', 'schmal', '狹窄的、修長的', 'narrow（同源 small）'),
      n('Schmied', 'Schmied', 'm', '-e', 'schmied', '鐵匠', 'smith'),
      v('schmieren', 'schmieren', 'schmier', '塗抹；賄賂', 'smear'),
      v('schmelzen', 'schmelzen', 'schmelz', '融化、熔化', 'melt（同源 smelt）', { aux: 'haben/sein' }),
      v('schmecken', 'schmecken', 'schmeck', '嚐起來、品嚐', 'taste（同源 smack）'),
      v('schmeißen', 'schmeißen', 'schmeiß', '狠狠丟出（口語）', 'throw, hurl（同源 smite）'),
    ],
  },
  {
    id: 'sn-schn',
    en: '^sn',
    de: ['^schn'],
    stars: 3,
    words: [
      n('Schnee', 'Schnee', 'm', 'ohne', 'schnee', '雪', 'snow'),
      n('Schnecke', 'Schnecke', 'f', '-n', 'schneck', '蝸牛', 'snail'),
      n('Schnauze', 'Schnauze', 'f', '-n', 'schnauz', '（動物的）口鼻部', 'snout'),
      v('schnappen', 'schnappen', 'schnapp', '猛然抓住、咬住', 'snap'),
      v('schnarchen', 'schnarchen', 'schnarch', '打呼、打鼾', 'snore'),
      v('schnüffeln', 'schnüffeln', 'schnüffel', '抽鼻子聞、到處窺探', 'sniff, snoop（同源 snuffle）'),
    ],
  },
  {
    id: 'sw-schw',
    en: '^sw',
    de: ['^schw'],
    stars: 3,
    note: '字首 sw- 幾乎都對應 schw-；少數詞如 sweet → süß 因歷史音變掉了 w。',
    words: [
      v('schwimmen', 'schwimmen', 'schwimm', '游泳', 'swim', { aux: 'haben/sein' }),
      n('Schwan', 'Schwan', 'm', '¨-e', 'schwan', '天鵝', 'swan'),
      v('schwören', 'schwören', 'schwör', '發誓', 'swear'),
      n('Schweiß', 'Schweiß', 'm', 'ohne', 'schweiß', '汗水', 'sweat'),
      n('Schwert', 'Schwert', 'n', '-er', 'schwert', '劍', 'sword'),
      v('schwingen', 'schwingen', 'schwing', '揮舞、擺動', 'swing'),
    ],
    except: [
      a('süß', 'süß', 'süß', '甜的、可愛的（歷史音變掉了 w）', 'sweet'),
    ],
  },
];

export const AFFIXES: AffixMatch[] = [
  // Latin / Greek suffixes
  {
    id: 'suffix-tion',
    kind: 'suffix',
    en: 'tion',
    de: 'tion',
    gender: 'f',
    stars: 3,
    note: '拉丁語源後綴，拼寫幾乎完全相同，一律是陰性 die，複數加 -en；德文重音落在 -tion 上。',
    words: [
      fn('Nation', 'f', '-en', '國家、民族', 'nation'),
      fn('Information', 'f', '-en', '資訊', 'information'),
      fn('Situation', 'f', '-en', '處境、情況', 'situation'),
      fn('Reaktion', 'f', '-en', '反應', 'reaction'),
      fn('Tradition', 'f', '-en', '傳統', 'tradition'),
      fn('Produktion', 'f', '-en', '生產、產量', 'production'),
    ],
  },
  {
    id: 'suffix-ity',
    kind: 'suffix',
    en: 'ity',
    de: 'tät',
    gender: 'f',
    stars: 3,
    note: '對應英文抽象名詞後綴 -ity，一律是陰性 die，複數加 -en，重音落在 -tät。',
    words: [
      fn('Universität', 'f', '-en', '大學', 'university'),
      fn('Qualität', 'f', '-en', '品質', 'quality'),
      fn('Realität', 'f', '-en', '現實', 'reality'),
      fn('Aktivität', 'f', '-en', '活動', 'activity'),
      fn('Identität', 'f', '-en', '身分、認同', 'identity'),
      fn('Priorität', 'f', '-en', '優先事項', 'priority'),
    ],
  },
  {
    id: 'suffix-ize',
    kind: 'suffix',
    en: 'ize',
    de: 'isieren',
    stars: 3,
    note: '英文 -ize（英式拼法 -ise）多對應德文 -isieren；所有 -ieren 動詞的完成式都不加 ge-。',
    words: [
      v('organisieren', 'organisieren', 'organisier', '組織、安排', 'organize'),
      v('kritisieren', 'kritisieren', 'kritisier', '批評', 'criticize'),
      v('realisieren', 'realisieren', 'realisier', '實現；（受英文影響）意識到', 'realize'),
      v('modernisieren', 'modernisieren', 'modernisier', '現代化改造', 'modernize'),
      v('stabilisieren', 'stabilisieren', 'stabilisier', '穩定、使穩固', 'stabilize'),
      v('normalisieren', 'normalisieren', 'normalisier', '使正常化', 'normalize'),
    ],
  },
  {
    id: 'suffix-ic',
    kind: 'suffix',
    en: 'ic',
    de: 'isch',
    stars: 3,
    note: '外來形容詞英文 -ic 在德語一律接 -isch；詞幹裡的 c 也多改寫為 k（electric → elektrisch）。',
    words: [
      a('elektrisch', 'elektrisch', 'elektrisch', '電力的、電動的', 'electric'),
      a('automatisch', 'automatisch', 'automatisch', '自動的', 'automatic'),
      a('demokratisch', 'demokratisch', 'demokratisch', '民主的', 'democratic'),
      a('dynamisch', 'dynamisch', 'dynamisch', '有活力的、動態的', 'dynamic'),
      a('fantastisch', 'fantastisch', 'fantastisch', '極好的、夢幻的', 'fantastic'),
      a('optimistisch', 'optimistisch', 'optimistisch', '樂觀的', 'optimistic'),
    ],
  },
  {
    id: 'suffix-ical',
    kind: 'suffix',
    en: 'ical',
    de: 'isch',
    stars: 3,
    note: '英文的 -ical 在德語同樣簡化為 -isch，不另外保留 -al。',
    words: [
      a('typisch', 'typisch', 'typ', '典型的', 'typical'),
      a('logisch', 'logisch', 'logisch', '符合邏輯的', 'logical'),
      a('praktisch', 'praktisch', 'praktisch', '實用的、實際的', 'practical'),
      a('politisch', 'politisch', 'politisch', '政治的', 'political'),
      a('historisch', 'historisch', 'historisch', '歷史的', 'historical'),
      a('kritisch', 'kritisch', 'kritisch', '批判性的、危急的', 'critical'),
    ],
  },
  {
    id: 'suffix-ism',
    kind: 'suffix',
    en: 'ism',
    de: 'ismus',
    gender: 'm',
    stars: 3,
    note: '表主義、制度或現象，一律是陽性 der；多無複數，有複數時改為 -ismen。',
    words: [
      fn('Tourismus', 'm', 'ohne', '觀光業', 'tourism'),
      fn('Optimismus', 'm', 'ohne', '樂觀', 'optimism'),
      fn('Kapitalismus', 'm', 'ohne', '資本主義', 'capitalism'),
      fn('Journalismus', 'm', 'ohne', '新聞業', 'journalism'),
      fn('Rassismus', 'm', 'ohne', '種族歧視', 'racism'),
      fn('Mechanismus', 'm', 'Mechanismen', '機制', 'mechanism'),
    ],
  },
  {
    id: 'suffix-ance',
    kind: 'suffix',
    en: 'ance',
    de: 'anz',
    gender: 'f',
    stars: 3,
    note: '外來後綴 -ance 在德語變成 -anz，一律是陰性 die（重音落在 -anz）。',
    words: [
      fn('Distanz', 'f', '-en', '距離', 'distance'),
      fn('Substanz', 'f', '-en', '物質；實質內容', 'substance'),
      fn('Akzeptanz', 'f', 'ohne', '接受度、認可', 'acceptance'),
      fn('Relevanz', 'f', 'ohne', '關聯性、重要性', 'relevance'),
      fn('Toleranz', 'f', '-en', '容忍、寬容', 'tolerance'),
      fn('Eleganz', 'f', 'ohne', '優雅、雅緻', 'elegance'),
    ],
  },
  {
    id: 'suffix-ence',
    kind: 'suffix',
    en: 'ence',
    de: 'enz',
    gender: 'f',
    stars: 3,
    note: '外來後綴 -ence 在德語變成 -enz，一律是陰性 die；注意 Konsequenz 與英文 consequence 不完全相同（見〈德英假朋友〉）。',
    words: [
      fn('Konferenz', 'f', '-en', '會議', 'conference'),
      fn('Kompetenz', 'f', '-en', '專業能力、權限', 'competence'),
      fn('Konsequenz', 'f', '-en', '後果；一貫性', 'consequence'),
      fn('Existenz', 'f', '-en', '存在、生計', 'existence'),
      fn('Differenz', 'f', '-en', '差異、差額', 'difference'),
      fn('Intelligenz', 'f', 'ohne', '智力、智慧', 'intelligence'),
    ],
  },
  {
    id: 'suffix-ive',
    kind: 'suffix',
    en: 'ive',
    de: 'iv',
    stars: 3,
    note: '形容詞後綴去掉字尾 e，原形重音常落在 -iv（讀長音 [iːf]），變格加詞尾時轉為 [iːv]。',
    words: [
      a('aktiv', 'aktiv', 'aktiv', '積極的、活躍的', 'active'),
      a('positiv', 'positiv', 'positiv', '正面的、積極的', 'positive'),
      a('negativ', 'negativ', 'negativ', '負面的、消極的', 'negative'),
      a('kreativ', 'kreativ', 'kreativ', '有創意的', 'creative'),
      a('effektiv', 'effektiv', 'effektiv', '有效的', 'effective'),
      a('intensiv', 'intensiv', 'intensiv', '密集的、強烈的', 'intensive'),
    ],
  },
  // Cognate prefixes
  {
    id: 'prefix-be',
    kind: 'prefix',
    en: 'be',
    de: 'be',
    stars: 2,
    note: '兩語言同源的不可分前綴，都常把名詞或不及物動詞變成及物動詞（befriend、beloved）。',
    words: [
      v('beginnen', 'be+ginnen', 'ginn', '開始', 'begin'),
      v('befreunden', 'be+freunden', 'freund', '結交朋友', 'befriend', { refl: true, gov: 'mit +Dat' }),
      a('beliebt', 'be+liebt', 'lieb', '受歡迎的、受喜愛的', 'popular（同源 beloved）'),
      v('bedecken', 'be+decken', 'deck', '覆蓋', 'cover（同源 bedeck）', { gov: '+Akk' }),
      v('besetzen', 'be+setzen', 'setz', '佔領、佔據；擔任職位', 'occupy; fill (a position)（同源 beset）'),
      v('belagern', 'be+lagern', 'lager', '圍攻、圍困', 'besiege（同源 beleaguer）', { gov: '+Akk' }),
    ],
  },
  {
    id: 'prefix-for',
    kind: 'prefix',
    en: 'for',
    de: 'ver',
    stars: 2,
    note: '兩語言都保留了不少帶有「離去、禁止、放棄」語感的古同源詞（forget／vergessen、forbid／verbieten）。',
    words: [
      v('vergessen', 'ver+gessen', 'gess', '忘記', 'forget', { gov: '+Akk' }),
      v('verbieten', 'ver+bieten', 'biet', '禁止', 'forbid', { gov: '+Dat +Akk' }),
      v('vergeben', 'ver+geben', 'geb', '原諒；分配或發放合約、名額', 'forgive', { gov: '+Dat' }),
      a('verloren', 'ver+loren', 'lier', '遺失的、迷失的', 'lost（同源 forlorn）'),
      v('verlassen', 'ver+lassen', 'lass', '離開、拋棄', 'leave, abandon（同源 forsake）'),
    ],
  },
  {
    id: 'prefix-with',
    kind: 'prefix',
    en: 'with',
    de: 'wider',
    stars: 2,
    note: '英文的 with- 在少數詞保留「反對、撤回」的古義（withstand、withdraw、withhold）；德語的 wider- 更能產（還有 widersprechen、widerlegen）。',
    words: [
      v('widerstehen', 'wider+stehen', 'steh', '抵抗、抗拒', 'resist, withstand', { gov: '+Dat' }),
      v('widerrufen', 'wider+rufen', 'ruf', '撤回、廢止（聲明或許可）', 'revoke, withdraw', { gov: '+Akk' }),
      n('Widerruf', 'Wider+ruf', 'm', '-e', 'ruf', '撤回、撤銷', 'revocation, withdrawal'),
      v('widersetzen', 'wider+setzen', 'setz', '抗拒、違抗', 'oppose, resist（同源 withstand）', { refl: true, gov: '+Dat' }),
    ],
  },
  {
    id: 'prefix-over',
    kind: 'prefix',
    en: 'over',
    de: 'über',
    stars: 3,
    note: '同樣包含「超過、過度、略過」的意思；德語不可分時重音在詞根（überSEHen）。',
    words: [
      v('übersehen', 'über+sehen', 'seh', '漏看、忽略、沒注意到', 'overlook', { gov: '+Akk' }),
      v('überlasten', 'über+lasten', 'last', '使過度負擔、超載', 'overload', { gov: '+Akk' }),
      v('überwinden', 'über+winden', 'wind', '克服、戰勝', 'overcome', { gov: '+Akk' }),
      v('überholen', 'über+holen', 'hol', '超車、超越；翻修', 'overtake', { gov: '+Akk' }),
      v('überziehen', 'über+ziehen', 'zieh', '透支帳戶；超時；包覆', 'overdraw'),
      v('überschätzen', 'über+schätzen', 'schätz', '高估', 'overestimate', { gov: '+Akk' }),
    ],
  },
  {
    id: 'prefix-under',
    kind: 'prefix',
    en: 'under',
    de: 'unter',
    stars: 3,
    note: '同樣有「低於、在下方、進行」等延伸義（underestimate／unterschätzen、undertake／unternehmen）。',
    words: [
      v('unterschätzen', 'unter+schätzen', 'schätz', '低估', 'underestimate', { gov: '+Akk' }),
      v('unterstreichen', 'unter+streichen', 'streich', '畫底線；強調', 'underline', { gov: '+Akk' }),
      v('unternehmen', 'unter+nehmen', 'nehm', '從事活動、採取行動', 'undertake'),
      v('untertreiben', 'unter+treiben', 'treib', '輕描淡寫、說得保守', 'understate'),
      v('untergraben', 'unter+graben', 'grab', '暗中破壞、削弱', 'undermine', { gov: '+Akk' }),
    ],
  },
  {
    id: 'prefix-out',
    kind: 'prefix',
    en: 'out',
    de: 'aus',
    stars: 2,
    note: '英文片語動詞常把 out 放在後面（go out → ausgehen），但名詞與少數動詞裡 out- 直接對應 Aus-／aus-。',
    words: [
      n('Ausbruch', 'Aus+bruch', 'm', '¨-e', 'brech', '爆發、越獄', 'outbreak'),
      n('Ausblick', 'Aus+blick', 'm', '-e', 'blick', '展望、景觀', 'view, outlook'),
      n('Ausgang', 'Aus+gang', 'm', '¨-e', 'geh', '出口、結果', 'exit; outcome'),
      n('Ausfluss', 'Aus+fluss', 'm', '¨-e', 'fließ', '流出、排出物', 'outflow'),
      n('Ausruf', 'Aus+ruf', 'm', '-e', 'ruf', '呼喊、驚嘆', 'exclamation（同源 outcry）'),
      v('auslagern', 'aus|lagern', 'lager', '外包、遷移存放', 'outsource', { gov: '+Akk' }),
    ],
  },
  {
    id: 'prefix-un',
    kind: 'prefix',
    en: 'un',
    de: 'un',
    stars: 3,
    note: '否定前綴兩語言同源且用法高度一致；德語 un- 還涵蓋不少英文用 in-／im- 的詞（如 unmöglich、unabhängig）。',
    words: [
      a('unglaublich', 'un+glaub+lich', 'glaub', '難以置信的', 'unbelievable'),
      a('unbekannt', 'un+be+kannt', 'kenn', '未知的、不認識的', 'unknown'),
      a('unsicher', 'un+sicher', 'sicher', '不確定的、不安全的', 'uncertain'),
      a('ungewöhnlich', 'un+ge+wöhn+lich', 'wöhn', '不尋常的、罕見的', 'unusual'),
      a('unglücklich', 'un+glück+lich', 'glück', '不幸的、不開心的', 'unhappy'),
      a('unwichtig', 'un+wichtig', 'wichtig', '不重要的', 'unimportant'),
    ],
  },
];

export const FALSE_FRIENDS: FalseFriend[] = [
  {
    id: 'bekommen',
    word: BEKOMMEN,
    looksLike: 'become',
    looksLikeGloss: '變成',
    example: {
      sentence: 'Ich habe gestern endlich die Zusage für die neue Wohnung bekommen.',
      pieces: ['bekommen'],
      gloss: '我昨天終於收到新公寓的核准通知了。',
    },
  },
  {
    id: 'gift',
    word: n('Gift', 'Gift', 'n', '-e', 'geb', '毒藥、毒素', 'poison'),
    looksLike: 'gift',
    looksLikeGloss: '禮物',
    example: {
      sentence: 'Auf dem Etikett steht, dass dieses Gift nur mit Handschuhen benutzt werden darf.',
      pieces: ['Gift'],
      gloss: '標籤上寫著這種毒物只能戴手套使用。',
    },
  },
  {
    id: 'eventuell',
    word: a('eventuell', 'eventuell', 'eventuell', '也許、可能', 'possibly'),
    looksLike: 'eventually',
    looksLikeGloss: '最終、終於',
    example: {
      sentence: 'Wir fahren eventuell erst am Samstagmorgen los, wenn das Wetter besser wird.',
      pieces: ['eventuell'],
      gloss: '如果天氣轉好，我們也許星期六早上才出發。',
    },
  },
  {
    id: 'aktuell',
    word: a('aktuell', 'aktuell', 'aktuell', '目前的、最新的', 'current'),
    looksLike: 'actual',
    looksLikeGloss: '實際的、真實的',
    example: {
      sentence: 'In der aktuellen Umfrage sprechen sich mehr Menschen für den Ausbau des Bahnnetzes aus.',
      pieces: ['aktuellen'],
      gloss: '在最新的民調裡，有更多人支持擴建鐵路網。',
    },
  },
  {
    id: 'sensibel',
    word: a('sensibel', 'sensibel', 'sensibel', '敏感的、易受傷的', 'sensitive'),
    looksLike: 'sensible',
    looksLikeGloss: '明智的、理智的',
    example: {
      sentence: 'Bei Kritik reagiert er sehr sensibel, auch wenn sie freundlich gemeint ist.',
      pieces: ['sensibel'],
      gloss: '面對批評時他非常敏感，即使對方是出於善意。',
    },
  },
  {
    id: 'rente',
    word: n('Rente', 'Rente', 'f', '-n', 'rente', '退休金、養老金', 'pension'),
    looksLike: 'rent',
    looksLikeGloss: '房租',
    example: {
      sentence: 'Nach vierzig Arbeitsjahren geht mein Onkel im Sommer endlich in Rente.',
      pieces: ['Rente'],
      gloss: '工作了四十年後，我叔叔今年夏天終於要退休領退休金了。',
    },
  },
  {
    id: 'spenden',
    word: v('spenden', 'spenden', 'spend', '捐贈、捐出', 'donate', { gov: '+Akk' }),
    looksLike: 'spend',
    looksLikeGloss: '花費（時間、金錢）',
    example: {
      sentence: 'Viele Nachbarn haben nach dem Hochwasser warme Kleidung und Geld gespendet.',
      pieces: ['gespendet'],
      gloss: '洪水過後，很多鄰居捐出了保暖衣物和金錢。',
    },
  },
  {
    id: 'konsequent',
    word: a('konsequent', 'konsequent', 'konsequent', '貫徹始終的、始終如一的', 'consistent'),
    looksLike: 'consequent',
    looksLikeGloss: '隨之而來的、結果的',
    example: {
      sentence: 'Wer eine Sprache konsequent jeden Tag übt, merkt schon nach wenigen Monaten Fortschritte.',
      pieces: ['konsequent'],
      gloss: '只要每天持之以恆地練習一門語言，幾個月後就能感覺到進步。',
    },
  },
  {
    id: 'chef',
    word: n('Chef', 'Chef', 'm', '-s', 'chef', '上司、老闆、主管', 'boss'),
    looksLike: 'chef',
    looksLikeGloss: '主廚',
    example: {
      sentence: 'Unser neuer Chef legt großen Wert auf kurze und klare Besprechungen.',
      pieces: ['Chef'],
      gloss: '我們的新主管非常重視簡短而明確的會議。',
    },
  },
  {
    id: 'handy',
    word: n('Handy', 'Handy', 'n', '-s', 'handy', '手機', 'mobile phone'),
    looksLike: 'handy',
    looksLikeGloss: '便利的、順手的',
    example: {
      sentence: 'Bitte schalten Sie während der Vorlesung Ihr Handy auf lautlos.',
      pieces: ['Handy'],
      gloss: '請在課堂期間把手機調成靜音。',
    },
  },
  {
    id: 'also',
    word: adv('also', 'also', 'also', '所以、因此；那麼', 'therefore'),
    looksLike: 'also',
    looksLikeGloss: '也、同樣',
    example: {
      sentence: 'Der letzte Bus ist schon weg, also gehen wir das kurze Stück zu Fuß.',
      pieces: ['also'],
      gloss: '末班公車已經開走了，所以我們就走路回去那小段路。',
    },
  },
  {
    id: 'bald',
    word: adv('bald', 'bald', 'bald', '很快、不久之後', 'soon'),
    looksLike: 'bald',
    looksLikeGloss: '禿頭的',
    example: {
      sentence: 'Die Bauarbeiten auf der Hauptstraße sollen bald abgeschlossen sein.',
      pieces: ['bald'],
      gloss: '主幹道上的施工據說很快就會完工。',
    },
  },
  {
    id: 'fabrik',
    word: FABRIK,
    looksLike: 'fabric',
    looksLikeGloss: '布料、織物',
    example: {
      sentence: 'In dieser alten Fabrik werden heute Fahrräder statt Textilien hergestellt.',
      pieces: ['Fabrik'],
      gloss: '這座老工廠現在生產腳踏車，而不是紡織品。',
    },
  },
  {
    id: 'hose',
    word: n('Hose', 'Hose', 'f', '-n', 'hose', '褲子', 'trousers'),
    looksLike: 'hose',
    looksLikeGloss: '軟管、水管',
    example: {
      sentence: 'Für die Wanderung habe ich eine leichte Hose eingepackt, die schnell trocknet.',
      pieces: ['Hose'],
      gloss: '為了這趟健行，我帶了一條快乾的輕便長褲。',
    },
  },
  {
    id: 'mist',
    word: n('Mist', 'Mist', 'm', 'ohne', 'mist', '垃圾、胡扯；糞肥（口語嘆詞：該死）', 'rubbish'),
    looksLike: 'mist',
    looksLikeGloss: '薄霧',
    example: {
      sentence: 'Red keinen Mist, wir haben den Termin gemeinsam schriftlich bestätigt.',
      pieces: ['Mist'],
      gloss: '別胡說了，我們明明一起用書面確認過這個預約時間。',
    },
  },
  {
    id: 'rat',
    word: n('Rat', 'Rat', 'm', 'Ratschläge', 'rat', '建議、忠告；議會', 'advice'),
    looksLike: 'rat',
    looksLikeGloss: '老鼠',
    example: {
      sentence: 'Vor der Vertragsunterzeichnung habe ich mir noch den Rat einer Anwältin eingeholt.',
      pieces: ['Rat'],
      gloss: '在簽約之前，我又先徵詢了一位律師的建議。',
    },
  },
  {
    id: 'brav',
    word: a('brav', 'brav', 'brav', '乖的、聽話的', 'well behaved'),
    looksLike: 'brave',
    looksLikeGloss: '勇敢的',
    example: {
      sentence: 'Der Hund blieb während des ganzen Besuchs beim Tierarzt erstaunlich brav.',
      pieces: ['brav'],
      gloss: '整趟看獸醫的過程中，這隻狗意外地非常乖巧聽話。',
    },
  },
];

function dedupeWords(words: DeWord[]): DeWord[] {
  const seen = new Set<string>();
  const out: DeWord[] = [];
  for (const w of words) {
    const key = `${w.pos} ${w.refl ? 'sich ' : ''}${w.morph}${w.hom ? ` ${w.hom}` : ''}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(w);
    }
  }
  return out;
}

export const ENGLISH_WORDS: DeWord[] = dedupeWords([
  ...SOUND_SHIFTS.flatMap((s) => [...s.words, ...(s.except ?? [])]),
  ...AFFIXES.flatMap((af) => af.words),
  ...FALSE_FRIENDS.map((f) => f.word),
]);
