/**
 * German verb engine (pure TypeScript, no React):
 * strong/mixed/irregular table, common weak base verbs, Stammformen &
 * zu-Infinitiv derivation from `DeWord.morph`, and prefix splitting.
 * Spec: docs/antigravity/AG-DE-10-prefix-tool.md, docs/german-plan.md〈1f〉.
 */
import { unmorph, verbParts, type Join } from './lexicon';
import { VERB_PREFIXES, prefixInfo, type PrefixKind } from './prefixes';

export type Aux = 'haben' | 'sein' | 'haben/sein';

export interface StrongVerb {
  inf: string;      // 'kommen'
  pres3: string;    // 'kommt' (er/sie/es); umlaut/vowel changes written explicitly: 'fährt', 'nimmt'
  praet: string;    // 'kam'
  p2: string;       // 'gekommen'
  aux: Aux;
  gloss: string;
}

const s = (
  inf: string,
  pres3: string,
  praet: string,
  p2: string,
  aux: Aux,
  gloss: string,
): StrongVerb => ({ inf, pres3, praet, p2, aux, gloss });

/** 強變化、混合變化（denken – dachte – gedacht）與不規則動詞（sein、haben、werden、wissen、情態動詞）。 */
export const STRONG_VERBS: StrongVerb[] = [
  // ---- Auxiliaries, modals, special irregular (11) ----
  s('sein', 'ist', 'war', 'gewesen', 'sein', '是、在'),
  s('haben', 'hat', 'hatte', 'gehabt', 'haben', '有'),
  s('werden', 'wird', 'wurde', 'geworden', 'sein', '變成、成為'),
  s('tun', 'tut', 'tat', 'getan', 'haben', '做'),
  s('wissen', 'weiß', 'wusste', 'gewusst', 'haben', '知道'),
  s('können', 'kann', 'konnte', 'gekonnt', 'haben', '能、可以'),
  s('müssen', 'muss', 'musste', 'gemusst', 'haben', '必須'),
  s('dürfen', 'darf', 'durfte', 'gedurft', 'haben', '被允許'),
  s('sollen', 'soll', 'sollte', 'gesollt', 'haben', '應該'),
  s('wollen', 'will', 'wollte', 'gewollt', 'haben', '想要'),
  s('mögen', 'mag', 'mochte', 'gemocht', 'haben', '喜歡'),

  // ---- Mixed verbs (8) ----
  s('brennen', 'brennt', 'brannte', 'gebrannt', 'haben', '燃燒'),
  s('bringen', 'bringt', 'brachte', 'gebracht', 'haben', '帶來、送'),
  s('denken', 'denkt', 'dachte', 'gedacht', 'haben', '想、認為'),
  s('kennen', 'kennt', 'kannte', 'gekannt', 'haben', '認識'),
  s('nennen', 'nennt', 'nannte', 'genannt', 'haben', '稱呼、說出'),
  s('rennen', 'rennt', 'rannte', 'gerannt', 'sein', '奔跑'),
  s('senden', 'sendet', 'sandte', 'gesandt', 'haben', '寄送、發送'),
  s('wenden', 'wendet', 'wandte', 'gewandt', 'haben', '轉向、翻轉'),

  // ---- Bound-stem inseparable strong verbs (18) ----
  s('befehlen', 'befiehlt', 'befahl', 'befohlen', 'haben', '命令'),
  s('beginnen', 'beginnt', 'begann', 'begonnen', 'haben', '開始'),
  s('bewegen', 'bewegt', 'bewog', 'bewogen', 'haben', '促使、打動'),
  s('empfehlen', 'empfiehlt', 'empfahl', 'empfohlen', 'haben', '推薦、建議'),
  s('erlöschen', 'erlischt', 'erlosch', 'erloschen', 'sein', '熄滅、失效'),
  s('erschrecken', 'erschrickt', 'erschrak', 'erschrocken', 'sein', '受驚、嚇到'),
  s('gebären', 'gebiert', 'gebar', 'geboren', 'haben', '生育、產下'),
  s('gedeihen', 'gedeiht', 'gedieh', 'gediehen', 'sein', '繁茂、茁壯'),
  s('gelingen', 'gelingt', 'gelang', 'gelungen', 'sein', '成功、辦成'),
  s('genesen', 'genest', 'genas', 'genesen', 'sein', '康復'),
  s('genießen', 'genießt', 'genoss', 'genossen', 'haben', '享受'),
  s('geschehen', 'geschieht', 'geschah', 'geschehen', 'sein', '發生'),
  s('gewinnen', 'gewinnt', 'gewann', 'gewonnen', 'haben', '贏得、獲得'),
  s('misslingen', 'misslingt', 'misslang', 'misslungen', 'sein', '失敗、沒成功'),
  s('verderben', 'verdirbt', 'verdarb', 'verdorben', 'haben/sein', '變質；弄壞'),
  s('verdrießen', 'verdrießt', 'verdross', 'verdrossen', 'haben', '使惱怒、使掃興'),
  s('vergessen', 'vergisst', 'vergaß', 'vergessen', 'haben', '忘記'),
  s('verlieren', 'verliert', 'verlor', 'verloren', 'haben', '遺失、輸掉'),

  // ---- Standard unprefixed strong verbs (142) ----
  s('backen', 'bäckt', 'buk', 'gebacken', 'haben', '烘焙'),
  s('beißen', 'beißt', 'biss', 'gebissen', 'haben', '咬'),
  s('bergen', 'birgt', 'barg', 'geborgen', 'haben', '救出、隱藏'),
  s('bersten', 'birst', 'barst', 'geborsten', 'sein', '爆裂'),
  s('biegen', 'biegt', 'bog', 'gebogen', 'haben/sein', '彎曲；轉彎'),
  s('bieten', 'bietet', 'bot', 'geboten', 'haben', '提供'),
  s('binden', 'bindet', 'band', 'gebunden', 'haben', '綁、繫'),
  s('bitten', 'bittet', 'bat', 'gebeten', 'haben', '請求'),
  s('blasen', 'bläst', 'blies', 'geblasen', 'haben', '吹'),
  s('bleiben', 'bleibt', 'blieb', 'geblieben', 'sein', '停留、保持'),
  s('bleichen', 'bleicht', 'blich', 'geblichen', 'sein', '褪色'),
  s('braten', 'brät', 'briet', 'gebraten', 'haben', '煎、烤'),
  s('brechen', 'bricht', 'brach', 'gebrochen', 'haben/sein', '折斷、打破'),
  s('dreschen', 'drischt', 'drosch', 'gedroschen', 'haben', '打穀；痛打'),
  s('dringen', 'dringt', 'drang', 'gedrungen', 'haben/sein', '滲入、闖入'),
  s('essen', 'isst', 'aß', 'gegessen', 'haben', '吃'),
  s('fahren', 'fährt', 'fuhr', 'gefahren', 'haben/sein', '搭乘、駕駛'),
  s('fallen', 'fällt', 'fiel', 'gefallen', 'sein', '掉落、跌倒'),
  s('fangen', 'fängt', 'fing', 'gefangen', 'haben', '捉、接住'),
  s('fechten', 'ficht', 'focht', 'gefochten', 'haben', '擊劍、搏鬥'),
  s('finden', 'findet', 'fand', 'gefunden', 'haben', '找到、覺得'),
  s('flechten', 'flicht', 'flocht', 'geflochten', 'haben', '編織'),
  s('fliegen', 'fliegt', 'flog', 'geflogen', 'haben/sein', '飛、搭飛機'),
  s('fliehen', 'flieht', 'floh', 'geflohen', 'sein', '逃跑'),
  s('fließen', 'fließt', 'floss', 'geflossen', 'sein', '流動'),
  s('fressen', 'frisst', 'fraß', 'gefressen', 'haben', '吃（動物）'),
  s('frieren', 'friert', 'fror', 'gefroren', 'haben/sein', '覺得冷、結冰'),
  s('gären', 'gärt', 'gor', 'gegoren', 'haben/sein', '發酵'),
  s('geben', 'gibt', 'gab', 'gegeben', 'haben', '給'),
  s('gehen', 'geht', 'ging', 'gegangen', 'sein', '走、去'),
  s('gelten', 'gilt', 'galt', 'gegolten', 'haben', '適用、有效'),
  s('gießen', 'gießt', 'goss', 'gegossen', 'haben', '倒、澆'),
  s('gleichen', 'gleicht', 'glich', 'geglichen', 'haben', '相似、像'),
  s('gleiten', 'gleitet', 'glitt', 'geglitten', 'sein', '滑行'),
  s('glimmen', 'glimmt', 'glomm', 'geglommen', 'haben', '微燃、發微光'),
  s('graben', 'gräbt', 'grub', 'gegraben', 'haben', '挖'),
  s('greifen', 'greift', 'griff', 'gegriffen', 'haben', '抓、拿取'),
  s('halten', 'hält', 'hielt', 'gehalten', 'haben', '握住、停、認為'),
  s('hängen', 'hängt', 'hing', 'gehangen', 'haben', '懸掛（不及物）'),
  s('hauen', 'haut', 'hieb', 'gehauen', 'haben', '砍、擊打'),
  s('heben', 'hebt', 'hob', 'gehoben', 'haben', '舉起、抬起'),
  s('heißen', 'heißt', 'hieß', 'geheißen', 'haben', '叫做、意味著'),
  s('helfen', 'hilft', 'half', 'geholfen', 'haben', '幫忙'),
  s('klimmen', 'klimmt', 'klomm', 'geklommen', 'sein', '攀爬'),
  s('klingen', 'klingt', 'klang', 'geklungen', 'haben', '聽起來、發出聲響'),
  s('kneifen', 'kneift', 'kniff', 'gekniffen', 'haben', '捏、夾'),
  s('kommen', 'kommt', 'kam', 'gekommen', 'sein', '來'),
  s('kriechen', 'kriecht', 'kroch', 'gekrochen', 'sein', '爬行'),
  s('laden', 'lädt', 'lud', 'geladen', 'haben', '裝載、邀請'),
  s('lassen', 'lässt', 'ließ', 'gelassen', 'haben', '讓、留下'),
  s('laufen', 'läuft', 'lief', 'gelaufen', 'sein', '跑、走'),
  s('leiden', 'leidet', 'litt', 'gelitten', 'haben', '受苦、忍受'),
  s('leihen', 'leiht', 'lieh', 'geliehen', 'haben', '借'),
  s('lesen', 'liest', 'las', 'gelesen', 'haben', '閱讀'),
  s('liegen', 'liegt', 'lag', 'gelegen', 'haben', '躺、位於'),
  s('lügen', 'lügt', 'log', 'gelogen', 'haben', '說謊'),
  s('mahlen', 'mahlt', 'mahlte', 'gemahlen', 'haben', '研磨'),
  s('meiden', 'meidet', 'mied', 'gemieden', 'haben', '避開'),
  s('melken', 'melkt', 'molk', 'gemolken', 'haben', '擠奶'),
  s('messen', 'misst', 'maß', 'gemessen', 'haben', '測量'),
  s('nehmen', 'nimmt', 'nahm', 'genommen', 'haben', '拿、取'),
  s('pfeifen', 'pfeift', 'pfiff', 'gepfiffen', 'haben', '吹口哨'),
  s('preisen', 'preist', 'pries', 'gepriesen', 'haben', '稱讚、讚頌'),
  s('quellen', 'quillt', 'quoll', 'gequollen', 'sein', '湧出、膨脹'),
  s('raten', 'rät', 'riet', 'geraten', 'haben', '建議；猜'),
  s('reiben', 'reibt', 'rieb', 'gerieben', 'haben', '擦、磨'),
  s('reißen', 'reißt', 'riss', 'gerissen', 'haben/sein', '撕、扯；斷裂'),
  s('reiten', 'reitet', 'ritt', 'geritten', 'haben/sein', '騎馬'),
  s('riechen', 'riecht', 'roch', 'gerochen', 'haben', '聞起來、嗅'),
  s('ringen', 'ringt', 'rang', 'gerungen', 'haben', '搏鬥、掙扎'),
  s('rinnen', 'rinnt', 'rann', 'geronnen', 'sein', '流、滲出'),
  s('rufen', 'ruft', 'rief', 'gerufen', 'haben', '叫、呼叫'),
  s('salzen', 'salzt', 'salzte', 'gesalzen', 'haben', '加鹽、醃'),
  s('saufen', 'säuft', 'soff', 'gesoffen', 'haben', '喝（動物）；豪飲'),
  s('saugen', 'saugt', 'sog', 'gesogen', 'haben', '吸'),
  s('schaffen', 'schafft', 'schuf', 'geschaffen', 'haben', '創造'),
  s('scheiden', 'scheidet', 'schied', 'geschieden', 'haben/sein', '分離、離婚'),
  s('scheinen', 'scheint', 'schien', 'geschienen', 'haben', '好像；照耀'),
  s('schelten', 'schilt', 'schalt', 'gescholten', 'haben', '斥責'),
  s('scheren', 'schert', 'schor', 'geschoren', 'haben', '剪（毛）'),
  s('schieben', 'schiebt', 'schob', 'geschoben', 'haben', '推'),
  s('schießen', 'schießt', 'schoss', 'geschossen', 'haben/sein', '射擊；衝'),
  s('schinden', 'schindet', 'schund', 'geschunden', 'haben', '虐待、過勞'),
  s('schlafen', 'schläft', 'schlief', 'geschlafen', 'haben', '睡覺'),
  s('schlagen', 'schlägt', 'schlug', 'geschlagen', 'haben', '打、擊'),
  s('schleichen', 'schleicht', 'schlich', 'geschlichen', 'sein', '躡手躡腳走'),
  s('schleifen', 'schleift', 'schliff', 'geschliffen', 'haben', '磨利、打磨'),
  s('schließen', 'schließt', 'schloss', 'geschlossen', 'haben', '關、結束'),
  s('schlingen', 'schlingt', 'schlang', 'geschlungen', 'haben', '纏繞；狼吞虎嚥'),
  s('schmeißen', 'schmeißt', 'schmiss', 'geschmissen', 'haben', '扔（口語）'),
  s('schmelzen', 'schmilzt', 'schmolz', 'geschmolzen', 'haben/sein', '融化'),
  s('schneiden', 'schneidet', 'schnitt', 'geschnitten', 'haben', '切、剪'),
  s('schreiben', 'schreibt', 'schrieb', 'geschrieben', 'haben', '寫'),
  s('schreien', 'schreit', 'schrie', 'geschrien', 'haben', '喊叫'),
  s('schreiten', 'schreitet', 'schritt', 'geschritten', 'sein', '邁步走'),
  s('schweigen', 'schweigt', 'schwieg', 'geschwiegen', 'haben', '沉默'),
  s('schwellen', 'schwillt', 'schwoll', 'geschwollen', 'sein', '腫脹'),
  s('schwimmen', 'schwimmt', 'schwamm', 'geschwommen', 'haben/sein', '游泳'),
  s('schwinden', 'schwindet', 'schwand', 'geschwunden', 'sein', '消退、減少'),
  s('schwingen', 'schwingt', 'schwang', 'geschwungen', 'haben/sein', '揮動、擺動'),
  s('schwören', 'schwört', 'schwor', 'geschworen', 'haben', '發誓'),
  s('sehen', 'sieht', 'sah', 'gesehen', 'haben', '看'),
  s('sieden', 'siedet', 'sott', 'gesotten', 'haben', '煮沸'),
  s('singen', 'singt', 'sang', 'gesungen', 'haben', '唱歌'),
  s('sinken', 'sinkt', 'sank', 'gesunken', 'sein', '下沉、下降'),
  s('sinnen', 'sinnt', 'sann', 'gesonnen', 'haben', '沉思'),
  s('sitzen', 'sitzt', 'saß', 'gesessen', 'haben', '坐'),
  s('spalten', 'spaltet', 'spaltete', 'gespalten', 'haben', '劈開、分裂'),
  s('speien', 'speit', 'spie', 'gespien', 'haben', '吐、噴出'),
  s('spinnen', 'spinnt', 'spann', 'gesponnen', 'haben', '紡織；胡說'),
  s('sprechen', 'spricht', 'sprach', 'gesprochen', 'haben', '說話'),
  s('sprießen', 'sprießt', 'spross', 'gesprossen', 'sein', '發芽、湧現'),
  s('springen', 'springt', 'sprang', 'gesprungen', 'sein', '跳'),
  s('stechen', 'sticht', 'stach', 'gestochen', 'haben', '刺、叮'),
  s('stehen', 'steht', 'stand', 'gestanden', 'haben', '站、在'),
  s('stehlen', 'stiehlt', 'stahl', 'gestohlen', 'haben', '偷'),
  s('steigen', 'steigt', 'stieg', 'gestiegen', 'sein', '上升、登'),
  s('sterben', 'stirbt', 'starb', 'gestorben', 'sein', '死亡'),
  s('stieben', 'stiebt', 'stob', 'gestoben', 'haben/sein', '飛散'),
  s('stinken', 'stinkt', 'stank', 'gestunken', 'haben', '發臭'),
  s('stoßen', 'stößt', 'stieß', 'gestoßen', 'haben/sein', '推、撞'),
  s('streichen', 'streicht', 'strich', 'gestrichen', 'haben/sein', '塗抹；刪掉；閒晃'),
  s('streiten', 'streitet', 'stritt', 'gestritten', 'haben', '爭吵'),
  s('tragen', 'trägt', 'trug', 'getragen', 'haben', '攜帶、穿戴'),
  s('treffen', 'trifft', 'traf', 'getroffen', 'haben', '遇見、命中'),
  s('treiben', 'treibt', 'trieb', 'getrieben', 'haben/sein', '推動；從事；漂流'),
  s('treten', 'tritt', 'trat', 'getreten', 'haben/sein', '踩、踏、踢'),
  s('trinken', 'trinkt', 'trank', 'getrunken', 'haben', '喝'),
  s('trügen', 'trügt', 'trog', 'getrogen', 'haben', '欺騙、誤導'),
  s('wachsen', 'wächst', 'wuchs', 'gewachsen', 'sein', '成長、增加'),
  s('wägen', 'wägt', 'wog', 'gewogen', 'haben', '權衡'),
  s('waschen', 'wäscht', 'wusch', 'gewaschen', 'haben', '洗'),
  s('weben', 'webt', 'wob', 'gewoben', 'haben', '織布'),
  s('weichen', 'weicht', 'wich', 'gewichen', 'sein', '讓步、退避'),
  s('weisen', 'weist', 'wies', 'gewiesen', 'haben', '指出、指示'),
  s('werben', 'wirbt', 'warb', 'geworben', 'haben', '宣傳、招募'),
  s('werfen', 'wirft', 'warf', 'geworfen', 'haben', '丟、投'),
  s('wiegen', 'wiegt', 'wog', 'gewogen', 'haben', '秤重、重達'),
  s('winden', 'windet', 'wand', 'gewunden', 'haben', '纏繞、擰'),
  s('wringen', 'wringt', 'wrang', 'gewrungen', 'haben', '擰乾'),
  s('zeihen', 'zeiht', 'zieh', 'geziehen', 'haben', '指責、控告'),
  s('ziehen', 'zieht', 'zog', 'gezogen', 'haben/sein', '拉；搬遷'),
  s('zwingen', 'zwingt', 'zwang', 'gezwungen', 'haben', '強迫'),
];

