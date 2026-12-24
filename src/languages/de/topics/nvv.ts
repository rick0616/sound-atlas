/**
 * German Nomen-Verb-Verbindungen (Funktionsverbgefüge) topic data (AG-DE-11).
 * Grouped by functional verb with single-verb equivalents, register labels,
 * example sentences, and quiz distractor helpers.
 * Plan: docs/german-plan.md〈4b〉. Spec: docs/antigravity/AG-DE-11-nvv.md.
 */
import type { DeWord, Gender } from '../lexicon';

export interface Nvv {
  id: string;
  phrase: string;
  noun: DeWord;
  verb: DeWord;
  prep?: string;
  prepCase?: 'akk' | 'dat';
  simple?: DeWord;
  /** True when the NVV carries a passive meaning corresponding to `simple` (Passiversatz). */
  passive?: boolean;
  gloss: string;
  en: string;
  register: '書面' | '中性';
  example: { sentence: string; pieces: string[]; gloss: string };
}

export const VERB_ORDER = [
  'stellen',
  'bringen',
  'kommen',
  'nehmen',
  'ziehen',
  'treffen',
  'finden',
  'setzen',
  'stehen',
  'treten',
  'spielen',
  'üben',
] as const;

export type FuncVerb = (typeof VERB_ORDER)[number];

export const VERB_HINTS: Record<string, string> = {
  stellen: '主動提供、提出或置於某狀態',
  bringen: '主動促使、帶入某狀態或表達出來',
  kommen: '完成式用 sein，常表進入某狀態或帶被動義',
  nehmen: '表示接受、採取、顧及或援引',
  ziehen: '書面感強，常表納入思考、質疑或歸結',
  treffen: '搭配決定、約定、選擇、措施等抽象行為名詞',
  finden: '常表「獲得……」，多帶被動義',
  setzen: '主動啟動、使生效或使陷入某狀態',
  stehen: '表示持續處於某種狀態或關係',
  treten: '完成式用 sein，表正式進入生效或聯繫狀態',
  spielen: '表示發揮作用或影響',
  üben: '表示提出批評或行使某種態度',
};

const v = (
  text: string,
  morph: string,
  root: string,
  gloss: string,
  extra: Partial<DeWord> = {},
): DeWord => ({ text, morph, pos: 'V', root, gloss, ...extra });

const n = (
  text: string,
  morph: string,
  gender: Gender,
  plural: string,
  root: string,
  gloss: string,
  extra: Partial<DeWord> = {},
): DeWord => ({ text, morph, pos: 'N', gender, plural, root, gloss, ...extra });

const ex = (sentence: string, pieces: string[], gloss: string) => ({ sentence, pieces, gloss });

// Shared functional verb records (consistent with rootMatrix.ts, ablaut.ts, confusables.ts)
const V_STELLEN = v('stellen', 'stellen', 'stell', '直放、放置、提出', { en: 'put upright; pose', level: 'B1' });
const V_BRINGEN = v('bringen', 'bringen', 'bring', '帶來、拿去、引起', { en: 'bring', level: 'B1' });
const V_KOMMEN = v('kommen', 'kommen', 'komm', '來、到來', { aux: 'sein', en: 'come', level: 'B1' });
const V_NEHMEN = v('nehmen', 'nehmen', 'nehm', '拿、取、服用', { en: 'take', level: 'B1' });
const V_ZIEHEN = v('ziehen', 'ziehen', 'zieh', '拉、拖、拔出', { en: 'pull, draw', level: 'B1' });
const V_TREFFEN = v('treffen', 'treffen', 'treff', '遇見、命中；做出（決定）', { en: 'meet; make (a decision)', level: 'B1' });
const V_FINDEN = v('finden', 'finden', 'find', '找到、覺得；獲得', { en: 'find; meet with', level: 'B1' });
const V_SETZEN = v('setzen', 'setzen', 'setz', '放置、安排坐下、押注', { en: 'set, place, put', level: 'B1' });
const V_STEHEN = v('stehen', 'stehen', 'steh', '站立、位於', { en: 'stand', level: 'B1' });
const V_TRETEN = v('treten', 'treten', 'tret', '踩、踏入、進入（狀態）', { aux: 'sein', en: 'step, enter', level: 'B1' });
const V_SPIELEN = v('spielen', 'spielen', 'spiel', '玩、演奏、扮演', { en: 'play', level: 'B1' });
const V_UEBEN = v('üben', 'üben', 'üb', '練習；行使、提出（批評）', { en: 'practice; exercise', level: 'B1' });

