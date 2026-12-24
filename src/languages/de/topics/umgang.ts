/**
 * Spoken German for learners who can read the news but lose the thread at the
 * table (UmgangTopic.tsx): modal particles, little sounds, words that get
 * swallowed, and how news German is said in everyday speech. The replies are in
 * replies.ts. All examples are our own. Regional forms name their region.
 */
export interface Line { de: string; zh: string }

// ---------------------------------------------------------------- particles

/** The same sentence with one particle after the other: what each of them adds. */
export interface Contrast { title: string; zh: string; rows: { de: string; zh: string }[] }

export const CONTRASTS: Contrast[] = [
  {
    title: 'Komm!',
    zh: '叫人過來',
    rows: [
      { de: 'Komm!', zh: '來！（命令）' },
      { de: 'Komm mal!', zh: '來一下！（小事，一下就好）' },
      { de: 'Komm doch!', zh: '來嘛！（邀請、鼓勵）' },
      { de: 'Komm ruhig!', zh: '你儘管來（別客氣、沒關係）' },
      { de: 'Komm schon!', zh: '快點啦！拜託啦！（催）' },
      { de: 'Komm bloß nicht zu spät!', zh: '千萬別遲到！（警告）' },
    ],
  },
  {
    title: 'Das ist teuer.',
    zh: '評論價錢',
    rows: [
      { de: 'Das ist teuer.', zh: '這很貴。（只是說明）' },
      { de: 'Das ist ja teuer!', zh: '這麼貴！（剛發現，驚訝）' },
      { de: 'Das ist aber teuer!', zh: '還真貴耶！（跟預期不同）' },
      { de: 'Das ist doch teuer!', zh: '這明明就很貴！（反駁你說的便宜）' },
      { de: 'Das ist halt teuer.', zh: '就是貴啊，沒辦法。（認了）' },
      { de: 'Das ist schon teuer.', zh: '是滿貴的啦。（承認，但可能有「不過…」）' },
      { de: 'Das ist eh teuer.', zh: '反正本來就貴。' },
    ],
  },
  {
    title: 'Was machst du?',
    zh: '問問題',
    rows: [
      { de: 'Was machst du?', zh: '你在做什麼？（可能像盤問）' },
      { de: 'Was machst du denn?', zh: '你在做什麼呀？（好奇、友善；加重語氣時是「你在搞什麼！」）' },
      { de: 'Was machst du eigentlich?', zh: '對了，你是做什麼的？（換話題、突然想到）' },
      { de: 'Was machst du da bloß?', zh: '你到底在做什麼啊？（無奈、不解）' },
    ],
  },
];

export interface Particle {
  word: string;
  /** What it does, in a few characters. */
  feel: string;
  use: string;
  examples: Line[];
  note?: string;
}

