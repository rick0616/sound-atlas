/**
 * English inside German (DenglischTopic.tsx): how English verbs take German
 * endings, how English nouns get a gender, words that only look English, phrases
 * copied from English word for word, and office talk with its plain German twin.
 * Forms and genders are checked against public/data/de-dict.tsv where it has them.
 */
import type { Gender } from '../lexicon';

export interface DengVerb {
  inf: string;
  /** er/sie/es */
  pres3: string;
  p2: string;
  /** Another past participle that is just as current. */
  p2b?: string;
  zh: string;
  /** The German verb that says the same. */
  de: string;
  /** Which of VERB_RULES it shows. */
  rule: 'plain' | 'e' | 'noge' | 'up' | 'er';
  /** Wrong participles for the quiz. */
  wrong: [string, string];
  ex: { de: string; zh: string };
  note?: string;
}

export const VERB_RULES: Record<DengVerb['rule'], { title: string; desc: string }> = {
  plain: { title: '一般：ge-…-t', desc: '英文動詞 ＋ -en，全部照弱變化走：checken – er checkt – gecheckt。詞幹以 t、d 結尾時中間多一個 e：posten – postet – gepostet。' },
  e: { title: '英文字尾的 -e 拿掉', desc: 'like 變成 liken，詞幹是 lik-：er likt, gelikt。geliked 這種英文拼法很常見，字典也收，但照德文規則寫最保險。' },
  noge: { title: '重音不在第一音節：不加 ge-', desc: '和 studieren – studiert、verstehen – verstanden 同一個道理：designen – designt、recyceln – recycelt。' },
  up: { title: 'down-、up- 開頭：兩種都有人用', desc: 'gedownloadet（當成一個字）和 downgeloadet（當成可分動詞）都對。嫌麻煩就說德文：heruntergeladen、口語 runtergeladen。' },
  er: { title: '-le、-er 結尾：變成 -eln、-ern', desc: 'google → googeln、cancel → canceln、sponsor → sponsern，變化和 sammeln、ändern 一樣：er googelt, gegoogelt。' },
};

const v = (
  inf: string, pres3: string, p2: string, rule: DengVerb['rule'], zh: string, de: string, wrong: [string, string], ex: string, exZh: string,
  more: Pick<DengVerb, 'note' | 'p2b'> = {},
): DengVerb => ({ inf, pres3, p2, rule, zh, de, wrong, ex: { de: ex, zh: exZh }, ...more });