// Shared noun records (exact match with existing files in src/languages/de/)
const N_VERFUEGUNG = n('Verfügung', 'Ver+füg+ung', 'f', '-en', 'füg', '支配權、使用權；處分', { en: 'disposal; decree', level: 'B2' });
const N_FRAGE = n('Frage', 'Frage', 'f', '-n', 'frag', '問題', { en: 'question', level: 'B1' });
const N_ANTRAG = n('Antrag', 'An+trag', 'm', '¨-e', 'trag', '申請、申請書；提案', { en: 'application, motion', level: 'B1' });
const N_AUSSICHT = n('Aussicht', 'Aus+sicht', 'f', '-en', 'seh', '景觀、視野；前景展望', { en: 'view; prospect', level: 'B1' });
const N_DISKUSSION = n('Diskussion', 'Diskussion', 'f', '-en', 'diskussion', '討論', { en: 'discussion', level: 'B1' });
const N_BEWEIS = n('Beweis', 'Be+weis', 'm', '-e', 'weis', '證據、證明', { en: 'proof, evidence', level: 'B2' });
const N_AUSDRUCK = n('Ausdruck', 'Aus+druck', 'm', '¨-e', 'druck', '表達、措辭；神情', { en: 'expression', level: 'B2' });
const N_SPRACHE = n('Sprache', 'Sprach+e', 'f', '-n', 'sprech', '語言、話語', { en: 'language, speech', level: 'B1' });
const N_ABSCHLUSS = n('Abschluss', 'Ab+schluss', 'm', '¨-e', 'schließ', '結尾、完成；畢業學歷；締結', { en: 'conclusion; degree', level: 'B1' });
const N_ERFAHRUNG = n('Erfahrung', 'Er+fahr+ung', 'f', '-en', 'fahr', '經驗', { en: 'experience', level: 'B1' });
const N_ENDE = n('Ende', 'Ende', 'n', '-n', 'end', '結束、盡頭', { en: 'end', level: 'B1' });
const N_EINSATZ = n('Einsatz', 'Ein+satz', 'm', '¨-e', 'setz', '投入、使用；出勤任務', { en: 'use, deployment', level: 'B2' });
const N_ERGEBNIS = n('Ergebnis', 'Er+geb+nis', 'n', '-se', 'geb', '結果、成果', { en: 'result', level: 'B1' });
const N_KAUF = n('Kauf', 'Kauf', 'm', '¨-e', 'kauf', '購買、買賣', { en: 'purchase', level: 'B2' });
const N_ANSPRUCH = n('Anspruch', 'An+spruch', 'm', '¨-e', 'sprech', '權利要求、索賠；高標準', { en: 'claim, entitlement; demand', level: 'B2' });
const N_RUECKSICHT = n('Rücksicht', 'Rück+sicht', 'f', '-en', 'seh', '體諒、顧及', { en: 'consideration', level: 'B2' });
const N_BEZUG = n('Bezug', 'Be+zug', 'm', '¨-e', 'zieh', '關聯、提及、依據', { en: 'reference', level: 'B2' });
const N_STELLUNG = n('Stellung', 'Stell+ung', 'f', '-en', 'stell', '立場；職位；位置', { en: 'position, stance', level: 'B2' });
const N_EINFLUSS = n('Einfluss', 'Ein+fluss', 'm', '¨-e', 'fließ', '影響、影響力', { en: 'influence', level: 'B2' });
const N_KENNTNIS = n('Kenntnis', 'Kennt+nis', 'f', '-se', 'kenn', '認識、知悉、知識', { en: 'knowledge, notice', level: 'B2' });
const N_BETRACHT = n('Betracht', 'Be+tracht', 'm', 'ohne', 'tracht', '考量、考慮（多用於固定片語）', { en: 'consideration', level: 'B2' });
const N_ZWEIFEL = n('Zweifel', 'Zweifel', 'm', '-', 'zweifel', '懷疑', { en: 'doubt', level: 'B2' });
const N_VERANTWORTUNG = n('Verantwortung', 'Ver+antwort+ung', 'f', 'ohne', 'antwort', '責任', { en: 'responsibility', level: 'B2' });
const N_VERGLEICH = n('Vergleich', 'Ver+gleich', 'm', '-e', 'gleich', '比較、對照', { en: 'comparison', level: 'B1' });
const N_ENTSCHEIDUNG = n('Entscheidung', 'Ent+scheid+ung', 'f', '-en', 'scheid', '決定', { en: 'decision', level: 'B1' });
const N_VEREINBARUNG = n('Vereinbarung', 'Ver+einbar+ung', 'f', '-en', 'einbar', '協議、約定', { en: 'agreement', level: 'B2' });
const N_WAHL = n('Wahl', 'Wahl', 'f', '-en', 'wähl', '選擇；選舉', { en: 'choice; election', level: 'B1' });
const N_MASSNAHME = n('Maßnahme', 'Maß+nahme', 'f', '-n', 'nehm', '措施、對策', { en: 'measure, action', level: 'B2' });
const N_LOESUNG = n('Lösung', 'Lös+ung', 'f', '-en', 'lös', '解決方案', { en: 'solution', level: 'B1' });
const N_ANERKENNUNG = n('Anerkennung', 'An+er+kenn+ung', 'f', 'ohne', 'kenn', '認可、肯定；學歷承認', { en: 'recognition, approval', level: 'B2' });
const N_BEACHTUNG = n('Beachtung', 'Be+acht+ung', 'f', 'ohne', 'acht', '注意、重視', { en: 'attention, notice', level: 'B2' });
const N_ZUSTIMMUNG = n('Zustimmung', 'Zu+stimm+ung', 'f', 'ohne', 'stimm', '贊同、同意', { en: 'approval, consent', level: 'B2' });
const N_GANG = n('Gang', 'Gang', 'm', '¨-e', 'geh', '進程、運作；走廊；步態', { en: 'course, motion; corridor', level: 'B1' });
const N_KRAFT = n('Kraft', 'Kraft', 'f', '¨-e', 'kraft', '力量；效力', { en: 'force, validity', level: 'B1' });
const N_SPIEL = n('Spiel', 'Spiel', 'n', '-e', 'spiel', '遊戲；比賽；賭注', { en: 'game; play', level: 'B1' });
const N_VORDERGRUND = n('Vordergrund', 'Vorder+grund', 'm', '¨-e', 'grund', '前景、首要位置', { en: 'foreground', level: 'B2' });
const N_VERBINDUNG = n('Verbindung', 'Ver+bind+ung', 'f', '-en', 'bind', '連結、聯繫、關係', { en: 'connection, contact', level: 'B1' });
const N_WIDERSPRUCH = n('Widerspruch', 'Wider+spruch', 'm', '¨-e', 'sprech', '矛盾、反駁、異議', { en: 'contradiction; objection', level: 'B2' });
const N_ROLLE = n('Rolle', 'Rolle', 'f', '-n', 'rolle', '角色；捲筒', { en: 'role', level: 'B1' });
const N_KRITIK = n('Kritik', 'Kritik', 'f', '-en', 'kritik', '批評、評論', { en: 'criticism', level: 'B1' });

