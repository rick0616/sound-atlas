/**
 * Texts of the topic 〈複合名詞要不要加 s〉 (FugenTopic.tsx): the questions to ask, the words to
 * learn, the traps and the practice. What the rules do is in ../fugen.ts; fugen.test.ts checks
 * the shares and every compound here against public/data/de-fugen.tsv.
 *
 * A compound is written with its joints: Arbeit+s+platz, Haus+tür; what the first word loses is in
 * brackets: Schul(e)+buch, Hilf(e)+s+mittel; a plural with another vowel after ~: Volk+~Völker+recht.
 */
import type { FugeRuleId } from '../fugen';

export interface Compound {
  /** Arbeitsplatz */
  word: string;
  /** The first noun in full: Arbeit, Schule. */
  first: string;
  /** What is left of it in the compound: Schul. */
  stem: string;
  /** s, es, n…, '' for nothing, ~ for a plural with another vowel. */
  link: string;
  rest: string;
  zh: string;
}

/** 'Arbeit+s+platz｜工作崗位' */
export function compound(text: string): Compound {
  const [spelled, zh = ''] = text.split('｜');
  const parts = spelled.split('+');
  const [head, link, rest] = parts.length === 3 ? parts : [parts[0], '', parts[1]];
  const first = head.replace(/[()]/g, '');
  if (link.startsWith('~')) return { word: link.slice(1) + rest, first, stem: link.slice(1), link: '~', rest, zh };
  const stem = head.replace(/\(.*\)/, '');
  return { word: stem + link + rest, first, stem, link, rest, zh };
}
const list = (...texts: string[]) => texts.map(compound);

export interface FugeStep {
  rules: FugeRuleId[];
  ask: string;
  /** What to do when the answer is yes. */
  then: string;
  s: boolean;
  /** Per cent of the counted compounds that do so. */
  share: number;
  why: string;
  examples: Compound[];
  but: { note: string; words: Compound[] }[];
}