export const DENG_VERBS: DengVerb[] = [
  v('checken', 'checkt', 'gecheckt', 'plain', '查看；搞懂', 'nachsehen; verstehen', ['checkt', 'gechecken'], 'Ich hab das immer noch nicht gecheckt.', '我到現在還沒搞懂。'),
  v('chillen', 'chillt', 'gechillt', 'plain', '放鬆、耍廢', 'sich entspannen', ['chillt', 'gechillen'], 'Wir haben den ganzen Tag am See gechillt.', '我們整天在湖邊放空。'),
  v('posten', 'postet', 'gepostet', 'plain', '發文', 'veröffentlichen', ['gepostt', 'postet'], 'Er postet jeden Tag sein Mittagessen.', '他每天發午餐的照片。'),
  v('streamen', 'streamt', 'gestreamt', 'plain', '線上看、直播', 'im Internet ansehen, übertragen', ['streamt', 'gestreamen'], 'Wir haben die ganze Staffel gestreamt.', '我們把整季都線上看完了。'),
  v('chatten', 'chattet', 'gechattet', 'plain', '傳訊息聊天', 'sich schreiben', ['gechatt', 'chattet'], 'Sie hat bis Mitternacht mit ihm gechattet.', '她跟他傳訊息聊到半夜。'),
  v('shoppen', 'shoppt', 'geshoppt', 'plain', '逛街買東西', 'einkaufen', ['geshoppen', 'shoppt'], 'Am Samstag gehen wir shoppen.', '星期六我們去逛街。', { note: 'einkaufen 是買菜買日用品，shoppen 是逛街買喜歡的東西。' }),
  v('joggen', 'joggt', 'gejoggt', 'plain', '慢跑', 'laufen', ['joggt', 'gejoggen'], 'Ich bin heute früh schon gejoggt.', '我今天一早已經去慢跑過了。', { note: '跑到某處用 sein；haben 也聽得到。' }),
  v('scannen', 'scannt', 'gescannt', 'plain', '掃描', 'einlesen', ['scannt', 'gescannen'], 'Hast du die Rechnung schon gescannt?', '你掃描帳單了嗎？'),
  v('mobben', 'mobbt', 'gemobbt', 'plain', '霸凌', 'schikanieren', ['mobbt', 'gemobben'], 'In der Schule wurde er gemobbt.', '他在學校被霸凌。', { note: '英文說 bully；mob 是「圍攻」。' }),
  v('ghosten', 'ghostet', 'geghostet', 'plain', '已讀不回、突然消失', 'sich nicht mehr melden', ['ghostet', 'geghosten'], 'Nach dem dritten Date hat er mich geghostet.', '第三次約會後他就人間蒸發了。'),
  v('liken', 'likt', 'gelikt', 'e', '按讚', 'auf „Gefällt mir“ klicken', ['liket', 'geliket'], 'Meine Mutter likt alle meine Fotos.', '我媽每張照片都按讚。', { p2b: 'geliked' }),
  v('managen', 'managt', 'gemanagt', 'e', '管理、搞定', 'leiten; organisieren', ['managet', 'gemanaget'], 'Sie managt den ganzen Umzug allein.', '搬家的事全由她一個人打理。', { p2b: 'gemanaged' }),
  v('timen', 'timt', 'getimt', 'e', '抓時間點', 'zeitlich abstimmen', ['timet', 'getimet'], 'Das hast du perfekt getimt.', '你時間抓得真準。', { p2b: 'getimed' }),
  v('faken', 'fakt', 'gefakt', 'e', '造假', 'fälschen, vortäuschen', ['faket', 'gefaket'], 'Das Foto ist doch gefakt!', '那張照片根本是假的！', { p2b: 'gefaked' }),
  v('designen', 'designt', 'designt', 'noge', '設計', 'entwerfen, gestalten', ['gedesignt', 'gedesignen'], 'Wer hat das Logo designt?', '這個標誌是誰設計的？'),
  v('recyceln', 'recycelt', 'recycelt', 'noge', '回收', 'wiederverwerten', ['gerecycelt', 'gerecyclet'], 'Die Flaschen werden recycelt.', '瓶子會被回收。'),
  v('interviewen', 'interviewt', 'interviewt', 'noge', '採訪', 'befragen', ['geinterviewt', 'geinterviewen'], 'Sie hat schon viele Politiker interviewt.', '她採訪過很多政治人物。'),
  v('downloaden', 'downloadet', 'gedownloadet', 'up', '下載', 'herunterladen', ['downloadet', 'gedownload'], 'Du musst die App erst downloaden.', '你要先下載那個 app。', { p2b: 'downgeloadet' }),
  v('uploaden', 'uploadet', 'geuploadet', 'up', '上傳', 'hochladen', ['uploadet', 'geupload'], 'Kannst du die Fotos uploaden?', '你可以把照片上傳嗎？', { p2b: 'upgeloadet' }),
  v('updaten', 'updatet', 'geupdatet', 'plain', '更新', 'aktualisieren', ['updatet', 'geupdate'], 'Ich muss mein Handy mal wieder updaten.', '我的手機又該更新了。', { p2b: 'geupdated' }),
  v('googeln', 'googelt', 'gegoogelt', 'er', '上網查', 'im Internet suchen', ['gegooglet', 'googelt'], 'Hast du das schon gegoogelt?', '你上網查過了嗎？'),
  v('canceln', 'cancelt', 'gecancelt', 'er', '取消', 'absagen, stornieren', ['gecancelen', 'cancelt'], 'Der Flug wurde gecancelt.', '班機取消了。'),
  v('sponsern', 'sponsert', 'gesponsert', 'er', '贊助', 'finanziell unterstützen', ['gesponsort', 'sponsert'], 'Die Bank sponsert den Verein.', '那家銀行贊助這個球隊。'),
];

export interface DengNoun {
  text: string;
  genders: Gender[];
  /** Whole form; '' when it has none. */
  plural: string;
  zh: string;
  group: string;
  /** Why this gender. */
  why: string;
}