export const PARTICLES: Particle[] = [
  {
    word: 'doch', feel: '你明明知道啊／嘛', use: '提醒對方一件他其實知道的事，或反駁；放在祈使句裡是鼓勵、邀請。',
    examples: [
      { de: 'Das hab ich dir doch gesagt!', zh: '我明明跟你說過了啊！' },
      { de: 'Setz dich doch!', zh: '坐嘛！' },
    ],
    note: '單獨一個 Doch! 是反駁對方的「不」：Du kommst nicht mit? – Doch!',
  },
  {
    word: 'mal', feel: '一下', use: '讓請求變輕：小事、很快。沒有 mal 的祈使句很像命令。',
    examples: [
      { de: 'Kannst du mal kurz herkommen?', zh: '你可以過來一下嗎？' },
      { de: 'Guck mal!', zh: '你看！' },
    ],
    note: '講快時聽起來只剩 [ma]。',
  },
  {
    word: 'ja', feel: '（驚訝）耶／你也知道', use: '敘述句中間的 ja 不是「是」。發現新事實時表示驚訝；講大家都知道的事時表示「你也知道」。',
    examples: [
      { de: 'Du bist ja schon da!', zh: '你已經到了耶！' },
      { de: 'Wir haben ja noch Zeit.', zh: '反正我們還有時間嘛。' },
    ],
    note: '重讀的 ja 是警告「千萬」：Vergiss das ja nicht!',
  },
  {
    word: 'halt', feel: '就是這樣，沒辦法', use: '事情改變不了，只好接受。',
    examples: [
      { de: 'Dann gehen wir halt zu Fuß.', zh: '那我們就走路吧。' },
      { de: 'So ist er halt.', zh: '他就是這種人。' },
    ],
    note: 'eben 意思一樣，稍微中性。halt 原本是南方說法，現在全國都聽得到。',
  },
  {
    word: 'eben', feel: '就是；剛剛', use: '當語氣詞時和 halt 一樣。當時間副詞是「剛才」，要看上下文。',
    examples: [
      { de: 'Das ist eben so.', zh: '事情就是這樣。' },
      { de: 'Er war eben noch hier.', zh: '他剛剛還在這裡。' },
    ],
  },
  {
    word: 'schon', feel: '是啦…／會的', use: '承認有道理（後面常接 aber），或安慰、催促。不只是「已經」。',
    examples: [
      { de: 'Ich mag ihn schon, aber er redet zu viel.', zh: '我是喜歡他啦，但他話太多了。' },
      { de: 'Das klappt schon!', zh: '會順利的啦！' },
    ],
  },
  {
    word: 'eh', feel: '反正、本來就', use: '等於 sowieso：不管怎樣都一樣。南德和奧地利特別常用，現在到處都聽得到。',
    examples: [
      { de: 'Ich muss eh in die Stadt.', zh: '我反正要進城。' },
      { de: 'Das bringt eh nichts.', zh: '反正也沒用。' },
    ],
  },
  {
    word: 'denn', feel: '呀、呢（只在問句）', use: '讓問題聽起來是好奇，不是審問。這裡不是「因為」。',
    examples: [
      { de: 'Wie heißt du denn?', zh: '你叫什麼名字呀？' },
      { de: 'Was ist denn hier los?', zh: '這裡怎麼了？' },
    ],
    note: "講快時縮成 'n：Was ist'n los?",
  },
  {
    word: 'eigentlich', feel: '對了；其實', use: '問句裡是「突然想到、順便問」；敘述句裡是「其實、原則上」，後面多半有個 aber。',
    examples: [
      { de: 'Wo wohnst du eigentlich?', zh: '對了，你住哪裡？' },
      { de: 'Eigentlich wollte ich früher gehen.', zh: '我其實本來想早點走。' },
    ],
  },
  {
    word: 'wohl', feel: '大概、應該是', use: '說話的人在猜。',
    examples: [
      { de: 'Er hat es wohl vergessen.', zh: '他大概忘了。' },
      { de: 'Du spinnst wohl!', zh: '你瘋了是不是！' },
    ],
  },
  {
    word: 'bloß / nur', feel: '到底；千萬', use: '問句裡是「到底」（無助、不解）；祈使句裡重讀，是警告「千萬」。',
    examples: [
      { de: 'Wo ist bloß mein Schlüssel?', zh: '我的鑰匙到底在哪裡？' },
      { de: 'Fass das bloß nicht an!', zh: '千萬別碰那個！' },
    ],
  },
  {
    word: 'ruhig', feel: '儘管、沒關係', use: '准許對方做某事，讓他安心。這裡不是「安靜」。',
    examples: [
      { de: 'Du kannst ruhig hierbleiben.', zh: '你儘管留在這裡，沒關係。' },
      { de: 'Frag ruhig!', zh: '儘管問！' },
    ],
  },
  {
    word: 'aber', feel: '還真是…耶', use: '跟預期不同時的驚嘆。這裡不是「但是」。',
    examples: [
      { de: 'Du bist aber groß geworden!', zh: '你長好大了耶！' },
      { de: 'Das ging aber schnell!', zh: '還真快耶！' },
    ],
  },
  {
    word: 'einfach', feel: '就…就好／就是', use: '「別想太多，做就對了」，或強調「就是」。',
    examples: [
      { de: 'Ruf ihn einfach an!', zh: '你就直接打給他啊！' },
      { de: 'Ich hab es einfach vergessen.', zh: '我就是忘了。' },
    ],
  },
  {
    word: 'vielleicht', feel: '真是夠…的！', use: '在驚嘆句裡是強調，不是「也許」：句子講得很重，尾音不上揚。',
    examples: [
      { de: 'Das war vielleicht ein Chaos!', zh: '那真是有夠亂的！' },
      { de: 'Du bist vielleicht lustig!', zh: '你還真好笑喔！（反話）' },
    ],
  },
];

/** Tiny words that carry a whole reaction, or none at all. */
export interface Sound { word: string; meaning: string; ex: Line }

export const SOUNDS: Sound[] = [
  { word: 'Na?', meaning: '嘿，怎樣？（打招呼；回一個 Na? 就行）', ex: { de: 'Na? Wie war der Urlaub?', zh: '嘿，假期怎麼樣？' } },
  { word: 'Tja', meaning: '唉，沒辦法、怎麼辦呢', ex: { de: 'Tja, das hättest du früher sagen müssen.', zh: '唉，那你應該早點說的。' } },
  { word: 'Boah', meaning: '哇（佩服或受不了）', ex: { de: 'Boah, ist das heiß hier!', zh: '哇，這裡好熱！' } },
  { word: 'Hä?', meaning: '蛤？（沒聽懂；很隨便）', ex: { de: 'Hä? Das versteh ich nicht.', zh: '蛤？我不懂。' } },
  { word: 'Nee / Nö', meaning: '不、沒有。Nö 帶點「我不要」', ex: { de: 'Nö, keine Lust.', zh: '不要，沒興趣。' } },
  { word: 'Jo / Joa', meaning: '嗯、好。Joa 比較保留：「還可以啦」', ex: { de: 'Joa, war ganz okay.', zh: '嗯，還可以啦。' } },
  { word: 'Ach', meaning: '啊、喔；也用來打發：「哎呀」', ex: { de: 'Ach, das macht doch nichts.', zh: '哎呀，沒關係啦。' } },
  { word: 'Aha', meaning: '喔、原來（語調平平時是「是喔…」）', ex: { de: 'Aha, daran lag es also.', zh: '喔，原來是這個原因。' } },
  { word: 'Oje', meaning: '哎呀、糟糕', ex: { de: 'Oje, das klingt nicht gut.', zh: '哎呀，聽起來不妙。' } },
  { word: 'Ähm', meaning: '呃（在想）', ex: { de: 'Ähm, Moment, wie war das?', zh: '呃，等等，是怎樣？' } },
  { word: 'Mensch', meaning: '天啊、唉唷（不是在叫「人」）', ex: { de: 'Mensch, pass doch auf!', zh: '唉唷，小心一點！' } },
  { word: '…, ne?', meaning: '對吧？（北部、西部）。南部說 gell?，柏林說 wa?', ex: { de: 'Du kommst auch, ne?', zh: '你也會來，對吧？' } },
  { word: '…, oder?', meaning: '對吧？是不是？（到處都說）', ex: { de: 'Das war lustig, oder?', zh: '很好玩，對吧？' } },
  { word: 'Alter / Digga', meaning: '老兄、兄弟（年輕人；也只是驚嘆）', ex: { de: 'Alter, was war das denn?', zh: '老兄，剛剛那是什麼啊？' } },
  { word: 'und er so: …', meaning: '然後他就說…（轉述，不用 sagen）', ex: { de: 'Und er so: „Keine Ahnung.“ Und ich so: „Echt jetzt?“', zh: '然後他就說「不知道」，我就說「真的假的？」' } },
];

