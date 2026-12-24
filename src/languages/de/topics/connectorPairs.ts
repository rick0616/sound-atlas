/**
 * Telling connectors apart (topics/ConnectorsTopic.tsx): sets that get mixed up,
 * where the verb goes, one meaning in three structures, and practice.
 * The whole list is in connectors.ts.
 */
import { connectorKey, type Connector } from './connectors';

/**
 * @id｜title
 * !how to tell them apart
 * word｜when｜example｜translation
 */
const SET_LINES = `
@jedoch｜jedoch、allerdings、dennoch、hingegen
!中文都可以翻「但是」，差在前後兩句的關係。先問自己：是在比較兩個對象嗎？是 → hingegen。照理不會發生嗎？是 → dennoch。只是補一個缺點或限制？→ allerdings。都不是，單純轉折 → jedoch。
jedoch｜一正一反，單純轉折｜Das Hotel ist teuer, es liegt jedoch sehr zentral.｜旅館很貴，但位置在市中心。
allerdings｜先說好，再補缺點｜Das Hotel ist gut, allerdings sehr teuer.｜旅館不錯，只是很貴。
dennoch｜照理不會，結果還是｜Das Hotel ist teuer, dennoch ist es immer ausgebucht.｜旅館很貴，卻還是天天客滿。
hingegen｜兩個對象放在一起比｜Das Hotel ist teuer, die Pension nebenan hingegen kostet nur die Hälfte.｜旅館很貴，隔壁的民宿卻只要一半的錢。
@trotzdem｜trotzdem、dennoch、gleichwohl、nichtsdestotrotz
!意思完全一樣，都是「儘管如此」，動詞都在第二位。差別只在正式程度，不用硬找意思上的不同。
trotzdem｜說話、寫作都行｜Es war schon spät, trotzdem rief er noch an.｜已經很晚了，他還是打了電話。
dennoch｜新聞、書面｜Der Weg ist gefährlich, dennoch versuchen es jedes Jahr Tausende.｜這條路很危險，每年仍有數千人嘗試。
gleichwohl｜社論、法律，最正式｜Die Klage hatte keinen Erfolg. Gleichwohl will der Verein weiterkämpfen.｜訴訟沒有成功，不過協會仍打算繼續奮鬥。
nichtsdestotrotz｜口語和輕鬆的文章｜Es hat geregnet, nichtsdestotrotz war das Fest schön.｜雖然下了雨，慶典還是很棒。
@selbstwenn｜obwohl、wenngleich、auch wenn、selbst wenn
!先問：事情真的是這樣嗎？是事實 → obwohl，書面也用 wenngleich、obgleich；還沒發生，只是假設 → selbst wenn「即使」。auch wenn 兩種都行。動詞都放最後。
obwohl｜事實：雖然｜Obwohl er verloren hat, ist er zufrieden.｜他雖然輸了，還是很滿意。
wenngleich｜事實；書面，常補一個保留｜Der Versuch gelang, wenngleich nur teilweise.｜實驗成功了，雖然只成功了一部分。
auch wenn｜事實或假設都行｜Auch wenn es schwer ist, macht sie weiter.｜就算很辛苦，她還是繼續做。
selbst wenn｜假設：即使｜Selbst wenn er verlieren sollte, bleibt er im Team.｜即使他輸了，也會留在隊上。
@waehrend｜während、wohingegen、hingegen、demgegenüber
!都在比較兩邊，差在動詞位置。während、wohingegen 帶子句，動詞放最後；hingegen 跟在第二個對象後面；demgegenüber 多半另起一句，動詞緊接在後。
während｜子句，放前面後面都行｜Während die Großstädte wachsen, verlieren viele Dörfer Einwohner.｜大城市在成長，許多村莊的人口卻在流失。
wohingegen｜子句，只能放在後半｜Die Großstädte wachsen, wohingegen viele Dörfer Einwohner verlieren.｜大城市在成長，許多村莊的人口則在流失。
hingegen｜跟在第二個對象後面｜Die Großstädte wachsen, viele Dörfer hingegen verlieren Einwohner.｜大城市在成長，許多村莊則流失人口。
demgegenüber｜另起一句，比整體情況｜Die Großstädte wachsen. Demgegenüber verlieren viele Dörfer Einwohner.｜大城市在成長。相較之下，許多村莊的人口在流失。
@zudem｜außerdem、zudem、darüber hinaus、ferner、überdies
!意思都是「此外」，動詞都在第二位，大多可以互換。差在語體：außerdem 到處都能用，zudem 是新聞用字，ferner 像公文，überdies 比較文雅。darüber hinaus 多一點「不只這樣，還有」。
außerdem｜說話、寫作都行｜Das Rad ist leicht, außerdem ist es billig.｜這輛腳踏車很輕，而且便宜。
zudem｜新聞最常用｜Das Medikament wirkt schnell. Zudem hat es kaum Nebenwirkungen.｜這種藥見效快，而且幾乎沒有副作用。
darüber hinaus｜不只這樣，還有｜Der Verein bietet Kurse an. Darüber hinaus berät er Familien.｜協會開設課程，除此之外還提供家庭諮詢。
ferner｜公文、合約裡的列舉｜Der Mieter trägt die Stromkosten. Ferner zahlt er eine Kaution.｜房客負擔電費，此外須繳交押金。
überdies｜文雅｜Der Plan ist teuer und überdies riskant.｜這個計畫很貴，而且有風險。
@jenseits｜jenseits、außerhalb、abseits、fernab
!四個都是「不在這裡」，用界線來想：jenseits 是跨過一條線到另一邊；außerhalb 是在一個範圍的外面；abseits 是偏離主要的地方；fernab 是離得很遠。都是介系詞，後面接 Genitiv 或 von＋Dativ。
jenseits｜有一條線，在線的另一邊｜Jenseits des Flusses beginnt das Nachbarland.｜河的對岸就是鄰國。
diesseits｜線的這一邊｜Diesseits des Flusses liegen noch zwei Dörfer.｜河的這一邊還有兩個村子。
außerhalb｜一個範圍的外面，哪一邊都行｜Außerhalb der Altstadt sind die Mieten niedriger.｜老城區以外房租比較低。
abseits｜偏離主要的路線或焦點｜Abseits der großen Straßen findet man noch kleine Läden.｜離開大馬路，還找得到小店。
fernab｜離得很遠｜Fernab der Städte sieht man nachts die Milchstraße.｜遠離城市，夜裡看得到銀河。
@folge｜infolge、zufolge、infolgedessen、demzufolge
!都有 -folge，意思差很多。看它站在哪裡：infolge 在名詞前面，是原因；zufolge 在名詞後面，是消息來源；infolgedessen、demzufolge 後面沒有名詞，是整句話的「因此」。
infolge｜名詞前（Genitiv）：由於｜Infolge des Sturms fiel der Strom aus.｜由於暴風雨而停電。
zufolge｜名詞後（Dativ）：根據…說｜Dem Bericht zufolge fiel der Strom aus.｜根據報告，當時停電了。
infolgedessen｜副詞：結果造成｜Der Sturm riss Leitungen ab. Infolgedessen fiel der Strom aus.｜暴風雨扯斷了電線，結果停電了。
demzufolge｜副詞：因此、據此｜Der Strom ist ausgefallen, demzufolge steht die Produktion still.｜停電了，因此生產停擺。
@wegen｜wegen、aufgrund、infolge、angesichts、dank、mangels
!都可以翻「因為」。原因是好事 → dank；是缺少某樣東西 → mangels；是眼前的局面，所以要有所行動 → angesichts；是一件事造成的後果 → infolge；其他客觀理由 → aufgrund（正式）或 wegen（到處都能用）。
wegen｜最普通，什麼原因都行｜Wegen des Nebels fielen mehrere Flüge aus.｜因為起霧，好幾個航班取消。
aufgrund｜客觀的理由、法律或資料｜Aufgrund seines Alters bekommt er eine Ermäßigung.｜他因為年齡而享有優惠。
infolge｜一件事帶來的後果｜Infolge des Krieges verloren Millionen ihre Heimat.｜由於戰爭，數百萬人失去家園。
angesichts｜面對眼前的情況｜Angesichts der leeren Kassen muss die Stadt sparen.｜面對空虛的財庫，市府必須節省開支。
dank｜好的原因｜Dank neuer Medikamente überleben mehr Patienten.｜多虧新藥，有更多病人存活下來。
mangels｜因為沒有｜Mangels Nachfrage wurde die Linie eingestellt.｜因為缺乏需求，這條路線停駛了。
@weil｜weil、da、denn、zumal、nämlich
!都是「因為」，位置不同。動詞放最後的是 weil、da、zumal；denn 後面是普通主句；nämlich 跟在動詞後面，不能放句首。
weil｜新的、重要的原因｜Der Zug fällt aus, weil die Strecke gesperrt ist.｜火車取消，因為路線封閉。
da｜大家已經知道的原因，常放前面｜Da die Strecke gesperrt ist, fällt der Zug aus.｜由於路線封閉，火車取消。
denn｜事後解釋，後面是主句｜Der Zug fällt aus, denn die Strecke ist gesperrt.｜火車取消，因為路線封閉了。
nämlich｜另起一句解釋，跟在動詞後｜Der Zug fällt aus. Die Strecke ist nämlich gesperrt.｜火車取消了，因為路線封閉。
zumal｜再加一個更有力的理由｜Viele fahren mit dem Auto, zumal der Zug oft ausfällt.｜很多人開車，何況火車常常取消。
@deshalb｜daher、somit、folglich、infolgedessen、demnach
!都可以翻「因此」。前一句是理由 → daher；算到最後的結果 → somit；用邏輯推出來 → folglich；真的造成了後果 → infolgedessen；前一句是報告或某人的說法 → demnach「據此」。
daher｜書面的 deshalb｜Der Saal ist zu klein, daher zieht die Veranstaltung um.｜場地太小，因此活動換地方舉行。
somit｜總結出來的結果｜Zwei Länder fehlen noch. Somit ist die Wahl weiter offen.｜還差兩個邦，因此選舉結果仍未定。
folglich｜邏輯推論｜Alle Fenster waren zu. Folglich kam der Täter durch die Tür.｜窗戶全都關著，可見嫌犯是從門進來的。
infolgedessen｜實際造成的後果｜Der Damm brach. Infolgedessen wurden drei Dörfer überflutet.｜堤防潰決，結果三個村莊被淹沒。
demnach｜根據剛提到的來源｜Die Polizei hat Zeugen befragt. Demnach fuhr der Wagen zu schnell.｜警方詢問了證人，據說那輛車開得太快。
@laut｜laut、zufolge、nach Angaben、gemäß
!「根據」後面是誰說的，還是哪條規定？人、機構、報導 → laut、zufolge、nach Angaben；法律、合約、計畫 → gemäß。
laut｜名詞前，常不加冠詞｜Laut Polizei gab es keine Verletzten.｜據警方表示，無人受傷。
zufolge｜名詞後，接 Dativ｜Der Polizei zufolge gab es keine Verletzten.｜據警方表示，無人受傷。
nach Angaben｜強調是對方提供的說法｜Nach Angaben der Polizei gab es keine Verletzten.｜根據警方提供的消息，無人受傷。
gemäß｜依照規定，接 Dativ｜Gemäß dem neuen Gesetz müssen Läden früher schließen.｜依照新法，商店必須提早打烊。
@sofern｜sofern、soweit、solange、insofern
!-fern、-weit、-lange 各管一件事：sofern 是條件，soweit 是範圍，solange 是時間；insofern 是副詞，「就這點來說」。
sofern｜條件：如果成立｜Sofern das Wetter mitspielt, wird im Freien gefeiert.｜只要天氣配合，就在戶外慶祝。
soweit｜範圍：在這個程度內｜Soweit möglich, soll der Betrieb weiterlaufen.｜在可能的範圍內，營運應該繼續。
solange｜時間：多久就多久｜Solange die Sonne scheint, bleiben wir draußen.｜只要太陽還在，我們就待在外面。
insofern｜副詞：就這一點來說｜Der Test ist kostenlos. Insofern lohnt sich ein Versuch.｜測驗免費，就這點來說值得一試。
@esseidenn｜es sei denn、andernfalls、vorausgesetzt
!三個都在講條件，方向不同。es sei denn 說「除非」（條件成立就不算）；vorausgesetzt 說「前提是」（條件成立才算）；andernfalls 說「不這樣的話，後果是」。
es sei denn｜除非；後面動詞第二位｜Wir fahren morgen, es sei denn, es schneit.｜我們明天出發，除非下雪。
vorausgesetzt｜前提是｜Wir fahren morgen, vorausgesetzt, dass es nicht schneit.｜我們明天出發，前提是不下雪。
andernfalls｜否則，後果是｜Es darf nicht schneien, andernfalls bleiben wir hier.｜千萬別下雪，否則我們就留在這裡。
@inzwischen｜inzwischen、unterdessen、währenddessen、zwischenzeitlich
!都有「這段時間」。現在已經變了 → inzwischen、mittlerweile；另一邊同時在發生 → unterdessen、derweil；就在剛才那件事進行時 → währenddessen；一度如此、後來又變回來 → zwischenzeitlich。
inzwischen｜現在已經不同了｜Das Feuer ist inzwischen gelöscht.｜火現在已經撲滅了。
unterdessen｜鏡頭轉到另一邊｜Die Feuerwehr kämpft gegen die Flammen. Unterdessen werden die Schulen geräumt.｜消防隊正在滅火，與此同時，學校在疏散。
währenddessen｜就在那件事進行的時候｜Sie telefonierte, er kochte währenddessen das Essen.｜她在講電話，他那時在煮飯。
zwischenzeitlich｜一度｜Die Autobahn war zwischenzeitlich voll gesperrt.｜高速公路一度全線封閉。
@danach｜danach、anschließend、daraufhin、schließlich
!都是「然後」。daraufhin 帶因果：前面那件事引起的反應；anschließend 是緊接的下一步，沒有因果；schließlich 是拖了一陣子之後的結局。
danach｜最普通的「之後」｜Erst wird gegessen, danach gibt es Musik.｜先吃飯，之後有音樂。
anschließend｜緊接的下一步｜Er unterschrieb den Vertrag und flog anschließend nach Hause.｜他簽了約，接著就搭機回家。
daraufhin｜因為那件事而起的反應｜Die Fans warfen Flaschen. Daraufhin brach der Schiedsrichter das Spiel ab.｜球迷丟瓶子，裁判於是中止比賽。
schließlich｜拖到最後｜Er zögerte lange und sagte schließlich ab.｜他猶豫了很久，最後還是推辭了。
@statt｜statt、stattdessen、anstelle、vielmehr
!都有「不是 A，是 B」。後面接名詞 → statt、anstelle；自成一句 → stattdessen（改做別的事）或 vielmehr（糾正說法）。
statt｜名詞前：不要 A｜Statt einer Entschuldigung kam nur eine kurze Mail.｜沒有道歉，只來了一封短信。
anstelle｜頂替某人的位子｜Anstelle des Trainers sprach der Kapitän.｜隊長代替教練發言。
stattdessen｜副詞：改做這件事｜Er entschuldigte sich nicht. Stattdessen schrieb er eine kurze Mail.｜他沒有道歉，只寫了一封短信。
vielmehr｜副詞：說法不對，應該是｜Das war kein Versehen. Vielmehr war es Absicht.｜那不是疏忽，而是故意的。
@einerseits｜einerseits … andererseits、zum einen … zum anderen、zwar … aber
!einerseits 的兩邊互相矛盾，讓人為難；zum einen 只是列出兩點，方向相同；zwar 先讓一步，結論在 aber 後面。
einerseits … andererseits｜兩邊拉扯｜Einerseits möchte sie umziehen, andererseits hängt sie an der Stadt.｜她一方面想搬家，另一方面又捨不得這座城市。
zum einen … zum anderen｜兩個理由，同一個方向｜Sie zieht um, zum einen wegen der Arbeit, zum anderen wegen der Miete.｜她要搬家，一來因為工作，二來因為房租。
zwar … aber｜讓步，重點在後面｜Die Wohnung ist zwar klein, aber sehr hell.｜公寓雖然小，但採光很好。
@hinsichtlich｜bezüglich、hinsichtlich、mit Blick auf、im Hinblick auf
!回頭談已經有的事 → bezüglich、hinsichtlich；往前看將來 → im Hinblick auf、mit Blick auf。拿不準就用 in Bezug auf，或乾脆用 zu、über。
bezüglich｜針對某一件事（信件）｜Bezüglich des Termins melden wir uns noch.｜關於時間，我們會再跟您聯絡。
hinsichtlich｜從某個面向來看｜Die Modelle unterscheiden sich hinsichtlich der Größe.｜這些型號在尺寸上有所不同。
mit Blick auf｜新聞常用；談到、著眼於｜Mit Blick auf die Feiertage rechnet die Bahn mit vollen Zügen.｜連假將至，鐵路公司預計列車會客滿。
im Hinblick auf｜為了將來的目標｜Im Hinblick auf die Prüfung lernt er jeden Tag.｜為了考試，他每天念書。
@mithilfe｜mithilfe、mittels、anhand、aufgrund
!後面的名詞是什麼？工具或幫手 → mithilfe；技術或程序 → mittels；拿來判斷、說明的材料 → anhand；理由 → aufgrund。
mithilfe｜工具、幫手｜Mithilfe einer App lernt sie Vokabeln.｜她用一個應用程式背單字。
mittels｜技術、程序（公文味）｜Die Tür wird mittels einer Karte geöffnet.｜門以卡片開啟。
anhand｜判斷或說明的材料｜Der Lehrer erklärt die Regel anhand von Beispielen.｜老師用例子說明規則。
aufgrund｜理由，不是工具｜Aufgrund der Beweise wurde er verurteilt.｜他因這些證據而被判刑。
@rahmen｜im Laufe、im Zuge、im Rahmen、im Vorfeld
!im Laufe 只講時間流過；im Zuge 是一個行動正在推進；im Rahmen 是屬於某個計畫的一部分；im Vorfeld 是大事發生之前。
im Laufe｜時間慢慢過去｜Im Laufe der Jahre wurde er ruhiger.｜隨著歲月流逝，他變得比較沉穩。
im Zuge｜隨著某個行動推進｜Im Zuge der Reform wurden viele Stellen gestrichen.｜隨著改革推進，裁撤了許多職位。
im Rahmen｜屬於某個計畫、活動｜Im Rahmen der Messe finden auch Vorträge statt.｜展覽期間也舉辦演講，作為活動的一部分。
im Vorfeld｜大事之前｜Im Vorfeld der Wahl wächst die Nervosität.｜選前氣氛越來越緊張。
@inwiefern｜inwiefern、inwieweit、indem、sodass
!動詞都放最後。inwiefern 問「哪方面」，inwieweit 問「多少」；indem 說方法，sodass 說結果。
inwiefern｜在哪方面｜Er erklärte, inwiefern sich die beiden Entwürfe unterscheiden.｜他說明兩份草案在哪些方面不同。
inwieweit｜到什麼程度｜Offen ist, inwieweit die Kosten steigen.｜費用會漲到什麼程度，還不清楚。
indem｜方法：藉由｜Man spart Strom, indem man Geräte ganz ausschaltet.｜把電器完全關掉，就能省電。
sodass｜結果：以致於｜Die Geräte sind ganz aus, sodass sie keinen Strom verbrauchen.｜電器完全關掉了，所以不耗電。
`;

