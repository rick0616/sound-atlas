import type { Letter, LetterExampleSet, LetterGroup, LetterTable, WordEntry } from '../../core/types';
import { MINIMAL_SETS, WORDS, type JaWord, JA_WORDS } from './words';

const toKatakana = (s: string) => s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));

type RowSpec = [glyph: string, roman: string, ipa: string, note?: string, related?: string[], parts?: string[]];

const mkKana = ([glyph, roman, ipa, note, related, parts]: RowSpec, katakana = false): Letter => {
  const g = katakana ? toKatakana(glyph) : glyph;
  return {
    id: g,
    glyph: g,
    name: katakana ? glyph : toKatakana(glyph),
    roman,
    ipa,
    ...(note ? { note } : {}),
    ...(related ? { related } : {}),
    ...(parts ? { parts } : {}),
  };
};

const N_LETTER: Letter = {
  id: 'ん',
  glyph: 'ん',
  name: 'ン',
  roman: 'n',
  ipa: 'ɴ ~ m ~ n ~ ŋ',
  note: '撥音，單獨佔一拍。實際發音會隨後面連接的子音改變：[m]、[n]、[ŋ]、詞尾 [ɴ] 或鼻化母音。',
  related: ['っ', 'ー'],
};

const HIRA_SPECS: RowSpec[] = [
  ['あ', 'a', 'a', '張大嘴的「阿」。'],
  ['い', 'i', 'i', '接近中文「衣」。'],
  ['う', 'u', 'ɯ', '不圓唇的「烏」，嘴唇放鬆、不用往前噘圓。'],
  ['え', 'e', 'e', '接近「欸」，嘴型偏扁。'],
  ['お', 'o', 'o', '圓唇的「喔」。', ['を']],
  ['か', 'ka', 'ka', undefined, ['が']],
  ['き', 'ki', 'kʲi', undefined, ['ぎ']],
  ['く', 'ku', 'kɯ', undefined, ['ぐ']],
  ['け', 'ke', 'ke', undefined, ['げ']],
  ['こ', 'ko', 'ko', undefined, ['ご']],
  ['さ', 'sa', 'sa', undefined, ['ざ']],
  ['し', 'shi', 'ɕi', '近注音「ㄒ」（舌面音），不是英文的 si。', ['じ']],
  ['す', 'su', 'sɯ', '母音輕且不圓唇，在詞尾（如「です」）常無聲化，聽起來像只剩 s。', ['ず']],
  ['せ', 'se', 'se', undefined, ['ぜ']],
  ['そ', 'so', 'so', undefined, ['ぞ']],
  ['た', 'ta', 'ta', undefined, ['だ']],
  ['ち', 'chi', 'tɕi', '介於注音「ㄐ」和「ㄑ」之間（詞首略送氣、詞中偏「ㄐ」），不是英文的 ti。', ['ぢ']],
  ['つ', 'tsu', 'tsɯ', '近注音「ㄘ」，先用舌尖頂住上排牙齒後方再輕輕送出氣流。', ['づ']],
  ['て', 'te', 'te', undefined, ['で']],
  ['と', 'to', 'to', undefined, ['ど']],
  ['な', 'na', 'na'],
  ['に', 'ni', 'ɲi'],
  ['ぬ', 'nu', 'nɯ'],
  ['ね', 'ne', 'ne'],
  ['の', 'no', 'no'],
  ['は', 'ha', 'ha', '單字裡唸 ha；但作主題助詞「は」時唸作「わ」（wa）。', ['ば', 'ぱ']],
  ['ひ', 'hi', 'çi', '舌面抬高吹氣，比一般 h 更接近英文 huge 開頭的音 [ç]。', ['び', 'ぴ']],
  ['ふ', 'fu', 'ɸɯ', '是雙唇吹氣 [ɸ]，不是上排牙齒咬下唇的 f。', ['ぶ', 'ぷ']],
  ['へ', 'he', 'he', '單字裡唸 he；但作方向助詞「へ」時唸作「え」（e）。', ['べ', 'ぺ']],
  ['ほ', 'ho', 'ho', undefined, ['ぼ', 'ぽ']],
  ['ま', 'ma', 'ma'],
  ['み', 'mi', 'mʲi'],
  ['む', 'mu', 'mɯ'],
  ['め', 'me', 'me'],
  ['も', 'mo', 'mo'],
  ['や', 'ya', 'ja'],
  ['ゆ', 'yu', 'jɯ'],
  ['よ', 'yo', 'jo'],
  ['ら', 'ra', 'ɾa', 'ら行是閃音 [ɾ]，舌尖輕彈一下上顎，介於中文「ㄌ」和「ㄉ」之間（不是捲舌的英文 r）。'],
  ['り', 'ri', 'ɾʲi', 'ら行閃音 [ɾʲ]，介於 l 和 d 之間。'],
  ['る', 'ru', 'ɾɯ', 'ら行閃音 [ɾ]，介於 l 和 d 之間。'],
  ['れ', 're', 'ɾe', 'ら行閃音 [ɾ]，介於 l 和 d 之間。'],
  ['ろ', 'ro', 'ɾo', 'ら行閃音 [ɾ]，介於 l 和 d 之間。'],
  ['わ', 'wa', 'ɰa'],
  ['を', 'wo', 'o', '幾乎只作受詞助詞使用，現代日語實際唸法同「お」[o]。', ['お']],
];