// ---------------------------------------------------------------- swallowed

export interface Swallowed { full: string; said: string; note?: string }
export interface SwallowedGroup {
  id: string;
  title: string;
  rule: string;
  rows: Swallowed[];
  examples: { said: string; full: string; zh: string }[];
}

export const SWALLOWED: SwallowedGroup[] = [
  {
    id: 'du', title: '動詞 ＋ du 黏成一個字',
    rule: '-st 和 du 黏在一起，du 只剩一個 -e。很多人以為聽到了生字，其實是最普通的 hast du。',
    rows: [
      { full: 'hast du', said: 'haste' }, { full: 'kannst du', said: 'kannste' }, { full: 'bist du', said: 'biste' },
      { full: 'weißt du', said: 'weißte' }, { full: 'willst du', said: 'willste' }, { full: 'siehst du', said: 'siehste', note: '單獨說是「你看吧！」' },
      { full: 'meinst du', said: 'meinste' }, { full: 'musst du', said: 'musste', note: '和過去式 musste 同音，看位置分辨' },
    ],
    examples: [
      { said: 'Haste mal Feuer?', full: 'Hast du mal Feuer?', zh: '你有打火機嗎？' },
      { said: 'Weißte was? Wir gehen einfach.', full: 'Weißt du was? Wir gehen einfach.', zh: '你知道嗎？我們走就是了。' },
      { said: 'Biste schon fertig?', full: 'Bist du schon fertig?', zh: '你已經好了嗎？' },
    ],
  },
  {
    id: 'es', title: 'es 只剩 ’s',
    rule: 'es 貼到前一個字後面，只剩一個 s。',
    rows: [
      { full: 'geht es', said: "geht's" }, { full: 'gibt es', said: "gibt's" }, { full: 'habe es', said: "hab's" },
      { full: 'war es', said: "war's" }, { full: 'wenn es', said: "wenn's" }, { full: 'ist es', said: 'isses' },
    ],
    examples: [
      { said: "Ich hab's gleich.", full: 'Ich habe es gleich.', zh: '我快好了。' },
      { said: "Wo gibt's denn das?", full: 'Wo gibt es denn das?', zh: '哪有這種事？' },
      { said: "Das war's.", full: 'Das war es.', zh: '就這樣，沒了。' },
    ],
  },
  {
    id: 'verb', title: '動詞字尾 -e、-en 不見了',
    rule: 'ich 的 -e 幾乎都省略。-en 前面的母音消失，n 跟著前面的子音變：haben 講快了只剩 [ham]，sagen 變成 [zaːŋ]。',
    rows: [
      { full: 'ich habe', said: 'ich hab' }, { full: 'ich gehe', said: 'ich geh' }, { full: 'ich glaube', said: 'ich glaub' },
      { full: 'ich komme', said: 'ich komm' }, { full: 'haben', said: 'ham' }, { full: 'haben wir', said: 'hamwa', note: '柏林、魯爾區；其他地方多是 ham wir' },
      { full: 'ist', said: 'is' }, { full: 'sind', said: 'sin' },
    ],
    examples: [
      { said: 'Ich glaub, ich geh jetzt.', full: 'Ich glaube, ich gehe jetzt.', zh: '我想我要走了。' },
      { said: 'Das ham wir doch schon.', full: 'Das haben wir doch schon.', zh: '這個我們已經有了啊。' },
      { said: 'Is ja gut!', full: 'Es ist ja gut!', zh: '好啦好啦！' },
    ],
  },
  {
    id: 'ein', title: 'ein、eine 只剩尾巴',
    rule: '冠詞 ein- 的前半被吞掉。聽到一個孤零零的 n 或 ne，就是「一個」。',
    rows: [
      { full: 'ein', said: "'n" }, { full: 'eine', said: "'ne" }, { full: 'einen', said: "'nen", note: "也常說成 'n" },
      { full: 'einem', said: "'nem" }, { full: 'einer', said: "'ner" }, { full: 'so ein', said: "so'n" }, { full: 'so eine', said: "so'ne" },
    ],
    examples: [
      { said: "Hast du 'ne Idee?", full: 'Hast du eine Idee?', zh: '你有什麼點子嗎？' },
      { said: "Was ist das denn für'n Typ?", full: 'Was ist das denn für ein Typ?', zh: '那是什麼樣的人啊？' },
      { said: "So'n Quatsch!", full: 'So ein Quatsch!', zh: '真是胡說！' },
    ],
  },
  {
    id: 'prep', title: '介系詞 ＋ 冠詞黏在一起',
    rule: 'am、im、zum、beim 是標準寫法。口語裡幾乎每個介系詞都這樣縮，只是不會寫在正式文章裡。',
    rows: [
      { full: 'auf dem', said: 'aufm' }, { full: 'auf den', said: 'aufn' }, { full: 'aus dem', said: 'ausm' },
      { full: 'mit dem', said: 'mitm' }, { full: 'nach dem', said: 'nachm' }, { full: 'für den', said: 'fürn' },
      { full: 'vor dem', said: 'vorm' }, { full: 'unter dem', said: 'unterm' }, { full: 'für das', said: 'fürs' },
    ],
    examples: [
      { said: 'Liegt aufm Tisch.', full: 'Es liegt auf dem Tisch.', zh: '在桌上。' },
      { said: 'Ich fahr mitm Rad.', full: 'Ich fahre mit dem Rad.', zh: '我騎腳踏車去。' },
      { said: 'Nachm Essen gehen wir raus.', full: 'Nach dem Essen gehen wir raus.', zh: '吃完飯我們出去走走。' },
    ],
  },
  {
    id: 'small', title: '小字縮短：nicht、nichts、etwas',
    rule: '最常用的字縮得最短。漏掉 nich 會把意思聽反，was 則常常不是疑問詞。',
    rows: [
      { full: 'nicht', said: 'nich', note: '南部 net／nedd，科隆一帶 nit' }, { full: 'nichts', said: 'nix' }, { full: 'etwas', said: 'was', note: '不在句首的 was 多半是 etwas' },
      { full: 'jetzt', said: 'jetz' }, { full: 'und', said: 'un' }, { full: 'mal', said: 'ma' }, { full: 'noch mal', said: 'nomma', note: '北部、魯爾區' },
      { full: 'ich', said: 'ick', note: '柏林；南部 i' }, { full: 'irgendetwas', said: 'irgendwas' },
    ],
    examples: [
      { said: 'Das macht nix.', full: 'Das macht nichts.', zh: '沒關係。' },
      { said: 'Hast du was gesagt?', full: 'Hast du etwas gesagt?', zh: '你有說什麼嗎？' },
      { said: 'Weiß ich nich.', full: 'Das weiß ich nicht.', zh: '我不知道。' },
    ],
  },
  {
    id: 'rein', title: 'rein、raus、rauf、drauf：兩個字併成一個',
    rule: '課本分 herein（朝我）和 hinein（離我遠去），口語都說 rein。darauf、daran 這類字掉了 a：drauf、dran。',
    rows: [
      { full: 'herein / hinein', said: 'rein' }, { full: 'heraus / hinaus', said: 'raus' }, { full: 'herunter / hinunter', said: 'runter' },
      { full: 'herauf / hinauf', said: 'rauf' }, { full: 'herüber / hinüber', said: 'rüber' }, { full: 'herum', said: 'rum' },
      { full: 'darauf', said: 'drauf' }, { full: 'daran', said: 'dran' }, { full: 'darin', said: 'drin' }, { full: 'darüber', said: 'drüber' },
    ],
    examples: [
      { said: 'Komm rein!', full: 'Komm herein!', zh: '進來！' },
      { said: 'Ich geh mal kurz raus.', full: 'Ich gehe mal kurz hinaus.', zh: '我出去一下。' },
      { said: 'Wer ist dran?', full: 'Wer ist an der Reihe?', zh: '輪到誰了？' },
      { said: 'Das ist nicht drin.', full: 'Das ist nicht möglich.', zh: '這不可能（沒辦法）。' },
    ],
  },
];

