/**
 * What each piece of a German word means, for the word breakdown: prefixes,
 * suffixes, and roots grouped under the word they come from, so that Stand,
 * Verstand and zuständig all point back to stehen. Every piece used in a word
 * list must be here (breakdown.test.ts).
 */
export interface Affix {
  /** Lowercase spellings that count as this affix. */
  forms: string[];
  gloss: string;
  en: string;
  /** The English piece it is related to, perhaps with a word that has it: a-（arise）. */
  cognate?: string;
  /** Extra remark for the affix table: reliability, gender, traps. */
  note?: string;
}

const affixes = (lines: string): Affix[] =>
  lines.trim().split('\n').map((l) => {
    const [forms, gloss, en, cognate, note] = l.split('｜');
    return { forms: forms.split(' '), gloss, en, ...(cognate ? { cognate } : {}), ...(note ? { note } : {}) };
  });

/** forms｜meaning｜English｜English cognate, if a useful one｜remark */
export const PREFIXES: Affix[] = affixes(`
be｜對…做；加上、使…｜make, cover with｜be-（befriend）｜把動作指向受詞（beantworten），或給它加上某物（belasten 加上負擔）
ver｜變成；弄掉、走掉；過頭、弄錯｜become; away; wrongly｜for-（forget）｜意思最多的前綴，要看詞根：verschärfen 變尖銳、verschieben 推到別處、verlaufen 走錯
ent｜去除、離開；開始｜away, un-; begin｜｜entlasten 拿掉負擔、entsorgen 處理掉、entstehen 產生
er｜做到、得到；變成｜achieve; become｜a-（arise）｜erreichen 達到、erhöhen 變高、erkranken 生病
zer｜弄碎、弄壞｜to pieces｜｜zerstören、zerbrechen：幾乎都是「碎掉」
miss｜錯、不好｜wrongly, badly｜mis-｜Missstand、missverstehen
ge｜（集合、結果；或過去分詞的 ge-）｜(together; result; participle)｜｜名詞多半是「一整群」或「結果」：Gebäude、Gespräch
emp｜（ent- 的變體，只在 empfangen、empfehlen、empfinden）｜(variant of ent-)
un｜不、沒有；糟糕的｜un-, not｜un-｜unabhängig 不依賴、Unwetter 壞天氣
ur｜最初的、根源的｜original｜｜Ursache 最初的事 → 原因、Urlaub、Urteil
ab｜離開、往下、去掉｜off, away｜off｜abschaffen 廢除、ablehnen 拒絕、Abkommen
an｜靠上、朝向、開始｜on, at; begin｜on｜ankündigen 朝外告知、Anhang 掛在上面、anfangen
auf｜往上、打開、在上面｜up, open, on｜up｜Aufschwung 往上盪、auffordern、aufnehmen
aus｜出去、結束、完成｜out; finish｜out｜auslösen 放出去、Ausstieg 下車 → 退出、ausbilden
bei｜在旁邊、附加｜by, with｜by｜beifügen 附上、Beitritt 踏到旁邊 → 加入
da dar｜在那裡｜there｜there｜darstellen 擺出來 → 呈現
durch｜穿過、徹底｜through｜through｜Durchsuchung 徹底找、durchsetzen 推到底
ein｜進去、往內｜in, into｜in｜Einmarsch 進軍、einbrechen 往內塌、eindämmen
empor｜往高處｜upward
entgegen｜迎面、相對｜toward, against｜｜entgegenkommen 迎著走過來 → 通融
fern｜遠｜far｜far
fest｜牢固｜firmly｜fast｜festnehmen 牢牢抓住 → 逮捕、feststellen
fort｜往前、繼續；離開｜onward; away｜forth｜Fortschritt 往前的一步 → 進步
frei｜自由、放開｜free｜free｜freigeben 放行、freisprechen 判無罪
gegen｜對著、反對｜against｜against
gegenüber｜面對｜opposite
ant｜對著、回應（只在 Antwort）｜against, in reply｜an-（answer）
heim｜回家｜home｜home
in｜在…裡面｜in｜in
zuvor｜事先｜beforehand
kennen｜認識｜know｜ken
klar｜清楚、弄妥｜clear, sorted｜clear｜klarkommen 應付得來、klarstellen 澄清
her｜往這邊來、出來｜toward here; out｜｜herstellen 製造、Herkunft
herab｜往下來｜down (here)
heran｜靠近過來｜near, up to
herauf｜往上來｜up (here)
heraus｜出來｜out｜｜Herausforderung 把人叫出來 → 挑戰
herbei｜過來｜over here
herein｜進來｜in (here)
herüber｜從那邊過來｜over (here)
herum｜繞著、到處｜around
herunter｜往下來｜down (here)
hervor｜往前出來｜forth, out｜｜hervorheben 舉到前面 → 強調
hin｜往那邊去｜toward there｜｜hinweisen 指過去 → 指出、hinsichtlich
hinab｜往下去｜down (there)
hinauf｜往上去｜up (there)
hinaus｜出去｜out (there)
hinein｜進去｜into
hinter｜在後面｜behind｜behind｜Hintergrund 後面的底 → 背景
hinüber｜到那邊去｜over (there)
hinunter｜往下去｜down (there)
hinzu｜另外加上｜in addition
los｜鬆開、出發｜loose, off｜loose
mit｜一起、跟著｜with, along｜｜mitteilen 分給大家 → 通知
nach｜在後面、跟著｜after｜｜Nachfrage 跟在後面問 → 需求、nachvollziehen
neben｜在旁邊、附帶｜beside, side-｜｜Nebenwirkung 副作用
nieder｜往下｜down｜nether｜Niederlassung 坐下來 → 據點
rück｜往回（zurück）｜back｜｜Rücktritt 往回踏 → 辭職、Rückgang
statt｜地方（Statt）｜place｜stead
teil｜部分｜part｜deal
über｜在上面、越過、超過｜over, across｜over｜Überstunde 超過的小時、Überblick
um｜圍繞；改變、轉換；倒下｜around; change; over｜｜Umwelt 周圍的世界、Umsatz、umsetzen
unter｜在下面｜under｜under｜Unterlage 墊在下面的 → 文件
voll｜滿、完全｜full｜full｜vollziehen 走完 → 執行
vor｜在前面、事先｜before, fore-｜fore-｜Vorwurf 丟到面前 → 指責、Vorsorge
voran｜往前｜ahead｜｜vorantreiben 往前趕 → 推動
voraus｜預先、在前面｜ahead, in advance｜｜Voraussetzung 先放在前面的 → 前提
vorbei｜經過、過去｜past
vorüber｜過去｜past, over｜｜vorübergehend 會過去的 → 暫時的
bevor｜在前面、將要｜before｜before｜bevorstehen 站在前面 → 即將來臨
wahr｜真的；注意到（wahrnehmen）｜true; perceive
weg｜離開、不見｜away｜away
weiter｜繼續、更遠｜further, on｜wider｜weiterleiten 繼續傳下去 → 轉寄
wider｜反對、對抗；反射｜against｜with-（withstand）｜Widerstand 對著站 → 抵抗。和 wieder「再」不同
wieder｜再、重新｜again
zu｜往、向；關上；額外｜to; shut; extra｜to｜Zugeständnis、Zuschuss 額外投進去的 → 補助
zurecht｜弄妥當｜right, in order
zurück｜往回｜back｜｜zurückweisen 指回去 → 駁斥
zusammen｜一起｜together｜｜Zusammenhang 掛在一起 → 關聯
zwischen｜在中間｜between｜betwixt｜Zwischenfall 中途掉下來的事 → 意外
`);