const HIRAGANA: Letter[] = [...HIRA_SPECS.map((s) => mkKana(s, false)), N_LETTER];

const KATA_NOTES: Record<string, string> = {
  シ: '近注音「ㄒ」，不是 si。寫法兩點由上往下、末筆由下往上挑，注意別與「ツ」混淆。',
  ツ: '近注音「ㄘ」。寫法兩點由左往右、末筆由上往下撇，注意別與「シ」混淆。',
  ソ: '一點一撇由上往下，角度較直，注意別與「ン」混淆。',
  フ: '雙唇吹氣，不是 f。外來語常加小母音寫成「ファ・フィ・フェ・フォ」。',
  ヲ: '極少出現於一般外來語，主要見於特定詞彙（如「ヲタク」）。',
  ン: '發音同平假名「ん」，隨後方子音同化。寫法一點一提由下往上，角度較平，別與「ソ」混淆。',
};

const KATA_EXTRA_RELATED: Record<string, string[]> = {
  シ: ['し', 'ツ'],
  ツ: ['つ', 'シ'],
  ソ: ['そ', 'ン'],
  ン: ['ん', 'ソ'],
};

const KATAKANA: Letter[] = [
  ...HIRA_SPECS.map(([g, roman, ipa]) => {
    const kg = toKatakana(g);
    return mkKana([g, roman, ipa, KATA_NOTES[kg], KATA_EXTRA_RELATED[kg] ?? [g]], true);
  }),
  {
    id: 'ン',
    glyph: 'ン',
    name: 'ん',
    roman: 'n',
    ipa: 'ɴ ~ m ~ n ~ ŋ',
    note: KATA_NOTES['ン'],
    related: KATA_EXTRA_RELATED['ン'],
  },
];

const DAKUON_SPECS: RowSpec[] = [
  ['が', 'ga', 'ɡa ~ ŋa', '詞中的 が行 傳統上唸鼻濁音 [ŋ]（NHK 式），現代年輕人多唸 [g]。', ['か']],
  ['ぎ', 'gi', 'ɡʲi ~ ŋʲi', '詞中傳統上可唸鼻濁音 [ŋʲi]，年輕人多唸 [ɡʲi]。', ['き']],
  ['ぐ', 'gu', 'ɡɯ ~ ŋɯ', '詞中傳統上可唸鼻濁音 [ŋɯ]，年輕人多唸 [ɡɯ]。', ['く']],
  ['げ', 'ge', 'ɡe ~ ŋe', '詞中傳統上可唸鼻濁音 [ŋe]，年輕人多唸 [ɡe]。', ['け']],
  ['ご', 'go', 'ɡo ~ ŋo', '詞中傳統上可唸鼻濁音 [ŋo]，年輕人多唸 [ɡo]。', ['こ']],
  ['ざ', 'za', 'dza ~ za', undefined, ['さ']],
  ['じ', 'ji', 'dʑi', '與「ぢ」同音，近注音「ㄐ」的濁音（聲帶振動）。', ['し', 'ぢ']],
  ['ず', 'zu', 'dzɯ ~ zɯ', undefined, ['す', 'づ']],
  ['ぜ', 'ze', 'dze ~ ze', undefined, ['せ']],
  ['ぞ', 'zo', 'dzo ~ zo', undefined, ['そ']],
  ['だ', 'da', 'da', undefined, ['た']],
  ['ぢ', 'ji', 'dʑi', '現代東京話讀音與「じ」相同，主要出現在連濁（如「鼻血 はなぢ」）。', ['ち', 'じ']],
  ['づ', 'zu', 'dzɯ ~ zɯ', '現代東京話讀音與「ず」相同，常見於連濁或同音疊寫（如「続く つづく」）。', ['つ', 'ず']],
  ['で', 'de', 'de', undefined, ['て']],
  ['ど', 'do', 'do', undefined, ['と']],
  ['ば', 'ba', 'ba', undefined, ['は', 'ぱ']],
  ['び', 'bi', 'bʲi', undefined, ['ひ', 'ぴ']],
  ['ぶ', 'bu', 'bɯ', undefined, ['ふ', 'ぷ']],
  ['べ', 'be', 'be', undefined, ['へ', 'ぺ']],
  ['ぼ', 'bo', 'bo', undefined, ['ほ', 'ぽ']],
];

