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
  /** Extra remark for the affix table: reliability, gender, traps. */
  note?: string;
}

const affixes = (lines: string): Affix[] =>
  lines.trim().split('\n').map((l) => {
    const [forms, gloss, note] = l.split('｜');
    return { forms: forms.split(' '), gloss, ...(note ? { note } : {}) };
  });

export const PREFIXES: Affix[] = affixes(`
be｜對…做；加上、使…｜把動作指向受詞（beantworten），或給它加上某物（belasten 加上負擔）
ver｜變成；弄掉、走掉；過頭、弄錯｜意思最多的前綴，要看詞根：verschärfen 變尖銳、verschieben 推到別處、verlaufen 走錯
ent｜去除、離開；開始｜entlasten 拿掉負擔、entsorgen 處理掉、entstehen 產生
er｜做到、得到；變成｜erreichen 達到、erhöhen 變高、erkranken 生病
zer｜弄碎、弄壞｜zerstören、zerbrechen：幾乎都是「碎掉」
miss｜錯、不好｜Missstand、missverstehen
ge｜（集合、結果；或過去分詞的 ge-）｜名詞多半是「一整群」或「結果」：Gebäude、Gespräch
emp｜（ent- 的變體，只在 empfangen、empfehlen、empfinden）
un｜不、沒有；糟糕的｜unabhängig 不依賴、Unwetter 壞天氣
ur｜最初的、根源的｜Ursache 最初的事 → 原因、Urlaub、Urteil
ab｜離開、往下、去掉｜abschaffen 廢除、ablehnen 拒絕、Abkommen
an｜靠上、朝向、開始｜ankündigen 朝外告知、Anhang 掛在上面、anfangen
auf｜往上、打開、在上面｜Aufschwung 往上盪、auffordern、aufnehmen
aus｜出去、結束、完成｜auslösen 放出去、Ausstieg 下車 → 退出、ausbilden
bei｜在旁邊、附加｜beifügen 附上、Beitritt 踏到旁邊 → 加入
da dar｜在那裡｜darstellen 擺出來 → 呈現
durch｜穿過、徹底｜Durchsuchung 徹底找、durchsetzen 推到底
ein｜進去、往內｜Einmarsch 進軍、einbrechen 往內塌、eindämmen
empor｜往高處
entgegen｜迎面、相對｜entgegenkommen 迎著走過來 → 通融
fern｜遠
fest｜牢固｜festnehmen 牢牢抓住 → 逮捕、feststellen
fort｜往前、繼續；離開｜Fortschritt 往前的一步 → 進步
frei｜自由、放開｜freigeben 放行、freisprechen 判無罪
gegen｜對著、反對
gegenüber｜面對
ant｜對著、回應（只在 Antwort）
heim｜回家
in｜在…裡面
zuvor｜事先
kennen｜認識
her｜往這邊來、出來｜herstellen 製造、Herkunft
herab｜往下來
heran｜靠近過來
herauf｜往上來
heraus｜出來｜Herausforderung 把人叫出來 → 挑戰
herbei｜過來
herein｜進來
herüber｜從那邊過來
herum｜繞著、到處
herunter｜往下來
hervor｜往前出來｜hervorheben 舉到前面 → 強調
hin｜往那邊去｜hinweisen 指過去 → 指出、hinsichtlich
hinab｜往下去
hinauf｜往上去
hinaus｜出去
hinein｜進去
hinter｜在後面｜Hintergrund 後面的底 → 背景
hinüber｜到那邊去
hinunter｜往下去
hinzu｜另外加上
los｜鬆開、出發
mit｜一起、跟著｜mitteilen 分給大家 → 通知
nach｜在後面、跟著｜Nachfrage 跟在後面問 → 需求、nachvollziehen
neben｜在旁邊、附帶｜Nebenwirkung 副作用
nieder｜往下｜Niederlassung 坐下來 → 據點
rück｜往回（zurück）｜Rücktritt 往回踏 → 辭職、Rückgang
statt｜地方（Statt）
teil｜部分
über｜在上面、越過、超過｜Überstunde 超過的小時、Überblick
um｜圍繞；改變、轉換；倒下｜Umwelt 周圍的世界、Umsatz、umsetzen
unter｜在下面｜Unterlage 墊在下面的 → 文件
voll｜滿、完全｜vollziehen 走完 → 執行
vor｜在前面、事先｜Vorwurf 丟到面前 → 指責、Vorsorge
voran｜往前｜vorantreiben 往前趕 → 推動
voraus｜預先、在前面｜Voraussetzung 先放在前面的 → 前提
vorbei｜經過、過去
vorüber｜過去｜vorübergehend 會過去的 → 暫時的
bevor｜在前面、將要｜bevorstehen 站在前面 → 即將來臨
wahr｜真的；注意到（wahrnehmen）
weg｜離開、不見
weiter｜繼續、更遠｜weiterleiten 繼續傳下去 → 轉寄
wider｜反對、對抗；反射｜Widerstand 對著站 → 抵抗。和 wieder「再」不同
wieder｜再、重新
zu｜往、向；關上；額外｜Zugeständnis、Zuschuss 額外投進去的 → 補助
zurecht｜弄妥當
zurück｜往回｜zurückweisen 指回去 → 駁斥
zusammen｜一起｜Zusammenhang 掛在一起 → 關聯
zwischen｜在中間｜Zwischenfall 中途掉下來的事 → 意外
`);