export const SUFFIXES: Affix[] = affixes(`
ung｜名詞：動作或結果｜-ing, -tion｜-ing｜一定是 die，複數 -en
heit keit｜名詞：性質、狀態｜-ness, -ity｜-hood｜一定是 die；-keit 接在 -ig、-lich、-bar、-sam 後面
schaft｜名詞：團體、關係、狀態｜-ship｜-ship｜一定是 die
nis｜名詞：結果、狀態｜-ness｜-ness｜das 或 die 都有：das Bündnis、die Erlaubnis；複數 -nisse
tum｜名詞：狀態、整體｜-dom｜-dom｜多為 das（Wachstum），但 der Reichtum、der Irrtum
ling｜名詞：…的人（或物）｜-ling｜-ling｜一定是 der
er｜…的人、做這件事的人（或工具）｜-er｜-er｜der；女性加 -in。從形容詞或分詞來的（Vorgesetzter）照形容詞變化
ant｜…的人｜-ant｜-ant｜der，n-Deklination：den Lieferanten
ist｜…的人、…主義者｜-ist｜-ist｜der，n-Deklination：den Zivilisten
chen lein｜小的、可愛的｜little ...｜-kin｜一定是 das，母音常變音
ei｜名詞：做這行的地方；一直做這件事｜-ery｜｜一定是 die
e｜名詞（從動詞或形容詞變來）｜(makes nouns)｜｜多為 die：Umfrage、Dürre
de｜名詞｜(makes nouns)｜-th｜多為 die
ut｜名詞（只在 die Armut）｜(makes nouns)
en n｜（詞尾：動詞直接當名詞，或過去分詞）｜(-ing as a noun; -en participle)｜-en｜動詞當名詞一定是 das：das Abkommen、das Unternehmen
end｜正在…的（現在分詞）｜-ing｜｜anhaltend 一直持續著的
et t iert｜被…的、已經…的（過去分詞）｜-ed｜-ed｜befristet 加上期限的
ier｜（外來動詞 -ieren）｜(makes verbs)
lich｜形容詞：…的、有關…的｜-ly, -al｜-ly｜angeblich、gesellschaftlich
ig｜形容詞：有…的、…性質的｜-y, -ful｜-y｜endgültig、nachhaltig
isch｜形容詞：…的（有時帶貶義）｜-ish, -ic｜-ish
bar｜可以被…的｜-able｜｜belastbar 能承受負擔的、nachvollziehbar 能理解的
sam｜形容詞：有…傾向的｜-some｜-some
haft｜形容詞：像…的、帶有…的｜-like, -ful
los｜沒有…的｜-less｜-less｜beispiellos 沒有前例的、reibungslos
voll｜充滿…的｜-ful｜-ful
reich｜有很多…的｜rich in｜rich
arm｜缺少…的｜low in
mäßig｜按照…的、…方面的｜in terms of, -wise
wert｜值得…的｜worth ...-ing｜worth
würdig｜值得、配得上…的｜worthy of｜worthy
fähig｜有能力…的｜capable of
igen｜（把前面的詞變成動詞）｜(makes verbs)｜｜benachteiligen、beschuldigen
falls｜在…的情況下｜in case of
weise｜以…的方式｜-wise, -ly｜-wise
`);