const HANDAKUON_SPECS: RowSpec[] = [
  ['ぱ', 'pa', 'pa', '半濁音，清音雙唇塞音 [p]；詞首略送氣，詞中接近不送氣的「ㄅ」。', ['は', 'ば']],
  ['ぴ', 'pi', 'pʲi', undefined, ['ひ', 'び']],
  ['ぷ', 'pu', 'pɯ', undefined, ['ふ', 'ぶ']],
  ['ぺ', 'pe', 'pe', undefined, ['へ', 'べ']],
  ['ぽ', 'po', 'po', undefined, ['ほ', 'ぼ']],
];

const DAKUON: Letter[] = DAKUON_SPECS.map((s) => mkKana(s, false));
const HANDAKUON: Letter[] = HANDAKUON_SPECS.map((s) => mkKana(s, false));

const YOON_SPECS: RowSpec[] = [
  ['きゃ', 'kya', 'kʲa', '兩個字合起來只佔一拍（和「きや」兩拍不同）。', ['ぎゃ'], ['き', 'ゃ']],
  ['きゅ', 'kyu', 'kʲɯ', undefined, ['ぎゅ'], ['き', 'ゅ']],
  ['きょ', 'kyo', 'kʲo', '注意區分一拍「きょ」（今日）和兩拍「きよ」（器用）。', ['ぎょ'], ['き', 'ょ']],
  ['しゃ', 'sha', 'ɕa', '近注音「ㄒㄧㄚ」，合為一拍。', ['じゃ'], ['し', 'ゃ']],
  ['しゅ', 'shu', 'ɕɯ', '近注音「ㄒㄩ」但不圓唇，一拍。', ['じゅ'], ['し', 'ゅ']],
  ['しょ', 'sho', 'ɕo', '近注音「ㄒㄧㄛ」，一拍。', ['じょ'], ['し', 'ょ']],
  ['ちゃ', 'cha', 'tɕa', '介於注音「ㄐㄧㄚ」和「ㄑㄧㄚ」之間，合為一拍。', undefined, ['ち', 'ゃ']],
  ['ちゅ', 'chu', 'tɕɯ', undefined, undefined, ['ち', 'ゅ']],
  ['ちょ', 'cho', 'tɕo', undefined, undefined, ['ち', 'ょ']],
  ['にゃ', 'nya', 'ɲa', undefined, undefined, ['に', 'ゃ']],
  ['にゅ', 'nyu', 'ɲɯ', undefined, undefined, ['に', 'ゅ']],
  ['にょ', 'nyo', 'ɲo', undefined, undefined, ['に', 'ょ']],
  ['ひゃ', 'hya', 'ça', undefined, ['びゃ', 'ぴゃ'], ['ひ', 'ゃ']],
  ['ひゅ', 'hyu', 'çɯ', undefined, ['びゅ', 'ぴゅ'], ['ひ', 'ゅ']],
  ['ひょ', 'hyo', 'ço', undefined, ['びょ', 'ぴょ'], ['ひ', 'ょ']],
  ['みゃ', 'mya', 'mʲa', undefined, undefined, ['み', 'ゃ']],
  ['みゅ', 'myu', 'mʲɯ', undefined, undefined, ['み', 'ゅ']],
  ['みょ', 'myo', 'mʲo', undefined, undefined, ['み', 'ょ']],
  ['りゃ', 'rya', 'ɾʲa', undefined, undefined, ['り', 'ゃ']],
  ['りゅ', 'ryu', 'ɾʲɯ', undefined, undefined, ['り', 'ゅ']],
  ['りょ', 'ryo', 'ɾʲo', undefined, undefined, ['り', 'ょ']],
  ['ぎゃ', 'gya', 'ɡʲa ~ ŋʲa', undefined, ['きゃ'], ['ぎ', 'ゃ']],
  ['ぎゅ', 'gyu', 'ɡʲɯ ~ ŋʲɯ', undefined, ['きゅ'], ['ぎ', 'ゅ']],
  ['ぎょ', 'gyo', 'ɡʲo ~ ŋʲo', undefined, ['きょ'], ['ぎ', 'ょ']],
  ['じゃ', 'ja', 'dʑa', '「じ」的拗音，一拍。', ['しゃ'], ['じ', 'ゃ']],
  ['じゅ', 'ju', 'dʑɯ', undefined, ['しゅ'], ['じ', 'ゅ']],
  ['じょ', 'jo', 'dʑo', undefined, ['しょ'], ['じ', 'ょ']],
  ['びゃ', 'bya', 'bʲa', undefined, ['ひゃ', 'ぴゃ'], ['び', 'ゃ']],
  ['びゅ', 'byu', 'bʲɯ', undefined, ['ひゅ', 'ぴゅ'], ['び', 'ゅ']],
  ['びょ', 'byo', 'bʲo', '一拍「びょ」（病院）和兩拍「びよ」（美容院）意思完全不同。', ['ひょ', 'ぴょ'], ['び', 'ょ']],
  ['ぴゃ', 'pya', 'pʲa', undefined, ['ひゃ', 'びゃ'], ['ぴ', 'ゃ']],
  ['ぴゅ', 'pyu', 'pʲɯ', undefined, ['ひゅ', 'びゅ'], ['ぴ', 'ゅ']],
  ['ぴょ', 'pyo', 'pʲo', undefined, ['ひょ', 'びょ'], ['ぴ', 'ょ']],
];

