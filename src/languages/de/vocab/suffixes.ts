/**
 * German suffixes → noun gender (2b), adjective suffix contrasts and productive
 * suffixes (2c), and verb formation suffixes (2d).
 * Plan: docs/german-plan.md. Spec: docs/antigravity/AG-DE-5-suffixes.md.
 * Star ratings match docs/german-plan.md〈2b〉and will later be validated by D2.
 */
import type { DeGroup } from '../DeGroups';
import type { DeWord, Gender } from '../lexicon';

export interface SuffixGroup extends DeGroup {
  /** Lowercase suffix without hyphen ('ung'); omitted for circumfix / compound groups. */
  suffix?: string;
  /** Predicted grammatical gender; omitted for -nis, compounds, adjectives, and verbs. */
  gender?: Gender;
}

export interface AdjContrast {
  id: string;
  title: string;
  pairs: { words: DeWord[]; note: string }[];
}

const noun = (
  text: string,
  morph: string,
  gender: Gender,
  plural: string,
  root: string,
  gloss: string,
  extra: Partial<DeWord> = {},
): DeWord => ({ text, morph, pos: 'N', gender, plural, root, gloss, ...extra });

/** Foreign-suffix noun: suffix stays unsplit, root is the whole word lowercase. */
const fnoun = (
  text: string,
  gender: Gender,
  plural: string,
  gloss: string,
  extra: Partial<DeWord> = {},
): DeWord => ({ text, morph: text, pos: 'N', gender, plural, root: text.toLowerCase(), gloss, ...extra });

const adj = (
  text: string,
  morph: string,
  root: string,
  gloss: string,
  extra: Partial<DeWord> = {},
): DeWord => ({ text, morph, pos: 'A', root, gloss, ...extra });

const verb = (
  text: string,
  morph: string,
  root: string,
  gloss: string,
  extra: Partial<DeWord> = {},
): DeWord => ({ text, morph, pos: 'V', root, gloss, ...extra });

/** Shared between ADJ_SUFFIXES (-würdig) and ADJ_CONTRASTS (glaub- family). */
const GLAUBWUERDIG: DeWord = adj('glaubwürdig', 'glaub+würdig', 'glaub', '值得信賴的、可信的（人、來源）', { en: 'credible / trustworthy' });