/** In the order to ask; the first yes decides. */
export const FUGE_STEPS: FugeStep[] = [
  {
    rules: ['sound'],
    ask: '以 s 的音結尾？-s、-ß、-z、-tz、-sch、-x',
    then: '不加 s',
    s: false,
    share: 98,
    why: '前面已經是 s 的音，再加一個 s 既難念也聽不出來。Schluss、Schutz、Satz、Preis 組成的字很多，這一條先問最省事。-enz、-anz（Konferenz、Finanz）也算在內。',
    examples: list('Haus+tür｜家門', 'Preis+erhöhung｜漲價', 'Schutz+maßnahme｜保護措施', 'Abschluss+prüfung｜畢業考', 'Einsatz+kraft｜救援、執勤人員', 'Fleisch+gericht｜肉類料理'),
    but: [{ note: '例外只要記兩個：Gesetz 多半加 -es-，Herz 指「內心」時加 -ens-。', words: list('Gesetz+es+änderung｜修法', 'Herz+ens+angelegenheit｜很放在心上的事') }],
  },
  {
    rules: ['suffix'],
    ask: '字尾是 -ung、-heit、-keit、-schaft、-ion、-tät、-ling、-tum？',
    then: '一定加 s',
    s: true,
    share: 99,
    why: '最可靠的一條，新聞裡的長字也有很多屬於這一類。這些字尾大多是陰性，陰性的第二格根本沒有 s（der Regierung），所以這個 s 不是第二格，只是連接用的。拉丁字尾 -ium、-eum 也加（化學元素 Aluminium、Lithium 不加）。',
    examples: list(
      'Regierung+s+krise｜政府危機', 'Sicherheit+s+rat｜安全理事會', 'Geschwindigkeit+s+begrenzung｜速限', 'Wirtschaft+s+wachstum｜經濟成長', 'Produktion+s+kosten｜生產成本',
      'Universität+s+klinik｜大學醫院', 'Flüchtling+s+lager｜難民營', 'Eigentum+s+wohnung｜自有的公寓', 'Ministerium+s+sprecher｜部會發言人', 'Museum+s+besuch｜參觀博物館',
    ),
    but: [
      { note: '強調「很多個」時用複數 -en-，不用 s。', words: list('Million+en+stadt｜百萬人口的城市', 'Generation+en+vertrag｜世代契約', 'Minderheit+en+rechte｜少數群體的權利') },
      { note: '英文來的 -ing、-ion 不加。', words: list('Recycling+hof｜資源回收場', 'Camping+platz｜露營地', 'Action+film｜動作片') },
      { note: 'Stellung nehmen 變成的名詞也不加。', words: list('Stellung+nahme｜表態、聲明') },
    ],
  },
  {
    rules: ['infinitive'],
    ask: '是動詞原形直接當名詞？das Leben、das Essen',
    then: '加 s',
    s: true,
    share: 93,
    why: '這類名詞都是中性、以 -en 或 -n 結尾，拿掉冠詞就是動詞：leben、essen、unternehmen、vertrauen。',
    examples: list('Leben+s+mittel｜食品', 'Unternehmen+s+führung｜企業管理、經營團隊', 'Einkommen+s+grenze｜所得上限', 'Vertrauen+s+frage｜信任投票', 'Verhalten+s+weise｜行為方式', 'Essen+s+zeit｜用餐時間', 'Wissen+s+lücke｜知識的缺口'),
    but: [
      { note: '不是動詞變來的 -en 就不加。', words: list('Boden+schatz｜地下資源', 'Hafen+stadt｜港口城市', 'Garten+tür｜花園的門', 'Regen+schirm｜雨傘') },
      { note: 'Frieden 不是動詞，但是要加。', words: list('Frieden+s+vertrag｜和約') },
    ],
  },
  {
    rules: ['e'],
    ask: '以 -e 結尾？',
    then: '不加 s，看要不要加 n',
    s: false,
    share: 97,
    why: '大約一半加 -n-，三分之一什麼都不加，其餘去掉 -e。哪個字走哪一條沒有可靠的規則，只有指人的陽性字（Kunde、Experte、Zeuge）固定是 -n-。',
    examples: list(
      'Waffe+n+ruhe｜停火', 'Straße+n+bahn｜路面電車', 'Kunde+n+dienst｜客服', 'Woche+n+ende｜週末',
      'Energie+wende｜能源轉型', 'Reise+pass｜護照', 'Presse+freiheit｜新聞自由',
      'Schul(e)+buch｜課本', 'Grenz(e)+kontrolle｜邊境檢查', 'Sprach(e)+kurs｜語言課',
    ),
    but: [{
      note: '加 s 的只有這幾個常見字。Hilfe 和 Geschichte 還會先去掉 -e。',
      words: list('Hilf(e)+s+organisation｜援助組織', 'Liebe+s+brief｜情書', 'Geschicht(e)+s+buch｜歷史課本', 'Name+ns+änderung｜改名', 'Glaube+ns+frage｜信仰問題', 'Wille+ns+kraft｜意志力'),
    }],
  },
  {
    rules: ['ending', 'loan'],
    ask: '是其他字尾或外來語？-er、-el、-ei、-ik、-ur、-or、-a、-o、Export、Reform',
    then: '不加 s',
    s: false,
    share: 95,
    why: '看起來不像純德文、重音在後面的字（Militär、Kredit、Programm、Konzern）幾乎都不加。',
    examples: list('Steuer+erhöhung｜加稅', 'Wasser+versorgung｜供水', 'Partei+tag｜黨代表大會', 'Kultur+politik｜文化政策', 'Klima+schutz｜氣候保護', 'Telefon+nummer｜電話號碼', 'Export+verbot｜出口禁令', 'Militär+hilfe｜軍援'),
    but: [
      { note: '指人的 -ent、-ist、-ant、-at 加 -en-。', words: list('Präsident+en+wahl｜總統選舉', 'Tourist+en+ort｜觀光勝地', 'Patient+en+akte｜病歷') },
      { note: '要背的例外，都很常見。', words: list('Handel+s+partner｜貿易夥伴', 'Alter+s+gruppe｜年齡層', 'Parlament+s+wahl｜國會選舉', 'Quartal+s+bericht｜季報', 'Zweifel+s+fall｜有疑問的情況', 'Hunger+s+not｜饑荒') },
    ],
  },
  {
    rules: ['verbal'],
    ask: '是「前綴＋動詞」變來的？Vertrag、Eingang、Beruf',
    then: '加 s',
    s: true,
    share: 97,
    why: '名詞前面有 ver-、be-、ge-、ein-、an-、auf-、aus-、unter- 等前綴，後面是 -trag、-gang、-ruf、-kauf、-griff、-stand、-spruch、-tritt、-zug、-halt、-kunft、-sicht、-trieb、-richt 等。單獨的 Kauf、Zug、Ruf 不加，有前綴的 Verkauf、Bezug、Beruf 就加。',
    examples: list('Vertrag+s+partner｜簽約的一方', 'Eingang+s+tür｜入口的門', 'Beruf+s+erfahrung｜工作經驗', 'Verkauf+s+preis｜售價', 'Angriff+s+krieg｜侵略戰爭', 'Zukunft+s+angst｜對未來的恐懼', 'Unterricht+s+stunde｜一節課', 'Betrieb+s+rat｜職工委員會'),
    but: [
      { note: '後面是 -bau、-fall、-lauf、-wahl、-fuhr、-wehr、-stoff、-druck 時不加。', words: list('Ausbau+plan｜擴建計畫', 'Abfall+eimer｜垃圾桶', 'Einfuhr+verbot｜進口禁令', 'Abwehr+spieler｜後衛') },
      { note: '-fall 裡只有「偶然」要加。', words: list('Zufall+s+treffer｜碰巧猜中、打中') },
      { note: '這幾個常見字看起來像，卻不加：Umwelt、Gewalt、Gewinn、Verlust。', words: list('Umwelt+schutz｜環境保護', 'Gewalt+tat｜暴力犯罪', 'Gewinn+spanne｜利潤率') },
    ],
  },
  {
    rules: ['last'],
    ask: '第一個詞自己就是複合詞，最後一塊是 -recht、-tag、-staat、-rat、-krieg、-werk、-hof、-stück？',
    then: '加 s',
    s: true,
    share: 99,
    why: '看最後一塊。Recht、Staat、Krieg 本來就加 s，組成長字以後照加。Hof、Werk、Stück 單獨用時多半不加，組成 Bahnhof、Handwerk、Grundstück 之後反而加；一般的解釋是，長字需要一個 s 標出「第一個詞到這裡結束」。',
    examples: list('Menschenrecht+s+lage｜人權狀況', 'Bundestag+s+wahl｜聯邦議院選舉', 'Geburtstag+s+feier｜慶生會', 'Bahnhof+s+halle｜車站大廳', 'Handwerk+s+betrieb｜手工業公司', 'Grundstück+s+preis｜地價', 'Bürgerkrieg+s+land｜內戰國家'),
    but: [
      { note: '最後一塊本來就不加的，合起來也不加。', words: list('Arbeitsmarkt+politik｜勞動市場政策', 'Wahlkampf+auftritt｜競選活動露面', 'Krankenhaus+bett｜病床') },
      { note: '-zeit 和 -fahrt 兩種都有，要一個一個記。', words: list('Hochzeit+s+kleid｜婚紗', 'Freizeit+park｜遊樂園', 'Abfahrt+s+zeit｜發車時間', 'Raumfahrt+behörde｜太空總署') },
      { note: '星期幾後面接一天的時段，不加。', words: list('Montag+abend｜星期一晚上', 'Freitag+nachmittag｜星期五下午') },
    ],
  },
  {
    rules: ['short', 'open'],
    ask: '以上都不是？多半是 Bau、Geld、Strom 這種一個音節的字',
    then: '猜不加，再背常用的例外',
    s: false,
    share: 80,
    why: '這裡是唯一要靠背的地方。不加的佔八成；加 s 的集中在少數非常常用的字：Staat、Recht、Krieg、Arbeit、Bund、Land、Jahr…。它們都列在「要背的詞」，背完再猜「不加」，就幾乎不會錯。',
    examples: list('Bau+stelle｜工地', 'Geld+strafe｜罰金', 'Strom+ausfall｜停電', 'Wahl+ergebnis｜選舉結果', 'Blut+druck｜血壓', 'Flug+hafen｜機場', 'Jugend+amt｜青少年局'),
    but: [
      { note: '最常見的例外。', words: list('Arbeit+s+platz｜工作崗位', 'Staat+s+anwalt｜檢察官', 'Bund+es+regierung｜聯邦政府', 'Krieg+s+verbrechen｜戰爭罪行') },
      { note: '有些字用複數連接：指很多人、很多個。', words: list('Kind+er+garten｜幼稚園', 'Frau+en+quote｜女性保障名額', 'Mensch+en+rechte｜人權') },
    ],
  },
];