const YOON: Letter[] = YOON_SPECS.map((s) => mkKana(s, false));

const FOREIGN: Letter[] = (
  [
    ['ファ', 'fa', 'ɸa', '模擬外語 f + a（如 fan、fashion）；日語以雙唇微合吹氣代替咬唇的 f。', ['フ'], ['フ', 'ァ']],
    ['フィ', 'fi', 'ɸi', '模擬外語 f + i（如 film、office）。', ['フ'], ['フ', 'ィ']],
    ['フェ', 'fe', 'ɸe', '模擬外語 f + e（如 cafe、ferry）。', ['フ'], ['フ', 'ェ']],
    ['フォ', 'fo', 'ɸo', '模擬外語 f + o（如 fork、font）。', ['フ'], ['フ', 'ォ']],
    ['ティ', 'ti', 'ti', '模擬外語 t + i（如 party、tissue），避開已變成 chi 的「チ」。', ['チ'], ['テ', 'ィ']],
    ['ディ', 'di', 'di', '模擬外語 d + i（如 disc、dinner），避開已變成 ji 的「ヂ」。', ['ぢ'], ['デ', 'ィ']],
    ['トゥ', 'tu', 'tɯ', '模擬外語 t + u（如 tattoo），避開讀成 tsu 的「ツ」。', ['ツ'], ['ト', 'ゥ']],
    ['ドゥ', 'du', 'dɯ', '模擬外語 d + u（如 Hindu），避開讀成 zu 的「ヅ」。', ['づ'], ['ド', 'ゥ']],
    ['ウィ', 'wi', 'ɰi', '模擬外語 w + i（如 window、week）。', ['ウ'], ['ウ', 'ィ']],
    ['ウェ', 'we', 'ɰe', '模擬外語 w + e（如 web、wedding）。', ['ウ'], ['ウ', 'ェ']],
    ['ウォ', 'wo', 'ɰo', '模擬外語 w + o（如 water、watch）。', ['ウ', 'ヲ'], ['ウ', 'ォ']],
    ['ヴァ', 'va', 'va ~ ba', '模擬外語 v + a（如 violin）；口語常直接唸成「バ」[ba]。', ['ば', 'ヴ'], ['ヴ', 'ァ']],
    ['ヴィ', 'vi', 'vi ~ bi', '模擬外語 v + i（如 vegan）；口語常直接唸成「ビ」[bi]。', ['び', 'ヴ'], ['ヴ', 'ィ']],
    ['ヴ', 'vu', 'vɯ ~ bɯ', '模擬外語 v 音（如 Eve、groove）；口語常直接唸成「ブ」[bɯ]。', ['ぶ', 'ヴァ']],
    ['ヴェ', 've', 've ~ be', '模擬外語 v + e（如 lavender）；口語常直接唸成「ベ」[be]。', ['べ', 'ヴ'], ['ヴ', 'ェ']],
    ['ヴォ', 'vo', 'vo ~ bo', '模擬外語 v + o（如 vocal、voice）；口語常直接唸成「ボ」[bo]。', ['ぼ', 'ヴ'], ['ヴ', 'ォ']],
    ['シェ', 'she', 'ɕe', '模擬外語 sh + e（如 share、chef）。', ['シ'], ['シ', 'ェ']],
    ['ジェ', 'je', 'dʑe', '模擬外語 j + e（如 jet、gel）。', ['じ'], ['ジ', 'ェ']],
    ['チェ', 'che', 'tɕe', '模擬外語 ch + e（如 check、chess）。', ['チ'], ['チ', 'ェ']],
    ['ツァ', 'tsa', 'tsa', '模擬外語 ts + a（如 pizza「ピッツァ」、Mozart「モーツァルト」）。', ['ツ'], ['ツ', 'ァ']],
  ] as RowSpec[]
).map(([glyph, roman, ipa, note, related, parts]) => ({
  id: glyph,
  glyph,
  name: glyph,
  roman,
  ipa,
  ...(note ? { note } : {}),
  ...(related ? { related } : {}),
  ...(parts ? { parts } : {}),
}));