// 2b. 名詞：後綴 → 性
export const NOUN_SUFFIXES: SuffixGroup[] = [
  {
    id: 'ung',
    cue: '-ung',
    suffix: 'ung',
    gender: 'f',
    result: 'die',
    stars: 3,
    note: '德語最常見的動詞名詞化後綴。真正由 -ung 構成的詞都是陰性；少數看起來以 ung 結尾的陽性詞（Sprung、Schwung），ung 其實是詞根的一部分。',
    words: [
      noun('Erfahrung', 'Er+fahr+ung', 'f', '-en', 'fahr', '經驗', { en: 'experience' }),
      noun('Entscheidung', 'Ent+scheid+ung', 'f', '-en', 'scheid', '決定', { en: 'decision' }),
      noun('Bedeutung', 'Be+deut+ung', 'f', '-en', 'deut', '意義、重要性', { en: 'meaning' }),
      noun('Verbindung', 'Ver+bind+ung', 'f', '-en', 'bind', '連結、關係', { en: 'connection' }),
      noun('Beziehung', 'Be+zieh+ung', 'f', '-en', 'zieh', '關係、交往', { en: 'relationship' }),
      noun('Lösung', 'Lös+ung', 'f', '-en', 'lös', '解決方案', { en: 'solution' }),
    ],
    except: [
      noun('Sprung', 'Sprung', 'm', '¨-e', 'spring', '跳躍（ung 屬詞根，不是後綴）', { en: 'jump' }),
      noun('Schwung', 'Schwung', 'm', '¨-e', 'schwing', '衝力、活力（ung 屬詞根，不是後綴）', { en: 'momentum' }),
    ],
  },
  {
    id: 'heit',
    cue: '-heit',
    suffix: 'heit',
    gender: 'f',
    result: 'die',
    stars: 3,
    note: '常接在單音節形容詞或部分名詞後，構成抽象名詞，一律陰性。',
    words: [
      noun('Freiheit', 'Frei+heit', 'f', '-en', 'frei', '自由', { en: 'freedom' }),
      noun('Gesundheit', 'Gesund+heit', 'f', 'ohne', 'gesund', '健康', { en: 'health' }),
      noun('Sicherheit', 'Sicher+heit', 'f', '-en', 'sicher', '安全、把握', { en: 'security' }),
      noun('Wahrheit', 'Wahr+heit', 'f', '-en', 'wahr', '真相、真理', { en: 'truth' }),
      noun('Krankheit', 'Krank+heit', 'f', '-en', 'krank', '疾病', { en: 'illness' }),
      noun('Mehrheit', 'Mehr+heit', 'f', '-en', 'mehr', '多數', { en: 'majority' }),
    ],
  },
  {
    id: 'keit',
    cue: '-keit',
    suffix: 'keit',
    gender: 'f',
    result: 'die',
    stars: 3,
    note: '和 -heit 同源，固定接在 -ig、-lich、-bar、-sam 結尾的形容詞後面（部分詞加 -ig- 再接 -keit），一律陰性。',
    words: [
      noun('Möglichkeit', 'Möglich+keit', 'f', '-en', 'möglich', '可能性、機會', { en: 'possibility' }),
      noun('Fähigkeit', 'Fähig+keit', 'f', '-en', 'fähig', '能力', { en: 'ability' }),
      noun('Schwierigkeit', 'Schwierig+keit', 'f', '-en', 'schwierig', '困難', { en: 'difficulty' }),
      noun('Tätigkeit', 'Tätig+keit', 'f', '-en', 'tätig', '活動、職務', { en: 'activity' }),
      noun('Dankbarkeit', 'Dank+bar+keit', 'f', 'ohne', 'dank', '感激', { en: 'gratitude' }),
      noun('Freundlichkeit', 'Freund+lich+keit', 'f', '-en', 'freund', '友善、親切', { en: 'friendliness' }),
    ],
  },
  {
    id: 'schaft',
    cue: '-schaft',
    suffix: 'schaft',
    gender: 'f',
    result: 'die',
    stars: 3,
    note: '表示關係、性質或群體（類似英文 -ship），一律陰性。',
    words: [
      noun('Freundschaft', 'Freund+schaft', 'f', '-en', 'freund', '友誼', { en: 'friendship' }),
      noun('Wissenschaft', 'Wissen+schaft', 'f', '-en', 'wiss', '科學、學科', { en: 'science' }),
      noun('Eigenschaft', 'Eigen+schaft', 'f', '-en', 'eigen', '特質、屬性', { en: 'property' }),
      noun('Landschaft', 'Land+schaft', 'f', '-en', 'land', '風景、地景', { en: 'landscape' }),
      noun('Mannschaft', 'Mann+schaft', 'f', '-en', 'mann', '球隊、團隊', { en: 'team' }),
      noun('Nachbarschaft', 'Nachbar+schaft', 'f', '-en', 'nachbar', '鄰里、附近地區', { en: 'neighborhood' }),
    ],
  },
  {
    id: 'ion',
    cue: '-ion',
    suffix: 'ion',
    gender: 'f',
    result: 'die',
    stars: 3,
    note: '外來後綴，重音通常落在 -ion 上（常對應英文 -tion / -sion），複數多為 -en。',
    words: [
      fnoun('Nation', 'f', '-en', '國家、民族', { en: 'nation' }),
      fnoun('Information', 'f', '-en', '資訊', { en: 'information' }),
      fnoun('Diskussion', 'f', '-en', '討論', { en: 'discussion' }),
      fnoun('Situation', 'f', '-en', '處境、情況', { en: 'situation' }),
      fnoun('Reaktion', 'f', '-en', '反應', { en: 'reaction' }),
      fnoun('Tradition', 'f', '-en', '傳統', { en: 'tradition' }),
    ],
  },
  {
    id: 'taet',
    cue: '-tät',
    suffix: 'tät',
    gender: 'f',
    result: 'die',
    stars: 3,
    note: '外來後綴，常對應英文 -ty，重音落在 -tät，一律陰性。',
    words: [
      fnoun('Universität', 'f', '-en', '大學', { en: 'university' }),
      fnoun('Qualität', 'f', '-en', '品質', { en: 'quality' }),
      fnoun('Realität', 'f', '-en', '現實', { en: 'reality' }),
      fnoun('Aktivität', 'f', '-en', '活動', { en: 'activity' }),
      fnoun('Identität', 'f', '-en', '身分、認同', { en: 'identity' }),
      fnoun('Priorität', 'f', '-en', '優先事項', { en: 'priority' }),
    ],
  },
  {
    id: 'enz',
    cue: '-enz',
    suffix: 'enz',
    gender: 'f',
    result: 'die',
    stars: 3,
    note: '外來後綴，常對應英文 -ence，重音落在 -enz，幾乎都是陰性。',
    words: [
      fnoun('Konferenz', 'f', '-en', '會議', { en: 'conference' }),
      fnoun('Tendenz', 'f', '-en', '趨勢、傾向', { en: 'tendency' }),
      fnoun('Kompetenz', 'f', '-en', '專業能力、權限', { en: 'competence' }),
      fnoun('Konsequenz', 'f', '-en', '後果；一貫性', { en: 'consequence' }),
      fnoun('Existenz', 'f', '-en', '存在、生計', { en: 'existence' }),
      fnoun('Differenz', 'f', '-en', '差異、差額', { en: 'difference' }),
    ],
  },
  {
    id: 'anz',
    cue: '-anz',
    suffix: 'anz',
    gender: 'f',
    result: 'die',
    stars: 3,
    note: '外來後綴，常對應英文 -ance；像 Tanz、Glanz 這種單音節詞的 anz 不是後綴，多為陽性。',
    words: [
      fnoun('Distanz', 'f', '-en', '距離', { en: 'distance' }),
      fnoun('Bilanz', 'f', '-en', '資產負債表；結算', { en: 'balance sheet' }),
      fnoun('Instanz', 'f', '-en', '審級、主管機關', { en: 'instance / authority' }),
      fnoun('Substanz', 'f', '-en', '物質；實質內容', { en: 'substance' }),
      fnoun('Akzeptanz', 'f', 'ohne', '接受度、認可', { en: 'acceptance' }),
      fnoun('Relevanz', 'f', 'ohne', '關聯性、重要性', { en: 'relevance' }),
    ],
    except: [
      noun('Tanz', 'Tanz', 'm', '¨-e', 'tanz', '舞蹈（anz 不是外來後綴）', { en: 'dance' }),
      noun('Glanz', 'Glanz', 'm', 'ohne', 'glanz', '光澤、光彩（anz 不是外來後綴）', { en: 'shine' }),
    ],
  },
  {
    id: 'e',
    cue: '-e',
    suffix: 'e',
    gender: 'f',
    result: 'die',
    stars: 2,
    note: '由形容詞或動詞加 -e 派生的名詞大多是陰性（常帶變音或母音交替）。例外常見於 n-Deklination 的陽性詞（der Junge、der Name）以及少數中性詞（das Auge、das Ende）。',
    words: [
      noun('Größe', 'Größ+e', 'f', '-n', 'groß', '大小、尺寸；偉大', { en: 'size' }),
      noun('Länge', 'Läng+e', 'f', '-n', 'lang', '長度', { en: 'length' }),
      noun('Sprache', 'Sprach+e', 'f', '-n', 'sprech', '語言', { en: 'language' }),
      noun('Höhe', 'Höh+e', 'f', '-n', 'hoch', '高度', { en: 'height' }),
      noun('Stärke', 'Stärk+e', 'f', '-n', 'stark', '力量、長處', { en: 'strength' }),
      noun('Wärme', 'Wärm+e', 'f', 'ohne', 'warm', '溫暖、熱度', { en: 'warmth' }),
    ],
    except: [
      noun('Junge', 'Junge', 'm', '-n', 'jung', '男孩（n-Deklination 陽性名詞）', { en: 'boy' }),
      noun('Name', 'Name', 'm', '-n', 'name', '名字（陽性弱變化，單數屬格 -ns）', { en: 'name' }),
      noun('Auge', 'Auge', 'n', '-n', 'auge', '眼睛（中性例外）', { en: 'eye' }),
      noun('Ende', 'Ende', 'n', '-n', 'end', '結束、盡頭（中性例外）', { en: 'end' }),
    ],
  },
  {
    id: 'ei',
    cue: '-ei',
    suffix: 'ei',
    gender: 'f',
    result: 'die',
    stars: 2,
    note: '常接在表示職業的名詞後面，指商店、作坊或帶有「反覆做某事」的行為，重音落在 -ei。',
    words: [
      noun('Bäckerei', 'Bäcker+ei', 'f', '-en', 'back', '麵包店', { en: 'bakery' }),
      noun('Bücherei', 'Bücher+ei', 'f', '-en', 'buch', '圖書館', { en: 'library' }),
      noun('Malerei', 'Maler+ei', 'f', '-en', 'mal', '繪畫；油漆行', { en: 'painting' }),
      noun('Druckerei', 'Drucker+ei', 'f', '-en', 'druck', '印刷廠', { en: 'print shop' }),
      noun('Brauerei', 'Brauer+ei', 'f', '-en', 'brau', '釀酒廠', { en: 'brewery' }),
      noun('Spielerei', 'Spieler+ei', 'f', '-en', 'spiel', '小玩意、兒戲', { en: 'gimmick / trifling' }),
    ],
    except: [
      noun('Papagei', 'Papagei', 'm', '-en', 'papagei', '鸚鵡（ei 不是後綴）', { en: 'parrot' }),
    ],
  },
  {
    id: 'ie',
    cue: '-ie',
    suffix: 'ie',
    gender: 'f',
    result: 'die',
    stars: 3,
    note: '外來後綴，多對應英文 -y，重音常落在 -ie 上（長音 [iː]）；注意 das Genie（天才）是中性。',
    words: [
      fnoun('Energie', 'f', '-n', '能量、能源', { en: 'energy' }),
      fnoun('Theorie', 'f', '-n', '理論', { en: 'theory' }),
      fnoun('Demokratie', 'f', '-n', '民主', { en: 'democracy' }),
      fnoun('Strategie', 'f', '-n', '策略', { en: 'strategy' }),
      fnoun('Industrie', 'f', '-n', '工業、產業', { en: 'industry' }),
      fnoun('Biologie', 'f', 'ohne', '生物學', { en: 'biology' }),
    ],
    except: [
      fnoun('Genie', 'n', '-s', '天才', { en: 'genius' }),
    ],
  },
  {
    id: 'ik',
    cue: '-ik',
    suffix: 'ik',
    gender: 'f',
    result: 'die',
    stars: 2,
    note: '外來後綴，多表學科、藝術或技術（常對應英文 -ic / -ics），多為陰性。',
    words: [
      fnoun('Musik', 'f', 'ohne', '音樂', { en: 'music' }),
      fnoun('Politik', 'f', 'ohne', '政治', { en: 'politics' }),
      fnoun('Technik', 'f', '-en', '技術、工程', { en: 'technology' }),
      fnoun('Kritik', 'f', '-en', '批評、評論', { en: 'criticism' }),
      fnoun('Fabrik', 'f', '-en', '工廠', { en: 'factory' }),
      fnoun('Statistik', 'f', '-en', '統計、統計學', { en: 'statistics' }),
    ],
    except: [
      fnoun('Mosaik', 'n', '-en', '馬賽克鑲嵌畫', { en: 'mosaic' }),
    ],
  },
  {
    id: 'ur',
    cue: '-ur',
    suffix: 'ur',
    gender: 'f',
    result: 'die',
    stars: 2,
    note: '外來後綴，常對應英文 -ure，重音落在 -ur 上，多為陰性。',
    words: [
      fnoun('Kultur', 'f', '-en', '文化', { en: 'culture' }),
      fnoun('Natur', 'f', '-en', '自然', { en: 'nature' }),
      fnoun('Struktur', 'f', '-en', '結構', { en: 'structure' }),
      fnoun('Temperatur', 'f', '-en', '溫度', { en: 'temperature' }),
      fnoun('Literatur', 'f', '-en', '文學', { en: 'literature' }),
      fnoun('Reparatur', 'f', '-en', '修理、維修', { en: 'repair' }),
    ],
    except: [
      fnoun('Abitur', 'n', '-e', '德國高中畢業會考（複數少用）', { en: 'high school diploma exam' }),
    ],
  },
  {
    id: 'chen',
    cue: '-chen',
    suffix: 'chen',
    gender: 'n',
    result: 'das',
    stars: 3,
    note: '指小後綴，常使母音變音（a/o/u → ä/ö/ü），不論原名詞是什麼性，加了 -chen 一律變成 das，且單複數同形。動詞原形當名詞也是 das（das Lesen、das Essen）。',
    words: [
      noun('Häuschen', 'Häus+chen', 'n', '-', 'haus', '小房子', { en: 'little house' }),
      noun('Brötchen', 'Bröt+chen', 'n', '-', 'brot', '小麵包、餐包', { en: 'bread roll' }),
      noun('Stückchen', 'Stück+chen', 'n', '-', 'stück', '小塊、一小片', { en: 'little piece' }),
      noun('Städtchen', 'Städt+chen', 'n', '-', 'stadt', '小鎮', { en: 'small town' }),
      noun('Bäumchen', 'Bäum+chen', 'n', '-', 'baum', '小樹', { en: 'little tree' }),
      noun('Hündchen', 'Hünd+chen', 'n', '-', 'hund', '小狗', { en: 'little dog' }),
    ],
  },
  {
    id: 'lein',
    cue: '-lein',
    suffix: 'lein',
    gender: 'n',
    result: 'das',
    stars: 3,
    note: '指小後綴，語氣比 -chen 更書面或柔和，常伴隨母音變音；一律為 das，單複數同形。',
    words: [
      noun('Büchlein', 'Büch+lein', 'n', '-', 'buch', '小書、手冊', { en: 'booklet' }),
      noun('Tischlein', 'Tisch+lein', 'n', '-', 'tisch', '小桌子', { en: 'little table' }),
      noun('Bächlein', 'Bäch+lein', 'n', '-', 'bach', '小溪', { en: 'little stream' }),
      noun('Kindlein', 'Kind+lein', 'n', '-', 'kind', '小孩子、嬰兒', { en: 'little child' }),
      noun('Dörflein', 'Dörf+lein', 'n', '-', 'dorf', '小村莊', { en: 'little village' }),
      noun('Liedlein', 'Lied+lein', 'n', '-', 'lied', '小曲、小歌', { en: 'little song' }),
    ],
  },
  {
    id: 'ment',
    cue: '-ment',
    suffix: 'ment',
    gender: 'n',
    result: 'das',
    stars: 2,
    note: '外來後綴，多為中性；少數例外如 der Moment（另有中性用法，意思不同）。',
    words: [
      fnoun('Dokument', 'n', '-e', '文件', { en: 'document' }),
      fnoun('Argument', 'n', '-e', '論點、理由', { en: 'argument' }),
      fnoun('Instrument', 'n', '-e', '樂器；工具、手段', { en: 'instrument' }),
      fnoun('Experiment', 'n', '-e', '實驗', { en: 'experiment' }),
      fnoun('Element', 'n', '-e', '元素、要素', { en: 'element' }),
      fnoun('Parlament', 'n', '-e', '議會', { en: 'parliament' }),
    ],
    except: [
      fnoun('Moment', 'm', '-e', '瞬間、片刻（das Moment 另有「要素、力矩」之意）', { hom: 1, en: 'moment' }),
    ],
  },
  {
    id: 'um',
    cue: '-um',
    suffix: 'um',
    gender: 'n',
    result: 'das',
    stars: 2,
    note: '拉丁語源外來後綴，多為中性，複數常把 -um 改成 -en 或 -a。',
    words: [
      fnoun('Zentrum', 'n', 'Zentren', '中心', { en: 'center' }),
      fnoun('Museum', 'n', 'Museen', '博物館', { en: 'museum' }),
      fnoun('Studium', 'n', 'Studien', '大學學業', { en: 'university studies' }),
      fnoun('Datum', 'n', 'Daten', '日期；資料', { en: 'date' }),
      fnoun('Kriterium', 'n', 'Kriterien', '標準、準則', { en: 'criterion' }),
      fnoun('Praktikum', 'n', 'Praktika', '實習', { en: 'internship' }),
    ],
    except: [
      fnoun('Konsum', 'm', 'ohne', '消費', { en: 'consumption' }),
    ],
  },
  {
    id: 'ge',
    cue: 'Ge-…(-e) 集合名詞',
    gender: 'n',
    result: 'das',
    stars: 2,
    note: '前綴 Ge- 加上詞幹（常配 -e 與母音變音），多表示集合概念或反覆動作，傾向中性，但有不少高頻例外要個別背。',
    words: [
      noun('Gebirge', 'Ge+birg+e', 'n', '-', 'berg', '山脈、群山', { en: 'mountain range' }),
      noun('Gebäude', 'Ge+bäud+e', 'n', '-', 'bau', '建築物', { en: 'building' }),
      noun('Gepäck', 'Ge+päck', 'n', 'ohne', 'pack', '行李', { en: 'luggage' }),
      noun('Gespräch', 'Ge+spräch', 'n', '-e', 'sprech', '對話、會談', { en: 'conversation' }),
      noun('Getränk', 'Ge+tränk', 'n', '-e', 'trink', '飲料', { en: 'beverage' }),
      noun('Geräusch', 'Ge+räusch', 'n', '-e', 'rausch', '聲響、噪音', { en: 'noise / sound' }),
    ],
    except: [
      noun('Geschmack', 'Ge+schmack', 'm', '¨-er', 'schmeck', '味道；品味', { en: 'taste' }),
      noun('Gedanke', 'Ge+danke', 'm', '-n', 'denk', '想法、念頭', { en: 'thought' }),
      noun('Geduld', 'Ge+duld', 'f', 'ohne', 'duld', '耐心', { en: 'patience' }),
    ],
  },
  {
    id: 'nis',
    cue: '-nis',
    suffix: 'nis',
    result: 'das／die',
    stars: 1,
    note: '只能當傾向記：大約較多是 das，但有一批高頻詞是 die，必須連冠詞一起背；複數都加 -se（s 變雙寫）。',
    words: [
      noun('Ergebnis', 'Er+geb+nis', 'n', '-se', 'geb', '結果', { en: 'result' }),
      noun('Verständnis', 'Ver+ständ+nis', 'n', 'ohne', 'steh', '理解、體諒', { en: 'understanding' }),
      noun('Erlebnis', 'Er+leb+nis', 'n', '-se', 'leb', '經歷、體驗', { en: 'experience' }),
      noun('Geheimnis', 'Geheim+nis', 'n', '-se', 'geheim', '秘密', { en: 'secret' }),
      noun('Erlaubnis', 'Er+laub+nis', 'f', '-se', 'erlaub', '許可、允許（複數少用）', { en: 'permission' }),
      noun('Kenntnis', 'Kennt+nis', 'f', '-se', 'kenn', '知識、認識', { en: 'knowledge' }),
      noun('Erkenntnis', 'Er+kennt+nis', 'f', '-se', 'kenn', '領悟、認知', { en: 'insight' }),
    ],
  },
  {
    id: 'ling',
    cue: '-ling',
    suffix: 'ling',
    gender: 'm',
    result: 'der',
    stars: 3,
    note: '常指人、季節或事物，幾乎一律是陽性，複數加 -e。',
    words: [
      noun('Frühling', 'Früh+ling', 'm', '-e', 'früh', '春天', { en: 'spring' }),
      noun('Flüchtling', 'Flücht+ling', 'm', '-e', 'flücht', '難民', { en: 'refugee' }),
      noun('Lehrling', 'Lehr+ling', 'm', '-e', 'lehr', '學徒', { en: 'apprentice' }),
      noun('Liebling', 'Lieb+ling', 'm', '-e', 'lieb', '寵兒、心愛的人', { en: 'favorite / darling' }),
      noun('Neuling', 'Neu+ling', 'm', '-e', 'neu', '新手', { en: 'newcomer' }),
      noun('Prüfling', 'Prüf+ling', 'm', '-e', 'prüf', '考生', { en: 'examinee' }),
    ],
  },
  {
    id: 'ismus',
    cue: '-ismus',
    suffix: 'ismus',
    gender: 'm',
    result: 'der',
    stars: 3,
    note: '外來後綴，對應英文 -ism，表示主義、制度或現象；多無複數，有複數時改成 -ismen。',
    words: [
      fnoun('Tourismus', 'm', 'ohne', '觀光業', { en: 'tourism' }),
      fnoun('Optimismus', 'm', 'ohne', '樂觀', { en: 'optimism' }),
      fnoun('Kapitalismus', 'm', 'ohne', '資本主義', { en: 'capitalism' }),
      fnoun('Journalismus', 'm', 'ohne', '新聞業', { en: 'journalism' }),
      fnoun('Rassismus', 'm', 'ohne', '種族歧視', { en: 'racism' }),
      fnoun('Mechanismus', 'm', 'Mechanismen', '機制', { en: 'mechanism' }),
    ],
  },
  {
    id: 'ig',
    cue: '-ig',
    suffix: 'ig',
    gender: 'm',
    result: 'der',
    stars: 3,
    note: '歷史詞尾（不再拆開），以 -ig 結尾的名詞幾乎都是陽性；注意這裡說的是名詞，形容詞的 -ig 沒有性。',
    words: [
      fnoun('König', 'm', '-e', '國王', { en: 'king' }),
      fnoun('Honig', 'm', 'ohne', '蜂蜜', { en: 'honey' }),
      fnoun('Essig', 'm', '-e', '醋', { en: 'vinegar' }),
      fnoun('Käfig', 'm', '-e', '籠子', { en: 'cage' }),
      fnoun('Pfennig', 'm', '-e', '芬尼（舊德國硬幣）', { en: 'pfennig' }),
    ],
  },
  {
    id: 'er',
    cue: '-er（動詞 → 行為者）',
    suffix: 'er',
    gender: 'm',
    result: 'der',
    stars: 3,
    note: '從動詞派生出執行動作的人或機器時很穩是陽性，單複數同形。但不是從動詞來的 -er（die Mutter、das Fenster）就不能靠這條判斷。',
    words: [
      noun('Lehrer', 'Lehr+er', 'm', '-', 'lehr', '老師', { en: 'teacher' }),
      noun('Fahrer', 'Fahr+er', 'm', '-', 'fahr', '駕駛、司機', { en: 'driver' }),
      noun('Sprecher', 'Sprech+er', 'm', '-', 'sprech', '發言人、播音員', { en: 'speaker' }),
      noun('Arbeiter', 'Arbeit+er', 'm', '-', 'arbeit', '工人、勞工', { en: 'worker' }),
      noun('Besucher', 'Be+such+er', 'm', '-', 'such', '訪客、遊客', { en: 'visitor' }),
      noun('Drucker', 'Druck+er', 'm', '-', 'druck', '印刷員；印表機', { en: 'printer' }),
    ],
    except: [
      noun('Mutter', 'Mutter', 'f', '¨-', 'mutter', '母親（非動詞派生）', { en: 'mother' }),
      noun('Fenster', 'Fenster', 'n', '-', 'fenster', '窗戶（非動詞派生）', { en: 'window' }),
      noun('Messer', 'Messer', 'n', '-', 'messer', '刀子（非動詞派生）', { en: 'knife' }),
    ],
  },
  {
    id: 'ant',
    cue: '-ant（多指人）',
    suffix: 'ant',
    gender: 'm',
    result: 'der',
    stars: 3,
    note: '外來後綴，指人時多屬陽性弱變化（n-Deklination），複數為 -en；指地點或事物時可能是中性（das Restaurant）。',
    words: [
      fnoun('Praktikant', 'm', '-en', '實習生', { en: 'intern' }),
      fnoun('Demonstrant', 'm', '-en', '示威者', { en: 'demonstrator' }),
      fnoun('Lieferant', 'm', '-en', '供應商', { en: 'supplier' }),
      fnoun('Repräsentant', 'm', '-en', '代表', { en: 'representative' }),
      fnoun('Fabrikant', 'm', '-en', '製造商、廠主', { en: 'manufacturer' }),
      fnoun('Emigrant', 'm', '-en', '移出者', { en: 'emigrant' }),
    ],
    except: [
      fnoun('Restaurant', 'n', '-s', '餐廳（不是指人）', { en: 'restaurant' }),
    ],
  },
  {
    id: 'ent',
    cue: '-ent（多指人）',
    suffix: 'ent',
    gender: 'm',
    result: 'der',
    stars: 3,
    note: '外來後綴，指人時屬陽性弱變化（n-Deklination），複數為 -en；不是指人時常見中性例外（das Talent、das Patent）。',
    words: [
      fnoun('Student', 'm', '-en', '大學生', { en: 'student' }),
      fnoun('Patient', 'm', '-en', '病人、患者', { en: 'patient' }),
      fnoun('Präsident', 'm', '-en', '總統、會長', { en: 'president' }),
      fnoun('Dozent', 'm', '-en', '大學講師', { en: 'lecturer' }),
      fnoun('Absolvent', 'm', '-en', '畢業生', { en: 'graduate' }),
      fnoun('Konkurrent', 'm', '-en', '競爭對手', { en: 'competitor' }),
    ],
    except: [
      fnoun('Talent', 'n', '-e', '天分、才能（不是指人）', { en: 'talent' }),
      fnoun('Patent', 'n', '-e', '專利（不是指人）', { en: 'patent' }),
    ],
  },
  {
    id: 'ist',
    cue: '-ist（人）',
    suffix: 'ist',
    gender: 'm',
    result: 'der',
    stars: 3,
    note: '外來後綴，表示從事某職業、樂器或立場的人，屬陽性弱變化（n-Deklination），複數為 -en（女性加 -in：die Journalistin）。',
    words: [
      fnoun('Journalist', 'm', '-en', '記者', { en: 'journalist' }),
      fnoun('Spezialist', 'm', '-en', '專家', { en: 'specialist' }),
      fnoun('Tourist', 'm', '-en', '遊客', { en: 'tourist' }),
      fnoun('Polizist', 'm', '-en', '警察', { en: 'police officer' }),
      fnoun('Optimist', 'm', '-en', '樂觀主義者', { en: 'optimist' }),
      fnoun('Pianist', 'm', '-en', '鋼琴家', { en: 'pianist' }),
    ],
  },
  {
    id: 'compound',
    cue: '複合詞',
    result: '看最後一個詞',
    stars: 3,
    note: '複合詞的性與複數原則上看最後一個詞（die Tür → die Haustür、der Hof → der Bahnhof）。少數歷史遺留的例外要注意：der Mut 是陽性，但 die Demut、die Anmut 是陰性；das Wort 是中性，但 die Antwort 是陰性。',
    words: [
      noun('Haustür', 'Haus+tür', 'f', '-en', 'tür', '大門、家門（die Tür）', { en: 'front door' }),
      noun('Bahnhof', 'Bahn+hof', 'm', '¨-e', 'hof', '火車站（der Hof）', { en: 'train station' }),
      noun('Krankenhaus', 'Kranken+haus', 'n', '¨-er', 'haus', '醫院（das Haus）', { en: 'hospital' }),
      noun('Arbeitsplatz', 'Arbeits+platz', 'm', '¨-e', 'platz', '工作崗位、辦公位（der Platz）', { en: 'workplace' }),
      noun('Wörterbuch', 'Wörter+buch', 'n', '¨-er', 'buch', '字典（das Buch）', { en: 'dictionary' }),
      noun('Hauptstadt', 'Haupt+stadt', 'f', '¨-e', 'stadt', '首都（die Stadt）', { en: 'capital city' }),
    ],
    except: [
      noun('Demut', 'Demut', 'f', 'ohne', 'mut', '謙遜（der Mut 卻是陽性）', { en: 'humility' }),
      noun('Anmut', 'An+mut', 'f', 'ohne', 'mut', '優雅（der Mut 卻是陽性）', { en: 'grace' }),
      noun('Antwort', 'Ant+wort', 'f', '-en', 'wort', '回答（das Wort 卻是中性）', { en: 'answer' }),
    ],
  },
];