export interface ConnectorSet {
  id: string;
  title: string;
  tip: string;
  rows: { word: string; when: string; de: string; zh: string }[];
}

export const CONNECTOR_SETS: ConnectorSet[] = [];
for (const line of SET_LINES.trim().split('\n')) {
  if (line.startsWith('@')) {
    const [id, title] = line.slice(1).split('｜');
    CONNECTOR_SETS.push({ id, title, tip: '', rows: [] });
    continue;
  }
  const set = CONNECTOR_SETS[CONNECTOR_SETS.length - 1];
  if (line.startsWith('!')) set.tip = line.slice(1);
  else {
    const f = line.split('｜');
    if (f.length !== 4) throw new Error(`connectorPairs/${set.id}: expected 4 fields: ${line}`);
    const [word, when, de, zh] = f;
    set.rows.push({ word, when, de, zh });
  }
}

/** The sets that tell a connector apart from others. */
export const setsOf = (c: Connector): ConnectorSet[] => {
  const own = [c.text, ...c.also].map(connectorKey);
  return CONNECTOR_SETS.filter((s) => s.rows.some((r) => own.includes(connectorKey(r.word))));
};

/** Written together and apart, it is not the same: vielmehr, viel mehr. */
export const TOGETHER: { one: string; oneZh: string; ex1: { de: string; zh: string }; two: string; twoZh: string; ex2: { de: string; zh: string } }[] = `
vielmehr｜而是｜Das ist kein Zufall, es ist vielmehr Absicht.｜這不是巧合，而是故意的。｜viel mehr｜多很多｜Das kostet viel mehr als früher.｜這比以前貴很多。
soweit｜就…的範圍｜Soweit ich weiß, ist er verheiratet.｜就我所知，他結婚了。｜so weit｜那麼遠；到這一步｜Es ist so weit, der Zug fährt ein.｜時候到了，火車進站了。
solange｜只要…期間｜Solange es regnet, warten wir.｜只要還在下雨，我們就等。｜so lange｜那麼久｜Warum dauert das so lange?｜為什麼要這麼久？
sobald｜一…就｜Sobald ich fertig bin, rufe ich an.｜我一弄好就打電話。｜so bald｜那麼快｜So bald kommt er nicht wieder.｜他不會那麼快再來。
nachdem｜在…之後（接句子）｜Nachdem er gegessen hatte, ging er.｜他吃完飯就走了。｜nach dem｜在…之後（接名詞）｜Nach dem Essen ging er.｜飯後他就走了。
trotzdem｜儘管如此｜Es regnet, trotzdem gehen wir raus.｜在下雨，我們還是要出門。｜trotz dem｜口語：儘管有（＋Dativ）｜Trotz dem Regen gehen wir raus.｜雖然下雨，我們還是要出門。
indem｜藉由｜Er hilft, indem er zuhört.｜他用傾聽來幫忙。｜in dem｜在…裡；…的那個（關係子句）｜Das Haus, in dem er wohnt, ist alt.｜他住的那棟房子很老。
seitdem｜自從、從那以後｜Seitdem er hier wohnt, ist er glücklich.｜他住在這裡之後很快樂。｜seit dem｜從…以來（接名詞）｜Seit dem Umzug ist er glücklich.｜搬家以來他很快樂。
`.trim().split('\n').map((l) => {
  const [one, oneZh, de1, zh1, two, twoZh, de2, zh2] = l.split('｜');
  return { one, oneZh, ex1: { de: de1, zh: zh1 }, two, twoZh, ex2: { de: de2, zh: zh2 } };
});