const SPECIAL: Letter[] = [
  {
    id: 'っ',
    glyph: 'っ',
    roman: 'kk/tt',
    ipa: 'Q (ː)',
    note: '促音，單獨佔一拍，本身不發聲：在 か・た・ぱ 行前是嘴巴先擺好下一個子音的位置、閉住停一拍再放開 [kk/tt/pp]；在 さ 行前則是把 s（或 ɕ）拉長一拍 [ss]。',
    related: ['ん', 'ー'],
  },
  N_LETTER,
  {
    id: 'ー',
    glyph: 'ー',
    roman: 'ā/ō',
    ipa: 'ː',
    note: '長音符號，把前面的母音拉長成兩拍（外來語最常見）。平假名長音則寫作「おう・おお → [oː]」「えい → [eː]」「う段＋う → [uː]」。',
    related: ['っ', 'ん'],
  },
];

/* ---------- 五十音表：橫列是「行」（同一個子音），直欄是「段」（同一個母音） */

type TableRow = [label: string, consonant: string | null, cells: (string | null)[]];

/**
 * A chart of rows (行) × columns (段). A row's consonant plus a column's vowel
 * should give each kana's romaji; the ones that do not (し shi, ぢ ji) are
 * flagged so the page can mark them. A null consonant skips the check (ん).
 */
function kanaTable(cols: [label: string, vowel: string][], rows: TableRow[], letters: Letter[]): LetterTable {
  const byId = new Map(letters.map((l) => [l.id, l]));
  const irregular: string[] = [];
  for (const [, consonant, cells] of rows) {
    cells.forEach((id, i) => {
      if (!id) return;
      const l = byId.get(id);
      if (!l) throw new Error(`letter table: ${id} is not in the group`);
      if (consonant !== null && l.roman !== consonant + cols[i][1]) irregular.push(id);
    });
  }
  return {
    cols: cols.map(([label, sub]) => ({ label, sub })),
    rows: rows.map(([label, consonant, cells]) => ({ label, ...(consonant ? { sub: consonant } : {}), cells })),
    ...(irregular.length ? { irregular } : {}),
  };
}

const row = (label: string, consonant: string | null, kana: string): TableRow => [
  label,
  consonant,
  [...kana].map((c) => (c === '・' ? null : c)),
];

const DAN: [string, string][] = [['あ段', 'a'], ['い段', 'i'], ['う段', 'u'], ['え段', 'e'], ['お段', 'o']];
const DAN_KATA = DAN.map(([label, vowel]): [string, string] => [toKatakana(label), vowel]);

/** 「・」is an empty slot: sounds modern Japanese no longer writes (や行 yi/ye, わ行 wi/wu/we). */
const SEION_ROWS: TableRow[] = [
  row('あ行', '', 'あいうえお'),
  row('か行', 'k', 'かきくけこ'),
  row('さ行', 's', 'さしすせそ'),
  row('た行', 't', 'たちつてと'),
  row('な行', 'n', 'なにぬねの'),
  row('は行', 'h', 'はひふへほ'),
  row('ま行', 'm', 'まみむめも'),
  row('や行', 'y', 'や・ゆ・よ'),
  row('ら行', 'r', 'らりるれろ'),
  row('わ行', 'w', 'わ・・・を'),
  row('撥音', null, 'ん・・・・'),
];