// 2c. 形容詞：能產後綴
export const ADJ_SUFFIXES: SuffixGroup[] = [
  {
    id: 'adj-bar',
    cue: '動詞詞幹＋-bar',
    suffix: 'bar',
    result: '可被…的（≈ 英文 -able）',
    stars: 3,
    note: '多接在及物動詞詞幹後，表達「能夠被…的」被動可能性。',
    words: [
      adj('machbar', 'mach+bar', 'mach', '可行的', { en: 'feasible' }),
      adj('essbar', 'ess+bar', 'ess', '可食用的', { en: 'edible' }),
      adj('brauchbar', 'brauch+bar', 'brauch', '實用的、能用的', { en: 'usable' }),
      adj('erreichbar', 'er+reich+bar', 'reich', '聯繫得到的、可達成的', { en: 'reachable' }),
      adj('lösbar', 'lös+bar', 'lös', '可解決的、可溶解的', { en: 'solvable' }),
    ],
  },
  {
    id: 'adj-los',
    cue: '名詞＋-los',
    suffix: 'los',
    result: '沒有…的（≈ 英文 -less）',
    stars: 3,
    note: '常和 -voll 成反義（sinnlos ↔ sinnvoll）。',
    words: [
      adj('arbeitslos', 'arbeits+los', 'arbeit', '失業的', { en: 'unemployed' }),
      adj('sinnlos', 'sinn+los', 'sinn', '毫無意義的', { en: 'meaningless' }),
      adj('kostenlos', 'kosten+los', 'kost', '免費的', { en: 'free of charge' }),
      adj('hilflos', 'hilf+los', 'helf', '無助的', { en: 'helpless' }),
      adj('endlos', 'end+los', 'end', '無盡的', { en: 'endless' }),
    ],
  },
  {
    id: 'adj-voll',
    cue: '名詞＋-voll',
    suffix: 'voll',
    result: '充滿…的（≈ 英文 -ful）',
    stars: 3,
    note: '常表達正面或強烈的特質，注意連接音（-s-）。',
    words: [
      adj('sinnvoll', 'sinn+voll', 'sinn', '有意義的、合理的', { en: 'meaningful' }),
      adj('wertvoll', 'wert+voll', 'wert', '寶貴的、有價值的', { en: 'valuable' }),
      adj('liebevoll', 'liebe+voll', 'lieb', '充滿愛心的', { en: 'loving' }),
      adj('hoffnungsvoll', 'hoffnungs+voll', 'hoff', '充滿希望的', { en: 'hopeful' }),
      adj('anspruchsvoll', 'an+spruchs+voll', 'sprech', '高標準的、具挑戰性的', { en: 'demanding' }),
    ],
  },
  {
    id: 'adj-reich',
    cue: '名詞＋-reich',
    suffix: 'reich',
    result: '富含…的、…多的',
    stars: 3,
    note: '常和 -arm 相對（wasserreich ↔ wasserarm），表達「數量多或內容豐富」。',
    words: [
      adj('erfolgreich', 'er+folg+reich', 'folg', '成功的', { en: 'successful' }),
      adj('hilfreich', 'hilf+reich', 'helf', '有幫助的', { en: 'helpful' }),
      adj('einflussreich', 'ein+fluss+reich', 'fließ', '有影響力的', { en: 'influential' }),
      adj('zahlreich', 'zahl+reich', 'zahl', '眾多的', { en: 'numerous' }),
      adj('lehrreich', 'lehr+reich', 'lehr', '有教育意義的、收穫良多的', { en: 'instructive' }),
    ],
  },
  {
    id: 'adj-arm',
    cue: '名詞＋-arm',
    suffix: 'arm',
    result: '缺乏…的、低…的',
    stars: 3,
    note: '常見於食品營養標示或環境描述，表示含量少、不代表完全沒有（完全沒有用 -frei 或 -los）。',
    words: [
      adj('fettarm', 'fett+arm', 'fett', '低脂的', { en: 'low-fat' }),
      adj('zuckerarm', 'zucker+arm', 'zucker', '低糖的', { en: 'low-sugar' }),
      adj('wasserarm', 'wasser+arm', 'wasser', '缺水的、少水的', { en: 'arid / low in water' }),
      adj('verkehrsarm', 'ver+kehrs+arm', 'kehr', '車流稀少的', { en: 'low-traffic' }),
      adj('salzarm', 'salz+arm', 'salz', '低鹽的', { en: 'low-salt' }),
    ],
  },
  {
    id: 'adj-maessig',
    cue: '名詞＋-mäßig',
    suffix: 'mäßig',
    result: '依照…的；就…而言',
    stars: 2,
    note: '來自 das Maß（尺度、標準）。既可表「符合規定／計畫」，也常用來限定面向（如 berufsmäßig 職業上）。',
    words: [
      adj('regelmäßig', 'regel+mäßig', 'regel', '規律的、定期的', { en: 'regular' }),
      adj('planmäßig', 'plan+mäßig', 'plan', '按計畫的', { en: 'as planned' }),
      adj('berufsmäßig', 'be+rufs+mäßig', 'ruf', '職業性的', { en: 'professional' }),
      adj('rechtmäßig', 'recht+mäßig', 'recht', '合法的', { en: 'lawful' }),
      adj('verhältnismäßig', 'ver+hältnis+mäßig', 'halt', '相對地、比例上', { en: 'comparatively' }),
    ],
  },
  {
    id: 'adj-wert',
    cue: '動詞名詞化＋-wert',
    suffix: 'wert',
    result: '值得…的',
    stars: 3,
    note: '前面常帶連接音 -s-（sehens-、lesens-），語氣中性、正面。',
    words: [
      adj('sehenswert', 'sehens+wert', 'seh', '值得一看的', { en: 'worth seeing' }),
      adj('lesenswert', 'lesens+wert', 'les', '值得一讀的', { en: 'worth reading' }),
      adj('empfehlenswert', 'emp+fehlens+wert', 'fehl', '值得推薦的', { en: 'recommendable' }),
      adj('bemerkenswert', 'be+merkens+wert', 'merk', '值得注意的、出色的', { en: 'remarkable' }),
      adj('lebenswert', 'lebens+wert', 'leb', '值得活的、宜居的', { en: 'worth living' }),
    ],
  },
  {
    id: 'adj-wuerdig',
    cue: '名詞／動詞＋-würdig',
    suffix: 'würdig',
    result: '值得…的、令人…的',
    stars: 2,
    note: '和 -wert 相近，但有些詞語氣已轉成中性偏懷疑（fragwürdig 可疑的）或完全固化（merkwürdig 奇怪的）。',
    words: [
      GLAUBWUERDIG,
      adj('merkwürdig', 'merk+würdig', 'merk', '奇怪的、蹊蹺的', { en: 'strange' }),
      adj('fragwürdig', 'frag+würdig', 'frag', '可疑的、有問題的', { en: 'questionable' }),
      adj('vertrauenswürdig', 'ver+trauens+würdig', 'trau', '值得信任的', { en: 'trustworthy' }),
      adj('liebenswürdig', 'liebens+würdig', 'lieb', '親切和善的', { en: 'amiable' }),
    ],
  },
  {
    id: 'adj-faehig',
    cue: '名詞／動詞＋-fähig',
    suffix: 'fähig',
    result: '有…能力的（≈ 英文 -able / -capable）',
    stars: 3,
    note: '強調主體自身「具備某種能力」，常搭連接音 -s-。',
    words: [
      adj('teamfähig', 'team+fähig', 'team', '善於團隊合作的', { en: 'able to work in a team' }),
      adj('leistungsfähig', 'leistungs+fähig', 'leist', '高效率的、性能強的', { en: 'efficient / high-performing' }),
      adj('konkurrenzfähig', 'konkurrenz+fähig', 'konkurrenz', '有競爭力的', { en: 'competitive' }),
      adj('lernfähig', 'lern+fähig', 'lern', '有學習能力的', { en: 'able to learn' }),
      adj('funktionsfähig', 'funktions+fähig', 'funktion', '可正常運作的', { en: 'functional' }),
    ],
  },
  {
    id: 'adj-sam',
    cue: '動詞／名詞＋-sam',
    suffix: 'sam',
    result: '有…傾向的、…的',
    stars: 2,
    note: '保留的傳統後綴，能產性不如 -bar／-los，但常出現在高頻形容詞中。',
    words: [
      adj('aufmerksam', 'auf+merk+sam', 'merk', '細心的、專注的', { en: 'attentive' }),
      adj('sparsam', 'spar+sam', 'spar', '節儉的、省能源的', { en: 'thrifty / economical' }),
      adj('wirksam', 'wirk+sam', 'wirk', '有效的', { en: 'effective' }),
      adj('bedeutsam', 'be+deut+sam', 'deut', '意義重大的', { en: 'significant' }),
      adj('schweigsam', 'schweig+sam', 'schweig', '沉默寡言的', { en: 'taciturn' }),
    ],
  },
];