// ---------------------------------------------------------------- from news to speech

/** One news word and what people say at the table. */
export interface Swap { news: string; talk: string; zh: string; note?: string }

export const SWAPS: Swap[] = [
  { news: 'erhalten, bekommen', talk: 'kriegen', zh: '得到、收到' },
  { news: 'verstehen, begreifen', talk: 'kapieren, checken', zh: '聽懂' },
  { news: 'bemerken, erfahren', talk: 'mitkriegen', zh: '注意到、聽說' },
  { news: 'gelingen, funktionieren', talk: 'klappen, hinhauen', zh: '成功、行得通', note: '機器會不會動用 gehen：Der Drucker geht nicht.' },
  { news: 'bewältigen, schaffen', talk: 'hinkriegen, packen', zh: '搞定' },
  { news: 'sehen, betrachten', talk: 'gucken', zh: '看' },
  { news: 'sprechen, sich unterhalten', talk: 'reden, quatschen', zh: '說話、聊天' },
  { news: 'mitteilen, informieren', talk: 'Bescheid sagen', zh: '通知', note: '後面接 Dativ：Sag mir Bescheid!' },
  { news: 'sich beschweren, kritisieren', talk: 'meckern', zh: '抱怨' },
  { news: 'stehlen, entwenden', talk: 'klauen', zh: '偷' },
  { news: 'werfen', talk: 'schmeißen', zh: '丟' },
  { news: 'schlafen', talk: 'pennen', zh: '睡' },
  { news: 'sich entfernen, flüchten', talk: 'abhauen', zh: '溜走' },
  { news: 'entlassen', talk: 'rausschmeißen, feuern', zh: '解雇' },
  { news: 'festnehmen', talk: 'schnappen', zh: '抓到（人）' },
  { news: 'benötigen', talk: 'brauchen', zh: '需要' },
  { news: 'beabsichtigen, planen', talk: 'wollen, vorhaben', zh: '打算' },
  { news: 'Geld, Mittel', talk: 'Kohle', zh: '錢' },
  { news: 'Personen, Menschen', talk: 'Leute', zh: '人' },
  { news: 'Kleidung', talk: 'Klamotten', zh: '衣服' },
  { news: 'äußerst, besonders', talk: 'total, voll, echt, mega', zh: '超、非常' },
  { news: 'hervorragend', talk: 'super, klasse, geil', zh: '很棒' },
  { news: 'mangelhaft, unzureichend', talk: 'mies, blöd', zh: '很差' },
  { news: 'zahlreiche', talk: 'ein Haufen, jede Menge', zh: '一大堆' },
  { news: 'derzeit, gegenwärtig', talk: 'gerade, im Moment', zh: '現在、目前' },
  { news: 'anschließend', talk: 'dann, danach', zh: '接著' },
  { news: 'lediglich', talk: 'nur, bloß', zh: '只' },
  { news: 'jedoch, allerdings', talk: 'aber', zh: '但是' },
  { news: 'aufgrund, infolge', talk: 'wegen, weil …', zh: '因為' },
  { news: 'vermutlich, voraussichtlich', talk: 'bestimmt, wohl', zh: '大概' },
];

