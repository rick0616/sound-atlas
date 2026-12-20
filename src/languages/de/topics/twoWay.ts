/**
 * German two-way (dual) verb prefixes: durch-, hinter-, über-, um-, unter-,
 * voll-, wider-, wieder-. Stress determines separability, Partizip II (ge- or
 * no ge-), and usually literal vs. figurative meaning.
 * Spec: docs/antigravity/AG-DE-4-two-way.md, docs/german-plan.md〈1d〉.
 */
import type { DeWord } from '../lexicon';

export interface TwoWayExample {
  sentence: string;
  /** Exact surface forms of the verb in `sentence`; two items when split. */
  pieces: string[];
  gloss: string;
}

export interface TwoWayPair {
  /** URL-safe id: lowercase a-z and hyphen only. */
  id: string;
  sep: DeWord;
  insep: DeWord;
  /** Stressed segment in UPPERCASE, e.g. 'ÜBERsetzen'. */
  stressSep: string;
  /** Stressed segment in UPPERCASE, e.g. 'überSETZen'. */
  stressInsep: string;
  /** Separable Partizip II (with -ge- after the prefix), e.g. 'übergesetzt'. */
  p2Sep: string;
  /** Inseparable Partizip II (without -ge-), e.g. 'übersetzt'. */
  p2Insep: string;
  examples: { sep: TwoWayExample[]; insep: TwoWayExample[] };
  note?: string;
}

export interface OnlyOneGroup {
  prefix: string;
  words: DeWord[];
}

const v = (text: string, morph: string, root: string, gloss: string, extra: Partial<DeWord> = {}): DeWord => ({
  text,
  morph,
  pos: 'V',
  root,
  gloss,
  ...extra,
});