export const LINKS = new Set(['s', 'es', 'n', 'en', 'ens']);

/**
 * base｜other spellings inside words｜meaning｜English｜English cognate. The base
 * itself always counts. The cognate is a word of the same origin, checked against
 * Wiktionary, often no translation: werfen is throw, its cognate is warp. Left out
 * when it would not help. Words that only look alike (Art, art) do not belong here.
 */
const ROOT_LINES = `
schaffen｜｜弄成、辦到｜manage, create｜shape
Abschied｜abschieden｜告別｜farewell
achten｜acht｜注意、重視｜respect, heed
ähn｜｜相像｜alike, similar
Alter｜｜年紀、老年｜age｜old
Amt｜｜公職、官署｜office
Anspruch｜anspruchen anspruchs｜要求的權利｜claim, entitlement
Antrag｜antragen｜申請｜application, motion
Antwort｜antworten｜回答｜answer
Anwalt｜｜律師｜lawyer
Arbeit｜arbeiten arbeits｜工作｜work
arm｜｜貧窮的｜poor
Arm｜armen｜手臂｜arm｜arm
Art｜｜種類、物種｜kind, species
Asyl｜｜庇護｜asylum｜asylum
Bahn｜｜鐵路、軌道｜railway, track
bauen｜bäud bau｜建造｜build
Behörde｜behörd｜官署（和 gehören 同源）｜authority
bereit｜bereiten｜準備好的｜ready｜ready
besser｜bessern｜更好的｜better｜better
Betrieb｜｜企業、營運｜business, operation
beugen｜｜彎｜bend｜bow
bieten｜｜提供｜offer｜bid
bilden｜bild｜培養、形成｜form, educate
binden｜bind bünd bund bündet｜綁、結合｜bind, tie｜bind
Berg｜birg｜山｜mountain｜iceberg
blicken｜blick｜看｜look
blind｜blinden｜瞎的｜blind｜blind
bluten｜｜流血｜bleed｜bleed
blühen｜｜開花｜bloom｜bloom
Bote｜bot｜信使｜messenger
brennen｜brand｜燃燒｜burn｜burn
brauchen｜brauch｜需要、使用｜need, use
brauen｜brauer｜釀酒｜brew｜brew
brechen｜brech bruch｜打破、斷裂｜break｜break
bringen｜｜帶來｜bring｜bring
Brot｜bröt｜麵包｜bread｜bread
Buch｜büch bücher｜書｜book｜book
Bach｜bäch｜小溪｜stream, brook
backen｜bäcker｜烘焙｜bake｜bake
Baum｜bäum｜樹｜tree｜beam
denken｜dacht dächt danke｜想｜think｜think
danken｜dank｜感謝｜thank｜thank
dauern｜｜（bedauern 裡的 dauern 和「持續」不同源）｜(in bedauern: regret)
decken｜｜蓋｜cover｜deck
dem｜｜那個（與格）｜that, the
der｜｜這個、那個｜that, the｜the
deuten｜deut｜指、解釋｜point, interpret
dienen｜dienst｜服務、勤務｜serve
drängen｜dräng｜推擠、逼迫｜push, press｜throng
drohen｜droh｜威脅｜threaten
drücken｜druck drück drucker｜壓、印｜press
dulden｜duld｜忍受｜tolerate
Durst｜dursten｜口渴｜thirst｜thirst
Damm｜dämmen｜堤防｜dam｜dam
Dorf｜dörf｜村莊｜village｜thorp
dürr｜｜乾枯的｜dry, withered
Ehre｜ehr ehren｜榮譽｜honor
eigen｜｜自己的｜own｜own
eignen｜eign｜適合｜suit, be fit｜own
einander｜｜彼此｜one another｜one another
vereinbar｜einbar einbaren｜合成一（ein）的｜compatible
einfach｜einfachen｜簡單的｜simple
Einfluss｜einflussen｜影響｜influence
einig｜｜一致的（來自 ein「一」）｜agreed, united
Ende｜end enden｜結束｜end｜end
Energie｜｜能源｜energy｜energy
eng｜｜狹窄的｜narrow
ein｜｜一｜one｜one
Erbe｜erben｜遺產｜inheritance
Erde｜erd｜地球、土地｜earth｜earth
essen｜ess｜吃｜eat｜eat
Fach｜｜專業、科目｜subject, field
fähig｜fäh｜有能力的｜capable
fahren｜fahr fahrt｜行駛、走｜drive, go｜fare
Gefahr｜fähr fährden｜危險｜danger｜fear
fallen｜fall｜掉落｜fall｜fall
fangen｜fang｜抓｜catch｜fang
fassen｜fass｜抓住｜grasp, seize
empfehlen｜fehlens｜推薦（這裡的 fehlen 不是「缺少」）｜recommend
fern｜fernen｜遠的｜far｜far
fest｜festigen｜牢固的｜firm, fixed｜fast
fett｜｜脂肪｜fat｜fat
finden｜find｜找到｜find｜find
Flamme｜flammen｜火焰｜flame｜flame
fliegen｜｜飛｜fly｜fly
fließen｜fluss｜流｜flow｜fleet
fliehen｜flücht｜逃｜flee｜flee
folgen｜folg folge｜跟隨、後果｜follow｜follow
fordern｜forder｜要求｜demand
fragen｜frag｜問｜ask
frei｜freien｜自由的｜free｜free
freuen｜freud｜高興｜be glad
Freund｜freunden｜朋友｜friend｜friend
Frieden｜｜和平｜peace
frieren｜｜冷、凍｜freeze｜freeze
Frist｜｜期限｜time limit
früh｜｜早的｜early
Funktion｜funktions｜功能｜function｜function
fördern｜förder｜往前推、促進｜promote｜further
fügen｜füg｜接合｜join
fühlen｜｜感覺｜feel｜feel
führen｜führ｜帶領｜lead
füllen｜｜裝滿｜fill｜fill
für｜｜為、替｜for｜for
fürchten｜｜害怕｜fear｜fright
geben｜geb gabe gegeben｜給｜give｜give
gehen｜geh gang gäng｜走｜go｜go
Gas｜｜氣體｜gas｜gas
gegen｜gegnen｜對著｜against｜against
geheim｜｜秘密的｜secret
Geist｜｜精神｜mind, spirit｜ghost
Geiz｜｜貪、吝嗇｜greed, stinginess
gelten｜gelt gült｜有效；償還｜be valid; repay｜yield
ordnen｜ordn geordnet｜排列、安排｜order, arrange｜order
Gesetz｜｜法律（被「設定」setzen 下來的）｜law
setzen｜setz satz gesetzt｜放、設｜set, put｜set
vergessen｜gessen｜（只在 vergessen「忘記」）｜(in vergessen: forget)｜forget
gesund｜｜健康的｜healthy｜sound
Gewähr｜｜保證｜guarantee
Gier｜gierig｜貪求｜greed
beginnen｜ginnen｜（只在 beginnen「開始」）｜begin｜begin
Gipfel｜｜山頂｜summit
glauben｜glaub gläub｜相信｜believe｜believe
gleich｜gleichen｜相同的｜same, equal｜alike
gleiten｜gleit｜滑動｜glide｜glide
Glück｜｜幸運｜luck, happiness｜luck
graben｜｜挖｜dig｜grave
greifen｜griff｜抓｜grip, grab｜grip
Grund｜gründen gründ｜底、基礎、理由｜ground; reason｜ground
groß｜größ größern｜大的｜big, great｜great
grüßen｜｜打招呼｜greet｜greet
Gunst｜günst｜有利、好處｜favor
gut｜güt｜好的｜good｜good
haben｜｜有｜have｜have
Haft｜｜監禁｜custody
halten｜halt hältnis hält｜握住、保持｜hold｜hold
handeln｜handl｜處理、交易（來自 Hand「手」）｜act, trade｜handle
hängen｜hang häng hängig｜掛｜hang｜hang
Haupt｜｜主要的（原意「頭」）｜main (head)｜head
Haus｜häus｜房子、家｜house｜house
heben｜heb｜舉起｜lift｜heave
Heer｜｜軍隊｜army
Heim｜｜家｜home｜home
Herr｜｜主人｜lord, master
helfen｜hilf｜幫助｜help｜help
hindern｜｜妨礙｜hinder｜hinder
hoch｜höh｜高的｜high｜high
Hof｜｜庭院、宮廷；（法）院｜court, yard
hoffen｜hoffnungs｜希望｜hope｜hope
holen｜｜拿、接｜fetch｜haul
Hunger｜hungern｜飢餓｜hunger｜hunger
hören｜hör｜聽｜hear｜hear
Hund｜hünd｜狗｜dog｜hound
impfen｜impf｜接種｜vaccinate
inner｜innern｜內在的｜inner｜inner
Kampf｜kämpfen kämpf｜戰鬥｜fight, struggle
kennen｜kenn kennt kannt｜認識、知道｜know｜ken
Kanzler｜｜總理｜chancellor｜chancellor
jagen｜jag jagd｜追、打獵｜chase, hunt
kaufen｜kauf｜買｜buy｜cheap
kehren｜kehrs kehr｜轉、掃｜turn; sweep
Kette｜｜鏈子｜chain｜chain
Kind｜kinder｜孩子｜child｜kin
klagen｜klag｜控訴、抱怨｜complain, sue
Klima｜｜氣候｜climate｜climate
klar｜klär klären｜清楚的｜clear｜clear
kochen｜｜煮｜cook｜cook
kommen｜komm kunft künft｜來｜come｜come
Konkurrenz｜｜競爭｜competition
Kosten｜｜費用｜costs｜costs
Kraft｜kräft kräfte｜力量；人力｜strength, force｜craft
krank｜kranken kränk｜生病的｜sick
kriegen｜｜得到（口語）｜get
Kunde｜kundigen künd kündigen kündig｜消息、告知；（der Kunde）客戶｜news; customer
Kurbel｜kurbeln｜曲柄｜crank
kurz｜kürzen kürz｜短的｜short｜curt
laden｜lad｜邀請、裝載｜load; invite｜laden
Lager｜lagern｜營地｜camp, store｜lair
Land｜lande｜土地、國家｜land, country｜land
lassen｜lass läss verlässig｜讓、留下｜let, leave｜let
Last｜lasten｜負擔｜load, burden
erlauben｜laub｜允許｜allow
laufen｜lauf läuf｜跑｜run｜leap
leben｜leb lebens｜生活、生命｜live, life｜live
ledig｜ledigen｜無牽掛的｜free, single
legen｜leg lag lage｜放（平）｜lay｜lay
lehnen｜｜靠｜lean｜lean
lehren｜lehr｜教｜teach｜lore
leihen｜｜借｜lend｜lend
leisten｜leist leistungs｜履行、做到｜perform, achieve
leiten｜leit｜帶領、引導｜lead｜lead
lernen｜lern｜學習｜learn｜learn
lesen｜lesens｜讀｜read
lieben｜lieb liebe liebens liebt｜愛｜love｜love
Lied｜｜歌｜song
liefern｜liefer｜交貨、供應｜deliver｜deliver
liegen｜lieg｜躺、位於｜lie｜lie
misslingen｜lingen｜（只在 gelingen／misslingen「成功／失敗」）｜succeed (gelingen), fail (misslingen)
Lohn｜｜工資｜wage
verlieren｜loren lust｜失去（Verlust 和 Lust「慾望」無關）｜lose｜forlorn
lang｜läng längern länger｜長的｜long｜long
lauter｜läutern｜純淨的、清楚的｜pure, clear
lösen｜lös｜解開、鬆開｜loosen, solve｜loosen
machen｜mach｜做｜make, do｜make
mahnen｜mahn｜告誡、催促｜urge, warn
malen｜maler｜畫｜paint
Mangel｜mängel｜缺乏｜lack
Mann｜｜男人；（一隊的）人｜man｜man
Marsch｜｜行軍｜march｜march
Maß｜｜尺度、尺寸｜measure｜mete
mehr｜｜更多｜more｜more
meiden｜｜避開｜avoid
melden｜meld｜報告、通報｜report
merken｜merk merkens｜注意到、記住｜notice｜mark
mieten｜｜租｜rent
minder｜｜較少的｜less, minor｜minor
mischen｜｜混合｜mix｜mix
Mittel｜mitteln mittl mittler｜中間、手段｜middle; means｜middle
Mut｜｜勇氣；心思（古義）｜courage｜mood
möglich｜mög｜可能的｜possible
müde｜müden｜疲倦的｜tired
Mühe｜mühen｜辛勞｜effort
nach｜｜按照；在後｜after, to
Nachbar｜｜鄰居｜neighbor｜neighbor
nehmen｜nehm nahme｜拿、取｜take
Neid｜｜忌妒｜envy
neu｜neuer｜新的｜new｜new
Not｜nöt｜困境、短缺｜need, emergency｜need
offen｜öffent öffentlichen öffn｜公開的、開著的｜open｜open
Opfer｜｜犧牲者｜victim, sacrifice
orientieren｜orient｜定方向｜orient｜orient
packen｜päck｜包、裝｜pack｜pack
Partner｜｜夥伴｜partner｜partner
Pass｜｜隘口；護照｜pass; passport｜pass
passen｜｜合適、（aufpassen）留意｜fit｜pass
pflegen｜pflege｜照護｜care for
Plan｜｜計畫｜plan｜plan
Platz｜｜位置、地方｜place, seat｜place
Probe｜｜測試｜test, trial｜probe
prüfen｜prüf｜檢查｜check, examine｜prove
quer｜queren｜橫著、橫越｜across
rasch｜rascht｜迅速的｜quick｜rash
raten｜rat｜勸告、猜；（der Rat）委員會｜advise, guess｜read
rechnen｜rechn｜計算｜calculate｜reckon
Recht｜｜法律、權利｜right, law｜right
reden｜｜說話｜talk
Regel｜｜規則｜rule｜rule
regen｜reg｜動、激動｜stir, move
regieren｜regier｜治理｜govern
reiben｜reib｜摩擦｜rub
reichen｜reich｜遞、達到｜reach, hand｜reach
reisen｜reise｜旅行｜travel｜rise
reiten｜｜（在 bereiten 裡：準備；字面是「騎」）｜ride｜ride
reißen｜｜撕｜tear｜write
retten｜rett｜拯救｜save, rescue
richten｜richt｜使對準、裁判｜direct, judge｜right
Riegel｜riegeln｜門閂｜bolt
roh｜｜生的、未加工的｜raw｜raw
rufen｜ruf｜叫、呼喚｜call
Beruf｜rufs｜職業｜profession
ruhen｜ruhigen｜平靜、休息｜rest
Raum｜räumen räum｜空間；騰空｜room, space｜room
rauschen｜räusch｜沙沙作響｜rush, rustle｜rush
rot｜röten｜紅的｜red｜red
Rücksicht｜rücksichtigen｜顧慮（回頭看）｜consideration
rüsten｜rüst｜裝備、武裝｜arm, equip
Sache｜sach sachen｜事情｜thing, matter｜sake
sagen｜sag｜說｜say｜say
Salz｜｜鹽｜salt｜salt
schalten｜｜切換、開關｜switch
schauen｜｜看｜look｜show
scheiden｜scheid schied｜分開、區分｜separate｜shed
schicken｜｜寄送｜send
schieben｜schieb｜推｜push, shove｜shove
schießen｜schuss｜射、投｜shoot｜shoot
schlafen｜｜睡｜sleep｜sleep
schlagen｜schlag｜打｜hit, beat｜slay
schleunig｜schleun｜趕快的｜speedy
schließen｜schluss｜關、結束｜close
Schlüssel｜schlüsseln｜鑰匙、密碼｜key
schmecken｜schmack｜嚐｜taste｜smack
Schmerz｜｜痛｜pain｜smart
Schmutz｜｜骯髒｜dirt｜smut
schneiden｜schnitt｜切｜cut
schrecken｜schreck｜驚嚇｜frighten
schreiben｜schreib schrift｜寫｜write｜scribe
schreiten｜schritt schreit｜邁步｜stride, step
Schranke｜schränk schränken｜柵欄、界限｜barrier
Schuld｜schuldig schuldigen｜罪責、債｜guilt, debt｜should
schützen｜schutz｜保護｜protect
schweigen｜schweig｜沉默｜be silent
schwemmen｜schwemm｜沖刷｜wash, flood｜swim
schwinden｜schwenden｜消失｜dwindle, vanish
schwer｜schweren schwier｜重的、困難的｜heavy, difficult
schwierig｜｜困難的｜difficult
schwingen｜schwung｜擺盪｜swing｜swing
Schaden｜schädigen｜損害｜damage｜scathe
Geschäft｜schäft schäftigt schäftigen｜事務、生意（來自 schaffen）｜business
scharf｜schärfen｜尖銳的｜sharp｜sharp
schätzen｜schätz｜估計、看重｜estimate, value
schütteln｜schütter｜搖晃｜shake
sehen｜seh sehens sicht｜看｜see｜see
sehnen｜sehn｜渴望｜long, yearn
Geselle｜sell｜同伴｜companion
sicher｜｜安全的、確定的｜safe, sure｜secure
Sinn｜｜意義、感官｜sense, meaning
sitzen｜sitz｜坐｜sit｜sit
Sorge｜sorg sorgen｜操心、照料｜worry, care｜sorrow
sozial｜｜社會的｜social｜social
spalten｜spalt｜劈開｜split
spannen｜spannt｜拉緊｜stretch, tighten｜span
sparen｜spar｜節省｜save｜spare
Spiegel｜spiegeln｜鏡子｜mirror
Beispiel｜spiel｜例子（bei ＋ -spiel，古義「說的話」）｜example
spielen｜spieler｜玩｜play
sprechen｜sprech sprach spruch spruchs spräch｜說｜speak｜speak
Staat｜｜國家｜state｜state
Stadt｜städt｜城市｜city｜stead
stehen｜stand ständ ständig standen verstanden｜站、處於｜stand｜stand
staunen｜staunt｜驚訝｜be amazed
stecken｜｜插｜stick, put in｜stick
steigen｜steig stieg｜爬、登｜climb, rise｜stair
stellen｜stell stelle gestellt｜（直立）放；位置、職缺｜put, place
sterben｜sterb｜死｜die｜starve
Steuer｜｜稅｜tax
stechen｜stich｜刺；（比賽）加賽分勝負｜prick, stab｜stitch
ersticken｜sticken｜（只在 ersticken「窒息」）｜(in ersticken: suffocate)
still｜｜靜止的、安靜的｜still, quiet｜still
Stimme｜stimm stimmen｜聲音、選票｜voice, vote
Stoff｜｜物質、材料｜stuff, material｜stuff
stoßen｜stoß｜推、撞｜push, bump
Strafe｜straf｜懲罰｜punishment｜strafe
streichen｜streich｜劃、塗｜stroke, cross out｜strike
streiten｜streit stritt｜爭吵、爭鬥｜argue, fight
Struktur｜｜結構｜structure｜structure
Stunde｜｜小時｜hour
stark｜stärk｜強的｜strong｜stark
stet｜stät｜固定不變的｜constant
stören｜stör｜打擾、破壞｜disturb｜stir
Stück｜｜塊、件｜piece
stützen｜｜支撐｜support
suchen｜such｜找｜seek, search｜seek
Sucht｜sucht｜癮、渴求｜addiction, craving
Tag｜tagen täg｜天、日子｜day｜day
tanken｜｜加油｜refuel｜tank
Tarif｜｜（團體協約的）薪資標準｜pay scale, rate｜tariff
tun｜tat tät tätig｜做｜do｜do
tauchen｜｜潛水、浮現｜dive｜duck
tauschen｜tausch｜交換｜swap
Team｜｜團隊｜team｜team
teilen｜teil teilig teiligen｜分、部分｜share, divide｜deal
tief｜tiefen｜深的｜deep｜deep
Tisch｜｜桌子｜table｜dish
Tod｜｜死亡｜death｜death
Ton｜tonen｜聲音、重音｜tone, sound｜tone
trachten｜tracht trächtigen｜考量、謀求｜strive
tragen｜trag｜帶、承載｜carry, wear｜draw
trauen｜trauens｜信任｜trust｜true
treffen｜troffen treff troff｜碰上、打中｜meet, hit
treiben｜treib trieb｜驅趕、推動｜drive｜drive
treten｜tritt tret vertret｜踏｜step, kick｜tread
treu｜｜忠誠的（betreuen 照顧）｜loyal｜true
trinken｜tränk｜喝｜drink｜drink
täuschen｜täuscht｜欺騙｜deceive
Tür｜｜門｜door｜door
verletzen｜verletzt letz｜使受傷｜injure
verteidigen｜verteidig｜防守、辯護｜defend
Volk｜völker｜人民｜people｜folk
voll｜｜滿的｜full｜full
vorder｜｜前面的｜front, fore
wachen｜｜醒著｜be awake｜wake
wachsen｜wachs｜成長｜grow｜wax
Waffe｜waffnen｜武器｜weapon｜weapon
wählen｜wahl｜選｜choose, vote
wahr｜｜真的｜true
wahren｜｜保持、守護｜keep, protect
Wald｜｜森林｜forest
Wandel｜wandeln｜變化｜change
wandern｜wander｜遷徙、走｜wander, hike｜wander
warnen｜warn｜警告｜warn｜warn
warten｜warte wart｜等待｜wait｜ward
Wasser｜wässern｜水｜water｜water
wechseln｜｜更換｜change, switch
Weib｜｜女人（現在帶貶義）｜woman｜wife
Weile｜weil｜一段時間｜while｜while
weisen｜weis｜指、指示｜point, show｜wise
weit｜weiten｜寬的、遠的｜wide, far｜wide
Welt｜｜世界｜world｜world
wenden｜wend wand wende｜轉｜turn｜wend
werben｜werb｜爭取、招攬｜court, advertise
werfen｜wurf｜丟｜throw｜warp
Werk｜｜工作、作品、工廠｜work, plant｜work
Wert｜｜價值｜worth, value｜worth
Wesen｜wesent｜本質；（某領域的）體系｜essence; system
Wette｜wett｜較量、打賭｜bet｜wager
Wetter｜｜天氣｜weather｜weather
wichtig｜｜重要的｜important｜weighty
wickeln｜｜捲、包｜wrap, wind
überwinden｜winden｜（überwinden「克服」；字面是「纏繞」）｜(in überwinden: overcome)
wirken｜wirk｜起作用｜have an effect｜work
Wirt｜｜主人、經營者｜host, landlord
wissen｜｜知道｜know｜wit
wohnen｜wohn｜居住｜live, dwell
Wort｜worten wörter｜字、話｜word｜word
wägen｜｜衡量、秤｜weigh｜weigh
walten｜wältigen｜掌管、支配｜rule, prevail｜wield
warm｜wärm｜溫暖的｜warm｜warm
gewohnt｜wöhn wöhnen｜習慣的｜accustomed｜wont
zahlen｜zahl｜付款｜pay
zählen｜｜數；（erzählen）敘述｜count; tell｜tell
Zeichen｜zeichnen zeichn｜記號｜sign｜token
zeigen｜zeig｜顯示｜show｜teach
zeihen｜｜（只在 verzeihen「原諒」）｜(in verzeihen: forgive)
Zeit｜｜時間｜time｜tide
Zeuge｜zeugen zeugt｜證人、作證｜witness
verzichten｜zichten zicht｜（只在 verzichten「放棄」）｜(in verzichten: do without)
ziehen｜zieh zug züg｜拉、移動｜pull, move｜tow
Ziel｜｜目標｜goal, target
Zins｜｜利息、利率｜interest
zivil｜｜平民的｜civil｜civil
Zucker｜｜糖｜sugar｜sugar
zwei｜｜二｜two｜two
Zweifel｜zweifeln｜懷疑｜doubt
zögern｜zöger｜猶豫｜hesitate
zünden｜｜點燃｜ignite｜tinder
außen｜äußer｜外面｜outside｜out
Ort｜örtern örter｜地點｜place
ab｜｜（弄）掉、先｜off｜off
bei｜｜旁邊｜by, near｜by
gering｜ring ringer｜少的、低的｜low, slight
schwach｜schwäch｜弱的｜weak
leicht｜leichter｜容易的、輕的｜light, easy｜light
Pflicht｜｜義務｜duty
breit｜｜寬的｜broad｜broad
Grenze｜grenz｜界線、邊界｜border
fehlen｜fehl｜（empfehlen 裡是古義「託付」）｜(in empfehlen: recommend)
gewähren｜währ｜給予（古義「使成真」）｜grant
weigern｜weiger｜不肯｜refuse
doppelt｜doppel｜雙倍的｜double｜double
ändern｜änder｜改變｜change｜other
Ding｜ding dings｜事情（古義「談判、集會」）｜thing｜thing
Furcht｜fürcht｜害怕｜fear｜fright
Auge｜eig｜眼睛（Ereignis 古義「出現在眼前」）｜eye｜eye
dürfen｜darf｜需要（古義）；可以｜need (old); may
Reiz｜｜刺激、吸引｜stimulus, appeal
Glied｜｜一節、一員｜limb, member
erst｜｜首先｜first｜erst
Dauer｜｜持續、時間長度｜duration｜duration
Jahr｜jahre｜年｜year｜year
springen｜sprung sprüng｜跳｜jump｜spring
hier｜｜這裡｜here｜here
wo｜｜在哪裡｜where｜where
meinen｜mein meint｜認為｜think, mean｜mean
scheinen｜schein｜看起來｜seem, shine｜shine
Wille｜will｜意願｜will｜will
Seite｜seit｜邊、面｜side｜side
messen｜mess｜量｜measure｜mete
letzt｜｜最後的｜last｜last
ohne｜｜沒有｜without
hin｜｜往那邊｜there (away)
nah｜nahe nächst｜近的｜near｜near
zu｜｜往、到｜to｜to
spät｜｜晚的｜late
steigern｜｜提升（讓它往上爬 steigen）｜increase｜stair
sinken｜｜下沉｜sink｜sink
senken｜senk｜使下沉（sinken 的使動）｜lower｜sink
reduzieren｜｜減少（同源字，看英文）｜reduce｜reduce
kontrollieren｜｜檢查；控制（同源字）｜control｜control
garantieren｜｜保證（同源字）｜guarantee｜guarantee
nutzen｜｜利用、用處｜use
passieren｜｜經過（法文 passer）→ 發生｜pass｜pass
geschehen｜｜發生（Geschichte「歷史」和它同源）｜happen
nicht｜｜不、沒有（使成為「沒有」）｜not｜not
reklamieren｜｜（拉丁文「大聲反對」）投訴｜complain, object｜reclaim
sammeln｜samml｜收集、聚集｜collect, gather
Honorar｜｜酬勞（同源字：表示敬意的錢）｜fee｜honorarium
Gebühr｜｜該付的錢｜fee, due
Firma｜｜公司（同源字）｜company, firm｜firm
Konzern｜｜企業集團（同源字，意思不同）｜corporate group｜concern
Hürde｜｜跨欄、障礙｜hurdle｜hurdle
Punkt｜｜點｜point｜point
Zweck｜｜目的｜purpose
Termin｜｜約定的時間（拉丁文「界限」）｜appointment, date｜term
Attentat｜｜刺殺行動（同源字：企圖）｜assassination attempt｜attempt
kompliziert｜｜複雜的（同源字）｜complicated｜complicated
zur｜｜zu der 的縮寫：在、到｜at the, to the
Moment｜momentan｜片刻、此刻｜moment｜moment
wärts｜wärt｜朝向（像 vorwärts 往前）｜-ward｜-ward
sofort｜｜馬上｜immediately
weichen｜weich｜讓開、偏離｜yield, give way
effizient｜｜有效率的（同源字）｜efficient｜efficient
doch｜jedoch｜但是、還是｜but, still｜though
alle｜aller｜全部｜all｜all
noch｜dennoch｜還、仍然｜still, yet
trotz｜｜不顧、儘管｜despite
Burg｜bürg｜城堡（住在城裡的人 → 市民）｜castle｜borough
knapp｜｜少到剛剛好、不夠｜scarce, tight
ander｜anders｜別的、另一個｜other｜other
quatschen｜quatsch｜閒聊、胡說｜chat, talk nonsense
blöd｜｜笨的、蠢的｜stupid, silly
Nerv｜nerven｜神經｜nerve｜nerve
flippen｜flipp｜（英文 flip）翻、彈｜flip｜flip
drehen｜dreh｜轉｜turn, spin｜throw
Schnauze｜schnauzen｜狗的嘴鼻｜snout, muzzle｜snout
Arsch｜arschen｜屁股（粗俗）｜arse｜arse
Witz｜｜笑話、機智｜joke, wit｜wit
scheuern｜scheuer｜刷洗、摩擦｜scrub, scour
Pein｜｜折磨、痛苦｜torment｜pain
ätzen｜ätz｜腐蝕、蝕刻｜etch, corrode｜etch
peilen｜peil｜測方位｜take a bearing
hauen｜hau｜打、砍｜hit, hew｜hew
pennen｜penn｜睡（口語）｜sleep (informal)
Massel｜masseln｜好運（意第緒語 mazl）｜luck
glotzen｜glotz｜呆看、瞪著看｜stare, gawp
Feier｜feiern｜慶祝、節慶｜celebration
Abend｜｜晚上｜evening｜evening
schnappen｜schnapp schnäpp｜抓住、咬住｜snap, grab｜snap
`;

export interface Root {
  base: string;
  gloss: string;
  en: string;
  cognate?: string;
}

export const ROOTS: Map<string, Root> = new Map();
for (const line of ROOT_LINES.trim().split('\n')) {
  const [base, forms, gloss, en, cognate] = line.split('｜');
  const root: Root = { base, gloss, en, ...(cognate ? { cognate } : {}) };
  for (const f of [base.toLowerCase(), ...forms.split(' ').filter(Boolean)]) if (!ROOTS.has(f)) ROOTS.set(f, root);
}
