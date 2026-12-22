/**
 * Curated noun list for the German declension table and drill (AG-DE-7):
 * all three genders, 15 n-Deklination nouns, das Herz, singular-only nouns,
 * genSg overrides, and -nis nouns. Shared nouns match vocab/suffixes.ts exactly.
 */
import { nounInfo, type NounInfo } from '../decline';
import type { DeWord, Gender } from '../lexicon';

const noun = (
  text: string,
  morph: string,
  gender: Gender,
  plural: string,
  root: string,
  gloss: string,
  extra: Partial<DeWord> = {},
): DeWord => ({ text, morph, pos: 'N', gender, plural, root, gloss, ...extra });

const entry = (word: DeWord, extra?: Omit<NounInfo, 'text' | 'gender' | 'plural'>): { word: DeWord; info: NounInfo } => ({
  word,
  info: nounInfo(word, extra),
});

export const DECL_NOUNS: { word: DeWord; info: NounInfo }[] = [
  // ── 陽性（規則）──
  entry(noun('Mann', 'Mann', 'm', '¨-er', 'mann', '男人、丈夫', { en: 'man / husband' })),
  entry(noun('Vater', 'Vater', 'm', '¨-', 'vater', '父親', { en: 'father' })),
  entry(noun('Wein', 'Wein', 'm', '-e', 'wein', '葡萄酒', { en: 'wine' })),
  entry(noun('Freund', 'Freund', 'm', '-e', 'freund', '朋友', { en: 'friend' })),
  entry(noun('Berg', 'Berg', 'm', '-e', 'berg', '山', { en: 'mountain' })),
  entry(noun('Film', 'Film', 'm', '-e', 'film', '電影（屬格通常為 Films）', { en: 'film / movie' }), { genSg: 'Films' }),
  entry(noun('Tag', 'Tag', 'm', '-e', 'tag', '日子、天', { en: 'day' })),
  entry(noun('Tisch', 'Tisch', 'm', '-e', 'tisch', '桌子', { en: 'table' })),
  entry(noun('Platz', 'Platz', 'm', '¨-e', 'platz', '座位、廣場', { en: 'seat / square' })),
  entry(noun('Apfel', 'Apfel', 'm', '¨-', 'apfel', '蘋果', { en: 'apple' })),
  entry(noun('Hund', 'Hund', 'm', '-e', 'hund', '狗', { en: 'dog' })),
  entry(noun('Arzt', 'Arzt', 'm', '¨-e', 'arzt', '醫生', { en: 'doctor' })),
  entry(noun('Kaffee', 'Kaffee', 'm', '-s', 'kaffee', '咖啡', { en: 'coffee' })),
  // Shared with vocab/suffixes.ts
  entry(noun('Lehrer', 'Lehr+er', 'm', '-', 'lehr', '老師', { en: 'teacher' })),

  // ── 陽性（n-Deklination，共 15 個）──
  entry(noun('Kollege', 'Kollege', 'm', '-n', 'kollege', '同事', { en: 'colleague' }), { nDekl: true }),
  entry(noun('Junge', 'Junge', 'm', '-n', 'jung', '男孩', { en: 'boy' }), { nDekl: true }),
  entry(noun('Student', 'Student', 'm', '-en', 'student', '大學生', { en: 'student' }), { nDekl: true }),
  entry(noun('Präsident', 'Präsident', 'm', '-en', 'präsident', '總統、會長', { en: 'president' }), { nDekl: true }),
  entry(noun('Journalist', 'Journalist', 'm', '-en', 'journalist', '記者', { en: 'journalist' }), { nDekl: true }),
  entry(noun('Mensch', 'Mensch', 'm', '-en', 'mensch', '人、人類', { en: 'human / person' }), { nDekl: true }),
  entry(noun('Nachbar', 'Nachbar', 'm', '-n', 'nachbar', '鄰居', { en: 'neighbor' }), { nDekl: true, oblique: 'Nachbarn' }),
  entry(noun('Herr', 'Herr', 'm', '-en', 'herr', '先生', { en: 'gentleman / Mr.' }), { nDekl: true, oblique: 'Herrn' }),
  entry(noun('Name', 'Name', 'm', '-n', 'name', '名字（屬格 Namens）', { en: 'name' }), { nDekl: true, genSg: 'Namens' }),
  entry(noun('Gedanke', 'Ge+danke', 'm', '-n', 'denk', '想法、念頭（屬格 Gedankens）', { en: 'thought' }), { nDekl: true, genSg: 'Gedankens' }),
  entry(noun('Buchstabe', 'Buchstabe', 'm', '-n', 'buchstabe', '字母（屬格 Buchstabens）', { en: 'letter' }), { nDekl: true, genSg: 'Buchstabens' }),
  entry(noun('Löwe', 'Löwe', 'm', '-n', 'löwe', '獅子', { en: 'lion' }), { nDekl: true }),
  entry(noun('Kunde', 'Kunde', 'm', '-n', 'kund', '顧客', { en: 'customer' }), { nDekl: true }),
  entry(noun('Biologe', 'Biologe', 'm', '-n', 'biologe', '生物學家', { en: 'biologist' }), { nDekl: true }),
  entry(noun('Soldat', 'Soldat', 'm', '-en', 'soldat', '士兵', { en: 'soldier' }), { nDekl: true }),

  // ── 陰性 ──
  entry(noun('Frau', 'Frau', 'f', '-en', 'frau', '女人、妻子、女士', { en: 'woman / wife' })),
  entry(noun('Wohnung', 'Wohn+ung', 'f', '-en', 'wohn', '公寓、住處', { en: 'apartment' })),
  entry(noun('Stadt', 'Stadt', 'f', '¨-e', 'stadt', '城市', { en: 'city' })),
  entry(noun('Straße', 'Straße', 'f', '-n', 'straße', '街道', { en: 'street' })),
  entry(noun('Arbeit', 'Arbeit', 'f', '-en', 'arbeit', '工作', { en: 'work' })),
  entry(noun('Zeit', 'Zeit', 'f', '-en', 'zeit', '時間', { en: 'time' })),
  entry(noun('Hand', 'Hand', 'f', '¨-e', 'hand', '手', { en: 'hand' })),
  entry(noun('Idee', 'Idee', 'f', '-n', 'idee', '點子、想法', { en: 'idea' })),
  // Shared with vocab/suffixes.ts
  entry(noun('Mutter', 'Mutter', 'f', '¨-', 'mutter', '母親', { en: 'mother' })),
  entry(noun('Sprache', 'Sprach+e', 'f', '-n', 'sprech', '語言', { en: 'language' })),
  entry(noun('Erfahrung', 'Er+fahr+ung', 'f', '-en', 'fahr', '經驗', { en: 'experience' })),
  entry(noun('Geduld', 'Ge+duld', 'f', 'ohne', 'duld', '耐心', { en: 'patience' })),

  // ── 中性（含不規則 das Herz）──
  entry(noun('Kind', 'Kind', 'n', '-er', 'kind', '小孩、孩子', { en: 'child' })),
  entry(noun('Auto', 'Auto', 'n', '-s', 'auto', '汽車', { en: 'car' })),
  entry(noun('Haus', 'Haus', 'n', '¨-er', 'haus', '房子', { en: 'house' })),
  entry(noun('Wasser', 'Wasser', 'n', 'ohne', 'wasser', '水', { en: 'water' })),
  entry(noun('Zimmer', 'Zimmer', 'n', '-', 'zimmer', '房間', { en: 'room' })),
  entry(noun('Buch', 'Buch', 'n', '¨-er', 'buch', '書', { en: 'book' })),
  entry(noun('Jahr', 'Jahr', 'n', '-e', 'jahr', '年', { en: 'year' })),
  entry(noun('Land', 'Land', 'n', '¨-er', 'land', '國家、鄉村', { en: 'country' })),
  entry(noun('Problem', 'Problem', 'n', '-e', 'problem', '問題', { en: 'problem' })),
  entry(noun('Gesetz', 'Ge+setz', 'n', '-e', 'setz', '法律', { en: 'law' })),
  entry(noun('Herz', 'Herz', 'n', '-en', 'herz', '心臟、內心（不規則：dem Herzen / des Herzens）', { en: 'heart' }), {
    sg: { dat: 'Herzen', gen: 'Herzens' },
  }),
  // Shared with vocab/suffixes.ts
  entry(noun('Fenster', 'Fenster', 'n', '-', 'fenster', '窗戶', { en: 'window' })),
  entry(noun('Ergebnis', 'Er+geb+nis', 'n', '-se', 'geb', '結果', { en: 'result' })),
];