export const TWO_WAY: TwoWayPair[] = [
  {
    id: 'uebersetzen',
    sep: v('übersetzen', 'über|setzen', 'setz', '擺渡、渡河（運到對岸）', {
      aux: 'haben/sein',
      en: 'ferry across',
      level: 'B2',
    }),
    insep: v('übersetzen', 'über+setzen', 'setz', '翻譯', {
      en: 'translate',
      level: 'B1',
    }),
    stressSep: 'ÜBERsetzen',
    stressInsep: 'überSETZen',
    p2Sep: 'übergesetzt',
    p2Insep: 'übersetzt',
    examples: {
      sep: [
        {
          sentence: 'Die kleine Fähre setzt uns in zehn Minuten ans andere Ufer über.',
          pieces: ['setzt', 'über'],
          gloss: '小渡輪十分鐘就把我們載到對岸。',
        },
        {
          sentence: 'Wegen des Sturms hat das Boot heute Morgen keine Autos übergesetzt.',
          pieces: ['übergesetzt'],
          gloss: '因為暴風雨，船今天早上沒有擺渡任何車子。',
        },
      ],
      insep: [
        {
          sentence: 'Sie übersetzt gerade einen historischen Roman ins Deutsche.',
          pieces: ['übersetzt'],
          gloss: '她正在把一本歷史小說翻譯成德文。',
        },
        {
          sentence: 'Wer hat diesen Fachtext so klar übersetzt?',
          pieces: ['übersetzt'],
          gloss: '這篇專業文章是誰翻譯得這麼清楚的？',
        },
      ],
    },
    note: '最經典的兩用前綴例子：字面「放到對面」是可分（ÜBERsetzen），抽象「轉成另一種語言」是不可分（überSETZen）。',
  },
  {
    id: 'umfahren',
    sep: v('umfahren', 'um|fahren', 'fahr', '撞倒、輾倒', {
      aux: 'haben',
      en: 'run over / knock down',
      level: 'B2',
    }),
    insep: v('umfahren', 'um+fahren', 'fahr', '繞過、避開行駛', {
      aux: 'haben',
      en: 'drive around / bypass',
      level: 'B2',
    }),
    stressSep: 'UMfahren',
    stressInsep: 'umFAHRen',
    p2Sep: 'umgefahren',
    p2Insep: 'umfahren',
    examples: {
      sep: [
        {
          sentence: 'Beim Rückwärtsfahren fährt der Lieferwagen fast das Verkehrsschild um.',
          pieces: ['fährt', 'um'],
          gloss: '貨車倒車時差點把交通標誌撞倒。',
        },
        {
          sentence: 'Ein unaufmerksamer Fahrer hat auf dem Parkplatz den Poller umgefahren.',
          pieces: ['umgefahren'],
          gloss: '一位不專心的駕駛在停車場把車擋撞倒了。',
        },
      ],
      insep: [
        {
          sentence: 'Über die Landstraße umfahren wir den langen Stau auf der Autobahn.',
          pieces: ['umfahren'],
          gloss: '走鄉間道路可以繞過高速公路上的長長車陣。',
        },
        {
          sentence: 'Wir haben die Baustelle im Zentrum weiträumig umfahren.',
          pieces: ['umfahren'],
          gloss: '我們大範圍繞開了市中心的施工路段。',
        },
      ],
    },
    note: 'um- 可分常帶「倒下、翻轉」（UMfahren 撞倒），不可分常帶「環繞、繞一圈」（umFAHRen 繞道避開），兩個意思正好相反，聽錯重音差很多。',
  },
  {
    id: 'wiederholen',
    sep: v('wiederholen', 'wieder|holen', 'hol', '拿回來、取回', {
      en: 'fetch back',
      level: 'B2',
    }),
    insep: v('wiederholen', 'wieder+holen', 'hol', '重複、複習', {
      en: 'repeat / review',
      level: 'B1',
    }),
    stressSep: 'WIEDERholen',
    stressInsep: 'wiederHOLen',
    p2Sep: 'wiedergeholt',
    p2Insep: 'wiederholt',
    examples: {
      sep: [
        {
          sentence: 'Der Hund läuft sofort los und holt den geworfenen Ball wieder.',
          pieces: ['holt', 'wieder'],
          gloss: '狗立刻跑出去，把丟出去的球叼回來。',
        },
        {
          sentence: 'Ich habe meinen vergessenen Schirm gestern im Büro wiedergeholt.',
          pieces: ['wiedergeholt'],
          gloss: '我昨天回辦公室把忘記帶的雨傘拿回來了。',
        },
      ],
      insep: [
        {
          sentence: 'Könnten Sie den letzten Satz bitte noch einmal wiederholen?',
          pieces: ['wiederholen'],
          gloss: '請問您可以把最後一句再重複一遍嗎？',
        },
        {
          sentence: 'Vor der Prüfung habe ich alle unregelmäßigen Verben wiederholt.',
          pieces: ['wiederholt'],
          gloss: '考試前我把所有不規則動詞都複習了一遍。',
        },
      ],
    },
    note: 'wieder- 開頭的動詞幾乎都是可分（wiederkommen、wiedersehen），只有表示「重複、複習」的 wiederHOLen 是最常見的不可分例外。',
  },
  {
    id: 'umgehen',
    sep: v('umgehen', 'um|gehen', 'geh', '對待、處理、相處', {
      gov: 'mit +Dat',
      aux: 'sein',
      en: 'deal with / handle',
      level: 'B1',
    }),
    insep: v('umgehen', 'um+gehen', 'geh', '迴避、規避、繞開', {
      gov: '+Akk',
      aux: 'haben',
      en: 'bypass / evade',
      level: 'B2',
    }),
    stressSep: 'UMgehen',
    stressInsep: 'umGEHen',
    p2Sep: 'umgegangen',
    p2Insep: 'umgangen',
    examples: {
      sep: [
        {
          sentence: 'Sie geht auch unter großem Zeitdruck sehr ruhig mit Kritik um.',
          pieces: ['geht', 'um'],
          gloss: '即使在很大的時間壓力下，她面對批評依然很冷靜。',
        },
        {
          sentence: 'Wie seid ihr damals mit diesem Missverständnis umgegangen?',
          pieces: ['umgegangen'],
          gloss: '你們當時是怎麼處理這個誤會的？',
        },
      ],
      insep: [
        {
          sentence: 'Der Politiker umgeht jede unangenehme Frage zu den Kosten.',
          pieces: ['umgeht'],
          gloss: '那位政治人物迴避所有關於費用的尖銳問題。',
        },
        {
          sentence: 'Die Firma hat die strengen Vorschriften geschickt umgangen.',
          pieces: ['umgangen'],
          gloss: '那家公司巧妙地規避了嚴格的規定。',
        },
      ],
    },
    note: '除了重音之外，支配的格和完成式助動詞也完全不同：可分 UMgehen 配 mit + Dativ、助動詞用 sein；不可分 umGEHen 直接接 Akkusativ、助動詞用 haben。',
  },
  {
    id: 'durchschauen',
    sep: v('durchschauen', 'durch|schauen', 'schau', '透過看、從頭瀏覽一遍', {
      en: 'look through / skim through',
      level: 'B2',
    }),
    insep: v('durchschauen', 'durch+schauen', 'schau', '看穿、識破', {
      en: 'see through (a trick)',
      level: 'B2',
    }),
    stressSep: 'DURCHschauen',
    stressInsep: 'durchSCHAUen',
    p2Sep: 'durchgeschaut',
    p2Insep: 'durchschaut',
    examples: {
      sep: [
        {
          sentence: 'Ich schaue die Unterlagen heute Abend noch einmal kurz durch.',
          pieces: ['schaue', 'durch'],
          gloss: '我今晚再把這份資料快速瀏覽一遍。',
        },
        {
          sentence: 'Hast du die alten Fotos vom letzten Urlaub schon durchgeschaut?',
          pieces: ['durchgeschaut'],
          gloss: '你已經把上次度假的老照片從頭看過一遍了嗎？',
        },
      ],
      insep: [
        {
          sentence: 'Er durchschaut sofort, dass hinter dem Angebot ein Haken steckt.',
          pieces: ['durchschaut'],
          gloss: '他一眼就看穿這個提案背後有陷阱。',
        },
        {
          sentence: 'Niemand hat seine eigentliche Absicht rechtzeitig durchschaut.',
          pieces: ['durchschaut'],
          gloss: '沒有人及時識破他真正的意圖。',
        },
      ],
    },
    note: '字面「從頭看到尾／透過看」是可分（DURCHschauen），轉義「看穿別人的把戲或心思」是不可分（durchSCHAUen）。',
  },
  {
    id: 'unterhalten',
    sep: v('unterhalten', 'unter|halten', 'halt', '放在下面接住', {
      en: 'hold underneath',
      level: 'B2',
    }),
    insep: v('unterhalten', 'unter+halten', 'halt', '娛樂；維持（反身 sich 則是「聊天」）', {
      en: 'entertain / maintain (sich: chat)',
      level: 'B1',
    }),
    stressSep: 'UNTERhalten',
    stressInsep: 'unterHALTen',
    p2Sep: 'untergehalten',
    p2Insep: 'unterhalten',
    examples: {
      sep: [
        {
          sentence: 'Das Dach tropft, also hält er schnell einen Eimer unter.',
          pieces: ['hält', 'unter'],
          gloss: '屋頂在滴水，所以他趕緊把水桶接在下面。',
        },
        {
          sentence: 'Sie hat ihre Hände kurz untergehalten, um das warme Wasser zu spüren.',
          pieces: ['untergehalten'],
          gloss: '她把手伸到下面接了一下，感覺水溫。',
        },
      ],
      insep: [
        {
          sentence: 'Der Moderator unterhält das Publikum mit trockenen Witzen.',
          pieces: ['unterhält'],
          gloss: '主持人用冷笑話逗樂觀眾。',
        },
        {
          sentence: 'Wir haben uns nach dem Vortrag noch lange über das Thema unterhalten.',
          pieces: ['unterhalten'],
          gloss: '演講結束後我們還針對這個主題聊了很久。',
        },
      ],
    },
    note: 'UNTERhalten 是具體動作「把東西拿到下面接著」；日常最常用的不可分 unterHALTen 可以指娛樂、維持，加上反身代名詞 sich 則是「聊天」。',
  },
  {
    id: 'ueberlegen',
    sep: v('überlegen', 'über|legen', 'leg', '披上、蓋上', {
      en: 'put / lay over',
      level: 'B2',
    }),
    insep: v('überlegen', 'über+legen', 'leg', '考慮、思考', {
      en: 'think over / consider',
      level: 'B1',
    }),
    stressSep: 'ÜBERlegen',
    stressInsep: 'überLEGen',
    p2Sep: 'übergelegt',
    p2Insep: 'überlegt',
    examples: {
      sep: [
        {
          sentence: 'Auf dem Balkon wird es kühl, also legt sie sich eine Decke über.',
          pieces: ['legt', 'über'],
          gloss: '陽台變涼了，所以她把一條毛毯披在身上。',
        },
        {
          sentence: 'Er hat dem schlafenden Kind leise eine warme Jacke übergelegt.',
          pieces: ['übergelegt'],
          gloss: '他輕輕把一件暖和的外套蓋在睡著的孩子身上。',
        },
      ],
      insep: [
        {
          sentence: 'Ich überlege noch, ob ich den Kurs im Herbst belegen soll.',
          pieces: ['überlege'],
          gloss: '我還在考慮秋天要不要選這門課。',
        },
        {
          sentence: 'Wir haben uns diesen Schritt sehr gründlich überlegt.',
          pieces: ['überlegt'],
          gloss: '我們非常仔細地考慮過這一步。',
        },
      ],
    },
    note: '字面「把毯子或外套蓋上去」是可分（ÜBERlegen），抽象「在腦中反覆思量」是不可分（überLEGen）。',
  },
  {
    id: 'umstellen',
    sep: v('umstellen', 'um|stellen', 'stell', '重新擺放、調整切換', {
      en: 'rearrange / switch over',
      level: 'B2',
    }),
    insep: v('umstellen', 'um+stellen', 'stell', '包圍、團團圍住', {
      en: 'surround / cordon off',
      level: 'B2',
    }),
    stressSep: 'UMstellen',
    stressInsep: 'umSTELLen',
    p2Sep: 'umgestellt',
    p2Insep: 'umstellt',
    examples: {
      sep: [
        {
          sentence: 'Im Frühjahr stellen wir im Wohnzimmer gern die Möbel um.',
          pieces: ['stellen', 'um'],
          gloss: '春天時我們喜歡把客廳的家具重新擺放一下。',
        },
        {
          sentence: 'Der Betrieb hat seine gesamte Produktion auf Ökostrom umgestellt.',
          pieces: ['umgestellt'],
          gloss: '這家企業已把全部生產線改用綠電。',
        },
      ],
      insep: [
        {
          sentence: 'Die Polizei umstellt das Gebäude, um den Fluchtweg zu blockieren.',
          pieces: ['umstellt'],
          gloss: '警方包圍這棟建築，封鎖逃跑路線。',
        },
        {
          sentence: 'Einsatzkräfte haben das gesamte Viertel innerhalb weniger Minuten umstellt.',
          pieces: ['umstellt'],
          gloss: '警力在幾分鐘內就包圍了整個街區。',
        },
      ],
    },
    note: '同樣符合 um- 的典型分工：可分是「換位置／轉型」（UMstellen），不可分是「從四周圍起來」（umSTELLen）。',
  },
  {
    id: 'durchbrechen',
    sep: v('durchbrechen', 'durch|brechen', 'brech', '折成兩半、斷裂、塌陷', {
      aux: 'haben/sein',
      en: 'break in two / snap through',
      level: 'B2',
    }),
    insep: v('durchbrechen', 'durch+brechen', 'brech', '突破、打破（封鎖、沉默、紀錄）', {
      en: 'break through (a barrier / silence)',
      level: 'B2',
    }),
    stressSep: 'DURCHbrechen',
    stressInsep: 'durchBRECHen',
    p2Sep: 'durchgebrochen',
    p2Insep: 'durchbrochen',
    examples: {
      sep: [
        {
          sentence: 'Sie bricht die Tafel Schokolade in der Mitte durch und teilt sie.',
          pieces: ['bricht', 'durch'],
          gloss: '她把巧克力板從中間掰成兩半拿來分。',
        },
        {
          sentence: 'Unter dem schweren Schnee ist der morsche Ast durchgebrochen.',
          pieces: ['durchgebrochen'],
          gloss: '在厚重的積雪下，那根枯枝整個斷裂了。',
        },
      ],
      insep: [
        {
          sentence: 'Nach langem Zögern durchbricht endlich jemand das peinliche Schweigen.',
          pieces: ['durchbricht'],
          gloss: '猶豫許久後，終於有人打破了尷尬的沉默。',
        },
        {
          sentence: 'Die Sonnenstrahlen haben am Nachmittag die dichte Wolkendecke durchbrochen.',
          pieces: ['durchbrochen'],
          gloss: '下午陽光穿透了厚重的雲層。',
        },
      ],
    },
    note: '實體「掰斷、折成兩截」是可分（DURCHbrechen，及物用 haben、不及物自己斷裂用 sein）；「突破障礙、打破沉默」則是不可分（durchBRECHen，用 haben）。',
  },
  {
    id: 'uebergehen',
    sep: v('übergehen', 'über|gehen', 'geh', '轉入、過渡到（下一個主題或狀態）', {
      gov: 'zu +Dat',
      aux: 'sein',
      en: 'move on to / transition into',
      level: 'B2',
    }),
    insep: v('übergehen', 'über+gehen', 'geh', '忽略、略過、無視（人或細節）', {
      gov: '+Akk',
      aux: 'haben',
      en: 'pass over / ignore',
      level: 'B2',
    }),
    stressSep: 'ÜBERgehen',
    stressInsep: 'überGEHen',
    p2Sep: 'übergegangen',
    p2Insep: 'übergangen',
    examples: {
      sep: [
        {
          sentence: 'Nach der kurzen Begrüßung geht die Leiterin direkt zum nächsten Tagesordnungspunkt über.',
          pieces: ['geht', 'über'],
          gloss: '簡短致詞後，主持人直接進入下一個議程。',
        },
        {
          sentence: 'Der leichte Regen ist am späten Abend in Schneeregen übergegangen.',
          pieces: ['übergegangen'],
          gloss: '細雨在深夜轉成了雨夾雪。',
        },
      ],
      insep: [
        {
          sentence: 'Bei der Besprechung übergeht der Chef wiederholt die Einwände des Teams.',
          pieces: ['übergeht'],
          gloss: '開會時主管一再無視團隊提出的異議。',
        },
        {
          sentence: 'Die Rednerin hat diesen wichtigen Kritikpunkt völlig übergangen.',
          pieces: ['übergangen'],
          gloss: '講者把這個重要的批評點完全略過不提。',
        },
      ],
    },
    note: '兩邊助動詞不同：可分 ÜBERgehen 表示「轉入下一階段」，用 sein；不可分 überGEHen 表示「略過、忽視某人或某事」，直接接 Akkusativ、用 haben。',
  },
  {
    id: 'ueberziehen',
    sep: v('überziehen', 'über|ziehen', 'zieh', '套上（外套、毛衣）', {
      en: 'put on over',
      level: 'B2',
    }),
    insep: v('überziehen', 'über+ziehen', 'zieh', '透支（帳戶）、超時、覆蓋一層', {
      en: 'overdraw / run over time / coat',
      level: 'B2',
    }),
    stressSep: 'ÜBERziehen',
    stressInsep: 'überZIEHen',
    p2Sep: 'übergezogen',
    p2Insep: 'überzogen',
    examples: {
      sep: [
        {
          sentence: 'Zieh dir besser noch einen Pullover über, draußen weht ein kalter Wind.',
          pieces: ['Zieh', 'über'],
          gloss: '你最好再套一件毛衣，外面風很冷。',
        },
        {
          sentence: 'Vor dem Spaziergang hat er sich rasch eine Regenjacke übergezogen.',
          pieces: ['übergezogen'],
          gloss: '散步前他迅速套上了一件雨衣。',
        },
      ],
      insep: [
        {
          sentence: 'Die Sendung überzieht heute wieder um zehn Minuten.',
          pieces: ['überzieht'],
          gloss: '這個節目今天又超時十分鐘了。',
        },
        {
          sentence: 'Durch die unerwartete Reparatur hat sie ihr Konto überzogen.',
          pieces: ['überzogen'],
          gloss: '因為意料之外的維修費，她的帳戶透支了。',
        },
      ],
    },
    note: '具體把衣服「套在外面」是可分（ÜBERziehen）；抽象「超出額度或時間（透支、超時）」是不可分（überZIEHen）。',
  },
  {
    id: 'unterstellen',
    sep: v('unterstellen', 'unter|stellen', 'stell', '放到下面遮蔽、寄放（反身：躲雨）', {
      en: 'store under / take shelter',
      level: 'B2',
    }),
    insep: v('unterstellen', 'unter+stellen', 'stell', '臆測、無端指控；隸屬管轄', {
      gov: '+Dat +Akk',
      en: 'insinuate / impute / subordinate',
      level: 'B2',
    }),
    stressSep: 'UNTERstellen',
    stressInsep: 'unterSTELLen',
    p2Sep: 'untergestellt',
    p2Insep: 'unterstellt',
    examples: {
      sep: [
        {
          sentence: 'Im Winter stellen viele Nachbarn ihre Fahrräder im trockenen Keller unter.',
          pieces: ['stellen', 'unter'],
          gloss: '冬天時很多鄰居會把腳踏車寄放在乾燥的地下室。',
        },
        {
          sentence: 'Als der Platzregen begann, haben wir uns im Hauseingang untergestellt.',
          pieces: ['untergestellt'],
          gloss: '傾盆大雨開始時，我們在建物門口躲雨。',
        },
      ],
      insep: [
        {
          sentence: 'Ich unterstelle dir keine böse Absicht, aber die Formulierung war missverständlich.',
          pieces: ['unterstelle'],
          gloss: '我沒有說你懷有惡意，但那個措辭確實容易讓人誤會。',
        },
        {
          sentence: 'Die Opposition hat dem Minister mangelnde Transparenz unterstellt.',
          pieces: ['unterstellt'],
          gloss: '反對黨指控這位部長缺乏透明度。',
        },
      ],
    },
    note: '具體「把物品放進遮蔽處／自己躲到屋簷下」是可分（UNTERstellen）；抽象「把某種動機套在別人頭上（臆測、指控）」是不可分（unterSTELLen）。',
  },
  {
    id: 'umschreiben',
    sep: v('umschreiben', 'um|schreiben', 'schreib', '改寫、重寫；辦理過戶', {
      en: 'rewrite / transfer ownership',
      level: 'B2',
    }),
    insep: v('umschreiben', 'um+schreiben', 'schreib', '用別的話描述、委婉說明', {
      en: 'paraphrase / describe indirectly',
      level: 'B2',
    }),
    stressSep: 'UMschreiben',
    stressInsep: 'umSCHREIBen',
    p2Sep: 'umgeschrieben',
    p2Insep: 'umschrieben',
    examples: {
      sep: [
        {
          sentence: 'Für die neue Auflage schreibt die Autorin das letzte Kapitel komplett um.',
          pieces: ['schreibt', 'um'],
          gloss: '為了新版，作者把最後一章整個重寫。',
        },
        {
          sentence: 'Nach dem Kauf haben wir das Auto sofort auf meinen Namen umgeschrieben.',
          pieces: ['umgeschrieben'],
          gloss: '買車後我們立刻把車子過戶到我的名下。',
        },
      ],
      insep: [
        {
          sentence: 'Wenn dir ein Fachwort nicht einfällt, umschreibst du den Begriff am besten einfach.',
          pieces: ['umschreibst'],
          gloss: '如果一時想不起專業術語，最好直接用簡單的話換句話說。',
        },
        {
          sentence: 'Er hat das heikle Problem in seinem Bericht sehr vorsichtig umschrieben.',
          pieces: ['umschrieben'],
          gloss: '他在報告裡非常謹慎地委婉描述了這個棘手的問題。',
        },
      ],
    },
    note: 'UMschreiben 是把原本的文字或登記「改成別的」（改寫、過戶）；umSCHREIBen 則是「繞著一個概念講」（換句話說、委婉形容），正是 B2 口試必備技巧。',
  },
  {
    id: 'uebertreten',
    sep: v('übertreten', 'über|treten', 'tret', '踩線犯規；溢出河岸；轉投（政黨、宗教）', {
      aux: 'sein',
      en: 'step over the line / overflow / convert',
      level: 'B2',
    }),
    insep: v('übertreten', 'über+treten', 'tret', '違反（法律、規定、禁令）', {
      aux: 'haben',
      en: 'violate / break (a rule or law)',
      level: 'B2',
    }),
    stressSep: 'ÜBERtreten',
    stressInsep: 'überTRETen',
    p2Sep: 'übergetreten',
    p2Insep: 'übertreten',
    examples: {
      sep: [
        {
          sentence: 'Beim Weitsprung tritt der Athlet knapp über, sodass der Versuch ungültig ist.',
          pieces: ['tritt', 'über'],
          gloss: '跳遠時選手稍微踩線了，所以這次試跳不算。',
        },
        {
          sentence: 'Nach tagelangem Dauerregen ist der Fluss an mehreren Stellen übergetreten.',
          pieces: ['übergetreten'],
          gloss: '連日大雨後，河水在好幾處漫出河岸。',
        },
      ],
      insep: [
        {
          sentence: 'Wer die Geschwindigkeitsbegrenzung übertritt, muss mit einem Bußgeld rechnen.',
          pieces: ['übertritt'],
          gloss: '違反速限規定的人必須做好被罰款的心理準備。',
        },
        {
          sentence: 'Der Fahrer hat eine klare Sicherheitsvorschrift übertreten.',
          pieces: ['übertreten'],
          gloss: '這位駕駛違反了一項明確的安全規定。',
        },
      ],
    },
    note: '字面「跨過界線／漫出河岸」是可分（ÜBERtreten，助動詞用 sein）；抽象「觸犯法規」是不可分（überTRETen，助動詞用 haben）。',
  },
  {
    id: 'durchlaufen',
    sep: v('durchlaufen', 'durch|laufen', 'lauf', '流過去、穿過；不休息持續跑完', {
      aux: 'sein',
      en: 'run through / pass through continuously',
      level: 'B2',
    }),
    insep: v('durchlaufen', 'durch+laufen', 'lauf', '經歷、走完（流程、培訓、階段）', {
      aux: 'haben',
      en: 'go through (a process / training)',
      level: 'B2',
    }),
    stressSep: 'DURCHlaufen',
    stressInsep: 'durchLAUFen',
    p2Sep: 'durchgelaufen',
    p2Insep: 'durchlaufen',
    examples: {
      sep: [
        {
          sentence: 'Der Filter ist verstopft, deshalb läuft das Wasser nur sehr langsam durch.',
          pieces: ['läuft', 'durch'],
          gloss: '濾網塞住了，所以水流過去非常慢。',
        },
        {
          sentence: 'Trotz der Steigung ist sie den gesamten Marathon ohne Pause durchgelaufen.',
          pieces: ['durchgelaufen'],
          gloss: '儘管有上坡，她還是一口氣跑完了整場馬拉松。',
        },
      ],
      insep: [
        {
          sentence: 'Jeder Antrag durchläuft vor der Bewilligung drei verschiedene Prüfstellen.',
          pieces: ['durchläuft'],
          gloss: '每份申請在核准前都要經過三個不同的審核單位。',
        },
        {
          sentence: 'Alle neuen Mitarbeitenden haben eine vierwöchige Einarbeitung durchlaufen.',
          pieces: ['durchlaufen'],
          gloss: '所有新進員工都經歷了為期四週的職前培訓。',
        },
      ],
    },
    note: 'DURCHlaufen 表具體「液體流穿、人不停地跑過去」，助動詞用 sein；durchLAUFen 表抽象「完成一整套流程或階段」，接 Akkusativ、助動詞用 haben。',
  },
  {
    id: 'durchfahren',
    sep: v('durchfahren', 'durch|fahren', 'fahr', '不停靠直達開過、開穿過去', {
      aux: 'sein',
      en: 'drive straight through without stopping',
      level: 'B2',
    }),
    insep: v('durchfahren', 'durch+fahren', 'fahr', '駛遍、穿越（整個地區）；突然掠過（念頭）', {
      aux: 'haben',
      en: 'travel across / flash through (a thought)',
      level: 'B2',
    }),
    stressSep: 'DURCHfahren',
    stressInsep: 'durchFAHRen',
    p2Sep: 'durchgefahren',
    p2Insep: 'durchfahren',
    examples: {
      sep: [
        {
          sentence: 'Der Schnellzug hält an diesem kleinen Bahnhof nicht, sondern fährt direkt durch.',
          pieces: ['fährt', 'durch'],
          gloss: '特快車不停靠這座小站，而是直接開過去。',
        },
        {
          sentence: 'Wir sind nachts ohne längere Pause bis nach München durchgefahren.',
          pieces: ['durchgefahren'],
          gloss: '我們晚上沒有長時間休息，一路開到慕尼黑。',
        },
      ],
      insep: [
        {
          sentence: 'Ein plötzlicher Gedanke durchfährt sie mitten in der Nacht.',
          pieces: ['durchfährt'],
          gloss: '半夜裡一個念頭突然閃過她腦海。',
        },
        {
          sentence: 'Der Radfahrer hat im Sommer das ganze Alpengebiet durchfahren.',
          pieces: ['durchfahren'],
          gloss: '這位單車騎士夏天騎行穿越了整個阿爾卑斯地區。',
        },
      ],
    },
    note: '火車過站不停、開車一路直達是可分 DURCHfahren（用 sein）；「走遍整個區域」或抽象「念頭突然掠過」是不可分 durchFAHRen（用 haben）。',
  },
  {
    id: 'durchsetzen',
    sep: v('durchsetzen', 'durch|setzen', 'setz', '貫徹、推行（反身 sich：勝出、站穩）', {
      en: 'enforce / push through (sich: prevail)',
      level: 'B2',
    }),
    insep: v('durchsetzen', 'durch+setzen', 'setz', '使…夾雜、滲透著（常用 mit +Dat）', {
      en: 'intersperse / permeate with',
      level: 'C1',
    }),
    stressSep: 'DURCHsetzen',
    stressInsep: 'durchSETZen',
    p2Sep: 'durchgesetzt',
    p2Insep: 'durchsetzt',
    examples: {
      sep: [
        {
          sentence: 'Gegen großen Widerstand setzt der Verein endlich seine Reformvorschläge durch.',
          pieces: ['setzt', 'durch'],
          gloss: '面對強大阻力，協會終於貫徹了他們的改革提案。',
        },
        {
          sentence: 'Am Ende hat sich die praktischere Lösung bei allen durchgesetzt.',
          pieces: ['durchgesetzt'],
          gloss: '最後比較務實的方案獲得了大家採納。',
        },
      ],
      insep: [
        {
          sentence: 'Die Rednerin durchsetzt ihren sachlichen Vortrag mit humorvollen Anekdoten.',
          pieces: ['durchsetzt'],
          gloss: '講者在務實的演講中穿插了幽默的軼事。',
        },
        {
          sentence: 'Feine Quarzadern haben das dunkle Gestein vollständig durchsetzt.',
          pieces: ['durchsetzt'],
          gloss: '細密的石英脈完全滲透在深色岩石之中。',
        },
      ],
    },
    note: '這組正好提醒我們「可分＝具體、不可分＝抽象」只是 ★★ 經驗法則：高頻的 DURCHsetzen「貫徹、勝出」其實是抽象意思，卻是可分動詞。',
  },
];