// Shared single-verb equivalents (referenced in multiple NVV items)
const S_BEZWEIFELN = v('bezweifeln', 'be+zweifeln', 'zweifel', '懷疑、質疑', { gov: '+Akk', en: 'doubt, question', level: 'B2' });
const S_AUSDRUECKEN = v('ausdrücken', 'aus|drücken', 'druck', '表達', { gov: '+Akk', en: 'express', level: 'B1' });
const S_ANSPRECHEN = v('ansprechen', 'an|sprechen', 'sprech', '搭話；提及話題；吸引', { en: 'address; appeal to', level: 'B2' });

export const NVV: Nvv[] = [
  // ── stellen ──
  {
    id: 'zur-verfuegung-stellen',
    phrase: 'zur Verfügung stellen',
    noun: N_VERFUEGUNG,
    verb: V_STELLEN,
    simple: v('bereitstellen', 'bereit|stellen', 'stell', '提供、準備好供使用', { gov: '+Akk', en: 'provide, make available', level: 'B2' }),
    gloss: '提供、讓……可供使用',
    en: 'make available, provide',
    register: '書面',
    example: ex(
      'Die Bibliothek stellt allen Studierenden kostenlose Arbeitsplätze zur Verfügung.',
      ['stellt'],
      '圖書館提供所有大學生免費的工作座位。',
    ),
  },
  {
    id: 'in-frage-stellen',
    phrase: 'in Frage stellen',
    noun: N_FRAGE,
    verb: V_STELLEN,
    simple: S_BEZWEIFELN,
    gloss: '質疑、對……提出疑問',
    en: 'question, call into question',
    register: '中性',
    example: ex(
      'Nach dem neuen Gutachten stellte niemand mehr die Sicherheit der Brücke in Frage.',
      ['stellte'],
      '有了這份新的鑑定報告之後，再也沒人質疑這座橋的安全性了。',
    ),
  },
  {
    id: 'einen-antrag-stellen',
    phrase: 'einen Antrag stellen',
    noun: N_ANTRAG,
    verb: V_STELLEN,
    simple: v('beantragen', 'be+antragen', 'trag', '申請、提出提案', { gov: '+Akk', en: 'apply for', level: 'B2' }),
    gloss: '提出申請、提案',
    en: 'submit an application',
    register: '中性',
    example: ex(
      'Wer ein Stipendium erhalten möchte, muss bis Ende Mai einen Antrag stellen.',
      ['stellen'],
      '想獲得獎學金的人，必須在五月底前提出申請。',
    ),
  },
  {
    id: 'in-aussicht-stellen',
    phrase: 'in Aussicht stellen',
    noun: N_AUSSICHT,
    verb: V_STELLEN,
    gloss: '允諾前景、預告可能給予',
    en: 'hold out the prospect of',
    register: '書面',
    example: ex(
      'Die Geschäftsleitung hat den Beschäftigten für das nächste Jahr eine Prämie in Aussicht gestellt.',
      ['gestellt'],
      '公司高層向員工預告明年可能會發放獎金。',
    ),
  },
  {
    id: 'zur-diskussion-stellen',
    phrase: 'zur Diskussion stellen',
    noun: N_DISKUSSION,
    verb: V_STELLEN,
    gloss: '提出供討論、付諸討論',
    en: 'put up for discussion',
    register: '書面',
    example: ex(
      'Auf der heutigen Sitzung möchten wir den neuen Entwurf zur Diskussion stellen.',
      ['stellen'],
      '在今天的會議上，我們想將新的草案提出來討論。',
    ),
  },
  {
    id: 'unter-beweis-stellen',
    phrase: 'unter Beweis stellen',
    noun: N_BEWEIS,
    verb: V_STELLEN,
    simple: v('beweisen', 'be+weisen', 'weis', '證明、證實', { gov: '+Akk', en: 'prove, demonstrate', level: 'B1' }),
    gloss: '展現並證明（能力、實力）',
    en: 'prove, demonstrate',
    register: '書面',
    example: ex(
      'In der Praxisphase konnte sie ihr Organisationstalent eindrucksvoll unter Beweis stellen.',
      ['stellen'],
      '在實習階段，她出色地證明了自己的組織能力。',
    ),
  },

  // ── bringen ──
  {
    id: 'zum-ausdruck-bringen',
    phrase: 'zum Ausdruck bringen',
    noun: N_AUSDRUCK,
    verb: V_BRINGEN,
    simple: S_AUSDRUECKEN,
    gloss: '表達、流露出',
    en: 'express',
    register: '書面',
    example: ex(
      'In seiner Rede brachte der Bürgermeister seine Wertschätzung für die ehrenamtliche Arbeit zum Ausdruck.',
      ['brachte'],
      '市長在演說中表達了對志工工作的肯定與感謝。',
    ),
  },
  {
    id: 'zur-sprache-bringen',
    phrase: 'zur Sprache bringen',
    noun: N_SPRACHE,
    verb: V_BRINGEN,
    simple: S_ANSPRECHEN,
    gloss: '主動提及、提出來談',
    en: 'bring up, raise',
    register: '中性',
    example: ex(
      'Sie hat das Problem der langen Wartezeiten direkt im Gespräch zur Sprache gebracht.',
      ['gebracht'],
      '她在對話中直接把等待時間過長的問題提出來談。',
    ),
  },
  {
    id: 'zum-abschluss-bringen',
    phrase: 'zum Abschluss bringen',
    noun: N_ABSCHLUSS,
    verb: V_BRINGEN,
    simple: v('abschließen', 'ab|schließen', 'schließ', '完成、畢業；鎖門；簽訂合約或保險', { en: 'complete; lock; conclude', level: 'B1' }),
    gloss: '完成、使……圓滿結束',
    en: 'bring to a conclusion',
    register: '書面',
    example: ex(
      'Trotz kleiner Verzögerungen wollen wir das Projekt noch vor dem Herbst zum Abschluss bringen.',
      ['bringen'],
      '儘管有些小延誤，我們仍想在秋天前把這個專案完成。',
    ),
  },
  {
    id: 'in-erfahrung-bringen',
    phrase: 'in Erfahrung bringen',
    noun: N_ERFAHRUNG,
    verb: V_BRINGEN,
    simple: v('erfahren', 'er+fahren', 'fahr', '得知、獲悉；經歷', { aux: 'haben', gov: '+Akk / von +Dat', en: 'learn, find out; experience', level: 'B1' }),
    gloss: '打聽到、查明、獲悉',
    en: 'find out',
    register: '書面',
    example: ex(
      'Die Journalistin versuchte, die genauen Hintergründe des Vorfalls in Erfahrung zu bringen.',
      ['bringen'],
      '那位記者試圖查明這起事件的確切背景。',
    ),
  },
  {
    id: 'zu-ende-bringen',
    phrase: 'zu Ende bringen',
    noun: N_ENDE,
    verb: V_BRINGEN,
    simple: v('beenden', 'be+enden', 'end', '結束、終止', { gov: '+Akk', en: 'end, finish', level: 'B1' }),
    gloss: '把……做完、徹底完成',
    en: 'finish, see through',
    register: '中性',
    example: ex(
      'Erst wenn wir diese Aufgabe zu Ende gebracht haben, beginnen wir mit dem nächsten Kapitel.',
      ['gebracht'],
      '等到我們把這項任務徹底做完之後，才開始下一章。',
    ),
  },

  // ── kommen ──
  {
    id: 'in-frage-kommen',
    phrase: 'in Frage kommen',
    noun: N_FRAGE,
    verb: V_KOMMEN,
    gloss: '納入考慮、適用、有可能',
    en: 'be an option, be possible',
    register: '中性',
    example: ex(
      'Für diese Position kommt nur eine Person mit mehrjähriger Berufserfahrung in Frage.',
      ['kommt'],
      '這個職位只考慮有多年工作經驗的人選。',
    ),
  },
  {
    id: 'zum-ausdruck-kommen',
    phrase: 'zum Ausdruck kommen',
    noun: N_AUSDRUCK,
    verb: V_KOMMEN,
    simple: S_AUSDRUECKEN,
    passive: true,
    gloss: '表現出來、顯露出來',
    en: 'be expressed, show',
    register: '書面',
    example: ex(
      'In dem Brief kam seine große Enttäuschung deutlich zum Ausdruck.',
      ['kam'],
      '在信中，他極大的失望清楚地顯露了出來。',
    ),
  },
  {
    id: 'zur-sprache-kommen',
    phrase: 'zur Sprache kommen',
    noun: N_SPRACHE,
    verb: V_KOMMEN,
    simple: S_ANSPRECHEN,
    passive: true,
    gloss: '被提及、被談論到',
    en: 'come up, be mentioned',
    register: '中性',
    example: ex(
      'Während der gesamten Besprechung ist das Thema Urlaubsplanung gar nicht zur Sprache gekommen.',
      ['gekommen'],
      '在整場會議期間，休假規劃這個話題完全沒有被提及。',
    ),
  },
  {
    id: 'zum-einsatz-kommen',
    phrase: 'zum Einsatz kommen',
    noun: N_EINSATZ,
    verb: V_KOMMEN,
    simple: v('einsetzen', 'ein|setzen', 'setz', '投入、使用；派任', { en: 'deploy, use', level: 'B2' }),
    passive: true,
    gloss: '投入使用、派上用場',
    en: 'be used, be deployed',
    register: '書面',
    example: ex(
      'Bei der Sanierung des Altbaus kommen ausschließlich umweltfreundliche Materialien zum Einsatz.',
      ['kommen'],
      '這棟老建築翻修時，一律採用環保建材。',
    ),
  },
  {
    id: 'zu-einem-ergebnis-kommen',
    phrase: 'zu einem Ergebnis kommen',
    noun: N_ERGEBNIS,
    verb: V_KOMMEN,
    gloss: '得出結果、達成結論',
    en: 'reach a conclusion',
    register: '中性',
    example: ex(
      'Nach langen Verhandlungen sind beide Seiten endlich zu einem gemeinsamen Ergebnis gekommen.',
      ['gekommen'],
      '經過漫長談判，雙方終於達成了共同的結論。',
    ),
  },

  // ── nehmen ──
  {
    id: 'in-kauf-nehmen',
    phrase: 'in Kauf nehmen',
    noun: N_KAUF,
    verb: V_NEHMEN,
    simple: v('hinnehmen', 'hin|nehmen', 'nehm', '忍受、無奈接受', { gov: '+Akk', en: 'accept, put up with', level: 'B2' }),
    gloss: '無奈接受、承擔（不利條件）',
    en: 'put up with, accept',
    register: '中性',
    example: ex(
      'Für die ruhige Lage am Stadtrand nimmt er den längeren Arbeitsweg gern in Kauf.',
      ['nimmt'],
      '為了市郊安靜的居住環境，他樂意承擔較長的通勤路程。',
    ),
  },
  {
    id: 'in-anspruch-nehmen',
    phrase: 'in Anspruch nehmen',
    noun: N_ANSPRUCH,
    verb: V_NEHMEN,
    simple: v('beanspruchen', 'be+anspruchen', 'sprech', '佔用、使用、要求享有', { gov: '+Akk', en: 'claim, take up', level: 'B2' }),
    gloss: '使用（服務、權利）；佔用（時間、精力）',
    en: 'make use of; take up (time)',
    register: '書面',
    example: ex(
      'Die Reparatur der Heizungsanlage hat leider mehr Zeit in Anspruch genommen als geplant.',
      ['genommen'],
      '暖氣系統的維修可惜比原定計畫佔用了更多時間。',
    ),
  },
  {
    id: 'ruecksicht-nehmen-auf',
    phrase: 'Rücksicht nehmen auf',
    noun: N_RUECKSICHT,
    verb: V_NEHMEN,
    prep: 'auf',
    prepCase: 'akk',
    simple: v('berücksichtigen', 'be+rücksichtigen', 'seh', '考慮、顧及', { gov: '+Akk', en: 'take into account', level: 'B2' }),
    gloss: '體諒、顧及（+Akk）',
    en: 'show consideration for',
    register: '中性',
    example: ex(
      'Im Mehrfamilienhaus sollte man abends auf die Nachbarn Rücksicht nehmen.',
      ['nehmen'],
      '在集合住宅裡，晚上應該顧及鄰居的感受。',
    ),
  },
  {
    id: 'bezug-nehmen-auf',
    phrase: 'Bezug nehmen auf',
    noun: N_BEZUG,
    verb: V_NEHMEN,
    prep: 'auf',
    prepCase: 'akk',
    simple: v('beziehen', 'be+ziehen', 'zieh', '涉及、指涉、以……為依據', { refl: true, gov: 'auf +Akk', en: 'refer to', level: 'B2' }),
    gloss: '提及、援引、針對……回覆（+Akk）',
    en: 'refer to',
    register: '書面',
    example: ex(
      'Mit diesem Schreiben nehme ich Bezug auf unser gestriges Telefonat.',
      ['nehme'],
      '謹以此函回覆我們昨天的通話。',
    ),
  },
  {
    id: 'stellung-nehmen-zu',
    phrase: 'Stellung nehmen zu',
    noun: N_STELLUNG,
    verb: V_NEHMEN,
    prep: 'zu',
    prepCase: 'dat',
    simple: v('äußern', 'äußern', 'äußer', '表達意見、表態', { refl: true, gov: 'zu +Dat', en: 'comment on', level: 'B2' }),
    gloss: '對……表明立場、表態（+Dat）',
    en: 'comment on, take a position on',
    register: '書面',
    example: ex(
      'Der Sprecher des Ministeriums wollte noch nicht zu den aktuellen Vorwürfen Stellung nehmen.',
      ['nehmen'],
      '部門發言人暫時不願對目前的指控表態。',
    ),
  },
  {
    id: 'einfluss-nehmen-auf',
    phrase: 'Einfluss nehmen auf',
    noun: N_EINFLUSS,
    verb: V_NEHMEN,
    prep: 'auf',
    prepCase: 'akk',
    simple: v('beeinflussen', 'be+einflussen', 'fließ', '影響', { gov: '+Akk', en: 'influence', level: 'B2' }),
    gloss: '對……施加影響（+Akk）',
    en: 'influence, exert influence on',
    register: '書面',
    example: ex(
      'Die Eltern versuchten nicht, auf die Studienwahl ihrer Tochter Einfluss zu nehmen.',
      ['nehmen'],
      '父母並沒有試圖去影響女兒選擇大學科系。',
    ),
  },
  {
    id: 'zur-kenntnis-nehmen',
    phrase: 'zur Kenntnis nehmen',
    noun: N_KENNTNIS,
    verb: V_NEHMEN,
    gloss: '知悉、記下、正式備悉',
    en: 'take note of',
    register: '書面',
    example: ex(
      'Der Vorstand nahm die Kritik der Mitglieder ohne weiteren Kommentar zur Kenntnis.',
      ['nahm'],
      '董事會知悉了成員們的批評，未再另行評論。',
    ),
  },

  // ── ziehen ──
  {
    id: 'in-betracht-ziehen',
    phrase: 'in Betracht ziehen',
    noun: N_BETRACHT,
    verb: V_ZIEHEN,
    simple: v('erwägen', 'er+wägen', 'wäg', '考慮、斟酌', { gov: '+Akk', en: 'consider, contemplate', level: 'C1' }),
    gloss: '納入考量、仔細考慮',
    en: 'take into consideration, take into account',
    register: '書面',
    example: ex(
      'Wir sollten auch eine Verschiebung des Termins ernsthaft in Betracht ziehen.',
      ['ziehen'],
      '我們也應該認真考慮延後這個期限。',
    ),
  },
  {
    id: 'in-zweifel-ziehen',
    phrase: 'in Zweifel ziehen',
    noun: N_ZWEIFEL,
    verb: V_ZIEHEN,
    simple: S_BEZWEIFELN,
    gloss: '懷疑、質疑',
    en: 'cast doubt on',
    register: '書面',
    example: ex(
      'Niemand im Ausschuss zog die Glaubwürdigkeit der vorgelegten Zahlen in Zweifel.',
      ['zog'],
      '委員會裡沒有人質疑這份提交數據的可信度。',
    ),
  },
  {
    id: 'zur-verantwortung-ziehen',
    phrase: 'zur Verantwortung ziehen',
    noun: N_VERANTWORTUNG,
    verb: V_ZIEHEN,
    gloss: '追究責任、問責',
    en: 'hold accountable',
    register: '書面',
    example: ex(
      'Für den Datenverlust wurden die zuständigen Abteilungsleiter zur Verantwortung gezogen.',
      ['gezogen'],
      '負責的部門主管因資料遺失而被追究責任。',
    ),
  },
  {
    id: 'einen-vergleich-ziehen',
    phrase: 'einen Vergleich ziehen',
    noun: N_VERGLEICH,
    verb: V_ZIEHEN,
    simple: v('vergleichen', 'ver+gleichen', 'gleich', '把……與……比較', { gov: 'mit +Dat', en: 'compare with', level: 'B1' }),
    gloss: '做比較、加以對照',
    en: 'draw a comparison',
    register: '書面',
    example: ex(
      'In dem Aufsatz zieht die Autorin einen direkten Vergleich zwischen beiden Bildungssystemen.',
      ['zieht'],
      '作者在這篇文章中直接比較了兩種教育體系。',
    ),
  },

  // ── treffen ──
  {
    id: 'eine-entscheidung-treffen',
    phrase: 'eine Entscheidung treffen',
    noun: N_ENTSCHEIDUNG,
    verb: V_TREFFEN,
    simple: v('entscheiden', 'ent+scheiden', 'scheid', '決定', { gov: '+Akk / über +Akk', en: 'decide', level: 'B1' }),
    gloss: '做出決定',
    en: 'make a decision',
    register: '中性',
    example: ex(
      'Vor dem Umzug ins Ausland musste die Familie eine schwierige Entscheidung treffen.',
      ['treffen'],
      '在搬到國外之前，這家人必須做出一個艱難的決定。',
    ),
  },
  {
    id: 'eine-vereinbarung-treffen',
    phrase: 'eine Vereinbarung treffen',
    noun: N_VEREINBARUNG,
    verb: V_TREFFEN,
    simple: v('vereinbaren', 'ver+einbaren', 'einbar', '約定、商定', { gov: '+Akk', en: 'agree on, arrange', level: 'B2' }),
    gloss: '達成協議、做出約定',
    en: 'make an agreement',
    register: '書面',
    example: ex(
      'Die beiden Firmen haben eine verbindliche Vereinbarung über die Lieferfristen getroffen.',
      ['getroffen'],
      '這兩家公司就交貨期限達成了具約束力的協議。',
    ),
  },
  {
    id: 'eine-wahl-treffen',
    phrase: 'eine Wahl treffen',
    noun: N_WAHL,
    verb: V_TREFFEN,
    simple: v('wählen', 'wählen', 'wähl', '選擇；投票選舉', { gov: '+Akk', en: 'choose, select', level: 'B1' }),
    gloss: '做出選擇',
    en: 'make a choice',
    register: '中性',
    example: ex(
      'Bei so vielen Kursangeboten fällt es nicht leicht, eine gute Wahl zu treffen.',
      ['treffen'],
      '面對這麼多課程選項，要做出好選擇並不容易。',
    ),
  },
  {
    id: 'eine-massnahme-treffen',
    phrase: 'eine Maßnahme treffen',
    noun: N_MASSNAHME,
    verb: V_TREFFEN,
    gloss: '採取措施、實施對策',
    en: 'take a measure',
    register: '書面',
    example: ex(
      'Die Stadtverwaltung traf sofort eine wirksame Maßnahme gegen den zunehmenden Verkehrslärm.',
      ['traf'],
      '市政府立即採取了有效措施來因應日益增加的交通噪音。',
    ),
  },

  // ── finden ──
  {
    id: 'eine-loesung-finden',
    phrase: 'eine Lösung finden',
    noun: N_LOESUNG,
    verb: V_FINDEN,
    simple: v('lösen', 'lösen', 'lös', '解決', { gov: '+Akk', en: 'solve', level: 'B1' }),
    gloss: '找到解決辦法',
    en: 'find a solution',
    register: '中性',
    example: ex(
      'Gemeinsam mit dem Kundendienst konnten wir rasch eine praktische Lösung finden.',
      ['finden'],
      '我們與客服一起迅速找到了實用的解決辦法。',
    ),
  },
  {
    id: 'anerkennung-finden',
    phrase: 'Anerkennung finden',
    noun: N_ANERKENNUNG,
    verb: V_FINDEN,
    simple: v('anerkennen', 'an|er+kennen', 'kenn', '正式承認、認可（學歷、成就）', { gov: '+Akk', en: 'officially recognize', level: 'B2' }),
    passive: true,
    gloss: '獲得認可、受到肯定',
    en: 'gain recognition',
    register: '書面',
    example: ex(
      'Ihre langjährige Forschung findet inzwischen auch international große Anerkennung.',
      ['findet'],
      '她多年的研究如今在國際上也獲得了高度肯定。',
    ),
  },
  {
    id: 'beachtung-finden',
    phrase: 'Beachtung finden',
    noun: N_BEACHTUNG,
    verb: V_FINDEN,
    simple: v('beachten', 'be+achten', 'acht', '注意、遵守', { gov: '+Akk', en: 'pay attention to', level: 'B2' }),
    passive: true,
    gloss: '受到重視、引起注意',
    en: 'receive attention',
    register: '書面',
    example: ex(
      'In der öffentlichen Debatte fand dieser wichtige Aspekt bisher kaum Beachtung.',
      ['fand'],
      '在公共辯論中，這個重要面向至今幾乎未受到重視。',
    ),
  },
  {
    id: 'zustimmung-finden',
    phrase: 'Zustimmung finden',
    noun: N_ZUSTIMMUNG,
    verb: V_FINDEN,
    simple: v('zustimmen', 'zu|stimmen', 'stimm', '同意、贊成', { gov: '+Dat', en: 'agree, approve', level: 'B2' }),
    passive: true,
    gloss: '獲得贊同、得到支持',
    en: 'meet with approval',
    register: '書面',
    example: ex(
      'Der Vorschlag zur flexiblen Arbeitszeit hat in der Belegschaft breite Zustimmung gefunden.',
      ['gefunden'],
      '彈性工時的提案在全體員工中獲得了廣泛贊同。',
    ),
  },

  // ── setzen ──
  {
    id: 'in-gang-setzen',
    phrase: 'in Gang setzen',
    noun: N_GANG,
    verb: V_SETZEN,
    simple: v('starten', 'starten', 'start', '啟動、開始', { aux: 'haben/sein', gov: '+Akk', en: 'start, set in motion', level: 'B1' }),
    gloss: '啟動、使……開始運轉',
    en: 'set in motion',
    register: '書面',
    example: ex(
      'Mit dieser Reform setzte die Regierung eine langfristige Umstellung im Energiesektor in Gang.',
      ['setzte'],
      '政府藉由這項改革啟動了能源產業的長期轉型。',
    ),
  },
  {
    id: 'in-kraft-setzen',
    phrase: 'in Kraft setzen',
    noun: N_KRAFT,
    verb: V_SETZEN,
    gloss: '使（法律、規定）生效實施',
    en: 'put into force',
    register: '書面',
    example: ex(
      'Das Parlament hat die neue Verordnung bereits zum Jahresbeginn in Kraft gesetzt.',
      ['gesetzt'],
      '議會早在年初就已讓這項新法規生效實施。',
    ),
  },
  {
    id: 'in-kenntnis-setzen',
    phrase: 'in Kenntnis setzen',
    noun: N_KENNTNIS,
    verb: V_SETZEN,
    simple: v('informieren', 'informieren', 'informier', '通知、告知', { gov: 'über +Akk', en: 'inform about', level: 'B1' }),
    gloss: '正式通知、告知（某人某事）',
    en: 'inform, notify',
    register: '書面',
    example: ex(
      'Bitte setzen Sie mich rechtzeitig über mögliche Änderungen im Zeitplan in Kenntnis.',
      ['setzen'],
      '若時程表可能有任何變動，請及早正式通知我。',
    ),
  },
  {
    id: 'aufs-spiel-setzen',
    phrase: 'aufs Spiel setzen',
    noun: N_SPIEL,
    verb: V_SETZEN,
    simple: v('riskieren', 'riskieren', 'riskier', '冒……的風險', { gov: '+Akk', en: 'risk, jeopardize', level: 'B2' }),
    gloss: '拿……去冒險、把……當賭注',
    en: 'risk, put at stake',
    register: '中性',
    example: ex(
      'Wegen eines kurzfristigen Gewinns sollte man das Vertrauen der Kunden nicht aufs Spiel setzen.',
      ['setzen'],
      '不該為了短期獲利而拿客戶的信任去冒險。',
    ),
  },

  // ── stehen ──
  {
    id: 'zur-verfuegung-stehen',
    phrase: 'zur Verfügung stehen',
    noun: N_VERFUEGUNG,
    verb: V_STEHEN,
    gloss: '可供使用、隨時待命',
    en: 'be available',
    register: '中性',
    example: ex(
      'Bei technischen Fragen steht Ihnen unser Supportteam montags bis freitags zur Verfügung.',
      ['steht'],
      '若遇到技術問題，我們的支援團隊週一至週五皆隨時提供協助。',
    ),
  },
  {
    id: 'im-vordergrund-stehen',
    phrase: 'im Vordergrund stehen',
    noun: N_VORDERGRUND,
    verb: V_STEHEN,
    gloss: '居於首要位置、成為焦點',
    en: 'be in the foreground, be the focus',
    register: '中性',
    example: ex(
      'Bei diesem Austauschprogramm steht der direkte Kontakt zwischen den Teilnehmenden im Vordergrund.',
      ['steht'],
      '在這項交流計畫中，參與者之間的直接互動是最核心的重點。',
    ),
  },
  {
    id: 'in-verbindung-stehen-mit',
    phrase: 'in Verbindung stehen mit',
    noun: N_VERBINDUNG,
    verb: V_STEHEN,
    prep: 'mit',
    prepCase: 'dat',
    gloss: '與……保持聯繫；與……有關聯（+Dat）',
    en: 'be in contact with; be connected with',
    register: '書面',
    example: ex(
      'Unser Institut steht seit vielen Jahren mit mehreren europäischen Hochschulen in Verbindung.',
      ['steht'],
      '我們研究所多年來與多所歐洲大學保持聯繫。',
    ),
  },
  {
    id: 'im-widerspruch-stehen-zu',
    phrase: 'im Widerspruch stehen zu',
    noun: N_WIDERSPRUCH,
    verb: V_STEHEN,
    prep: 'zu',
    prepCase: 'dat',
    simple: v('widersprechen', 'wider+sprechen', 'sprech', '反駁、違背、相矛盾', { gov: '+Dat', en: 'contradict', level: 'B2' }),
    gloss: '與……相矛盾、相抵觸（+Dat）',
    en: 'contradict, be at odds with',
    register: '書面',
    example: ex(
      'Seine aktuelle Aussage steht im Widerspruch zu dem früheren Bericht.',
      ['steht'],
      '他目前的說法與早先的報告互相矛盾。',
    ),
  },
  {
    id: 'zur-diskussion-stehen',
    phrase: 'zur Diskussion stehen',
    noun: N_DISKUSSION,
    verb: V_STEHEN,
    gloss: '正在討論中、成為議題',
    en: 'be under discussion',
    register: '書面',
    example: ex(
      'Eine Erhöhung der Gebühren stand in diesem Jahr überhaupt nicht zur Diskussion.',
      ['stand'],
      '今年根本沒有討論到調漲費用的問題。',
    ),
  },

  // ── treten ──
  {
    id: 'in-kraft-treten',
    phrase: 'in Kraft treten',
    noun: N_KRAFT,
    verb: V_TRETEN,
    gloss: '（法律、條約、規定）開始生效',
    en: 'come into force',
    register: '書面',
    example: ex(
      'Das neue Datenschutzgesetz ist am ersten Juli in Kraft getreten.',
      ['getreten'],
      '新的個資保護法已於七月一日正式生效。',
    ),
  },
  {
    id: 'in-verbindung-treten-mit',
    phrase: 'in Verbindung treten mit',
    noun: N_VERBINDUNG,
    verb: V_TRETEN,
    prep: 'mit',
    prepCase: 'dat',
    simple: v('kontaktieren', 'kontaktieren', 'kontaktier', '聯繫、聯絡', { gov: '+Akk', en: 'contact', level: 'B1' }),
    gloss: '與……取得聯繫（+Dat）',
    en: 'get in touch with',
    register: '書面',
    example: ex(
      'Nach der Messe traten mehrere potenzielle Partner mit unserem Büro in Verbindung.',
      ['traten'],
      '展覽結束後，好幾位潛在合作夥伴主動與我們辦公室聯繫。',
    ),
  },

  // ── spielen ──
  {
    id: 'eine-rolle-spielen',
    phrase: 'eine Rolle spielen',
    noun: N_ROLLE,
    verb: V_SPIELEN,
    gloss: '扮演角色、舉足輕重、有影響',
    en: 'play a role',
    register: '中性',
    example: ex(
      'Bei der Wahl des Studienorts spielen die Lebenshaltungskosten oft eine wichtige Rolle.',
      ['spielen'],
      '選擇留學地點時，生活開銷往往扮演重要角色。',
    ),
  },

  // ── üben ──
  {
    id: 'kritik-ueben-an',
    phrase: 'Kritik üben an',
    noun: N_KRITIK,
    verb: V_UEBEN,
    prep: 'an',
    prepCase: 'dat',
    simple: v('kritisieren', 'kritisieren', 'kritisier', '批評', { gov: '+Akk', en: 'criticize', level: 'B1' }),
    gloss: '對……提出批評（+Dat）',
    en: 'criticize',
    register: '書面',
    example: ex(
      'Viele Fahrgäste übten scharfe Kritik an den wiederholten Zugausfällen.',
      ['übten'],
      '許多乘客嚴厲批評一再發生的列車停駛。',
    ),
  },
];

