/**
 * Everyday spoken vocabulary (umgangssprachlich) and the English words German
 * has taken in: what people say at home, among friends and in chats, which news
 * German never shows. Picked by hand. Glosses say so when a word is crude.
 * Line format: focus/format.ts. How to use them in a conversation:
 * topics/replies.ts and topics/umgang.ts.
 */
import type { FocusTheme } from './format';

export const TALK_THEMES: FocusTheme[] = [
  {
    id: 'talk-react',
    area: 'talk',
    title: '口語反應：聊天、抱怨、抓狂',
    native: 'Reden und Reaktionen',
    lines: `
quatschen｜V mit +Dat｜quatsch｜閒聊；亂講、說廢話｜chat; talk rubbish｜1 和 Quatsch「胡說」一組：想到什麼講什麼｜Wir haben gestern stundenlang gequatscht.｜我們昨天聊了好幾個小時。
Quatsch｜m ohne｜quatsch｜胡說、鬼扯；蠢事｜nonsense, rubbish｜1 一個字就能當反應：Quatsch! 亂講！｜So ein Quatsch, das habe ich nie gesagt!｜鬼扯，我從來沒說過那種話！
ver+quatschen｜V sich｜quatsch｜聊到忘了時間；說溜嘴｜lose track of time chatting; let something slip｜3 聊 (quatschen) 過頭 (ver-)｜Sorry, wir haben uns total verquatscht.｜抱歉，我們聊到忘了時間。
labern｜V｜laber｜囉嗦一堆、講廢話｜babble, waffle｜1 講很多卻沒重點，比 quatschen 更貶｜Der labert den ganzen Tag nur Mist.｜他整天只會講廢話。
Blöd+sinn｜m ohne｜sinn｜蠢話、胡鬧｜nonsense, stupid stuff｜3 笨的 (blöd) 意思 (Sinn)｜Erzähl doch keinen Blödsinn!｜別胡說八道了！
meckern｜V über +Akk｜mecker｜抱怨、碎唸｜moan, grumble｜2 原本是山羊咩咩叫 → 一直唸個不停｜Hör auf zu meckern und hilf mir lieber!｜別再抱怨了，倒不如來幫我！
lästern｜V über +Akk｜läster｜在背後說人閒話｜gossip, bitch｜1 固定接 über ＋ Akkusativ：über den Chef lästern｜Hinter meinem Rücken lästern alle über mich.｜大家都在背後說我閒話。
nerven｜V +Akk｜nerv｜煩、惹毛｜annoy, get on someone's nerves｜3 弄到人的神經 (Nerv)。Das nervt! 煩死了｜Das nervt mich total.｜這真的煩死我了。
nerv+ig｜A｜nerv｜煩人的｜annoying｜3 會弄到神經 (Nerv) 的 (-ig)｜Der Lärm ist echt nervig.｜這噪音真的很煩。
kapieren｜V +Akk｜kapier｜聽懂、搞懂｜get, understand｜1 拉丁文 capere「抓住」：抓到意思了，和英文 capture 同源｜Hast du das endlich kapiert?｜你終於搞懂了嗎？
spinnen｜V｜spinn｜瘋了、亂來（原義：紡紗）｜be crazy; spin｜2 紡 (spinnen) 出一堆有的沒的 → 腦袋不正常｜Du spinnst doch!｜你瘋了吧！
aus|flippen｜V sein｜flipp｜抓狂；嗨翻｜freak out｜0 就是英文的 flip out，完成式用 sein｜Meine Mutter ist total ausgeflippt.｜我媽整個抓狂。
durch|drehen｜V haben/sein｜dreh｜抓狂、崩潰｜lose it, go crazy｜2 轉 (drehen) 過頭 (durch)：輪子空轉，人失控｜Bei dem Stress dreht man ja durch.｜壓力這麼大，誰都會崩潰。
heulen｜V｜heul｜大哭、哭哭啼啼｜cry, bawl; howl｜2 原本是狼嚎、風呼嘯，跟英文 howl 對得上｜Sie hat den ganzen Abend geheult.｜她哭了整個晚上。
an|schnauzen｜V +Akk｜schnauz｜兇人、吼人｜snap at, bawl out｜2 對著人 (an) 張開狗嘴 (Schnauze)｜Der Chef hat mich vor allen angeschnauzt.｜老闆當著大家的面兇我。
blamieren｜V sich｜blamier｜出糗、丟臉｜make a fool of oneself｜1 假朋友：不是 blame「責怪」，是讓自己丟臉｜Ich habe mich gestern total blamiert.｜我昨天丟臉丟大了。
ver+arschen｜V +Akk｜arsch｜耍人、唬人（粗俗）｜take the piss, mess with｜2 和 Arsch「屁股」一家，粗；溫和的說法是 auf den Arm nehmen｜Willst du mich verarschen?｜你耍我嗎？
Mist｜m ohne｜mist｜爛東西；可惡！（原義：糞肥）｜crap, damn; manure｜2 糞肥 → 爛東西。罵一句 Mist! 很溫和，不算髒話｜Mist, ich habe den Schlüssel vergessen!｜糟糕，我忘了帶鑰匙！
`,
  },
  {
    id: 'talk-rate',
    area: 'talk',
    title: '口語評價：讚、爛、怪',
    native: 'Toll, blöd, krass',
    note: '前面常加強度副詞：echt、total、voll、richtig、mega（最隨便）。voll krass、total bescheuert。',
    lines: `
krass｜A｜krass｜超扯、超誇張（好壞都行）｜crazy, intense, wow｜1 語氣決定好壞：Krass! 可以是佩服，也可以是傻眼｜Das ist ja krass, erzähl mal!｜也太扯了吧，快說來聽聽！
geil｜A｜geil｜超讚（俗；本義「好色的」）｜awesome; horny｜1 朋友間說「超棒」；形容人時還是本義，正式場合別用｜Das Konzert war richtig geil.｜那場演唱會真的超讚。
toll｜A｜toll｜很棒｜great, brilliant｜1 對誰都能說。講反話也用它：Na toll! 真是太「好」了｜Das hast du echt toll gemacht.｜你做得真棒。
super｜A｜super｜超棒、太好了｜super, great｜0 放在名詞前也不變格：eine super Idee｜Das ist eine super Idee!｜真是個超棒的點子！
lecker｜A｜lecker｜好吃、好喝｜tasty, delicious｜2 想舔 (lecken) 的 → 好吃｜Boah, ist das lecker!｜哇，這個好好吃！
witz+ig｜A｜witz｜好笑的｜funny｜3 有笑話 (Witz) 的 (-ig)。Sehr witzig! 常是反話｜Der Film war echt witzig.｜那部片真的很好笑。
doof｜A｜doof｜笨的、討厭的｜silly, stupid, dumb｜1 比 dumm 輕，小孩也常說｜Ich komme mir gerade echt doof vor.｜我現在覺得自己好蠢。
blöd｜A｜blöd｜蠢的；討厭、不巧的｜stupid; annoying｜1 形容事情時是「真不巧、真討厭」｜Das ist jetzt blöd, ich habe morgen keine Zeit.｜真不巧，我明天沒空。
be+scheuer+t｜A｜scheuer｜腦袋壞掉的、荒唐的｜crazy, daft, idiotic｜1 scheuern 是刷洗，也指打人 → 像被打傻了｜Das ist doch total bescheuert!｜這根本荒唐！
pein+lich｜A｜pein｜尷尬、丟臉的｜embarrassing｜2 折磨 (Pein) 人的 → 讓人難堪。不是身體的痛｜Das ist mir total peinlich.｜我覺得超尷尬。
ätz+end｜A｜ätz｜煩死人、爛透的；腐蝕性的｜awful, grim; corrosive｜2 會腐蝕 (ätzen) 的 → 讓人受不了｜Montagmorgen ist einfach ätzend.｜星期一早上就是煩。
öde｜A｜öde｜無聊透頂；荒涼的｜dull, boring; bleak｜1 荒地什麼都沒有 → 沒意思｜Der Vortrag war total öde.｜那場演講無聊透了。
mies｜A｜mies｜很爛、很差｜lousy, rotten｜1 來自意第緒語。常見：miese Laune 心情很差｜Ich habe heute echt miese Laune.｜我今天心情很差。
fies｜A｜fies｜壞心、過分的｜mean, nasty｜1 Das ist fies! 很過分耶！｜Sei nicht so fies zu ihm!｜別對他這麼壞！
irre｜A｜irr｜瘋狂的、不可思議的｜crazy, insane｜2 弄錯、迷失 (irren) → 不正常｜Das ist doch irre!｜這太瘋狂了吧！
schräg｜A｜schräg｜怪怪的；斜的｜weird, odd; slanting｜2 斜的 → 不正 → 怪｜Der Typ ist ein bisschen schräg.｜那傢伙有點怪。
lahm｜A｜lahm｜沒勁的、慢吞吞的；跛的｜lame, slow｜0 英文 lame 同源，口語意思也一樣｜Die Party war ziemlich lahm.｜那場派對滿無聊的。
ver+peil+t｜A｜peil｜迷糊、恍神的｜scatterbrained, spaced out｜2 測方位 (peilen) 測錯 (ver-) → 搞不清狀況｜Sorry, ich bin heute total verpeilt.｜抱歉，我今天整個人恍神。
`,
  },
  {
    id: 'talk-verbs',
    area: 'talk',
    title: '口語動詞：看、睡、搞定、閃人',
    native: 'Alltagsverben',
    note: '大多有一個新聞德文裡的「正式版」：gucken – sehen、klauen – stehlen、schmeißen – werfen、pennen – schlafen。對照表在專題「口語德文」。',
    lines: `
gucken｜V｜guck｜看｜look, watch｜1 口語的 sehen、schauen；北部很多人把開頭唸成 k｜Wir gucken heute Abend einen Film.｜我們今晚看電影。
klappen｜V｜klapp｜成功、順利｜work out｜2 啪 (klapp) 一聲剛好闔上 → 成了｜Hat alles geklappt?｜一切都順利嗎？
hin|kriegen｜V +Akk｜krieg｜搞定、弄好｜manage, sort out｜2 弄 (kriegen) 到想要的那邊 (hin)｜Keine Sorge, das kriegen wir hin.｜別擔心，我們搞得定。
mit|kriegen｜V +Akk｜krieg｜注意到、聽到；聽懂｜catch, notice｜3 跟著 (mit) 收到 (kriegen) 訊息｜Sorry, das habe ich nicht mitgekriegt.｜抱歉，我剛剛沒聽到。
klar|kommen｜V sein mit +Dat｜komm｜應付得來；處得來｜cope, get along｜3 清楚地 (klar) 走過來 (kommen) → 搞得定｜Ich komme mit der neuen Software nicht klar.｜我搞不定這個新軟體。
pennen｜V｜penn｜睡｜sleep, kip｜1 口語的 schlafen；Penner 是罵人的「流浪漢」｜Er hat bis mittags gepennt.｜他睡到中午。
ver+pennen｜V｜penn｜睡過頭；忘得一乾二淨｜oversleep; forget｜3 睡 (pennen) 過頭 (ver-)，和 verschlafen 同一個造法｜Mist, ich habe schon wieder verpennt!｜糟糕，我又睡過頭了！
ab|hauen｜V sein｜hau｜閃人、溜走｜clear off, take off｜1 Hau ab! 是「滾！」；說自己 Ich hau ab 才是「我先閃」｜Er ist einfach abgehauen.｜他就這樣跑掉了。
klauen｜V +Akk｜klau｜偷｜steal, nick｜2 用爪子 (Klaue) 抓走；英文 claw 同源｜Mir hat jemand das Fahrrad geklaut.｜有人偷了我的腳踏車。
schmeißen｜V +Akk｜schmeiß｜丟、扔；辦（派對）｜chuck, throw｜1 口語的 werfen。den Job schmeißen 是「不幹了」｜Wir schmeißen am Samstag eine Party.｜我們星期六辦派對。
ver+passen｜V +Akk｜pass｜錯過｜miss｜2 讓它從旁邊過去 (passen，法文 passer) 掉 (ver-)｜Beeil dich, sonst verpassen wir den Bus!｜快點，不然我們會錯過公車！
ver+masseln｜V +Akk｜massel｜搞砸｜mess up, blow｜2 弄掉 (ver-) 好運 (Massel，意第緒語)｜Ich habe die Prüfung total vermasselt.｜我把考試整個搞砸了。
trödeln｜V｜trödel｜拖拖拉拉、慢慢摸｜dawdle｜1 Trödel 是舊貨雜物；trödeln 是磨磨蹭蹭｜Wir haben zu lange getrödelt.｜我們摸太久了。
schuften｜V｜schuft｜拼命工作、做苦工｜slog, work hard｜1 比 arbeiten 累很多：做到半死｜Ich habe die ganze Woche geschuftet.｜我整個星期都在拼命工作。
futtern｜V +Akk｜futter｜大吃、嗑光｜scoff, munch｜2 Futter 是飼料 → 像動物一樣猛吃｜Wer hat die ganze Schokolade gefuttert?｜誰把巧克力都嗑光了？
ticken｜V｜tick｜（腦袋）運轉的方式；滴答響｜tick; think｜2 鐘在走 (ticken) → 人的腦袋怎麼轉｜Der tickt doch nicht ganz richtig!｜他腦袋有問題吧！
`,
  },
  {
    id: 'talk-things',
    area: 'talk',
    title: '口語名詞：錢、酒館、傢伙、東西',
    native: 'Alltagswörter',
    lines: `
Kohle｜f -n｜kohl｜錢（俗）；煤｜cash; coal｜2 有煤可燒 → 有錢；英文 coal 同源。其他俗稱：Knete、Asche｜Ich habe diesen Monat keine Kohle mehr.｜我這個月沒錢了。
pleite｜A｜pleite｜沒錢了、破產的｜broke, bust｜1 來自意第緒語；名詞 die Pleite 是破產、慘敗｜Ich bin gerade total pleite.｜我現在一毛都沒有。
Kneipe｜f -n｜kneip｜小酒館｜pub｜1 喝啤酒聊天的地方，比 Bar 隨興｜Gehen wir noch in die Kneipe?｜我們要再去酒館坐坐嗎？
Klamotte｜f -n｜klamott｜衣服（幾乎只用複數 Klamotten）｜clothes (as plural Klamotten)｜1 平常說 meine Klamotten，等於 Kleidung｜Ich brauche dringend neue Klamotten.｜我急需買新衣服。
Kumpel｜m -｜kumpel｜哥們、朋友｜mate, buddy｜2 和 Kumpan「同伴」一家；英文 companion 同源｜Ein Kumpel von mir arbeitet da.｜我一個朋友在那裡工作。
Typ｜m -en｜typ｜傢伙、男的；類型｜guy; type｜0 英文 type；口語多半是「那個男的」｜Wer ist denn der Typ da drüben?｜那邊那個男的是誰啊？
Bude｜f -n｜bude｜住的地方（俗）；攤位｜place, digs; stall｜1 聖誕市集的攤子也叫 Bude；英文 booth 同源｜Meine Bude ist viel zu klein.｜我住的地方太小了。
Kram｜m ohne｜kram｜東西、雜物、瑣事｜stuff, junk｜1 語氣帶點嫌：der ganze Kram 一堆有的沒的｜Pack deinen Kram zusammen, wir gehen!｜把你的東西收一收，我們要走了！
Zeug｜n -e｜zeug｜東西、玩意兒｜stuff｜2 就是 Werkzeug、Spielzeug 裡的「東西」｜Was ist das denn für ein Zeug?｜這是什麼玩意兒啊？
Klo｜n -s｜klo｜廁所｜loo, toilet｜1 Klosett 的縮短；對客人說 Toilette｜Ich muss mal aufs Klo.｜我要去上個廁所。
Glotz+e｜f -n｜glotz｜電視（貶）｜telly, the box｜2 讓人呆看 (glotzen) 的東西 (-e)｜Er sitzt den ganzen Tag vor der Glotze.｜他整天坐在電視前面。
Feier+abend｜m -e｜abend｜下班（時間）｜end of the working day｜2 慶祝 (Feier) 的晚上 (Abend) → 工作結束｜Ich mache heute früher Feierabend.｜我今天早點下班。
Schnäpp+chen｜n -｜schnapp｜撿到的便宜｜bargain｜3 一把抓到 (schnappen) 的小東西 (-chen)｜Die Jacke war ein echtes Schnäppchen.｜這件外套真的是撿到便宜。
Pech｜n ohne｜pech｜倒楣｜bad luck; pitch｜1 原義瀝青：鳥被黏住 → 倒楣。反義 Glück｜So ein Pech, der Laden hat schon zu!｜真倒楣，店已經關了！
Bock｜m ¨-e｜bock｜（想做某事的）興致；公羊｜desire, mood (Bock haben); ram, buck｜1 Bock haben auf ＋ Akkusativ：想要。很隨便，正式說 Lust haben｜Hast du Bock auf Kino?｜你想看電影嗎？
Kater｜m -｜kater｜宿醉；公貓｜hangover; tomcat｜1 喝完酒隔天來的「公貓」；Muskelkater 是肌肉痠痛｜Nach der Party hatte ich einen üblen Kater.｜派對之後我宿醉得很慘。
Macke｜f -n｜macke｜怪癖；小損傷｜quirk; dent｜1 來自意第緒語；eine Macke haben 腦袋有點怪｜Jeder hat so seine Macken.｜每個人都有自己的怪癖。
Zoff｜m ohne｜zoff｜爭吵、不愉快｜trouble, row｜1 口語的 Streit：Zoff haben mit jemandem｜Ich will keinen Zoff mit den Nachbarn.｜我不想跟鄰居鬧得不愉快。
`,
  },
  {
    id: 'talk-denglisch',
    area: 'talk',
    title: 'Denglisch：開會、上網、放鬆',
    native: 'Denglisch',
    note: '動詞照德文弱變化（checken – checkt – gecheckt），名詞要記性。規律和假英文整理在專題「Denglisch」。',
    lines: `
checken｜V +Akk｜check｜搞懂；查看、確認｜check; get it｜0 兩個意思：查一下，或「聽懂了」（Ich check das nicht.）｜Hast du schon deine Mails gecheckt?｜你查過信了嗎？
chillen｜V｜chill｜放鬆、耍廢｜chill, hang out｜0 也有形容詞 chillig「很放鬆的」｜Am Sonntag will ich einfach nur chillen.｜星期天我只想耍廢。
canceln｜V +Akk｜cancel｜取消｜cancel｜0 德文本來說 absagen（約會、活動）或 stornieren（訂位）｜Mein Flug wurde gestern gecancelt.｜我的班機昨天被取消了。
posten｜V +Akk｜post｜發文、貼文｜post｜0 過去分詞 gepostet｜Sie hat gestern ein neues Foto gepostet.｜她昨天發了一張新照片。
googeln｜V +Akk｜googel｜上網查｜google｜0 拼成 -eln 才好變化：er googelt, gegoogelt｜Das musst du mal googeln.｜這個你上網查一下。
updaten｜V +Akk｜updat｜更新｜update｜0 過去分詞 geupdatet；德文是 aktualisieren｜Ich habe die App gerade geupdatet.｜我剛更新了這個 app。
joggen｜V haben/sein｜jogg｜慢跑｜jog｜0 最常說 joggen gehen 去慢跑｜Ich gehe jeden Morgen joggen.｜我每天早上去慢跑。
stressen｜V +Akk｜stress｜使有壓力、煩｜stress out｜0 形容人 gestresst「壓力大」，形容事 stressig｜Die Arbeit stresst mich gerade total.｜工作最近壓得我喘不過氣。
Stress｜m ohne｜stress｜壓力；糾紛｜stress; hassle｜0 Stress mit jemandem haben 是「跟人有摩擦」｜Ich hatte heute total viel Stress.｜我今天壓力超大。
Meeting｜n -s｜meeting｜會議｜meeting｜0 -ing 結尾多半是 das；德文是 die Besprechung｜Das Meeting wurde auf Montag verschoben.｜會議改到星期一了。
Call｜m -s｜call｜（線上）會議、通話｜call｜0 辦公室用語；德文是 das Telefonat、das Gespräch｜Ich bin gerade in einem Call.｜我正在開線上會議。
Feedback｜n -s｜feedback｜回饋、意見｜feedback｜0 德文是 die Rückmeldung｜Danke für dein Feedback!｜謝謝你的意見！
Deadline｜f -s｜deadline｜截止期限｜deadline｜0 性別跟著 die Frist「期限」｜Die Deadline ist am Freitag.｜截止日是星期五。
Homeoffice｜n -s｜homeoffice｜在家工作｜working from home｜1 假英文：英國的 Home Office 是內政部。固定說 im Homeoffice｜Ich bin heute im Homeoffice.｜我今天在家工作。
Beamer｜m -｜beamer｜投影機｜projector｜1 假英文：英文叫 projector。-er 結尾是 der｜Der Beamer funktioniert mal wieder nicht.｜投影機又壞了。
Laptop｜m -s｜laptop｜筆電｜laptop｜0 多半說 der Laptop，也可以說 das｜Mein Laptop ist schon wieder abgestürzt.｜我的筆電又當機了。
App｜f -s｜app｜應用程式｜app｜0 性別跟著 die Anwendung「應用」｜Die App stürzt ständig ab.｜這個 app 一直閃退。
Hype｜m -s｜hype｜炒作、熱潮｜hype｜0 der Hype um ＋ Akkusativ：圍繞某物的熱潮｜Ich verstehe den Hype um die Serie nicht.｜我不懂這部影集為什麼這麼紅。
cool｜A｜cool｜酷、很棒；冷靜的｜cool｜0 照德文變格：eine coole Idee｜Das ist echt eine coole Idee.｜這點子真不錯。
nice｜A｜nice｜很棒（年輕人）｜nice｜0 有人變格 (ein nicer Abend)，有人乾脆不變｜Das war ein richtig nicer Abend.｜那晚真的很棒。
`,
  },
];
