/**
 * Example sentences for the words of the other lists, which have none of their own: the word's key (`wordId`),
 * the sentence, its translation. News and work words have theirs in news.ts, news2.ts and work.ts; words with a
 * preposition take the one of topics/verbPrep.ts.
 */
const LINES = `
V:denken｜Er denkt oft an seine Zeit im Ausland.｜他常想起在國外的日子。
V:be+antworten｜Der Minister wollte die Fragen der Journalisten nicht beantworten.｜部長不願回答記者的問題。
V:be+wohnen｜Rund achtzig Familien bewohnen das neue Hochhaus am Stadtrand.｜大約八十戶人家住在市郊那棟新大樓裡。
V:be+kämpfen｜Die Regierung will die Inflation mit höheren Zinsen bekämpfen.｜政府想用升息來對抗通膨。
V:be+treten｜Unbefugte dürfen die Baustelle nicht betreten.｜未經許可的人不得進入工地。
V:be+gegnen｜Auf der Messe bin ich zufällig meinem früheren Chef begegnet.｜我在展覽會上碰巧遇到以前的主管。
V:be+freien｜Die Polizei konnte alle Geiseln unverletzt befreien.｜警方把所有人質平安救了出來。
V:be+waffnen｜Das Land bewaffnet seine Küstenwache mit modernen Raketen.｜該國為海岸防衛隊配備現代化飛彈。
V:be+wässern｜Wegen der Dürre müssen die Bauern ihre Felder täglich bewässern.｜因為乾旱，農民每天都得灌溉田地。
V:be+ruhigen｜Die Zentralbank versucht, die nervösen Märkte zu beruhigen.｜央行試著安撫緊張的市場。
V:er+kämpfen｜Die Gewerkschaft hat kürzere Arbeitszeiten erkämpft.｜工會爭取到更短的工時。
V:er+arbeiten｜Eine Arbeitsgruppe soll bis Mai ein neues Konzept erarbeiten.｜一個工作小組要在五月前擬出新方案。
V:er+rechnen｜Das Programm errechnet automatisch die monatlichen Kosten.｜這個程式會自動算出每月的費用。
V:er+raten｜Niemand konnte erraten, wer der Nachfolger wird.｜沒有人猜得出誰會接任。
V:er+finden｜Wer hat eigentlich den Buchdruck erfunden?｜印刷術究竟是誰發明的？
V:er+röten｜Bei dem unerwarteten Lob errötete die junge Kollegin.｜那位年輕同事突然被稱讚，臉都紅了。
V:er+kranken｜Viele Reisende sind nach dem Flug an Grippe erkrankt.｜很多旅客搭機後得了流感。
V:er+wachen｜Nach drei Tagen erwachte der Patient aus dem Koma.｜三天後病人從昏迷中醒來。
V:er+müden｜Lange Videokonferenzen ermüden mich mehr als normale Besprechungen.｜長時間的視訊會議比一般開會更讓我疲倦。
V:er+blinden｜Ohne Behandlung können Patienten mit dieser Krankheit erblinden.｜得了這種病的人若不治療，可能會失明。
V:er+schießen｜Der Täter wurde bei dem Einsatz von der Polizei erschossen.｜嫌犯在警方行動中遭到擊斃。
V:er+trinken｜Im Mittelmeer sind wieder Dutzende Flüchtlinge ertrunken.｜地中海又有數十名難民溺斃。
V:er+schlagen｜Ein umstürzender Baum hat zwei Spaziergänger erschlagen.｜一棵倒下的樹砸死了兩名散步的人。
V:er+frieren｜In der kalten Nacht sind zwei Obdachlose erfroren.｜在那個寒冷的夜裡有兩名街友凍死。
V:er+sticken｜Mehrere Bewohner drohten im dichten Rauch zu ersticken.｜好幾名住戶差點在濃煙中窒息。
V:sich ver+laufen｜In der Altstadt habe ich mich trotz Handykarte verlaufen.｜我在老城區看著手機地圖還是迷路了。
V:sich ver+rechnen｜Das Ministerium hat sich um mehrere Milliarden Euro verrechnet.｜該部會算錯了，差了好幾十億歐元。
V:sich ver+schreiben｜Ich habe mich verschrieben, die Rechnung ist vom dritten Mai.｜我寫錯了，那張帳單是五月三日的。
V:sich ver+sprechen｜Die Moderatorin hat sich in der Livesendung mehrmals versprochen.｜主持人在直播節目裡說錯了好幾次話。
V:sich ver+hören｜Entschuldigung, ich glaube, ich habe mich verhört.｜不好意思，我想我聽錯了。
V:sich ver+wählen｜Tut mir leid, da habe ich mich wohl verwählt.｜抱歉，我大概撥錯號碼了。
V:ver+brauchen｜Rechenzentren verbrauchen immer mehr Strom.｜資料中心消耗的電力越來越多。
V:ver+hungern｜In dem Kriegsgebiet drohen Tausende Menschen zu verhungern.｜那個戰區有數千人可能餓死。
V:ver+dursten｜Ohne Regen verdursten in der Region viele Tiere.｜那個地區不下雨，許多動物會渴死。
V:ver+blühen｜Die Kirschbäume verblühen in diesem Jahr besonders früh.｜今年櫻花謝得特別早。
V:ver+schwenden｜Jeder Haushalt verschwendet im Jahr viele Kilo Lebensmittel.｜每個家庭一年浪費好多公斤的食物。
V:ver+bessern｜Die beiden Länder wollen ihre Beziehungen verbessern.｜這兩個國家想改善關係。
V:ver+größern｜Der Konzern vergrößert sein Werk in Leipzig.｜這家集團要擴建萊比錫的工廠。
V:ver+kürzen｜Die neue Strecke verkürzt die Fahrzeit um eine halbe Stunde.｜新路線把車程縮短了半小時。
V:ver+einfachen｜Ein einziges Formular soll den Antrag deutlich vereinfachen.｜只用一張表格，應該能讓申請簡單很多。
V:ver+längern｜Können wir die Frist um eine Woche verlängern?｜我們可以把期限延長一週嗎？
V:ver+kaufen｜Der Hersteller hat im letzten Jahr weniger Autos verkauft.｜那家車廠去年賣出的車子變少了。
V:ver+mieten｜Sie vermietet ihre Wohnung während der Messe an Gäste.｜展覽期間她把公寓租給訪客。
V:ver+leihen｜Die Bank verleiht Geld nur gegen Sicherheiten.｜銀行只有在有擔保時才借錢。
V:ver+erben｜Er hat sein gesamtes Vermögen einer Stiftung vererbt.｜他把全部財產遺贈給一個基金會。
V:ver+schließen｜Bitte verschließen Sie den Raum, wenn Sie als Letzter gehen.｜最後離開的人請把房間鎖好。
V:ver+decken｜Ein großes Plakat verdeckt die Sicht auf die Kreuzung.｜一張大海報擋住了看路口的視線。
V:ver+packen｜Die Ware wird im Lager verpackt und sofort verschickt.｜貨品在倉庫包裝好就立刻寄出。
V:ver+riegeln｜Vor dem Sturm verriegelten die Bewohner Türen und Fenster.｜暴風雨來臨前，居民把門窗都閂緊。
V:ver+schlüsseln｜Vertrauliche Daten müssen vor dem Versand verschlüsselt werden.｜機密資料寄出前必須加密。
V:ent+fernen｜Die Plattform hat den Beitrag nach wenigen Stunden entfernt.｜平臺幾小時後就把那則貼文移除了。
V:ent+decken｜Forscher haben einen neuen Planeten entdeckt.｜研究人員發現了一顆新行星。
V:ent+kommen｜Der Verdächtige ist der Polizei knapp entkommen.｜那名嫌犯驚險逃過了警方。
V:ent+waffnen｜Die Beamten konnten den Angreifer schnell entwaffnen.｜警員很快就奪下攻擊者的武器。
V:ent+täuschen｜Das Ergebnis der Verhandlungen hat viele Beobachter enttäuscht.｜談判結果讓許多觀察家失望。
V:ent+sorgen｜Alte Batterien darf man nicht im Hausmüll entsorgen.｜舊電池不能丟進家用垃圾。
V:ent+stehen｜In der Region sollen tausend neue Arbeitsplätze entstehen.｜那個地區預計會產生一千個新的工作機會。
V:ent+flammen｜Das Urteil hat die Debatte über das Asylrecht neu entflammt.｜這項判決重新點燃了庇護權的爭論。
V:ent+brennen｜Um das Erbe ist ein heftiger Streit entbrannt.｜為了遺產爆發了激烈的爭執。
V:ent+zünden｜Zum Gedenken an die Opfer entzündeten viele Menschen Kerzen.｜許多人點起蠟燭悼念罹難者。
V:ent+wickeln｜Das Unternehmen entwickelt Software für Krankenhäuser.｜這家公司開發醫院用的軟體。
V:zer+brechen｜Beim Umzug ist ein teurer Spiegel zerbrochen.｜搬家時打破了一面昂貴的鏡子。
V:zer+reißen｜Wütend zerriss er den Vertrag vor laufender Kamera.｜他氣得在鏡頭前把合約撕碎。
V:zer+legen｜Der Techniker musste die ganze Maschine zerlegen.｜技師得把整臺機器拆開。
V:zer+schneiden｜Sie zerschneidet abgelaufene Bankkarten, bevor sie sie wegwirft.｜她會先把過期的金融卡剪碎再丟。
V:miss+ver+stehen｜Ihre Aussage wurde in den Medien völlig missverstanden.｜她的發言在媒體上完全被誤解了。
V:miss+trauen｜Viele Wähler misstrauen den großen Parteien.｜許多選民不信任大黨。
V:miss+brauchen｜Der Beamte soll seine Macht missbraucht haben.｜據說那名官員濫用了職權。
V:miss+lingen｜Der erste Versuch ist leider misslungen.｜可惜第一次嘗試失敗了。
V:miss+achten｜Wer die Regeln missachtet, muss mit einer Strafe rechnen.｜無視規定的人要有受罰的心理準備。
V:ge+hören｜Das Grundstück gehört seit Jahren der Stadt.｜那塊土地多年來都屬於市政府。
V:ge+fallen｜Der neue Entwurf gefällt den Kunden sehr gut.｜客戶很喜歡新的設計稿。
V:ver+kennen｜Viele haben den Ernst der Lage zu lange verkannt.｜許多人太久沒看清情況有多嚴重。
V:er+ziehen｜Sie erzieht ihre zwei Kinder allein.｜她獨自養育兩個孩子。
V:ver+ziehen｜Die Großeltern verziehen den Kleinen mit zu vielen Geschenken.｜祖父母送太多禮物，把小孫子寵壞了。
V:ver+bluten｜Ohne schnelle Hilfe wäre der Verletzte verblutet.｜要不是救援來得快，那名傷者早就失血過多死了。
V:antworten｜Das Amt hat auf meine Anfrage noch nicht geantwortet.｜那個機關還沒回覆我的詢問。
V:wohnen｜Immer mehr junge Leute wohnen in einer Wohngemeinschaft.｜越來越多年輕人住在合租公寓。
V:kämpfen｜Die Feuerwehr kämpft seit Tagen gegen die Waldbrände.｜消防隊連日來和森林大火搏鬥。
V:sprechen｜Der Kanzler sprach mit Reportern über die Reform.｜總理和記者談到這項改革。
V:ent+riegeln｜Nur der Hausmeister kann das Tor entriegeln.｜只有管理員能打開大門的門閂。
V:ent+schlüsseln｜Die Ermittler konnten die Nachrichten der Bande entschlüsseln.｜調查人員成功破解了那幫人的訊息。
V:ent+packen｜Zu Hause entpackte sie sofort den neuen Laptop.｜她一回家就立刻拆開新筆電。
V:an|kommen｜Der Zug kommt voraussichtlich mit zehn Minuten Verspätung an.｜火車預計晚十分鐘抵達。
V:an|fassen｜Bitte fassen Sie die Ausstellungsstücke nicht an.｜請勿觸摸展品。
V:an|ziehen｜Zieh dir eine warme Jacke an, draußen ist es eisig.｜穿件保暖的外套，外面冷死了。
V:an|machen｜Mach bitte das Licht an, es ist schon dunkel.｜請把燈打開，天已經黑了。
V:an|schalten｜Er schaltet morgens zuerst den Computer an.｜他早上第一件事就是打開電腦。
V:an|laufen｜Die Produktion läuft nach der Pause langsam wieder an.｜停工之後，生產慢慢重新啟動。
V:an|melden｜Man muss seinen neuen Wohnsitz beim Bürgeramt anmelden.｜新的住處要到市民服務處登記。
V:an|sprechen｜In der Sitzung hat niemand das Problem angesprochen.｜會議上沒有人提到這個問題。
V:an|bieten｜Die Firma bietet ihren Mitarbeitern kostenlose Sprachkurse an.｜公司提供員工免費的語言課程。
V:auf|stehen｜Unter der Woche stehe ich um sechs Uhr auf.｜平日我六點起床。
V:auf|steigen｜Sie ist in nur drei Jahren zur Abteilungsleiterin aufgestiegen.｜她只花三年就升上部門主管。
V:auf|machen｜Kannst du bitte kurz das Fenster aufmachen?｜可以請你開一下窗戶嗎？
V:auf|schließen｜Der Hausmeister schließt das Büro um sieben Uhr auf.｜管理員七點打開辦公室的門鎖。
V:auf|fallen｜Der Fehler ist erst bei der letzten Kontrolle aufgefallen.｜這個錯誤到最後一次檢查才被注意到。
V:auf|tauchen｜Plötzlich tauchten im Netz geheime Dokumente auf.｜網路上突然出現了機密文件。
V:auf|treten｜Die Band tritt am Samstag vor zwanzigtausend Fans auf.｜樂團星期六要在兩萬名歌迷面前登臺。
V:auf|geben｜Nach zwei Jahren gab der Gründer das Projekt auf.｜兩年後創辦人放棄了這個計畫。
V:auf|essen｜Wer hat den ganzen Kuchen aufgegessen?｜是誰把整個蛋糕吃光了？
V:aus|steigen｜An der nächsten Haltestelle müssen wir aussteigen.｜我們要在下一站下車。
V:aus|wandern｜Viele Fachkräfte wandern wegen der niedrigen Löhne aus.｜許多專業人才因為薪資低而移民國外。
V:aus|trinken｜Trink deinen Tee aus, wir müssen los.｜把茶喝完，我們得走了。
V:aus|sterben｜Ohne Schutz könnte diese Tierart bald aussterben.｜如果不保護，這個物種可能很快就滅絕。
V:aus|arbeiten｜Das Team arbeitet gerade einen genauen Zeitplan aus.｜團隊正在擬定詳細的時程表。
V:aus|suchen｜Du kannst dir ein Geschenk aussuchen.｜你可以挑一個禮物。
V:aus|wählen｜Aus hundert Bewerbungen wählte die Jury fünf aus.｜評審從一百份申請中選出五份。
V:aus|machen｜Vergiss nicht, vor dem Schlafen das Licht auszumachen.｜睡前別忘了關燈。
V:aus|schalten｜Bitte schalten Sie während der Sitzung Ihre Handys aus.｜開會時請把手機關機。
V:ab|fahren｜Der letzte Bus fährt um Mitternacht ab.｜末班公車午夜發車。
V:ab|fliegen｜Wegen des Streiks konnte unsere Maschine nicht abfliegen.｜因為罷工，我們的飛機無法起飛。
V:ab|holen｜Ich hole die Gäste um neun vom Bahnhof ab.｜我九點去火車站接客人。
V:ab|bauen｜Der Autobauer will weltweit Tausende Stellen abbauen.｜那家車廠要在全球裁減數千個職位。
V:ab|brechen｜Die Gespräche wurden ohne Ergebnis abgebrochen.｜會談沒有結果就中斷了。
V:ab|schalten｜Deutschland hat seine letzten Atomkraftwerke abgeschaltet.｜德國關閉了最後幾座核電廠。
V:ein|steigen｜Bitte schnell einsteigen, die Türen schließen gleich!｜請盡快上車，車門馬上要關了！
V:ein|treten｜Bitte treten Sie ein und nehmen Sie Platz.｜請進，請坐。
V:ein|laden｜Der Präsident hat seine Amtskollegen zu einem Gipfel eingeladen.｜總統邀請各國元首參加高峰會。
V:sich ein|leben｜Nach einem Jahr hat sie sich in Hamburg gut eingelebt.｜一年後她在漢堡已經適應得很好。
V:sich ein|arbeiten｜Neue Mitarbeiter brauchen Zeit, um sich einzuarbeiten.｜新員工需要時間熟悉工作。
V:ein|führen｜Mehrere Länder haben strengere Grenzkontrollen eingeführt.｜好幾個國家實施了更嚴格的邊境管制。
V:ein|greifen｜Die Polizei musste bei der Demonstration eingreifen.｜警方不得不在示威中介入。
V:ein|be+ziehen｜Wir sollten den Betriebsrat früh in die Planung einbeziehen.｜我們應該及早讓員工代表會參與規劃。
V:ein|schlafen｜Im Zug bin ich sofort eingeschlafen.｜我在火車上馬上就睡著了。
V:mit|kommen｜Nach der Arbeit kommt sie noch auf ein Bier mit.｜下班後她還要一起去喝杯啤酒。
V:mit|bringen｜Bringen Sie zum Termin bitte Ihren Ausweis mit.｜赴約時請帶身分證件。
V:mit|nehmen｜Kannst du mich bis zum Bahnhof mitnehmen?｜你可以順路載我到車站嗎？
V:mit|machen｜Bei der Umfrage haben über tausend Personen mitgemacht.｜有一千多人參加了這份問卷。
V:mit|arbeiten｜Sie hat an der Studie als Statistikerin mitgearbeitet.｜她以統計專家的身分參與了這項研究。
V:mit|be+stimmen｜Die Beschäftigten wollen bei den Arbeitszeiten mitbestimmen.｜員工希望能一起決定工作時間。
V:mit|fühlen｜Ich kann gut mitfühlen, wie schwer diese Zeit für dich ist.｜我能感受到這段時間對你有多難熬。
V:mit|kriegen｜Hast du mitgekriegt, dass die Kantine morgen zu ist?｜你有聽說明天員工餐廳不開嗎？
V:nach|laufen｜Der Hund läuft jedem Fahrrad nach.｜那隻狗看到腳踏車就追。
V:nach|folgen｜Im Sommer folgt ihr ein jüngerer Kollege im Amt nach.｜夏天將由一位較年輕的同事接任她的職位。
V:nach|machen｜Kinder machen alles nach, was Erwachsene tun.｜大人做什麼，小孩都會模仿。
V:nach|sprechen｜Bitte sprechen Sie die Sätze laut nach.｜請大聲跟著唸這些句子。
V:nach|holen｜Wer die Prüfung verpasst hat, kann sie im Mai nachholen.｜錯過考試的人可以在五月補考。
V:nach|fragen｜Wenn etwas unklar ist, fragen Sie bitte sofort nach.｜如果有不清楚的地方，請馬上問。
V:nach|schlagen｜Ich schlage das Wort lieber im Wörterbuch nach.｜這個字我還是查一下字典比較好。
V:nach|denken｜Über Ihr Angebot muss ich noch nachdenken.｜您的提議我還得再想想。
V:nach|geben｜Am Ende gab die Regierung dem Druck der Bauern nach.｜最後政府在農民的壓力下讓步了。
V:nach|lassen｜Gegen Abend lässt der Regen langsam nach.｜傍晚時雨會慢慢變小。
V:vor|gehen｜Geht schon mal vor, ich komme gleich nach.｜你們先走，我馬上跟上。
V:vor|ziehen｜Viele Beschäftigte ziehen die Arbeit im Homeoffice vor.｜許多員工比較喜歡在家工作。
V:vor|stellen｜Der Finanzminister stellte heute den neuen Haushalt vor.｜財政部長今天提出了新的預算。
V:vor|lesen｜Abends liest er seiner Tochter eine Geschichte vor.｜晚上他會念故事給女兒聽。
V:vor|machen｜Die Trainerin macht den Teilnehmern jede Übung vor.｜教練會把每個動作示範給學員看。
V:vor|be+stellen｜Das neue Modell kann man ab Freitag vorbestellen.｜新機型星期五起可以預訂。
V:vor|sehen｜Der Plan sieht den Bau von tausend Wohnungen vor.｜該計畫預定興建一千戶住宅。
V:vor|haben｜Am Wochenende haben wir noch nichts vor.｜我們週末還沒有安排。
V:vor|schlagen｜Ich schlage vor, dass wir den Termin verschieben.｜我建議我們把約改期。
V:zu|machen｜Mach bitte die Tür zu, es zieht.｜請把門關上，有風灌進來。
V:zu|schließen｜Hast du die Haustür richtig zugeschlossen?｜你有把大門鎖好嗎？
V:zu|hören｜Eine gute Chefin hört ihrem Team aufmerksam zu.｜好主管會專心聽團隊說話。
V:zu|schauen｜Millionen Menschen schauten dem Spiel im Fernsehen zu.｜數百萬人在電視上看了那場比賽。
V:zu|gehen｜Ein Mann ging direkt auf die Polizisten zu.｜一名男子直直朝警察走過去。
V:zu|legen｜Die Grünen haben in den Umfragen deutlich zugelegt.｜綠黨在民調中明顯上升。
V:zu|sagen｜Drei Referenten haben uns für die Tagung bereits zugesagt.｜已經有三位講者答應參加我們的研討會。
V:zu|lassen｜Die Behörde hat das neue Medikament zugelassen.｜主管機關核准了這款新藥。
V:weg|gehen｜Bitte geh nicht weg, ich brauche deine Hilfe.｜請別走開，我需要你幫忙。
V:weg|fahren｜Über Ostern fahren viele Familien weg.｜復活節期間許多家庭開車出門。
V:weg|laufen｜Der Dieb lief weg, als die Polizei kam.｜警察一來，小偷就跑了。
V:weg|werfen｜Werfen Sie den Kassenbon bitte nicht weg.｜請不要把收據丟掉。
V:weg|nehmen｜Die Maschinen nehmen den Menschen nicht die Arbeit weg.｜機器不會搶走人的工作。
V:weg|räumen｜Nach der Besprechung räumte er die Tassen weg.｜會後他把杯子收走。
V:weg|lassen｜Diesen Absatz können wir im Bericht weglassen.｜報告裡這一段可以省略。
V:weg|fallen｜Durch die Reform fallen viele Zuschüsse weg.｜因為改革，許多補助都取消了。
V:weg|sehen｜Bei Gewalt darf niemand einfach wegsehen.｜遇到暴力，誰都不能視而不見。
V:zurück|kommen｜Er ist erst gestern von der Dienstreise zurückgekommen.｜他昨天才出差回來。
V:zurück|kehren｜Viele Flüchtlinge möchten in ihre Heimat zurückkehren.｜許多難民希望回到家鄉。
V:zurück|geben｜Bitte geben Sie uns den Firmenschlüssel zurück.｜請把公司鑰匙還給我們。
V:zurück|schicken｜Ich habe die Schuhe zurückgeschickt, weil sie zu klein waren.｜鞋子太小，所以我退回去了。
V:zurück|rufen｜Frau Lang ruft Sie heute Nachmittag zurück.｜朗恩女士今天下午會回電給您。
V:zurück|ziehen｜Die Partei hat ihren Antrag im letzten Moment zurückgezogen.｜該黨在最後一刻撤回提案。
V:zurück|halten｜Das Ministerium hält wichtige Informationen zurück.｜該部會保留重要資訊沒有公布。
V:zurück|führen｜Experten führen den Anstieg auf die hohen Energiepreise zurück.｜專家把上漲歸因於能源價格高。
V:hin|gehen｜Die Feier ist am Freitag, aber ich gehe nicht hin.｜慶祝會在星期五，但我不去。
V:hin|legen｜Leg den Vertrag bitte einfach auf meinen Tisch hin.｜合約直接放在我桌上就好。
V:hin|fallen｜Der Junge ist hingefallen und hat sich am Knie verletzt.｜那個男孩跌倒，膝蓋受傷了。
V:hin|deuten｜Alle Daten deuten auf eine schwache Konjunktur hin.｜所有數據都顯示景氣疲弱。
V:hin|nehmen｜Die Beschäftigten wollen die Kürzungen nicht einfach hinnehmen.｜員工不願就這樣接受刪減。
V:hin|kriegen｜Keine Sorge, das kriegen wir bis morgen hin.｜別擔心，我們明天之前搞得定。
V:stehen｜Vor dem Rathaus stehen heute viele Menschen.｜今天市政廳前面站著很多人。
V:ver+stehen｜Ich verstehe nicht, warum der Antrag abgelehnt wurde.｜我不明白申請為什麼被拒絕。
V:be+stehen｜Zwischen den beiden Fällen besteht ein Zusammenhang.｜這兩起案件之間有關聯。
V:wider+stehen｜Kaum jemand kann diesem günstigen Angebot widerstehen.｜幾乎沒有人抗拒得了這麼便宜的優惠。
V:über+stehen｜Der Betrieb hat die Krise ohne Entlassungen überstanden.｜這家公司沒有裁員就度過了危機。
V:unter+stehen｜Die Behörde untersteht direkt dem Innenministerium.｜該機關直接隸屬內政部。
V:an|stehen｜Vor der Bäckerei stehen die Kunden bis zur Straße an.｜麵包店前面客人排隊排到街上。
V:zu|stehen｜Jedem Arbeitnehmer stehen mindestens vier Wochen Urlaub zu.｜每位員工至少有四週的休假。
V:fest|stehen｜Der Termin für die Neuwahl steht noch nicht fest.｜重新選舉的日期還沒確定。
V:halten｜Der Bus hält direkt vor dem Bürogebäude.｜公車就停在辦公大樓前面。
V:be+halten｜Sie dürfen den Leihwagen bis Montag behalten.｜出租車您可以留用到星期一。
V:ent+halten｜Der Bericht enthält mehrere schwere Vorwürfe.｜這份報告裡有好幾項嚴重指控。
V:sich ver+halten｜Bei einem Brand sollte man sich ruhig verhalten.｜發生火災時應該保持冷靜。
V:unter+halten｜Der Komiker unterhielt das Publikum zwei Stunden lang.｜那位喜劇演員逗了觀眾兩個小時。
V:sich unter+halten｜In der Pause unterhalten sich die Kollegen über Fußball.｜休息時同事們在聊足球。
V:an|halten｜Die Polizei hielt den Lastwagen kurz vor der Grenze an.｜警方在邊界前攔下那輛卡車。
V:auf|halten｜Ich will Sie nicht lange aufhalten, nur eine kurze Frage.｜我不想耽擱您太久，只問一個小問題。
V:aus|halten｜Die Hitze im Büro ist kaum auszuhalten.｜辦公室熱得幾乎讓人受不了。
V:ab|halten｜Hohe Kosten halten viele Firmen von Investitionen ab.｜高成本讓許多公司不敢投資。
V:fest|halten｜Der Kanzler hält trotz der Kritik an seinem Plan fest.｜總理不顧批評，堅持自己的計畫。
V:ver+fallen｜Nicht genutzte Urlaubstage verfallen Ende März.｜沒休完的假三月底就會失效。
V:ent+fallen｜Für Studierende entfallen die Gebühren ab Herbst.｜秋季起學生免繳這筆費用。
V:zer+fallen｜Nach der Niederlage zerfiel die Koalition in zwei Lager.｜敗選後，聯盟分裂成兩派。
V:be+fallen｜Das Virus befällt vor allem die Atemwege.｜這種病毒主要侵襲呼吸道。
V:über+fallen｜Maskierte Männer haben gestern eine Bank überfallen.｜蒙面男子昨天搶了一家銀行。
V:durch|fallen｜Jeder dritte Fahrschüler fällt bei der Prüfung durch.｜每三個學開車的人就有一個考不過。
V:um|fallen｜Wegen der Hitze sind mehrere Zuschauer umgefallen.｜因為天氣太熱，有好幾名觀眾昏倒。
V:ein|fallen｜Mir fällt gerade der Name der Firma nicht ein.｜我一時想不起那家公司的名字。
V:aus|fallen｜Wegen des Sturms fallen heute viele Züge aus.｜因為暴風，今天許多火車停駛。
V:ab|fallen｜Die Temperaturen fallen in der Nacht stark ab.｜夜裡氣溫會大幅下降。
V:vor|fallen｜Was ist gestern Abend genau vorgefallen?｜昨天晚上到底發生了什麼事？
V:stellen｜Stellen Sie die Kartons bitte neben die Tür.｜請把箱子放在門旁邊。
V:be+stellen｜Wir haben die Ersatzteile schon letzte Woche bestellt.｜我們上星期就訂了備用零件。
V:er+stellen｜Können Sie mir bis Freitag eine Liste erstellen?｜您星期五前可以幫我做一份清單嗎？
V:ver+stellen｜Wer hat schon wieder meinen Bürostuhl verstellt?｜是誰又調了我的辦公椅？
V:ent+stellen｜Der Artikel entstellt die Aussagen der Ministerin.｜那篇文章扭曲了部長的發言。
V:unter+stellen｜Er unterstellt der Opposition reine Wahlkampftaktik.｜他硬說反對黨純粹是選戰手段。
V:sich vor|stellen｜Darf ich mich kurz vorstellen? Ich bin die neue Projektleiterin.｜容我簡短自我介紹，我是新的專案經理。
V:aus|stellen｜Das Museum stellt Fotos aus der Nachkriegszeit aus.｜博物館展出戰後時期的照片。
V:dar|stellen｜Die Grafik stellt die Entwicklung der Mieten dar.｜這張圖呈現房租的變化。
V:her|stellen｜Das Werk stellt Batterien für Elektroautos her.｜這家工廠生產電動車電池。
V:an|stellen｜Die Klinik will zwanzig neue Pflegekräfte anstellen.｜那家醫院要雇用二十名新的護理人員。
V:legen｜Legen Sie die Unterlagen einfach auf den Tisch.｜文件直接放在桌上就好。
V:ver+legen｜Der Prozess wurde auf den Herbst verlegt.｜審判延到秋天。
V:er+legen｜Der Jäger hat gestern zwei Wildschweine erlegt.｜獵人昨天獵到兩頭野豬。
V:wider+legen｜Neue Messungen widerlegen die bisherige Theorie.｜新的測量推翻了目前的理論。
V:unter+legen｜Der Sender hat die Bilder mit dramatischer Musik unterlegt.｜電視臺為畫面配上戲劇性的音樂。
V:an|legen｜Viele Deutsche legen ihr Geld lieber sicher an.｜許多德國人寧願把錢投資得穩當一點。
V:vor|legen｜Bitte legen Sie beim Einlass Ihren Ausweis vor.｜入場時請出示證件。
V:aus|legen｜Das Gericht legt das Gesetz sehr streng aus.｜法院對這條法律的解釋非常嚴格。
V:ab|legen｜Sie hat ihre Sprachprüfung mit sehr guten Noten abgelegt.｜她以優異的成績通過語言考試。
V:auf|legen｜Bitte legen Sie nicht auf, ich verbinde Sie.｜請不要掛斷，我幫您轉接。
V:setzen｜Die Partei setzt im Wahlkampf auf das Thema Sicherheit.｜該黨選戰主打安全議題。
V:be+setzen｜Aktivisten haben am Morgen ein leeres Haus besetzt.｜活動人士早上占領了一棟空屋。
V:ver+setzen｜Die Firma hat ihn in die Niederlassung nach Prag versetzt.｜公司把他調到布拉格分公司。
V:ent+setzen｜Die Bilder aus dem Krisengebiet haben viele Menschen entsetzt.｜災區的畫面讓許多人震驚。
V:zer+setzen｜Bakterien zersetzen das organische Material im Boden.｜細菌會分解土壤裡的有機物。
V:über+setzen｜Können Sie den Vertrag ins Englische übersetzen?｜您可以把這份合約翻成英文嗎？
V:über|setzen｜Eine kleine Fähre setzte die Urlauber zur Insel über.｜一艘小渡輪把遊客載到島上。
V:um|setzen｜Die Reform muss bis Januar umgesetzt werden.｜這項改革必須在一月前落實。
V:durch|setzen｜Die Gewerkschaft konnte ihre Forderungen nur teilweise durchsetzen.｜工會只達成了部分要求。
V:sich durch|setzen｜Die Technik hat sich weltweit durchgesetzt.｜這項技術已在全世界普及。
V:fort|setzen｜Die Verhandlungen werden am Montag fortgesetzt.｜談判星期一繼續進行。
V:voraus|setzen｜Die Stelle setzt gute Englischkenntnisse voraus.｜這個職位要求良好的英文能力。
V:aus|setzen｜Die Arbeiter waren jahrelang giftigen Stoffen ausgesetzt.｜那些工人多年來暴露在有毒物質中。
V:ab|setzen｜Der Aufsichtsrat hat den Vorstandschef abgesetzt.｜監事會罷免了執行長。
V:ziehen｜Ziehen Sie den Hebel bitte langsam nach unten.｜請把拉桿慢慢往下拉。
V:be+ziehen｜Rund eine Million Menschen beziehen Arbeitslosengeld.｜大約有一百萬人領失業給付。
V:sich be+ziehen｜Ich beziehe mich auf Ihre E-Mail vom Montag.｜我指的是您星期一的來信。
V:ent+ziehen｜Das Gericht entzog dem Fahrer für ein Jahr den Führerschein.｜法院吊銷那名駕駛的駕照一年。
V:um|ziehen｜Unsere Abteilung zieht im Juni in ein neues Gebäude um.｜我們部門六月要搬到新大樓。
V:sich um|ziehen｜Vor dem Abendessen möchte ich mich noch umziehen.｜晚餐前我想先換衣服。
V:über+ziehen｜Ende des Monats überzieht er oft sein Konto.｜月底他常常透支帳戶。
V:voll+ziehen｜Die Partei hat in dieser Frage eine Wende vollzogen.｜該黨在這個問題上做了大轉彎。
V:aus|ziehen｜Vor dem Betreten der Wohnung zieht man die Schuhe aus.｜進屋前要先脫鞋。
V:ein|ziehen｜Nächste Woche ziehen die ersten Mieter ein.｜第一批房客下星期搬進來。
V:ab|ziehen｜Die Steuern werden direkt vom Gehalt abgezogen.｜稅金直接從薪水裡扣。
V:nehmen｜Nehmen Sie die Tabletten bitte nach dem Essen.｜請在飯後服用藥片。
V:sich be+nehmen｜Einige Fans haben sich im Stadion schlecht benommen.｜有些球迷在體育場裡舉止不當。
V:ver+nehmen｜Die Polizei hat bereits mehrere Zeugen vernommen.｜警方已經訊問了好幾名證人。
V:ent+nehmen｜Weitere Einzelheiten können Sie dem Anhang entnehmen.｜其他細節請見附件。
V:unter+nehmen｜Die Regierung muss endlich etwas gegen die Wohnungsnot unternehmen.｜政府總該對住宅短缺採取行動了。
V:teil|nehmen｜An der Konferenz nehmen Vertreter aus fünfzig Ländern teil.｜有五十國的代表參加這場會議。
V:auf|nehmen｜Das Interview wurde gestern im Studio aufgenommen.｜那段訪談是昨天在錄音室錄的。
V:aus|nehmen｜Kleine Betriebe sind von der Regelung ausgenommen.｜小型企業不適用這項規定。
V:sich vor|nehmen｜Für dieses Jahr habe ich mir mehr Sport vorgenommen.｜我打算今年多運動。
V:geben｜Es gibt noch keine offizielle Stellungnahme.｜目前還沒有官方說法。
V:ver+geben｜Sie hat ihm die Lüge nie vergeben.｜她一直沒原諒他那次說謊。
V:er+geben｜Die Umfrage ergibt ein klares Bild.｜民調結果很清楚。
V:sich er+geben｜Aus der neuen Lage ergeben sich mehrere Probleme.｜新的情況帶來好幾個問題。
V:sich be+geben｜Bitte begeben Sie sich sofort zum Ausgang.｜請立刻前往出口。
V:über+geben｜Der alte Vorstand übergibt die Leitung an seine Nachfolger.｜舊的董事會把領導權移交給接任者。
V:um+geben｜Hohe Berge umgeben das kleine Dorf.｜高山環繞著這個小村莊。
V:wieder|geben｜Der Artikel gibt die Aussage nicht korrekt wieder.｜那篇文章沒有正確轉述那句話。
V:ab|geben｜Bitte geben Sie das Formular bis Freitag ab.｜請在星期五前繳交表格。
V:an|geben｜Bitte geben Sie Ihre Telefonnummer an.｜請填上您的電話號碼。
V:aus|geben｜Der Staat gibt mehr Geld für Bildung aus.｜國家在教育上花更多錢。
V:ein|geben｜Geben Sie hier Ihr neues Passwort ein.｜請在這裡輸入新密碼。
V:kommen｜Zur Sitzung kommen heute alle Abteilungsleiter.｜今天所有部門主管都會來開會。
V:ver+kommen｜Das alte Bahnhofsgebäude verkommt seit Jahren.｜那棟舊車站多年來一直荒廢。
V:um|kommen｜Bei dem Erdbeben sind Hunderte Menschen umgekommen.｜那場地震造成數百人喪生。
V:unter|kommen｜Nach dem Hochwasser kamen viele bei Verwandten unter.｜淹水之後，許多人暫住在親戚家。
V:durch|kommen｜Bei der Hotline ist heute kaum jemand durchgekommen.｜今天幾乎沒有人打得通那支服務專線。
V:aus|kommen｜Mit so wenig Gehalt kann keine Familie auskommen.｜這麼少的薪水，沒有家庭過得下去。
V:zurecht|kommen｜Die meisten kommen mit der neuen Software gut zurecht.｜大多數人新軟體都用得很順。
V:hinzu|kommen｜Zur Miete kommen noch die Heizkosten hinzu.｜除了房租還要加上暖氣費。
V:fahren｜Im Winter fahre ich lieber mit der U-Bahn zur Arbeit.｜冬天我比較喜歡搭地鐵上班。
V:er+fahren｜Von der Kündigung haben wir erst aus der Presse erfahren.｜我們是看新聞才知道解雇的事。
V:sich ver+fahren｜Ohne Navi habe ich mich in Köln sofort verfahren.｜沒有導航，我在科隆馬上就開錯路了。
V:ver+fahren｜Wie sollen wir mit den alten Akten verfahren?｜這些舊檔案該怎麼處理？
V:be+fahren｜Lastwagen dürfen diese Brücke nicht mehr befahren.｜卡車不能再開上這座橋。
V:über+fahren｜Ein Lastwagen hat an der Kreuzung eine Radfahrerin überfahren.｜一輛卡車在路口輾過一名女性自行車騎士。
V:um+fahren｜Wegen der Baustelle sollten Sie die Innenstadt umfahren.｜因為施工，建議您繞過市中心。
V:um|fahren｜Der Lkw hat beim Wenden ein Verkehrsschild umgefahren.｜那輛卡車迴轉時撞倒了一支交通號誌。
V:durch|fahren｜Der Zug fährt bis München ohne Halt durch.｜這班火車直達慕尼黑，中途不停。
V:an|fahren｜Die Straßenbahn fuhr so plötzlich an, dass sie stürzte.｜電車突然開動，害她跌倒。
V:fort|fahren｜Nach einer kurzen Pause fuhr die Rednerin mit dem Vortrag fort.｜短暫休息後，講者繼續演講。
V:mit|fahren｜Im Auto ist noch Platz, möchtest du mitfahren?｜車上還有位子，你要一起坐嗎？
V:tragen｜Die Kosten für den Schaden trägt die Versicherung.｜損害的費用由保險公司承擔。
V:be+tragen｜Die Kündigungsfrist beträgt drei Monate.｜解約預告期是三個月。
V:er+tragen｜Den Lärm der Baustelle kann ich kaum noch ertragen.｜工地的噪音我快受不了了。
V:ver+tragen｜Viele Menschen vertragen keine Milch.｜很多人喝牛奶會不舒服。
V:sich ver+tragen｜Nach dem Streit haben sich die Geschwister wieder vertragen.｜吵完架後，兄弟姊妹又和好了。
V:über+tragen｜Das Finale wird live im Fernsehen übertragen.｜決賽會在電視上實況轉播。
V:bei|tragen｜Jeder kann etwas zum Klimaschutz beitragen.｜每個人都能為氣候保護盡一份力。
V:ein|tragen｜Bitte tragen Sie sich in die Teilnehmerliste ein.｜請在參加者名單上填上您的名字。
V:vor|tragen｜Der Sprecher trug die wichtigsten Ergebnisse kurz vor.｜發言人簡短報告了最重要的結果。
V:aus|tragen｜Vor der Schule trägt er jeden Morgen Zeitungen aus.｜他每天早上上學前去送報紙。
V:auf|tragen｜Tragen Sie die Creme dünn auf die Haut auf.｜請在皮膚上薄薄塗一層乳霜。
V:ab|tragen｜Sie trägt ihre Schulden in kleinen Raten ab.｜她分期一點一點還清債務。
V:ver+sprechen｜Die Partei verspricht niedrigere Steuern.｜該黨承諾降低稅金。
V:ent+sprechen｜Das Ergebnis entspricht genau unseren Erwartungen.｜結果和我們的預期完全相符。
V:wider+sprechen｜Der Zeuge widersprach der Darstellung der Polizei.｜證人反駁了警方的說法。
V:aus|sprechen｜Wie spricht man diesen Firmennamen richtig aus?｜這個公司名稱怎麼唸才對？
V:ab|sprechen｜Wir sollten den Termin vorher mit der Chefin absprechen.｜我們應該先和主管商量好日期。
V:mit|sprechen｜Bei der Gestaltung ihrer Dienstpläne wollen die Pfleger mitsprechen.｜護理人員希望對排班有發言權。
V:zu|sprechen｜Das Gericht hat der Klägerin eine hohe Entschädigung zugesprochen.｜法院判給原告一大筆賠償金。
V:vor|sprechen｜Zwanzig Schauspieler sprechen morgen für die Hauptrolle vor.｜明天有二十名演員來試鏡主角。
V:schreiben｜Die Zeitung schreibt von einem politischen Erdbeben.｜報紙說這是一場政治地震。
V:be+schreiben｜Können Sie den Täter genauer beschreiben?｜您可以更仔細描述嫌犯嗎？
V:ver+schreiben｜Die Ärztin hat mir ein starkes Schmerzmittel verschrieben.｜醫生開了強效止痛藥給我。
V:unter+schreiben｜Beide Seiten haben den Vertrag gestern unterschrieben.｜雙方昨天簽了合約。
V:um+schreiben｜Der Sprecher umschrieb das Wort Entlassung geschickt.｜發言人巧妙地換個說法，避開「解雇」這個詞。
V:um|schreiben｜Nach der Kritik musste sie den ganzen Bericht umschreiben.｜被批評之後，她得重寫整份報告。
V:über+schreiben｜Vorsicht, damit überschreibst du die alte Datei!｜小心，這樣會覆蓋掉舊檔案！
V:ab|schreiben｜Der Abgeordnete soll in seiner Doktorarbeit abgeschrieben haben.｜據說那位議員的博士論文有抄襲。
V:auf|schreiben｜Schreib dir die Nummer am besten gleich auf.｜你最好馬上把號碼記下來。
V:aus|schreiben｜Bitte schreiben Sie die Abkürzung beim ersten Mal aus.｜縮寫第一次出現時請寫出全名。
V:vor|schreiben｜Das Gesetz schreibt den Firmen genaue Kontrollen vor.｜法律規定公司必須進行嚴格的檢查。
V:sich ein|schreiben｜Sie hat sich an der Universität Wien eingeschrieben.｜她在維也納大學註冊入學了。
V:zu|schreiben｜Den Erfolg schreiben viele der neuen Trainerin zu.｜很多人把成功歸功於新教練。
V:mit|schreiben｜Kannst du in der Sitzung bitte mitschreiben?｜開會時可以請你做筆記嗎？
V:suchen｜Wir suchen eine Ingenieurin mit Berufserfahrung.｜我們在找一位有工作經驗的女工程師。
V:be+suchen｜Der Außenminister besucht heute die Ukraine.｜外交部長今天訪問烏克蘭。
V:ver+suchen｜Die Rettungskräfte versuchen, die Verschütteten zu erreichen.｜救援人員試著接近被埋的人。
V:er+suchen｜Die Behörde ersucht das Unternehmen um eine Stellungnahme.｜主管機關請該公司提出說明。
V:durch+suchen｜Ermittler haben die Büros der Firma durchsucht.｜調查人員搜索了那家公司的辦公室。
V:auf|suchen｜Bei starken Schmerzen sollten Sie sofort einen Arzt aufsuchen.｜如果劇烈疼痛，應該立刻去看醫生。
V:ab|suchen｜Hubschrauber suchten die ganze Nacht das Gebiet ab.｜直升機整夜搜尋那個區域。
V:nach|suchen｜Sie hat um eine Verlängerung ihres Visums nachgesucht.｜她申請延長簽證。
V:heraus|suchen｜Können Sie mir bitte die alten Rechnungen heraussuchen?｜可以請您幫我找出舊帳單嗎？
V:lassen｜Lassen Sie uns das morgen in Ruhe besprechen.｜我們明天再好好討論這件事吧。
V:ver+lassen｜Nach zehn Jahren verlässt der Manager den Konzern.｜那位經理在公司待了十年後要離開了。
V:sich ver+lassen｜Auf unsere Lieferanten können wir uns verlassen.｜我們可以信賴我們的供應商。
V:er+lassen｜Der Präsident hat ein neues Dekret erlassen.｜總統頒布了一道新命令。
V:be+lassen｜Die Zentralbank belässt den Leitzins bei zwei Prozent.｜央行把基準利率維持在百分之二。
V:über+lassen｜Die Entscheidung überlasse ich Ihnen.｜我把決定權交給您。
V:unter+lassen｜Bitte unterlassen Sie private Telefonate während der Arbeit.｜上班時請不要打私人電話。
V:hinter+lassen｜Der Sturm hinterließ Schäden in Millionenhöhe.｜那場暴風造成了數百萬的損失。
V:aus|lassen｜Beim Vorlesen hat er versehentlich eine Zeile ausgelassen.｜他朗讀時不小心漏了一行。
V:los|lassen｜Halt dich gut fest und lass das Seil nicht los!｜抓緊，不要放開繩子！
V:ab|lassen｜Trotz der Warnungen ließ er nicht von seinem Plan ab.｜儘管有人警告，他還是不放棄自己的計畫。
V:sich ein|lassen｜Auf dieses Risiko wollte sich die Bank nicht einlassen.｜銀行不願意承擔這個風險。
V:kennen｜Kennst du jemanden in der Personalabteilung?｜你認識人事部的人嗎？
V:be+kennen｜Der Angeklagte bekannte vor Gericht seine Schuld.｜被告在法庭上認罪。
V:sich be+kennen｜Beide Länder bekennen sich zu den gemeinsamen Klimazielen.｜兩國都表態支持共同的氣候目標。
V:wieder|er+kennen｜Nach dem Umbau habe ich das Büro kaum wiedererkannt.｜改裝之後，我差點認不出那間辦公室。
V:an|er+kennen｜Mein Abschluss wurde in Deutschland ohne Probleme anerkannt.｜我的學歷在德國順利獲得承認。
V:sich aus|kennen｜Frau Yilmaz kennt sich mit Steuerfragen sehr gut aus.｜耶爾馬茲女士很懂稅務問題。
V:ab|er+kennen｜Die Universität hat ihm den Doktortitel aberkannt.｜大學撤銷了他的博士學位。
V:zu|er+kennen｜Die Jury erkannte der jungen Autorin den ersten Preis zu.｜評審把首獎頒給那位年輕作家。
V:raten｜Ärzte raten zu einer Impfung vor dem Winter.｜醫生建議在冬天前接種疫苗。
V:ver+raten｜Er soll Geheimnisse der Firma an die Konkurrenz verraten haben.｜據說他把公司機密洩漏給競爭對手。
V:ge+raten｜Der Konzern ist durch die Zölle in Schwierigkeiten geraten.｜那家集團因為關稅而陷入困境。
V:miss+raten｜Die erste Werbekampagne ist völlig missraten.｜第一波廣告活動完全失敗。
V:ab|raten｜Das Auswärtige Amt rät von Reisen in die Region ab.｜外交部勸民眾不要前往該地區。
V:zu|raten｜Zu diesem Schritt kann ich Ihnen nur zuraten.｜我非常贊成您走這一步。
V:an|raten｜Der Anwalt hat ihr angeraten, vorerst zu schweigen.｜律師建議她暫時保持沉默。
V:richten｜Die Kritik richtet sich vor allem gegen den Verkehrsminister.｜批評主要是針對交通部長。
V:be+richten｜Alle Zeitungen berichten heute über den Rücktritt.｜今天所有報紙都在報導辭職的事。
V:er+richten｜Die Stadt will hier eine neue Schule errichten.｜市政府想在這裡蓋一所新學校。
V:ver+richten｜Roboter verrichten im Lager die schwere Arbeit.｜倉庫裡由機器人負責粗重的工作。
V:ent+richten｜Die Gebühr ist vor Beginn des Kurses zu entrichten.｜費用須在課程開始前繳納。
V:unter+richten｜Sie unterrichtet Deutsch an einer Berufsschule.｜她在一所職業學校教德文。
V:ein|richten｜Wir haben den Besprechungsraum ganz neu eingerichtet.｜我們把會議室重新布置過了。
V:aus|richten｜Können Sie ihr bitte ausrichten, dass ich angerufen habe?｜可以請您轉告她我打過電話嗎？
V:an|richten｜Der Hagel hat auf den Feldern große Schäden angerichtet.｜冰雹對農田造成了重大損害。
V:auf|richten｜Zwei Helfer richteten den gestürzten Mann wieder auf.｜兩名救援人員把跌倒的男子扶起來。
V:ab|richten｜Die Polizei richtet Hunde für die Suche nach Drogen ab.｜警方訓練狗來搜查毒品。
V:hin|richten｜In dem Land wurden letztes Jahr viele Menschen hingerichtet.｜那個國家去年有許多人被處決。
V:greifen｜Immer mehr Kunden greifen zu günstigen Eigenmarken.｜越來越多顧客選購便宜的自有品牌。
V:be+greifen｜Viele haben noch nicht begriffen, wie ernst die Lage ist.｜很多人還沒領悟到情況有多嚴重。
V:er+greifen｜Die Regierung will strengere Maßnahmen ergreifen.｜政府打算採取更嚴格的措施。
V:sich ver+greifen｜Der Kassierer hat sich an fremdem Geld vergriffen.｜那名收銀員動了別人的錢。
V:über|greifen｜Das Feuer griff schnell auf das Nachbarhaus über.｜火勢很快就蔓延到隔壁的房子。
V:durch|greifen｜Die Polizei will bei Verstößen hart durchgreifen.｜警方打算嚴厲取締違規。
V:an|greifen｜In der Nacht haben Drohnen den Flughafen angegriffen.｜夜裡有無人機攻擊機場。
V:auf|greifen｜Die Ministerin griff einen Vorschlag der Opposition auf.｜部長採納了反對黨的一項提議。
V:zu|greifen｜Bei diesem Preis sollten Sie schnell zugreifen.｜這個價格您應該趕快下手。
V:zurück|greifen｜Wir können auf die Erfahrung unserer Kollegen zurückgreifen.｜我們可以借用同事的經驗。
V:vor|greifen｜Ich will der Entscheidung des Gerichts nicht vorgreifen.｜我不想搶在法院判決之前下結論。
V:be+sorgen｜Kannst du für die Sitzung noch Getränke besorgen?｜你可以再去買開會要喝的飲料嗎？
V:ver+sorgen｜Das Krankenhaus versorgt täglich Hunderte Verletzte.｜那家醫院每天照顧數百名傷患。
V:um+sorgen｜Im Pflegeheim wird meine Großmutter liebevoll umsorgt.｜我祖母在安養院受到細心的照顧。
V:vor|sorgen｜Wer früh für das Alter vorsorgt, hat später weniger Probleme.｜及早為老年做準備的人，以後問題比較少。
V:aus|sorgen｜Nach dem Verkauf seiner Firma hat er ausgesorgt.｜賣掉公司後，他後半輩子不愁吃穿了。
V:decken｜Die Einnahmen decken nicht einmal die Kosten.｜收入連成本都不夠支應。
V:be+decken｜Schnee bedeckt seit gestern die Straßen im Süden.｜從昨天起，南部的道路被雪覆蓋。
V:über+decken｜Der Lärm überdeckte die Durchsage am Bahnsteig.｜噪音蓋過了月臺上的廣播。
V:auf|decken｜Journalisten haben den Skandal aufgedeckt.｜記者揭發了這起醜聞。
V:ab|decken｜Erneuerbare Energien decken schon die Hälfte des Bedarfs ab.｜再生能源已經能滿足一半的需求。
V:zu|decken｜Decken Sie die Pflanzen bei Frost gut zu.｜結霜時請把植物蓋好。
V:sich ein|decken｜Vor dem Sturm deckten sich viele mit Lebensmitteln ein.｜暴風雨前許多人囤了食物。
V:schlagen｜Dortmund hat Bayern mit zwei zu eins geschlagen.｜多特蒙德以二比一擊敗拜仁。
V:ver+schlagen｜Die Arbeit hat sie nach Südamerika verschlagen.｜她因為工作去了南美洲。
V:zer+schlagen｜Die Polizei hat einen Drogenring zerschlagen.｜警方瓦解了一個販毒集團。
V:be+schlagen｜In der warmen Halle beschlägt meine Brille sofort.｜一走進溫暖的大廳，我的眼鏡馬上起霧。
V:über+schlagen｜Lass uns kurz die Kosten überschlagen.｜我們來大概估一下費用。
V:sich über+schlagen｜Das Auto hat sich auf der Autobahn mehrmals überschlagen.｜那輛車在高速公路上翻了好幾圈。
V:um|schlagen｜Schlagen Sie die Seite bitte noch nicht um.｜請先不要翻頁。
V:auf|schlagen｜Schlagen Sie bitte das Buch auf Seite zwölf auf.｜請把書翻到第十二頁。
V:ab|schlagen｜Der Chef hat meine Bitte um mehr Gehalt abgeschlagen.｜老闆拒絕了我加薪的請求。
V:an|schlagen｜Die Termine werden am Schwarzen Brett angeschlagen.｜日期會貼在布告欄上。
V:ein|schlagen｜Einbrecher haben die Scheibe der Tür eingeschlagen.｜小偷打破了門上的玻璃。
V:zu|schlagen｜Er schlug wütend die Tür hinter sich zu.｜他生氣地把身後的門用力關上。
V:brechen｜Damit bricht die Regierung ihr Versprechen.｜政府這樣就違背了自己的承諾。
V:ver+brechen｜Was hat er denn verbrochen, dass alle so wütend sind?｜他到底做了什麼壞事，大家氣成這樣？
V:er+brechen｜Mehrere Gäste mussten nach dem Essen erbrechen.｜好幾名客人用餐後嘔吐。
V:unter+brechen｜Darf ich Sie kurz unterbrechen?｜我可以打斷您一下嗎？
V:durch+brechen｜Einige Demonstranten durchbrachen die Absperrung.｜有些示威者衝破了封鎖線。
V:durch|brechen｜Das Brett ist in der Mitte durchgebrochen.｜那塊木板從中間斷成兩半。
V:auf|brechen｜Wir müssen morgen sehr früh aufbrechen.｜我們明天得很早出發。
V:aus|brechen｜In einer Lagerhalle ist am Abend ein Feuer ausgebrochen.｜傍晚一間倉庫起火。
V:zusammen|brechen｜Nach dem Unfall brach der Verkehr völlig zusammen.｜車禍之後交通完全癱瘓。
V:schließen｜Viele kleine Läden müssen für immer schließen.｜許多小店必須永久歇業。
V:er+schließen｜Die Firma will neue Märkte in Asien erschließen.｜公司想開拓亞洲的新市場。
V:um+schließen｜Eine hohe Mauer umschließt das Gelände.｜一道高牆圍住那塊地。
V:an|schließen｜Bitte schließen Sie das Gerät an den Strom an.｜請把設備接上電源。
V:sich an|schließen｜Immer mehr Länder schließen sich dem Abkommen an.｜越來越多國家加入這項協定。
V:aus|schließen｜Die Polizei schließt einen Anschlag nicht aus.｜警方不排除是恐怖攻擊。
V:ein|schließen｜Der Preis schließt Frühstück und Parkplatz ein.｜價格包含早餐和停車位。
V:gehen｜Sie geht jeden Tag zu Fuß ins Büro.｜她每天走路去上班。
V:be+gehen｜Wer einen Fehler begeht, sollte ihn zugeben.｜犯了錯的人應該承認。
V:ver+gehen｜Die Zeit vergeht im Urlaub viel zu schnell.｜休假時時間過得太快了。
V:ent+gehen｜Mir ist völlig entgangen, dass die Frist schon vorbei ist.｜我完全沒注意到期限已經過了。
V:er+gehen｜Vielen Betrieben ergeht es zurzeit ähnlich.｜許多公司目前的處境都差不多。
V:um|gehen｜Er kann gut mit schwierigen Kunden umgehen.｜他很會應付難搞的客戶。
V:um+gehen｜Manche Firmen umgehen die Sanktionen über Drittstaaten.｜有些公司透過第三國規避制裁。
V:über+gehen｜Bei der Beförderung wurde sie schon zweimal übergangen.｜升遷時她已經被略過兩次。
V:unter|gehen｜Das Schiff ist in einem schweren Sturm untergegangen.｜那艘船在一場大風暴中沉沒。
V:hinter+gehen｜Er hat seine Geschäftspartner jahrelang hintergangen.｜他多年來一直欺騙生意夥伴。
V:ein|gehen｜Auf die Frage ging die Ministerin nicht näher ein.｜部長沒有進一步回應那個問題。
V:auf|gehen｜Im Juni geht die Sonne vor fünf Uhr auf.｜六月太陽不到五點就升起。
V:nach|gehen｜Die Polizei geht mehreren Hinweisen nach.｜警方正在追查好幾條線索。
V:weiter|gehen｜So kann es mit den Kosten nicht weitergehen.｜費用不能再這樣下去了。
V:sehen｜Experten sehen darin eine Gefahr für die Demokratie.｜專家認為這對民主是一種威脅。
V:ver+sehen｜Jedes Produkt ist mit einer Nummer versehen.｜每個產品都附有編號。
V:sich ver+sehen｜Entschuldigung, ich habe mich in der Zeile versehen.｜抱歉，我看錯行了。
V:er+sehen｜Aus der Tabelle ist zu ersehen, wie stark die Preise gestiegen sind.｜從表格可以看出價格漲了多少。
V:be+sehen｜Er besah sich den Schaden am Auto von allen Seiten.｜他從各個角度仔細看了車子的損傷。
V:über+sehen｜Diesen Fehler haben wir leider alle übersehen.｜可惜我們全都漏看了這個錯誤。
V:wieder|sehen｜Wir würden Sie gern bald wiedersehen.｜我們很希望很快再見到您。
V:sich um|sehen｜Sie sieht sich gerade nach einer neuen Stelle um.｜她正在找新工作。
V:durch|sehen｜Könnten Sie den Entwurf bis morgen durchsehen?｜您可以在明天之前看一下草稿嗎？
V:an|sehen｜Wollen wir uns heute Abend die Debatte ansehen?｜我們今晚要不要看那場辯論？
V:aus|sehen｜Nach dem Umbau sieht das Büro viel moderner aus.｜改裝後辦公室看起來現代多了。
V:ein|sehen｜Der Trainer sieht ein, dass er einen Fehler gemacht hat.｜教練承認自己犯了錯。
V:ab|sehen｜Von einer Strafe hat das Gericht diesmal abgesehen.｜法院這次決定不予處罰。
V:voraus|sehen｜Niemand konnte voraussehen, dass die Preise so stark steigen.｜沒有人預料到價格會漲這麼多。
V:zu|sehen｜Wir können nicht einfach zusehen, wie der Wald stirbt.｜我們不能眼睜睜看著森林死去。
V:treten｜Das neue Gesetz tritt im Januar in Kraft.｜新法律一月生效。
V:zer+treten｜Bitte zertreten Sie die jungen Pflanzen nicht.｜請不要踩壞幼苗。
V:über+treten｜Wer das Verbot übertritt, zahlt eine hohe Strafe.｜違反禁令的人要付高額罰款。
V:über|treten｜Vor der Hochzeit ist er zum Islam übergetreten.｜他婚前改信了伊斯蘭教。
V:aus|treten｜Jedes Jahr treten Tausende aus der Kirche aus.｜每年有數千人退出教會。
V:bei|treten｜Schweden ist der NATO beigetreten.｜瑞典加入了北約。
V:ab|treten｜Der Verkäufer tritt alle Rechte an den Käufer ab.｜賣方把所有權利轉讓給買方。
V:bringen｜Der Streik hat den Verkehr zum Stillstand gebracht.｜罷工讓交通陷入停擺。
V:ver+bringen｜Wir verbringen den ganzen Tag in Besprechungen.｜我們整天都在開會。
V:er+bringen｜Sie müssen den Nachweis bis Ende März erbringen.｜您必須在三月底前提出證明。
V:über+bringen｜Ein Bote überbrachte die Nachricht noch am selben Abend.｜信差當天晚上就把消息送到。
V:voll+bringen｜Die Ärzte haben eine großartige Leistung vollbracht.｜醫生們完成了了不起的成就。
V:um|bringen｜Der Mann soll seine Nachbarin umgebracht haben.｜據說那名男子殺害了女鄰居。
V:unter|bringen｜Die Stadt bringt die Geflüchteten in einer Turnhalle unter.｜市政府把難民安置在一間體育館。
V:durch|bringen｜Mit zwei Jobs bringt sie ihre Familie durch.｜她兼兩份工作養活一家人。
V:an|bringen｜Am Eingang wurden neue Kameras angebracht.｜入口處裝了新的攝影機。
V:auf|bringen｜Der Verein konnte die nötige Summe nicht aufbringen.｜協會籌不出所需的金額。
V:bei|bringen｜Eine Kollegin hat mir das Programm schnell beigebracht.｜一位同事很快就教會我用那個程式。
V:ein|bringen｜Der Verkauf brachte dem Konzern Millionen ein.｜那筆出售為集團帶來數百萬的收入。
V:hervor|bringen｜Die Stadt hat viele berühmte Musiker hervorgebracht.｜這座城市出了許多知名音樂家。
V:zu|bringen｜Den Abend brachte er mit alten Akten zu.｜他整個晚上都在看舊檔案。
V:binden｜Der Vertrag bindet beide Seiten für fünf Jahre.｜這份合約約束雙方五年。
V:ver+binden｜Eine neue Brücke verbindet die beiden Stadtteile.｜一座新橋連接兩個城區。
V:sich ver+binden｜Das Handy verbindet sich automatisch mit dem WLAN.｜手機會自動連上無線網路。
V:ent+binden｜Der Minister wurde auf eigenen Wunsch von seinem Amt entbunden.｜部長自請解職獲准。
V:um|binden｜Für das Vorstellungsgespräch band er sich eine Krawatte um.｜他為了面試繫上領帶。
V:an|binden｜Vor dem Supermarkt band sie den Hund an.｜她把狗拴在超市門口。
V:ein|binden｜Die Bürger sollen stärker in die Planung eingebunden werden.｜應該讓市民更積極參與規劃。
V:ab|binden｜Nach dem Kochen band er die Schürze ab.｜煮完飯後他解下圍裙。
V:auf|binden｜Kannst du mir den Knoten aufbinden?｜你可以幫我解開這個結嗎？
V:zu|binden｜Binde dir die Schuhe zu, bevor wir losgehen.｜出發前先把鞋帶繫好。
V:zusammen|binden｜Sie band die alten Zeitungen mit einer Schnur zusammen.｜她用繩子把舊報紙捆起來。
N:Ver+fahr+en｜Das Verfahren gegen den Politiker wurde eingestellt.｜針對那位政治人物的訴訟程序已經終止。
V:ver+zeihen｜Solche Fehler verzeihen die Wähler nicht.｜選民不會原諒這種錯誤。
V:mieten｜Wir mieten für die Messe einen kleinen Stand.｜我們為展覽租了一個小攤位。
V:leihen｜Kannst du mir bis morgen dein Ladegerät leihen?｜你可以把充電器借我到明天嗎？
V:aus|leihen｜Diesen Beamer kann man in der IT-Abteilung ausleihen.｜這臺投影機可以向資訊部門借。
V:sich er+innern｜Ich erinnere mich noch gut an meinen ersten Arbeitstag.｜我還清楚記得第一天上班的情景。
V:er+innern｜Bitte erinnern Sie mich morgen an den Termin.｜請您明天提醒我那個約。
V:sich merken｜Neue Namen kann ich mir nur schwer merken.｜我很難記住新的名字。
V:merken｜Erst zu Hause merkte sie, dass ihr Schlüssel fehlte.｜她到家才發現鑰匙不見了。
V:lernen｜Neben der Arbeit lernt er abends Spanisch.｜他工作之餘晚上學西班牙文。
V:lehren｜Der Professor lehrt seit Jahren Wirtschaftsrecht.｜那位教授多年來教授經濟法。
V:studieren｜Ihre Tochter studiert Medizin in Heidelberg.｜她女兒在海德堡讀醫學系。
V:liegen｜Die Arbeitslosenquote liegt bei sechs Prozent.｜失業率是百分之六。
V:sich setzen｜Bitte setzen Sie sich, wir fangen gleich an.｜請坐，我們馬上開始。
V:sitzen｜Viele sitzen acht Stunden am Tag vor dem Bildschirm.｜很多人一天在螢幕前坐八個小時。
V:aus|führen｜Die Arbeiten werden von einer örtlichen Firma ausgeführt.｜工程由當地一家公司執行。
V:durch|führen｜Das Institut hat eine Umfrage unter Pendlern durchgeführt.｜該機構對通勤者做了一項調查。
V:ent+führen｜Bewaffnete haben einen Geschäftsmann entführt.｜武裝分子綁架了一名商人。
V:ver+führen｜Rabatte verführen viele Kunden zu unnötigen Käufen.｜折扣誘使許多顧客買了不需要的東西。
V:sich be+finden｜Der Sitz des Unternehmens befindet sich in Zürich.｜公司的總部位於蘇黎世。
V:emp+finden｜Viele empfinden die Entscheidung als ungerecht.｜許多人覺得這個決定不公平。
V:heraus|finden｜Wir müssen herausfinden, wo der Fehler liegt.｜我們必須查出錯誤在哪裡。
V:sich aus|denken｜Wer hat sich diesen Slogan ausgedacht?｜這句標語是誰想出來的？
V:um|denken｜Beim Verkehr müssen die Städte endlich umdenken.｜在交通方面，城市總該改變思維了。
V:an|hören｜Der Ausschuss will mehrere Fachleute anhören.｜委員會想聽取幾位專家的意見。
V:um|steigen｜Nach Bonn müssen Sie in Köln umsteigen.｜去波昂要在科隆轉車。
V:be+steigen｜Zwei Frauen haben den Gipfel im Winter bestiegen.｜兩名女性在冬天登上了山頂。
V:tauschen｜Können wir am Freitag die Schicht tauschen?｜我們星期五可以換班嗎？
V:ver+wechseln｜Man darf Ursache und Wirkung nicht verwechseln.｜不能把原因和結果搞混。
V:ge+brauchen｜Dieses Wort wird heute kaum noch gebraucht.｜這個詞現在幾乎沒人用了。
V:ab|laufen｜Mein Reisepass läuft nächsten Monat ab.｜我的護照下個月到期。
V:ver+laufen｜Die Operation ist ohne Komplikationen verlaufen.｜手術進行順利，沒有併發症。
V:aus|laufen｜Aus dem beschädigten Tanker läuft Öl aus.｜受損的油輪正在漏油。
V:wieder|holen｜Die Mannschaft will sich den Titel wiederholen.｜球隊想把冠軍頭銜搶回來。
V:wieder+holen｜Könnten Sie die letzte Frage bitte wiederholen?｜可以請您重複最後一個問題嗎？
V:durch|schauen｜Er schaute schnell noch die Unterlagen durch.｜他很快又把文件看了一遍。
V:durch+schauen｜Die Kundin durchschaute den Trick des Verkäufers sofort.｜那位顧客馬上看穿了店員的伎倆。
V:unter|halten｜Es tropft, halt bitte schnell einen Eimer unter.｜在滴水，請趕快拿個桶子接著。
V:über|legen｜Mir ist kalt, ich lege mir eine Decke über.｜我會冷，我要披條毯子。
V:um+stellen｜Polizisten umstellten das Gebäude von allen Seiten.｜警察從四面包圍了那棟建築。
V:über|gehen｜Gehen wir nun zum nächsten Punkt der Tagesordnung über.｜我們現在進入議程的下一項。
V:über|ziehen｜Zieh dir einen Pullover über, es ist kühl.｜套件毛衣吧，天氣涼。
V:unter|stellen｜Bei dem Gewitter stellten wir uns unter einem Dach unter.｜雷雨時我們躲到屋簷下。
V:durch|laufen｜Der Kaffee ist noch nicht ganz durchgelaufen.｜咖啡還沒完全滴好。
V:durch+laufen｜Alle Neuen durchlaufen eine dreimonatige Einarbeitung.｜所有新人都要經過三個月的訓練。
V:durch+fahren｜Der Zug durchfährt auf der Strecke drei Länder.｜這班火車沿途穿越三個國家。
V:durch+setzen｜Der Text ist mit englischen Fachwörtern durchsetzt.｜這篇文章夾雜著許多英文術語。
V:über+zeugen｜Ihre Argumente haben den Richter überzeugt.｜她的論點說服了法官。
V:über|kochen｜Pass auf, die Milch kocht gleich über!｜小心，牛奶快要溢出來了！
V:um|tauschen｜Mit Kassenbon können Sie die Ware umtauschen.｜憑收據可以換貨。
V:um+armen｜Die beiden Präsidenten umarmten sich vor den Kameras.｜兩位總統在鏡頭前擁抱。
V:unter+scheiden｜Die beiden Modelle unterscheiden sich nur im Preis.｜這兩款機型只差在價格。
V:durch|lesen｜Lesen Sie den Vertrag vor der Unterschrift genau durch.｜簽名前請把合約仔細讀完。
V:durch+queren｜Die Gruppe durchquerte die Wüste in zehn Tagen.｜那群人花了十天穿越沙漠。
V:wieder|kommen｜Der Techniker kommt nächste Woche noch einmal wieder.｜技師下星期會再來一次。
V:wieder|finden｜Die Polizei hat das gestohlene Gemälde wiedergefunden.｜警方找回了被偷的畫。
V:wider|spiegeln｜Die Zahlen spiegeln die schlechte Stimmung wider.｜這些數字反映了低迷的氣氛。
V:hinter+fragen｜Man sollte solche Statistiken immer kritisch hinterfragen.｜這類統計數字應該要帶著批判的眼光追問。
V:voll+enden｜Der Bau wurde erst nach zwanzig Jahren vollendet.｜這棟建築花了二十年才完工。
V:voll|tanken｜Bitte tanken Sie den Mietwagen vor der Rückgabe voll.｜租來的車歸還前請先加滿油。
N:Er+fahr+ung｜Für diese Stelle braucht man mehrere Jahre Erfahrung.｜這個職位需要好幾年的經驗。
N:Be+deut+ung｜Das Treffen hat eine große politische Bedeutung.｜這次會面具有重大的政治意義。
N:Ver+bind+ung｜Der Verdächtige hatte Verbindungen zu einer kriminellen Gruppe.｜那名嫌犯和一個犯罪集團有關係。
N:Lös+ung｜Beide Seiten suchen nach einer friedlichen Lösung.｜雙方都在尋求和平的解決方案。
N:Sprung｜Der Umsatz machte im letzten Quartal einen Sprung nach oben.｜營業額上一季往上跳了一大截。
N:Schwung｜Das neue Team bringt frischen Schwung in das Projekt.｜新團隊為專案帶來新的活力。
N:Frei+heit｜Journalisten kämpfen für die Freiheit der Presse.｜記者為新聞自由奮鬥。
N:Gesund+heit｜Stress am Arbeitsplatz schadet der Gesundheit.｜工作壓力有害健康。
N:Sicher+heit｜Die Sicherheit der Reisenden hat höchste Priorität.｜旅客的安全是最優先的。
N:Wahr+heit｜Der Ausschuss will die Wahrheit über den Skandal erfahren.｜委員會想知道醜聞的真相。
N:Krank+heit｜Gegen diese Krankheit gibt es noch keinen Impfstoff.｜這種疾病目前還沒有疫苗。
N:Mehr+heit｜Die Koalition hat im Bundestag nur eine knappe Mehrheit.｜執政聯盟在聯邦議院只有些微的多數。
N:Möglich+keit｜Gibt es die Möglichkeit, von zu Hause zu arbeiten?｜有沒有可能在家工作？
N:Fähig+keit｜Die Fähigkeit zur Zusammenarbeit ist uns wichtig.｜我們很重視合作的能力。
N:Tätig+keit｜Bitte beschreiben Sie Ihre bisherige Tätigkeit.｜請描述您到目前為止的工作內容。
N:Dank+bar+keit｜Mit einem Brief zeigte sie ihre Dankbarkeit.｜她用一封信表達感激。
N:Freund+lich+keit｜Die Gäste loben die Freundlichkeit des Personals.｜客人稱讚工作人員很親切。
N:Freund+schaft｜Aus der Zusammenarbeit ist eine echte Freundschaft entstanden.｜合作之中產生了真正的友誼。
N:Wissen+schaft｜Politik und Wissenschaft müssen enger zusammenarbeiten.｜政治界和科學界必須更緊密合作。
N:Eigen+schaft｜Das Material hat eine besondere Eigenschaft, es leitet keinen Strom.｜這種材料有個特性，就是不導電。
N:Land+schaft｜Windräder verändern die Landschaft an der Küste.｜風力發電機改變了海岸的風景。
N:Mann+schaft｜Die deutsche Mannschaft steht im Halbfinale.｜德國隊打進了準決賽。
N:Nachbar+schaft｜Die ganze Nachbarschaft half nach dem Hochwasser mit.｜淹水之後，整個街坊都來幫忙。
N:Nation｜Die ganze Nation trauert um die Opfer.｜全國都在哀悼罹難者。
N:Information｜Diese Information ist streng vertraulich.｜這項資訊是極機密。
N:Diskussion｜Nach dem Vortrag gab es eine lebhafte Diskussion.｜演講之後有一場熱烈的討論。
N:Reaktion｜Die Reaktion aus Moskau kam noch am selben Tag.｜莫斯科當天就做出了反應。
N:Tradition｜Der Weihnachtsmarkt hat hier eine lange Tradition.｜這裡的耶誕市集有悠久的傳統。
N:Universität｜Die Universität bietet den Studiengang auch auf Englisch an.｜這所大學也開設英語授課的學程。
N:Qualität｜Unsere Kunden achten mehr auf Qualität als auf den Preis.｜我們的顧客重視品質勝過價格。
N:Realität｜Die Versprechen haben mit der Realität wenig zu tun.｜那些承諾和現實沒什麼關係。
N:Aktivität｜Die Behörden beobachten die Aktivität des Vulkans.｜當局正在觀測火山的活動。
N:Identität｜Die Polizei kennt die Identität des Täters noch nicht.｜警方還不知道嫌犯的身分。
N:Priorität｜Dieses Projekt hat für uns die höchste Priorität.｜這個專案對我們來說是第一優先。
N:Konferenz｜An der Konferenz nehmen Vertreter aus vierzig Staaten teil.｜有四十國的代表參加會議。
N:Tendenz｜Die Tendenz ist klar: Die Mieten steigen weiter.｜趨勢很明顯：房租會繼續漲。
N:Kompetenz｜Für solche Entscheidungen fehlt mir die Kompetenz.｜我沒有權限做這種決定。
N:Existenz｜Der Brand hat die Existenz der Familie zerstört.｜那場火災毀了這家人的生計。
N:Differenz｜Die Differenz zahlt die Firma im nächsten Monat aus.｜差額公司下個月會付清。
N:Distanz｜Die Partei geht auf Distanz zu ihrem früheren Chef.｜該黨和前任黨主席保持距離。
N:Bilanz｜Der Konzern legt am Donnerstag seine Bilanz vor.｜那家集團星期四公布財報。
N:Instanz｜Das Urteil der ersten Instanz wurde aufgehoben.｜一審的判決被撤銷了。
N:Substanz｜Im Labor untersuchten sie die unbekannte Substanz.｜他們在實驗室化驗那種不明物質。
N:Akzeptanz｜Ohne Akzeptanz in der Bevölkerung scheitert jede Reform.｜沒有民眾的接受，任何改革都會失敗。
N:Relevanz｜Diese Frage hat für die Praxis kaum Relevanz.｜這個問題對實務幾乎沒什麼重要性。
N:Tanz｜Zum Abschluss gab es Musik und Tanz.｜最後有音樂和舞蹈。
N:Glanz｜Der alte Palast hat seinen Glanz verloren.｜那座舊皇宮失去了昔日的光彩。
N:Größ+e｜Das Hemd gibt es leider nicht mehr in Ihrer Größe.｜可惜這件襯衫沒有您的尺寸了。
N:Läng+e｜Der Tunnel hat eine Länge von zwanzig Kilometern.｜隧道長二十公里。
N:Sprach+e｜Die offizielle Sprache der Sitzung ist Englisch.｜會議的正式語言是英文。
N:Höh+e｜Über die Höhe der Strafe entscheidet das Gericht.｜罰金的額度由法院決定。
N:Stärk+e｜Ihre größte Stärke ist die Kommunikation mit Kunden.｜她最大的長處是和客戶溝通。
N:Wärm+e｜Die Wärme aus dem Rechenzentrum heizt mehrere Häuser.｜資料中心的熱能為好幾棟房子供暖。
N:Junge｜Der vermisste Junge wurde unverletzt gefunden.｜失蹤的男孩平安找到了。
N:Name｜Der Name des Opfers wurde nicht veröffentlicht.｜受害者的姓名沒有公布。
N:Auge｜Wir müssen den Markt genau im Auge behalten.｜我們必須密切注意市場。
N:Ende｜Am Ende des Jahres läuft der Vertrag aus.｜合約在年底到期。
N:Bäcker+ei｜Die kleine Bäckerei schließt nach achtzig Jahren.｜那家小麵包店開了八十年後要歇業。
N:Bücher+ei｜In der Bücherei kann man auch Filme ausleihen.｜圖書館也可以借電影。
N:Maler+ei｜Das Museum zeigt Malerei aus dem Mittelalter.｜博物館展出中世紀的繪畫。
N:Drucker+ei｜Die Druckerei liefert die Plakate am Montag.｜印刷廠星期一會把海報送來。
N:Brauer+ei｜Die Brauerei leidet unter den hohen Energiekosten.｜那家啤酒廠深受高能源成本之苦。
N:Spieler+ei｜Die neue Funktion ist mehr als nur eine Spielerei.｜這項新功能不只是花俏的小玩意。
N:Papagei｜Der Papagei wiederholt jedes Wort.｜那隻鸚鵡會重複每個字。
N:Energie｜Bis dahin soll die gesamte Energie aus Wind und Sonne kommen.｜到那時候，所有能源應該都來自風和太陽。
N:Theorie｜In der Theorie klingt der Plan gut.｜理論上這個計畫聽起來不錯。
N:Demokratie｜Freie Medien sind für eine Demokratie unverzichtbar.｜自由的媒體對民主不可或缺。
N:Strategie｜Der Vorstand stellt heute seine neue Strategie vor.｜董事會今天提出新策略。
N:Industrie｜Die deutsche Industrie braucht dringend Fachkräfte.｜德國工業急需專業人才。
N:Biologie｜Sie hat Biologie studiert und arbeitet nun im Labor.｜她讀生物，現在在實驗室工作。
N:Genie｜Auch ein Genie braucht ein gutes Team.｜就算是天才也需要好團隊。
N:Musik｜Im Großraumbüro höre ich leise Musik über Kopfhörer.｜在開放式辦公室裡，我用耳機小聲聽音樂。
N:Politik｜Viele junge Leute interessieren sich wieder für Politik.｜許多年輕人又開始關心政治。
N:Technik｜Die Technik ist veraltet und muss ersetzt werden.｜這套技術設備過時了，必須更換。
N:Kritik｜An dem Gesetz gibt es viel Kritik.｜這項法律受到很多批評。
N:Fabrik｜In der Fabrik arbeiten zweitausend Menschen.｜這家工廠有兩千人工作。
N:Statistik｜Laut Statistik sinkt die Zahl der Unfälle.｜根據統計，事故的數量在下降。
N:Mosaik｜Archäologen haben ein römisches Mosaik entdeckt.｜考古學家發現了一幅羅馬馬賽克鑲嵌畫。
N:Kultur｜Die Stadt spart vor allem bei der Kultur.｜市政府主要在文化方面省錢。
N:Natur｜Der Schutz der Natur kommt oft zu kurz.｜保護自然常常被忽略。
N:Struktur｜Der Konzern bekommt eine völlig neue Struktur.｜那家集團將有全新的組織結構。
N:Temperatur｜Die Temperatur steigt am Wochenende auf dreißig Grad.｜週末氣溫會升到三十度。
N:Literatur｜Der Nobelpreis für Literatur geht nach Norwegen.｜諾貝爾文學獎由挪威獲得。
N:Reparatur｜Die Reparatur dauert mindestens eine Woche.｜修理至少要一個星期。
N:Abitur｜Nach dem Abitur möchte sie ein Jahr ins Ausland.｜她高中畢業會考後想出國一年。
N:Häus+chen｜Am Waldrand steht ein kleines Häuschen.｜森林邊有一間小房子。
N:Bröt+chen｜Zum Frühstück holt er frische Brötchen.｜他去買新鮮的小麵包當早餐。
N:Stück+chen｜Darf ich dir noch ein Stückchen Kuchen geben?｜要不要再給你一小塊蛋糕？
N:Städt+chen｜Das Städtchen lebt vor allem vom Tourismus.｜這個小鎮主要靠觀光過活。
N:Bäum+chen｜Vor dem Rathaus wurde ein Bäumchen gepflanzt.｜市政廳前種了一棵小樹。
N:Hünd+chen｜Das Hündchen schläft unter dem Schreibtisch.｜小狗睡在書桌底下。
N:Büch+lein｜Das Büchlein enthält Tipps für Berufsanfänger.｜這本小冊子有給社會新鮮人的建議。
N:Tisch+lein｜Auf dem Tischlein stand eine einzige Kerze.｜小桌子上只放著一根蠟燭。
N:Bäch+lein｜Hinter dem Haus fließt ein Bächlein.｜房子後面有一條小溪流過。
N:Kind+lein｜In der Krippe lag ein Kindlein.｜馬槽裡躺著一個小嬰兒。
N:Dörf+lein｜Das Dörflein hat kaum hundert Einwohner.｜那個小村莊不到一百人。
N:Lied+lein｜Die Kinder sangen ein fröhliches Liedlein.｜孩子們唱了一首快樂的小歌。
N:Dokument｜Bitte senden Sie uns das unterschriebene Dokument.｜請把簽好的文件寄給我們。
N:Argument｜Das stärkste Argument gegen den Plan sind die Kosten.｜反對這個計畫最有力的論點是成本。
N:Instrument｜Spielst du ein Instrument?｜你會演奏樂器嗎？
N:Experiment｜Das Experiment mit der Viertagewoche war ein Erfolg.｜一週工作四天的試驗很成功。
N:Element｜Vertrauen ist ein wichtiges Element jeder Zusammenarbeit.｜信任是任何合作的重要元素。
N:Parlament｜Das Parlament stimmt morgen über den Haushalt ab.｜國會明天表決預算。
N:Moment 1｜Haben Sie einen Moment Zeit für mich?｜您有一點時間嗎？
N:Zentrum｜Im Zentrum der Stadt fehlen bezahlbare Wohnungen.｜市中心缺少負擔得起的住宅。
N:Museum｜Das Museum bleibt wegen Umbaus geschlossen.｜博物館因整修而休館。
N:Studium｜Neben dem Studium arbeitet sie in einem Supermarkt.｜她讀大學之餘在超市打工。
N:Datum｜Auf dem Brief fehlen Datum und Unterschrift.｜信上少了日期和簽名。
N:Kriterium｜Der Preis ist nur ein Kriterium von vielen.｜價格只是眾多標準之一。
N:Praktikum｜Er macht gerade ein Praktikum bei einem Verlag.｜他正在一家出版社實習。
N:Konsum｜Wegen der hohen Preise geht der private Konsum zurück.｜因為物價高，民間消費減少。
N:Ge+birg+e｜Im Gebirge fällt schon der erste Schnee.｜山區已經下了第一場雪。
N:Ge+bäud+e｜Das Gebäude wurde wegen einer Drohung geräumt.｜那棟建築因為有人恐嚇而疏散。
N:Ge+päck｜Mein Gepäck ist noch in Frankfurt.｜我的行李還在法蘭克福。
N:Ge+spräch｜Der Kanzler nannte das Gespräch offen und ehrlich.｜總理說這次會談坦誠而直率。
N:Ge+tränk｜Ein Getränk ist im Preis enthalten.｜價格包含一杯飲料。
N:Ge+räusch｜Der Drucker macht seit gestern ein seltsames Geräusch.｜印表機從昨天起發出奇怪的聲音。
N:Ge+schmack｜Der Kaffee hat einen bitteren Geschmack.｜這咖啡有股苦味。
N:Ge+danke｜Der Gedanke an die Prüfung macht mich nervös.｜一想到考試我就緊張。
N:Ge+duld｜Vielen Dank für Ihre Geduld!｜謝謝您的耐心等候！
N:Ver+ständ+nis｜Wir bitten um Verständnis für die Verspätung.｜班次延誤，敬請見諒。
N:Er+leb+nis｜Der Besuch im Weltraum war ein einmaliges Erlebnis.｜那趟太空之旅是獨一無二的經歷。
N:Geheim+nis｜Es ist kein Geheimnis, dass die Firma verkauft werden soll.｜公司要出售不是什麼秘密。
N:Er+laub+nis｜Ohne Erlaubnis darf man hier nicht filmen.｜未經許可不得在這裡拍攝。
N:Früh+ling｜Im Frühling steigt die Zahl der offenen Stellen.｜春天職缺會變多。
N:Flücht+ling｜Er kam als Flüchtling aus Syrien nach Deutschland.｜他以難民身分從敘利亞來到德國。
N:Lehr+ling｜Der Betrieb sucht vergeblich einen neuen Lehrling.｜那家公司一直找不到新學徒。
N:Lieb+ling｜Der junge Spieler ist der Liebling der Fans.｜那位年輕球員是球迷的最愛。
N:Neu+ling｜Als Neuling im Parlament muss sie noch viel lernen.｜身為國會新人，她還有很多要學。
N:Prüf+ling｜Jeder Prüfling hat zwei Stunden Zeit.｜每位考生有兩個小時。
N:Tourismus｜Der Tourismus ist die wichtigste Einnahmequelle der Insel.｜觀光是那座島最重要的收入來源。
N:Optimismus｜An den Börsen herrscht wieder Optimismus.｜股市又充滿樂觀氣氛。
N:Kapitalismus｜Das Buch kritisiert den modernen Kapitalismus.｜這本書批判現代資本主義。
N:Journalismus｜Guter Journalismus kostet Geld.｜好的新聞報導是要花錢的。
N:Rassismus｜Tausende demonstrierten gegen Rassismus.｜數千人示威反對種族歧視。
N:Mechanismus｜Der Mechanismus soll die Strompreise begrenzen.｜這個機制是為了限制電價。
N:König｜Der König empfängt heute den Bundespräsidenten.｜國王今天接見聯邦總統。
N:Honig｜Ich nehme lieber Honig statt Zucker in den Tee.｜我喝茶喜歡加蜂蜜而不是糖。
N:Essig｜Mit Essig lässt sich Kalk gut entfernen.｜用醋可以有效去除水垢。
N:Käfig｜Hühner im engen Käfig sind in der EU verboten.｜歐盟禁止把雞關在狹窄的籠子裡。
N:Pfennig｜Früher kostete ein Brötchen nur ein paar Pfennig.｜以前一個小麵包只要幾芬尼。
N:Lehr+er｜An vielen Schulen fehlen Lehrer.｜許多學校缺老師。
N:Fahr+er｜Der Fahrer des Lastwagens blieb unverletzt.｜卡車司機沒有受傷。
N:Sprech+er｜Ein Sprecher der Regierung bestätigte den Bericht.｜一名政府發言人證實了這則報導。
N:Arbeit+er｜Die Arbeiter fordern sichere Arbeitsplätze.｜工人要求有保障的工作。
N:Be+such+er｜Bitte melden Sie jeden Besucher am Empfang an.｜每位訪客都請在櫃檯登記。
N:Druck+er｜Er hat Drucker gelernt, heute arbeitet er am Computer.｜他學的是印刷，現在用電腦工作。
N:Mutter｜Ihre Mutter arbeitet als Richterin.｜她母親是法官。
N:Fenster｜Bitte schließen Sie abends alle Fenster.｜晚上請關好所有窗戶。
N:Messer｜Der Mann bedrohte die Kassiererin mit einem Messer.｜那名男子持刀威脅收銀員。
N:Praktikant｜Unser Praktikant betreut im Sommer den Blog.｜我們的實習生夏天負責部落格。
N:Demonstrant｜Ein Demonstrant wurde vorläufig festgenommen.｜一名示威者被暫時逮捕。
N:Repräsentant｜Er kam als Repräsentant seines Landes zur Trauerfeier.｜他代表國家出席追悼會。
N:Fabrikant｜Der Fabrikant ließ für seine Arbeiter Häuser bauen.｜那位工廠老闆為工人蓋房子。
N:Emigrant｜Als politischer Emigrant lebte er lange in Paris.｜身為政治流亡者，他在巴黎住了很久。
N:Restaurant｜Das Restaurant sucht dringend Personal.｜那家餐廳急需人手。
N:Student｜Als Student hatte er wenig Geld.｜他當學生的時候沒什麼錢。
N:Patient｜Der Patient muss noch eine Woche im Krankenhaus bleiben.｜病人還得住院一星期。
N:Präsident｜Der Präsident hält heute eine Rede an die Nation.｜總統今天向全國發表演說。
N:Dozent｜Der Dozent stellt die Folien nach der Vorlesung online.｜講師下課後會把投影片放上網。
N:Absolvent｜Als Absolvent findet man in der Branche leicht eine Stelle.｜在這個行業，畢業生很容易找到工作。
N:Konkurrent｜Unser größter Konkurrent hat die Preise gesenkt.｜我們最大的競爭對手降價了。
N:Talent｜Sie hat ein großes Talent für Sprachen.｜她很有語言天分。
N:Patent｜Die Firma hat ein Patent auf das Verfahren angemeldet.｜公司為這項製程申請了專利。
N:Journalist｜Der Journalist wurde in dem Land festgenommen.｜那名記者在該國遭到逮捕。
N:Spezialist｜Für die Reparatur brauchen wir einen Spezialisten.｜修理需要找專家。
N:Tourist｜Kaum ein Tourist kennt diese Strände.｜幾乎沒有遊客知道這些海灘。
N:Polizist｜Bei dem Einsatz wurde ein Polizist verletzt.｜一名警察在行動中受傷。
N:Optimist｜Trotz aller Krisen bleibt er ein Optimist.｜儘管危機不斷，他仍是個樂觀的人。
N:Pianist｜Der Pianist musste das Konzert absagen.｜那位鋼琴家不得不取消音樂會。
N:Haus+tür｜Die Haustür war nicht abgeschlossen.｜大門沒有鎖。
N:Bahn+hof｜Am Bahnhof warten Hunderte Reisende auf den Ersatzbus.｜數百名旅客在火車站等接駁公車。
N:Kranken+haus｜Drei Verletzte liegen noch im Krankenhaus.｜三名傷者還在醫院。
N:Arbeits+platz｜Viele fürchten um ihren Arbeitsplatz.｜許多人擔心丟掉工作。
N:Wörter+buch｜Das Wörterbuch kennt dieses Wort noch nicht.｜字典裡還沒有這個字。
N:Haupt+stadt｜In der Hauptstadt gab es heute große Proteste.｜首都今天有大規模抗議。
N:Demut｜Mit etwas mehr Demut hätte er die Wahl gewonnen.｜如果他謙遜一點，早就贏得選舉了。
N:An+mut｜Die Tänzerin bewegt sich mit großer Anmut.｜那位舞者的動作非常優雅。
N:Ant+wort｜Auf meine E-Mail habe ich keine Antwort bekommen.｜我的電子郵件沒有收到回覆。
A:mach+bar｜Der Zeitplan ist eng, aber machbar.｜時程很緊，但做得到。
A:ess+bar｜Nicht alle Pilze im Wald sind essbar.｜森林裡的菇不是每種都能吃。
A:brauch+bar｜Der Vorschlag ist durchaus brauchbar.｜這個提議確實可行。
A:er+reich+bar｜Ab Montag bin ich wieder telefonisch erreichbar.｜星期一起又可以打電話找到我。
A:lös+bar｜Das Problem ist nur gemeinsam lösbar.｜這個問題只有一起合作才能解決。
A:arbeits+los｜Nach der Pleite waren viele plötzlich arbeitslos.｜公司破產後，許多人突然失業。
A:sinn+los｜Ohne neue Daten ist diese Diskussion sinnlos.｜沒有新數據，這場討論就毫無意義。
A:kosten+los｜Die Beratung ist für Mitglieder kostenlos.｜會員諮詢免費。
A:hilf+los｜Die Behörden wirkten gegenüber dem Feuer hilflos.｜面對大火，當局顯得無能為力。
A:end+los｜Die Schlange vor dem Schalter war endlos.｜櫃檯前的隊伍長得看不到盡頭。
A:sinn+voll｜Eine Versicherung ist in diesem Fall sinnvoll.｜在這種情況下保個險很合理。
A:wert+voll｜Vielen Dank für diesen wertvollen Hinweis!｜謝謝您寶貴的提醒！
A:liebe+voll｜Er kümmert sich liebevoll um seine Eltern.｜他很貼心地照顧父母。
A:hoffnungs+voll｜Die ersten Testergebnisse klingen hoffnungsvoll.｜初步的測試結果聽起來很有希望。
A:er+folg+reich｜Die erfolgreiche Gründerin investiert nun in andere Firmen.｜那位成功的創業家現在投資其他公司。
A:hilf+reich｜Ihre Rückmeldung war für uns sehr hilfreich.｜您的意見對我們很有幫助。
A:ein+fluss+reich｜Er gilt als einflussreicher Berater des Präsidenten.｜他被視為總統身邊有影響力的顧問。
A:zahl+reich｜Trotz zahlreicher Warnungen fuhren viele in die Berge.｜儘管有許多警告，很多人還是上山了。
A:lehr+reich｜Der Besuch im Werk war für alle sehr lehrreich.｜參觀工廠讓大家收穫良多。
A:fett+arm｜Der Arzt empfiehlt ihm eine fettarme Ernährung.｜醫生建議他吃低脂飲食。
A:zucker+arm｜Zuckerarme Getränke verkaufen sich immer besser.｜低糖飲料賣得越來越好。
A:wasser+arm｜In wasserarmen Regionen wird die Landwirtschaft schwierig.｜在缺水的地區，農業變得很困難。
A:ver+kehrs+arm｜Sie wohnen in einer verkehrsarmen Straße am Park.｜他們住在公園旁一條車很少的街上。
A:salz+arm｜Bei hohem Blutdruck hilft salzarmes Essen.｜高血壓的人吃低鹽飲食有幫助。
A:regel+mäßig｜Die Geräte werden regelmäßig überprüft.｜這些設備會定期檢查。
A:plan+mäßig｜Der Zug kommt planmäßig um neun Uhr an.｜火車依時刻表九點抵達。
A:be+rufs+mäßig｜Wer berufsmäßig Auto fährt, braucht besondere Pausen.｜以開車為業的人需要特別的休息時間。
A:recht+mäßig｜Das Gericht hält die Kündigung für rechtmäßig.｜法院認為這次解雇是合法的。
A:ver+hältnis+mäßig｜Die Wahlbeteiligung war verhältnismäßig hoch.｜投票率相對偏高。
A:sehens+wert｜Auch die Altstadt ist sehenswert.｜老城區也值得一看。
A:lesens+wert｜Die Zeitung brachte ein lesenswertes Interview.｜報紙刊了一篇值得一讀的訪談。
A:emp+fehlens+wert｜Das kleine Hotel am Hafen ist wirklich empfehlenswert.｜港口邊那家小旅館真的很值得推薦。
A:be+merkens+wert｜Das ist ein bemerkenswerter Erfolg für eine so kleine Partei.｜對這麼小的政黨來說，這是了不起的成功。
A:lebens+wert｜Auch kleine Städte können sehr lebenswert sein.｜小城市也可以很宜居。
A:glaub+würdig｜Das Gericht hält den Zeugen für glaubwürdig.｜法院認為這名證人可信。
A:merk+würdig｜Mir kommt die ganze Sache merkwürdig vor.｜整件事我覺得很奇怪。
A:frag+würdig｜Die Firma arbeitet mit fragwürdigen Methoden.｜那家公司用可疑的手法做事。
A:ver+trauens+würdig｜Der Anbieter wirkt auf mich nicht vertrauenswürdig.｜這家業者讓我覺得不值得信任。
A:liebens+würdig｜Unsere liebenswürdige Gastgeberin zeigte uns die Stadt.｜親切的女主人帶我們逛了這座城市。
A:leistungs+fähig｜Das neue Rechenzentrum ist besonders leistungsfähig.｜新的資料中心效能特別強。
A:konkurrenz+fähig｜Mit diesen Kosten sind wir nicht mehr konkurrenzfähig.｜這樣的成本讓我們不再有競爭力。
A:lern+fähig｜Auch alte Programme können lernfähig sein.｜舊程式也可以有學習能力。
A:funktions+fähig｜Die Anlage ist wieder voll funktionsfähig.｜設備又完全恢復正常運作。
A:auf+merk+sam｜Eine aufmerksame Nachbarin rief die Polizei.｜一位細心的鄰居報了警。
A:spar+sam｜Der neue Motor ist besonders sparsam.｜新引擎特別省油。
A:be+deut+sam｜Das war eine bedeutsame Rede.｜那是一場意義重大的演說。
A:schweig+sam｜Der Zeuge blieb während der Befragung schweigsam.｜證人在訊問期間沉默寡言。
A:kind+lich｜Ihre kindliche Neugier hat sie nie verloren.｜她從未失去孩子般的好奇心。
A:kind+isch｜Sein Verhalten in der Sitzung war kindisch.｜他在會議上的行為很幼稚。
A:herr+lich｜Von hier oben hat man einen herrlichen Blick.｜從這上面看出去，景色絕佳。
A:herr+isch｜Mit seinem herrischen Ton macht er sich keine Freunde.｜他那種頤指氣使的口氣交不到朋友。
A:weib+lich｜In der Branche fehlen weibliche Führungskräfte.｜這個行業缺少女性主管。
A:weib+isch｜Früher galten lange Haare bei Männern als weibisch.｜以前男人留長髮會被說很娘。
A:heim+lich｜Er hat das Gespräch heimlich aufgenommen.｜他偷偷錄下了那段談話。
A:heim+isch｜Die heimische Wirtschaft leidet unter den Zöllen.｜本國經濟因關稅而受苦。
A:geist+lich｜Der Papst ist das geistliche Oberhaupt der Katholiken.｜教宗是天主教徒的精神領袖。
A:geist+ig｜Trotz ihres Alters ist sie geistig sehr fit.｜她雖然年紀大，頭腦仍很靈光。
A:ver+ständ+lich｜Können Sie das bitte verständlicher erklären?｜可以請您解釋得更好懂一點嗎？
A:ver+ständ+ig｜Zum Glück hatte ich eine verständige Chefin.｜幸好我的主管很明理。
A:zwei+täg+lich｜Die Post wird dort nur noch zweitäglich gebracht.｜那裡的郵件現在兩天才送一次。
A:zwei+täg+ig｜Sie nimmt an einem zweitägigen Seminar teil.｜她參加一個為期兩天的研討課。
A:schmerz+lich｜Die Niederlage war für die Partei eine schmerzliche Erfahrung.｜這次失敗對該黨是痛苦的經驗。
A:schmerz+haft｜Die Verletzung ist schmerzhaft, aber nicht gefährlich.｜這個傷很痛，但不危險。
A:kränk+lich｜Als Kind war er oft kränklich.｜他小時候常常生病。
A:krank+haft｜Er überprüft alles mit krankhaftem Misstrauen.｜他用近乎病態的不信任檢查一切。
A:ehr+lich｜Um ehrlich zu sein, überzeugt mich der Plan nicht.｜老實說，這個計畫說服不了我。
A:ehr+bar｜Er gab sich als ehrbarer Kaufmann aus.｜他假扮成一個正派的商人。
A:ehren+haft｜Es war eine ehrenhafte Entscheidung, zurückzutreten.｜辭職是個有擔當的決定。
A:ehr+geiz+ig｜Die Klimaziele sind sehr ehrgeizig.｜氣候目標訂得非常高。
A:glaub+haft｜Seine Erklärung klingt wenig glaubhaft.｜他的解釋聽起來不太可信。
A:gläub+ig｜Ihre Großeltern waren sehr gläubig.｜她的祖父母信仰很虔誠。
A:un+glaub+lich｜Das Tempo der Entwicklung ist unglaublich.｜發展的速度令人難以置信。
V:reparieren｜Der Mechaniker konnte den Aufzug schnell reparieren.｜技師很快就把電梯修好了。
V:informieren｜Bitte informieren Sie uns rechtzeitig über Änderungen.｜如有變動，請及時通知我們。
V:organisieren｜Wer organisiert dieses Jahr die Weihnachtsfeier?｜今年的耶誕聚會誰來籌辦？
V:funktionieren｜Das WLAN funktioniert seit heute Morgen nicht.｜無線網路從今天早上就不能用。
V:lächeln｜Auf dem Foto lächeln beide in die Kamera.｜照片上兩人都對著鏡頭微笑。
V:streicheln｜Darf ich Ihren Hund streicheln?｜我可以摸您的狗嗎？
V:klingeln｜Mitten in der Sitzung klingelte ein Handy.｜會議中途有人的手機響了。
V:hüsteln｜Der Redner hüstelte kurz und sprach dann weiter.｜講者輕咳一聲，然後繼續說。
V:kränkeln｜Die Wirtschaft kränkelt schon seit zwei Jahren.｜經濟已經疲弱兩年了。
V:tröpfeln｜Wasser tröpfelte langsam durch die Decke.｜水慢慢從天花板滴下來。
V:reinigen｜Eine Firma reinigt nachts die Büros.｜有一家公司晚上來打掃辦公室。
V:ent+schuldigen｜Entschuldigen Sie bitte die späte Antwort.｜請原諒我這麼晚才回覆。
V:ver+festigen｜Der Eindruck hat sich in den letzten Wochen verfestigt.｜這幾個星期以來，這種印象越來越深。
N:Zug｜Der Zug nach Berlin fällt heute leider aus.｜往柏林的火車今天很遺憾停駛。
N:An+zug｜Zum Vorstellungsgespräch trug er einen dunklen Anzug.｜他穿著深色西裝去面試。
N:Be+zug｜Mit Bezug auf Ihr Schreiben teilen wir Folgendes mit.｜關於您的來信，我們通知如下。
N:Um+zug｜Nach dem Umzug bekommen Sie eine neue Telefonnummer.｜搬遷後您會有新的電話號碼。
N:Vor+zug｜Das Modell hat den Vorzug, wenig Strom zu verbrauchen.｜這個機型的優點是省電。
N:Ent+zug｜Ihm droht der Entzug der Fahrerlaubnis.｜他可能會被吊銷駕照。
N:Aus+zug｜Beim Auszug muss die Wohnung sauber sein.｜搬出時公寓必須是乾淨的。
N:Ab+zug｜Nach Abzug der Steuern bleibt nicht viel übrig.｜扣掉稅之後剩下的不多。
N:Ver+stand｜Der Verstand sagt nein, das Herz sagt ja.｜理智說不，心裡卻說好。
N:Um+stand｜Dieser Umstand war dem Gericht nicht bekannt.｜法院並不知道這個情況。
N:Ab+stand｜Bitte halten Sie genug Abstand zum Vordermann.｜請和前面的人保持足夠的距離。
N:Wider+stand｜Gegen den Bau der Autobahn gibt es großen Widerstand.｜興建高速公路受到強烈的反對。
N:Auf+stand｜Der Aufstand wurde von der Armee niedergeschlagen.｜那場起義被軍隊鎮壓了。
N:Be+stand｜Der Bestand im Lager reicht noch zwei Wochen.｜倉庫的存貨還夠兩個星期。
V:um+stehen｜Neugierige umstanden die Unfallstelle.｜好奇的人圍在事故現場周圍。
N:Fall｜In diesem Fall gilt eine andere Regel.｜在這種情況下適用另一條規定。
N:Un+fall｜Bei dem Unfall wurden vier Menschen verletzt.｜那場車禍有四人受傷。
N:Zu+fall｜Es war kein Zufall, dass die Daten verschwunden sind.｜資料不見並不是巧合。
N:Ein+fall｜Der Einfall kam ihr unter der Dusche.｜這個點子是她洗澡時想到的。
N:Bei+fall｜Für den Vorschlag bekam sie viel Beifall.｜她的提議贏得許多掌聲。
N:Ab+fall｜Der Abfall wird künftig strenger getrennt.｜垃圾以後要分得更嚴格。
N:Aus+fall｜Der Ausfall der Server hat uns einen Tag gekostet.｜伺服器故障害我們損失了一天。
N:Vor+fall｜Die Polizei hat nach dem Vorfall Ermittlungen aufgenommen.｜事件發生後警方已展開調查。
V:zu|fallen｜Vor Müdigkeit fielen ihm fast die Augen zu.｜他累得眼睛快閉上了。
N:Schluss｜Zum Schluss beantworten wir gern Ihre Fragen.｜最後我們很樂意回答各位的問題。
N:Ab+schluss｜Viele Jugendliche verlassen die Schule ohne Abschluss.｜許多青少年沒有畢業就離開學校。
N:An+schluss｜Wegen der Verspätung habe ich den Anschluss verpasst.｜因為誤點，我錯過了轉乘班次。
N:Aus+schluss｜Der Partei droht der Ausschluss von der Wahl.｜該黨可能被排除在選舉之外。
N:Ver+schluss｜Der Verschluss der Flasche lässt sich nicht öffnen.｜這個瓶蓋打不開。
N:Griff｜Der Griff des Koffers ist abgebrochen.｜行李箱的把手斷了。
N:Be+griff｜Dieser Begriff wird oft falsch verwendet.｜這個概念常常被誤用。
N:Ein+griff｜Kritiker sehen darin einen Eingriff in die Pressefreiheit.｜批評者認為這是對新聞自由的干預。
N:Zu+griff｜Nur zwei Mitarbeiter haben Zugriff auf diese Daten.｜只有兩名員工可以存取這些資料。
N:Über+griff｜Nach den Übergriffen auf Journalisten ermittelt die Polizei.｜記者遭到攻擊後，警方展開調查。
N:Miss+griff｜Die Wahl dieses Beraters war ein Missgriff.｜選這位顧問是個失策。
N:Spruch｜An der Wand hing ein kluger Spruch.｜牆上掛著一句有智慧的格言。
N:An+spruch｜Teilzeitkräfte haben ebenfalls Anspruch auf Urlaub.｜兼職員工同樣有權休假。
N:Wider+spruch｜Seine Aussage steht im Widerspruch zu den Fakten.｜他的說法和事實互相矛盾。
N:Ein+spruch｜Gegen den Bescheid können Sie Einspruch einlegen.｜您可以對這份公文提出異議。
N:Aus+spruch｜Der berühmte Ausspruch stammt gar nicht von Einstein.｜那句名言根本不是愛因斯坦說的。
N:Zu+spruch｜Die Aktion fand viel Zuspruch in der Bevölkerung.｜這項活動得到民眾很多支持。
N:Auf+trag｜Die Werft hat einen großen Auftrag aus Asien bekommen.｜造船廠接到一筆來自亞洲的大訂單。
N:Be+trag｜Überweisen Sie den Betrag bitte bis Monatsende.｜請在月底前匯出這筆金額。
N:An+trag｜Der Antrag wurde mit großer Mehrheit abgelehnt.｜這項提案以懸殊的票數遭到否決。
N:Vor+trag｜Ihr Vortrag über künstliche Intelligenz war ausgebucht.｜她那場談人工智慧的演講座無虛席。
N:Er+trag｜Der Ertrag der Weizenernte ist dieses Jahr gering.｜今年小麥的收成量很少。
N:Ein+trag｜Im Kalender fehlt noch ein Eintrag für Freitag.｜行事曆上星期五還沒有紀錄。
N:An+nahme｜Die Planung beruht auf einer falschen Annahme.｜這個規劃建立在錯誤的假設上。
N:Aus+nahme｜Für Notfälle machen wir eine Ausnahme.｜遇到緊急情況我們可以破例。
N:Teil+nahme｜Die Teilnahme an der Schulung ist Pflicht.｜參加這個訓練是必須的。
N:Auf+nahme｜Die Aufnahme zeigt den Täter vor dem Geschäft.｜錄影畫面拍到嫌犯在店門口。
N:Ab+nahme｜Die Behörde meldet eine leichte Abnahme der Fälle.｜主管機關通報案例略為減少。
N:Über+nahme｜Die Übernahme durch den Konkurrenten ist gescheitert.｜競爭對手的收購失敗了。
N:An+kunft｜Nach der Ankunft gehen wir direkt ins Hotel.｜抵達後我們直接去飯店。
N:Zu+kunft｜Niemand weiß, wie die Arbeit der Zukunft aussieht.｜沒有人知道未來的工作會是什麼樣子。
N:Her+kunft｜Auf dem Etikett steht die Herkunft des Fleisches.｜標籤上寫著肉的產地。
N:Unter+kunft｜Die Firma zahlt Reise und Unterkunft.｜公司負擔旅費和住宿。
N:Zusammen+kunft｜Bei der Zusammenkunft wurde kein Beschluss gefasst.｜那次會晤沒有做出決議。
V:her|kommen｜Woher kommen die ganzen Gerüchte her?｜這些謠言都是從哪裡來的？
N:Gabe｜Sie hat die Gabe, schwierige Dinge einfach zu erklären.｜她有把困難的事講得簡單的天賦。
N:An+gabe｜Nach Angaben der Polizei gab es keine Verletzten.｜根據警方說法，沒有人受傷。
N:Ab+gabe｜Die Abgabe der Unterlagen ist bis Freitag möglich.｜文件可以在星期五前繳交。
N:Ein+gabe｜Nach der Eingabe des Codes öffnet sich die Tür.｜輸入代碼後門就會打開。
N:Über+gabe｜Bei der Übergabe der Wohnung gab es keine Probleme.｜交屋時沒有任何問題。
N:Wieder+gabe｜Bei der Wiedergabe des Videos gibt es keinen Ton.｜播放影片時沒有聲音。
N:Schlag｜Die Schließung ist ein schwerer Schlag für die Region.｜關廠對那個地區是沉重的打擊。
N:Auf+schlag｜Für Lieferungen am Samstag wird ein Aufschlag berechnet.｜星期六送貨要加價。
N:Um+schlag｜Der Brief steckte in einem braunen Umschlag.｜那封信裝在一個棕色信封裡。
N:Zu+schlag｜Für Nachtarbeit bekommt man einen Zuschlag.｜上夜班有津貼。
N:Ein+schlag｜Beim Einschlag der Rakete wurde niemand verletzt.｜飛彈擊中時沒有人受傷。
N:Schrift｜Die Schrift auf dem Bildschirm ist zu klein.｜螢幕上的字太小了。
N:Vor+schrift｜Die neue Vorschrift gilt ab dem ersten Januar.｜新規定從一月一日起適用。
N:Unter+schrift｜Auf dem Vertrag fehlt noch die Unterschrift des Chefs.｜合約上還缺老闆的簽名。
N:Über+schrift｜Die Überschrift passt nicht zum Inhalt des Artikels.｜標題和文章內容不符。
N:Ab+schrift｜Legen Sie eine beglaubigte Abschrift der Urkunde bei.｜請附上經認證的證書副本。
N:An+schrift｜Bitte prüfen Sie, ob die Anschrift stimmt.｜請確認地址是否正確。
N:Auf+schrift｜Auf dem Karton klebt die Aufschrift Vorsicht Glas.｜箱子上貼著「小心玻璃」的字樣。
V:an|schreiben｜Wir haben alle Kunden per E-Mail angeschrieben.｜我們用電子郵件聯絡了所有客戶。
N:Bruch｜Der Streit führte zum Bruch der Koalition.｜那場爭執導致聯盟破裂。
N:Aus+bruch｜Seit dem Ausbruch des Krieges sind Millionen geflohen.｜戰爭爆發以來，已有數百萬人逃離。
N:Ein+bruch｜Bei dem Einbruch wurden mehrere Computer gestohlen.｜那起竊案有好幾臺電腦被偷。
N:Ab+bruch｜Nach dem Abbruch der Gespräche droht ein Streik.｜談判中斷後，可能會發生罷工。
N:Auf+bruch｜Kurz vor dem Aufbruch begann es zu regnen.｜出發前不久開始下雨。
N:Durch+bruch｜Forschern ist ein Durchbruch in der Krebstherapie gelungen.｜研究人員在癌症治療上取得重大突破。
N:Um+bruch｜Die Autoindustrie befindet sich in einem tiefen Umbruch.｜汽車業正處於劇烈的轉型。
N:Zusammen+bruch｜Der Zusammenbruch der Bank löste eine Krise aus.｜那家銀行倒閉引發了一場危機。
N:Fahrt｜Die Fahrt nach Hamburg dauert knapp zwei Stunden.｜到漢堡的車程將近兩個小時。
N:Ab+fahrt｜Bitte seien Sie zehn Minuten vor der Abfahrt da.｜請在發車前十分鐘到。
N:Aus+fahrt｜Nehmen Sie die nächste Ausfahrt rechts.｜請走下一個右邊的出口。
N:Ein+fahrt｜Ein Lieferwagen blockiert die Einfahrt zum Parkhaus.｜一輛貨車擋住了停車場入口。
N:Durch+fahrt｜Für Lastwagen ist die Durchfahrt verboten.｜禁止卡車通行。
N:An+fahrt｜Die Anfahrt mit der Bahn ist am einfachsten.｜搭火車前往最方便。
N:Über+fahrt｜Die Überfahrt zur Insel dauert vierzig Minuten.｜渡海到島上要四十分鐘。
N:Zu+fahrt｜Die Zufahrt zum Krankenhaus muss frei bleiben.｜通往醫院的車道必須保持暢通。
N:Gang｜Der Kopierer steht am Ende des Ganges.｜影印機在走廊盡頭。
N:Aus+gang｜Der Ausgang befindet sich hinten links.｜出口在左後方。
N:Ein+gang｜Bitte warten Sie am Eingang auf mich.｜請在入口等我。
N:Zu+gang｜Alle Kinder sollen Zugang zu Bildung haben.｜所有孩子都應該有受教育的機會。
N:Vor+gang｜Der ganze Vorgang dauert nur wenige Minuten.｜整個過程只要幾分鐘。
N:Über+gang｜Der Übergang vom Studium in den Beruf ist nicht leicht.｜從學校過渡到職場並不容易。
N:Unter+gang｜Der Untergang der Titanic beschäftigt die Menschen bis heute.｜鐵達尼號沉沒至今仍受人關注。
N:Durch+gang｜Bitte stellen Sie nichts in den Durchgang.｜請不要在通道上放東西。
N:Sicht｜Aus Sicht der Opposition ist der Plan zu teuer.｜在反對黨看來，這個計畫太貴。
N:Aus+sicht｜Die Aussicht vom Turm ist beeindruckend.｜從塔上看出去的景色令人驚艷。
N:Ein+sicht｜Späte Einsicht ist besser als gar keine.｜醒悟得晚總比不醒悟好。
N:Über+sicht｜Die Tabelle gibt eine Übersicht über alle Kosten.｜這張表列出所有費用的總覽。
N:Rück+sicht｜Bitte nehmen Sie Rücksicht auf Ihre Nachbarn.｜請顧慮到您的鄰居。
N:Vor+sicht｜Bei unbekannten Links ist Vorsicht geboten.｜看到不明連結要小心。
N:Auf+sicht｜Die Aufsicht hat der Bank eine Strafe auferlegt.｜監管機關對那家銀行處以罰款。
V:werfen｜Einige Fans warfen Flaschen auf das Spielfeld.｜有些球迷把瓶子丟到球場上。
N:Wurf｜Mit einem starken Wurf gewann sie die Medaille.｜她以強勁的一擲贏得獎牌。
N:Ein+wurf｜Der Einwurf von Werbung ist hier verboten.｜此處禁止投遞廣告。
N:Aus+wurf｜Der Auswurf des Vulkans erreichte mehrere Kilometer Höhe.｜火山噴出物高達數公里。
N:Ab+wurf｜Der Abwurf von Hilfsgütern begann am Morgen.｜救援物資的空投在早上開始。
V:ent+werfen｜Eine junge Architektin hat das Gebäude entworfen.｜那棟建築由一位年輕的女建築師設計。
V:ein|werfen｜Werfen Sie den Brief bitte noch heute ein.｜請今天就把信投進郵筒。
V:fließen｜Viel Geld fließt in die Forschung.｜大筆資金流入研究。
N:Fluss｜Der Fluss ist nach dem Regen über die Ufer getreten.｜雨後河水溢出了河岸。
N:Ein+fluss｜Soziale Medien haben großen Einfluss auf Jugendliche.｜社群媒體對青少年有很大的影響。
N:Über+fluss｜Wasser gibt es in dieser Region im Überfluss.｜這個地區水資源充沛。
N:Ab+fluss｜Der Abfluss in der Küche ist verstopft.｜廚房的排水口塞住了。
N:Zu+fluss｜Der Zufluss von Kapital hat die Preise erhöht.｜資金流入推高了價格。
N:Aus+fluss｜Am Ausfluss des Sees steht eine alte Mühle.｜湖水流出的地方有一座老磨坊。
V:ein|fließen｜Ihre Vorschläge sind in den Bericht eingeflossen.｜您的建議已納入報告。
V:ab|fließen｜Das Hochwasser fließt nur langsam ab.｜洪水退得很慢。
V:zu|fließen｜Der Region sollen zusätzliche Mittel zufließen.｜額外的經費將流向該地區。
V:schießen｜Der Stürmer schoss in der letzten Minute das Tor.｜前鋒在最後一分鐘踢進一球。
N:Schuss｜Zeugen hörten mehrere Schüsse.｜目擊者聽到好幾聲槍響。
N:Be+schuss｜Die Stadt steht seit Tagen unter Beschuss.｜那座城市連日遭到砲擊。
N:Über+schuss｜Der Bund hat im letzten Jahr einen Überschuss erzielt.｜聯邦政府去年有預算盈餘。
N:Vor+schuss｜Er bat seinen Arbeitgeber um einen Vorschuss.｜他向雇主要求預支薪水。
N:Aus+schuss｜Der Ausschuss hört heute mehrere Zeugen an.｜委員會今天要聽取幾名證人的說法。
N:Ab+schuss｜Der Abschuss der Drohne wurde inzwischen bestätigt.｜無人機遭擊落的消息已獲證實。
V:zu|schießen｜Für das neue Auto haben ihr die Eltern etwas zugeschossen.｜她買新車，父母補貼了一點錢。
V:be+schießen｜Die Armee hat erneut den Hafen beschossen.｜軍隊再度砲轟港口。
V:vor|schießen｜Kannst du mir das Geld bis morgen vorschießen?｜你可以先幫我墊錢到明天嗎？
V:ab|schießen｜Die Luftabwehr hat in der Nacht zehn Drohnen abgeschossen.｜防空部隊夜裡擊落了十架無人機。
N:Vor+freud+e｜Die Vorfreude auf den Urlaub hilft mir durch die Woche.｜對假期的期待幫我撐過這一週。
N:Warte+zeit｜Die Wartezeit für einen Facharzttermin beträgt oft Monate.｜看專科醫生常常要等好幾個月。
A:zu+verlässig｜Wir suchen einen zuverlässigen Lieferanten.｜我們在找一家可靠的供應商。
N:Konzentration｜Bei dem Lärm lässt meine Konzentration schnell nach.｜這麼吵，我的專注力很快就下降。
N:Acht+ung｜Achtung, eine Durchsage für alle Reisenden!｜各位旅客請注意，以下是廣播！
N:Vor+bereit+ung｜Die Vorbereitung auf die Messe kostet viel Zeit.｜準備展覽要花很多時間。
N:Ver+trauen｜Das Vertrauen in die Regierung ist stark gesunken.｜民眾對政府的信任大幅下降。
N:Stolz｜Voller Stolz zeigte sie uns ihr erstes Produkt.｜她滿懷驕傲地給我們看她的第一個產品。
N:Neu+gier｜Aus reiner Neugier klickte er auf den Link.｜他純粹出於好奇點了那個連結。
N:Neid｜Der Erfolg der Firma weckt auch Neid.｜那家公司的成功也引來嫉妒。
N:Ver+zicht｜Der Verzicht auf Fleisch fällt vielen schwer.｜不吃肉對很多人來說很難。
N:Hin+weis｜Die Polizei bittet um Hinweise aus der Bevölkerung.｜警方請民眾提供線索。
N:Glaube｜Der Glaube an den Fortschritt war damals groß.｜當時人們對進步深信不疑。
N:Ge+wohn+heit｜Aus Gewohnheit nahm er den alten Weg zur Arbeit.｜他習慣性地走了以前上班的路。
N:Be+teilig+ung｜Die Beteiligung an der Wahl lag bei siebzig Prozent.｜這次選舉的投票率是百分之七十。
N:Ärger｜Wegen der falschen Rechnung gab es viel Ärger.｜因為帳單錯誤，惹出很多麻煩。
N:Warn+ung｜Trotz der Warnung vor Lawinen gingen sie los.｜儘管有雪崩警告，他們還是出發了。
N:Frage｜Auf diese Frage hatte der Minister keine Antwort.｜部長答不出這個問題。
N:Sehn+sucht｜Aus Sehnsucht nach der Familie zog sie zurück.｜她因為想念家人而搬回去。
N:Ab+hängig+keit｜Europa will die Abhängigkeit von russischem Gas beenden.｜歐洲想結束對俄羅斯天然氣的依賴。
N:Traum｜Der Traum vom eigenen Haus wird immer teurer.｜擁有自己房子的夢想越來越貴。
N:Ver+gleich｜Im Vergleich zum Vorjahr ist der Gewinn gestiegen.｜和去年相比，獲利增加了。
N:Zu+frieden+heit｜Die Umfrage misst die Zufriedenheit der Mitarbeiter.｜這份問卷調查員工的滿意度。
N:Ent+schuldig+ung｜Die Zeitung verlangt eine Entschuldigung vom Sender.｜報社要求電視臺道歉。
N:Ein+lad+ung｜Vielen Dank für die Einladung zu Ihrer Feier!｜謝謝您邀請我參加慶祝會！
N:Investition｜Die Investition hat sich schon nach einem Jahr gelohnt.｜這筆投資一年後就值回票價了。
N:Protest｜Der Protest gegen die Rentenreform wird lauter.｜反對年金改革的聲浪越來越大。
N:Ver+stoß｜Jeder Verstoß gegen die Regeln wird bestraft.｜任何違規行為都會受到處罰。
N:Mann｜Ein unbekannter Mann hat die Kasse gestohlen.｜一名身分不明的男子偷走了收銀機。
N:Vater｜Mein Vater geht nächstes Jahr in Rente.｜我父親明年退休。
N:Wein｜Zum Essen passt ein trockener Wein.｜這道菜適合配不甜的葡萄酒。
N:Freund｜Ein Freund hat mir die Stelle empfohlen.｜一位朋友向我推薦了這個職位。
N:Berg｜Vom Berg aus sieht man bis zum Meer.｜從山上可以一直看到海。
N:Film｜Der Film läuft ab Donnerstag im Kino.｜那部電影星期四起上映。
N:Tag｜Der Tag der Entscheidung rückt näher.｜做決定的日子越來越近。
N:Tisch｜Alle Vorschläge liegen jetzt auf dem Tisch.｜所有提案現在都攤在桌上了。
N:Platz｜Ist dieser Platz noch frei?｜這個位子還空著嗎？
N:Apfel｜Sie isst jeden Tag einen Apfel im Büro.｜她每天在辦公室吃一顆蘋果。
N:Hund｜Der Hund hat die Vermisste im Wald gefunden.｜那隻狗在森林裡找到了失蹤的女子。
N:Arzt｜Der Arzt hat mich für drei Tage krankgeschrieben.｜醫生開了三天的病假單給我。
N:Kaffee｜Der Preis für Kaffee ist auf ein Rekordhoch gestiegen.｜咖啡價格漲到歷史新高。
N:Kollege｜Ein Kollege vertritt mich während des Urlaubs.｜我休假時由一位同事代班。
N:Mensch｜Kein Mensch weiß, wie lange der Krieg noch dauert.｜沒有人知道戰爭還要持續多久。
N:Nachbar｜Unser Nachbar nimmt die Pakete für uns an.｜我們的鄰居會幫我們收包裹。
N:Herr｜Herr Weber ist gerade in einer Besprechung.｜韋伯先生正在開會。
N:Buchstabe｜Das Passwort muss einen großen Buchstaben enthalten.｜密碼必須包含一個大寫字母。
N:Löwe｜Aus dem Zoo ist ein junger Löwe entkommen.｜有一隻年輕的獅子從動物園逃走了。
N:Kunde｜Der Kunde hat sich über die Lieferung beschwert.｜那位顧客對送貨提出抱怨。
N:Biologe｜Der Biologe erforscht das Verhalten von Wölfen.｜那位生物學家研究狼的行為。
N:Soldat｜Bei dem Angriff wurde ein Soldat getötet.｜一名士兵在攻擊中喪生。
N:Frau｜Zum ersten Mal führt eine Frau den Konzern.｜那家集團首次由女性領導。
N:Wohn+ung｜Eine bezahlbare Wohnung zu finden ist in München schwer.｜在慕尼黑很難找到負擔得起的公寓。
N:Stadt｜Die Stadt plant neue Radwege.｜市政府計畫興建新的自行車道。
N:Straße｜Aktivisten haben die Straße blockiert.｜活動人士封鎖了道路。
N:Arbeit｜Nach der Arbeit treffe ich mich mit Kollegen.｜下班後我和同事碰面。
N:Zeit｜Uns läuft die Zeit davon.｜我們的時間不夠了。
N:Hand｜Die beiden Minister gaben sich die Hand.｜兩位部長握了手。
N:Idee｜Wer hatte die Idee zu diesem Projekt?｜這個專案是誰的點子？
N:Kind｜Jedes fünfte Kind ist von Armut bedroht.｜每五個孩子就有一個面臨貧困。
N:Auto｜Immer mehr Menschen teilen sich ein Auto.｜越來越多人共用一輛車。
N:Haus｜Das Haus wurde bei dem Brand völlig zerstört.｜那棟房子在火災中全毀。
N:Wasser｜Nach dem Sturm gab es tagelang kein Wasser.｜暴風雨後停水好幾天。
N:Zimmer｜Das Zimmer ist für zwei Nächte reserviert.｜房間訂了兩晚。
N:Buch｜Ihr neues Buch steht auf der Bestsellerliste.｜她的新書登上了暢銷榜。
N:Jahr｜Im nächsten Jahr sollen die Löhne steigen.｜明年薪資應該會調漲。
N:Land｜Das Land leidet unter einer schweren Dürre.｜該國正受到嚴重乾旱之苦。
N:Ge+setz｜Der Bundestag hat das Gesetz am Freitag beschlossen.｜聯邦議院星期五通過了這項法律。
N:Herz｜Regelmäßige Bewegung ist gut für das Herz.｜規律運動對心臟有益。
N:Zahn｜Der Zahn muss leider gezogen werden.｜很遺憾，這顆牙必須拔掉。
N:Salz｜An der Suppe fehlt noch etwas Salz.｜湯裡還少一點鹽。
V:essen｜Mittags essen wir meistens in der Kantine.｜我們中午大多在員工餐廳吃飯。
N:Fuß｜Der Stürmer hat sich am Fuß verletzt.｜那名前鋒腳受傷了。
N:Hitze｜Wegen der Hitze bleiben heute viele Schulen geschlossen.｜因為高溫，今天許多學校停課。
N:Stein｜Unbekannte warfen einen Stein auf das Fahrzeug.｜有不明人士朝車輛丟石頭。
N:Stern｜Das Hotel hat einen weiteren Stern bekommen.｜那家飯店又多了一顆星。
N:Nacht｜In der Nacht sinken die Temperaturen unter null.｜夜裡氣溫會降到零度以下。
A:treu｜Viele Leser sind der Zeitung seit Jahren treu.｜許多讀者多年來都是這份報紙的忠實讀者。
N:Winter｜Im Winter ist der Pass oft gesperrt.｜那個山口冬天常常封閉。
N:Pfad｜Ein schmaler Pfad führt hinunter zum See.｜一條窄窄的小徑通往湖邊。
N:Tropfen｜Geben Sie zwei Tropfen Öl auf das Schloss.｜在鎖上滴兩滴油。
N:Schiff｜Das Schiff hat Weizen aus der Ukraine geladen.｜那艘船載著烏克蘭的小麥。
A:offen｜Die Frage der Finanzierung ist noch offen.｜資金的問題還沒有定論。
N:Waffe｜Bei der Kontrolle fand die Polizei eine Waffe.｜警方在盤查時發現一件武器。
A:scharf｜Die Opposition übt scharfe Kritik an dem Vorhaben.｜反對黨對這項計畫提出尖銳的批評。
V:springen｜Mehrere Bewohner sprangen aus dem Fenster.｜好幾名住戶從窗戶跳下。
V:spinnen｜Früher spann man die Wolle zu Hause.｜以前的人在家裡紡羊毛。
V:machen｜Wir machen heute etwas früher Schluss.｜我們今天早一點下班。
N:Woche｜In einer Woche beginnt die Fußball-WM.｜一個星期後世界盃足球賽就開打。
N:Milch｜Die Bauern bekommen für ihre Milch zu wenig Geld.｜酪農賣牛奶拿到的錢太少。
V:wachen｜Eine Krankenschwester wachte die ganze Nacht bei ihm.｜一位護理師整夜守在他身邊。
V:trinken｜Bei dieser Hitze sollte man viel trinken.｜這麼熱的天氣應該多喝水。
N:Werk｜Der Autobauer schließt sein Werk in Belgien.｜那家車廠要關閉比利時的工廠。
N:Tür｜Die Tür lässt sich nur mit einer Karte öffnen.｜這扇門只能用卡片打開。
N:Tochter｜Seine Tochter übernimmt bald die Firma.｜他女兒很快就要接手公司。
A:tief｜Das Land steckt in einer tiefen Krise.｜該國陷入深重的危機。
V:tun｜Die Politik muss mehr für Familien tun.｜政治人物必須為家庭多做一些事。
A:gut｜Die Wirtschaft hat sich gut entwickelt.｜經濟發展得很好。
N:Brot｜Das Brot ist schon wieder teurer geworden.｜麵包又變貴了。
N:Bett｜In dem Krankenhaus ist kein Bett mehr frei.｜那家醫院已經沒有空床了。
N:Wind｜Der Wind treibt das Feuer auf die Stadt zu.｜風把火勢往城市吹。
A:dick｜Das Eis auf dem See ist noch nicht dick genug.｜湖上的冰還不夠厚。
A:dünn｜Die Personaldecke in den Kliniken ist sehr dünn.｜醫院的人力非常吃緊。
N:Ding｜Vor der Abreise muss ich noch ein paar Dinge erledigen.｜出發前我還得處理幾件事。
N:Durst｜Nach dem Lauf hatten alle großen Durst.｜跑完步後大家都很渴。
N:Bruder｜Ihr älterer Bruder lebt in Kanada.｜她哥哥住在加拿大。
N:Erde｜Die Erde wird jedes Jahr wärmer.｜地球一年比一年熱。
N:Bad｜Die Wohnung hat zwei Zimmer, Küche und Bad.｜這間公寓有兩房、廚房和浴室。
N:Wetter｜Das Wetter bleibt bis zum Wochenende wechselhaft.｜到週末前天氣都不穩定。
V:haben｜Haben Sie morgen kurz Zeit für ein Gespräch?｜您明天有空簡短談一下嗎？
V:leben｜Immer mehr Menschen leben allein.｜越來越多人獨自生活。
V:lieben｜Sie liebt ihren Beruf, trotz der vielen Überstunden.｜雖然常加班，她還是熱愛自己的工作。
V:treiben｜Die hohen Energiepreise treiben die Kosten nach oben.｜高能源價格把成本往上推。
N:Silber｜Die Läuferin gewann bei Olympia Silber.｜那位跑者在奧運奪得銀牌。
N:Grab｜Am Grab legten viele Menschen Blumen nieder.｜許多人在墓前獻花。
N:Leber｜Zu viel Alkohol schadet der Leber.｜喝太多酒傷肝。
N:Taube｜Die weiße Taube ist ein Zeichen des Friedens.｜白鴿是和平的象徵。
V:weben｜In der Werkstatt weben Frauen traditionelle Teppiche.｜婦女們在工坊裡編織傳統地毯。
N:Ofen｜Der Kuchen muss noch zehn Minuten im Ofen bleiben.｜蛋糕還要在烤箱裡烤十分鐘。
N:Schaufel｜Mit einer Schaufel räumte er den Schnee weg.｜他用鏟子把雪清掉。
N:Hafen｜Im Hafen warten Dutzende Schiffe auf die Einfahrt.｜數十艘船在等著進港。
V:schlafen｜Seit dem Schichtwechsel schlafe ich schlecht.｜換班之後我就睡不好。
N:Schleim｜Bei einer Erkältung bildet sich viel Schleim.｜感冒時會有很多痰。
N:Schlitz｜Stecken Sie die Karte bitte in den Schlitz.｜請把卡片插進插槽。
V:schlüpfen｜Der Dieb schlüpfte durch eine offene Hintertür.｜小偷從一扇開著的後門溜進去。
V:schlummern｜In den Daten schlummern noch viele Erkenntnisse.｜資料裡還藏著許多待發掘的洞見。
A:schmal｜Die Straße ist zu schmal für zwei Busse.｜那條路太窄，兩輛公車會不了車。
N:Schmied｜Im Dorf gibt es noch einen echten Schmied.｜村裡還有一位真正的鐵匠。
V:schmieren｜Unbekannte schmierten Parolen an die Wand.｜有不明人士在牆上亂塗標語。
V:schmelzen｜Die Gletscher schmelzen schneller als erwartet.｜冰河融化得比預期快。
V:schmeißen｜Er schmiss den Brief ungelesen in den Papierkorb.｜他信沒看就扔進垃圾桶。
N:Schnee｜Auf den Bergen liegt schon Schnee.｜山上已經積雪了。
N:Schnecke｜Eine Schnecke braucht für einen Meter mehrere Minuten.｜蝸牛爬一公尺要好幾分鐘。
N:Schnauze｜Der Hund hat eine weiße Schnauze.｜那隻狗的嘴鼻部是白的。
V:schnappen｜Er schnappte seine Tasche und rannte zum Zug.｜他抓起包包就跑去趕火車。
V:schnarchen｜Mein Zimmernachbar schnarcht jede Nacht.｜我的室友每天晚上都打呼。
V:schnüffeln｜Der Hund schnüffelte an jedem Koffer.｜那隻狗嗅遍每個行李箱。
V:schwimmen｜Im See darf man wieder schwimmen.｜那座湖又開放游泳了。
N:Schwan｜Auf dem Teich schwimmt ein weißer Schwan.｜池塘上游著一隻白天鵝。
V:schwören｜Der Zeuge schwor, die Wahrheit zu sagen.｜證人發誓會說實話。
N:Schweiß｜Ihm lief der Schweiß über das Gesicht.｜汗水從他臉上流下來。
N:Schwert｜In der Vitrine liegt ein altes Schwert.｜展示櫃裡放著一把古劍。
V:schwingen｜Die Fans schwangen ihre Fahnen.｜球迷揮舞著旗幟。
A:süß｜Viele Getränke sind einfach zu süß.｜很多飲料就是太甜了。
N:Produktion｜Die Produktion wird ins Ausland verlagert.｜生產要移到國外。
V:realisieren｜Das Projekt lässt sich ohne Fördergeld nicht realisieren.｜沒有補助款，這個計畫無法實現。
V:modernisieren｜Die Bahn will ihre alten Strecken modernisieren.｜德鐵要更新老舊的路線。
V:stabilisieren｜Die Maßnahmen sollen die Preise stabilisieren.｜這些措施是為了穩定物價。
V:normalisieren｜Die Lage an den Flughäfen normalisiert sich langsam.｜機場的情況慢慢恢復正常。
A:elektrisch｜Das Lager wird mit elektrischen Gabelstaplern betrieben.｜倉庫使用電動堆高機。
A:automatisch｜Das Licht geht nach zehn Minuten automatisch aus.｜燈十分鐘後會自動關閉。
A:demokratisch｜Die Opposition fordert freie und demokratische Wahlen.｜反對派要求自由民主的選舉。
A:dynamisch｜Wir suchen Verstärkung für unser dynamisches Team.｜我們充滿活力的團隊正在徵人。
A:fantastisch｜Das Ergebnis der Kampagne ist fantastisch.｜這次活動的成果好極了。
A:optimistisch｜Die Forscher sind vorsichtig optimistisch.｜研究人員持審慎樂觀的態度。
A:logisch｜Seine Erklärung klingt logisch.｜他的解釋聽起來合乎邏輯。
A:praktisch｜Die App ist im Alltag sehr praktisch.｜這個應用程式在日常生活中很實用。
A:politisch｜Der politische Druck auf die Ministerin wächst.｜部長承受的政治壓力越來越大。
A:historisch｜Heute ist ein historischer Tag für das Land.｜今天對該國來說是歷史性的一天。
A:kritisch｜Der Zustand des Patienten ist weiterhin kritisch.｜病人的情況仍然危急。
N:Toleranz｜Gegenüber Gewalt darf es keine Toleranz geben.｜對暴力絕不能容忍。
N:Eleganz｜Das Gebäude besticht durch seine schlichte Eleganz.｜那棟建築以簡約的優雅取勝。
N:Intelligenz｜Künstliche Intelligenz verändert viele Berufe.｜人工智慧正在改變許多職業。
A:aktiv｜Sie ist seit Jahren in der Gewerkschaft aktiv.｜她多年來在工會很活躍。
A:positiv｜Die Börse reagierte positiv auf die Nachricht.｜股市對這則消息反應正面。
A:negativ｜Die Folgen für die Umwelt wären sehr negativ.｜對環境的影響會非常負面。
A:kreativ｜In der Werbung braucht man kreative Köpfe.｜廣告業需要有創意的人才。
A:intensiv｜Nach intensiven Verhandlungen gab es eine Einigung.｜經過密集談判後達成了協議。
V:sich be+freunden｜Im Sprachkurs hat sie sich mit einer Japanerin befreundet.｜她在語言課上和一位日本人成了朋友。
A:be+liebt｜Die Insel ist bei Touristen sehr beliebt.｜那座島很受遊客歡迎。
V:be+lagern｜Reporter belagern seit Stunden das Hotel.｜記者已經包圍飯店好幾個小時。
V:ver+gessen｜Ich habe völlig vergessen, die Rechnung zu bezahlen.｜我完全忘了付帳單。
V:ver+bieten｜Die Schule hat Handys im Unterricht verboten.｜學校禁止上課使用手機。
A:ver+loren｜Das Spiel ist noch nicht verloren.｜比賽還沒輸。
V:wider+rufen｜Der Zeuge hat seine Aussage widerrufen.｜證人撤回了證詞。
N:Wider+ruf｜Ein Widerruf ist innerhalb von zwei Wochen möglich.｜兩週內可以撤銷。
V:sich wider+setzen｜Die Mitarbeiter widersetzten sich den neuen Regeln.｜員工抗拒新規定。
V:über+lasten｜Die vielen Anfragen haben den Server überlastet.｜大量的請求讓伺服器超載了。
V:über+winden｜Die beiden Länder wollen alte Konflikte überwinden.｜兩國想化解過去的衝突。
V:über+holen｜China hat Deutschland beim Export von Autos überholt.｜中國的汽車出口已經超越德國。
V:über+schätzen｜Viele überschätzen ihre eigenen Fähigkeiten.｜很多人高估自己的能力。
V:unter+schätzen｜Man sollte diese Gefahr nicht unterschätzen.｜不應該低估這種危險。
V:unter+streichen｜Bitte unterstreichen Sie die wichtigsten Wörter.｜請把最重要的字畫底線。
V:unter+treiben｜Schwierig ist noch untertrieben, die Lage ist katastrophal.｜說「困難」還算客氣了，情況根本是災難。
V:unter+graben｜Falsche Nachrichten untergraben das Vertrauen in die Medien.｜假新聞會侵蝕大眾對媒體的信任。
N:Aus+blick｜Zum Schluss gab sie einen Ausblick auf das nächste Jahr.｜最後她展望了明年。
N:Aus+ruf｜Mit einem lauten Ausruf unterbrach er den Redner.｜他大喊一聲，打斷了講者。
V:aus|lagern｜Die Bank lagert ihre IT nach Polen aus.｜那家銀行把資訊業務外包到波蘭。
A:un+be+kannt｜Die Ursache des Feuers ist noch unbekannt.｜起火原因還不清楚。
A:un+sicher｜Viele Anleger sind wegen der Zölle unsicher.｜許多投資人因為關稅而感到不安。
A:un+ge+wöhn+lich｜Für März ist es ungewöhnlich warm.｜以三月來說，天氣異常溫暖。
A:un+glück+lich｜Die Formulierung war unglücklich gewählt.｜措辭選得不恰當。
A:un+wichtig｜Dieses Detail ist für das Urteil unwichtig.｜這個細節對判決並不重要。
N:Gift｜In dem Essen wurden Spuren von Gift gefunden.｜在食物裡發現了毒物的痕跡。
A:eventuell｜Eventuell müssen wir den Termin verschieben.｜我們可能得改時間。
A:sensibel｜Mit sensiblen Daten muss man vorsichtig umgehen.｜處理敏感資料必須謹慎。
N:Rente｜Viele können von ihrer Rente kaum leben.｜很多人靠退休金幾乎無法生活。
V:spenden｜Die Leser haben über eine Million Euro gespendet.｜讀者捐了超過一百萬歐元。
A:konsequent｜Die Regeln müssen konsequent angewendet werden.｜規定必須貫徹執行。
N:Chef｜Mein Chef ist diese Woche auf Dienstreise.｜我老闆這星期出差。
N:Handy｜Lassen Sie Ihr Handy bitte in der Tasche.｜請把手機留在包包裡。
Adv:also｜Der Zug fällt aus, also nehmen wir den Bus.｜火車停駛，所以我們搭公車。
Adv:bald｜Die Ergebnisse werden bald veröffentlicht.｜結果很快就會公布。
N:Hose｜Die Hose ist mir zu lang.｜這條褲子對我來說太長。
N:Mist｜So ein Mist, der Drucker ist schon wieder kaputt!｜真糟糕，印表機又壞了！
N:Rat｜Auf den Rat der Ärzte sagte sie die Reise ab.｜她聽從醫生的建議，取消了旅行。
A:brav｜Die Kinder waren während der Fahrt sehr brav.｜孩子們在路上很乖。
N:Ver+füg+ung｜Für das Projekt stehen zwei Millionen Euro zur Verfügung.｜這個專案有兩百萬歐元可用。
V:bereit|stellen｜Die Stadt will mehr Geld für Schulen bereitstellen.｜市政府要為學校提供更多經費。
V:be+zweifeln｜Experten bezweifeln, dass der Plan funktioniert.｜專家懷疑這個計畫行得通。
N:Be+weis｜Für diese Behauptung gibt es keinen Beweis.｜這個說法沒有任何證據。
N:Aus+druck｜Seine Rede war Ausdruck tiefer Sorge.｜他的演說流露出深深的擔憂。
V:aus|drücken｜Der Präsident drückte den Familien sein Beileid aus.｜總統向家屬表達哀悼。
N:Ein+satz｜Beim Einsatz der Feuerwehr wurde niemand verletzt.｜消防隊出勤時沒有人受傷。
N:Kauf｜Beim Kauf eines Hauses fallen hohe Gebühren an.｜買房子要付高額的費用。
V:be+anspruchen｜Die Prüfung der Anträge beansprucht viel Zeit.｜審查申請要花很多時間。
N:Stell+ung｜Das Ministerium wollte dazu nicht Stellung nehmen.｜該部會不願對此表態。
V:be+einflussen｜Soziale Medien beeinflussen den Ausgang der Wahl.｜社群媒體會影響選舉結果。
N:Be+tracht｜Für die Stelle kommen nur zwei Personen in Betracht.｜這個職位只有兩個人可以考慮。
V:treffen｜Die Außenminister treffen sich morgen in Brüssel.｜外交部長們明天在布魯塞爾會面。
N:Wahl｜Nach der Wahl beginnen schwierige Verhandlungen.｜選舉後要展開艱難的談判。
V:wählen｜Die Franzosen wählen am Sonntag ein neues Parlament.｜法國人星期日要選出新國會。
V:finden｜Die Firma findet keine geeigneten Bewerber.｜公司找不到合適的應徵者。
V:lösen｜Allein kann kein Land dieses Problem lösen.｜沒有一個國家能獨自解決這個問題。
N:An+er+kenn+ung｜Für ihre Arbeit bekam sie internationale Anerkennung.｜她的工作獲得國際肯定。
N:Be+acht+ung｜Der Bericht fand in der Presse kaum Beachtung.｜那份報告幾乎沒有受到媒體關注。
V:be+achten｜Bitte beachten Sie die Hinweise auf der Rückseite.｜請注意背面的說明。
N:Zu+stimm+ung｜Ohne Zustimmung des Betriebsrats geht das nicht.｜沒有員工代表會的同意就行不通。
N:Kraft｜Die neue Regelung tritt im April in Kraft.｜新規定四月生效。
N:Spiel｜Das Spiel endete ohne Tore.｜那場比賽最後沒有進球。
V:riskieren｜Wer zu schnell fährt, riskiert seinen Führerschein.｜開車超速可能會丟掉駕照。
N:Vorder+grund｜Im Vordergrund steht die Sicherheit der Patienten.｜病人的安全是首要考量。
V:kontaktieren｜Bei Fragen können Sie mich jederzeit kontaktieren.｜有問題隨時可以聯絡我。
N:Rolle｜Geld spielt dabei keine große Rolle.｜錢在這件事上不太重要。
V:spielen｜Am Samstag spielt Bayern gegen Dortmund.｜拜仁星期六對上多特蒙德。
V:üben｜Vor der Präsentation übte er vor dem Spiegel.｜簡報前他對著鏡子練習。
N:Weiger+ung｜Seine Weigerung, Fragen zu beantworten, überraschte alle.｜他拒絕回答問題，讓大家很意外。
N:Er+örter+ung｜Nach langer Erörterung stimmte der Rat ab.｜經過長時間討論後，議會進行表決。
N:Reklamation｜Bei einer Reklamation brauchen Sie den Kassenbon.｜要辦理退換貨需要收據。
`;

export const EXAMPLES = new Map(LINES.trim().split('\n').map((line) => {
  const [key, de, zh] = line.split('｜');
  return [key, { de, zh }] as const;
}));