export const SUFFIXES: Affix[] = affixes(`
ung｜名詞：動作或結果｜一定是 die，複數 -en
heit keit｜名詞：性質、狀態｜一定是 die；-keit 接在 -ig、-lich、-bar、-sam 後面
schaft｜名詞：團體、關係、狀態｜一定是 die
nis｜名詞：結果、狀態｜das 或 die 都有：das Bündnis、die Erlaubnis；複數 -nisse
tum｜名詞：狀態、整體｜多為 das（Wachstum），但 der Reichtum、der Irrtum
ling｜名詞：…的人（或物）｜一定是 der
er｜…的人、做這件事的人（或工具）｜der；女性加 -in。從形容詞或分詞來的（Vorgesetzter）照形容詞變化
ant｜…的人｜der，n-Deklination：den Lieferanten
ist｜…的人、…主義者｜der，n-Deklination：den Zivilisten
chen lein｜小的、可愛的｜一定是 das，母音常變音
ei｜名詞：做這行的地方；一直做這件事｜一定是 die
e｜名詞（從動詞或形容詞變來）｜多為 die：Umfrage、Dürre
de｜名詞｜多為 die
ut｜名詞（只在 die Armut）
en n｜（詞尾：動詞直接當名詞，或過去分詞）｜動詞當名詞一定是 das：das Abkommen、das Unternehmen
end｜正在…的（現在分詞）｜anhaltend 一直持續著的
et t iert｜被…的、已經…的（過去分詞）｜befristet 加上期限的
ier｜（外來動詞 -ieren）
lich｜形容詞：…的、有關…的｜angeblich、gesellschaftlich
ig｜形容詞：有…的、…性質的｜endgültig、nachhaltig
isch｜形容詞：…的（有時帶貶義）
bar｜可以被…的｜belastbar 能承受負擔的、nachvollziehbar 能理解的
sam｜形容詞：有…傾向的
haft｜形容詞：像…的、帶有…的
los｜沒有…的｜beispiellos 沒有前例的、reibungslos
voll｜充滿…的
reich｜有很多…的
arm｜缺少…的
mäßig｜按照…的、…方面的
wert｜值得…的
würdig｜值得、配得上…的
fähig｜有能力…的
igen｜（把前面的詞變成動詞）｜benachteiligen、beschuldigen
falls｜在…的情況下
weise｜以…的方式
`);

export const LINKS = new Set(['s', 'es', 'n', 'en', 'ens']);