/**
 * One statement in the fields of a German clause: das Fest findet statt, obwohl es regnet.
 * The third cell holds the finite verb, or what takes its place.
 */
export const FIELDS: { kind: string; words: string; cells: [string, string, string, string, string]; note: string }[] = [
  { kind: 'K', words: 'doch, denn, aber, sondern', cells: ['doch', 'das Fest', 'findet', 'im Freien', 'statt'], note: '站在第 0 位，後面的句子完全不變。' },
  { kind: 'Adv', words: 'dennoch, jedoch, daher, zudem', cells: ['', 'dennoch', 'findet', 'das Fest im Freien', 'statt'], note: '佔掉第一位，主詞退到動詞後面。' },
  { kind: 'Adv', words: '（放在句中）', cells: ['', 'das Fest', 'findet', 'dennoch im Freien', 'statt'], note: '主詞在第一位時，副詞跟在動詞後面。意思一樣。' },
  { kind: 'Sub', words: 'obwohl, sofern, zumal, sodass', cells: ['', '', 'obwohl', 'es stark', 'regnet'], note: '它佔走了動詞的位子，動詞只好到最後。' },
  { kind: 'P', words: 'trotz, angesichts, infolge', cells: ['', 'trotz des Regens', 'findet', 'das Fest im Freien', 'statt'], note: '跟名詞合起來算一個成分，佔第一位。' },
];