export const FUNC_VERB_WORDS = new Map<string, DeWord>(
  NVV.map((item) => [item.verb.text, item.verb]),
);

/** Strips the trailing functional verb (and optional trailing preposition): 'zur Verfügung stellen' → 'zur Verfügung'. */
export function nounPartOf(item: Pick<Nvv, 'phrase' | 'verb' | 'prep'>): string {
  const suffix = item.prep ? ` ${item.verb.text} ${item.prep}` : ` ${item.verb.text}`;
  return item.phrase.endsWith(suffix) ? item.phrase.slice(0, -suffix.length) : item.phrase;
}

/** Replaces the functional verb in `phrase` with `＿＿`: 'Rücksicht nehmen auf' → 'Rücksicht ＿＿ auf'. */
export function blankVerbInPhrase(item: Pick<Nvv, 'phrase' | 'verb' | 'prep'>): string {
  const suffix = item.prep ? ` ${item.verb.text} ${item.prep}` : ` ${item.verb.text}`;
  if (!item.phrase.endsWith(suffix)) return item.phrase;
  const head = item.phrase.slice(0, -suffix.length);
  return item.prep ? `${head} ＿＿ ${item.prep}` : `${head} ＿＿`;
}

/** Additional valid German functional verbs outside this dataset, excluded from quiz distractors. */
const EXTRA_COMPETING_VERBS: Record<string, readonly string[]> = {
  'in Betracht': ['kommen'],
  'in Zweifel': ['stellen'],
  'in Gang': ['bringen', 'kommen'],
  'zum Abschluss': ['kommen'],
  'zu Ende': ['kommen'],
  'in Aussicht': ['stehen'],
  'zum Einsatz': ['bringen'],
  'in Verbindung': ['bringen'],
  'in Kraft': ['stehen'],
  'zur Kenntnis': ['bringen'],
};