/** A whole news sentence the way one would retell it. */
export interface Retelling { news: string; talk: string; zh: string; how: string }

export const RETELLINGS: Retelling[] = [
  { news: 'Die Veranstaltung wurde aufgrund des schlechten Wetters abgesagt.', talk: 'Die haben das abgesagt, weil das Wetter so mies war.', zh: '因為天氣太差，活動取消了。', how: '被動 → die「他們」；aufgrund ＋ Genitiv → weil 子句' },
  { news: 'Eine Einigung konnte bislang nicht erzielt werden.', talk: "Die haben's immer noch nicht hingekriegt.", zh: '到現在還是沒談成。', how: '名詞 Einigung 不見了，換成動詞 hinkriegen' },
  { news: 'Der Minister wies die Vorwürfe zurück.', talk: 'Der hat gesagt, das stimmt alles nicht.', zh: '部長說那些指控都不是真的。', how: 'Präteritum → Perfekt；專門動詞 → sagen ＋ 直接說內容' },
  { news: 'Das Unternehmen beabsichtigt, zahlreiche Stellen abzubauen.', talk: 'Die wollen da einen Haufen Leute rausschmeißen.', zh: '那家公司打算裁掉一大堆人。', how: 'beabsichtigen → wollen；Stellen abbauen → Leute rausschmeißen' },
  { news: 'Der mutmaßliche Täter wurde am Abend festgenommen.', talk: 'Den Typen haben sie gestern Abend geschnappt.', zh: '那個傢伙昨天晚上被抓到了。', how: '重要的字搬到句首（Den Typen），被動 → sie' },
  { news: 'Der Zug hat derzeit eine Verspätung von dreißig Minuten.', talk: "Der Zug ist mal wieder 'ne halbe Stunde zu spät.", zh: '火車又晚了半小時。', how: 'Verspätung haben → zu spät sein；mal wieder 是「又來了」' },
  { news: 'Die Preise sind im vergangenen Jahr deutlich gestiegen.', talk: 'Ist alles total teuer geworden, ne?', zh: '什麼都變得好貴，對吧？', how: '句首的 es 省略；deutlich → total；ne? 等對方附和' },
  { news: 'Weitere Einzelheiten sind bisher nicht bekannt.', talk: 'Mehr weiß man noch nicht.', zh: '其他的還不清楚。', how: 'bekannt sein → man weiß' },
];

export interface GrammarPoint { title: string; what: string; pairs: { news: string; talk: string; zh: string }[]; verdict: string }

export const SPOKEN_GRAMMAR: GrammarPoint[] = [
  {
    title: '過去的事用 Perfekt',
    what: '新聞用 Präteritum（sagte、ging、kam），說話用 Perfekt。例外：sein、haben 和情態動詞說話時也用 war、hatte、musste、konnte。',
    pairs: [
      { news: 'Er ging um acht Uhr nach Hause.', talk: 'Er ist um acht nach Hause gegangen.', zh: '他八點回家了。' },
      { news: 'Sie sagte nichts.', talk: 'Sie hat nix gesagt.', zh: '她什麼都沒說。' },
    ],
    verdict: '這樣說完全正確。說話時用 ich ging、ich kaufte 反而像在唸故事（北部比較常聽到）。',
  },
  {
    title: '句首的字省略',
    what: '從上下文就知道的 das、es、ich 直接不說，句子從動詞開始。這就是「怎麼少一個主詞」的原因。',
    pairs: [
      { news: 'Das weiß ich nicht.', talk: 'Weiß ich nicht.', zh: '（那個）我不知道。' },
      { news: 'Ich komme gleich.', talk: 'Komm gleich!', zh: '（我）馬上來！' },
      { news: 'Das ist mir egal.', talk: 'Is mir egal.', zh: '我沒差。' },
    ],
    verdict: '對話、訊息裡完全正常。注意 Komm gleich! 不是命令，是「我馬上來」。',
  },
  {
    title: 'der、die、das 代替 er、sie、es',
    what: '指人指物都用 der、die、das，而且放在句首。',
    pairs: [
      { news: 'Er kommt heute nicht.', talk: 'Der kommt heute nicht.', zh: '他今天不來。' },
      { news: 'Ich kenne sie.', talk: 'Die kenn ich.', zh: '她我認識。' },
    ],
    verdict: '很普通。但當事人在場時用 der、die 說他不禮貌，請說名字。',
  },
  {
    title: 'weil 後面動詞放第二位',
    what: '說話時 weil 後面停一下，接著像主句一樣說。',
    pairs: [
      { news: 'Ich komme nicht mit, weil ich keine Zeit habe.', talk: 'Ich komm nicht mit, weil … ich hab keine Zeit.', zh: '我不去了，因為我沒時間。' },
    ],
    verdict: '到處都聽得到，但寫作和考試算錯。聽得懂就好，自己還是把動詞放句尾。',
  },
  {
    title: 'am ＋ 動詞：正在做',
    what: '德文沒有英文的 -ing 進行式，口語用 am ＋ 動詞當名詞。',
    pairs: [
      { news: 'Ich koche gerade.', talk: 'Ich bin gerade am Kochen.', zh: '我正在煮飯。' },
      { news: 'Wir überlegen noch.', talk: 'Wir sind noch am Überlegen.', zh: '我們還在考慮。' },
    ],
    verdict: '口語很普遍。帶受詞的版本（Kaffee am Kochen）只在西部聽得到。',
  },
  {
    title: 'Genitiv 換成 Dativ',
    what: 'wegen、während 後面說 Dativ；「某人的」用 von，或 dem … sein。',
    pairs: [
      { news: 'wegen des Regens', talk: 'wegen dem Regen', zh: '因為下雨' },
      { news: 'das Auto meines Bruders', talk: 'das Auto von meinem Bruder', zh: '我哥哥的車' },
      { news: 'Peters Auto', talk: 'dem Peter sein Auto', zh: '彼得的車' },
    ],
    verdict: 'von 完全沒問題；wegen dem 說話可以，寫作用 Genitiv；dem Peter sein Auto 是方言味很重的說法，聽得懂就好。',
  },
  {
    title: '未來用現在式',
    what: '有時間詞就用現在式。werden 在說話時多半是「猜測、保證」。',
    pairs: [
      { news: 'Ich werde dich morgen anrufen.', talk: 'Ich ruf dich morgen an.', zh: '我明天打給你。' },
    ],
    verdict: '現在式最自然。',
  },
  {
    title: 'da … von、da … mit 拆開',
    what: 'davon、damit 被拆成兩塊，後半掉到句尾。',
    pairs: [
      { news: 'Davon weiß ich nichts.', talk: 'Da weiß ich nix von.', zh: '這我不知道。' },
      { news: 'Damit habe ich nichts zu tun.', talk: 'Da hab ich nix mit zu tun.', zh: '這跟我沒關係。' },
    ],
    verdict: '北部的口語。聽到句尾多一個 von、mit 時，回頭找句首的 da。',
  },
];