/** Share of all counted compounds that come out right: with the questions alone, and with LEARN known as well. */
export const RIGHT = { rules: 91, learned: 97 };

export interface LearnWord {
  noun: string;
  zh: string;
  link: string;
  examples: Compound[];
  /** Where it takes something else. */
  but?: { note: string; words: Compound[] };
}

const learn = (noun: string, zh: string, link: string, examples: string, but?: [note: string, words: string]): LearnWord => ({
  noun, zh, link, examples: list(...examples.split('；')), ...(but ? { but: { note: but[0], words: list(...but[1].split('；')) } } : {}),
});

/** The nouns no rule finds, most compounds first within each group. */
export const LEARN: { title: string; note: string; words: LearnWord[] }[] = [
  {
    title: '一個音節，加 -s-',
    note: '照規則會猜「不加」，實際上要加。',
    words: [
      learn('Staat', '國家', 's', 'Staat+s+chef｜元首；Staat+s+angehörigkeit｜國籍', ['講「很多國家」用 -en-', 'Staat+en+bund｜邦聯']),
      learn('Krieg', '戰爭', 's', 'Krieg+s+gebiet｜戰區；Krieg+s+beginn｜開戰'),
      learn('Recht', '法律、權利', 's', 'Recht+s+staat｜法治國家；Recht+s+anwalt｜律師', ['「說出法律」不加', 'Recht+sprechung｜司法判決']),
      learn('Amt', '職位、機關', 's', 'Amt+s+zeit｜任期；Amt+s+inhaber｜現任者'),
      learn('Volk', '人民', 's', 'Volk+s+partei｜全民政黨；Volk+s+wirtschaft｜國民經濟', ['講「各民族」用 Völker-', 'Volk+~Völker+recht｜國際法']),
      learn('Zwang', '強迫', 's', 'Zwang+s+arbeit｜強迫勞動；Zwang+s+pause｜被迫暫停'),
      learn('Ort', '地點', 's', 'Ort+s+zeit｜當地時間；Ort+s+schild｜地名標誌'),
      learn('Schiff', '船', 's', 'Schiff+s+verkehr｜船舶交通；Schiff+s+unglück｜船難', ['跟動詞有關的不加', 'Schiff+fahrt｜航運；Schiff+bau｜造船']),
      learn('Glück', '幸運、幸福', 's', 'Glück+s+spiel｜賭博；Glück+s+fall｜幸運的事', ['一個常見例外', 'Glück+wunsch｜祝賀']),
      learn('Rat', '委員會', 's', 'Rat+s+vorsitz｜理事會主席職位；Rat+s+sitzung｜委員會會議', ['市政廳和「建議」不加', 'Rat+haus｜市政廳；Rat+schlag｜建議']),
      learn('Reich', '帝國', 's', 'Reich+s+bürger｜帝國公民（不承認聯邦德國的極端派）；Reich+s+tag｜帝國議會'),
    ],
  },
  {
    title: '一個音節，加 -es-',
    note: '只有少數幾個字用 -es-。',
    words: [
      learn('Bund', '聯邦', 'es', 'Bund+es+kanzler｜聯邦總理；Bund+es+wehr｜聯邦國防軍'),
      learn('Land', '邦、國家', 'es', 'Land+es+regierung｜邦政府；Land+es+sprache｜該國的語言', ['「鄉下、土地」不加', 'Land+wirtschaft｜農業；Land+kreis｜縣']),
      learn('Jahr', '年', 'es', 'Jahr+es+ende｜年底；Jahr+es+zeit｜季節', ['幾個老字不加', 'Jahr+hundert｜世紀；Jahr+gang｜年次、年份']),
      learn('Tag', '日', 'es', 'Tag+es+ordnung｜議程；Tag+es+zeitung｜日報', ['一個常見例外用 -e-', 'Tag+e+buch｜日記']),
      learn('Tod', '死', 'es', 'Tod+es+opfer｜死者；Tod+es+strafe｜死刑'),
      learn('Meer', '海', 'es', 'Meer+es+spiegel｜海平面；Meer+es+boden｜海底'),
      learn('Gesetz', '法律', 'es', 'Gesetz+es+änderung｜修法；Gesetz+es+lage｜法律現況', ['這幾個不加', 'Gesetz+geber｜立法者；Gesetz+buch｜法典']),
    ],
  },
  {
    title: '兩個音節以上，加 -s-',
    note: '沒有字尾可看，照規則也會猜錯。',
    words: [
      learn('Arbeit', '工作', 's', 'Arbeit+s+markt｜勞動市場；Arbeit+s+zeit｜工時', ['「給、拿工作的人」不加', 'Arbeit+geber｜雇主；Arbeit+nehmer｜受雇者']),
      learn('Handel', '貿易', 's', 'Handel+s+abkommen｜貿易協定；Handel+s+krieg｜貿易戰'),
      learn('Frieden', '和平', 's', 'Frieden+s+gespräch｜和平談判；Frieden+s+nobelpreis｜諾貝爾和平獎'),
      learn('Parlament', '國會', 's', 'Parlament+s+wahl｜國會選舉；Parlament+s+präsident｜國會議長'),
      learn('Ausland', '外國', 's', 'Ausland+s+reise｜出國旅行；Ausland+s+einsatz｜海外派遣'),
      learn('Alter', '年齡', 's', 'Alter+s+grenze｜年齡限制；Alter+s+armut｜老年貧窮'),
      learn('Urlaub', '休假', 's', 'Urlaub+s+ort｜度假地；Urlaub+s+anspruch｜有權休的假'),
      learn('Durchschnitt', '平均', 's', 'Durchschnitt+s+alter｜平均年齡；Durchschnitt+s+preis｜平均價格'),
      learn('Kabinett', '內閣', 's', 'Kabinett+s+sitzung｜內閣會議；Kabinett+s+beschluss｜內閣決議'),
      learn('Monat', '月', 's', 'Monat+s+gehalt｜月薪；Monat+s+ende｜月底'),
      learn('Senat', '參議院', 's', 'Senat+s+sprecher｜參議院發言人；Senat+s+wahl｜參議院選舉'),
      learn('Geburt', '出生', 's', 'Geburt+s+ort｜出生地；Geburt+s+datum｜出生日期', ['統計很多次出生用 -en-', 'Geburt+en+rate｜出生率']),
      learn('König', '國王', 's', 'König+s+haus｜王室；König+s+paar｜國王夫婦', ['一個常見例外', 'König+reich｜王國']),
      learn('Mitglied', '成員', 's', 'Mitglied+s+land｜成員國；Mitglied+s+beitrag｜會費', ['講「全體成員」用 -er-', 'Mitglied+er+versammlung｜會員大會']),
      learn('Schaden', '損害', 's', 'Schaden+s+bericht｜損害報告；Schaden+s+fall｜理賠案件', ['一個常見例外', 'Schaden+freude｜幸災樂禍']),
      learn('Betrug', '詐騙', 's', 'Betrug+s+versuch｜詐騙企圖；Betrug+s+verdacht｜詐騙嫌疑'),
      learn('Bezirk', '區', 's', 'Bezirk+s+amt｜區公所；Bezirk+s+gericht｜地區法院'),
      learn('Armut', '貧窮', 's', 'Armut+s+grenze｜貧窮線；Armut+s+risiko｜陷入貧窮的風險'),
      learn('Training', '訓練', 's', 'Training+s+lager｜集訓營；Training+s+anzug｜運動服'),
      learn('Quartal', '一季', 's', 'Quartal+s+zahlen｜季度數字；Quartal+s+ende｜季末'),
      learn('Hochzeit', '婚禮', 's', 'Hochzeit+s+tag｜結婚當天或紀念日；Hochzeit+s+reise｜蜜月旅行'),
    ],
  },
  {
    title: '以 -e 結尾，還是有 s',
    note: '以 -e 結尾的字裡，常見的只有這幾個有 s。',
    words: [
      learn('Hilfe', '幫助', 's', 'Hilf(e)+s+paket｜援助方案；Hilf(e)+s+mittel｜輔助工具', ['「大聲求救、提供協助」保留 -e', 'Hilfe+ruf｜呼救聲；Hilfe+leistung｜提供的協助']),
      learn('Liebe', '愛', 's', 'Liebe+s+brief｜情書；Liebe+s+beziehung｜戀愛關係'),
      learn('Geschichte', '歷史', 's', 'Geschicht(e)+s+unterricht｜歷史課；Geschicht(e)+s+buch｜歷史課本', ['講「故事」用 -n-', 'Geschichte+n+erzähler｜說故事的人']),
      learn('Name', '名字', 'ns', 'Name+ns+schild｜名牌；Name+ns+tag｜命名日'),
      learn('Glaube', '信仰', 'ns', 'Glaube+ns+freiheit｜信仰自由；Glaube+ns+frage｜信仰問題'),
      learn('Wille', '意志', 'ns', 'Wille+ns+kraft｜意志力；Wille+ns+bildung｜意見形成的過程'),
    ],
  },
];