/** 常用的弱變化基本動詞（≥ 300），只放原形；給 splitVerb 判斷「詞幹是不是真的動詞」。 */
export const WEAK_VERBS: string[] = [
  'achten', 'ahnen', 'akzeptieren', 'analysieren', 'ändern', 'antworten', 'arbeiten',
  'ärgern', 'atmen', 'äußern', 'baden', 'bauen', 'bellen', 'bessern', 'betteln', 'beugen',
  'bilden', 'blicken', 'blitzen', 'blühen', 'bluten', 'brauchen', 'buchen', 'bügeln',
  'danken', 'dauern', 'decken', 'dehnen', 'deuten', 'dienen', 'diskutieren', 'donnern',
  'drehen', 'drohen', 'drucken', 'drücken', 'dulden', 'dursten', 'duschen', 'ebnen',
  'ehren', 'eignen', 'eilen', 'einigen', 'enden', 'erben', 'ernten', 'existieren',
  'falten', 'färben', 'fassen', 'fehlen', 'feiern', 'festigen', 'filmen', 'finanzieren',
  'fischen', 'flammen', 'flüstern', 'folgen', 'fordern', 'fördern', 'formen', 'forschen',
  'fotografieren', 'fragen', 'freuen', 'fügen', 'fühlen', 'führen', 'füllen',
  'funktionieren', 'fürchten', 'füttern', 'gähnen', 'garantieren', 'glänzen', 'glauben',
  'gönnen', 'gratulieren', 'grenzen', 'grillen', 'gründen', 'grüßen', 'gucken', 'haften',
  'handeln', 'hassen', 'heilen', 'heiraten', 'heizen', 'hemmen', 'herrschen', 'hetzen',
  'hindern', 'hinken', 'hoffen', 'holen', 'horchen', 'hören', 'hungern', 'hüpfen',
  'hüsteln', 'husten', 'ignorieren', 'impfen', 'informieren', 'interessieren', 'irren',
  'jagen', 'jammern', 'jucken', 'kämmen', 'kämpfen', 'kauen', 'kaufen', 'kehren',
  'klagen', 'klappen', 'klären', 'klatschen', 'kleben', 'kleiden', 'klemmen', 'klettern',
  'klicken', 'klingeln', 'klopfen', 'knien', 'knöpfen', 'knüpfen', 'kochen', 'kombinieren',
  'kommentieren', 'kontrollieren', 'konzentrieren', 'kopieren', 'korrigieren', 'kosten',
  'kränkeln', 'kratzen', 'kreisen', 'kreuzen', 'kriegen', 'kritisieren', 'kühlen',
  'kümmern', 'kündigen', 'kürzen', 'küssen', 'lächeln', 'lachen', 'lähmen', 'landen',
  'langen', 'lärmen', 'lauern', 'lauten', 'leben', 'lecken', 'leeren', 'legen', 'lehnen',
  'lehren', 'leisten', 'leiten', 'lenken', 'lernen', 'leuchten', 'leugnen', 'lieben',
  'liefern', 'loben', 'locken', 'lohnen', 'löschen', 'lösen', 'lüften', 'machen', 'mahnen',
  'malen', 'mangeln', 'markieren', 'marschieren', 'meinen', 'melden', 'merken', 'mieten',
  'mischen', 'morden', 'motivieren', 'mühen', 'murmeln', 'mustern', 'nagen', 'nähen',
  'nähern', 'nähren', 'neigen', 'nicken', 'niesen', 'notieren', 'nutzen', 'nützen',
  'öffnen', 'operieren', 'opfern', 'optimieren', 'ordnen', 'organisieren', 'orientieren',
  'packen', 'parken', 'passen', 'passieren', 'pausieren', 'pflanzen', 'pflegen',
  'pflücken', 'planen', 'platzen', 'plaudern', 'prägen', 'präsentieren', 'predigen',
  'pressen', 'probieren', 'produzieren', 'protestieren', 'prüfen', 'putzen', 'quälen',
  'qualmen', 'queren', 'ragen', 'rasen', 'rasieren', 'rasten', 'rauben', 'rauchen',
  'räumen', 'rauschen', 'reagieren', 'realisieren', 'rechnen', 'reden', 'reduzieren',
  'regeln', 'regen', 'regieren', 'regnen', 'reichen', 'reinigen', 'reisen', 'reizen',
  'reparieren', 'reservieren', 'retten', 'richten', 'rücken', 'rudern', 'ruhen', 'rühmen',
  'rühren', 'rüsten', 'säen', 'sägen', 'sagen', 'sammeln', 'säumen', 'schaden',
  'schädigen', 'schälen', 'schalten', 'schämen', 'schätzen', 'schaudern', 'schauen',
  'scheitern', 'schenken', 'scherzen', 'scheuen', 'schicken', 'schimpfen', 'schlachten',
  'schleppen', 'schleudern', 'schlummern', 'schmecken', 'schmeicheln', 'schmerzen',
  'schmieden', 'schmieren', 'schminken', 'schmücken', 'schmunzeln', 'schnappen',
  'schnarchen', 'schnauben', 'schneien', 'schnüren', 'schonen', 'schöpfen', 'schrauben',
  'schrumpfen', 'schubsen', 'schulden', 'schulen', 'schütteln', 'schütten', 'schützen',
  'schwächen', 'schwanken', 'schwärmen', 'schwatzen', 'schweben', 'schweißen',
  'schwitzen', 'segeln', 'segnen', 'sehnen', 'senken', 'servieren', 'setzen', 'seufzen',
  'sichern', 'siegen', 'sorgen', 'sparen', 'spaßen', 'spazieren', 'speichern', 'speisen',
  'spenden', 'sperren', 'spiegeln', 'spielen', 'spitzen', 'spotten', 'spreizen',
  'sprengen', 'spritzen', 'sprudeln', 'spucken', 'spülen', 'spüren', 'stammen',
  'stampfen', 'stärken', 'starren', 'starten', 'staunen', 'stecken', 'steigern',
  'stellen', 'stempeln', 'steuern', 'stiften', 'stillen', 'stimmen', 'stolpern',
  'stopfen', 'stoppen', 'stören', 'strafen', 'strahlen', 'stranden', 'streben',
  'streicheln', 'streiken', 'streuen', 'stricken', 'strömen', 'studieren', 'stufen',
  'stürmen', 'stürzen', 'stützen', 'suchen', 'summen', 'tanken', 'tanzen', 'tappen',
  'tasten', 'tauchen', 'taumeln', 'tauschen', 'täuschen', 'teilen', 'telefonieren',
  'testen', 'tippen', 'toben', 'töten', 'trainieren', 'transportieren', 'trauen',
  'trauern', 'träumen', 'trennen', 'trocknen', 'tröpfeln', 'trösten', 'trotzen', 'tupfen',
  'turnen', 'üben', 'urteilen', 'wachen', 'waffnen', 'wagen', 'wählen', 'währen',
  'wahren', 'walten', 'wälzen', 'wandeln', 'wandern', 'warnen', 'warten', 'wässern',
  'wechseln', 'wecken', 'wedeln', 'wehen', 'wehren', 'weigern', 'weihen', 'weilen',
  'weinen', 'weiten', 'wetten', 'wickeln', 'widmen', 'wiehern', 'wimmeln', 'winken',
  'wirbeln', 'wirken', 'wirtschaften', 'wirren', 'wischen', 'wittern', 'wohnen',
  'wölben', 'wühlen', 'wundern', 'wünschen', 'würdigen', 'würfeln', 'würgen', 'würzen',
  'wüten', 'zahlen', 'zählen', 'zähmen', 'zanken', 'zaubern', 'zaudern', 'zechen',
  'zehren', 'zeichnen', 'zeigen', 'zerren', 'zeugen', 'zielen', 'zieren', 'zitieren',
  'zittern', 'zögern', 'züchten', 'zucken', 'zücken', 'zünden', 'zupfen', 'zürnen',
  'zweifeln', 'zwinkern',
];