// ---------------------------------------------------------------- practice

export interface ReplyQuestion {
  id: string;
  /** Who and where, when that decides the answer. */
  scene?: string;
  a: Line;
  options: { text: string; zh: string; why: string }[];
  /** Index of the right option. */
  answer: number;
}

const q = (id: string, a: Line, answer: number, options: [string, string, string][], scene?: string): ReplyQuestion => ({
  id, a, answer, options: options.map(([text, zh, why]) => ({ text, zh, why })), ...(scene ? { scene } : {}),
});

export const REPLY_QUIZ: ReplyQuestion[] = [
  q('doch', { de: 'Du hast mir nicht geantwortet.', zh: '你沒有回我。' }, 1, [
    ['Ja! Gestern Abend.', '是！昨天晚上。', '對方說「沒有」，用 Ja 聽不出你是同意還是反駁'],
    ['Doch! Gestern Abend.', '有啦！昨天晚上。', '反駁否定句只能用 Doch'],
    ['Stimmt! Gestern Abend.', '沒錯！昨天晚上。', 'Stimmt 等於承認「我沒回」，和後半句矛盾'],
  ]),
  q('auch-nicht', { de: 'Ich hab heute keine Lust zu kochen.', zh: '我今天不想煮飯。' }, 2, [
    ['Ich auch.', '我也是。', '前一句有 kein，要用否定的 Ich auch nicht'],
    ['Ich schon.', '我想啊。', '意思相反：「你不想，但我想」'],
    ['Ich auch nicht. Pizza?', '我也不想。叫披薩？', '否定句的「我也是」＝ Ich auch nicht'],
  ], '你也不想煮'),
  q('opa', { de: 'Mein Opa ist gestern gestorben.', zh: '我爺爺昨天過世了。' }, 0, [
    ['Oh, das tut mir leid.', '我很遺憾。', '真正的壞消息就說這句'],
    ['So ein Mist!', '真倒楣！', '太輕佻：Mist 是鑰匙丟了、車誤點那種小事'],
    ['Pech gehabt!', '算你倒楣！', '幸災樂禍，非常失禮'],
  ]),
  q('stelle', { de: 'Ich hab die Stelle bekommen!', zh: '我拿到那份工作了！' }, 1, [
    ['Na und?', '那又怎樣？', '很冷，等於說「關我什麼事」'],
    ['Wahnsinn! Das freut mich!', '太厲害了！真替你高興！', '好消息：先驚嘆，再說替他高興'],
    ['Na ja.', '還好啦。', '有保留的語氣，像在潑冷水'],
  ]),
  q('ach-so', { de: 'Nein, der Kurs ist im zweiten Stock, nicht im ersten.', zh: '不是，課在三樓，不是二樓。' }, 0, [
    ['Ach so! Danke.', '喔，原來如此！謝謝。', '知道了一件新的事 → Ach so'],
    ['Eben!', '就是說啊！', 'Eben 是「我早就這麼說」，但你剛剛才搞錯'],
    ['Von wegen!', '才怪！', '反駁對方，可是人家在幫你'],
  ], '你走錯樓層，有人告訴你教室在哪裡'),
  q('chef', { de: 'Könnten Sie das bis morgen fertig machen?', zh: '您可以明天前完成嗎？' }, 2, [
    ['Kein Bock.', '懶得。', '太隨便，對主管絕對不行'],
    ['Vergiss es!', '想得美！', '很兇，而且這是對 du 說的'],
    ['Alles klar, das schaffe ich.', '好的，我做得完。', 'Alles klar 對誰都行，再補一句內容'],
  ], '主管對你說 Sie'),
  q('wein', { de: 'Noch ein Bier?', zh: '再來一杯啤酒？' }, 1, [
    ['Nein.', '不。', '沒有錯，但單獨一個 Nein 很硬'],
    ['Lieber nicht, ich muss noch fahren.', '還是不要好了，我還要開車。', 'Lieber nicht ＋ 理由，最自然的婉拒'],
    ['Halb so schlimm.', '沒那麼嚴重。', '這是安慰人的話'],
  ]),
  q('danke', { de: 'Danke, dass du mir geholfen hast!', zh: '謝謝你幫我！' }, 0, [
    ['Kein Ding!', '小事！', '朋友間回應道謝'],
    ['Danke, gleichfalls!', '謝謝，你也是！', '這是回應祝福（Schönes Wochenende!）用的'],
    ['Bitte schön, hier!', '給你，在這裡！', '這是遞東西時說的'],
  ]),
  q('wochenende', { de: 'Schönes Wochenende!', zh: '週末愉快！' }, 2, [
    ['Gern geschehen.', '不客氣。', '對方不是在道謝'],
    ['Genau.', '沒錯。', '祝福不是在問對不對'],
    ['Danke, gleichfalls!', '謝謝，你也是！', '回應祝福的標準答案'],
  ]),
  q('denn', { de: 'Ich ziehe nächsten Monat nach Hamburg.', zh: '我下個月要搬去漢堡。' }, 1, [
    ['Ja.', '是。', '話題就死在這裡了'],
    ['Echt? Wie kommt das denn?', '真的嗎？怎麼會？', '反應 ＋ 一個帶 denn 的問題，對方就會繼續說'],
    ['Passt schon.', '沒關係。', '對方沒有道歉，也沒有要找你錢'],
  ]),
  q('stau', { de: 'Tut mir leid, ich stand im Stau.', zh: '對不起，我塞車了。' }, 0, [
    ['Macht nichts. Wir haben eh noch Zeit.', '沒關係，反正我們還有時間。', '回應道歉；eh 表示「反正、本來就」'],
    ['Nichts zu danken.', '不客氣。', '這是回應道謝用的'],
    ['Selber schuld!', '你活該！', '意思通，但很不客氣'],
  ]),
  q('kaputt', { de: 'Mein Handy ist schon wieder kaputt.', zh: '我的手機又壞了。' }, 2, [
    ['Super!', '太棒了！', '反應錯邊了'],
    ['Herzlichen Glückwunsch!', '恭喜！', '只能當很酸的反話'],
    ['So ein Mist! Was ist denn passiert?', '真倒楣！怎麼了？', '小麻煩 → So ein Mist，再問一句'],
  ]),
  q('verstanden', { de: 'Dann musste hier nur noch das Dings reintun.', zh: '然後你只要把那個東西放進去就好。' }, 1, [
    ['Ja, ja.', '是是是。', '連說兩次 ja 聽起來是敷衍，而且你其實沒聽懂'],
    ['Sorry, was soll ich reintun?', '抱歉，要放什麼進去？', '把沒聽懂的那一塊問回去；musste ＝ musst du，das Dings ＝ 那個東西'],
    ['Ich nicht.', '我不要。', '答非所問'],
  ], '你在幫朋友組裝東西'),
  q('pruefung', { de: 'Morgen hab ich die Prüfung. Ich bin so nervös!', zh: '我明天考試，好緊張！' }, 0, [
    ['Das wird schon! Ich drück dir die Daumen.', '會順利的！祝你好運。', '安慰 ＋ 加油，兩句一起說最剛好'],
    ['Ist mir gleich.', '我都可以。', '沒有人在問你要選哪個'],
    ['Glück gehabt!', '好險！', '這是事情過去之後才說的'],
  ]),
  q('film', { de: 'Der Film war echt der Hammer!', zh: '那部片真的超讚！' }, 2, [
    ['Ja, der war leider langweilig.', '對啊，可惜很無聊。', 'der Hammer 是「超讚」，不是壞話'],
    ['Wo ist der Hammer?', '鐵鎚在哪裡？', '照字面理解了：der Hammer sein ＝ 很棒（或很誇張）'],
    ['Find ich auch! Vor allem das Ende.', '我也覺得！尤其是結尾。', '附和 ＋ 一個細節，聊天就接下去了'],
  ]),
  q('los', { de: 'Und, was geht heute Abend?', zh: '今天晚上有什麼計畫？' }, 1, [
    ['Danke, gut.', '謝謝，很好。', 'Was geht? 可以是打招呼，但這裡加了 heute Abend，是問計畫'],
    ['Mal sehen. Hast du Bock auf Kino?', '再看看。你想看電影嗎？', '還沒決定 → Mal sehen，再丟一個提議'],
    ['Ich gehe zu Fuß.', '我走路去。', 'gehen 在這裡不是「走」'],
  ]),
  q('neues', { de: 'Na, alles klar?', zh: '嘿，都好嗎？' }, 0, [
    ['Klar! Und selbst?', '好啊！你呢？', '打招呼：短短回一句，把球丟回去'],
    ['Nein, ich habe eine Frage zur Grammatik.', '不，我有個文法問題。', '這是招呼，不是老師問「懂了嗎」'],
    ['Wie bitte?', '不好意思，你說什麼？', '沒聽到才說，這裡會很怪'],
  ], '朋友在路上遇到你'),
  q('bescheid', { de: 'Kommst du jetzt am Samstag oder nicht?', zh: '你星期六到底來不來？' }, 1, [
    ['Doch.', '有啦。', '對方不是在否定，是在問二選一'],
    ['Weiß ich noch nicht. Ich sag dir morgen Bescheid.', '還不知道。我明天跟你說。', '不確定時：說還不知道 ＋ 什麼時候給答案'],
    ['Tote Hose.', '超冷清。', '這是說一個地方很無聊'],
  ]),
];