const toKataRow = ([label, consonant, cells]: TableRow): TableRow => [
  toKatakana(label),
  consonant,
  cells.map((c) => (c ? toKatakana(c) : null)),
];

const YOON_ROWS: TableRow[] = [
  ['き', 'ky'], ['し', 'sh'], ['ち', 'ch'], ['に', 'ny'], ['ひ', 'hy'], ['み', 'my'], ['り', 'ry'],
  ['ぎ', 'gy'], ['じ', 'j'], ['び', 'by'], ['ぴ', 'py'],
].map(([head, consonant]) => [head, consonant, [`${head}ゃ`, `${head}ゅ`, `${head}ょ`]]);

const FOREIGN_ROWS: TableRow[] = [
  ['フ', 'f', ['ファ', 'フィ', null, 'フェ', 'フォ']],
  ['ヴ', 'v', ['ヴァ', 'ヴィ', 'ヴ', 'ヴェ', 'ヴォ']],
  ['ウ', 'w', [null, 'ウィ', null, 'ウェ', 'ウォ']],
  ['テ・ト', 't', [null, 'ティ', 'トゥ', null, null]],
  ['デ・ド', 'd', [null, 'ディ', 'ドゥ', null, null]],
  ['シ', 'sh', [null, null, null, 'シェ', null]],
  ['ジ', 'j', [null, null, null, 'ジェ', null]],
  ['チ', 'ch', [null, null, null, 'チェ', null]],
  ['ツ', 'ts', ['ツァ', null, null, null, null]],
];

export const LETTER_GROUPS: LetterGroup[] = [
  {
    id: 'hiragana',
    title: '平假名（清音）',
    subtitle: '46 個',
    note: '橫列是「行」（同一個子音），直欄是「段」（同一個母音）：か行 = k + a i u e o。標紅的羅馬字不照這個規則，要另外記：し shi、ち chi、つ tsu、ふ fu。や行、わ行的空格是現代日語已經不用的音。',
    letters: HIRAGANA,
    table: kanaTable(DAN, SEION_ROWS, HIRAGANA),
  },
  {
    id: 'katakana',
    title: '片假名（清音）',
    subtitle: '46 個',
    note: '和平假名同一張表、讀音完全相同，只有字形不同。標紅的一樣是 シ shi、チ chi、ツ tsu、フ fu。',
    letters: KATAKANA,
    table: kanaTable(DAN_KATA, SEION_ROWS.map(toKataRow), KATAKANA),
  },
  {
    id: 'dakuon',
    title: '濁音',
    subtitle: '20 個',
    note: '清音右上加兩點（゛）變濁音：か→が、さ→ざ、た→だ、は→ば（は行濁化成 b，不是 h 的濁音）。じ・ぢ 都唸 ji、ず・づ 都唸 zu；平常寫 じ・ず，ぢ・づ 只出現在連濁和疊字（鼻血 はなぢ、続く つづく）。',
    letters: DAKUON,
    table: kanaTable(DAN, [
      row('が行', 'g', 'がぎぐげご'),
      row('ざ行', 'z', 'ざじずぜぞ'),
      row('だ行', 'd', 'だぢづでど'),
      row('ば行', 'b', 'ばびぶべぼ'),
    ], DAKUON),
  },
  {
    id: 'handakuon',
    title: '半濁音',
    subtitle: '5 個',
    note: '只有は行有半濁音：右上加小圈（゜）變成 p。同一個は行因此有三種音：は h、ば b、ぱ p。',
    letters: HANDAKUON,
    table: kanaTable(DAN, [row('ぱ行', 'p', 'ぱぴぷぺぽ')], HANDAKUON),
  },
  {
    id: 'yoon',
    title: '拗音',
    subtitle: '33 個',
    note: 'い段的假名後面接小寫的 ゃ ゅ ょ，兩個字合成一拍：き + ゃ → きゃ kya。寫成大字（きや）就變成兩拍。',
    letters: YOON,
    table: kanaTable([['ゃ', 'a'], ['ゅ', 'u'], ['ょ', 'o']], YOON_ROWS, YOON),
  },
  {
    id: 'foreign',
    title: '片假名外來音',
    subtitle: '20 個',
    note: '外來語才用的寫法：片假名 + 小寫的 ァ ィ ゥ ェ ォ，補上五十音沒有的音。例如 チ、ツ 已經唸成 chi、tsu，所以 ti、tu 寫成 ティ、トゥ。',
    letters: FOREIGN,
    table: kanaTable(DAN_KATA, FOREIGN_ROWS, FOREIGN),
  },
  { id: 'special', title: '特殊拍', subtitle: '3 個，各佔一拍', letters: SPECIAL },
];