/** The second word is a verb and the first its object: giving work, taking part. */
export const VERB_COMPOUNDS: { plain: Compound; phrase: string; linked: Compound }[] = ([
  ['Arbeit+geber｜雇主', 'Arbeit geben', 'Arbeit+s+vertrag｜勞動契約'],
  ['Arbeit+nehmer｜受雇者', 'Arbeit nehmen', 'Arbeit+s+zeit｜工時'],
  ['Auftrag+geber｜委託人', 'einen Auftrag geben', 'Auftrag+s+lage｜接單狀況'],
  ['Antrag+steller｜申請人', 'einen Antrag stellen', 'Antrag+s+formular｜申請表'],
  ['Gesetz+geber｜立法者', 'Gesetze geben', 'Gesetz+es+änderung｜修法'],
  ['Recht+sprechung｜司法判決', 'Recht sprechen', 'Recht+s+streit｜法律糾紛'],
  ['Schiff+bau｜造船', 'Schiffe bauen', 'Schiff+s+verkehr｜船舶交通'],
  ['Stellung+nahme｜表態、聲明', 'Stellung nehmen', 'Stellung+s+suche｜找工作'],
] as const).map(([plain, phrase, linked]) => ({ plain: compound(plain), phrase, linked: compound(linked) }));

/** Both are written. How often in about 22,000 news reports, inflected forms included (tagesschau 2018–2023). */
export const BOTH: { s: Compound; plain: Compound; news: [s: number, plain: number]; note: string }[] = ([
  ['Mitglied+s+staat｜成員國', 'Mitglied+staat', 806, 674, '一般寫法有 s；歐盟的正式文件不加。'],
  ['Gesetz+es+entwurf｜法律草案', 'Gesetz+entwurf', 114, 705, '新聞和國會多半不加。'],
  ['Schaden+s+ersatz｜損害賠償', 'Schaden+ersatz', 129, 149, '德國法律條文有 s，奧地利的不加。'],
  ['Einkommen+s+steuer｜所得稅', 'Einkommen+steuer', 30, 71, '稅法的正式名稱不加，日常兩種都有人寫。'],
  ['Erbschaft+s+steuer｜遺產稅', 'Erbschaft+steuer', 28, 8, '同樣是稅法不加，但是新聞多半加。'],
  ['Interesse+ns+konflikt｜利益衝突', 'Interesse+n+konflikt', 38, 66, 'n 一定有，後面的 s 可有可無。'],
  ['Krieg+s+führung｜作戰', 'Krieg+führung', 136, 2, '不加的寫法現在很少見。'],
  ['Aufbruch+s+stimmung｜準備出發、想改變的氣氛', 'Aufbruch+stimmung', 5, 31, '後面的詞以 st 開頭，s 常常省掉。'],
  ['Antrag+s+stellung｜提出申請', 'Antrag+stellung', 8, 26, '動詞 stellen，通常不加。'],
  ['Arbeit+s+suche｜找工作', 'Arbeit+suche', 19, 0, '不加的寫法新聞裡沒有出現。'],
  ['Visum+s+pflicht｜須辦簽證的規定', 'Visum+pflicht', 11, 5, '兩種都常見。'],
  ['Werk+s+gelände｜廠區', 'Werk+gelände', 56, 3, 'Werk 指「工廠」時常加，指「作品」時不加。'],
] as const).map(([s, plain, a, b, note]) => ({ s: compound(s), plain: compound(plain), news: [a, b], note }));