/** The same statement as clause, as two sentences, and as a noun. */
export const CONVERSIONS: { zh: string; words: [string, string, string]; sub: string; adv: string; prep: string; meaning: string }[] = [
  {
    zh: '儘管', words: ['obwohl', 'dennoch, trotzdem', 'trotz, ungeachtet'], meaning: '雖然下大雨，音樂會還是照常舉行。',
    sub: 'Obwohl es stark regnete, fand das Konzert statt.', adv: 'Es regnete stark, dennoch fand das Konzert statt.', prep: 'Trotz des starken Regens fand das Konzert statt.',
  },
  {
    zh: '因為', words: ['weil, da', 'daher, deshalb', 'aufgrund, wegen'], meaning: '因為號誌故障，列車取消。',
    sub: 'Da ein Signal defekt war, fiel der Zug aus.', adv: 'Ein Signal war defekt, daher fiel der Zug aus.', prep: 'Aufgrund eines defekten Signals fiel der Zug aus.',
  },
  {
    zh: '相較之下', words: ['während, wohingegen', 'hingegen, dagegen', 'im Gegensatz zu'], meaning: '南部很熱，北部則維持涼爽。',
    sub: 'Während es im Süden heiß ist, bleibt es im Norden kühl.', adv: 'Im Süden ist es heiß, im Norden hingegen bleibt es kühl.', prep: 'Im Gegensatz zum Süden bleibt es im Norden kühl.',
  },
  {
    zh: '方法', words: ['indem', 'dadurch, so', 'durch, mithilfe'], meaning: '公司藉由關閉分店來省錢。',
    sub: 'Die Firma spart Geld, indem sie Filialen schließt.', adv: 'Die Firma schließt Filialen. Dadurch spart sie Geld.', prep: 'Durch die Schließung von Filialen spart die Firma Geld.',
  },
  {
    zh: '目的', words: ['damit, um … zu', 'deshalb, dazu', 'zu, zwecks'], meaning: '為了減少事故，現在限速三十公里。',
    sub: 'Um die Zahl der Unfälle zu senken, gilt nun Tempo 30.', adv: 'Die Zahl der Unfälle soll sinken. Deshalb gilt nun Tempo 30.', prep: 'Zur Senkung der Unfallzahlen gilt nun Tempo 30.',
  },
  {
    zh: '之後', words: ['nachdem', 'danach, anschließend', 'nach, im Anschluss an'], meaning: '會議結束後，她向媒體發言。',
    sub: 'Nachdem die Sitzung beendet war, sprach sie mit der Presse.', adv: 'Die Sitzung endete, anschließend sprach sie mit der Presse.', prep: 'Im Anschluss an die Sitzung sprach sie mit der Presse.',
  },
  {
    zh: '同時', words: ['während', 'währenddessen, unterdessen', 'während'], meaning: '談判期間，外面有數百人示威。',
    sub: 'Während drinnen verhandelt wurde, demonstrierten draußen Hunderte.', adv: 'Drinnen wurde verhandelt, währenddessen demonstrierten draußen Hunderte.', prep: 'Während der Verhandlungen demonstrierten draußen Hunderte.',
  },
  {
    zh: '如果', words: ['wenn, falls, sofern', 'dann', 'bei, im Falle'], meaning: '如果輸球，教練就會離開。',
    sub: 'Falls die Mannschaft verliert, geht der Trainer.', adv: 'Vielleicht verliert die Mannschaft. Dann geht der Trainer.', prep: 'Im Falle einer Niederlage geht der Trainer.',
  },
];