const ALL = LETTER_GROUPS.flatMap((g) => g.letters);
export const getLetter = (id: string) => ALL.find((l) => l.id === id);

const KATAKANA_IDS = new Set([...KATAKANA, ...FOREIGN].map((l) => l.id));
const GA_ROW = new Set(['が', 'ぎ', 'ぐ', 'げ', 'ご']);

const SMALL_HIRA = new Set(['ぁ', 'ぃ', 'ぅ', 'ぇ', 'ぉ', 'ゃ', 'ゅ', 'ょ']);
const SMALL_KATA = new Set(['ァ', 'ィ', 'ゥ', 'ェ', 'ォ', 'ャ', 'ュ', 'ョ']);

/** 將平假名（已含長音）依拍切分，小假名併入前一拍以免「ふぁ」誤配成「ふ」。 */
export function splitHiraganaMorae(kana: string): string[] {
  const out: string[] = [];
  for (const c of kana) {
    if (SMALL_HIRA.has(c) && out.length) out[out.length - 1] += c;
    else out.push(c);
  }
  return out;
}

/** 將書面表記的片假名片段切分，小片假名併入前一個片假名以免「ファ」誤配成「フ」。 */
export function splitKatakanaMorae(text: string): string[] {
  const out: string[] = [];
  for (const c of text) {
    if (SMALL_KATA.has(c) && out.length && /^[ァ-ヶ]$/.test(out[out.length - 1])) {
      out[out.length - 1] += c;
    } else {
      out.push(c);
    }
  }
  return out;
}

const LIMIT = 12;

const wordEntries = JA_WORDS.map((jw, idx): { raw: JaWord; entry: WordEntry } => ({
  raw: jw,
  entry: WORDS[idx],
}));

const HAS_KATAKANA = /[ァ-ヺー]/;

function scanWords(pred: (raw: JaWord, hiraMorae: string[]) => boolean, limit = LIMIT): WordEntry[] {
  const out: WordEntry[] = [];
  for (const { raw, entry } of wordEntries) {
    if (pred(raw, splitHiraganaMorae(raw.kana))) {
      out.push(entry);
      if (out.length >= limit) break;
    }
  }
  return out;
}

const isVerbEndingU = (raw: JaWord, ms: string[], uIndex: number) =>
  uIndex === ms.length - 1 && ms[uIndex] === 'う' && /\p{Script=Han}う$/u.test(raw.text);

