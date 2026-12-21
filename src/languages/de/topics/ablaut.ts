/**
 * German ablaut noun families (AG-DE-6): strong-verb stems forming nouns
 * mostly without a suffix. The vowel is that of the past (stand → Stand), u
 * (ziehen → Zug → Anzug, Bezug, Umzug…), or unchanged (fallen → Fall).
 * Plan: docs/german-plan.md〈2a〉. Spec: docs/antigravity/AG-DE-6-ablaut.md.
 *
 * Conventions:
 * - Noun `morph` uses `+` only (never `|`): An+zug, Wider+stand, Unter+schrift.
 * - Verb `aux` matches existing entries in rootMatrix.ts / twoWay.ts / confusables.ts.
 * - Every noun in `pairs` reuses the exact DeWord object from `nouns`.
 */
import type { DeWord, Gender } from '../lexicon';

export interface AblautPair {
  noun: DeWord;
  verb: DeWord;
  /** Whether the prefixed noun and verb still share the same core meaning. */
  same: boolean;
  note?: string;
}

export interface AblautFamily {
  /** Family id, matching DeWord.root (e.g. 'zieh'). */
  id: string;
  /** Strong base verb (no prefix in morph). */
  verb: DeWord;
  /** Three principal forms separated by ' – ' (U+2013): 'ziehen – zog – gezogen'. */
  principal: string;
  /** Standalone base noun (der Zug) or bound stem ({ bound: 'trag', gender: 'm' }). */
  base: DeWord | { bound: string; gender: Gender };
  /** Prefixed nouns formed on `base` (≥ 4). */
  nouns: DeWord[];
  /** Prefixed noun vs same-prefix verb comparisons (≥ 2). */
  pairs: AblautPair[];
  note?: string;
}

export const isDeWordBase = (base: AblautFamily['base']): base is DeWord => !('bound' in base);
export const baseSpellingOf = (base: AblautFamily['base']): string => ('bound' in base ? base.bound : base.text);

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

// 1. zieh — der Zug
const ziehAnzug = n('Anzug', 'An+zug', 'm', '¨-e', 'zieh', '西裝、套裝', { en: 'suit', level: 'B1' });
const ziehBezug = n('Bezug', 'Be+zug', 'm', '¨-e', 'zieh', '關聯、提及；領取；被套／椅套', { en: 'reference; receipt; cover', level: 'B2' });
const ziehUmzug = n('Umzug', 'Um+zug', 'm', '¨-e', 'zieh', '搬家；節慶遊行', { en: 'move; parade', level: 'B1' });
const ziehVorzug = n('Vorzug', 'Vor+zug', 'm', '¨-e', 'zieh', '優點、優先權', { en: 'advantage; preference', level: 'B2' });
const ziehEntzug = n('Entzug', 'Ent+zug', 'm', 'ohne', 'zieh', '剝奪、吊銷；戒斷', { en: 'withdrawal; revocation', level: 'C1' });
const ziehAuszug = n('Auszug', 'Aus+zug', 'm', '¨-e', 'zieh', '搬出；節錄、帳單明細', { en: 'move-out; excerpt; statement', level: 'B2' });
const ziehAbzug = n('Abzug', 'Ab+zug', 'm', '¨-e', 'zieh', '扣除額；撤軍；扳機；沖洗照片', { en: 'deduction; withdrawal; trigger', level: 'B2' });

// 2. steh — der Stand
const stehVerstand = n('Verstand', 'Ver+stand', 'm', 'ohne', 'steh', '理智、理解力', { en: 'mind, intellect', level: 'B2' });
const stehZustand = n('Zustand', 'Zu+stand', 'm', '¨-e', 'steh', '狀態、狀況', { en: 'state, condition', level: 'B2' });
const stehUmstand = n('Umstand', 'Um+stand', 'm', '¨-e', 'steh', '情況、環境；麻煩', { en: 'circumstance; fuss', level: 'B2' });
const stehAbstand = n('Abstand', 'Ab+stand', 'm', '¨-e', 'steh', '距離、間距', { en: 'distance, gap', level: 'B2' });
const stehWiderstand = n('Widerstand', 'Wider+stand', 'm', '¨-e', 'steh', '反抗、阻力、電阻', { en: 'resistance', level: 'B2' });
const stehAufstand = n('Aufstand', 'Auf+stand', 'm', '¨-e', 'steh', '起義、暴動', { en: 'uprising, revolt', level: 'C1' });
const stehBestand = n('Bestand', 'Be+stand', 'm', '¨-e', 'steh', '存貨、存量；存續', { en: 'stock, inventory; persistence', level: 'C1' });

// 3. fall — der Fall
const fallUnfall = n('Unfall', 'Un+fall', 'm', '¨-e', 'fall', '事故、意外', { en: 'accident', level: 'B1' });
const fallZufall = n('Zufall', 'Zu+fall', 'm', '¨-e', 'fall', '巧合、偶然', { en: 'coincidence, chance', level: 'B2' });
const fallEinfall = n('Einfall', 'Ein+fall', 'm', '¨-e', 'fall', '靈感、突然冒出的點子', { en: 'idea, inspiration', level: 'B2' });
const fallBeifall = n('Beifall', 'Bei+fall', 'm', 'ohne', 'fall', '掌聲、喝采', { en: 'applause', level: 'B2' });
const fallAbfall = n('Abfall', 'Ab+fall', 'm', '¨-e', 'fall', '垃圾、廢棄物；下降', { en: 'waste, trash; decline', level: 'B1' });
const fallAusfall = n('Ausfall', 'Aus+fall', 'm', '¨-e', 'fall', '取消、故障、停機、缺席', { en: 'failure, outage, cancellation', level: 'B2' });
const fallUeberfall = n('Überfall', 'Über+fall', 'm', '¨-e', 'fall', '搶劫、突襲', { en: 'robbery, raid', level: 'B2' });
const fallVorfall = n('Vorfall', 'Vor+fall', 'm', '¨-e', 'fall', '事件、意外事故', { en: 'incident', level: 'B2' });

// 4. schließ — der Schluss
const schliessBeschluss = n('Beschluss', 'Be+schluss', 'm', '¨-e', 'schließ', '決議、決定', { en: 'resolution, decision', level: 'B2' });
const schliessAbschluss = n('Abschluss', 'Ab+schluss', 'm', '¨-e', 'schließ', '畢業學歷；結尾；簽約締結', { en: 'degree; conclusion; closing', level: 'B1' });
const schliessAnschluss = n('Anschluss', 'An+schluss', 'm', '¨-e', 'schließ', '轉乘班次；接頭／網路連線；社交聯繫', { en: 'connection', level: 'B1' });
const schliessEntschluss = n('Entschluss', 'Ent+schluss', 'm', '¨-e', 'schließ', '個人決心、決定', { en: 'resolve, decision', level: 'B2' });
const schliessAusschluss = n('Ausschluss', 'Aus+schluss', 'm', '¨-e', 'schließ', '排除、除名', { en: 'exclusion', level: 'C1' });
const schliessVerschluss = n('Verschluss', 'Ver+schluss', 'm', '¨-e', 'schließ', '鎖扣、瓶蓋、拉鍊；密閉保管', { en: 'cap, fastener, lock', level: 'B2' });

// 5. greif — der Griff
const greifBegriff = n('Begriff', 'Be+griff', 'm', '-e', 'greif', '概念、術語', { en: 'concept, term', level: 'B2' });
const greifAngriff = n('Angriff', 'An+griff', 'm', '-e', 'greif', '攻擊、進攻', { en: 'attack', level: 'B2' });
const greifEingriff = n('Eingriff', 'Ein+griff', 'm', '-e', 'greif', '干預、介入；外科手術', { en: 'intervention; surgery', level: 'B2' });
const greifZugriff = n('Zugriff', 'Zu+griff', 'm', '-e', 'greif', '存取權限；抓捕行動', { en: 'access; raid', level: 'B2' });
const greifUebergriff = n('Übergriff', 'Über+griff', 'm', '-e', 'greif', '侵犯、越界襲擊', { en: 'assault, encroachment', level: 'C1' });
const greifMissgriff = n('Missgriff', 'Miss+griff', 'm', '-e', 'greif', '失策、選錯', { en: 'blunder, bad choice', level: 'C1' });