/** What the shape of a connector says about its place in the clause. */
export const SHAPES: { shape: string; words: string; place: string; why: string }[] = [
  { shape: 'da(r)-, hier-', words: 'daher, daraufhin, dagegen, dadurch, hierzu', place: '動詞第二位', why: 'da- 就是「那件事」，指前一句。例外：damit 當「為了」時動詞放最後。' },
  { shape: 'dem-, -dem', words: 'demnach, demzufolge, demgegenüber, zudem, trotzdem', place: '動詞第二位', why: 'dem 也是「那件事」。例外：nachdem、indem 動詞放最後，seitdem 兩種都行。' },
  { shape: '-dessen', words: 'infolgedessen, stattdessen, währenddessen, unterdessen', place: '動詞第二位', why: 'dessen 是「那件事的」：infolge dessen＝因為那件事。' },
  { shape: 'wo(r)-, wes-', words: 'wobei, wodurch, wonach, woraufhin, wohingegen, weshalb', place: '動詞放最後', why: '跟關係子句一樣接在逗號後面：daraufhin 動詞第二，woraufhin 動詞最後。' },
  { shape: 'so-', words: 'sofern, soweit, solange, sobald, sodass', place: '動詞放最後', why: '例外：somit 是副詞，sowie 只是「以及」。' },
  { shape: '-lich, -halb, -seits', words: 'folglich, schließlich, deshalb, andererseits', place: '動詞第二位', why: '例外：weshalb 動詞放最後；hinsichtlich、bezüglich、innerhalb、jenseits 是介系詞，後面接名詞。' },
];

