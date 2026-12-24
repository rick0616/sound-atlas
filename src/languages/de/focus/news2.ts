/**
 * Second batch of news words: the ones that occur in the most Tagesschau
 * articles (2018–2023) among those the first themes left out. Only the choice
 * of words comes from that count; glosses, paths and examples are ours.
 */
import type { FocusTheme } from './format';

export const NEWS_THEMES_2: FocusTheme[] = [
  {
    id: 'news-verbs2',
    area: 'news',
    title: '新聞動詞（二）：政策與行動',
    native: 'Politik und Handeln',
    note: '政府、警方、企業「做了什麼」的動詞。很多是形容詞或名詞加上 er-／ver-／be-，看到中間的字就猜得到。',
    lines: `
fordern｜V｜forder｜要求｜demand｜1 和 fördern 差一個 ö：fordern 是開口要，fördern 是幫它長大｜Die Gewerkschaft fordert mehr Lohn.｜工會要求加薪。
fördern｜V｜förder｜促進、資助；開採｜promote, fund; extract｜1 把東西往前 (vorder) 推 → 推動、補助；把礦往外送 → 開採｜Der Staat fördert den Bau neuer Wohnungen.｜國家補助興建新住宅。
drohen｜V +Dat｜droh｜威脅；（壞事）恐將發生｜threaten｜1 主詞是壞事時意思是「恐怕會來」，不是誰在威脅誰｜In vielen Betrieben drohen Kündigungen.｜許多企業恐將裁員。
be+droh+en｜V｜droh｜威脅、危及｜threaten｜3 對著它 (be-) 威脅 (drohen)｜Der Krieg bedroht die Ernährung von Millionen Menschen.｜戰爭危及數百萬人的糧食。
be+treff+en｜V｜treff｜涉及、影響到｜concern, affect｜2 打中 (treffen) 它 (be-) → 和它有關｜Die Änderung betrifft alle Haushalte.｜這項更動影響所有家庭。
er+höh+en｜V｜hoch｜提高、調高｜raise, increase｜3 變成 (er-) 高的 (hoch)｜Die Zentralbank erhöht die Zinsen.｜央行升息。
ver+ringer+n｜V｜ring｜減少、降低｜reduce｜3 變成 (ver-) 少的 (gering)｜Das Gesetz soll die Bürokratie verringern.｜這項法律旨在減少官僚手續。
ver+stärk+en｜V｜stark｜加強、增援｜strengthen, reinforce｜3 變得更 (ver-) 強 (stark)｜Die Polizei hat ihre Kontrollen verstärkt.｜警方加強了盤查。
schwäch+en｜V｜schwach｜削弱｜weaken｜3 使變弱 (schwach)｜Die Inflation schwächt die Wirtschaft.｜通膨削弱經濟。
er+mög+lich+en｜V｜möglich｜使…成為可能｜enable, make possible｜3 變成 (er-) 可能的 (möglich)｜Die Hilfe ermöglicht den Wiederaufbau.｜這筆援助讓重建得以進行。
er+leichter+n｜V｜leicht｜使更容易、減輕｜make easier, ease｜3 變得 (er-) 更容易 (leichter)｜Das Abkommen soll den Handel erleichtern.｜這項協定旨在便利貿易。
er+schwer+en｜V｜schwer｜使更困難、妨礙｜make harder, hamper｜3 變得 (er-) 困難 (schwer)｜Starker Wind erschwert die Löscharbeiten.｜強風妨礙滅火。
sicher|stell+en｜V｜stell｜確保；扣押（證物）｜ensure; seize｜3 放 (stellen) 到安全 (sicher) 的狀態｜Die Regierung will die Versorgung sicherstellen.｜政府要確保供應。
ver+pflicht+en｜V｜pflicht｜使有義務；（sich）承諾｜oblige; commit｜3 加上義務 (Pflicht)｜Das Gesetz verpflichtet Firmen zu mehr Klimaschutz.｜法律規定企業加強氣候保護。
ver+breit+en｜V｜breit｜散布、傳播｜spread｜3 弄 (ver-) 寬 (breit) → 擴散開來｜Er soll falsche Informationen verbreitet haben.｜據稱他散布了不實資訊。
ver+folg+en｜V｜folg｜追蹤、追捕；迫害｜pursue, track; persecute｜3 一路跟 (folgen) 到底 (ver-)｜Die Polizei verfolgte den Täter bis zur Grenze.｜警方追捕嫌犯直到邊界。
er+folg+en｜V sein｜folg｜進行、發生（書面）｜take place, occur｜2 跟著 (folgen) 出來 → 進行；和 Erfolg「成功」同字根，但意思不同｜Die Auszahlung erfolgt im März.｜款項於三月撥付。
ver+lang+en｜V｜lang｜要求；渴望｜demand, ask for｜1 覺得時間很長 (lang) → 很想要 → 要求｜Die Opposition verlangt eine Erklärung.｜反對黨要求給個說法。
be+haupt+en｜V｜haupt｜聲稱、斷言｜claim, assert｜1 Haupt 是「頭」：把自己當頭 → 堅持己見。常暗示說話的人沒有證據｜Er behauptet, nichts davon gewusst zu haben.｜他聲稱對此毫不知情。
ver+mut+en｜V｜mut｜推測、猜測｜suspect, assume｜2 心裡 (Mut 古義「心思」) 這麼想｜Die Ermittler vermuten Brandstiftung.｜調查人員推測是縱火。
be+gründ+en｜V｜grund｜說明理由｜justify, give reasons for｜3 給它加上 (be-) 理由 (Grund)｜Das Gericht begründete das Urteil ausführlich.｜法院詳細說明判決理由。
be+wert+en｜V｜wert｜評價、評估｜rate, assess｜3 給它定出 (be-) 價值 (Wert)｜Experten bewerten den Plan positiv.｜專家對這項計畫評價正面。
be+tracht+en｜V als +Akk｜tracht｜看待、視為；觀察｜regard, consider; look at｜2 朝著它 (be-) 留意 (trachten)。in Betracht ziehen「納入考慮」也是這個字｜Viele betrachten den Schritt als Fehler.｜許多人認為這一步是錯的。
be+klag+en｜V｜klag｜哀悼、抱怨；（死傷）須哀悼｜lament, deplore｜3 為它 (be-) 哀嘆 (klagen)｜Das Land beklagt Hunderte Todesopfer.｜該國有數百人罹難。
be+grenz+en｜V｜grenz｜限制（在範圍內）｜limit｜3 給它劃上 (be-) 界線 (Grenze)｜Die EU will die Preise begrenzen.｜歐盟要限制價格。
be+schränk+en｜V auf +Akk｜schrank｜限制、侷限｜limit, restrict｜3 給它圍上 (be-) 柵欄 (Schranke)｜Das Verbot beschränkt sich auf die Innenstadt.｜禁令只限於市中心。
be+straf+en｜V｜straf｜懲罰、處罰｜punish｜3 給它 (be-) 處罰 (Strafe)｜Verstöße werden streng bestraft.｜違規者嚴加懲處。
ver+künd+en｜V｜kund｜宣布、宣告（判決）｜announce, proclaim｜3 把消息 (Kunde) 傳出去 (ver-)。比 ankündigen 正式，是當場宣布｜Der Präsident verkündete das Ende der Kämpfe.｜總統宣布戰鬥結束。
er+ziel+en｜V｜ziel｜取得、達成（成果）｜achieve｜3 達到 (er-) 目標 (Ziel)｜Beide Seiten haben eine Einigung erzielt.｜雙方達成協議。
er+heb+en｜V｜heb｜提起（訴訟）；徵收；提高（聲音）｜file (a suit); levy; raise｜2 舉 (heben) 起來 (er-)。固定搭配：Anklage erheben 起訴、Steuern erheben 課稅｜Die Stadt erhebt eine neue Steuer.｜該市開徵一項新稅。
an|heb+en｜V｜heb｜調高、提高｜raise, increase｜3 往上抬 (heben)：數字、稅率、薪水｜Der Konzern will die Preise anheben.｜該集團打算漲價。
emp+fehl+en｜V +Dat｜fehl｜推薦、建議｜recommend｜1 中世紀的意思是「託付給人」→ 建議。和 fehlen「缺」無關｜Ärzte empfehlen eine Impfung.｜醫師建議接種疫苗。
unter+zeichn+en｜V｜zeichn｜簽署（正式文件）｜sign｜3 在下面 (unter) 畫上記號 (zeichnen)。比 unterschreiben 正式｜Die Staaten unterzeichneten ein Abkommen.｜各國簽署了協定。
an|pass+en｜V +Dat｜pass｜調整；（sich）適應｜adjust, adapt｜3 弄到貼上去 (an) 剛好合 (passen)｜Die Renten werden im Juli angepasst.｜年金將於七月調整。
aus|bau+en｜V｜bau｜擴建、擴大｜expand, extend｜3 往外 (aus) 蓋 (bauen)｜Das Land will die Windkraft ausbauen.｜該國要擴大風力發電。
auf|bau+en｜V｜bau｜建立、搭建｜build up, set up｜3 往上 (auf) 蓋 (bauen)｜Helfer bauten Zelte für die Flüchtlinge auf.｜救援人員為難民搭起帳篷。
streich+en｜V｜streich｜刪除、取消；塗抹｜cut, delete; paint｜2 用筆一劃 (streichen) → 劃掉｜Die Airline streicht Hunderte Flüge.｜航空公司取消數百個航班。
ge+währ+en｜V +Dat｜währ｜給予、准許（書面）｜grant｜1 和 wahr「真」同源：答應的事成真 → 給予｜Das Land gewährt den Flüchtlingen Schutz.｜該國給予難民庇護。
ver+weiger+n｜V +Dat｜weiger｜拒絕（給予、執行）｜refuse, deny｜2 sich weigern「不肯」加上 ver- → 不給、不做｜Der Zeuge verweigerte die Aussage.｜證人拒絕作證。
ein|leit+en｜V｜leit｜啟動（程序）｜initiate｜3 帶 (leiten) 進去 (ein) → 開始走程序｜Die Behörde hat ein Verfahren eingeleitet.｜主管機關已啟動程序。
aus|gleich+en｜V｜gleich｜彌補、平衡｜balance, compensate for｜3 弄到 (aus) 相等 (gleich)｜Der Staat will die höheren Kosten ausgleichen.｜國家要彌補增加的費用。
über+schreit+en｜V｜schreit｜超過、越過（界線）｜exceed, cross｜3 跨步 (schreiten) 越過去 (über)｜Die Zahl der Toten hat die Marke von 1000 überschritten.｜死亡人數已超過一千大關。
um+fass+en｜V｜fass｜包含、涵蓋｜comprise, include｜3 圍著 (um) 抓住 (fassen)｜Das Paket umfasst 65 Milliarden Euro.｜這套方案總額 650 億歐元。
vor|lieg+en｜V｜lieg｜（已）存在、在手上｜be available, exist｜3 躺 (liegen) 在面前 (vor)｜Belege liegen bislang nicht vor.｜目前尚無證據。
er+weis+en｜V sich als +Nom｜weis｜證明是、結果是｜prove (to be), turn out｜2 指 (weisen) 出來 (er-) → 事實顯示｜Der Verdacht erwies sich als falsch.｜這項懷疑證明是錯的。
zurück|geh+en｜V sein｜geh｜減少、下降；源自 (auf +Akk)｜decline; date back to｜3 走 (gehen) 回去 (zurück)｜Die Zahl der Neuinfektionen geht zurück.｜新增感染人數下降。
ver+doppel+n｜V｜doppel｜使加倍｜double｜3 變成 (ver-) 雙倍 (doppel)｜Der Umsatz hat sich verdoppelt.｜營業額翻倍了。
er+öffn+en｜V｜offen｜開幕、啟用；展開｜open, inaugurate｜3 打開 (öffnen) 出來 (er-)。Feuer eröffnen 是「開火」｜Der Minister eröffnete die Messe.｜部長為展覽開幕。
`,
  },
  {
    id: 'news-nouns2',
    area: 'news',
    title: '報導裡的抽象名詞（二）',
    native: 'Abstrakte Nomen II',
    note: '幾乎每一則報導都會用到兩三個。動詞認得的話，名詞只是多一個 -ung。',
    lines: `
Änder+ung｜f -en｜änder｜更動、修改｜change, amendment｜3 改變 (ändern) ＋ -ung｜Die Änderung tritt im Januar in Kraft.｜這項修正於一月生效。
Ver+änder+ung｜f -en｜änder｜變化｜change｜3 變成 (ver-) 不同 (ander-) 的樣子｜Die Veränderungen sind deutlich spürbar.｜變化明顯感受得到。
Be+ding+ung｜f -en｜ding｜條件｜condition｜2 dingen 古義「談條件」→ 談好的事｜Beide Seiten stellen Bedingungen.｜雙方都開出條件。
Regel+ung｜f -en｜regel｜規定、規範方式｜regulation, arrangement｜3 定出規則 (Regel) 的結果｜Die neue Regelung gilt ab sofort.｜新規定即刻生效。
Unter+such+ung｜f -en｜such｜調查；檢查｜investigation; examination｜3 到底下 (unter) 去找 (suchen)｜Die Untersuchung dauert noch an.｜調查仍在進行。
An+kündig+ung｜f -en｜kund｜宣布、預告｜announcement｜3 ankündigen「宣布」＋ -ung｜Die Ankündigung kam überraschend.｜這項宣布出人意料。
Er+klär+ung｜f -en｜klar｜聲明；解釋｜statement; explanation｜3 弄到 (er-) 清楚 (klar)｜Das Ministerium veröffentlichte eine Erklärung.｜該部發布了聲明。
Mit+teil+ung｜f -en｜teil｜通知、公告｜notification, announcement｜3 把消息分 (teilen) 給大家 (mit)｜Das geht aus einer Mitteilung der Polizei hervor.｜這是警方公告的內容。
Ein+schätz+ung｜f -en｜schätz｜評估、判斷｜assessment｜3 估 (schätzen) 進某個等級 (ein)｜Nach Einschätzung von Experten steigen die Preise weiter.｜依專家評估，物價會繼續上漲。
Schätz+ung｜f -en｜schätz｜估計｜estimate｜3 估 (schätzen) ＋ -ung｜Nach Schätzungen leben dort 5000 Menschen.｜據估計，那裡住著五千人。
Be+gründ+ung｜f -en｜grund｜理由（的說明）｜justification, reasoning｜3 begründen「說明理由」＋ -ung｜Eine Begründung nannte die Firma nicht.｜該公司沒有說明理由。
Be+haupt+ung｜f -en｜haupt｜說法、（未經證實的）主張｜claim, assertion｜2 behaupten「聲稱」＋ -ung｜Für diese Behauptung gibt es keine Belege.｜這個說法沒有證據。
Er+wart+ung｜f -en｜wart｜期待、預期｜expectation｜3 等 (warten) 著它來 (er-)｜Das Ergebnis liegt über den Erwartungen.｜結果優於預期。
Be+fürcht+ung｜f -en｜furcht｜擔憂｜fear, concern｜3 對某事 (be-) 感到害怕 (Furcht)｜Die Befürchtungen haben sich nicht bestätigt.｜這些擔憂並未成真。
Halt+ung｜f -en｜halt｜立場、態度；姿勢｜stance, attitude; posture｜3 守住 (halten) 的樣子 → 立場｜Die Regierung bleibt bei ihrer Haltung.｜政府維持原來的立場。
Emp+fehl+ung｜f -en｜fehl｜建議、推薦｜recommendation｜2 empfehlen「建議」＋ -ung｜Die Kommission folgt der Empfehlung.｜委員會採納這項建議。
Ver+pflicht+ung｜f -en｜pflicht｜義務、承諾｜obligation, commitment｜3 verpflichten「使有義務」＋ -ung｜Das Land hält seine Verpflichtungen nicht ein.｜該國沒有履行義務。
Er+höh+ung｜f -en｜hoch｜提高、調漲｜increase, raise｜3 erhöhen「調高」＋ -ung｜Die Erhöhung der Steuern ist umstritten.｜增稅有爭議。
Ver+besser+ung｜f -en｜besser｜改善｜improvement｜3 變得 (ver-) 更好 (besser)｜Die Beschäftigten fordern Verbesserungen.｜員工要求改善。
Ver+länger+ung｜f -en｜lang｜延長｜extension｜3 變得 (ver-) 更長 (länger)｜Die Verlängerung der Frist wurde abgelehnt.｜延長期限的請求遭到拒絕。
Be+kämpf+ung｜f ohne｜kämpf｜打擊、防治｜fight against, control｜3 對它 (be-) 作戰 (kämpfen)｜Die Bekämpfung der Armut hat Vorrang.｜對抗貧窮是優先事項。
Zer+stör+ung｜f -en｜stör｜破壞、摧毀｜destruction｜3 干擾 (stören) 到碎掉 (zer-)｜Das Beben richtete große Zerstörungen an.｜地震造成嚴重破壞。
Ver+letz+ung=Verletz+ung｜f -en｜verletz｜受傷；違反、侵犯｜injury; violation｜2 verletzen「傷害」＋ -ung；傷到規則就是「違反」｜Er starb an seinen schweren Verletzungen.｜他因重傷不治。
Droh+ung｜f -en｜droh｜威脅（的話）｜threat｜3 威脅 (drohen) ＋ -ung｜Die Politikerin erhält täglich Drohungen.｜這位政治人物每天都收到威脅。
Auf+klär+ung｜f ohne｜klar｜查明、釐清；（資訊）宣導｜clarification; public education｜3 把事情弄 (auf) 清楚 (klar)｜Die Familie fordert eine Aufklärung des Falls.｜家屬要求查明案情。
Ein+richt+ung｜f -en｜richt｜機構、設施；家具擺設｜institution, facility; furnishings｜2 安置 (einrichten) 好的東西 → 設施、機構｜Viele soziale Einrichtungen brauchen Personal.｜許多社福機構需要人手。
Grund+lage｜f -n｜leg｜基礎、依據｜basis, foundation｜3 放 (legen – Lage) 在最底 (Grund) 的東西｜Dafür fehlt die rechtliche Grundlage.｜這件事缺乏法律依據。
Nieder+lage｜f -n｜leg｜失敗、落敗｜defeat｜3 被放倒 (legen) 在下面 (nieder)｜Die Partei erlitt eine schwere Niederlage.｜該黨慘敗。
Ver+hält+nis｜n -se｜halt｜關係；比例；（複數）情況｜relationship; ratio｜2 彼此怎麼對待 (sich verhalten)｜Das Verhältnis zwischen den Ländern ist angespannt.｜兩國關係緊張。
Er+eig+nis｜n -se｜eign｜事件｜event｜1 古字 eräugen「出現在眼前 (Auge)」→ 發生的事｜Die Ereignisse der Nacht werden untersucht.｜當晚的事件正在調查。
Um+fang｜m ¨-e｜fang｜範圍、規模｜extent, scope｜3 圍一圈 (um) 抓得住 (fangen) 的大小｜Der Umfang der Schäden ist noch unklar.｜損害規模尚不清楚。
Aus+maß｜n -e｜maß｜程度、規模（多指壞事）｜extent, scale｜3 量 (Maß) 出來 (aus) 的大小｜Das Ausmaß der Katastrophe ist gewaltig.｜災難規模極大。
Aus+bau｜m ohne｜bau｜擴建、擴大發展｜expansion｜3 往外 (aus) 蓋 (Bau)｜Der Ausbau der Windkraft kommt nur langsam voran.｜風電擴建進展緩慢。
Wieder+auf+bau｜m ohne｜bau｜重建｜reconstruction｜3 再一次 (wieder) 蓋起來 (Aufbau)｜Der Wiederaufbau wird Jahre dauern.｜重建需要好幾年。
Vor+teil｜m -e｜teil｜優點、好處｜advantage｜3 先 (vor) 拿到的那一份 (Teil)｜Beide Länder haben Vorteile von dem Abkommen.｜兩國都從這項協定獲益。
Be+darf｜m ohne an +Dat｜dürf｜需求｜need, demand｜2 需要 (bedürfen – bedarf) 的量｜Der Bedarf an Wohnungen ist groß.｜住宅需求很大。
Ver+lauf｜m ¨-e｜lauf｜過程、進展｜course, progress｜3 一路跑 (laufen) 下去的樣子｜Im Verlauf der Woche wird es wärmer.｜這星期會逐漸回暖。
Ver+bot｜n -e｜biet｜禁止、禁令｜ban, prohibition｜2 verbieten「禁止」的名詞；bieten – bot｜Das Verbot gilt für alle Fahrzeuge.｜禁令適用於所有車輛。
Ein+druck｜m ¨-e｜druck｜印象｜impression｜3 壓 (Druck) 進 (ein) 腦子裡的痕跡｜Der Zeuge machte einen nervösen Eindruck.｜證人看起來很緊張。
Unter+schied｜m -e｜scheid｜差別｜difference｜3 分開 (scheiden – schied) 的地方｜Die Unterschiede zwischen Ost und West bleiben groß.｜東西部的差距仍然很大。
Be+denken｜n -｜denk｜疑慮、顧慮｜concerns, reservations｜3 對它 (be-) 想 (denken) 個不停｜Datenschützer haben Bedenken.｜資料保護人士有疑慮。
Vor+haben｜n -｜hab｜計畫、打算做的事｜plan, project｜3 擺在前面 (vor) 要做的 (haben)｜Das Vorhaben stößt auf Kritik.｜這項計畫招來批評。
Aus+tritt｜m -e｜tret｜退出、脫離（組織）；外洩｜withdrawal, exit; leak｜3 踏 (treten – Tritt) 出去 (aus)｜Der Austritt aus der EU hatte Folgen.｜脫離歐盟帶來了後果。
Auf+ruf｜m -e｜ruf｜呼籲、號召｜appeal, call｜3 喊 (rufen) 大家起來 (auf)｜Tausende folgten dem Aufruf der Gewerkschaft.｜數千人響應工會號召。
An+lass｜m ¨-e｜lass｜緣由、契機、場合｜occasion, reason｜2 讓事情 (lassen) 開始 (an) 的東西｜Es gibt keinen Anlass zur Panik.｜沒有理由恐慌。
An+reiz｜m -e｜reiz｜誘因、獎勵｜incentive｜3 朝某個方向 (an) 刺激 (reizen)｜Der Staat will Anreize für Investitionen schaffen.｜國家要為投資創造誘因。
An+satz｜m ¨-e｜setz｜作法、切入點；開端｜approach｜3 放 (setzen – Satz) 上去 (an) 的地方｜Der neue Ansatz soll schneller wirken.｜新作法應該會更快見效。
Rück+kehr｜f ohne｜kehr｜返回、回歸｜return｜3 轉 (kehren) 回來 (zurück)｜Viele Flüchtlinge hoffen auf eine Rückkehr.｜許多難民盼望返鄉。
Nach+folg+er｜m -｜folg｜繼任者｜successor｜3 跟 (folgen) 在後面 (nach) 的人｜Sein Nachfolger übernimmt das Amt im Mai.｜繼任者將於五月上任。
Vor+gäng+er｜m -｜geh｜前任｜predecessor｜3 走 (gehen – Gang) 在前面 (vor) 的人｜Sie kritisierte die Politik ihres Vorgängers.｜她批評前任的政策。
An+häng+er｜m -｜häng｜支持者；拖車；項鍊墜子｜supporter; trailer; pendant｜3 掛 (hängen) 在旁邊 (an) 的人或物｜Seine Anhänger protestierten vor dem Parlament.｜他的支持者在國會前抗議。
An+ge+hör+ig+er｜m Angehörige｜hör｜家屬；成員｜relative; member｜3 屬於 (gehören) 你這邊 (an) 的人。照形容詞變化｜Die Angehörigen der Opfer wurden informiert.｜已通知罹難者家屬。
Mit+glied+schaft｜f -en｜glied｜會員身分、成員資格｜membership｜3 Mitglied「一起 (mit) 的一節 (Glied)」＋ -schaft｜Das Land strebt eine Mitgliedschaft in der NATO an.｜該國爭取加入北約。
An+ge+leg+en+heit｜f -en｜leg｜事務、事情（正式）｜matter, affair｜2 擺 (legen) 在你面前 (an) 要處理的事｜Das ist eine interne Angelegenheit.｜這是內部事務。
Um+welt｜f ohne｜welt｜環境｜environment｜3 周圍 (um) 的世界 (Welt)｜Die Abgase schaden der Umwelt.｜廢氣危害環境。
`,
  },
  {
    id: 'news-adj',
    area: 'news',
    title: '形容詞與副詞：程度、時間、性質',
    native: 'Adjektive und Adverbien',
    note: '這些字決定句子的分寸：「暫時」「長期」「全國」「出人意料」。多半是名詞或動詞加 -lich、-ig、-bar。',
    lines: `
kürz+lich｜Adv｜kurz｜最近、不久前｜recently｜3 短 (kurz) 時間之前｜Das Gesetz wurde erst kürzlich verabschiedet.｜這項法律最近才通過。
lang+frist+ig｜A｜frist｜長期的｜long-term｜3 期限 (Frist) 長 (lang) 的｜Langfristig sollen die Preise sinken.｜長期來看，價格應該會下降。
kurz+frist+ig｜A｜frist｜短期的、臨時的｜short-term, at short notice｜3 期限 (Frist) 短 (kurz) 的｜Das Konzert wurde kurzfristig abgesagt.｜音樂會臨時取消。
vor+erst｜Adv｜erst｜暫時、目前先｜for now, for the time being｜3 在 (vor) 第一步 (erst) → 先這樣｜Die Schulen bleiben vorerst geschlossen.｜學校暫時繼續停課。
dauer+haft｜A｜dauer｜持久的、長期的｜permanent, lasting｜3 帶有 (-haft) 持續 (Dauer) 性質｜Die Lage hat sich nicht dauerhaft verbessert.｜情況並未持久改善。
zeit+weise｜Adv｜zeit｜一度、有時｜at times, temporarily｜3 以一段時間 (Zeit) 的方式 (-weise)｜Die Autobahn war zeitweise gesperrt.｜高速公路一度封閉。
jahre+lang｜A｜jahr｜長達數年的｜for years｜3 好幾年 (Jahre) 長 (lang)｜Die Verhandlungen dauerten jahrelang.｜談判持續了好幾年。
der+weil｜Adv｜weil｜與此同時｜meanwhile｜2 在這 (der) 一段時間 (Weile) 裡｜Die Opposition fordert derweil Neuwahlen.｜與此同時，反對黨要求重新選舉。
ur+sprüng+lich｜A｜spring｜原本的、最初的｜original｜3 最初 (ur-) 跳 (springen – Sprung) 出來的｜Ursprünglich sollte der Bau zwei Jahre dauern.｜工程原本預計兩年。
staat+lich｜A｜staat｜國家的、公立的｜state, governmental｜3 國家 (Staat) ＋ -lich｜Die Firma erhält staatliche Hilfen.｜該公司獲得國家補助。
ge+setz+lich｜A｜setz｜法定的、法律上的｜legal, statutory｜3 法律 (Gesetz) ＋ -lich｜Der gesetzliche Mindestlohn steigt.｜法定最低工資調漲。
recht+lich｜A｜recht｜法律上的｜legal｜3 法 (Recht) ＋ -lich｜Die rechtliche Lage ist kompliziert.｜法律狀況很複雜。
bund+es+weit｜A｜bund｜全國（德國）的｜nationwide｜3 聯邦 (Bund) 那麼廣 (weit)｜Bundesweit demonstrierten Zehntausende.｜全國有數萬人示威。
hier+zu+lande｜Adv｜land｜在我國、在這裡｜in this country｜3 在這裡 (hier) 這塊土地 (Land) 上｜Hierzulande ist das Verfahren verboten.｜這種作法在我國是禁止的。
mög+lich+er+weise｜Adv｜möglich｜可能｜possibly｜3 以可能 (möglich) 的方式 (-weise)｜Möglicherweise gibt es weitere Opfer.｜可能還有其他罹難者。
wo+mög+lich｜Adv｜möglich｜說不定、搞不好｜possibly, perhaps even｜3 在什麼地方 (wo) 是可能的 (möglich)｜Die Täter sind womöglich noch in der Stadt.｜嫌犯說不定還在城裡。
ver+meint+lich｜A｜mein｜（誤）以為的、所謂的｜supposed｜2 以為 (meinen) 的，但其實不是 (ver-)。和 mutmaßlich「疑似」不同：這個字表示已知是錯的｜Der vermeintliche Polizist war ein Betrüger.｜那個所謂的警察其實是詐騙犯。
un+wahr+schein+lich｜A｜wahr｜不太可能的｜unlikely｜3 不 (un-) 像 (scheinen) 是真的 (wahr)｜Eine schnelle Lösung ist unwahrscheinlich.｜不太可能很快解決。
un+klar｜A｜klar｜不清楚的、不明的｜unclear｜3 不 (un-) 清楚 (klar)｜Die Ursache ist bislang unklar.｜原因至今不明。
ein+deut+ig｜A｜deut｜明確的｜clear, unambiguous｜3 只有一種 (ein) 解釋 (deuten)｜Das Ergebnis ist eindeutig.｜結果很明確。
un+mittel+bar｜A｜mittel｜直接的、緊接的｜immediate, direct｜3 沒有 (un-) 中間物 (Mittel)｜Es besteht keine unmittelbare Gefahr.｜沒有立即的危險。
aus+reich+end｜A｜reich｜足夠的｜sufficient｜3 夠得到 (reichen) 底 (aus)｜Es gibt nicht ausreichend Medikamente.｜藥品不足。
er+forder+lich｜A｜forder｜必要的、所需的｜necessary, required｜3 事情要求 (erfordern) 的｜Für das Gesetz ist eine Mehrheit erforderlich.｜這項法律需要多數同意。
ent+scheid+end｜A｜scheid｜關鍵的、決定性的｜decisive, crucial｜3 正在決定 (entscheiden) 的 → 決定勝負的｜Die nächsten Wochen sind entscheidend.｜接下來幾週是關鍵。
grund+leg+end｜A｜leg｜根本的、基礎的｜fundamental｜3 打 (legen) 地基 (Grund) 的｜Das System braucht grundlegende Reformen.｜這套制度需要根本改革。
ent+sprech+end｜A｜sprech｜相應的、對應的｜corresponding, appropriate｜2 entsprechen「符合」：互相對得上話 (sprechen)｜Ein entsprechender Antrag wurde abgelehnt.｜相關提案遭到否決。
über+rasch+end｜A｜rasch｜出人意料的｜surprising｜2 überraschen：快 (rasch) 到越過你 (über) → 措手不及｜Der Rücktritt kam überraschend.｜這次請辭出人意料。
be+troff+en｜A von +Dat｜treff｜受影響的；難過的｜affected; upset｜3 被打中 (treffen – getroffen) 的｜Besonders betroffen ist der Süden des Landes.｜受影響最大的是該國南部。
stell+ver+tret+end｜A｜tret｜副的、代理的｜deputy, acting｜3 站 (treten) 在別人位置 (Stelle) 上的｜Der stellvertretende Ministerpräsident äußerte sich nicht.｜副總理未表態。
frei+will+ig｜A｜will｜自願的｜voluntary｜3 自由 (frei) 意願 (Wille) 的｜Die Teilnahme ist freiwillig.｜參加與否自由決定。
gegen+seit+ig｜A｜seit｜互相的｜mutual｜3 對面 (gegen) 那一邊 (Seite) 也一樣｜Beide Länder werfen sich gegenseitig Angriffe vor.｜兩國互相指控對方攻擊。
an+ge+mess+en｜A｜mess｜適當的、合理的｜appropriate, reasonable｜3 量過 (messen – gemessen) 剛好的｜Die Strafe ist angemessen.｜這個刑罰是適當的。
zu+ver+sicht+lich｜A｜seh｜有信心的、樂觀的｜confident, optimistic｜2 看 (sehen – Sicht) 著前方放心：Zuversicht「信心」＋ -lich｜Die Kanzlerin zeigte sich zuversichtlich.｜總理表示有信心。
vor+sicht+ig｜A｜seh｜小心的、謹慎的｜careful, cautious｜3 往前 (vor) 看 (Sicht) 的｜Experten sind vorsichtig optimistisch.｜專家審慎樂觀。
ver+füg+bar｜A｜füg｜可用的、可取得的｜available｜3 可以 (-bar) 支配 (verfügen) 的｜Der Impfstoff ist ab Montag verfügbar.｜疫苗從星期一起可以施打。
ab+seh+bar｜A｜seh｜可以預見的｜foreseeable｜3 看 (sehen) 得到 (-bar) 盡頭 (ab)｜Ein Ende des Streiks ist nicht absehbar.｜罷工何時結束還看不出來。
durch+schnitt+lich｜A｜schneid｜平均的；普通的｜average｜3 從中間切過去 (durch – Schnitt) 的值｜Die Mieten stiegen durchschnittlich um fünf Prozent.｜房租平均上漲百分之五。
ein+heit+lich｜A｜ein｜統一的、一致的｜uniform, standardized｜3 一個 (ein) 整體 (-heit) 的｜Die Länder wollen einheitliche Regeln.｜各邦要統一的規定。
schrift+lich｜A｜schreib｜書面的｜written, in writing｜3 文字 (Schrift ← schreiben) 的｜Der Minister antwortete schriftlich.｜部長以書面答覆。
letzt+lich｜Adv｜letzt｜終究、說到底｜ultimately｜3 最後 (letzt-) 來看｜Letztlich entscheidet das Parlament.｜最終由國會決定。
ohne+hin｜Adv｜ohne｜反正、本來就｜anyway｜2 沒有 (ohne) 這個也一樣走過去 (hin) → 本來就｜Die ohnehin angespannte Lage verschärft sich.｜本來就緊張的局勢更加惡化。
nahe+zu｜Adv｜nah｜幾乎、將近｜almost, nearly｜3 靠近 (nahe) 到 (zu) 那個數｜Nahezu alle Abgeordneten stimmten zu.｜幾乎所有議員都贊成。
`,
  },
];