// 6. sprech — der Spruch
const sprechAnspruch = n('Anspruch', 'An+spruch', 'm', '¨-e', 'sprech', '權利要求、索賠；高標準', { en: 'claim, entitlement; demand', level: 'B2' });
const sprechWiderspruch = n('Widerspruch', 'Wider+spruch', 'm', '¨-e', 'sprech', '矛盾、反駁、異議', { en: 'contradiction; objection', level: 'B2' });
const sprechEinspruch = n('Einspruch', 'Ein+spruch', 'm', '¨-e', 'sprech', '異議、申訴', { en: 'objection, appeal', level: 'C1' });
const sprechAusspruch = n('Ausspruch', 'Aus+spruch', 'm', '¨-e', 'sprech', '名言、語錄', { en: 'saying, quote', level: 'C1' });
const sprechZuspruch = n('Zuspruch', 'Zu+spruch', 'm', 'ohne', 'sprech', '鼓勵、支持；熱烈捧場', { en: 'encouragement; popularity', level: 'C1' });

// 7. trag — -trag (bound)
const tragVertrag = n('Vertrag', 'Ver+trag', 'm', '¨-e', 'trag', '合約、條約', { en: 'contract, treaty', level: 'B1' });
const tragBeitrag = n('Beitrag', 'Bei+trag', 'm', '¨-e', 'trag', '貢獻；會費、保費；投稿貼文', { en: 'contribution; fee; post', level: 'B2' });
const tragAuftrag = n('Auftrag', 'Auf+trag', 'm', '¨-e', 'trag', '委託、訂單、任務', { en: 'order, commission, task', level: 'B2' });
const tragBetrag = n('Betrag', 'Be+trag', 'm', '¨-e', 'trag', '金額、總額', { en: 'amount, sum', level: 'B1' });
const tragAntrag = n('Antrag', 'An+trag', 'm', '¨-e', 'trag', '申請、申請書；提案', { en: 'application, motion', level: 'B1' });
const tragVortrag = n('Vortrag', 'Vor+trag', 'm', '¨-e', 'trag', '演講、簡報、口頭報告', { en: 'lecture, presentation', level: 'B1' });
const tragErtrag = n('Ertrag', 'Er+trag', 'm', '¨-e', 'trag', '收益、產量、回報', { en: 'yield, return', level: 'C1' });
const tragEintrag = n('Eintrag', 'Ein+trag', 'm', '¨-e', 'trag', '條目、登記紀錄', { en: 'entry, record', level: 'B2' });

// 8. nehm — -nahme (bound)
const nehmAnnahme = n('Annahme', 'An+nahme', 'f', '-n', 'nehm', '假設、推測；收件、接受', { en: 'assumption; acceptance', level: 'B2' });
const nehmAusnahme = n('Ausnahme', 'Aus+nahme', 'f', '-n', 'nehm', '例外', { en: 'exception', level: 'B1' });
const nehmTeilnahme = n('Teilnahme', 'Teil+nahme', 'f', '-n', 'nehm', '參加、參與', { en: 'participation', level: 'B1' });
const nehmMassnahme = n('Maßnahme', 'Maß+nahme', 'f', '-n', 'nehm', '措施、對策', { en: 'measure, action', level: 'B2' });
const nehmAufnahme = n('Aufnahme', 'Auf+nahme', 'f', '-n', 'nehm', '錄音錄影；接納、吸收', { en: 'recording; admission', level: 'B2' });
const nehmAbnahme = n('Abnahme', 'Ab+nahme', 'f', '-n', 'nehm', '減少、下降；驗收', { en: 'decrease; acceptance check', level: 'B2' });
const nehmZunahme = n('Zunahme', 'Zu+nahme', 'f', '-n', 'nehm', '增加、成長', { en: 'increase, growth', level: 'B2' });
const nehmUebernahme = n('Übernahme', 'Über+nahme', 'f', '-n', 'nehm', '接管、收購、承擔費用', { en: 'takeover, assumption', level: 'B2' });

// 9. komm — -kunft (bound)
const kommAnkunft = n('Ankunft', 'An+kunft', 'f', '¨-e', 'komm', '抵達、到達', { en: 'arrival', level: 'B1' });
const kommZukunft = n('Zukunft', 'Zu+kunft', 'f', 'ohne', 'komm', '未來、將來', { en: 'future', level: 'B1' });
const kommAuskunft = n('Auskunft', 'Aus+kunft', 'f', '¨-e', 'komm', '資訊、諮詢、答覆', { en: 'information, inquiry', level: 'B1' });
const kommHerkunft = n('Herkunft', 'Her+kunft', 'f', 'ohne', 'komm', '出身、來源、原產地', { en: 'origin, background', level: 'B2' });
const kommUnterkunft = n('Unterkunft', 'Unter+kunft', 'f', '¨-e', 'komm', '住宿、住所', { en: 'accommodation', level: 'B1' });
const kommZusammenkunft = n('Zusammenkunft', 'Zusammen+kunft', 'f', '¨-e', 'komm', '會晤、聚會', { en: 'gathering, meeting', level: 'C1' });

// 10. geb — die Gabe
const gebAufgabe = n('Aufgabe', 'Auf+gabe', 'f', '-n', 'geb', '任務、作業、題目；放棄', { en: 'task, homework; giving up', level: 'B1' });
const gebAusgabe = n('Ausgabe', 'Aus+gabe', 'f', '-n', 'geb', '開支、花費；版次／期數；發放處', { en: 'expense; edition; issue desk', level: 'B2' });
const gebAngabe = n('Angabe', 'An+gabe', 'f', '-n', 'geb', '資料、說明、陳述', { en: 'statement, detail', level: 'B2' });
const gebAbgabe = n('Abgabe', 'Ab+gabe', 'f', '-n', 'geb', '繳交、提交；稅費', { en: 'submission; levy', level: 'B2' });
const gebEingabe = n('Eingabe', 'Ein+gabe', 'f', '-n', 'geb', '輸入；陳情書', { en: 'input; petition', level: 'B2' });
const gebUebergabe = n('Übergabe', 'Über+gabe', 'f', '-n', 'geb', '移交、交接', { en: 'handover', level: 'B2' });
const gebWiedergabe = n('Wiedergabe', 'Wieder+gabe', 'f', '-n', 'geb', '重播、播放；轉述、重現', { en: 'playback; reproduction', level: 'B2' });

// 11. schlag — der Schlag
const schlagVorschlag = n('Vorschlag', 'Vor+schlag', 'm', '¨-e', 'schlag', '提議、建議', { en: 'suggestion, proposal', level: 'B1' });
const schlagAnschlag = n('Anschlag', 'An+schlag', 'm', '¨-e', 'schlag', '襲擊、恐攻；張貼告示；按鍵觸鍵', { en: 'attack; notice; keystroke', level: 'B2' });
const schlagAufschlag = n('Aufschlag', 'Auf+schlag', 'm', '¨-e', 'schlag', '附加費、加價；發球', { en: 'surcharge; serve', level: 'B2' });
const schlagUmschlag = n('Umschlag', 'Um+schlag', 'm', '¨-e', 'schlag', '信封、書封；冷熱敷；天氣驟變', { en: 'envelope; compress; sudden shift', level: 'B1' });
const schlagZuschlag = n('Zuschlag', 'Zu+schlag', 'm', '¨-e', 'schlag', '附加費、津貼；拍賣得標', { en: 'surcharge; winning bid', level: 'B2' });
const schlagEinschlag = n('Einschlag', 'Ein+schlag', 'm', '¨-e', 'schlag', '撞擊、雷擊、砲彈落點', { en: 'impact, strike', level: 'C1' });

// 12. schreib — die Schrift
const schreibVorschrift = n('Vorschrift', 'Vor+schrift', 'f', '-en', 'schreib', '規定、規章、條例', { en: 'regulation, rule', level: 'B2' });
const schreibUnterschrift = n('Unterschrift', 'Unter+schrift', 'f', '-en', 'schreib', '簽名', { en: 'signature', level: 'B1' });
const schreibUeberschrift = n('Überschrift', 'Über+schrift', 'f', '-en', 'schreib', '標題、大標', { en: 'headline, heading', level: 'B1' });
const schreibAbschrift = n('Abschrift', 'Ab+schrift', 'f', '-en', 'schreib', '抄本、副本', { en: 'transcript, copy', level: 'C1' });
const schreibAnschrift = n('Anschrift', 'An+schrift', 'f', '-en', 'schreib', '通訊地址、收件地址', { en: 'postal address', level: 'B1' });
const schreibAufschrift = n('Aufschrift', 'Auf+schrift', 'f', '-en', 'schreib', '題字、標籤字樣', { en: 'inscription, label', level: 'B2' });