export const NOUN_GROUPS: { id: string; title: string; rule: string }[] = [
  { id: 'ing', title: '-ing → das', rule: '動詞當名詞在德文是 das（das Essen），-ing 也一樣。例外：der Pudding、der Smoking（不是「正在做」的意思）。' },
  { id: 'er', title: '-er → der', rule: '和德文的 -er 一樣是陽性，複數也一樣不加 -s：die Computer，第三格 den Computern。例外：das Poster、das Cover。' },
  { id: 'twin', title: '跟著德文同義詞的性', rule: '最好用的一招：先想德文怎麼說，再借它的性。die Nachricht → die Mail。' },
  { id: 'short', title: '短的單音節字 → 多半 der', rule: '由動詞縮成的短字多是陽性，像德文的 der Lauf、der Schlag。' },
  { id: 'end', title: '-ity、-ion、-y（抽象）→ die', rule: '對應德文的 -ität、-ion，都是陰性。' },
  { id: 'both', title: '兩種都有人說', rule: '還沒定下來的字。選一個，前後一致就好。' },
];

const n = (group: string, genders: string, text: string, plural: string, zh: string, why: string): DengNoun => ({
  group, genders: genders.split('/') as Gender[], text, plural, zh, why,
});

export const DENG_NOUNS: DengNoun[] = [
  n('ing', 'n', 'Meeting', 'Meetings', '會議', '-ing → das'),
  n('ing', 'n', 'Training', 'Trainings', '訓練', '-ing → das'),
  n('ing', 'n', 'Casting', 'Castings', '試鏡', '-ing → das'),
  n('ing', 'n', 'Mobbing', '', '霸凌', '-ing → das'),
  n('ing', 'm', 'Pudding', 'Puddings', '布丁', '例外：不是動作'),
  n('ing', 'm', 'Smoking', 'Smokings', '晚禮服', '例外：是 der Anzug 的一種'),
  n('er', 'm', 'Computer', 'Computer', '電腦', '-er → der，複數不變'),
  n('er', 'm', 'Beamer', 'Beamer', '投影機', '-er → der，複數不變'),
  n('er', 'm', 'Discounter', 'Discounter', '廉價超市', '-er → der，複數不變'),
  n('er', 'm', 'Pullover', 'Pullover', '毛衣', '-er → der，複數不變'),
  n('twin', 'f', 'App', 'Apps', '應用程式', 'die Anwendung'),
  n('twin', 'f', 'Deadline', 'Deadlines', '截止期限', 'die Frist'),
  n('twin', 'f', 'Cloud', 'Clouds', '雲端', 'die Wolke'),
  n('twin', 'f', 'Website', 'Websites', '網站', 'die Seite'),
  n('twin', 'f', 'Story', 'Storys', '故事', 'die Geschichte'),
  n('twin', 'f', 'Band', 'Bands', '樂團', 'die Gruppe'),
  n('twin', 'n', 'Handy', 'Handys', '手機', 'das Telefon'),
  n('twin', 'n', 'Smartphone', 'Smartphones', '智慧型手機', 'das Telefon'),
  n('twin', 'n', 'Team', 'Teams', '團隊', '例外：不跟 die Mannschaft。das Ticket、das Tablet 也是 das'),
  n('short', 'm', 'Job', 'Jobs', '工作、打工', '短字 → der（也是 der Beruf）'),
  n('short', 'm', 'Chat', 'Chats', '聊天室、訊息', '短字 → der'),
  n('short', 'm', 'Link', 'Links', '連結', '短字 → der'),
  n('short', 'm', 'Trend', 'Trends', '趨勢', '短字 → der'),
  n('short', 'm', 'Deal', 'Deals', '交易', '短字 → der'),
  n('short', 'm', 'Shop', 'Shops', '商店', '短字 → der（也是 der Laden）'),
  n('end', 'f', 'Community', 'Communitys', '社群', '-ity → die，和 die Universität 一樣'),
  n('end', 'f', 'Party', 'Partys', '派對', 'die Feier；複數 -ys，不是 -ies'),
  n('both', 'm/n', 'Blog', 'Blogs', '部落格', 'das 較正式，der 很常聽到'),
  n('both', 'm/n', 'Laptop', 'Laptops', '筆電', 'der 較常見'),
  n('both', 'm/n', 'Account', 'Accounts', '帳號', 'der 較常見（das Konto → 也有人說 das）'),
  n('both', 'n/m', 'Event', 'Events', '活動', 'das 較常見'),
  n('both', 'f/n', 'E-Mail', 'E-Mails', '電子郵件', '德國說 die；南德、奧地利、瑞士常說 das'),
];