/** base｜other spellings inside words｜meaning. The base itself always counts. */
const ROOT_LINES = `
schaffen｜｜弄成、辦到
Abschied｜abschieden｜告別
achten｜acht｜注意、重視
Alter｜｜年紀、老年
Amt｜｜公職、官署
Anspruch｜anspruchen anspruchs｜要求的權利
Antrag｜antragen｜申請
Antwort｜antworten｜回答
Anwalt｜｜律師
Arbeit｜arbeiten arbeits｜工作
arm｜｜貧窮的
Arm｜armen｜手臂
Art｜｜種類、物種
Asyl｜｜庇護
Bahn｜｜鐵路、軌道
bauen｜bäud bau｜建造
Behörde｜behörd｜官署（和 gehören 同源）
bereit｜bereiten｜準備好的
besser｜bessern｜更好的
Betrieb｜｜企業、營運
beugen｜｜彎
bieten｜｜提供
bilden｜bild｜培養、形成
binden｜bind bünd bund bündet｜綁、結合
Berg｜birg｜山
blicken｜blick｜看
blind｜blinden｜瞎的
bluten｜｜流血
blühen｜｜開花
Bote｜bot｜信使
brennen｜brand｜燃燒
brauchen｜brauch｜需要、使用
brauen｜brauer｜釀酒
brechen｜brech bruch｜打破、斷裂
bringen｜｜帶來
Brot｜bröt｜麵包
Buch｜büch bücher｜書
Bach｜bäch｜小溪
backen｜bäcker｜烘焙
Baum｜bäum｜樹
denken｜dacht dächt danke｜想
danken｜dank｜感謝
dauern｜｜（bedauern 裡的 dauern 和「持續」不同源）
decken｜｜蓋
dem｜｜那個（與格）
der｜｜這個、那個
deuten｜deut｜指、解釋
dienen｜dienst｜服務、勤務
drohen｜droh｜威脅
drücken｜druck drück drucker｜壓、印
dulden｜duld｜忍受
Durst｜dursten｜口渴
Damm｜dämmen｜堤防
Dorf｜dörf｜村莊
dürr｜｜乾枯的
Ehre｜ehr ehren｜榮譽
eigen｜｜自己的
eignen｜eign｜適合
einander｜｜彼此
vereinbar｜einbar einbaren｜合成一（ein）的
einfach｜einfachen｜簡單的
Einfluss｜einflussen｜影響
einig｜｜一致的（來自 ein「一」）
Ende｜end enden｜結束
Energie｜｜能源
eng｜｜狹窄的
ein｜｜一
Erbe｜erben｜遺產
Erde｜erd｜地球、土地
essen｜ess｜吃
Fach｜｜專業、科目
fähig｜fäh｜有能力的
fahren｜fahr fahrt｜行駛、走
Gefahr｜fähr fährden｜危險
fallen｜fall｜掉落
fangen｜fang｜抓
fassen｜fass｜抓住
empfehlen｜fehlens｜推薦（這裡的 fehlen 不是「缺少」）
fern｜fernen｜遠的
fest｜festigen｜牢固的
fett｜｜脂肪
finden｜find｜找到
Flamme｜flammen｜火焰
fliegen｜｜飛
fließen｜fluss｜流
fliehen｜flücht｜逃
folgen｜folg folge｜跟隨、後果
fordern｜forder｜要求
fragen｜frag｜問
frei｜freien｜自由的
freuen｜freud｜高興
Freund｜freunden｜朋友
Frieden｜｜和平
frieren｜｜冷、凍
Frist｜｜期限
früh｜｜早的
Funktion｜funktions｜功能
fördern｜förder｜往前推、促進
fügen｜füg｜接合
fühlen｜｜感覺
führen｜führ｜帶領
füllen｜｜裝滿
für｜｜為、替
fürchten｜｜害怕
geben｜geb gabe gegeben｜給
gehen｜geh gang gäng｜走
Gas｜｜氣體
gegen｜gegnen｜對著
geheim｜｜秘密的
Geist｜｜精神
Geiz｜｜貪、吝嗇
gelten｜gelt gült｜有效；償還
ordnen｜ordn geordnet｜排列、安排
Gesetz｜｜法律（被「設定」setzen 下來的）
setzen｜setz satz gesetzt｜放、設
vergessen｜gessen｜（只在 vergessen「忘記」）
gesund｜｜健康的
Gewähr｜｜保證
Gier｜gierig｜貪求
beginnen｜ginnen｜（只在 beginnen「開始」）
Gipfel｜｜山頂
glauben｜glaub gläub｜相信
gleich｜gleichen｜相同的
gleiten｜gleit｜滑動
Glück｜｜幸運
graben｜｜挖
greifen｜griff｜抓
Grund｜gründen gründ｜底、基礎、理由
groß｜größ größern｜大的
grüßen｜｜打招呼
Gunst｜günst｜有利、好處
gut｜güt｜好的
haben｜｜有
Haft｜｜監禁
halten｜halt hältnis hält｜握住、保持
handeln｜handl｜處理、交易（來自 Hand「手」）
hängen｜hang häng hängig｜掛
Haupt｜｜主要的（原意「頭」）
Haus｜häus｜房子、家
heben｜heb｜舉起
Heer｜｜軍隊
Heim｜｜家
Herr｜｜主人
helfen｜hilf｜幫助
hindern｜｜妨礙
hoch｜höh｜高的
Hof｜｜庭院、宮廷；（法）院
hoffen｜hoffnungs｜希望
holen｜｜拿、接
Hunger｜hungern｜飢餓
hören｜hör｜聽
Hund｜hünd｜狗
impfen｜impf｜接種
inner｜innern｜內在的
Kampf｜kämpfen kämpf｜戰鬥
kennen｜kenn kennt kannt｜認識、知道
Kanzler｜｜總理
kaufen｜kauf｜買
kehren｜kehrs kehr｜轉、掃
Kette｜｜鏈子
Kind｜kinder｜孩子
klagen｜klag｜控訴、抱怨
Klima｜｜氣候
klar｜klär klären｜清楚的
kochen｜｜煮
kommen｜komm kunft künft｜來
Konkurrenz｜｜競爭
Kosten｜｜費用
Kraft｜kräft kräfte｜力量；人力
krank｜kranken kränk｜生病的
kriegen｜｜得到（口語）
Kunde｜kundigen künd kündigen kündig｜消息、告知；（der Kunde）客戶
Kurbel｜kurbeln｜曲柄
kurz｜kürzen kürz｜短的
laden｜lad｜邀請、裝載
Lager｜lagern｜營地
Land｜lande｜土地、國家
lassen｜lass verlässig｜讓、留下
Last｜lasten｜負擔
erlauben｜laub｜允許
laufen｜lauf läuf｜跑
leben｜leb lebens｜生活、生命
ledig｜ledigen｜無牽掛的
legen｜leg lag lage｜放（平）
lehnen｜｜靠
lehren｜lehr｜教
leihen｜｜借
leisten｜leist leistungs｜履行、做到
leiten｜leit｜帶領、引導
lernen｜lern｜學習
lesen｜lesens｜讀
lieben｜lieb liebe liebens liebt｜愛
Lied｜｜歌
liefern｜liefer｜交貨、供應
liegen｜lieg｜躺、位於
misslingen｜lingen｜（只在 gelingen／misslingen「成功／失敗」）
Lohn｜｜工資
verlieren｜loren lust｜失去（Verlust 和 Lust「慾望」無關）
lang｜läng längern länger｜長的
lauter｜läutern｜純淨的、清楚的
lösen｜lös｜解開、鬆開
machen｜mach｜做
mahnen｜mahn｜告誡、催促
malen｜maler｜畫
Mangel｜｜缺乏
Mann｜｜男人；（一隊的）人
Marsch｜｜行軍
Maß｜｜尺度、尺寸
mehr｜｜更多
meiden｜｜避開
melden｜meld｜報告、通報
merken｜merk merkens｜注意到、記住
mieten｜｜租
minder｜｜較少的
mischen｜｜混合
Mittel｜mitteln mittl mittler｜中間、手段
Mut｜｜勇氣；心思（古義）
möglich｜mög｜可能的
müde｜müden｜疲倦的
Mühe｜mühen｜辛勞
nach｜｜按照；在後
Nachbar｜｜鄰居
nehmen｜nehm nahme｜拿、取
Neid｜｜忌妒
neu｜neuer｜新的
Not｜｜困境、短缺
offen｜öffent öffentlichen öffn｜公開的、開著的
Opfer｜｜犧牲者
orientieren｜orient｜定方向
packen｜päck｜包、裝
Partner｜｜夥伴
Pass｜｜隘口；護照
passen｜｜合適、（aufpassen）留意
pflegen｜pflege｜照護
Plan｜｜計畫
Platz｜｜位置、地方
Probe｜｜測試
prüfen｜prüf｜檢查
quer｜queren｜橫著、橫越
rasch｜rascht｜迅速的
raten｜rat｜勸告、猜；（der Rat）委員會
rechnen｜rechn｜計算
Recht｜｜法律、權利
reden｜｜說話
Regel｜｜規則
regen｜｜動、激動
regieren｜regier｜治理
reiben｜reib｜摩擦
reichen｜reich｜遞、達到
reisen｜reise｜旅行
reiten｜｜（bereiten 準備；字面是「騎」）
reißen｜｜撕
retten｜rett｜拯救
richten｜richt｜使對準、裁判
Riegel｜riegeln｜門閂
roh｜｜生的、未加工的
rufen｜ruf｜叫、呼喚
Beruf｜rufs｜職業
ruhen｜ruhigen｜平靜、休息
Raum｜räumen räum｜空間；騰空
rauschen｜räusch｜沙沙作響
rot｜röten｜紅的
Rücksicht｜rücksichtigen｜顧慮（回頭看）
rüsten｜rüst｜裝備、武裝
Sache｜sach sachen｜事情
sagen｜sag｜說
Salz｜｜鹽
schalten｜｜切換、開關
schauen｜｜看
scheiden｜scheid schied｜分開、區分
schicken｜｜寄送
schieben｜schieb｜推
schießen｜schuss｜射、投
schlafen｜｜睡
schlagen｜schlag｜打
schleunig｜schleun｜趕快的
schließen｜schluss｜關、結束
Schlüssel｜schlüsseln｜鑰匙、密碼
schmecken｜schmack｜嚐
Schmerz｜｜痛
Schmutz｜｜骯髒
schneiden｜schnitt｜切
schrecken｜schreck｜驚嚇
schreiben｜schreib schrift｜寫
schreiten｜schritt schreit｜邁步
Schranke｜schränk schränken｜柵欄、界限
Schuld｜schuldig schuldigen｜罪責、債
schützen｜schutz｜保護
schweigen｜schweig｜沉默
schwemmen｜schwemm｜沖刷
schwinden｜schwenden｜消失
schwer｜schweren｜重的、困難的
schwierig｜｜困難的
schwingen｜schwung｜擺盪
Schaden｜schädigen｜損害
Geschäft｜schäft schäftigen｜事務、生意（來自 schaffen）
scharf｜schärfen｜尖銳的
schätzen｜schätz｜估計、看重
schütteln｜schütter｜搖晃
sehen｜seh sehens sicht｜看
sehnen｜sehn｜渴望
Geselle｜sell｜同伴
sicher｜｜安全的、確定的
Sinn｜｜意義、感官
sitzen｜sitz｜坐
Sorge｜sorg sorgen｜操心、照料
sozial｜｜社會的
spalten｜spalt｜劈開
spannen｜spannt｜拉緊
sparen｜spar｜節省
Spiegel｜spiegeln｜鏡子
Beispiel｜spiel｜例子（bei ＋ -spiel，古義「說的話」）
spielen｜spieler｜玩
sprechen｜sprech sprach spruch spruchs spräch｜說
Staat｜｜國家
Stadt｜städt｜城市
stehen｜stand ständ ständig verstanden｜站、處於
staunen｜staunt｜驚訝
stecken｜｜插
steigen｜steig stieg｜爬、登
stellen｜stell stelle｜（直立）放；位置、職缺
sterben｜sterb｜死
Steuer｜｜稅
stechen｜stich｜刺；（比賽）加賽分勝負
ersticken｜sticken｜（只在 ersticken「窒息」）
still｜｜靜止的、安靜的
Stimme｜stimm stimmen｜聲音、選票
Stoff｜｜物質、材料
stoßen｜stoß｜推、撞
Strafe｜straf｜懲罰
streichen｜streich｜劃、塗
streiten｜streit stritt｜爭吵、爭鬥
Struktur｜｜結構
Stunde｜｜小時
stark｜stärk｜強的
stet｜stät｜固定不變的
stören｜stör｜打擾、破壞
Stück｜｜塊、件
stützen｜｜支撐
suchen｜such｜找
Sucht｜sucht｜癮、渴求
Tag｜tagen täg｜天、日子
tanken｜｜加油
Tarif｜｜（團體協約的）薪資標準
tun｜tat tät tätig｜做
tauchen｜｜潛水、浮現
tauschen｜tausch｜交換
Team｜｜團隊
teilen｜teil teilig teiligen｜分、部分
tief｜tiefen｜深的
Tisch｜｜桌子
Tod｜｜死亡
Ton｜tonen｜聲音、重音
trachten｜tracht trächtigen｜考量、謀求
tragen｜trag｜帶、承載
trauen｜trauens｜信任
treffen｜troffen treff troff｜碰上、打中
treiben｜treib trieb｜驅趕、推動
treten｜tritt tret vertret｜踏
treu｜｜忠誠的（betreuen 照顧）
trinken｜tränk｜喝
täuschen｜täuscht｜欺騙
Tür｜｜門
verletzen｜verletzt letz｜使受傷
verteidigen｜verteidig｜防守、辯護
Volk｜völker｜人民
voll｜｜滿的
vorder｜｜前面的
wachen｜｜醒著
wachsen｜wachs｜成長
Waffe｜waffnen｜武器
wählen｜wahl｜選
wahr｜｜真的
wahren｜｜保持、守護
Wald｜｜森林
Wandel｜wandeln｜變化
wandern｜wander｜遷徙、走
warnen｜warn｜警告
warten｜warte wart｜等待
Wasser｜wässern｜水
wechseln｜｜更換
Weib｜｜女人（現在帶貶義）
Weile｜weil｜一段時間
weisen｜weis｜指、指示
weit｜weiten｜寬的、遠的
Welt｜｜世界
wenden｜wend wand｜轉
werben｜werb｜爭取、招攬
werfen｜wurf｜丟
Werk｜｜工作、作品、工廠
Wert｜｜價值
Wesen｜｜本質；（某領域的）體系
Wette｜wett｜較量、打賭
Wetter｜｜天氣
wichtig｜｜重要的
wickeln｜｜捲、包
überwinden｜winden｜（überwinden「克服」；字面是「纏繞」）
wirken｜wirk｜起作用
Wirt｜｜主人、經營者
wissen｜｜知道
wohnen｜wohn｜居住
Wort｜worten wörter｜字、話
wägen｜｜衡量、秤
walten｜wältigen｜掌管、支配
warm｜wärm｜溫暖的
gewohnt｜wöhn wöhnen｜習慣的
zahlen｜zahl｜付款
zählen｜｜數；（erzählen）敘述
Zeichen｜zeichnen zeichn｜記號
zeigen｜zeig｜顯示
zeihen｜｜（只在 verzeihen「原諒」）
Zeit｜｜時間
Zeuge｜zeugen zeugt｜證人、作證
verzichten｜zichten zicht｜（只在 verzichten「放棄」）
ziehen｜zieh zug züg｜拉、移動
Ziel｜｜目標
Zins｜｜利息、利率
zivil｜｜平民的
Zucker｜｜糖
zwei｜｜二
Zweifel｜zweifeln｜懷疑
zögern｜zöger｜猶豫
zünden｜｜點燃
außen｜äußer｜外面
Ort｜örtern｜地點
ab｜｜（弄）掉、先
bei｜｜旁邊
gering｜ring ringer｜少的、低的
schwach｜schwäch｜弱的
leicht｜leichter｜容易的、輕的
Pflicht｜｜義務
breit｜｜寬的
Grenze｜grenz｜界線、邊界
fehlen｜fehl｜（empfehlen 裡是古義「託付」）
gewähren｜währ｜給予（古義「使成真」）
weigern｜weiger｜不肯
doppelt｜doppel｜雙倍的
ändern｜änder｜改變
Ding｜ding｜事情（古義「談判、集會」）
Furcht｜fürcht｜害怕
Auge｜eig｜眼睛（Ereignis 古義「出現在眼前」）
dürfen｜darf｜需要（古義）；可以
Reiz｜｜刺激、吸引
Glied｜｜一節、一員
erst｜｜首先
Dauer｜｜持續、時間長度
Jahr｜jahre｜年
springen｜sprung sprüng｜跳
hier｜｜這裡
wo｜｜在哪裡
meinen｜meint｜認為
scheinen｜schein｜看起來
Wille｜will｜意願
Seite｜seit｜邊、面
messen｜mess｜量
letzt｜｜最後的
ohne｜｜沒有
hin｜｜往那邊
nah｜nahe｜近的
zu｜｜往、到
`;

export interface Root {
  base: string;
  gloss: string;
}

export const ROOTS: Map<string, Root> = new Map();
for (const line of ROOT_LINES.trim().split('\n')) {
  const [base, forms, gloss] = line.split('｜');
  for (const f of [base.toLowerCase(), ...forms.split(' ').filter(Boolean)]) if (!ROOTS.has(f)) ROOTS.set(f, { base, gloss });
}