// 2c. 形容詞：易混淆後綴辨析
export const ADJ_CONTRASTS: AdjContrast[] = [
  {
    id: 'lich-isch',
    title: '-lich／-isch',
    pairs: [
      {
        words: [
          adj('kindlich', 'kind+lich', 'kind', '像孩子的、純真的（中性）', { en: 'childlike' }),
          adj('kindisch', 'kind+isch', 'kind', '幼稚的（貶義）', { en: 'childish' }),
        ],
        note: '-lich 多半中性或正面（保有童真）；-isch 常帶貶義（大人表現得不成熟）。',
      },
      {
        words: [
          adj('herrlich', 'herr+lich', 'herr', '絕妙的、壯麗的', { en: 'magnificent' }),
          adj('herrisch', 'herr+isch', 'herr', '專橫的、頤指氣使的', { en: 'domineering' }),
        ],
        note: '同一詞根 Herr：herrlich 形容風景或日子很棒，herrisch 形容人對別人發號施令。',
      },
      {
        words: [
          adj('weiblich', 'weib+lich', 'weib', '女性的（中性）', { en: 'female / feminine' }),
          adj('weibisch', 'weib+isch', 'weib', '缺乏陽剛氣質的（貶義）', { en: 'effeminate' }),
        ],
        note: 'weiblich 是客觀分類（如文法陰性、生理女性）；weibisch 帶有強烈貶義，現代少用。',
      },
      {
        words: [
          adj('heimlich', 'heim+lich', 'heim', '偷偷的、秘密的', { en: 'secret' }),
          adj('heimisch', 'heim+isch', 'heim', '本地的、自在熟悉的', { en: 'native / at home' }),
        ],
        note: '這組不是褒貶對比，而是意思已經分岔：heimlich 是暗地裡，heimisch 是本土或感到像在家一樣。',
      },
    ],
  },
  {
    id: 'lich-ig',
    title: '-lich／-ig',
    pairs: [
      {
        words: [
          adj('geistlich', 'geist+lich', 'geist', '宗教的、神職的', { en: 'clerical / religious' }),
          adj('geistig', 'geist+ig', 'geist', '精神上的、智力的', { en: 'mental / intellectual' }),
        ],
        note: 'geistlich 講教會與神職人員（ein geistlicher Titel）；geistig 講心智與精神層面（geistige Arbeit）。',
      },
      {
        words: [
          adj('verständlich', 'ver+ständ+lich', 'steh', '可理解的、清楚易懂的', { en: 'understandable' }),
          adj('verständig', 'ver+ständ+ig', 'steh', '明理的、懂事的', { en: 'sensible / judicious' }),
        ],
        note: 'verständlich 修飾「訊息或反應」讓人懂；verständig 修飾「人」有理解力、講道理。',
      },
      {
        words: [
          adj('zweitäglich', 'zwei+täg+lich', 'tag', '每兩天一次的', { en: 'every two days' }),
          adj('zweitägig', 'zwei+täg+ig', 'tag', '為期兩天的', { en: 'two-day' }),
        ],
        note: '時間詞後綴很固定：-lich 表頻率（每兩天），-ig 表持續時間（兩天之久）；類似還有 zweimonatlich／zweimonatig。',
      },
    ],
  },
  {
    id: 'lich-haft',
    title: '-lich／-haft',
    pairs: [
      {
        words: [
          adj('schmerzlich', 'schmerz+lich', 'schmerz', '令人心痛的、痛心的', { en: 'grievous / distressing' }),
          adj('schmerzhaft', 'schmerz+haft', 'schmerz', '疼痛的（多指身體）', { en: 'painful' }),
        ],
        note: 'schmerzlich 多用在情緒、離別或損失（ein schmerzlicher Verlust）；schmerzhaft 多指身體疼痛或傷口（eine schmerzhafte Verletzung）。',
      },
      {
        words: [
          adj('kränklich', 'kränk+lich', 'krank', '體弱多病的', { en: 'sickly' }),
          adj('krankhaft', 'krank+haft', 'krank', '病態的、過度的', { en: 'pathological' }),
        ],
        note: 'kränklich 形容身體容易生病；krankhaft 常形容心理或行為過度到不正常（如 krankhafte Eifersucht）。',
      },
    ],
  },
  {
    id: 'root-family',
    title: '同一個詞根的不同後綴',
    pairs: [
      {
        words: [
          adj('ehrlich', 'ehr+lich', 'ehr', '誠實的、坦率的', { en: 'honest' }),
          adj('ehrbar', 'ehr+bar', 'ehr', '正派的、體面的', { en: 'honorable / respectable' }),
          adj('ehrenhaft', 'ehren+haft', 'ehr', '光榮的、守信的', { en: 'honorable' }),
          adj('ehrgeizig', 'ehr+geiz+ig', 'ehr', '有野心的、上進心強的', { en: 'ambitious' }),
        ],
        note: '同源於 die Ehre（榮譽），後綴一換語域與焦點都不同：ehrlich 最日常，ehrbar 偏傳統，ehrenhaft 偏高尚，ehrgeizig 則是「對名譽的渴望」。',
      },
      {
        words: [
          adj('glaubhaft', 'glaub+haft', 'glaub', '可信的、站得住腳的（說法）', { en: 'plausible' }),
          GLAUBWUERDIG,
          adj('gläubig', 'gläub+ig', 'glaub', '虔誠有信仰的', { en: 'devout / believing' }),
          adj('unglaublich', 'un+glaub+lich', 'glaub', '難以置信的', { en: 'unbelievable' }),
        ],
        note: '同源於 glauben：glaubhaft 修飾說辭與證據，glaubwürdig 修飾人或消息來源，gläubig 指宗教信仰，unglaublich 是口語常見的驚嘆詞。',
      },
    ],
  },
];