/** Words that look English and are not, or mean something else there. */
export interface PseudoWord { de: string; zh: string; en: string; trap: string }

export const PSEUDO: PseudoWord[] = [
  { de: 'das Handy', zh: '手機', en: 'mobile phone, cell phone', trap: '英文 handy 是形容詞「好用的、順手的」' },
  { de: 'der Beamer', zh: '投影機', en: 'projector', trap: '英文 Beamer 是 BMW 的俗稱' },
  { de: 'das Homeoffice', zh: '在家工作', en: 'working from home', trap: '英國的 Home Office 是內政部' },
  { de: 'das Public Viewing', zh: '戶外看球賽轉播', en: 'public screening', trap: '在美國也可以指瞻仰遺容' },
  { de: 'das Shooting', zh: '拍照、拍片', en: 'photo shoot', trap: '英文 shooting 是槍擊' },
  { de: 'der Oldtimer', zh: '古董車', en: 'vintage car, classic car', trap: '英文 old-timer 是老人、老手' },
  { de: 'der Smoking', zh: '晚禮服', en: 'tuxedo, dinner jacket', trap: '英文 smoking 是抽菸' },
  { de: 'das Mobbing', zh: '（職場、學校）霸凌', en: 'bullying', trap: '英文 mobbing 很少用，多指圍攻' },
  { de: 'der Hometrainer', zh: '健身腳踏車', en: 'exercise bike', trap: '聽起來像「到府教練」' },
  { de: 'der Showmaster', zh: '電視節目主持人', en: 'host, presenter', trap: '英文不這樣說' },
  { de: 'der Slip', zh: '內褲', en: 'briefs, panties', trap: '英文 slip 是襯裙，或「滑倒」' },
  { de: 'der Pony', zh: '瀏海', en: 'fringe, bangs', trap: '小馬是 das Pony，性不同' },
  { de: 'der Flipper', zh: '彈珠台', en: 'pinball machine', trap: '英文 flipper 是鰭、蛙鞋，或彈珠台上的擋板' },
  { de: 'der Body', zh: '連身衣', en: 'bodysuit', trap: '不是「身體」：身體是 der Körper' },
  { de: 'die City', zh: '市中心', en: 'city centre, downtown', trap: '不是整座城市：城市是 die Stadt' },
  { de: 'die Mailbox', zh: '語音信箱', en: 'voicemail', trap: '不是信箱：信箱是 der Briefkasten' },
  { de: 'das Peeling', zh: '去角質', en: 'scrub', trap: '英文 peeling 是削皮、脫皮' },
  { de: 'das Happy End', zh: '圓滿結局', en: 'happy ending', trap: '英文要說 ending' },
];

export interface Calque {
  text: string;
  zh: string;
  /** The English it copies. */
  from: string;
  /** What German says without it. */
  better: string;
  /** ok: everyday, some still object; slang: among friends; avoid: a mistake in an exam or a letter. */
  verdict: 'ok' | 'slang' | 'avoid';
  note: string;
}

export const VERDICT: Record<Calque['verdict'], { label: string; cls: string }> = {
  ok: { label: '已經很普遍', cls: 'ok' },
  slang: { label: '只在朋友間說', cls: '' },
  avoid: { label: '寫作、考試避免', cls: 'warn' },
};