export function examplesForLetter(id: string): LetterExampleSet[] {
  const sets: LetterExampleSet[] = [];
  const push = (label: string, words: WordEntry[], hint?: string) => {
    if (words.length) sets.push({ label, words, hint });
  };

  if (id === 'っ') {
    const groups: [string, string][] = [
      ['＋か行 [kk]', 'かきくけこ'],
      ['＋さ行 [ss]', 'さしすせそ'],
      ['＋た行 [tt]', 'たちつてと'],
      ['＋ぱ行 [pp]', 'ぱぴぷぺぽ'],
    ];
    for (const [label, head] of groups) {
      push(
        label,
        scanWords((_, ms) =>
          ms.some((m, i) => m === 'っ' && i + 1 < ms.length && head.includes(ms[i + 1][0])),
        ),
      );
    }
  } else if (id === 'ん') {
    push(
      '＋ま・ば・ぱ行 → [m]',
      scanWords((_, ms) =>
        ms.some((m, i) => m === 'ん' && i + 1 < ms.length && 'まみむめもばびぶべぼぱぴぷぺぽ'.includes(ms[i + 1][0])),
      ),
      '雙唇閉合，唸接近 [m] 的鼻音。',
    );
    push(
      '＋た・だ・な・ら行 → [n]',
      scanWords((_, ms) =>
        ms.some(
          (m, i) =>
            m === 'ん' && i + 1 < ms.length && 'たつてとだづでどなぬねのらりるれろ'.includes(ms[i + 1][0]),
        ),
      ),
      '舌尖抵住上齒齦，唸 [n]。（後面接 に・ち 時舌面抬高，接近 [ɲ]，所以不列在這組。）',
    );
    push(
      '＋か・が行 → [ŋ]',
      scanWords((_, ms) =>
        ms.some((m, i) => m === 'ん' && i + 1 < ms.length && 'かきくけこがぎぐげご'.includes(ms[i + 1][0])),
      ),
      '舌根抬起靠向軟顎，唸 [ŋ]（接近注音 ㄥ 的尾音）。',
    );
    push(
      '詞尾 → [ɴ]',
      scanWords((_, ms) => ms[ms.length - 1] === 'ん'),
      '在詞尾單獨停住，舌根輕貼小舌附近（不閉唇也不頂齒齦）。',
    );
    push(
      '＋母音・や行・わ行・さ行・は行 → 鼻化母音',
      scanWords((_, ms) =>
        ms.some(
          (m, i) =>
            m === 'ん' && i + 1 < ms.length && 'あいうえおやゆよわをさしすせそはひふへほ'.includes(ms[i + 1][0]),
        ),
      ),
      '口腔不完全閉塞，氣流同時從鼻腔與口腔流出，變成鼻化母音。',
    );
  } else if (id === 'ー') {
    push(
      '片假名長音（ー）',
      scanWords((raw) => raw.text.includes('ー')),
    );
    const ooWords = scanWords(
      (raw, ms) =>
        !HAS_KATAKANA.test(raw.text) &&
        ms.some((m, i) => i + 1 < ms.length && 'おこごそぞとどのほぼぽもよろょ'.includes(m[m.length - 1]) && ms[i + 1] === 'お'),
      4,
    );
    const ouWords = scanWords((raw, ms) =>
      !HAS_KATAKANA.test(raw.text) &&
      ms.some(
        (m, i) =>
          i + 1 < ms.length &&
          'おこごそぞとどのほぼぽもよろょ'.includes(m[m.length - 1]) &&
          ms[i + 1] === 'う' &&
          !isVerbEndingU(raw, ms, i + 1),
      ),
    );
    const combinedO: WordEntry[] = [];
    const seenO = new Set<string>();
    for (const w of [...ooWords, ...ouWords]) {
      if (!seenO.has(w.text)) {
        seenO.add(w.text);
        combinedO.push(w);
        if (combinedO.length >= LIMIT) break;
      }
    }
    push('おう・おお → [oː]', combinedO, '大多數「お段＋う」與「お段＋お」合唸成長音 [oː]。');
    push(
      'えい → [eː]',
      scanWords((raw, ms) =>
        !HAS_KATAKANA.test(raw.text) &&
        ms.some((m, i) => i + 1 < ms.length && 'えけげせぜてでねへべぺめれ'.includes(m[m.length - 1]) && ms[i + 1] === 'い'),
      ),
      '漢字詞中的「え段＋い」通常唸成長音 [eː]。',
    );
    push(
      'う段＋う → [uː]',
      scanWords((raw, ms) =>
        !HAS_KATAKANA.test(raw.text) &&
        ms.some(
          (m, i) =>
            i + 1 < ms.length &&
            'うくぐすずつづぬふぶぷむゆるゅ'.includes(m[m.length - 1]) &&
            ms[i + 1] === 'う' &&
            !isVerbEndingU(raw, ms, i + 1),
        ),
      ),
    );
  } else if (KATAKANA_IDS.has(id)) {
    const kMatches = (pred: (ms: string[]) => boolean) =>
      scanWords((raw) => pred(splitKatakanaMorae(raw.text)));
    push('詞首', kMatches((ms) => ms[0] === id));
    push(
      '詞中／詞尾',
      kMatches((ms) => ms.slice(1).includes(id)),
      id === 'ン' ? '實際發音同平假名「ん」，會依後面接的子音同化。' : undefined,
    );
  } else {
    push('詞首', scanWords((_, ms) => ms[0] === id));
    push(
      '詞中／詞尾',
      scanWords((_, ms) => ms.slice(1).includes(id)),
      GA_ROW.has(id) ? '詞中的 が行 傳統上唸鼻濁音 [ŋ]（NHK 式），年輕人多唸 [g]。' : undefined,
    );
  }

  for (const m of MINIMAL_SETS.filter((m) => m.letters.includes(id))) {
    sets.push({ label: `對比：${m.letters.join(' / ')}`, hint: m.title, words: m.words });
  }

  return sets;
}