export interface ConnectorQuestion {
  id: string;
  /** With ＿＿＿ where the answer goes. */
  sentence: string;
  zh: string;
  answer: string;
  /** In alphabetical order, each with the reason it is right or wrong. */
  options: { text: string; why: string }[];
}

/** id｜sentence with _｜translation｜right=why｜wrong=why｜wrong=why */
export const parseQuestions = (lines: string): ConnectorQuestion[] => lines.trim().split('\n').map((l) => {
  const f = l.split('｜');
  if (f.length !== 6) throw new Error(`connectorPairs quiz: expected 6 fields: ${l}`);
  const [id, sentence, zh, ...rest] = f;
  const options = rest.map((x) => { const [text, ...why] = x.split('='); return { text, why: why.join('=') }; });
  return { id, sentence, zh, answer: options[0].text, options: [...options].sort((a, b) => a.text.localeCompare(b.text, 'de')) };
});

export const CONNECTOR_QUIZ = parseQuestions(`
voll｜Das Restaurant ist sehr teuer. _ ist es jeden Abend voll.｜那間餐廳很貴，卻每晚客滿。｜Dennoch=這麼貴照理不會客滿，結果還是客滿。｜Folglich=「可見、因此」：貴不會推論出客滿。｜Andernfalls=「否則」：前面沒有要求任何事。
mieten｜Im Westen sinken die Mieten, im Osten _ steigen sie.｜西部房租下降，東部則上漲。｜hingegen=西部和東部兩個對象在比較。｜folglich=西部下降推論不出東部上漲。｜trotz=是介系詞，後面要接名詞。
proteste-gen｜_ der Proteste hält die Regierung an ihrem Plan fest.｜儘管有抗議，政府仍堅持計畫。｜Ungeachtet=介系詞＋Genitiv：der Proteste。｜Obwohl=後面要接有動詞的子句，這裡只有名詞。｜Dennoch=副詞，後面要直接接動詞。
proteste-sub｜_ die Proteste anhalten, bleibt die Regierung bei ihrem Plan.｜雖然抗議持續，政府仍維持計畫。｜Obwohl=動詞 anhalten 在最後，所以是從屬連接詞。｜Dennoch=是副詞，後面會是 Dennoch halten …，動詞第二位。｜Trotz=是介系詞，後面不能接整個句子。
proteste-adv｜Die Proteste halten an. _ bleibt die Regierung bei ihrem Plan.｜抗議持續，政府仍維持計畫。｜Dennoch=自成一句，動詞 bleibt 緊接在後。｜Obwohl=動詞會在最後：Obwohl die Regierung … bleibt。｜Trotz=是介系詞，後面要接名詞。
grenze｜_ der Grenze gelten andere Gesetze.｜邊界的另一邊適用不同的法律。｜Jenseits=介系詞＋Genitiv：界線的另一邊。｜Jedoch=是「但是」，不能接名詞的 Genitiv。｜Indem=「藉由」，後面要接子句。
aerzte｜Den Ärzten _ ist sein Zustand stabil.｜據醫師表示，他的狀況穩定。｜zufolge=放在 Dativ 名詞後面，說消息來源。｜infolge=「由於」，而且要放在名詞前面。｜laut=意思對，但是要放在名詞前面：Laut den Ärzten …
unfall｜_ des Unfalls blieb die Autobahn stundenlang gesperrt.｜由於這場車禍，高速公路封閉了好幾小時。｜Infolge=介系詞＋Genitiv：事件的後果。｜Infolgedessen=副詞，本身已經包含「那件事」，後面不接名詞。｜Demnach=「據此」，後面不接名詞。
beweise｜Das Verfahren wurde _ Beweisen eingestellt.｜訴訟因證據不足而終止。｜mangels=「因為缺乏」，法院新聞的固定說法。｜zufolge=「根據…說」，而且要放在名詞後面。｜zumal=「何況」，後面要接子句。
strecke｜Der Zug fällt aus, _ die Strecke gesperrt ist.｜火車取消，因為路線封閉。｜da=動詞 ist 在最後，所以是從屬連接詞。｜denn=意思對，但後面是主句：denn die Strecke ist gesperrt。｜nämlich=不能放在句首，要跟在動詞後面。
bekannt｜_ bekannt ist, gab es keine Verletzten.｜就目前所知，無人受傷。｜Soweit=講範圍：知道的部分是這樣。｜Sofern=講條件：「如果大家知道的話」，不通。｜Solange=講時間：「在大家知道的期間」，不通。
vertrag｜Der Vertrag verlängert sich, _ niemand kündigt.｜只要沒有人終止，合約就會延長。｜sofern=條件成立才算，動詞放最後。｜andernfalls=「否則」是副詞，動詞要在第二位，意思也相反。｜sodass=「以致於」：延長不會造成沒有人終止。
regen｜Wir feiern im Garten, _, es regnet.｜我們在花園慶祝，除非下雨。｜es sei denn=「除非」，後面是主句：es regnet。｜sofern=變成「只要下雨就在花園慶祝」，而且後面不加逗號。｜zumal=「何況」：下雨不是在花園慶祝的理由。
strom｜Bitte zahlen Sie bis Freitag. _ wird der Strom abgestellt.｜請在星期五前付款，否則將斷電。｜Andernfalls=要求沒做到的後果。｜Somit=「於是」：付了款不會因此斷電。｜Sofern=後面要接子句，動詞放最後。
krank｜Er ist _ krank, aber er kommt trotzdem ins Büro.｜他雖然生病，還是來上班。｜zwar=跟後面的 aber 成對：先讓一步。｜und zwar=「具體來說」，用來補充細節，不跟 aber 成對。｜sowohl=要配 als auch。
mai｜Die Lieferung kommt später, _ erst im Mai.｜貨會晚到，要到五月才來。｜und zwar=補上更精確的時間。｜zwar=要有後面的 aber。｜sondern=前面要有否定。
feuer｜Im Stadion brach ein Feuer aus, _ die Zuschauer ins Freie flüchteten.｜球場起火，觀眾隨即逃到戶外。｜woraufhin=wo- 開頭，動詞 flüchteten 放最後。｜daraufhin=意思對，但動詞要在第二位：daraufhin flüchteten die Zuschauer。｜infolge=介系詞，後面要接名詞。
zeuge｜Ein Zeuge rief die Polizei. _ flüchteten die Männer.｜一名目擊者報警，那些男子隨即逃跑。｜Daraufhin=da- 開頭的副詞，動詞緊接在後。｜Woraufhin=wo- 開頭的動詞要放最後，也不會另起一句。｜Nachdem=要接子句，動詞放最後。
sparen｜Die Stadt spart Geld, _ sie die Beleuchtung reduziert.｜市府藉由減少照明來省錢。｜indem=說明方法，動詞放最後。｜mittels=是介系詞，後面要接名詞。｜dadurch=是副詞，後面要接 dass，或自成一句。
kamera｜_ einer Kamera wurde der Täter gefunden.｜藉助一臺攝影機找到了嫌犯。｜Mithilfe=介系詞＋Genitiv：用工具。｜Indem=後面要接子句，不能只接名詞。｜Zugunsten=「為了…的好處」：不是為了攝影機。
rueckschritt｜Das ist kein Fortschritt. _ ist es ein Rückschritt.｜這不是進步，倒不如說是退步。｜Vielmehr=糾正前一句，另起一句，動詞在第二位。｜Sondern=不能另起一句，後面也不會是動詞。｜Zudem=「此外」：這裡是糾正，不是補充。
stadion｜Die Stadt baut kein neues Stadion. _ saniert sie das alte.｜市府不蓋新球場，而是整修舊的。｜Stattdessen=副詞，自成一句：改做這件。｜Statt=介系詞，後面要接名詞或 zu 不定式。｜Andernfalls=「否則」：前面沒有提出要求。
wohnungen｜_ eines Stadions entstehen dort Wohnungen.｜那裡不蓋球場，而是蓋住宅。｜Statt=介系詞＋Genitiv。｜Stattdessen=副詞，後面不能接名詞的 Genitiv。｜Wohingegen=「而…則」，後面要接子句。
laufen｜Er kann kaum stehen, _ laufen.｜他連站都站不太住，更別說走路了。｜geschweige denn=前面有否定意味的 kaum，再往上加一級。｜sowie=「以及」：變成站和走都勉強可以。｜zumal=「何況」是理由，後面要接完整子句。
laerm｜Der Lärm ist schlimm, _ wir auch nachts arbeiten.｜噪音很嚴重，何況我們晚上也要工作。｜zumal=再加一個理由，動詞 arbeiten 在最後。｜nämlich=不能放在子句的開頭。｜denn=後面要接主句：denn wir arbeiten auch nachts。
zugang｜Die Zahl der Opfer ist unklar. Das Gebiet ist _ nicht erreichbar.｜受害人數不明，因為那個地區無法到達。｜nämlich=跟在動詞後面，解釋前一句。｜denn=意思對，但是要放在句子最前面。｜folglich=方向反了：到不了是原因，不是結果。
umfrage｜Das Institut befragte 1.000 Menschen. _ ist jeder Zweite unzufrieden.｜該機構訪問了一千人，結果顯示每兩人就有一人不滿。｜Demnach=前一句是調查，這一句轉述結果。｜Dennoch=「儘管如此」：做調查不會讓人比較滿意。｜Indem=後面要接子句，動詞放最後。
ermittlungen｜_ der Ermittlungen wurden zwei Wohnungen durchsucht.｜偵查過程中搜索了兩間住處。｜Im Zuge=介系詞＋Genitiv：行動推進的過程中。｜Zufolge=「根據」，要放在 Dativ 名詞後面。｜Sobald=後面要接子句，動詞放最後。
minuten｜Das Gebäude brannte _ weniger Minuten nieder.｜那棟建築短短幾分鐘就燒毀了。｜binnen=「在…之內」，用來講時間。｜jenseits=「超出、另一邊」，講的是界線。｜seitdem=連接詞或副詞，後面不能接名詞。
wichtig｜Das Thema ist zu wichtig, _ man es ignorieren könnte.｜這個議題太重要，不能忽視。｜als dass=跟前面的 zu 成對：「太…而不能」。｜sodass=「以致於」：變成重要到可以忽視。｜indem=「藉由」：忽視不是方法。
studie｜Die Studie ist _ neu, als sie alle Länder vergleicht.｜這份研究新在它比較了所有國家。｜insofern=跟後面的 als 成對：就這一點來說。｜sofern=「如果」是連接詞，不能放在形容詞前面。｜inwiefern=「在哪方面」用在間接問句。
frist｜_ dem Vertrag endet die Frist im Mai.｜依照合約，期限到五月為止。｜Gemäß=依照規定，接 Dativ：dem Vertrag。｜Hinsichtlich=接 Genitiv，要說 des Vertrags，意思也不同。｜Demgemäß=副詞「據此」，後面不接名詞。
front｜Die Verhandlungen dauern an. _ wird an der Front weiter gekämpft.｜談判仍在進行，與此同時前線繼續交戰。｜Unterdessen=鏡頭轉到另一邊，動詞緊接在後。｜Während=後面要接子句（動詞最後）或名詞。｜Infolgedessen=「因此」：談判不是交戰的原因。
hotel｜Das Hotel ist schön, _ etwas laut.｜旅館很漂亮，只是有點吵。｜allerdings=先稱讚，再補一個缺點。｜hingegen=要有第二個對象來比較。｜folglich=「因此」：漂亮不會導致吵。
jubilaeum｜_ des Jubiläums gibt es ein großes Konzert.｜為了慶祝週年，將舉辦大型音樂會。｜Anlässlich=值此紀念、慶祝的場合。｜Mangels=「因為缺乏」：週年並沒有缺。｜Nachdem=後面要接子句，不能只接名詞。
personal｜Die Kosten steigen. _ kommt, dass Personal fehlt.｜成本上升，再加上人手不足。｜Hinzu=Hinzu kommt, dass …：再加上一件事。｜Zudem=意思對，但句型不同：Zudem fehlt Personal。｜Darüber hinaus=意思對，但不跟 kommt, dass 連用。
`);

/** The sentence with the answer in it. */
export const solved = (x: ConnectorQuestion) => x.sentence.replace('_', x.answer);
