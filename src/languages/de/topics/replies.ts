/**
 * What to say back: the short replies that keep a German conversation going
 * (topics/UmgangTopic.tsx 接話). Each stands in a two-line dialogue, because the
 * point is which line it answers. They can also be looked up and collected as
 * cards (phrases.ts).
 *
 * One line per reply, fields separated by ｜ (full-width):
 *   reply｜meaning｜English｜register｜line before｜translation｜line with the reply｜translation｜remark
 * Register: 1 anyone, 2 people you say du to, 3 crude or very casual.
 */
export type Register = 1 | 2 | 3;

export interface Reply {
  /** From the text: das-kannst-du-laut-sagen. */
  id: string;
  group: string;
  /** With its punctuation: Echt? and Echt! are not the same. */
  text: string;
  gloss: string;
  en: string;
  register: Register;
  /** The line it answers. */
  a: { de: string; zh: string };
  /** The line that contains it. */
  b: { de: string; zh: string };
  note?: string;
}

export interface ReplyGroup {
  id: string;
  title: string;
  /** When to reach for this group. */
  when: string;
  lines: string;
}

export const REGISTER: Record<Register, { label: string; desc: string }> = {
  1: { label: '對誰都行', desc: '同事、店員、陌生人都可以說' },
  2: { label: '朋友、熟人', desc: '說 du 的對象；對客人或長官說會太隨便' },
  3: { label: '很隨便・小心', desc: '粗或很隨便，聽得懂就好，熟朋友之間才說' },
};