/** The joint tells two meanings of the first word apart. */
export const MEANINGS: { noun: string; tip: string; words: Compound[] }[] = [
  { noun: 'Land', tip: '-es-＝邦、國家；不加＝鄉下、土地；Länder-＝很多國家', words: list('Land+es+grenze｜國界、邦界', 'Land+leben｜鄉村生活', 'Land+gericht｜地方法院（德國）', 'Land+es+gericht｜邦法院（奧地利）') },
  { noun: 'Hilfe', tip: 'Hilfs-＝輔助的、救援的；Hilfe-＝「幫忙」這個動作', words: list('Hilf(e)+s+arbeiter｜雜工、臨時工', 'Hilfe+ruf｜呼救聲') },
  { noun: 'Geschichte', tip: 'Geschichts-＝歷史；Geschichten-＝故事', words: list('Geschicht(e)+s+buch｜歷史課本', 'Geschichte+n+buch｜故事書') },
  { noun: 'Kind', tip: 'Kinder-＝給小孩的；Kindes-＝法律上的那個孩子', words: list('Kind+er+arzt｜小兒科醫生', 'Kind+es+wohl｜孩子的最佳利益') },
  { noun: 'Tag', tip: 'Tages-＝當天的、每天的；Tage-＝老字', words: list('Tag+es+karte｜一日票、當日菜單', 'Tag+e+buch｜日記') },
  { noun: 'Bank', tip: 'Bank-＝一家銀行；Banken-＝整個銀行業', words: list('Bank+konto｜銀行帳戶', 'Bank+en+krise｜銀行業危機') },
  { noun: 'Staat', tip: 'Staats-＝這個國家的；Staaten-＝幾個國家之間', words: list('Staat+s+grenze｜國界', 'Staat+en+gemeinschaft｜國際社會') },
  { noun: 'Geburt', tip: 'Geburts-＝某人出生；Geburten-＝統計上的出生數', words: list('Geburt+s+ort｜出生地', 'Geburt+en+rückgang｜出生數下降') },
  { noun: 'Herz', tip: 'Herz-＝心臟；Herzens-＝內心', words: list('Herz+infarkt｜心肌梗塞', 'Herz+ens+wunsch｜心願') },
  { noun: 'Mitglied', tip: 'Mitglieds-＝成員身分；Mitglieder-＝所有成員', words: list('Mitglied+s+ausweis｜會員證', 'Mitglied+er+zahl｜會員人數') },
];