// 13. brech — der Bruch
const brechAusbruch = n('Ausbruch', 'Aus+bruch', 'm', '¨-e', 'brech', '爆發；越獄', { en: 'outbreak; escape', level: 'B2' });
const brechEinbruch = n('Einbruch', 'Ein+bruch', 'm', '¨-e', 'brech', '入室行竊；驟降暴跌；夜幕降臨', { en: 'burglary; slump; onset', level: 'B2' });
const brechAbbruch = n('Abbruch', 'Ab+bruch', 'm', '¨-e', 'brech', '中止、中斷；拆除', { en: 'abort; demolition', level: 'B2' });
const brechAufbruch = n('Aufbruch', 'Auf+bruch', 'm', '¨-e', 'brech', '出發動身；變革開端', { en: 'departure; new beginning', level: 'C1' });
const brechDurchbruch = n('Durchbruch', 'Durch+bruch', 'm', '¨-e', 'brech', '重大突破', { en: 'breakthrough', level: 'B2' });
const brechUmbruch = n('Umbruch', 'Um+bruch', 'm', '¨-e', 'brech', '劇變、轉型時代；排版換行', { en: 'upheaval; line break', level: 'C1' });
const brechZusammenbruch = n('Zusammenbruch', 'Zusammen+bruch', 'm', '¨-e', 'brech', '崩潰、瓦解、倒塌', { en: 'collapse, breakdown', level: 'B2' });

// 14. fahr — die Fahrt
const fahrAbfahrt = n('Abfahrt', 'Ab+fahrt', 'f', '-en', 'fahr', '發車、出發；高速公路出口匝道', { en: 'departure; exit', level: 'B1' });
const fahrAusfahrt = n('Ausfahrt', 'Aus+fahrt', 'f', '-en', 'fahr', '出口車道；開車出遊', { en: 'exit ramp; outing', level: 'B1' });
const fahrEinfahrt = n('Einfahrt', 'Ein+fahrt', 'f', '-en', 'fahr', '車道入口；進站', { en: 'entrance, driveway', level: 'B1' });
const fahrDurchfahrt = n('Durchfahrt', 'Durch+fahrt', 'f', '-en', 'fahr', '通行、穿越行駛', { en: 'passage, thoroughfare', level: 'B2' });
const fahrAnfahrt = n('Anfahrt', 'An+fahrt', 'f', '-en', 'fahr', '前往路程與交通路線；啟動', { en: 'approach, journey to', level: 'B2' });
const fahrUeberfahrt = n('Überfahrt', 'Über+fahrt', 'f', '-en', 'fahr', '渡海、橫渡航程', { en: 'crossing (by boat)', level: 'B2' });
const fahrZufahrt = n('Zufahrt', 'Zu+fahrt', 'f', '-en', 'fahr', '通往某處的車道、引道', { en: 'access road', level: 'B2' });

// 15. geh — der Gang
const gehAusgang = n('Ausgang', 'Aus+gang', 'm', '¨-e', 'geh', '出口；結果、結局', { en: 'exit; outcome', level: 'B1' });
const gehEingang = n('Eingang', 'Ein+gang', 'm', '¨-e', 'geh', '入口；收件、進帳', { en: 'entrance; receipt', level: 'B1' });
const gehZugang = n('Zugang', 'Zu+gang', 'm', '¨-e', 'geh', '通道；存取權限、進入管道', { en: 'access', level: 'B2' });
const gehUmgang = n('Umgang', 'Um+gang', 'm', 'ohne', 'geh', '應對方式、交往、操作使用', { en: 'handling, interaction', level: 'B2' });
const gehVorgang = n('Vorgang', 'Vor+gang', 'm', '¨-e', 'geh', '過程、程序、事件', { en: 'process, procedure', level: 'B2' });
const gehUebergang = n('Übergang', 'Über+gang', 'm', '¨-e', 'geh', '過渡、轉換；穿越處（平交道、行人穿越道）', { en: 'transition; crossing', level: 'B2' });
const gehUntergang = n('Untergang', 'Unter+gang', 'm', '¨-e', 'geh', '沉沒、衰亡；日落', { en: 'downfall; sunset', level: 'C1' });
const gehDurchgang = n('Durchgang', 'Durch+gang', 'm', '¨-e', 'geh', '通道；一輪、回合', { en: 'passage; round', level: 'B2' });

// 16. seh — die Sicht
const sehAbsicht = n('Absicht', 'Ab+sicht', 'f', '-en', 'seh', '意圖、目的、故意', { en: 'intention, purpose', level: 'B1' });
const sehAussicht = n('Aussicht', 'Aus+sicht', 'f', '-en', 'seh', '景觀、視野；前景展望', { en: 'view; prospect', level: 'B1' });
const sehEinsicht = n('Einsicht', 'Ein+sicht', 'f', '-en', 'seh', '領悟、覺悟；查閱權限', { en: 'insight; inspection', level: 'B2' });
const sehAnsicht = n('Ansicht', 'An+sicht', 'f', '-en', 'seh', '看法、見解；景觀畫面', { en: 'opinion, view', level: 'B2' });
const sehUebersicht = n('Übersicht', 'Über+sicht', 'f', '-en', 'seh', '總覽、一覽表；全局掌握', { en: 'overview', level: 'B2' });
const sehRuecksicht = n('Rücksicht', 'Rück+sicht', 'f', '-en', 'seh', '體諒、顧及', { en: 'consideration', level: 'B2' });
const sehVorsicht = n('Vorsicht', 'Vor+sicht', 'f', 'ohne', 'seh', '小心、謹慎', { en: 'caution', level: 'B1' });
const sehAufsicht = n('Aufsicht', 'Auf+sicht', 'f', '-en', 'seh', '監督、監管機關', { en: 'supervision; authority', level: 'B2' });

// 17. werf — der Wurf
const werfEntwurf = n('Entwurf', 'Ent+wurf', 'm', '¨-e', 'werf', '草圖、草案、設計稿', { en: 'draft, design', level: 'B2' });
const werfVorwurf = n('Vorwurf', 'Vor+wurf', 'm', '¨-e', 'werf', '指責、責備', { en: 'reproach, accusation', level: 'B2' });
const werfEinwurf = n('Einwurf', 'Ein+wurf', 'm', '¨-e', 'werf', '投遞；插話；界外球', { en: 'slot; interjection; throw-in', level: 'B2' });
const werfAuswurf = n('Auswurf', 'Aus+wurf', 'm', '¨-e', 'werf', '噴出物、彈出；痰', { en: 'ejection; discharge', level: 'C1' });
const werfAbwurf = n('Abwurf', 'Ab+wurf', 'm', '¨-e', 'werf', '空投、投擲', { en: 'drop, airdrop', level: 'C1' });

// 18. fließ — der Fluss
const fliessEinfluss = n('Einfluss', 'Ein+fluss', 'm', '¨-e', 'fließ', '影響、影響力', { en: 'influence', level: 'B2' });
const fliessUeberfluss = n('Überfluss', 'Über+fluss', 'm', 'ohne', 'fließ', '過剩、充裕', { en: 'abundance, excess', level: 'C1' });
const fliessAbfluss = n('Abfluss', 'Ab+fluss', 'm', '¨-e', 'fließ', '排水口、下水道；資金流出', { en: 'drain; outflow', level: 'B2' });
const fliessZufluss = n('Zufluss', 'Zu+fluss', 'm', '¨-e', 'fließ', '支流、流入量；資金流入', { en: 'inflow, tributary', level: 'C1' });
const fliessAusfluss = n('Ausfluss', 'Aus+fluss', 'm', '¨-e', 'fließ', '流出口、分泌物；結果表現', { en: 'outflow; manifestation', level: 'C1' });

