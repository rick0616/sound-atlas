/**
 * Middle Korean spellings with old-Hangul conjoining jamo (U+1100 block),
 * kept as escapes so editors and diffs do not mangle them.
 */
export const OLD = {
  maeum: '\u1106\u119E\u1140\u119E\u11B7', // ᄆᆞᅀᆞᆷ
  gyeoul: '겨\u1140\u1173\u11AF', // 겨ᅀᅳᆯ
  yeou: '여\u1140\u1175', // 여ᅀᅵ
  deobuni: '더\u112B\u1173니', // 더ᄫᅳ니
  gobon: '고\u112B\u119E\u11AB', // 고ᄫᆞᆫ
  jieo: '지\u1140\u1165', // 지ᅀᅥ
  ssal: '\u1121\u119E\u11AF', // ᄡᆞᆯ
  ttae: '\u1123\u1162', // ᄣᅢ
  ssi: '\u1121\u1175', // ᄡᅵ
  haneul: '하\u1102\u119E\u11AF', // 하ᄂᆞᆯ
  mal: '\u1106\u119E\u11AF', // ᄆᆞᆯ
  hana: '\u1112\u119E나', // ᄒᆞ나
  // 訓民正音 諺解 preface: 나랏 말ᄊᆞ미 中國에 달아 文字와로 서르 ᄉᆞᄆᆞᆺ디 아니ᄒᆞᆯᄊᆡ
  preface: '나랏 말\u110A\u119E미 中國에 달아 文字와로 서르 \u1109\u119E\u1106\u119E\u11BA디 아니\u1112\u119E\u11AF\u110A\u11A1',
} as const;