/** The same joints in adjectives. */
export const ADJECTIVES: Compound[] = list('arbeit+s+los｜失業的', 'leistung+s+fähig｜有能力、有效率的', 'hoffnung+s+voll｜充滿希望的', 'regierung+s+kritisch｜批評政府的', 'leben+s+gefährlich｜有生命危險的', 'hilf(e)+s+bereit｜樂於助人的', 'umwelt+freundlich｜環保的', 'preis+wert｜價格划算的');

export interface FugeQuestion {
  /** The two words to put together. */
  first: string;
  second: string;
  zh: string;
  right: Compound;
  wrong: string[];
  why: string;
}

const ask = (second: string, right: string, wrong: string, why: string): FugeQuestion => {
  const c = compound(right);
  return { first: c.first, second, zh: c.zh, right: c, wrong: wrong.split(' '), why };
};

export const FUGE_QUIZ: FugeQuestion[] = [
  ask('Krise', 'Regierung+s+krise｜政府危機', 'Regierungkrise Regierungenkrise', '-ung 一定加 s。'),
  ask('Tür', 'Haus+tür｜家門', 'Hausestür Häusertür', 'Haus 以 s 結尾，不加。'),
  ask('Platz', 'Arbeit+s+platz｜工作崗位', 'Arbeitplatz Arbeitenplatz', 'Arbeit 沒有字尾可看，要背：Arbeits-。'),
  ask('Geber', 'Arbeit+geber｜雇主', 'Arbeitsgeber Arbeitengeber', '後面是動詞（Arbeit geben），不加 s。'),
  ask('Partner', 'Vertrag+s+partner｜簽約的一方', 'Vertragpartner Verträgepartner', '前綴 ver-＋動詞 tragen，加 s。'),
  ask('Lieferung', 'Waffe+n+lieferung｜武器交付', 'Waffelieferung Waffeslieferung', '-e 結尾不加 s，Waffe 用 -n-。'),
  ask('Mittel', 'Leben+s+mittel｜食品', 'Lebenmittel Lebenmittels', 'das Leben 是動詞 leben 變來的，加 s。'),
  ask('Schutz', 'Klima+schutz｜氣候保護', 'Klimasschutz Klimenschutz', '以 -a 結尾，不加。'),
  ask('Regierung', 'Bund+es+regierung｜聯邦政府', 'Bundregierung Bundsregierung', 'Bund 要背，用 -es-。'),
  ask('Buch', 'Schul(e)+buch｜課本', 'Schulebuch Schulsbuch', 'Schule 去掉 -e，不加 s。'),
  ask('Anwalt', 'Recht+s+anwalt｜律師', 'Rechtanwalt Rechteanwalt', 'Recht 要背：Rechts-。'),
  ask('Prüfung', 'Abschluss+prüfung｜畢業考', 'Abschlussesprüfung Abschlüsseprüfung', 'Schluss 以 s 的音結尾，有前綴也不加。'),
  ask('Kosten', 'Produktion+s+kosten｜生產成本', 'Produktionkosten Produktionenkosten', '-ion 加 s。'),
  ask('Stadt', 'Million+en+stadt｜百萬人口的城市', 'Millionsstadt Millionstadt', '-ion 通常加 s，但是這裡指「好幾百萬」，用複數 -en-。'),
  ask('Halle', 'Bahnhof+s+halle｜車站大廳', 'Bahnhofhalle Bahnhöfehalle', 'Hof 組成 Bahnhof 之後加 s。'),
  ask('Ausfall', 'Strom+ausfall｜停電', 'Stromsausfall Strömeausfall', '一個音節，不在要背的名單裡，不加。'),
  ask('Partner', 'Handel+s+partner｜貿易夥伴', 'Handelpartner Handelnpartner', '-el 通常不加，Handel 是最重要的例外。'),
  ask('Versorgung', 'Wasser+versorgung｜供水', 'Wassersversorgung Wässerversorgung', '-er 結尾，不加。'),
  ask('Organisation', 'Hilf(e)+s+organisation｜援助組織', 'Hilfeorganisation Hilfenorganisation', 'Hilfe 去掉 -e 再加 s：Hilfs-。'),
  ask('Ruf', 'Hilfe+ruf｜呼救聲', 'Hilfsruf Hilfenruf', '喊的是「Hilfe!」，保留整個字。'),
  ask('Rat', 'Sicherheit+s+rat｜安全理事會', 'Sicherheitrat Sicherheitenrat', '-heit 加 s。'),
  ask('Rechte', 'Minderheit+en+rechte｜少數群體的權利', 'Minderheitrechte Minderheiterechte', '指很多個群體，用複數 -en-。'),
  ask('Wahl', 'Präsident+en+wahl｜總統選舉', 'Präsidentswahl Präsidentwahl', '指人的 -ent 用 -en-。'),
  ask('Plan', 'Ausbau+plan｜擴建計畫', 'Ausbausplan Ausbauenplan', '-bau 有前綴也不加。'),
  ask('Tür', 'Eingang+s+tür｜入口的門', 'Eingangtür Eingängetür', '前綴 ein-＋Gang，加 s。'),
  ask('Zeitung', 'Tag+es+zeitung｜日報', 'Tagzeitung Tagszeitung', 'Tag 要背，用 -es-。'),
  ask('Buch', 'Tag+e+buch｜日記', 'Tagesbuch Tagsbuch', 'Tagebuch 是老字，用 -e-，要單獨記。'),
  ask('Wirtschaft', 'Land+wirtschaft｜農業', 'Landeswirtschaft Landswirtschaft', '這裡 Land 是「土地」，不加。Landeswirtschaft 會變成「邦的經濟」。'),
  ask('Sprache', 'Land+es+sprache｜該國的語言', 'Landsprache Landssprache', '這裡 Land 是「國家」，用 -es-。'),
  ask('Schutz', 'Umwelt+schutz｜環境保護', 'Umweltsschutz Umweltenschutz', 'Um- 看起來像前綴，但是 Welt 不是動詞，不加。'),
  ask('Lager', 'Flüchtling+s+lager｜難民營', 'Flüchtlinglager Flüchtlingelager', '-ling 加 s。'),
  ask('Hof', 'Recycling+hof｜資源回收場', 'Recyclingshof Recyclingenhof', '英文的 -ing 不加。'),
  ask('Wende', 'Energie+wende｜能源轉型', 'Energieswende Energienwende', '以 -e 結尾不加 s，Energie 也不加 n。'),
  ask('Lage', 'Menschenrecht+s+lage｜人權狀況', 'Menschenrechtlage Menschenrechtelage', '最後一塊是 Recht，跟 Recht 一樣加 s。'),
  ask('Politik', 'Arbeitsmarkt+politik｜勞動市場政策', 'Arbeitsmarktspolitik Arbeitmarktpolitik', '看最後一塊 Markt：不加。前面的 Arbeits- 照樣有 s。'),
  ask('Abend', 'Montag+abend｜星期一晚上', 'Montagsabend Montageabend', '星期幾後面接一天的時段，不加。'),
  ask('Feier', 'Geburtstag+s+feier｜慶生會', 'Geburtstagfeier Geburttagsfeier', '兩個接縫都有 s：Geburt-s-tag-s-feier。'),
  ask('Ausfall', 'Unterricht+s+ausfall｜停課', 'Unterrichtausfall Unterrichteausfall', '前綴 unter-＋-richt，加 s。'),
  ask('Änderung', 'Gesetz+es+änderung｜修法', 'Gesetzsänderung Gesetzeänderung', 'Gesetz 以 z 結尾，加不了 -s-，用 -es-。'),
  ask('Brief', 'Liebe+s+brief｜情書', 'Liebebrief Liebenbrief', 'Liebe 是以 -e 結尾卻加 s 的少數例外。'),
];