export const ONLY_ONE: OnlyOneGroup[] = [
  {
    prefix: 'über',
    words: [
      v('übernehmen', 'über+nehmen', 'nehm', '接管、承擔', { en: 'take over', level: 'B1' }),
      v('überzeugen', 'über+zeugen', 'zeug', '說服', { en: 'convince', level: 'B1' }),
      v('überprüfen', 'über+prüfen', 'prüf', '檢查、核實', { en: 'check / verify', level: 'B2' }),
      v('überkochen', 'über|kochen', 'koch', '煮沸溢出', { aux: 'sein', en: 'boil over', level: 'B2' }),
    ],
  },
  {
    prefix: 'um',
    words: [
      v('umsteigen', 'um|steigen', 'steig', '轉車、轉機', { aux: 'sein', en: 'transfer / change', level: 'B1' }),
      v('umtauschen', 'um|tauschen', 'tausch', '退換貨、兌換', { en: 'exchange', level: 'B1' }),
      v('umfallen', 'um|fallen', 'fall', '倒下、摔倒', { aux: 'sein', en: 'fall over', level: 'B1' }),
      v('umarmen', 'um+armen', 'arm', '擁抱', { en: 'hug / embrace', level: 'B1' }),
      v('umgeben', 'um+geben', 'geb', '包圍、圍繞', { en: 'surround', level: 'B2' }),
    ],
  },
  {
    prefix: 'unter',
    words: [
      v('unterschreiben', 'unter+schreiben', 'schreib', '簽名', { en: 'sign', level: 'B1' }),
      v('unterstützen', 'unter+stützen', 'stütz', '支持、協助', { en: 'support', level: 'B1' }),
      v('unterscheiden', 'unter+scheiden', 'scheid', '區分、辨別', { en: 'distinguish', level: 'B2' }),
      v('unterrichten', 'unter+richten', 'richt', '授課、教書', { en: 'teach', level: 'B1' }),
      v('untergehen', 'unter|gehen', 'geh', '沉沒、下山', { aux: 'sein', en: 'sink / set (sun)', level: 'B2' }),
      v('unterbringen', 'unter|bringen', 'bring', '安置、容納', { en: 'accommodate', level: 'B2' }),
    ],
  },
  {
    prefix: 'durch',
    words: [
      v('durchführen', 'durch|führen', 'führ', '執行、舉辦', { en: 'carry out / conduct', level: 'B2' }),
      v('durchlesen', 'durch|lesen', 'les', '從頭讀完', { en: 'read through', level: 'B1' }),
      v('durchsuchen', 'durch+suchen', 'such', '搜查、仔細搜尋', { en: 'search through', level: 'B2' }),
      v('durchqueren', 'durch+queren', 'quer', '橫越、穿越', { en: 'cross / traverse', level: 'B2' }),
    ],
  },
  {
    prefix: 'wieder',
    words: [
      v('wiederkommen', 'wieder|kommen', 'komm', '再來、回來', { aux: 'sein', en: 'come back / return', level: 'B1' }),
      v('wiedersehen', 'wieder|sehen', 'seh', '重逢、再見', { en: 'see again', level: 'B1' }),
      v('wiederfinden', 'wieder|finden', 'find', '重新找回', { en: 'find again', level: 'B2' }),
      v('wiedergeben', 'wieder|geben', 'geb', '歸還、轉述、重現', { en: 'reproduce / retell / return', level: 'B2' }),
    ],
  },
  {
    prefix: 'wider',
    words: [
      v('widersprechen', 'wider+sprechen', 'sprech', '反駁、矛盾', { gov: '+Dat', en: 'contradict', level: 'B2' }),
      v('widerstehen', 'wider+stehen', 'steh', '抵抗、抗拒', { gov: '+Dat', en: 'resist', level: 'B2' }),
      v('widerlegen', 'wider+legen', 'leg', '反駁、推翻論點', { en: 'refute', level: 'C1' }),
      v('widerspiegeln', 'wider|spiegeln', 'spiegel', '反映、映照', { en: 'reflect', level: 'B2' }),
    ],
  },
  {
    prefix: 'hinter',
    words: [
      v('hinterlassen', 'hinter+lassen', 'lass', '留下、遺留', { en: 'leave behind', level: 'B2' }),
      v('hinterfragen', 'hinter+fragen', 'frag', '質疑、追問', { en: 'question critically', level: 'B2' }),
      v('hintergehen', 'hinter+gehen', 'geh', '欺騙、背叛', { aux: 'haben', en: 'deceive / double-cross', level: 'C1' }),
    ],
  },
  {
    prefix: 'voll',
    words: [
      v('vollenden', 'voll+enden', 'end', '完成、使臻於完美', { en: 'complete / perfect', level: 'C1' }),
      v('vollziehen', 'voll+ziehen', 'zieh', '執行、實現', { en: 'carry out / execute', level: 'C1' }),
      v('vollbringen', 'voll+bringen', 'bring', '完成、創下', { en: 'accomplish', level: 'C1' }),
      v('volltanken', 'voll|tanken', 'tank', '加滿油', { en: 'fill up (tank)', level: 'B2' }),
    ],
  },
];