export interface GapQuestion {
  id: string;
  /** What is played and shown; the words in [brackets] are the gap. */
  said: string;
  /** The gap written out in full, the answer. */
  full: string;
  /** The whole sentence in standard German. */
  standard: string;
  zh: string;
  tip: string;
}

/** The voice reads what is written, so only spellings a German voice can say are used: haste, but not 'n. */
export const GAP_QUIZ: GapQuestion[] = [
  { id: 'haste', said: '[Haste] heute Abend Zeit?', full: 'Hast du', standard: 'Hast du heute Abend Zeit?', zh: '你今天晚上有空嗎？', tip: 'hast du → haste' },
  { id: 'kannste', said: '[Kannste] mir mal helfen?', full: 'Kannst du', standard: 'Kannst du mir mal helfen?', zh: '你可以幫我一下嗎？', tip: 'kannst du → kannste' },
  { id: 'nix', said: 'Ich hab [nix] gesagt.', full: 'nichts', standard: 'Ich habe nichts gesagt.', zh: '我什麼都沒說。', tip: 'nichts → nix：漏聽了意思就反過來' },
  { id: 'was', said: 'Ich muss dir [was] sagen.', full: 'etwas', standard: 'Ich muss dir etwas sagen.', zh: '我得跟你說一件事。', tip: '不在句首的 was 多半是 etwas' },
  { id: 'gibts', said: "Wann [gibt's] Essen?", full: 'gibt es', standard: 'Wann gibt es Essen?', zh: '什麼時候吃飯？', tip: "gibt es → gibt's" },
  { id: 'aufm', said: 'Der Schlüssel liegt [aufm] Tisch.', full: 'auf dem', standard: 'Der Schlüssel liegt auf dem Tisch.', zh: '鑰匙在桌上。', tip: 'auf dem → aufm' },
  { id: 'weisste', said: '[Weißte], was ich meine?', full: 'Weißt du', standard: 'Weißt du, was ich meine?', zh: '你懂我的意思嗎？', tip: 'weißt du → weißte' },
  { id: 'rein', said: 'Kommt doch [rein]!', full: 'herein', standard: 'Kommt doch herein!', zh: '你們進來嘛！', tip: 'herein（和 hinein）→ rein' },
  { id: 'is', said: 'Das [is] mir egal.', full: 'ist', standard: 'Das ist mir egal.', zh: '我沒差。', tip: 'ist 的 t 常常不見' },
  { id: 'mitm', said: 'Ich bin [mitm] Bus gekommen.', full: 'mit dem', standard: 'Ich bin mit dem Bus gekommen.', zh: '我搭公車來的。', tip: 'mit dem → mitm' },
  { id: 'biste', said: 'Wo [biste] gerade?', full: 'bist du', standard: 'Wo bist du gerade?', zh: '你現在在哪？', tip: 'bist du → biste' },
  { id: 'drauf', said: 'Kommt ganz [drauf] an.', full: 'darauf', standard: 'Es kommt ganz darauf an.', zh: '完全看情況。', tip: 'darauf → drauf，句首的 es 也省略了' },
  { id: 'hams', said: 'Wir [ham] noch Zeit.', full: 'haben', standard: 'Wir haben noch Zeit.', zh: '我們還有時間。', tip: 'haben 講快了 → ham' },
  { id: 'nich', said: 'Ich weiß es auch [nich].', full: 'nicht', standard: 'Ich weiß es auch nicht.', zh: '我也不知道。', tip: 'nicht 的 t 不見了，剩下的 nich 很短，要特別留意' },
  { id: 'willste', said: 'Was [willste] denn?', full: 'willst du', standard: 'Was willst du denn?', zh: '你想要什麼啊？', tip: 'willst du → willste' },
  { id: 'raus', said: 'Ich geh mal kurz [raus].', full: 'hinaus', standard: 'Ich gehe mal kurz hinaus.', zh: '我出去一下。', tip: 'hinaus（和 heraus）→ raus' },
];

/** The sentence without its brackets, and what stands before, in and after the gap. */
export function gapParts(g: GapQuestion): { text: string; before: string; gap: string; after: string } {
  const [, before, gap, after] = /^(.*)\[(.+)\](.*)$/.exec(g.said)!;
  return { text: before + gap + after, before, gap, after };
}

const plain = (s: string) => s.toLowerCase().replace(/[^a-zäöüß ]/g, '').replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/\s+/g, ' ').trim();

/**
 * How an answer to a gap compares: `full` the words written out, `said` only what
 * was heard (haste), which is half of the way. herein and hinein both end up as rein.
 */
export function checkGap(g: GapQuestion, typed: string): 'full' | 'said' | 'no' {
  const t = plain(typed);
  const full = plain(g.full);
  const twin = full.startsWith('her') ? full.replace(/^her/, 'hin') : full.startsWith('hin') ? full.replace(/^hin/, 'her') : full;
  if (t && (t === full || t === twin)) return 'full';
  return t && t === plain(gapParts(g).gap) ? 'said' : 'no';
}