/** Every functional verb that validly pairs with this item's noun phrase (in NVV or common German). */
export function competingVerbsFor(item: Nvv): Set<string> {
  const part = nounPartOf(item);
  const partLower = part.toLowerCase();
  const set = new Set<string>();
  for (const entry of NVV) {
    if (nounPartOf(entry).toLowerCase() === partLower) {
      set.add(entry.verb.text);
    }
  }
  for (const extra of EXTRA_COMPETING_VERBS[part] ?? []) {
    set.add(extra);
  }
  return set;
}

function stableHash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function shuffle<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Deterministic 4-choice options for SSR and initial hydration. */
export function buildDeterministicVerbOptions(itemIndex: number): string[] {
  const item = NVV[itemIndex];
  const answer = item.verb.text;
  const blocked = competingVerbsFor(item);
  const candidates = VERB_ORDER.filter((verb) => verb !== answer && !blocked.has(verb));
  const distractors = [...candidates]
    .sort((a, b) => stableHash(`${item.id}:d:${a}`) - stableHash(`${item.id}:d:${b}`))
    .slice(0, 3);
  return [answer, ...distractors].sort(
    (a, b) => stableHash(`${item.id}:o:${a}`) - stableHash(`${item.id}:o:${b}`),
  );
}

/** Randomized 4-choice options excluding competing valid functional verbs. */
export function buildRandomVerbOptions(itemIndex: number): string[] {
  const item = NVV[itemIndex];
  const answer = item.verb.text;
  const blocked = competingVerbsFor(item);
  const candidates = VERB_ORDER.filter((verb) => verb !== answer && !blocked.has(verb));
  const distractors = shuffle(candidates).slice(0, 3);
  return shuffle([answer, ...distractors]);
}