export const CALQUES: Calque[] = [
  { text: 'Das macht Sinn.', zh: '這很合理。', from: 'that makes sense', better: 'Das ergibt Sinn. / Das ist sinnvoll.', verdict: 'ok', note: '到處都聽得到，連新聞也有；講究的人仍會挑剔，寫作用 ergibt 最安全。' },
  { text: 'nicht wirklich', zh: '不太…、並沒有', from: 'not really', better: 'eigentlich nicht, nicht besonders', verdict: 'ok', note: '單獨回答 Nicht wirklich. 現在很自然。' },
  { text: 'einmal mehr', zh: '又一次', from: 'once more', better: 'wieder einmal, noch einmal', verdict: 'ok', note: '新聞很愛用，說話時說 mal wieder。' },
  { text: 'am Ende des Tages', zh: '說到底', from: 'at the end of the day', better: 'letztlich, letzten Endes, unterm Strich', verdict: 'ok', note: '主管和政治人物的口頭禪，很多人聽了煩。' },
  { text: 'etwas realisieren', zh: '意識到某事', from: 'to realize', better: 'etwas merken, begreifen', verdict: 'ok', note: '德文本來的意思是「實現」：ein Projekt realisieren。' },
  { text: 'Ich bin fein damit.', zh: '我覺得可以。', from: "I'm fine with that", better: 'Das ist für mich in Ordnung. / Passt für mich.', verdict: 'slang', note: '近年很流行，不少人覺得刺耳。' },
  { text: 'Hab einen guten Tag!', zh: '祝你有美好的一天！', from: 'have a good day', better: 'Schönen Tag noch!', verdict: 'slang', note: '聽得懂，但道地的說法是省略動詞的 Schönen Tag (noch)!' },
  { text: 'einen guten Job machen', zh: '做得很好', from: 'to do a good job', better: 'gute Arbeit leisten, etwas gut machen', verdict: 'ok', note: '新聞訪問、公司裡很常見。' },
  { text: 'in 2024', zh: '在 2024 年', from: 'in 2024', better: '2024 / im Jahr 2024', verdict: 'avoid', note: '德文年份前面不加 in：Ich bin 1998 geboren. 商業文件裡很常見，但考試算錯。' },
  { text: 'Ich erinnere das nicht.', zh: '我不記得那件事。', from: "I don't remember that", better: 'Ich erinnere mich nicht daran.', verdict: 'avoid', note: 'sich erinnern an ＋ Akkusativ。北部也有人不加 sich，但標準德文要加。' },
  { text: 'für drei Tage', zh: '（待）三天', from: 'for three days', better: 'drei Tage (lang)', verdict: 'avoid', note: '已經持續的時間不用 für：Ich war drei Tage in Rom. 事先計劃的期限可以：Ich fahre für drei Tage nach Rom.' },
  { text: 'Was ist falsch mit dir?', zh: '你怎麼了？你有什麼毛病？', from: "what's wrong with you?", better: 'Was ist los mit dir? / Was stimmt nicht mit dir?', verdict: 'avoid', note: '關心人用 Was ist los?；Was stimmt nicht mit dir? 是罵人。' },
];

/** Office talk and what it says in plain German. */
export interface OfficeLine { deng: string; de: string; zh: string }

export const OFFICE: OfficeLine[] = [
  { deng: 'Ich schick dir gleich das Update per Mail.', de: 'Ich schicke dir gleich den neuesten Stand per E-Mail.', zh: '我馬上把最新狀況用信寄給你。' },
  { deng: 'Können wir dazu kurz einen Call machen?', de: 'Können wir dazu kurz telefonieren?', zh: '這件事我們可以簡短通個電話嗎？' },
  { deng: 'Gib mir bitte bis morgen Feedback.', de: 'Gib mir bitte bis morgen Rückmeldung.', zh: '請明天前給我意見。' },
  { deng: 'Das Projekt ist gerade on hold.', de: 'Das Projekt liegt gerade auf Eis.', zh: '這個專案目前暫停。' },
  { deng: 'Das hat gerade keine Prio.', de: 'Das ist gerade nicht so wichtig.', zh: '這件事現在不急。' },
  { deng: 'Wer hat hier den Lead?', de: 'Wer ist hier zuständig?', zh: '這件事誰負責？' },
  { deng: 'Lass uns das offline besprechen.', de: 'Lass uns das nach der Besprechung klären.', zh: '這個我們會後再談。' },
  { deng: 'Das müssen wir noch mit dem Kunden alignen.', de: 'Das müssen wir noch mit dem Kunden abstimmen.', zh: '這個還要跟客戶對過。' },
  { deng: 'Ich brauche die Zahlen asap.', de: 'Ich brauche die Zahlen so schnell wie möglich.', zh: '我需要那些數字，越快越好。' },
  { deng: 'Ich forwarde dir die Mail.', de: 'Ich leite dir die E-Mail weiter.', zh: '我把信轉給你。' },
  { deng: 'Danke für den Input!', de: 'Danke für die Anregungen!', zh: '謝謝你的建議！' },
  { deng: 'Heute ist Casual Friday.', de: 'Heute darf man in Freizeitkleidung kommen.', zh: '今天可以穿便服上班。' },
];