// 19. schieß — der Schuss
const schiessBeschuss = n('Beschuss', 'Be+schuss', 'm', 'ohne', 'schieß', '砲火射擊；輿論猛烈抨擊', { en: 'shelling; heavy fire', level: 'C1' });
const schiessZuschuss = n('Zuschuss', 'Zu+schuss', 'm', '¨-e', 'schieß', '補助款、津貼', { en: 'subsidy, grant', level: 'B2' });
const schiessUeberschuss = n('Überschuss', 'Über+schuss', 'm', '¨-e', 'schieß', '盈餘、順差、過剩量', { en: 'surplus', level: 'B2' });
const schiessVorschuss = n('Vorschuss', 'Vor+schuss', 'm', '¨-e', 'schieß', '預支款、預付款', { en: 'advance (payment)', level: 'C1' });
const schiessAusschuss = n('Ausschuss', 'Aus+schuss', 'm', '¨-e', 'schieß', '議會委員會；次級品、廢品', { en: 'committee; rejects', level: 'B2' });
const schiessAbschuss = n('Abschuss', 'Ab+schuss', 'm', '¨-e', 'schieß', '擊落；射殺；火箭發射', { en: 'shoot-down; launch', level: 'C1' });

export const ABLAUT: AblautFamily[] = [
  {
    id: 'zieh',
    verb: v('ziehen', 'ziehen', 'zieh', '拉、拖、拔出', { en: 'pull, draw', level: 'B1' }),
    principal: 'ziehen – zog – gezogen',
    base: n('Zug', 'Zug', 'm', '¨-e', 'zieh', '拉；火車；遊行隊伍；特徵', { en: 'pull; train; procession', level: 'B1' }),
    nouns: [ziehAnzug, ziehBezug, ziehUmzug, ziehVorzug, ziehEntzug, ziehAuszug, ziehAbzug],
    pairs: [
      {
        noun: ziehUmzug,
        verb: v('umziehen', 'um|ziehen', 'zieh', '搬家', { aux: 'sein', en: 'move house', level: 'B1' }),
        same: true,
        note: '可分的 umziehen 指「搬家」，對應 der Umzug（搬家、遊行）。',
      },
      {
        noun: ziehAnzug,
        verb: v('anziehen', 'an|ziehen', 'zieh', '穿上；吸引', { en: 'put on; attract', level: 'B1' }),
        same: false,
        note: 'anziehen 泛指「穿衣服」，der Anzug 則縮小為「整套西裝、套裝」（另有「吸引」之意完全沒進到名詞裡）。',
      },
      {
        noun: ziehBezug,
        verb: v('beziehen', 'be+ziehen', 'zieh', '領取薪資補助；遷入；訂閱', { en: 'obtain, draw; move into', level: 'B2' }),
        same: true,
        note: '兩者都涵蓋「領取（補助、薪資）」與「提及關聯（sich beziehen auf / Bezug nehmen auf）」。',
      },
      {
        noun: ziehEntzug,
        verb: v('entziehen', 'ent+ziehen', 'zieh', '剝奪、吊銷駕照；抽離', { gov: '+Dat +Akk', en: 'withdraw, revoke', level: 'C1' }),
        same: true,
        note: 'entziehen 表示「抽離、吊銷」，對應 der Entzug（如 Führerscheinentzug 吊銷駕照、戒斷）。',
      },
    ],
    note: '名詞的母音是 u（Zug），和動詞三態的 ie／o（ziehen – zog – gezogen）都不同，要單獨記；全部陽性，有複數的都是 ¨-e（Züge）。常見搭配：Bezug nehmen auf +Akk（提及、關於）。',
  },
  {
    id: 'steh',
    verb: v('stehen', 'stehen', 'steh', '站立、位於', { en: 'stand', level: 'B1' }),
    principal: 'stehen – stand – gestanden',
    base: n('Stand', 'Stand', 'm', '¨-e', 'steh', '狀態、水準；攤位；立場', { en: 'state, level; stand', level: 'B1' }),
    nouns: [stehVerstand, stehZustand, stehUmstand, stehAbstand, stehWiderstand, stehAufstand, stehBestand],
    pairs: [
      {
        noun: stehUmstand,
        verb: v('umstehen', 'um+stehen', 'steh', '圍著站立、環繞站著', { en: 'stand around', level: 'C1' }),
        same: false,
        note: 'umstehen 是字面的「圍站」，der Umstand 則轉為抽象的「情況、處境、麻煩」（常用複數 unter diesen Umständen）。',
      },
      {
        noun: stehZustand,
        verb: v('zustehen', 'zu|stehen', 'steh', '應得、歸屬', { gov: '+Dat', en: 'be entitled to', level: 'B2' }),
        same: false,
        note: 'zustehen 意思是「某權利應屬於某人」，der Zustand 卻指「事物當下的狀態、狀況」。',
      },
      {
        noun: stehWiderstand,
        verb: v('widerstehen', 'wider+stehen', 'steh', '抵抗、抗拒', { gov: '+Dat', en: 'resist', level: 'B2' }),
        same: true,
        note: 'widerstehen（+Dat）與 der Widerstand 都表達「抗拒、抵抗」（名詞多搭配 leisten）。',
      },
      {
        noun: stehVerstand,
        verb: v('verstehen', 'ver+stehen', 'steh', '理解、明白', { en: 'understand', level: 'B1' }),
        same: true,
        note: '兩者都落在「理解、理性思考」：verstehen 是理解，der Verstand 是理智與理解力（注意不可數）。',
      },
    ],
    note: 'stehen 過去式母音是 a（stand），衍生名詞皆為陽性 der Stand 家族；der Verstand 通常不加複數。',
  },
  {
    id: 'fall',
    verb: v('fallen', 'fallen', 'fall', '掉落、跌倒、下降', { aux: 'sein', en: 'fall', level: 'B1' }),
    principal: 'fallen – fiel – gefallen',
    base: n('Fall', 'Fall', 'm', '¨-e', 'fall', '情況、案件；跌落', { en: 'case; fall', level: 'B1' }),
    nouns: [fallUnfall, fallZufall, fallEinfall, fallBeifall, fallAbfall, fallAusfall, fallUeberfall, fallVorfall],
    pairs: [
      {
        noun: fallZufall,
        verb: v('zufallen', 'zu|fallen', 'fall', '門或眼睛自己關上；落到某人頭上、歸於', { aux: 'sein', gov: '+Dat', en: 'fall shut; fall to', level: 'C1' }),
        same: false,
        note: 'zufallen 指「（門、眼睛）自己關上」或「任務／遺產落到某人身上」，der Zufall 則是「巧合、偶然」（aus Zufall）。',
      },
      {
        noun: fallAbfall,
        verb: v('abfallen', 'ab|fallen', 'fall', '脫落、下降、落後', { aux: 'sein', en: 'drop off, decline', level: 'B2' }),
        same: false,
        note: 'abfallen 常指「脫落、衰退」，日常最常見的 der Abfall 卻是「垃圾、廢棄物」（從「掉落的邊角料」演變而來）。',
      },
      {
        noun: fallEinfall,
        verb: v('einfallen', 'ein|fallen', 'fall', '突然想到；倒塌', { gov: '+Dat', aux: 'sein', en: 'come to mind', level: 'B1' }),
        same: true,
        note: 'mir fällt etwas ein（我突然想到什麼）正對應 ein guter Einfall（好點子、靈感）。',
      },
      {
        noun: fallAusfall,
        verb: v('ausfallen', 'aus|fallen', 'fall', '取消、故障；結果呈現', { aux: 'sein', en: 'be cancelled; turn out', level: 'B1' }),
        same: true,
        note: '班次取消（der Zug fällt aus）與停機故障（der Ausfall）意思緊密對應。',
      },
    ],
    note: '這組不換母音（fall → Fall），一樣是無後綴強變化動詞名詞，全部陽性；留意 der Unfall 的 un- 在這裡是「不好的」（不好的事 → 事故），不是否定，也沒有對應動詞。',
  },
  {
    id: 'schließ',
    verb: v('schließen', 'schließen', 'schließ', '關閉、締結合約、推斷', { en: 'close; conclude', level: 'B1' }),
    principal: 'schließen – schloss – geschlossen',
    base: n('Schluss', 'Schluss', 'm', '¨-e', 'schließ', '結尾、結束；結論', { en: 'end, conclusion', level: 'B1' }),
    nouns: [schliessBeschluss, schliessAbschluss, schliessAnschluss, schliessEntschluss, schliessAusschluss, schliessVerschluss],
    pairs: [
      {
        noun: schliessBeschluss,
        verb: v('beschließen', 'be+schließen', 'schließ', '決定、決議', { en: 'decide, resolve', level: 'B2' }),
        same: true,
        note: '正式場合常搭配 einen Beschluss fassen（做出決議）。',
      },
      {
        noun: schliessAbschluss,
        verb: v('abschließen', 'ab|schließen', 'schließ', '完成、畢業；鎖門；簽訂合約或保險', { en: 'complete; lock; conclude', level: 'B1' }),
        same: true,
        note: '小心不要跟 schießen 的 der Abschuss（擊落、發射）搞混！Abschluss 來自 schließen（多一個 l）。',
      },
      {
        noun: schliessEntschluss,
        verb: v('entschließen', 'ent+schließen', 'schließ', '下定決心', { refl: true, gov: 'zu +Dat', en: 'make up one’s mind', level: 'B2' }),
        same: true,
        note: 'sich entschließen zu +Dat（個人下決心）對應 einen Entschluss fassen。',
      },
      {
        noun: schliessAusschluss,
        verb: v('ausschließen', 'aus|schließen', 'schließ', '排除可能性、拒於門外', { en: 'rule out, exclude', level: 'B2' }),
        same: true,
        note: 'ausschließen（排除）直接對應 der Ausschluss（如 unter Ausschluss der Öffentlichkeit 不公開）。',
      },
    ],
    note: '辨別陷阱：schließen（關、結束）的名詞是 -schluss（有 l）；schießen（射擊）的名詞是 -schuss（沒有 l）。',
  },
  {
    id: 'greif',
    verb: v('greifen', 'greifen', 'greif', '抓取、伸手拿；生效', { en: 'grasp, grab; take effect', level: 'B1' }),
    principal: 'greifen – griff – gegriffen',
    base: n('Griff', 'Griff', 'm', '-e', 'greif', '握把、把手；抓取；掌握', { en: 'grip, handle', level: 'B2' }),
    nouns: [greifBegriff, greifAngriff, greifEingriff, greifZugriff, greifUebergriff, greifMissgriff],
    pairs: [
      {
        noun: greifBegriff,
        verb: v('begreifen', 'be+greifen', 'greif', '領悟、澈底理解', { en: 'comprehend', level: 'B2' }),
        same: false,
        note: 'begreifen 是動詞「領悟」，der Begriff 則偏指「概念、專有名詞／術語」（如 Fachbegriff）。',
      },
      {
        noun: greifUebergriff,
        verb: v('übergreifen', 'über|greifen', 'greif', '蔓延、波及', { gov: 'auf +Akk', en: 'spread to', level: 'C1' }),
        same: false,
        note: 'übergreifen 指火勢或危機「蔓延、波及」，der Übergriff 則多指「侵犯、暴力越界行為」。',
      },
      {
        noun: greifAngriff,
        verb: v('angreifen', 'an|greifen', 'greif', '攻擊、襲擊；腐蝕', { en: 'attack', level: 'B2' }),
        same: true,
        note: 'angreifen（攻擊）直接對應 der Angriff（in Angriff nehmen 則是「著手進行」）。',
      },
      {
        noun: greifEingriff,
        verb: v('eingreifen', 'ein|greifen', 'greif', '介入、干預', { gov: 'in +Akk', en: 'intervene', level: 'B2' }),
        same: true,
        note: '兩者都有「介入、干預」的意思；der Eingriff 在醫療語境裡也常指「手術」。',
      },
    ],
    note: '名詞的母音和過去式一樣是短 i，所以寫 ff（griff → Griff）；複數直接加 -e（Griffe），不變音。',
  },
  {
    id: 'sprech',
    verb: v('sprechen', 'sprechen', 'sprech', '說、交談', { en: 'speak', level: 'B1' }),
    principal: 'sprechen – sprach – gesprochen',
    base: n('Spruch', 'Spruch', 'm', '¨-e', 'sprech', '格言、名言；口號；俏皮話；判決', { en: 'saying, motto, slogan', level: 'B2' }),
    nouns: [sprechAnspruch, sprechWiderspruch, sprechEinspruch, sprechAusspruch, sprechZuspruch],
    pairs: [
      {
        noun: sprechAnspruch,
        verb: v('ansprechen', 'an|sprechen', 'sprech', '搭話；提及話題；吸引', { en: 'address; appeal to', level: 'B2' }),
        same: false,
        note: 'ansprechen 是「搭話／提及／吸引」，der Anspruch 則是「權利要求、高標準」（in Anspruch nehmen 佔用、使用）。',
      },
      {
        noun: sprechWiderspruch,
        verb: v('widersprechen', 'wider+sprechen', 'sprech', '反駁、違背、相矛盾', { gov: '+Dat', en: 'contradict', level: 'B2' }),
        same: true,
        note: 'im Widerspruch stehen zu +Dat（與……相矛盾）直接呼應 widersprechen +Dat。',
      },
      {
        noun: sprechZuspruch,
        verb: v('zusprechen', 'zu|sprechen', 'sprech', '判給、授予；安慰鼓勵', { gov: '+Dat', en: 'award; comfort', level: 'C1' }),
        same: true,
        note: '兩者都有「給予支持、安慰鼓勵」之意；名詞也常用來形容活動受觀眾歡迎。',
      },
    ],
    note: '母音變成 u（der Spruch，全部陽性），注意區別加 -e 的陰性名詞 die Sprache（語言，來自過去式母音 a）。',
  },
  {
    id: 'trag',
    verb: v('tragen', 'tragen', 'trag', '提、攜帶、穿著、承擔', { en: 'carry; wear; bear', level: 'B1' }),
    principal: 'tragen – trug – getragen',
    base: { bound: 'trag', gender: 'm' },
    nouns: [tragVertrag, tragBeitrag, tragAuftrag, tragBetrag, tragAntrag, tragVortrag, tragErtrag, tragEintrag],
    pairs: [
      {
        noun: tragVertrag,
        verb: v('vertragen', 'ver+tragen', 'trag', '受得了食物或氣候；忍受', { en: 'tolerate, digest', level: 'B2' }),
        same: false,
        note: 'vertragen 是「受得了／和好（sich vertragen）」，der Vertrag 則保留古義「談妥協議 → 合約、條約」。',
      },
      {
        noun: tragErtrag,
        verb: v('ertragen', 'er+tragen', 'trag', '忍受、承受', { en: 'endure, tolerate', level: 'B2' }),
        same: false,
        note: 'ertragen 指「忍受痛苦或噪音」，der Ertrag 則是農業或投資的「收益、產量」。',
      },
      {
        noun: tragBeitrag,
        verb: v('beitragen', 'bei|tragen', 'trag', '有助於、貢獻', { gov: 'zu +Dat', en: 'contribute', level: 'B2' }),
        same: true,
        note: 'einen Beitrag leisten zu +Dat（做出貢獻）正對應 beitragen zu +Dat。',
      },
      {
        noun: tragBetrag,
        verb: v('betragen', 'be+tragen', 'trag', '總計達、數額為', { en: 'amount to', level: 'B2' }),
        same: true,
        note: 'betragen 用來說「數額總計為……」，der Betrag 就是那個「金額、總數」。',
      },
      {
        noun: tragVortrag,
        verb: v('vortragen', 'vor|tragen', 'trag', '朗誦、發表報告或演說', { en: 'present, recite', level: 'B2' }),
        same: true,
        note: 'vortragen（發表報告／演說）直接對應 der Vortrag（einen Vortrag halten）。',
      },
    ],
    note: '-trag 在現代德文裡不單獨當名詞，只能加前綴使用；全部陽性，複數皆變音成 ¨-e（Verträge、Beiträge）。',
  },
  {
    id: 'nehm',
    verb: v('nehmen', 'nehmen', 'nehm', '拿、取、服用', { en: 'take', level: 'B1' }),
    principal: 'nehmen – nahm – genommen',
    base: { bound: 'nahme', gender: 'f' },
    nouns: [nehmAnnahme, nehmAusnahme, nehmTeilnahme, nehmMassnahme, nehmAufnahme, nehmAbnahme, nehmZunahme, nehmUebernahme],
    pairs: [
      {
        noun: nehmAusnahme,
        verb: v('ausnehmen', 'aus|nehmen', 'nehm', '除外、豁免；掏空、敲竹槓', { en: 'exempt, exclude', level: 'C1' }),
        same: true,
        note: '「除外」對得上：jdn. von einer Regel ausnehmen（讓某人不受規定限制）→ eine Ausnahme machen（破例）。「掏空內臟、敲竹槓」只有動詞有。',
      },
      {
        noun: nehmAbnahme,
        verb: v('abnehmen', 'ab|nehmen', 'nehm', '減重、減少；取下；接電話', { en: 'lose weight; decrease; pick up', level: 'B1' }),
        same: true,
        note: '「減少」和「驗收、收貨」兩邊都有。「接電話」沒有對應的名詞用法；「減重」通常說 die Gewichtsabnahme，不單說 Abnahme。',
      },
      {
        noun: nehmAnnahme,
        verb: v('annehmen', 'an|nehmen', 'nehm', '接受；假設、以為', { en: 'accept; assume', level: 'B1' }),
        same: true,
        note: 'die Annahme 同時保留了動詞的「接受／收件」與「假設、前提」兩層核心意思。',
      },
      {
        noun: nehmTeilnahme,
        verb: v('teilnehmen', 'teil|nehmen', 'nehm', '參加、參與', { gov: 'an +Dat', en: 'participate', level: 'B1' }),
        same: true,
        note: 'teilnehmen an +Dat 的名詞化，介系詞照樣接 an +Dat（die Teilnahme an +Dat）。',
      },
    ],
    note: '-nahme 來自過去式母音 a＋-e，不單獨當名詞；全部陰性，複數一律加 -n。',
  },
  {
    id: 'komm',
    verb: v('kommen', 'kommen', 'komm', '來、到來', { aux: 'sein', en: 'come', level: 'B1' }),
    principal: 'kommen – kam – gekommen',
    base: { bound: 'kunft', gender: 'f' },
    nouns: [kommAnkunft, kommZukunft, kommAuskunft, kommHerkunft, kommUnterkunft, kommZusammenkunft],
    pairs: [
      {
        noun: kommAuskunft,
        verb: v('auskommen', 'aus|kommen', 'komm', '應付得來、過得去；相處得來', { gov: 'mit +Dat', aux: 'sein', en: 'get along; manage', level: 'B2' }),
        same: false,
        note: 'auskommen mit 指「相處得來、靠……過活」，die Auskunft 卻是「諮詢窗口、資訊、答覆」。',
      },
      {
        noun: kommAnkunft,
        verb: v('ankommen', 'an|kommen', 'komm', '抵達；取決於', { aux: 'sein', en: 'arrive; depend on', level: 'B1' }),
        same: true,
        note: '車站常見的 die Ankunft（抵達）對應 ankommen（用 sein）。',
      },
      {
        noun: kommUnterkunft,
        verb: v('unterkommen', 'unter|kommen', 'komm', '找到落腳處、寄宿', { aux: 'sein', en: 'find accommodation', level: 'B2' }),
        same: true,
        note: 'unterkommen（暫住、落腳）對應 die Unterkunft（住所、住宿處）。',
      },
      {
        noun: kommHerkunft,
        verb: v('herkommen', 'her|kommen', 'komm', '來自、從…來；過來', { aux: 'sein', en: 'come from; come here', level: 'B1' }),
        same: true,
        note: 'Wo kommst du her?（你從哪裡來？）正對應 die Herkunft（出身、原產地）。',
      },
    ],
    note: '-kunft 以 -t 結尾且不單獨用；全部陰性，有複數時變音加 -e（Ankünfte、Auskünfte、Unterkünfte）。Zukunft 與 Herkunft 通常不用複數。',
  },
  {
    id: 'geb',
    verb: v('geben', 'geben', 'geb', '給、給予', { en: 'give', level: 'B1' }),
    principal: 'geben – gab – gegeben',
    base: n('Gabe', 'Gabe', 'f', '-n', 'geb', '天賦、才能；贈與；劑量', { en: 'gift, talent; dose', level: 'B2' }),
    nouns: [gebAufgabe, gebAusgabe, gebAngabe, gebAbgabe, gebEingabe, gebUebergabe, gebWiedergabe],
    pairs: [
      {
        noun: gebAufgabe,
        verb: v('aufgeben', 'auf|geben', 'geb', '出（作業）；放棄；託運行李、寄出包裹', { en: 'assign; give up; check in', level: 'B1' }),
        same: true,
        note: 'aufgeben 也有「出作業、交代任務」的意思（Die Lehrerin gibt viele Hausaufgaben auf.），die Aufgabe「作業、任務」就對應這個意思；「放棄」兩邊也都有。',
      },
      {
        noun: gebAusgabe,
        verb: v('ausgeben', 'aus|geben', 'geb', '花費金錢；發放', { gov: 'für +Akk', en: 'spend', level: 'B1' }),
        same: true,
        note: 'Geld ausgeben（花錢）直接對應 die Ausgabe（開支，另有「書報版次／期數」之意）。',
      },
      {
        noun: gebAngabe,
        verb: v('angeben', 'an|geben', 'geb', '填報、指明；炫耀', { en: 'state, specify; show off', level: 'B1' }),
        same: true,
        note: 'angeben 的「填寫、陳述」義對應 die Angabe（如 Angaben zur Person 個人資料；「炫耀」的名詞通常說 die Angeberei，口語偶爾也說 die Angabe）。',
      },
      {
        noun: gebUebergabe,
        verb: v('übergeben', 'über+geben', 'geb', '移交、交付', { en: 'hand over', level: 'B2' }),
        same: true,
        note: '不可分的 übergeben（移交）直接對應 die Übergabe（交接儀式／移交）。',
      },
    ],
    note: '過去式母音 a 加 -e 形成 die Gabe（全部陰性、複數 -n）。das Ergebnis（結果）是 ergeben 加後綴 -nis，中性，不算這一族。',
  },
  {
    id: 'schlag',
    verb: v('schlagen', 'schlagen', 'schlag', '打、敲擊、擊敗', { en: 'hit, strike, beat', level: 'B1' }),
    principal: 'schlagen – schlug – geschlagen',
    base: n('Schlag', 'Schlag', 'm', '¨-e', 'schlag', '打擊、一擊；鐘聲；中風', { en: 'blow, strike, stroke', level: 'B2' }),
    nouns: [schlagVorschlag, schlagAnschlag, schlagAufschlag, schlagUmschlag, schlagZuschlag, schlagEinschlag],
    pairs: [
      {
        noun: schlagVorschlag,
        verb: v('vorschlagen', 'vor|schlagen', 'schlag', '提議、建議', { en: 'suggest, propose', level: 'B1' }),
        same: true,
        note: 'einen Vorschlag machen（提出建議）完全對應 vorschlagen。',
      },
      {
        noun: schlagAnschlag,
        verb: v('anschlagen', 'an|schlagen', 'schlag', '張貼告示；彈奏琴鍵；藥見效', { en: 'post; strike; take effect', level: 'B2' }),
        same: false,
        note: 'anschlagen 常用於「藥物見效／彈琴／張貼」，新聞裡的 der Anschlag 卻最常指「恐怖攻擊、襲擊」。',
      },
      {
        noun: schlagUmschlag,
        verb: v('umschlagen', 'um|schlagen', 'schlag', '翻頁；天氣或情緒突變', { aux: 'haben/sein', en: 'turn over; shift suddenly', level: 'B2' }),
        same: false,
        note: 'umschlagen 偏指「局勢或天氣突變」，日常的 der Umschlag 則多指「信封、書封、敷布」。',
      },
    ],
    note: '與 fallen 一樣沒換母音（schlag → Schlag），全部陽性、複數變音 ¨-e（Vorschläge、Umschläge）。',
  },
  {
    id: 'schreib',
    verb: v('schreiben', 'schreiben', 'schreib', '寫、書寫', { en: 'write', level: 'B1' }),
    principal: 'schreiben – schrieb – geschrieben',
    base: n('Schrift', 'Schrift', 'f', '-en', 'schreib', '文字、字體、筆跡；著作', { en: 'writing, font, script', level: 'B2' }),
    nouns: [schreibVorschrift, schreibUnterschrift, schreibUeberschrift, schreibAbschrift, schreibAnschrift, schreibAufschrift],
    pairs: [
      {
        noun: schreibUeberschrift,
        verb: v('überschreiben', 'über+schreiben', 'schreib', '覆寫檔案；加標題；轉讓', { en: 'overwrite; entitle; transfer', level: 'B2' }),
        same: false,
        note: 'überschreiben 本來就有「加標題」的意思，但現在多指「覆寫檔案」或「把財產轉讓給某人」；die Überschrift 只指「標題」。',
      },
      {
        noun: schreibAnschrift,
        verb: v('anschreiben', 'an|schreiben', 'schreib', '寫信聯絡；記帳賒帳', { en: 'write to; put on a tab', level: 'B2' }),
        same: false,
        note: 'anschreiben 是「發信給某人／記帳」，die Anschrift 則是「通訊地址、收件地址」（Adresse 的正式說法）。',
      },
      {
        noun: schreibUnterschrift,
        verb: v('unterschreiben', 'unter+schreiben', 'schreib', '簽名、簽署', { en: 'sign', level: 'B1' }),
        same: true,
        note: 'unterschreiben（簽名，不可分）直接對應 die Unterschrift（簽名欄）。',
      },
      {
        noun: schreibVorschrift,
        verb: v('vorschreiben', 'vor|schreiben', 'schreib', '規定、指令', { gov: '+Dat +Akk', en: 'prescribe, mandate', level: 'B2' }),
        same: true,
        note: 'vorschreiben（明文規定）直接對應 die Vorschrift（規章、條例）。',
      },
    ],
    note: 'schreiben → Schrift：加 -t，b 在 t 前面變成 f；全部陰性、複數 -en。',
  },
  {
    id: 'brech',
    verb: v('brechen', 'brechen', 'brech', '折斷、打破、違反', { aux: 'haben/sein', en: 'break', level: 'B1' }),
    principal: 'brechen – brach – gebrochen',
    base: n('Bruch', 'Bruch', 'm', '¨-e', 'brech', '斷裂、骨折；決裂、違約；分數', { en: 'break, fracture; fraction', level: 'B2' }),
    nouns: [brechAusbruch, brechEinbruch, brechAbbruch, brechAufbruch, brechDurchbruch, brechUmbruch, brechZusammenbruch],
    pairs: [
      {
        noun: brechAusbruch,
        verb: v('ausbrechen', 'aus|brechen', 'brech', '爆發戰爭或疫情；越獄', { aux: 'sein', en: 'break out', level: 'B2' }),
        same: true,
        note: '戰爭、疾病或火山爆發皆可用 ausbrechen 與 der Ausbruch。',
      },
      {
        noun: brechEinbruch,
        verb: v('einbrechen', 'ein|brechen', 'brech', '闖空門行竊；崩塌暴跌', { aux: 'haben/sein', en: 'burglarize; collapse', level: 'B2' }),
        same: true,
        note: '動詞與名詞都涵蓋「入室行竊」與「數據暴跌（如 Umsatzeinbruch）」。',
      },
      {
        noun: brechAbbruch,
        verb: v('abbrechen', 'ab|brechen', 'brech', '中止、輟學；折斷', { aux: 'haben/sein', en: 'break off, drop out', level: 'B2' }),
        same: true,
        note: 'abbrechen（中止計畫／輟學）對應 der Abbruch（如 Studienabbruch）。',
      },
      {
        noun: brechDurchbruch,
        verb: v('durchbrechen', 'durch+brechen', 'brech', '突破、衝破封鎖或紀錄', { aux: 'haben', en: 'break through', level: 'C1' }),
        same: true,
        note: '不可分的 durchbrechen 是「衝破（障礙、封鎖）」，der Durchbruch 除了字面的衝破，更常指科學、談判或事業上的「重大突破」。',
      },
    ],
    note: '名詞母音變成 u（der Bruch，全部陽性，複數 ¨-e）；這組名詞與對應動詞的語意連結特別緊密。',
  },
  {
    id: 'fahr',
    verb: v('fahren', 'fahren', 'fahr', '搭乘、行駛、駕駛', { aux: 'haben/sein', en: 'drive, travel', level: 'B1' }),
    principal: 'fahren – fuhr – gefahren',
    base: n('Fahrt', 'Fahrt', 'f', '-en', 'fahr', '行駛、車程、航行', { en: 'ride, drive, trip', level: 'B1' }),
    nouns: [fahrAbfahrt, fahrAusfahrt, fahrEinfahrt, fahrDurchfahrt, fahrAnfahrt, fahrUeberfahrt, fahrZufahrt],
    pairs: [
      {
        noun: fahrUeberfahrt,
        verb: v('überfahren', 'über+fahren', 'fahr', '撞倒、碾過；闖紅燈', { aux: 'haben', en: 'run over; run (a light)', level: 'B2' }),
        same: false,
        note: '不可分的 überfahren 是「撞倒／闖紅燈」，die Überfahrt 卻是「搭船渡到對岸」，對應的是少用的可分動詞 über|fahren（渡到對岸）。',
      },
      {
        noun: fahrAnfahrt,
        verb: v('anfahren', 'an|fahren', 'fahr', '啟動；開向；擦撞', { aux: 'haben/sein', en: 'start off; hit', level: 'B2' }),
        same: false,
        note: 'anfahren 常指「發動起步」或「擦撞行人」，網頁上的 die Anfahrt 則指「交通路線／如何前往」。',
      },
      {
        noun: fahrAbfahrt,
        verb: v('abfahren', 'ab|fahren', 'fahr', '發車、出發', { aux: 'sein', en: 'depart', level: 'B1' }),
        same: true,
        note: '時刻表上的 die Abfahrt（發車）正對應 abfahren；在高速公路指標上也可指「出口匝道」。',
      },
    ],
    note: '加 -t 結尾的名詞多為陰性（die Fahrt 家族，複數一律 -en）。注意 die Gefahr（危險）不是這個家族的。',
  },
  {
    id: 'geh',
    verb: v('gehen', 'gehen', 'geh', '走、去、運作', { aux: 'sein', en: 'go', level: 'B1' }),
    principal: 'gehen – ging – gegangen',
    base: n('Gang', 'Gang', 'm', '¨-e', 'geh', '走廊；步態；車子檔位；一道菜；進程', { en: 'corridor; gait; gear; course', level: 'B1' }),
    nouns: [gehAusgang, gehEingang, gehZugang, gehUmgang, gehVorgang, gehUebergang, gehUntergang, gehDurchgang],
    pairs: [
      {
        noun: gehUebergang,
        verb: v('übergehen', 'über+gehen', 'geh', '忽略、略過', { aux: 'haben', en: 'pass over, ignore', level: 'C1' }),
        same: false,
        note: '不可分的 übergehen 是「忽略、略過」，der Übergang 對應的其實是可分的 über|gehen（過渡、轉入下一階段）與空間上的「穿越處」（der Bahnübergang 平交道、der Fußgängerübergang 行人穿越道）。',
      },
      {
        noun: gehAusgang,
        verb: v('ausgehen', 'aus|gehen', 'geh', '出門社交；認定假設；用盡熄滅', { gov: 'von +Dat', aux: 'sein', en: 'go out; assume; run out', level: 'B1' }),
        same: false,
        note: 'ausgehen 常指「出門吃喝／假設／熄滅」，der Ausgang 最常指建築物的「出口」。「結局」倒是對得上：gut ausgehen（結局好）→ ein guter Ausgang。',
      },
      {
        noun: gehUmgang,
        verb: v('umgehen', 'um|gehen', 'geh', '應對、對待、使用；流傳', { gov: 'mit +Dat', aux: 'sein', en: 'handle, deal with', level: 'B2' }),
        same: true,
        note: '兩者都固定搭 mit +Dat（der Umgang mit / umgehen mit：應對、使用）。',
      },
      {
        noun: gehUntergang,
        verb: v('untergehen', 'unter|gehen', 'geh', '沉沒、沒落；日落', { aux: 'sein', en: 'sink; set', level: 'B2' }),
        same: true,
        note: 'Sonnenuntergang（日落）與帝國沒落（der Untergang）都對應可分的 untergehen。',
      },
    ],
    note: 'gehen → Gang（全部陽性，複數 ¨-e，唯 der Umgang 無複數）。看到 -gang 幾乎都能往「走動／流程」去推想。',
  },
  {
    id: 'seh',
    verb: v('sehen', 'sehen', 'seh', '看、看見、認為', { en: 'see', level: 'B1' }),
    principal: 'sehen – sah – gesehen',
    base: n('Sicht', 'Sicht', 'f', 'ohne', 'seh', '視線、能見度；觀點、角度', { en: 'view, visibility; perspective', level: 'B2' }),
    nouns: [sehAbsicht, sehAussicht, sehEinsicht, sehAnsicht, sehUebersicht, sehRuecksicht, sehVorsicht, sehAufsicht],
    pairs: [
      {
        noun: sehAbsicht,
        verb: v('absehen', 'ab|sehen', 'seh', '撇開不計、放棄；預見', { gov: 'von +Dat', en: 'disregard; foresee', level: 'B2' }),
        same: false,
        note: 'absehen von 是「暫不計較、撇開」，die Absicht 卻是「意圖、故意」（mit Absicht）。',
      },
      {
        noun: sehUebersicht,
        verb: v('übersehen', 'über+sehen', 'seh', '漏看、忽略、沒注意到', { en: 'overlook', level: 'B2' }),
        same: false,
        note: 'übersehen 最常指「不小心漏看」，die Übersicht 則是「總覽、一覽表、全局掌握」，幾乎相反。',
      },
      {
        noun: sehVorsicht,
        verb: v('vorsehen', 'vor|sehen', 'seh', '規劃、預定、規定', { en: 'provide for, envisage', level: 'B2' }),
        same: false,
        note: 'vorsehen 是「預定、規定」，die Vorsicht 則是「小心、謹慎」（Vorsicht, Glas!）。帶「小心」意思的是反身的 sich vorsehen vor +Dat（提防）。',
      },
      {
        noun: sehEinsicht,
        verb: v('einsehen', 'ein|sehen', 'seh', '明白並接受；查閱檔案', { en: 'realize; inspect', level: 'B2' }),
        same: true,
        note: '兩者同時涵蓋「明白道理／覺悟」與「查閱官方文件（Akteneinsicht）」兩個層面。',
      },
    ],
    note: '這組全部加 -t 成為陰性 die Sicht 家族（複數多為 -en，唯 die Sicht 與 die Vorsicht 無複數），意思分化特別劇烈，務必分開對照！',
  },
  {
    id: 'werf',
    verb: v('werfen', 'werfen', 'werf', '丟、投、擲', { en: 'throw', level: 'B1' }),
    principal: 'werfen – warf – geworfen',
    base: n('Wurf', 'Wurf', 'm', '¨-e', 'werf', '投擲、一投；一窩幼崽；力作', { en: 'throw; litter; coup', level: 'B2' }),
    nouns: [werfEntwurf, werfVorwurf, werfEinwurf, werfAuswurf, werfAbwurf],
    pairs: [
      {
        noun: werfEntwurf,
        verb: v('entwerfen', 'ent+werfen', 'werf', '設計、草擬、起草', { en: 'design, draft', level: 'B2' }),
        same: true,
        note: '建築草圖或法案草案都是 der Entwurf，對應不可分的 entwerfen。',
      },
      {
        noun: werfVorwurf,
        verb: v('vorwerfen', 'vor|werfen', 'werf', '指責、責怪', { gov: '+Dat +Akk', en: 'reproach, accuse of', level: 'B2' }),
        same: true,
        note: 'jdm. etw. vorwerfen 正對應 jdm. einen Vorwurf machen（對某人提出指責）。',
      },
      {
        noun: werfEinwurf,
        verb: v('einwerfen', 'ein|werfen', 'werf', '投入信箱或投幣孔；插話；砸破窗戶', { en: 'drop in; interject', level: 'B2' }),
        same: true,
        note: '信箱投遞口（Einwurf）、討論插話與球賽界外球都能直接對照。',
      },
    ],
    note: 'werfen → der Wurf（母音換成 u，全部陽性、複數 ¨-e）。Entwurf（草案）與 Vorwurf（指責）是 B2 寫作高頻詞。',
  },
  {
    id: 'fließ',
    verb: v('fließen', 'fließen', 'fließ', '流、流動', { aux: 'sein', en: 'flow', level: 'B2' }),
    principal: 'fließen – floss – geflossen',
    base: n('Fluss', 'Fluss', 'm', '¨-e', 'fließ', '河流；流動、流暢度', { en: 'river; flow', level: 'B1' }),
    nouns: [fliessEinfluss, fliessUeberfluss, fliessAbfluss, fliessZufluss, fliessAusfluss],
    pairs: [
      {
        noun: fliessEinfluss,
        verb: v('einfließen', 'ein|fließen', 'fließ', '融入、納入；流入', { aux: 'sein', en: 'flow into, feed into', level: 'C1' }),
        same: false,
        note: 'einfließen 多指「意見或因素融入文章／計畫」，der Einfluss 則是「影響力」（Einfluss nehmen auf +Akk）。',
      },
      {
        noun: fliessAbfluss,
        verb: v('abfließen', 'ab|fließen', 'fließ', '流走、排出；資金外流', { aux: 'sein', en: 'drain off; flow out', level: 'C1' }),
        same: true,
        note: '不論是水還是資金外流，abfließen 與 der Abfluss 意思完全一致。',
      },
      {
        noun: fliessZufluss,
        verb: v('zufließen', 'zu|fließen', 'fließ', '流向、湧入', { gov: '+Dat', aux: 'sein', en: 'flow to', level: 'C1' }),
        same: true,
        note: '兩者皆指水流或資金「湧入、流入」（資金流向某單位）。',
      },
    ],
    note: '與 schließen 變化平行：長母音 ie → 短母音 u＋ss（der Fluss，全部陽性）；Überfluss 通常不用複數。',
  },
  {
    id: 'schieß',
    verb: v('schießen', 'schießen', 'schieß', '射擊、發射；射門', { aux: 'haben/sein', en: 'shoot', level: 'B2' }),
    principal: 'schießen – schoss – geschossen',
    base: n('Schuss', 'Schuss', 'm', '¨-e', 'schieß', '槍聲、射擊、射門；少量', { en: 'shot; dash', level: 'B2' }),
    nouns: [schiessBeschuss, schiessZuschuss, schiessUeberschuss, schiessVorschuss, schiessAusschuss, schiessAbschuss],
    pairs: [
      {
        noun: schiessZuschuss,
        verb: v('zuschießen', 'zu|schießen', 'schieß', '補貼、幫忙出一筆錢', { en: 'chip in, contribute money', level: 'C1' }),
        same: true,
        note: '口語的 Geld zuschießen（補貼一筆錢）正對應 der Zuschuss（補助款），兩邊都和射擊無關了。',
      },
      {
        noun: schiessBeschuss,
        verb: v('beschießen', 'be+schießen', 'schieß', '砲轟、向…開火射擊', { en: 'fire at, shell', level: 'C1' }),
        same: true,
        note: 'beschießen 對應 der Beschuss（unter Beschuss stehen 遭受砲火或輿論猛烈抨擊）。',
      },
      {
        noun: schiessVorschuss,
        verb: v('vorschießen', 'vor|schießen', 'schieß', '預支、代墊款項；向前猛衝', { aux: 'haben/sein', en: 'advance money; dart forward', level: 'C1' }),
        same: true,
        note: '金融語境的「預支／墊款」兩邊一致（Geld vorschießen / einen Vorschuss zahlen）。',
      },
      {
        noun: schiessAbschuss,
        verb: v('abschießen', 'ab|schießen', 'schieß', '擊落、發射、射殺', { en: 'shoot down, launch', level: 'C1' }),
        same: true,
        note: '注意與 schließen 的 der Abschluss（畢業／簽約）區分：Abschuss 沒有 l。',
      },
    ],
    note: '與 schließen（-schluss）只差一個 l！Zuschuss（補助）、Überschuss（盈餘）、Vorschuss（預支）是財經新聞裡的常見詞，都和射擊無關了；der Ausschuss（委員會；廢品）也是，要直接背。',
  },
];

export const ABLAUT_WORDS: DeWord[] = ABLAUT.flatMap((f) => [
  f.verb,
  ...(isDeWordBase(f.base) ? [f.base] : []),
  ...f.nouns,
  ...f.pairs.flatMap((p) => [p.noun, p.verb]),
]);