export const REPLY_GROUPS: ReplyGroup[] = [
  {
    id: 'agree',
    title: '同意、附和',
    when: '對方說了一件事，你也這麼想。光點頭不夠，出個聲對方才知道你在聽。',
    lines: `
Stimmt.｜對、沒錯｜right, true｜1｜Heute ist es echt kalt.｜今天真的好冷。｜Stimmt. Ich brauche dringend Handschuhe.｜對啊，我急需一雙手套。｜最萬用的附和。被說服了可以說 Stimmt auch wieder.「這樣說也對」。
Genau.｜沒錯、就是這樣｜exactly｜1｜Also treffen wir uns um acht am Bahnhof?｜所以我們八點在車站碰面？｜Genau. Bis später!｜沒錯，待會見！｜確認對方講對了。
Eben!｜就是說啊！｜exactly, that's my point｜1｜Das ist doch viel zu teuer.｜那也太貴了吧。｜Eben! Deshalb kaufe ich es ja nicht.｜就是說啊！所以我才不買。｜對方說出你早就這麼想的事。這裡不是「剛才」的 eben。
Das kannst du laut sagen!｜說得沒錯！可不是嗎！｜you can say that again｜2｜Die Bahn ist mal wieder unpünktlich.｜火車又誤點了。｜Das kannst du laut sagen! Ich warte seit einer Stunde.｜可不是嗎！我等一個小時了。
Sehe ich auch so.｜我也這麼看｜I see it that way too｜1｜Wir sollten lieber bis morgen warten.｜我們最好等到明天。｜Sehe ich auch so.｜我也這麼覺得。｜前面省略了 das：(Das) sehe ich auch so.
Find ich auch.｜我也覺得｜I think so too｜1｜Der Film war viel zu lang.｜那部片太長了。｜Find ich auch.｜我也覺得。｜省略 das，finde 的 -e 也吞掉了。
Ich auch nicht.｜我也不／我也沒有｜me neither｜1｜Ich mag keinen Kaffee.｜我不喜歡咖啡。｜Ich auch nicht. Ich trinke lieber Tee.｜我也不喜歡，我比較愛喝茶。｜前一句是否定（nicht、kein）就要加 nicht；前一句是肯定才說 Ich auch.
Klar!｜當然！｜sure, of course｜1｜Kannst du mir kurz helfen?｜你可以幫我一下嗎？｜Klar! Was brauchst du?｜當然！你需要什麼？｜也說 Na klar!、Klaro!（更隨便）。
Auf jeden Fall!｜一定、當然！｜definitely｜1｜Kommst du am Samstag auch?｜你星期六也來嗎？｜Auf jeden Fall!｜一定去！｜年輕人常只說前半：Auf jeden!
Passt.｜可以、OK｜that works｜1｜Treffen wir uns um drei?｜我們三點見面？｜Passt. Bis dann!｜可以，到時候見！｜時間、地點、尺寸都能說。南德和奧地利尤其常用。
Da hast du recht.｜你說得對｜you're right about that｜2｜Mit dem Rad sind wir schneller.｜騎腳踏車比較快。｜Da hast du recht. Dann los!｜你說得對，那走吧！｜用 Sie 的對象：Da haben Sie recht.
Alles klar.｜好、了解｜all right, got it｜1｜Ich hole dich um acht ab.｜我八點去接你。｜Alles klar. Bis später!｜好，待會見！｜變成問句 Alles klar? 是「都還好嗎？」。
`,
  },
  {
    id: 'surprise',
    title: '驚訝',
    when: '對方講了新消息。後面再接一個問題（Wann denn? Wie denn?），話題就能繼續。',
    lines: `
Echt?｜真的嗎？｜really?｜1｜Ich ziehe nach Berlin.｜我要搬去柏林了。｜Echt? Wann denn?｜真的嗎？什麼時候？｜比 Wirklich? 口語。後面接「疑問詞 ＋ denn」最自然。
Ach so!｜喔，原來如此！｜oh, I see｜1｜Das Treffen ist erst morgen.｜聚會是明天才對。｜Ach so! Dann habe ich ja noch Zeit.｜喔，這樣啊！那我還有時間。｜聽懂一件新的事就說這句；什麼都不說，對方會以為你沒聽懂。
Krass!｜太扯了！｜wow, crazy｜2｜Er hat in einem Monat zehn Kilo abgenommen.｜他一個月瘦了十公斤。｜Krass! Ist das überhaupt gesund?｜太扯了！這樣健康嗎？
Im Ernst?｜認真的嗎？｜seriously?｜1｜Ich habe heute gekündigt.｜我今天辭職了。｜Im Ernst? Was ist denn passiert?｜認真的嗎？發生什麼事了？
Nee, oder?｜不會吧？｜no way!｜2｜Mein Handy ist ins Klo gefallen.｜我的手機掉進馬桶了。｜Nee, oder? Schon wieder?｜不會吧？又來了？
Ach was!｜不會吧！；哪有！｜you don't say; not at all｜1｜Die beiden heiraten nächste Woche.｜他們兩個下星期結婚。｜Ach was! Das wusste ich gar nicht.｜不會吧！我完全不知道。｜另一個用法是反駁：Störe ich? – Ach was!「打擾到你嗎？——哪會！」
Wahnsinn!｜太厲害了！太誇張了！｜amazing, incredible｜1｜Sie spricht sieben Sprachen.｜她會講七種語言。｜Wahnsinn! Wie macht sie das bloß?｜太厲害了！她到底怎麼辦到的？
Das gibt's doch nicht!｜怎麼會有這種事！｜I can't believe it｜1｜Der Zug fällt schon wieder aus.｜火車又取消了。｜Das gibt's doch nicht! Das ist heute schon der dritte.｜怎麼會有這種事！今天已經第三班了。
Sag bloß!｜不會吧！別跟我說是真的！｜you don't say｜2｜Ich habe den Schlüssel im Auto gelassen.｜我把鑰匙留在車上了。｜Sag bloß! Und jetzt?｜不會吧！那現在怎麼辦？
Ach du Schande!｜天啊！糟糕！｜oh my goodness｜2｜Wir haben nur noch fünf Minuten.｜我們只剩五分鐘了。｜Ach du Schande! Dann aber schnell!｜天啊！那快一點！｜很多人說的是粗話版 Ach du Scheiße!，聽得懂就好。
`,
  },
  {
    id: 'doubt',
    title: '不信、反駁',
    when: '你不同意，但不想長篇大論。這幾句的語氣差很多，看清楚標籤。',
    lines: `
Doch!｜有啦！是啦！（反駁對方的「不」）｜yes I did, oh yes｜1｜Du hast mich nicht angerufen.｜你沒有打給我。｜Doch! Zweimal sogar.｜有啦！還打了兩次。｜對方用否定句，你要說「有、是」的時候只能用 Doch，不能用 Ja。
Na ja.｜嗯……還好啦｜well, so-so｜1｜War das Essen gut?｜東西好吃嗎？｜Na ja. Ich hatte mehr erwartet.｜還好啦，我本來期待更高。｜有所保留。聽到這句，別當成「Ja」。
Glaub ich nicht.｜我不覺得、我不信｜I don't think so｜1｜Der Laden hat bestimmt noch offen.｜店一定還開著。｜Glaub ich nicht. Es ist schon nach zehn.｜我不覺得，已經過十點了。｜(Das) glaub(e) ich nicht.
Kann schon sein.｜也許吧｜could be｜1｜Vielleicht steht er im Stau.｜他可能塞車了。｜Kann schon sein. Aber er könnte ja anrufen.｜也許吧，但他可以打個電話啊。｜不太信、也不想爭的時候說。
Quatsch!｜亂講！｜nonsense｜2｜Ich bin zu alt dafür.｜我太老了，做不來。｜Quatsch! Du bist doch erst vierzig.｜亂講！你才四十歲而已。｜朋友間常是在打氣，不是生氣。
Von wegen!｜才怪！哪有這種事！｜as if, no way｜2｜Er sagt, er hat alles allein gemacht.｜他說都是他一個人做的。｜Von wegen! Ich habe ihm die ganze Zeit geholfen.｜才怪！我從頭到尾都在幫他。
Schön wär's!｜要是這樣就好了！｜I wish｜1｜Hast du jetzt Urlaub?｜你現在放假嗎？｜Schön wär's! Ich arbeite bis Weihnachten durch.｜要是就好了！我要一路上班到聖誕節。
Willst du mich verarschen?｜你耍我嗎？｜are you kidding me?｜3｜Das Konzert war gestern.｜演唱會是昨天。｜Willst du mich verarschen? Auf dem Ticket steht Freitag!｜你耍我嗎？票上寫星期五耶！｜粗。溫和的說法是 Willst du mich auf den Arm nehmen?
`,
  },
  {
    id: 'sympathy',
    title: '同情、安慰',
    when: '對方在抱怨或難過。小事用前幾句，真正的壞消息用 Das tut mir leid.',
    lines: `
So ein Mist!｜真倒楣！可惡！｜what a pain, damn｜2｜Mein Fahrrad ist geklaut worden.｜我的腳踏車被偷了。｜So ein Mist! Warst du schon bei der Polizei?｜真倒楣！你去報警了嗎？
Wie blöd!｜真討厭！真可惜！｜how annoying｜2｜Das Restaurant hat heute zu.｜餐廳今天沒開。｜Ach, wie blöd! Ich hatte mich so gefreut.｜真可惜！我那麼期待。
Das tut mir leid.｜我很遺憾；對不起｜I'm sorry｜1｜Mein Opa ist letzte Woche gestorben.｜我爺爺上星期過世了。｜Das tut mir leid. Wie geht es dir?｜我很遺憾。你還好嗎？｜不只是道歉。嚴肅的壞消息說這句，別說 So ein Mist!
Du Arme!｜你好可憐！｜you poor thing｜2｜Ich liege seit Tagen mit Fieber im Bett.｜我發燒躺好幾天了。｜Du Arme! Brauchst du irgendwas?｜你好可憐！需要什麼嗎？｜對女生說 Du Arme!，對男生說 Du Armer!
Kenn ich.｜我懂、我也這樣過｜I know the feeling｜2｜Montags komme ich einfach nicht aus dem Bett.｜星期一我就是爬不起來。｜Kenn ich. Ich brauche drei Wecker.｜我懂，我要三個鬧鐘才行。
Geht mir genauso.｜我也一樣｜same here｜1｜Ich bin heute total müde.｜我今天超累。｜Geht mir genauso. Kaffee?｜我也一樣。來杯咖啡？
Halb so schlimm.｜沒那麼嚴重｜it's not that bad｜1｜Oh nein, ich habe Kaffee verschüttet!｜糟了，我把咖啡打翻了！｜Halb so schlimm. Ich hole einen Lappen.｜沒那麼嚴重，我去拿抹布。
Das wird schon.｜會好的、會順利的｜it'll be all right｜1｜Ich habe Angst vor der Prüfung.｜我好怕考試。｜Das wird schon. Du hast doch so viel gelernt.｜會順利的，你念了那麼多。
Kopf hoch!｜振作一點！｜chin up｜2｜Ich bin schon wieder durchgefallen.｜我又沒考過。｜Kopf hoch! Beim nächsten Mal klappt es.｜振作一點！下次就會過了。
Pech gehabt!｜算你倒楣！｜tough luck｜2｜Der letzte Keks ist ja weg!｜最後一片餅乾沒了！｜Pech gehabt! Ich war schneller.｜算你倒楣！我比較快。｜開玩笑用。對真的難過的人說會很傷人。
`,
  },
  {
    id: 'joy',
    title: '替對方高興、加油',
    when: '對方有好消息，或等一下要面對一件大事。',
    lines: `
Das freut mich!｜聽到這個我很高興！｜I'm glad to hear that｜1｜Ich habe die Stelle bekommen!｜我拿到那份工作了！｜Das freut mich! Wann fängst du an?｜太好了！你什麼時候開始上班？
Wie schön!｜真好！｜how lovely｜1｜Wir bekommen im Mai ein Baby.｜我們五月要生寶寶了。｜Wie schön! Herzlichen Glückwunsch!｜真好！恭喜恭喜！
Na endlich!｜終於啊！｜finally, about time｜2｜Das Paket ist da.｜包裹到了。｜Na endlich! Ich warte seit zwei Wochen.｜終於！我等兩個星期了。
Glück gehabt!｜好險！運氣真好！｜that was lucky｜1｜Die Prüfung wurde verschoben.｜考試延期了。｜Glück gehabt! Ich habe noch gar nicht gelernt.｜好險！我都還沒念。
Ich drück dir die Daumen!｜祝你好運！｜fingers crossed｜2｜Morgen habe ich mein Vorstellungsgespräch.｜我明天要面試。｜Ich drück dir die Daumen!｜祝你好運！｜字面是「幫你壓拇指」：德國人握拳把拇指包在裡面。用 Sie：Ich drücke Ihnen die Daumen.
Hut ab!｜佩服！｜hats off｜1｜Ich bin den Marathon in drei Stunden gelaufen.｜我馬拉松跑了三小時。｜Hut ab! Das würde ich nie schaffen.｜佩服！我一輩子都辦不到。｜字面是「脫帽」。
Viel Spaß!｜玩得開心！｜have fun｜1｜Wir gehen jetzt ins Kino.｜我們要去看電影了。｜Viel Spaß! Erzähl mir nachher, wie es war.｜玩得開心！等等告訴我好不好看。
`,
  },
  {
    id: 'unclear',
    title: '沒聽懂',
    when: '沒聽清楚很正常，德國人自己也一直問。與其微笑帶過，不如直接說出是哪裡沒聽到。',
    lines: `
Wie bitte?｜不好意思，你說什麼？｜pardon?｜1｜Der Zug fährt heute von Gleis sieben.｜火車今天從第七月台開。｜Wie bitte? Von welchem Gleis?｜不好意思，哪一個月台？｜把沒聽到的部分再問一次最有效。熟人間常聽到 Hä? 或 Was?，對陌生人不禮貌。
Kannst du das noch mal sagen?｜可以再說一次嗎？｜can you say that again?｜2｜Wir treffen uns um halb neun am Kino.｜我們八點半在電影院碰面。｜Sorry, kannst du das noch mal sagen? Es ist so laut hier.｜抱歉，可以再說一次嗎？這裡好吵。｜用 Sie：Können Sie das noch mal sagen?
Das hab ich nicht mitgekriegt.｜我剛剛沒聽到、沒注意到｜I didn't catch that｜1｜Hast du gehört, was sie gerade gesagt hat?｜你有聽到她剛剛說什麼嗎？｜Nee, das hab ich nicht mitgekriegt.｜沒有，我沒聽到。｜正式一點：Das habe ich leider nicht verstanden.
Was heißt das denn?｜那是什麼意思？｜what does that mean?｜1｜Der geht mir total auf den Keks.｜他真的煩死我了。｜Was heißt das denn? Das kenne ich nicht.｜那是什麼意思？我沒聽過這個說法。
Was meinst du damit?｜你這話是什麼意思？｜what do you mean by that?｜2｜Du bist heute irgendwie anders.｜你今天怪怪的。｜Was meinst du damit?｜你這話是什麼意思？｜字都聽懂了，但不懂他想說什麼。用 Sie：Was meinen Sie damit?
Nicht so schnell, bitte!｜請說慢一點！｜not so fast, please｜1｜Erst links, dann rechts, an der Ampel wieder links.｜先左轉，再右轉，紅綠燈再左轉。｜Nicht so schnell, bitte! Also erst links?｜請慢一點！所以先左轉？
Ich versteh nur Bahnhof.｜我完全聽不懂、鴨子聽雷｜it's all Greek to me｜2｜Hast du die Erklärung verstanden?｜你聽懂那個說明了嗎？｜Nee, ich versteh nur Bahnhof.｜沒有，鴨子聽雷。｜字面是「我只聽得懂『車站』」。
Keine Ahnung.｜不知道、沒概念｜no idea｜2｜Wann macht der Supermarkt zu?｜超市幾點關？｜Keine Ahnung. Guck doch mal im Internet.｜不知道，你上網查一下吧。｜比 Ich weiß es nicht 隨便。傳訊息時寫成 k. A.
`,
  },
  {
    id: 'stall',
    title: '猶豫、爭取時間',
    when: '還沒想好，但不能沉默。先丟一句，再慢慢想。',
    lines: `
Mal sehen.｜再看看吧｜we'll see｜1｜Kommst du mit an den See?｜你要一起去湖邊嗎？｜Mal sehen. Vielleicht muss ich arbeiten.｜再看看，我可能要上班。｜也說 Mal gucken. 有時候其實就是委婉的「不」。
Kommt drauf an.｜看情況｜it depends｜1｜Gehst du gern allein ins Kino?｜你喜歡一個人看電影嗎？｜Kommt drauf an. Bei guten Filmen schon.｜看情況，好片的話可以。｜(Es) kommt d(a)rauf an：es 省略，darauf 縮成 drauf。
Jein.｜算是，也不算是｜yes and no｜2｜Bist du mit der neuen Wohnung zufrieden?｜你滿意新房子嗎？｜Jein. Sie ist schön, aber ziemlich laut.｜算是也不算是，漂亮但滿吵的。｜ja ＋ nein。說完要接著解釋。
Lass mich kurz überlegen.｜讓我想一下｜let me think for a second｜2｜Was willst du heute essen?｜你今天想吃什麼？｜Lass mich kurz überlegen. Vielleicht Pizza?｜讓我想一下。披薩好嗎？
Da muss ich mal gucken.｜我要看一下｜I'll have to check｜2｜Hast du am Donnerstag Zeit?｜你星期四有空嗎？｜Da muss ich mal gucken. Moment!｜我要看一下，等等！｜正式一點：Da muss ich kurz nachsehen.
Ich sag dir Bescheid.｜我再跟你說｜I'll let you know｜2｜Weißt du schon, ob du kommst?｜你知道你會不會來了嗎？｜Noch nicht. Ich sag dir Bescheid.｜還不知道，我再跟你說。｜用 Sie：Ich sage Ihnen Bescheid.
`,
  },
  {
    id: 'decline',
    title: '婉拒',
    when: '只說 Nein 會太硬。先給一句，再加一個理由。',
    lines: `
Lieber nicht.｜還是不要好了｜I'd rather not｜1｜Noch ein Glas Wein?｜再來一杯酒？｜Lieber nicht. Ich muss noch fahren.｜還是不要好了，我還要開車。
Ein andermal gern.｜下次吧，我很樂意｜another time, gladly｜1｜Kommst du noch mit auf ein Bier?｜要一起去喝一杯嗎？｜Ein andermal gern. Ich bin heute total müde.｜下次吧，我今天超累。
Das schaff ich leider nicht.｜可惜我來不及、沒辦法｜I'm afraid I can't make it｜1｜Kannst du um sechs hier sein?｜你六點能到嗎？｜Das schaff ich leider nicht. Geht auch sieben?｜可惜來不及，七點可以嗎？｜提一個替代方案（Geht auch …?）最不失禮。
Muss nicht sein.｜不用了、沒必要｜no need｜1｜Sollen wir noch einen Nachtisch bestellen?｜要再點甜點嗎？｜Muss nicht sein. Ich bin satt.｜不用了，我飽了。
Ich bin raus.｜我退出、我不參加｜I'm out｜2｜Wer spielt noch eine Runde mit?｜誰要再玩一輪？｜Ich bin raus. Ich muss morgen früh aufstehen.｜我不玩了，明天要早起。
Ich hab keinen Bock.｜我懶得、我不想｜I can't be bothered｜3｜Gehen wir joggen?｜我們去慢跑？｜Nee, ich hab keinen Bock.｜不要，我懶得去。｜很隨便。一般說法是 Ich habe keine Lust.
Vergiss es!｜想得美！算了吧！｜forget it｜2｜Kannst du mir hundert Euro leihen?｜可以借我一百歐嗎？｜Vergiss es! Du schuldest mir noch fünfzig.｜想得美！你還欠我五十。
`,
  },
  {
    id: 'whatever',
    title: '都可以、無所謂',
    when: '中文的「都可以」最容易說得太冷。想表示好商量，用 Von mir aus 或 Ist mir gleich，再補一句。',
    lines: `
Von mir aus.｜可以啊，我沒意見｜fine by me｜1｜Können wir das Fenster aufmachen?｜可以開窗嗎？｜Von mir aus. Mir ist sowieso warm.｜可以啊，我本來就覺得熱。
Ist mir gleich.｜我都可以｜I don't mind either way｜1｜Pizza oder Pasta?｜披薩還是義大利麵？｜Ist mir gleich. Such du aus.｜我都可以，你選。｜Ist mir egal. 意思一樣，但聽起來比較冷。
Ist doch egal.｜沒差啦｜it doesn't matter｜2｜Ich habe die falsche Farbe gekauft.｜我買錯顏色了。｜Ist doch egal. Sieht auch gut aus.｜沒差啦，這樣也好看。｜安慰對方時很好用。
Na und?｜那又怎樣？｜so what?｜2｜Du hast ja zwei verschiedene Socken an!｜你兩隻襪子不一樣耶！｜Na und? Sieht doch lustig aus.｜那又怎樣？看起來很有趣啊。
Das ist mir wurst.｜我才不在乎｜I couldn't care less｜2｜Was sollen denn die Nachbarn denken?｜鄰居會怎麼想？｜Das ist mir wurst.｜我才不在乎。｜南方說 wurscht。和「香腸」同一個字，這裡小寫。
Wenn's sein muss.｜非要不可的話，好吧｜if I have to｜2｜Bringst du bitte den Müll runter?｜你把垃圾拿下去好嗎？｜Na gut, wenn's sein muss.｜好吧，非要不可的話。｜答應了，但不情願。
Das ist nicht mein Bier.｜不關我的事｜that's not my problem｜2｜Die beiden streiten schon wieder.｜他們兩個又在吵架。｜Das ist nicht mein Bier.｜不關我的事。
`,
  },
  {
    id: 'thanks',
    title: '回應道謝、道歉、稱讚',
    when: '別人說 Danke、Entschuldigung 或稱讚你的時候。',
    lines: `
Kein Ding!｜小事！｜no problem｜2｜Danke fürs Helfen!｜謝謝你幫忙！｜Kein Ding!｜小事！
Kein Problem.｜沒問題、沒關係｜no problem｜1｜Tut mir leid, ich bin zu spät.｜對不起，我遲到了。｜Kein Problem. Wir haben noch nicht angefangen.｜沒關係，我們還沒開始。｜道謝、道歉都能回這句。
Gern geschehen.｜不客氣｜you're welcome｜1｜Vielen Dank für Ihre Hilfe!｜非常感謝您的幫忙！｜Gern geschehen.｜不客氣。｜也可以只說 Gerne!
Macht nichts.｜沒關係｜never mind｜1｜Oh, ich habe das Brot vergessen.｜啊，我忘了買麵包。｜Macht nichts. Wir haben noch Brötchen.｜沒關係，我們還有小麵包。
Schon gut.｜沒事了｜it's all right｜1｜Entschuldige, ich wollte dich nicht stören.｜抱歉，我不是故意要打擾你。｜Schon gut. Komm rein!｜沒事，進來吧！
Schwamm drüber!｜過去就算了！｜let's forget it｜2｜Tut mir echt leid wegen gestern.｜昨天的事真的很抱歉。｜Schwamm drüber!｜過去就算了！｜字面是「拿海綿擦過去」：像擦黑板。
Passt schon.｜沒關係；不用找了｜it's fine; keep the change｜1｜Das macht neunzehn Euro fünfzig.｜一共十九塊五。｜Zwanzig, passt schon.｜二十，不用找了。｜在餐廳給小費時也常說 Stimmt so.
Danke, gleichfalls!｜謝謝，你也是！｜thanks, you too｜1｜Schönes Wochenende!｜週末愉快！｜Danke, gleichfalls!｜謝謝，你也是！｜朋友間也說 Dir auch!，用 Sie：Ihnen auch!
Nicht schlecht!｜不錯嘛！｜not bad!｜1｜Das habe ich alles selbst gebaut.｜這些都是我自己做的。｜Nicht schlecht! Wie lange hast du gebraucht?｜不錯嘛！你花了多久？｜聽起來普通，其實常常是真心稱讚。
Ach, das war doch nichts.｜哪裡，沒什麼｜oh, it was nothing｜1｜Das Essen war fantastisch!｜你煮的菜太好吃了！｜Ach, das war doch nichts.｜哪裡，沒什麼啦。｜也可以大方收下：Danke, das freut mich!
`,
  },
  {
    id: 'ask',
    title: '讓對方繼續說',
    when: '不知道該講什麼的時候，把球丟回去：一個短短的問題，對方就會繼續說。',
    lines: `
Und selbst?｜你呢？｜and you?｜1｜Na, wie geht's?｜嘿，最近怎樣？｜Ganz gut. Und selbst?｜還不錯，你呢？｜不必選 du 或 Sie，最省事。也說 Und dir?／Und Ihnen?
Na, alles klar?｜嘿，都好嗎？｜hey, everything ok?｜2｜Hey, lange nicht gesehen!｜嘿，好久不見！｜Na, alles klar?｜嘿，都好嗎？｜單獨一個 Na? 就是打招呼，回一個 Na? 或 Und selbst? 都可以。
Erzähl mal!｜快說來聽聽！｜go on, tell me｜2｜Mir ist gestern was Verrücktes passiert.｜我昨天遇到一件超扯的事。｜Erzähl mal!｜快說來聽聽！
Und dann?｜然後呢？｜and then?｜1｜Plötzlich stand mein Chef vor der Tür.｜我老闆突然站在門口。｜Und dann? Was hat er gesagt?｜然後呢？他說什麼？
Was ist denn los?｜怎麼了？｜what's wrong?｜1｜Ich könnte heute echt heulen.｜我今天真的好想哭。｜Was ist denn los?｜怎麼了？
Und, wie war's?｜怎麼樣，好玩嗎？｜so, how was it?｜2｜Ich bin gestern aus Italien zurückgekommen.｜我昨天從義大利回來。｜Und, wie war's?｜怎麼樣，好玩嗎？
Wie kommst du darauf?｜你怎麼會這麼想？｜what makes you think that?｜2｜Du bist bestimmt sauer auf mich.｜你一定在生我的氣。｜Wie kommst du darauf? Überhaupt nicht!｜你怎麼會這麼想？完全沒有！
`,
  },
  {
    id: 'fed-up',
    title: '受不了、出包了',
    when: '抱怨時的固定說法。字面多半很怪，聽到時別照字面理解。',
    lines: `
Das geht mir auf den Keks.｜這煩死我了｜it gets on my nerves｜2｜Die Musik läuft jetzt seit Stunden.｜那音樂已經放好幾個小時了。｜Ja, das geht mir auf den Keks.｜對啊，煩死我了。｜字面是「走到我的餅乾上」。也說 auf die Nerven、auf den Wecker gehen。
Mir reicht's!｜我受夠了！｜I've had enough｜2｜Der Drucker streikt schon wieder.｜印表機又罷工了。｜Mir reicht's! Ich gehe jetzt nach Hause.｜我受夠了！我要回家了。
Ich hab die Nase voll.｜我受夠了、膩了｜I'm fed up｜2｜Es regnet jetzt seit zwei Wochen.｜已經下了兩個星期的雨。｜Ich hab die Nase voll. Ich will Sonne!｜我受夠了，我要太陽！｜對什麼膩了用 von ＋ Dativ：die Nase voll von dem Regen.
Ich glaub, ich spinne!｜我沒看錯吧！太誇張了！｜I don't believe this｜2｜Dein Bruder hat dein Auto genommen.｜你弟把你的車開走了。｜Ich glaub, ich spinne!｜太誇張了吧！
Jetzt haben wir den Salat.｜這下好了，出包了｜now we're in a mess｜2｜Die Daten sind alle weg.｜資料全都不見了。｜Na toll. Jetzt haben wir den Salat.｜真是太「好」了，這下麻煩了。｜多半是早就警告過的事。
Tote Hose.｜超冷清、什麼都沒有｜dead, nothing going on｜2｜Was ist bei euch am Wochenende los?｜你們那邊週末有什麼好玩的？｜Nichts. Tote Hose.｜沒有，超冷清。｜字面是「死褲子」。也說 Da ist tote Hose.
Alles in Butter.｜一切都沒問題｜everything's fine｜2｜Hat mit dem Umzug alles geklappt?｜搬家都順利嗎？｜Ja, alles in Butter.｜嗯，一切都很好。｜這一句是好事：字面「都在奶油裡」。
`,
  },
  {
    id: 'bye',
    title: '結束對話、道別',
    when: '德國人很少突然說再見，會先預告：Ich muss dann mal los.',
    lines: `
Ich muss dann mal los.｜我差不多該走了｜I should get going｜1｜Noch einen Kaffee?｜再來一杯咖啡？｜Nein, danke. Ich muss dann mal los.｜不了，謝謝，我差不多該走了。｜dann mal 讓它聽起來不突兀。也說 Ich geh dann mal.
Mach's gut!｜保重，掰！｜take care｜2｜Also, ich geh dann mal.｜那我先走囉。｜Mach's gut! Wir sehen uns am Montag.｜掰，星期一見！
Bis dann!｜到時候見！｜see you then｜1｜Wir treffen uns also um sieben.｜那我們七點見。｜Alles klar, bis dann!｜好，到時候見！｜約好了下次才說。沒約好用 Tschüss! 或 Man sieht sich!
Man sieht sich!｜改天見！｜see you around｜2｜Ich steige hier aus.｜我在這裡下車。｜Okay. Man sieht sich!｜好，改天見！
Meld dich!｜再跟我聯絡！｜get in touch｜2｜Ich bin ab Montag wieder in der Stadt.｜我星期一起又回到市區。｜Super, meld dich einfach!｜太好了，再跟我聯絡！
Schönen Feierabend!｜下班愉快！｜have a nice evening after work｜1｜So, für heute bin ich fertig.｜好，我今天做完了。｜Schönen Feierabend! Bis morgen!｜下班愉快！明天見！｜同事、店員下班時都能說。
Hau rein!｜掰啦！；開動！｜see ya; dig in｜3｜Ich muss los, bis morgen!｜我要走了，明天見！｜Okay, hau rein!｜好，掰啦！｜很隨便的道別；吃飯時說是「開動、盡量吃」。
`,
  },
];

const idOf = (text: string) =>
  text.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');

function parse(line: string, group: string): Reply {
  const f = line.split('｜');
  if (f.length !== 8 && f.length !== 9) throw new Error(`replies/${group}: expected 8 or 9 fields: ${line}`);
  const [text, gloss, en, register, aDe, aZh, bDe, bZh, note] = f;
  return {
    id: idOf(text), group, text, gloss, en, register: Number(register) as Register,
    a: { de: aDe, zh: aZh }, b: { de: bDe, zh: bZh }, ...(note ? { note } : {}),
  };
}

export const REPLIES: Reply[] = REPLY_GROUPS.flatMap((g) => g.lines.trim().split('\n').map((l) => parse(l, g.id)));

/** The reply without the punctuation at its end, as it stands in its own line: kein Ding. */
export function formOfReply(r: Reply): string | undefined {
  const bare = r.text.replace(/[.!?]+$/, '');
  const at = r.b.de.toLowerCase().indexOf(bare.toLowerCase());
  return at < 0 ? undefined : r.b.de.slice(at, at + bare.length);
}