export interface Stammformen {
  inf: string;      // 'ankommen'
  pres3: string;    // 'kommt an'（可分動詞拆開寫）
  praet: string;    // 'kam an'
  p2: string;       // 'angekommen'
  zuInf: string;    // 'anzukommen'、'zu verstehen'
  strong: boolean;
  aux?: Aux;        // 只有 STRONG_VERBS 裡、沒有前綴的才給
}

const STRONG_BY_INF = new Map(STRONG_VERBS.map((v) => [v.inf, v]));
const KNOWN_VERBS = new Set([...STRONG_VERBS.map((v) => v.inf), ...WEAK_VERBS]);
const PREFIXES_BY_LEN = [...VERB_PREFIXES].sort((a, b) => b.prefix.length - a.prefix.length);

/** Weak verbs that look like prefixed strong verbs (reiten, ringen). */
const WEAK_COMPOUNDS = new Set(['bereiten', 'umringen']);

/** Insert -e- before -t/-te when stem ends in t/d, or consonant + m/n (atmen, öffnen, rechnen). */
function needsE(stem: string): boolean {
  if (/[td]$/.test(stem)) return true;
  if (/[mn]$/.test(stem) && stem.length >= 2) {
    const before = stem.slice(0, -1);
    if (before.endsWith('ch')) return true;
    return !/[aeiouäöüyhlrmn]$/.test(before);
  }
  return false;
}