// 2d. 動詞化
export const VERB_FORMATION: SuffixGroup[] = [
  {
    id: 'verb-ieren',
    cue: '外來詞幹／名詞＋-ieren',
    suffix: 'ieren',
    result: '動詞（重音在 -ie-，完成式不加 ge-）',
    stars: 3,
    note: '最能產的外來動詞後綴，常對應英文 -ize / -ate / -y；所有 -ieren 動詞的 Partizip II 都不加 ge-（studiert、repariert）。',
    words: [
      verb('studieren', 'studieren', 'studier', '就讀大學、研讀', { en: 'study' }),
      verb('reparieren', 'reparieren', 'reparier', '修理', { en: 'repair' }),
      verb('diskutieren', 'diskutieren', 'diskutier', '討論', { en: 'discuss' }),
      verb('informieren', 'informieren', 'informier', '通知、告知', { en: 'inform' }),
      verb('organisieren', 'organisieren', 'organisier', '組織、安排', { en: 'organize' }),
      verb('funktionieren', 'funktionieren', 'funktionier', '運作、奏效', { en: 'function / work' }),
    ],
  },
  {
    id: 'verb-eln',
    cue: '動詞／名詞＋-eln（常帶變音）',
    suffix: 'eln',
    result: '反覆、輕微或帶點可愛／貶義的動作',
    stars: 2,
    note: '像是動作的縮小版（lachen 大笑 → lächeln 微笑；husten 咳嗽 → hüsteln 輕咳）。現在式第一人稱常省掉 e（ich lächle）。',
    words: [
      verb('lächeln', 'lächeln', 'lach', '微笑', { en: 'smile' }),
      verb('streicheln', 'streicheln', 'streich', '輕撫、愛撫', { en: 'stroke / pet' }),
      verb('klingeln', 'klingeln', 'kling', '按門鈴、響鈴', { en: 'ring' }),
      verb('hüsteln', 'hüsteln', 'hust', '輕咳、清喉嚨', { en: 'cough slightly' }),
      verb('kränkeln', 'kränkeln', 'krank', '體弱、常鬧小病', { en: 'be sickly' }),
      verb('tröpfeln', 'tröpfeln', 'tropf', '一滴滴滴落', { en: 'drip / trickle' }),
    ],
  },
  {
    id: 'verb-igen',
    cue: '名詞／形容詞＋-igen（常搭 be-／ent-／ver-）',
    suffix: 'igen',
    result: '使具有某種狀態或行為',
    stars: 2,
    note: '常將形容詞或名詞轉為及物動詞（rein → reinigen），也常和不可分前綴併用（be+schädigen、ent+schuldigen）。',
    words: [
      verb('reinigen', 'reinigen', 'rein', '清潔、淨化', { en: 'clean' }),
      verb('beschädigen', 'be+schädigen', 'schad', '損壞、損害', { en: 'damage' }),
      verb('beruhigen', 'be+ruhigen', 'ruhig', '安撫、使平靜', { en: 'calm down' }),
      verb('entschuldigen', 'ent+schuldigen', 'schuld', '原諒；（sich）道歉', { en: 'excuse' }),
      verb('kündigen', 'kündigen', 'kund', '解約、辭職、開除', { en: 'cancel / resign' }),
      verb('verfestigen', 'ver+festigen', 'fest', '鞏固、使穩固', { en: 'solidify' }),
    ],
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

export const SUFFIX_WORDS: DeWord[] = dedupeWords([
  ...NOUN_SUFFIXES.flatMap((g) => [...g.words, ...(g.except ?? [])]),
  ...ADJ_SUFFIXES.flatMap((g) => [...g.words, ...(g.except ?? [])]),
  ...ADJ_CONTRASTS.flatMap((c) => c.pairs.flatMap((p) => p.words)),
  ...VERB_FORMATION.flatMap((g) => [...g.words, ...(g.except ?? [])]),
]);