/** morph 用 DeWord 的寫法：'an|kommen'、'ver+stehen'、'an|er+kennen'、'über+setzen'。 */
export function stammformen(morph: string): Stammformen {
  const inf = unmorph(morph);
  const { prefixes, base } = verbParts(morph);

  let sepCount = 0;
  while (sepCount < prefixes.length && prefixes[sepCount].sep) sepCount += 1;
  const sepPrefixes = prefixes.slice(0, sepCount);
  const insepPrefixes = prefixes.slice(sepCount);
  const sepStr = sepPrefixes.map((p) => p.text).join('');
  const insepStr = insepPrefixes.map((p) => p.text).join('');

  // Whole word in STRONG_VERBS (e.g. forgotten/bound-stem verbs like ver+gessen, be+ginnen, kommen).
  if (sepPrefixes.length === 0) {
    const direct = STRONG_BY_INF.get(inf);
    if (direct) {
      return {
        inf,
        pres3: direct.pres3,
        praet: direct.praet,
        p2: direct.p2,
        zuInf: `zu ${inf}`,
        strong: true,
        ...(prefixes.length === 0 ? { aux: direct.aux } : {}),
      };
    }
  }

  // Separable prefix on top of a bound-stem strong verb (e.g. weiter|emp+fehlen).
  if (sepPrefixes.length > 0 && insepPrefixes.length > 0) {
    const insepStrong = STRONG_BY_INF.get(insepStr + base);
    if (insepStrong) {
      return {
        inf,
        pres3: `${insepStrong.pres3} ${sepStr}`,
        praet: `${insepStrong.praet} ${sepStr}`,
        p2: `${sepStr}${insepStrong.p2}`,
        zuInf: `${sepStr}zu${insepStr}${base}`,
        strong: true,
      };
    }
  }

  const strongBase = WEAK_COMPOUNDS.has(insepStr + base) ? undefined : STRONG_BY_INF.get(base);
  let basePres3: string;
  let basePraet: string;
  let baseP2WithGe: string;
  let baseP2NoGe: string;
  let strong: boolean;

  if (strongBase) {
    basePres3 = strongBase.pres3;
    basePraet = strongBase.praet;
    baseP2WithGe = strongBase.p2;
    // essen → gegessen strips "geg" so über+essen becomes überessen, not übergessen.
    baseP2NoGe = base === 'essen' ? 'essen' : strongBase.p2.replace(/^ge/, '');
    strong = true;
  } else {
    const stem = base.endsWith('eln') || base.endsWith('ern')
      ? base.slice(0, -1)
      : base.endsWith('en')
        ? base.slice(0, -2)
        : base.endsWith('n')
          ? base.slice(0, -1)
          : base;
    const e = needsE(stem) ? 'e' : '';
    basePres3 = `${stem}${e}t`;
    basePraet = `${stem}${e}te`;
    baseP2NoGe = `${stem}${e}t`;
    // Foreign -ieren verbs omit ge-; monosyllabic native stems (schmieren, zieren) keep ge-.
    const isForeignIeren = base.endsWith('ieren') && /[aeiouäöüy]/.test(base.slice(0, -5));
    baseP2WithGe = isForeignIeren ? baseP2NoGe : `ge${baseP2NoGe}`;
    strong = false;
  }

  const pres3 = sepStr ? `${insepStr}${basePres3} ${sepStr}` : `${insepStr}${basePres3}`;
  const praet = sepStr ? `${insepStr}${basePraet} ${sepStr}` : `${insepStr}${basePraet}`;
  const p2 = insepPrefixes.length > 0 ? `${sepStr}${insepStr}${baseP2NoGe}` : `${sepStr}${baseP2WithGe}`;
  const zuInf = sepStr ? `${sepStr}zu${insepStr}${base}` : `zu ${inf}`;
  const aux = prefixes.length === 0 && strongBase ? strongBase.aux : undefined;

  return { inf, pres3, praet, p2, zuInf, strong, ...(aux ? { aux } : {}) };
}

function joinsFor(kind: PrefixKind): Join[] {
  if (kind === 'sep') return ['|'];
  if (kind === 'insep') return ['+'];
  return ['|', '+'];
}

/** 把動詞拆成可能的前綴組合；詞幹是已知動詞的排前面。 */
export function splitVerb(text: string): { morph: string; known: boolean }[] {
  const word = text.trim().replace(/^sich\s+/i, '').trim().toLowerCase();
  if (!word || !/^[a-zäöüß]+$/.test(word)) return [];

  const seen = new Set<string>();
  const results: { morph: string; known: boolean }[] = [];
  const add = (morph: string, known: boolean) => {
    if (seen.has(morph)) return;
    seen.add(morph);
    results.push({ morph, known });
  };

  // 1-layer prefix split.
  for (const p1 of PREFIXES_BY_LEN) {
    if (!word.startsWith(p1.prefix) || word.length <= p1.prefix.length + 2) continue;
    const rest1 = word.slice(p1.prefix.length);
    if (!KNOWN_VERBS.has(rest1)) continue;
    for (const j1 of joinsFor(p1.kind)) {
      add(`${p1.prefix}${j1}${rest1}`, true);
    }
  }

  // 2-layer prefix split.
  for (const p1 of PREFIXES_BY_LEN) {
    if (!word.startsWith(p1.prefix) || word.length <= p1.prefix.length + 4) continue;
    const rest1 = word.slice(p1.prefix.length);
    for (const p2 of PREFIXES_BY_LEN) {
      if (prefixInfo(p1.prefix + p2.prefix)) continue;
      if (!rest1.startsWith(p2.prefix) || rest1.length <= p2.prefix.length + 2) continue;
      const rest2 = rest1.slice(p2.prefix.length);
      if (!KNOWN_VERBS.has(rest2)) continue;
      for (const j1 of joinsFor(p1.kind)) {
        for (const j2 of joinsFor(p2.kind)) {
          // In German, a separable prefix never follows an inseparable prefix.
          if (j1 === '+' && j2 === '|') continue;
          add(`${p1.prefix}${j1}${p2.prefix}${j2}${rest2}`, true);
        }
      }
    }
  }

  // 0-layer (whole word known directly).
  if (KNOWN_VERBS.has(word)) {
    add(word, true);
  }

  if (results.length > 0) return results;

  // Fallback: longest matching prefix, marked unknown.
  for (const p of PREFIXES_BY_LEN) {
    if (!word.startsWith(p.prefix) || word.length <= p.prefix.length + 2) continue;
    const rest = word.slice(p.prefix.length);
    return joinsFor(p.kind).map((j) => ({ morph: `${p.prefix}${j}${rest}`, known: false }));
  }

  return [{ morph: word, known: false }];
}
