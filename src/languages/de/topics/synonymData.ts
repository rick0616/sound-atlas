/**
 * German near-synonyms (verzögern, sich verspäten, verschieben): what sets the
 * words of a group apart, for news and work vocabulary. Written for this site.
 * Resolved to word entries in synonyms.ts; the words no other list has are
 * defined at the end and join allWords.ts.
 */

/**
 * @id｜meaning they share｜English
 * !how to tell them apart
 * word｜when to use it｜example｜its translation
 * =noun meaning｜noun meaning: the nouns that go with a set of verbs or adjectives
 *
 * A word is written as its headword (sich weigern, die Frist), or by its key
 * where the spelling alone is ambiguous (V:über+legen).
 */
export const SYNONYM_LINES = `
@delay｜延後、延誤｜delay, postpone
!先看是「誤了」還是「改期」：verzögern、sich verspäten 是沒照時間；verschieben、vertagen 是決定改到別的時間。人或火車遲到用 sich verspäten。
verzögern｜讓事情變慢；事情自己拖延用 sich verzögern｜Der Streik verzögert die Lieferung um zwei Wochen.｜罷工讓交貨延誤了兩個星期。
sich verspäten｜人或交通工具遲到、誤點｜Der Zug aus Köln verspätet sich um zehn Minuten.｜科隆來的火車誤點十分鐘。
verschieben｜改到別的時間，最常用（auf +Akk）｜Wir müssen das Gespräch auf Montag verschieben.｜我們得把面談改到星期一。
aufschieben｜該做的事先擱著，常帶「拖著不做」的意思｜Die Reform lässt sich nicht länger aufschieben.｜改革不能再拖了。
hinauszögern｜故意或硬是拖久一點｜Die Regierung zögert die Entscheidung bewusst hinaus.｜政府故意拖延決定。
vertagen｜會議、審理、表決延到下次，正式｜Das Gericht hat die Verhandlung vertagt.｜法院把審理延期了。
=die Verzögerung 延誤｜die Verspätung 遲到、誤點｜die Verschiebung 改期｜der Aufschub 延期、寬限｜die Vertagung 休會、延期審理
@announce｜宣布、告知｜announce, report
!ankündigen 說的是還沒發生的事；verkünden 是鄭重宣布結果；mitteilen 是告訴特定的人；melden 是媒體報導或向單位通報。
ankündigen｜預告接下來要做的事｜Der Minister hat seinen Rücktritt angekündigt.｜部長宣布將辭職。
verkünden｜鄭重公開宣布，例如判決、結果｜Das Gericht verkündet das Urteil am Freitag.｜法院星期五宣判。
mitteilen｜通知某人（+Dat），信件常用｜Bitte teilen Sie uns Ihre neue Adresse mit.｜請告知我們您的新地址。
melden｜媒體報導；向單位通報｜Die Agentur meldet schwere Schäden im Norden.｜通訊社報導北部災情嚴重。
=die Ankündigung 預告｜die Verkündung 宣布（判決、結果）｜die Mitteilung 通知｜die Meldung 報導；通報
@rise｜（自己）上升、增加｜rise, increase
!這四個都是「自己變多」，不接受格受詞；要說「把……提高」用 erhöhen、steigern。
steigen｜數字、價格、溫度往上，最通用｜Die Preise sind im Mai erneut gestiegen.｜五月物價又上漲了。
ansteigen｜強調一路往上的過程，多用於數據、水位｜Die Zahl der Infektionen steigt wieder an.｜感染人數又在上升。
zunehmen｜程度或數量變多；說人就是變胖｜Die Kritik an dem Projekt nimmt zu.｜對這個計畫的批評越來越多。
wachsen｜慢慢變大、成長：經濟、城市、壓力｜Die Wirtschaft ist kaum gewachsen.｜經濟幾乎沒有成長。
=der Anstieg 上升｜die Zunahme 增加｜das Wachstum 成長
@raise｜提高、提升｜raise, increase
!erhöhen 調數字，anheben 多用在官方訂的標準和金額，steigern 是靠努力讓表現變好。
erhöhen｜把數字調高：價格、稅、壓力｜Die Bank hat die Zinsen erhöht.｜銀行調高了利率。
anheben｜官方把標準或金額往上調｜Der Bund will das Kindergeld anheben.｜聯邦政府想調高兒童津貼。
steigern｜把表現、產量提升上去｜Das Unternehmen konnte den Umsatz steigern.｜公司提升了營業額。
=die Erhöhung 調高｜die Anhebung 調升（標準、金額）｜die Steigerung 提升
@fall｜（自己）下降、減少｜fall, decline
!這幾個都是「自己變少」；有人主動調降要用 senken、kürzen。
sinken｜steigen 的相反：價格、數字、溫度｜Die Inflation ist auf zwei Prozent gesunken.｜通膨降到百分之二。
zurückgehen｜數量慢慢減少，新聞統計常用｜Die Zahl der Anträge ging deutlich zurück.｜申請件數明顯減少。
abnehmen｜zunehmen 的相反；說人就是變瘦｜Das Interesse an der Wahl nimmt ab.｜大家對選舉的興趣在下降。
fallen｜跌得比較快、比較突然，常說股價、溫度｜Die Aktie fiel um acht Prozent.｜股價跌了百分之八。
=der Rückgang 減少｜die Abnahme 減少、下降
@reduce｜調降、縮減｜reduce, cut
!senken 降數字，kürzen 砍預算或長度；reduzieren 和 verringern 多半可以互換。
senken｜把價格、稅、成本降下來｜Die Regierung will die Steuern senken.｜政府想降稅。
verringern｜讓數量、差距、風險變小｜Ein Helm verringert das Risiko schwerer Verletzungen.｜安全帽能降低重傷的風險。
reduzieren｜和 verringern 差不多，日常和商業都常用｜Wir müssen die Kosten reduzieren.｜我們必須減少成本。
kürzen｜砍掉一部分：預算、薪水、文章｜Die Stadt kürzt die Mittel für Kultur.｜市政府刪減文化經費。
=die Senkung 調降｜die Verringerung 減少｜die Reduzierung 減少｜die Kürzung 刪減
@demand｜要求｜demand, request
!fordern 多是公開、政治上的要求；auffordern 的受詞是人；beantragen 是填表走程序。
fordern｜公開強烈要求，政黨、工會常用｜Die Gewerkschaft fordert sieben Prozent mehr Lohn.｜工會要求加薪百分之七。
verlangen｜要求對方給或做到；也指開價｜Der Chef verlangt eine schriftliche Erklärung.｜老闆要求書面說明。
auffordern｜要求某人（+Akk）去做某事，後面接 zu｜Die Polizei forderte die Menge auf, den Platz zu verlassen.｜警方要求群眾離開廣場。
beantragen｜正式提出申請｜Er hat eine Verlängerung des Visums beantragt.｜他申請了簽證延期。
=die Forderung 公開的要求｜das Verlangen 要求；渴望｜die Aufforderung 要求（某人去做）｜der Antrag 申請
@decide｜決定｜decide, determine
!一群人表決通過用 beschließen，個人下定決心用 sich entschließen，entscheiden 是在幾個選項中做決定。
entscheiden｜在選項中做決定，法院裁定也用它｜Über den Antrag entscheidet der Stadtrat.｜申請案由市議會決定。
beschließen｜機關、會議正式通過決議｜Der Bundestag hat das Gesetz beschlossen.｜聯邦議院通過了這項法律。
sich entschließen｜考慮後下定決心（zu +Dat）｜Er hat sich zu einem Umzug entschlossen.｜他下定決心要搬家。
festlegen｜把日期、規則、標準定下來｜Der Vertrag legt die Arbeitszeit genau fest.｜合約明確訂定工作時間。
bestimmen｜由有權的人或條件決定｜Angebot und Nachfrage bestimmen den Preis.｜供給和需求決定價格。
=die Entscheidung 決定｜der Beschluss 決議｜der Entschluss 決心｜die Festlegung 訂定｜die Bestimmung 規定
@support｜支持｜support
!fördern 是出錢出資源讓它發展；befürworten 只是表態贊成，不一定幫忙。
unterstützen｜最通用：幫忙、出力、出錢｜Die EU unterstützt die Region mit zehn Millionen Euro.｜歐盟以一千萬歐元支援該地區。
fördern｜資助或促進發展｜Der Staat fördert den Bau neuer Wohnungen.｜國家補助興建新住宅。
befürworten｜贊成一個想法或計畫，書面｜Die Mehrheit befürwortet ein Tempolimit.｜多數人贊成限速。
beistehen｜在困難時陪在身邊（+Dat）｜Viele Freunde standen ihm in der Krise bei.｜許多朋友在難關中陪著他。
=die Unterstützung 支持、協助｜die Förderung 資助、推動｜der Beistand 援助、陪伴
@prevent｜防止、避免｜prevent, avoid
!vermeiden 是自己避開，verhindern 是讓事情不發生；vorbeugen 要接 Dativ。
verhindern｜讓壞事不發生｜Die Feuerwehr konnte Schlimmeres verhindern.｜消防隊阻止了更嚴重的情況。
vermeiden｜自己避開，不去做或不碰到｜Vermeiden Sie unnötige Fahrten.｜請避免不必要的車程。
vorbeugen｜事先預防（+Dat），健康、犯罪常用｜Regelmäßige Bewegung beugt Krankheiten vor.｜規律運動可以預防疾病。
unterbinden｜官方制止不該有的行為｜Die Behörde will den illegalen Handel unterbinden.｜主管機關要杜絕非法交易。
=die Verhinderung 阻止｜die Vermeidung 避免｜die Vorbeugung 預防
@reject｜拒絕｜reject, refuse
!verweigern 接名詞，sich weigern 接 zu 加動詞；zurückweisen 多用在指控和要求。
ablehnen｜不接受提議、申請、邀請｜Das Parlament lehnte den Antrag ab.｜國會否決了提案。
zurückweisen｜駁斥指控或要求｜Der Konzern weist die Vorwürfe zurück.｜集團駁斥這些指控。
verweigern｜不肯給、不肯做｜Der Zeuge verweigerte die Aussage.｜證人拒絕作證。
sich weigern｜拒絕做某事（zu + 不定式）｜Der Mieter weigert sich, den Vertrag zu unterschreiben.｜房客拒絕簽約。
=die Ablehnung 拒絕、否決｜die Zurückweisung 駁回｜die Verweigerung 拒絕給予或履行｜die Weigerung 不肯做某事
@state｜表示、聲稱｜state, claim
!新聞選哪個字就透露態度：behaupten 暗示不一定是真的，erklären 中性，betonen 是特別強調。
behaupten｜聲稱，記者不保證是真的｜Er behauptet, nichts gewusst zu haben.｜他聲稱自己什麼都不知道。
betonen｜強調某個重點｜Die Ministerin betonte die Bedeutung der Reform.｜部長強調改革的重要性。
erklären｜正式說明、聲明，語氣中性；也指「解釋」｜Ein Sprecher erklärte, die Lage sei unter Kontrolle.｜發言人表示情況已受控制。
sich äußern｜發表看法（zu +Dat）｜Die Firma wollte sich nicht zu dem Fall äußern.｜公司不願對此案表示意見。
=die Behauptung 主張、說法｜die Betonung 強調；重音｜die Erklärung 聲明；解釋｜die Äußerung 言論
@admit｜承認｜admit, confess
!einräumen 是新聞裡政治人物、公司承認疏失的說法；gestehen 多半是承認犯罪或心裡話。
zugeben｜承認事實或錯誤，日常最常用｜Er gab zu, einen Fehler gemacht zu haben.｜他承認自己犯了錯。
einräumen｜在壓力下承認部分問題，新聞用語｜Das Ministerium räumte Versäumnisse ein.｜該部承認有疏失。
gestehen｜招認罪行；坦白心事｜Der Verdächtige hat die Tat gestanden.｜嫌犯招認犯案。
=das Eingeständnis 承認（錯誤）｜das Geständnis 招供；坦白｜das Zugeständnis 讓步（不是「承認」）
@criticize｜批評、指責｜criticize, accuse
!vorwerfen 的人用 Dativ、事用 Akkusativ；verurteilen 語氣最重，也指法院判刑。
kritisieren｜批評，最通用｜Experten kritisieren den Plan der Regierung.｜專家批評政府的計畫。
vorwerfen｜指責某人（+Dat）做了某事（+Akk）｜Die Opposition wirft dem Kanzler Untätigkeit vor.｜在野黨指責總理毫無作為。
beschuldigen｜指控某人犯錯或犯法（事情用 Genitiv）｜Man beschuldigt ihn des Betrugs.｜他被指控詐欺。
bemängeln｜指出缺點、不足之處｜Der Bericht bemängelt die fehlende Transparenz.｜報告指出缺乏透明度。
verurteilen｜強烈譴責；判刑｜Die Regierung verurteilte den Angriff scharf.｜政府強烈譴責這次攻擊。
=die Kritik 批評｜der Vorwurf 指責｜die Beschuldigung 指控｜die Verurteilung 譴責；判刑
@check｜檢查｜check, examine
!prüfen 看內容行不行，überprüfen 再確認一次對不對，kontrollieren 看有沒有照規定，untersuchen 深入找原因。
prüfen｜審查、評估能不能通過｜Wir prüfen Ihren Antrag.｜我們正在審查您的申請。
überprüfen｜重新確認是否正確｜Bitte überprüfen Sie Ihre Angaben.｜請再確認您填的資料。
kontrollieren｜檢查是否照規定；控制｜Die Polizei kontrolliert die Fahrzeuge an der Grenze.｜警方在邊境檢查車輛。
untersuchen｜深入調查原因；醫生檢查｜Experten untersuchen die Ursache des Unfalls.｜專家正在調查事故原因。
=die Prüfung 審查；考試｜die Überprüfung 核查｜die Kontrolle 檢查、管制｜die Untersuchung 調查；檢查
@ensure｜確保｜ensure, guarantee
!gewährleisten 和 sicherstellen 是書面用語；sorgen für 最口語；garantieren 帶有掛保證的意思。
gewährleisten｜在制度上保障，正式｜Der Staat muss die Sicherheit gewährleisten.｜國家必須保障安全。
sicherstellen｜採取行動確保做到；警方用是「扣押」｜Bitte stellen Sie sicher, dass alle Daten stimmen.｜請確保所有資料正確。
garantieren｜掛保證｜Der Hersteller garantiert eine lange Lebensdauer.｜製造商保證使用壽命長。
sorgen｜負責讓它發生（für +Akk）｜Die Nachricht sorgte für große Unruhe.｜這個消息引起很大的不安。
=die Gewährleistung 保證；保固｜die Sicherstellung 確保；查扣｜die Garantie 保證；保固
@achieve｜達成｜achieve, manage
!主詞不同：gelingen 的主詞是事情（Es gelingt mir），其他的主詞是人。
erreichen｜達到目標；聯絡上、趕到｜Die Partei hat ihr Ziel nicht erreicht.｜該黨沒有達成目標。
erzielen｜得到成果：利潤、共識、分數｜Beide Seiten erzielten eine Einigung.｜雙方達成協議。
gelingen｜事情成功了，人用 Dativ｜Dem Team gelang der Durchbruch.｜團隊成功取得突破。
=das Erreichen 達到｜das Gelingen 成功
@use｜使用｜use, apply
!verwenden 拿來用，nutzen 從中得到好處，anwenden 套用方法或規則，einsetzen 投入人力設備。
verwenden｜拿來做某個用途，中性｜Für den Bau wurde viel Holz verwendet.｜建造時用了很多木材。
nutzen｜善用機會、資源、服務｜Viele Kunden nutzen das neue Angebot.｜許多顧客使用這項新服務。
anwenden｜把規則、方法、技術用在情況上｜Die Gerichte wenden das Gesetz erst ab Januar an.｜法院一月起才適用這項法律。
einsetzen｜派出或投入人力、設備、手段｜Die Polizei setzte Wasserwerfer ein.｜警方動用水柱車。
=die Verwendung 使用、用途｜die Nutzung 利用、使用｜die Anwendung 應用｜der Einsatz 投入、動用
@change｜改變、更換｜change
!ändern 改其中一點，verändern 讓整體變得不一樣，wechseln 換成另一個。
ändern｜修改其中一部分｜Der Bundestag will das Gesetz ändern.｜聯邦議院想修改這項法律。
verändern｜讓整體樣貌改變，常是慢慢的｜Die Digitalisierung verändert die Arbeitswelt.｜數位化正在改變職場。
wechseln｜換成另一個：工作、錢、話題｜Viele Beschäftigte wechseln den Arbeitgeber.｜許多員工換雇主。
V:um|stellen｜改用另一套系統或作法（auf +Akk）｜Der Betrieb stellt auf Ökostrom um.｜工廠改用綠電。
=die Änderung 改動｜die Veränderung 變化｜der Wechsel 更換、交替｜die Umstellung 轉換、調整
@end｜結束、停止｜end, stop
!aufhören、enden 不接受格受詞；abschließen 是做完了，einstellen 是停掉不再做。
beenden｜主動結束一件事｜Beide Länder wollen den Konflikt beenden.｜兩國都想結束衝突。
abschließen｜把事情完整做完；簽訂合約｜Die Ermittlungen sind abgeschlossen.｜調查已經結束。
einstellen｜停止進行中的服務、生產、調查｜Die Fluglinie stellt den Betrieb ein.｜航空公司停止營運。
aufhören｜停下來不做（mit +Dat），日常｜Der Regen hört erst am Abend auf.｜雨要到晚上才會停。
enden｜事情自己到了終點｜Die Frist endet am Freitag.｜期限到星期五。
=die Beendigung 結束｜der Abschluss 完成、締結；學歷｜die Einstellung 停止；錄用；態度｜das Ende 結尾
@begin｜開始｜begin, start
!beginnen 和 anfangen 意思一樣，只差一個偏書面、一個偏口語；einleiten 只用在程序和措施。
beginnen｜開始，新聞和書面偏好｜Die Verhandlungen beginnen am Montag.｜談判星期一開始。
anfangen｜開始，日常口語｜Der Film fängt gleich an.｜電影馬上就要開始了。
starten｜啟動計畫、機器、活動；飛機起飛｜Die Stadt startet ein neues Projekt.｜市政府啟動一個新計畫。
einleiten｜正式開始程序、調查、措施｜Die Staatsanwaltschaft leitete ein Verfahren ein.｜檢察署展開了調查程序。
=der Beginn 開始｜der Anfang 開頭、起初｜der Start 啟動；起飛｜die Einleitung 啟動（程序）；引言
@happen｜發生｜happen, take place
!安排好的活動「舉行」用 stattfinden，意外「發生」不能用它。passieren、geschehen、vorkommen 的完成式用 sein。
passieren｜發生，口語最常用，多半是壞事｜Auf der Autobahn ist ein Unfall passiert.｜高速公路上發生了事故。
geschehen｜發生，比較書面｜Das Verbrechen geschah am helllichten Tag.｜罪案在大白天發生。
sich ereignen｜事故、災難發生，新聞用語｜Das Unglück ereignete sich gegen Mitternacht.｜不幸事故約在午夜發生。
stattfinden｜事先安排好的活動舉行｜Die Sitzung findet im großen Saal statt.｜會議在大會議室舉行。
vorkommen｜有時會有這種事；也指「顯得」｜Solche Fehler kommen immer wieder vor.｜這種錯誤一再發生。
=das Geschehen 發生的事、經過｜das Ereignis 事件｜das Vorkommen 出現；蘊藏｜der Vorfall 事故、事端
@cause｜造成、引起｜cause, trigger
!verursachen 後面多半是損失，auslösen 是引爆點，bewirken 著重有沒有效果。
verursachen｜造成損害、費用、事故｜Der Sturm verursachte hohe Schäden.｜暴風造成重大損失。
auslösen｜觸發反應：危機、爭論、警報｜Die Rede löste heftige Kritik aus.｜這場演說引發強烈批評。
hervorrufen｜引起感受、反應、症狀｜Das Medikament kann Müdigkeit hervorrufen.｜這種藥可能引起疲倦。
bewirken｜產生效果、促成改變｜Die Maßnahme hat wenig bewirkt.｜這項措施沒什麼效果。
=die Ursache 原因｜der Auslöser 導火線｜die Wirkung 效果、作用
@prove｜證明、證實｜prove, confirm
!bestätigen 只是說「對，沒錯」；其他三個都要拿出證據。
beweisen｜證明是真的，日常和法庭都用｜Die Fotos beweisen seine Unschuld.｜這些照片證明他是無辜的。
nachweisen｜用檢驗或文件證明、驗出｜Im Wasser wurden Bakterien nachgewiesen.｜水中驗出細菌。
belegen｜用數據、資料佐證｜Studien belegen den Nutzen der Impfung.｜研究證實接種疫苗有益。
bestätigen｜確認消息或預約屬實｜Ein Sprecher bestätigte den Bericht.｜發言人證實了這則報導。
=der Beweis 證據、證明｜der Nachweis 證明（文件）｜der Beleg 憑據、佐證｜die Bestätigung 確認
@damage｜損壞、傷害｜damage, destroy
!程度是 beschädigen < zerstören < vernichten；schaden 接 Dativ，多用在名聲、健康。
beschädigen｜東西受損，多半還能修｜Mehrere Autos wurden beschädigt.｜好幾輛車受損。
zerstören｜毀掉，不能用了｜Das Feuer zerstörte das Gebäude.｜大火燒毀了建築物。
vernichten｜完全消滅，什麼都不剩｜Die Dürre vernichtete die Ernte.｜乾旱毀了收成。
schaden｜有害、損害名聲或健康（+Dat）｜Der Skandal schadet dem Ruf der Partei.｜醜聞損害該黨的名聲。
=die Beschädigung 損壞｜die Zerstörung 摧毀｜die Vernichtung 消滅、銷毀｜der Schaden 損害、損失
@leave-job｜離職、解雇｜quit, dismiss
!一般員工辭職是 kündigen，政治人物、主管下台是 zurücktreten；公司把人解雇是 entlassen。
kündigen｜解除契約：員工辭職，或公司解雇（+Dat）｜Er hat zum Monatsende gekündigt.｜他辭職，做到月底。
entlassen｜公司把人解雇（+Akk）；也指出院、釋放｜Der Konzern entlässt 500 Beschäftigte.｜集團解雇五百名員工。
zurücktreten｜辭去公職或領導職位｜Der Präsident ist überraschend zurückgetreten.｜總統意外辭職。
ausscheiden｜離開職位或團隊，中性；比賽是「出局」｜Er scheidet Ende Juni aus dem Vorstand aus.｜他六月底離開董事會。
=die Kündigung 解約、離職、解雇｜die Entlassung 解雇；出院｜der Rücktritt 辭職、下台｜das Ausscheiden 離開（職位）；出局
@agree｜同意、約定｜agree
!zustimmen 是對別人的提議說「好」；sich einigen 是談過之後各讓一步；vereinbaren 是把條件講定。
zustimmen｜同意提案或意見（+Dat）｜Der Betriebsrat stimmte dem Plan zu.｜員工代表會同意了這個計畫。
sich einigen｜談過後取得共識（auf +Akk）｜Die Parteien einigten sich auf einen Kompromiss.｜各黨達成妥協。
vereinbaren｜約定時間、條件｜Wir haben einen Termin vereinbart.｜我們約好了時間。
sich absprechen｜事先講好、互相協調（mit +Dat）｜Die Kollegen haben sich vorher abgesprochen.｜同事們事先講好了。
=die Zustimmung 同意｜die Einigung 達成共識｜die Vereinbarung 約定、協議｜die Absprache 私下講好的約定
@discuss｜討論、協商｜discuss, negotiate
!besprechen 和 erörtern 直接接受格；diskutieren、verhandeln、beraten 常加 über。
verhandeln｜談判條件（über +Akk）｜Beide Seiten verhandeln über höhere Löhne.｜雙方就加薪談判。
besprechen｜和相關的人把事情談清楚｜Das sollten wir im Team besprechen.｜這件事我們應該在團隊裡談。
diskutieren｜交換不同意見（über +Akk）｜Der Stadtrat diskutiert über das neue Stadion.｜市議會討論新球場。
erörtern｜有系統地逐點討論，書面｜Die Kommission erörterte mögliche Lösungen.｜委員會討論了可能的解決方案。
beraten｜委員會商議；專家提供建議｜Der Ausschuss berät über den Haushalt.｜委員會正在審議預算。
=die Verhandlung 談判；審理｜die Besprechung 討論、會議｜die Diskussion 討論｜die Erörterung 詳細探討｜die Beratung 諮詢；商議
@assume｜推測、認為｜assume, suspect
!vermuten 沒把握，annehmen 認為大概是，davon ausgehen 已經當成前提；schätzen 是估數字。
vermuten｜有線索但還沒證實的推測｜Die Polizei vermutet einen technischen Defekt.｜警方推測是機械故障。
annehmen｜認為大概是這樣｜Ich nehme an, dass er heute nicht mehr kommt.｜我想他今天不會來了。
ausgehen｜以此為前提（von +Dat；davon, dass）｜Experten gehen von einem langen Konflikt aus.｜專家認為衝突會持續很久。
schätzen｜估計數字；也指「重視」｜Die Polizei schätzt den Schaden auf mehrere tausend Euro.｜警方估計損失達數千歐元。
=die Vermutung 猜測｜die Annahme 假設｜die Schätzung 估計
@notice｜察覺、發現｜notice, recognize
!feststellen 是檢查之後得到的結果，bemerken 只是剛好注意到。
erkennen｜看出是誰、看清是什麼｜Ärzte erkennen die Krankheit oft zu spät.｜醫生常常太晚看出這種病。
bemerken｜注意到｜Niemand bemerkte den Fehler.｜沒有人注意到這個錯誤。
feststellen｜檢查、查證後發現｜Die Prüfer stellten erhebliche Mängel fest.｜稽核人員查出重大缺失。
wahrnehmen｜用感官或意識察覺；也指把握（機會）｜Viele nehmen die Gefahr nicht wahr.｜很多人沒有察覺危險。
=die Erkenntnis 認識、發現｜die Bemerkung 評語（不是「察覺」）｜die Feststellung 確認、結論｜die Wahrnehmung 察覺、感知
@receive｜得到、收到｜receive, get
!意思幾乎一樣，差在語氣，由正式到口語：erhalten → bekommen → kriegen。
erhalten｜正式，信件、公文、新聞常用｜Sie erhalten in Kürze eine Bestätigung.｜您很快會收到確認信。
bekommen｜最通用，日常和書面都行｜Viele Familien bekommen mehr Geld.｜許多家庭會拿到更多錢。
kriegen｜bekommen 的口語，正式書信不要用｜Kriege ich noch einen Kaffee?｜可以再給我一杯咖啡嗎？
empfangen｜接待賓客；接收訊號｜Der Kanzler empfing den Gast in Berlin.｜總理在柏林接見來賓。
=der Erhalt 收到｜der Empfang 接收；接待
@need｜需要｜need, require
!brauchen、benötigen 的主詞多半是人，erfordern 的主詞是任務或情況。
brauchen｜需要，日常｜Wir brauchen mehr Zeit.｜我們需要更多時間。
benötigen｜brauchen 的正式說法，公文、公司常用｜Für den Antrag benötigen Sie einen Ausweis.｜申請需要身分證件。
erfordern｜事情本身需要某種條件｜Diese Aufgabe erfordert viel Geduld.｜這項工作需要很大的耐心。
bedürfen｜非常正式，接 Genitiv｜Die Änderung bedarf der Zustimmung des Bundesrats.｜這項修改需要聯邦參議院同意。
=der Bedarf 需求（量）｜das Bedürfnis 需要（身心）｜das Erfordernis 必要條件
@consider｜考慮｜consider
!erwägen、überlegen 是考慮「要不要做」；berücksichtigen、bedenken 是考慮「有哪些因素」。
erwägen｜認真考慮要不要做，書面｜Die Regierung erwägt strengere Regeln.｜政府考慮訂更嚴格的規定。
V:über+legen｜想一想，日常（常說 sich etwas überlegen）｜Ich muss noch kurz überlegen.｜我還要想一下。
berücksichtigen｜把某個因素算進去｜Bitte berücksichtigen Sie die Feiertage.｜請把國定假日考慮進去。
bedenken｜想到後果、風險｜Man muss auch die Kosten bedenken.｜也得想到費用。
=die Erwägung 考量｜die Überlegung 思考、考慮｜die Berücksichtigung 納入考量｜das Bedenken 疑慮
@replace｜取代、更換｜replace
!vertreten 只是暫時代班，人還會回來；ersetzen、ablösen 是換掉。
ersetzen｜用別的取代；也指賠償｜Roboter ersetzen immer mehr Arbeitskräfte.｜機器人取代越來越多勞工。
V:aus|tauschen｜把壞的、舊的換成同類的新品｜Der Techniker tauscht das defekte Teil aus.｜技師更換故障的零件。
ablösen｜接替前一個人或制度｜Ein neues System löst das alte ab.｜新系統取代舊系統。
vertreten｜暫時代理職務；也指代表｜Herr Keller vertritt mich nächste Woche.｜下週由 Keller 先生代理我。
=der Ersatz 替代品；賠償｜der Austausch 更換；交流｜die Ablösung 接替｜die Vertretung 代理、代班
@abolish｜取消、廢除｜abolish, cancel
!abschaffen 是整個制度不要了，aufheben 是解除效力，absagen 是約好的活動不辦了。
abschaffen｜廢除制度、法律、稅｜Das Land will die Gebühren abschaffen.｜該邦想廢除收費。
aufheben｜解除禁令、限制、判決｜Das Gericht hob das Verbot auf.｜法院撤銷了禁令。
streichen｜刪掉：職位、補助、段落｜Die Firma streicht hundert Stellen.｜公司裁減一百個職缺。
absagen｜取消約好的活動或會面｜Das Konzert wurde kurzfristig abgesagt.｜音樂會臨時取消。
=die Abschaffung 廢除｜die Aufhebung 撤銷、解除｜die Streichung 刪除、取消｜die Absage 取消、婉拒
@complain｜抱怨、投訴｜complain
!買到有問題的東西用 reklamieren，對人或情況不滿用 sich beschweren。
sich beschweren｜向人抱怨、投訴（bei +Dat、über +Akk）｜Die Anwohner beschweren sich über den Lärm.｜附近居民抱怨噪音。
klagen｜訴苦（über +Akk）；提告（gegen +Akk）｜Viele Betriebe klagen über Personalmangel.｜許多企業叫苦人手不足。
beanstanden｜正式指出不合格的地方｜Die Behörde beanstandete die Hygiene.｜主管機關指出衛生不合格。
reklamieren｜商品有問題，要求處理｜Ich möchte diese Ware reklamieren.｜這件商品有問題，我想退換。
=die Beschwerde 投訴｜die Klage 抱怨；訴訟｜die Beanstandung 異議、挑出的毛病｜die Reklamation 客訴、退換貨要求
@warn｜提醒、警告｜warn, point out
!語氣由輕到重：hinweisen → mahnen → warnen → drohen。
hinweisen｜提醒注意一項資訊（auf +Akk）｜Wir weisen auf die neuen Öffnungszeiten hin.｜提醒您留意新的營業時間。
mahnen｜勸誡、呼籲（zu +Dat）；也指催款｜Der Präsident mahnte zur Ruhe.｜總統呼籲冷靜。
warnen｜警告有危險（vor +Dat）｜Der Wetterdienst warnt vor starkem Regen.｜氣象局警告有大雨。
drohen｜威脅（+Dat）；壞事快要發生｜Dem Unternehmen droht die Insolvenz.｜公司面臨破產。
=der Hinweis 提示、提醒｜die Mahnung 告誡；催繳通知｜die Warnung 警告｜die Drohung 威脅
@help｜幫忙、協助｜help, assist
!三個都接 +Dat：helfen 最通用；aushelfen 是人手不夠時臨時頂一下；assistieren 是在專業工作上當助手。長期或金錢上的支持用 unterstützen（+Akk）。
helfen｜幫忙，最通用（bei +Dat）｜Können Sie mir bei dem Formular helfen?｜您可以幫我填這張表嗎？
aushelfen｜暫時幫一下：人手或東西不夠時（mit +Dat）｜Eine Kollegin hilft diese Woche im Lager aus.｜一位同事這星期在倉庫支援。
assistieren｜在手術、實驗、活動上當助手，正式｜Eine Ärztin assistiert dem Chirurgen bei der Operation.｜一位醫師在手術中協助外科醫師。
=die Hilfe 幫助｜die Aushilfe 臨時人手｜die Assistenz 協助；助理職
@drive-out｜趕走、驅逐｜drive out, expel
!vertreiben 是逼人離開家園，或把動物趕走；ausweisen 是官方下令要人離境，abschieben 是真的強制送走；verdrängen 是擠掉、取代，不一定有人動手。
vertreiben｜逼人離開家園、趕走；另一個意思是「經銷」｜Der Krieg hat Millionen Menschen vertrieben.｜戰爭逼得數百萬人離開家園。
verjagen｜把人或動物嚇跑、趕跑，偏口語｜Der Lärm hat die Vögel verjagt.｜噪音把鳥趕跑了。
verdrängen｜擠掉、取代；心理上的壓抑也用這個字｜Große Ketten verdrängen die kleinen Läden.｜大型連鎖店把小店擠走了。
ausweisen｜國家下令某人離境；sich ausweisen 是出示證件｜Das Land hat zwei Diplomaten ausgewiesen.｜該國驅逐了兩名外交官。
abschieben｜由警方強制送出國；也指把責任推給別人｜Die Behörden wollen den Mann in sein Heimatland abschieben.｜主管機關想把這名男子遣返回原籍國。
=die Vertreibung 驅逐、被迫離鄉｜die Verdrängung 排擠；（心理）壓抑｜die Ausweisung 驅逐令｜die Abschiebung 遣返
@reason｜原因、理由｜reason, cause
!問「為什麼這樣做」答 Grund，問「怎麼造成的」答 Ursache。
der Grund｜理由，說明為什麼這樣做｜Es gibt keinen Grund zur Sorge.｜沒有理由擔心。
die Ursache｜客觀的起因：事故、疾病｜Die Ursache des Brandes ist unklar.｜起火原因不明。
der Anlass｜促成做某事的場合、契機｜Der Anlass für das Treffen war ein Jubiläum.｜聚會是為了慶祝週年。
der Auslöser｜引爆的那個點；相機快門｜Der Auslöser des Streits war ein Interview.｜爭端的導火線是一次訪問。
@result｜結果、後果｜result, consequence
!Ergebnis 中性；Folge 和 Konsequenz 多半是不好的；Auswirkung 後面接 auf。
das Ergebnis｜結果：考試、選舉、談判｜Das Ergebnis der Wahl steht fest.｜選舉結果已經確定。
die Folge｜接著發生的後果，常是壞的｜Der Unfall hatte schwere Folgen.｜這場事故後果嚴重。
die Auswirkung｜對某事的影響（auf +Akk）｜Die Auswirkungen auf den Handel sind groß.｜對貿易的影響很大。
die Konsequenz｜必然的後果；採取的處置｜Der Trainer zog die Konsequenzen und trat zurück.｜教練負起責任，辭去職務。
@agreement｜協議、合約｜agreement, contract
!Einigung 是談成了這件事；Vertrag 和 Abkommen 是寫下來的文件。
der Vertrag｜有法律效力的契約、條約｜Der Vertrag läuft Ende des Jahres aus.｜合約年底到期。
die Vereinbarung｜講好的約定，可以是口頭的｜Die Vereinbarung gilt für beide Seiten.｜這項約定對雙方都有效。
das Abkommen｜多半是國家之間的協定｜Die Staaten unterzeichneten ein Abkommen zum Klimaschutz.｜各國簽署了氣候保護協定。
die Einigung｜談判後達成共識｜Eine Einigung im Tarifstreit ist in Sicht.｜薪資爭議可望達成共識。
@decision｜決定、決議｜decision
!搭配的動詞不同：eine Entscheidung treffen、einen Beschluss fassen、ein Urteil fällen。
die Entscheidung｜決定，最通用｜Die Entscheidung fällt nächste Woche.｜下週會做出決定。
der Beschluss｜會議、機關通過的決議｜Der Beschluss wurde einstimmig gefasst.｜決議獲得一致通過。
der Entschluss｜個人下的決心｜Sein Entschluss steht fest.｜他心意已決。
das Urteil｜法院判決；也指評價｜Das Urteil ist noch nicht rechtskräftig.｜判決尚未確定。
@meeting｜會議、聚會｜meeting, conference
!公司日常開會說 Besprechung；Sitzung 有固定成員和議程；Tagung 是研討會。
die Besprechung｜公司裡談事情的會議｜Die Besprechung beginnt um neun Uhr.｜會議九點開始。
die Sitzung｜委員會、議會的正式會議｜Die Sitzung des Stadtrats ist öffentlich.｜市議會的會議對外開放。
die Tagung｜同業或學界的研討會，一天到數天｜Auf der Tagung sprachen Fachleute aus zwölf Ländern.｜十二國的專家在研討會上演講。
das Treffen｜見面、聚會，正式或私下都行｜Das Treffen der Außenminister dauerte drei Stunden.｜外長會談持續了三小時。
die Versammlung｜很多人集合：股東會、集會遊行｜Die Versammlung wurde von der Polizei aufgelöst.｜集會遭警方驅散。
@pay｜薪水、收入｜pay, income
!das Gehalt 是薪水，der Gehalt 是「含量」，性不同意思就不同。
das Gehalt｜正職員工每月固定的薪水｜Das Gehalt wird am Monatsende überwiesen.｜薪水月底匯入。
der Lohn｜按時數或產量算的工資；新聞泛指薪資｜Die Löhne sind langsamer gestiegen als die Preise.｜工資漲得比物價慢。
das Einkommen｜所有收入加總，報稅用這個字｜Das Einkommen vieler Haushalte ist gesunken.｜許多家庭的所得下降了。
das Honorar｜自由工作者、醫師、律師的酬勞｜Der Anwalt verlangt ein hohes Honorar.｜律師收取高額費用。
@expense｜費用、支出｜expense, fee
!Gebühr 是機關或服務收的規費，Beitrag 是定期繳的會費或保費；Aufwand 連時間和力氣都算。
die Ausgabe｜花出去的錢，多用複數｜Die Ausgaben für Energie steigen.｜能源支出增加。
die Gebühr｜機關或服務收的規費、手續費｜Die Gebühr für den Pass beträgt siebzig Euro.｜護照規費是七十歐元。
der Beitrag｜定期繳的會費、保費；也指貢獻｜Die Beiträge zur Krankenversicherung werden erhöht.｜健保費將調漲。
der Aufwand｜花的時間、力氣和錢｜Der Aufwand lohnt sich nicht.｜不值得花這個工夫。
@company｜公司、企業｜company, business
!注意 Konzern 是集團，Konzert 才是音樂會。
das Unternehmen｜企業，新聞和正式場合｜Das Unternehmen macht wieder Gewinn.｜這家企業又開始獲利。
die Firma｜公司，日常說法｜Die Firma zieht nach Leipzig um.｜公司要搬到萊比錫。
der Betrieb｜實際工作、生產的地方；也指運作｜Der Betrieb beschäftigt vierzig Leute.｜這間工廠雇用四十人。
der Konzern｜底下有多家公司的集團｜Der Konzern verkauft eine Tochterfirma.｜集團出售一家子公司。
@staff｜員工｜employee, staff
!Angestellte、Beschäftigte 照形容詞變化：der Angestellte／ein Angestellter。
der Mitarbeiter｜公司對自己員工的稱呼，也指同事｜Wir suchen neue Mitarbeiter für den Vertrieb.｜我們在找業務部的新同事。
der Angestellte｜領月薪的職員｜Die Angestellten arbeiten von zu Hause.｜職員在家工作。
der Arbeitnehmer｜受雇者，法律用語，和 Arbeitgeber 相對｜Arbeitnehmer haben Anspruch auf Urlaub.｜勞工有權休假。
der Beschäftigte｜所有受雇的人，統計和新聞用｜Der Konzern hat weltweit tausende Beschäftigte.｜集團在全球有數千名員工。
@problem｜問題、困難｜problem, challenge
!應徵和簡報時常用 Herausforderung 代替 Problem，聽起來比較積極。
das Problem｜問題，最通用｜Das Problem ist noch nicht gelöst.｜問題還沒解決。
die Schwierigkeit｜執行上的困難，多用複數｜Die Firma steckt in finanziellen Schwierigkeiten.｜公司陷入財務困難。
die Herausforderung｜挑戰，職場的正面說法｜Der Umbau ist eine große Herausforderung.｜改造是一大挑戰。
die Hürde｜必須跨過的門檻、障礙｜Die bürokratischen Hürden sind hoch.｜行政程序的門檻很高。
@duty｜任務、責任｜task, responsibility
!Verantwortung 是出事誰負責，Zuständigkeit 是這件事歸誰管。
die Aufgabe｜分派的工作、任務｜Zu Ihren Aufgaben gehört die Betreuung der Kunden.｜您的工作包括服務客戶。
die Pflicht｜必須履行的義務｜Der Staat hat die Pflicht, seine Bürger zu schützen.｜國家有義務保護人民。
die Verantwortung｜出事要負的責任（für +Akk）｜Der Vorstand trägt die Verantwortung.｜董事會負起責任。
die Zuständigkeit｜職權範圍｜Das fällt nicht in unsere Zuständigkeit.｜這不在我們的職權範圍內。
@shift｜改變、轉變｜change, shift
!Änderung 是改一個地方，Wandel 是整個社會慢慢變，Wende 是突然轉向。
die Änderung｜具體的修改：條文、時刻表｜Die Änderung tritt im Juli in Kraft.｜這項修改七月生效。
die Veränderung｜整體的變化｜Die Veränderungen im Team waren spürbar.｜團隊裡的變化很明顯。
der Wandel｜長期、社會層面的轉變，沒有複數｜Der Wandel trifft die ganze Gesellschaft.｜這場轉變影響整個社會。
die Wende｜方向的大轉折；die Wende 也專指 1989 年兩德劇變｜Die Umfragen deuten auf eine Wende hin.｜民調顯示出現轉折。
@opinion｜意見、立場｜opinion, position
!Meinung 和 Ansicht 是個人看法；Haltung 是一貫的態度；Stellungnahme 是對外正式表態。
die Meinung｜意見，最通用｜Meiner Meinung nach ist das zu teuer.｜我認為這太貴了。
die Ansicht｜看法，較正式｜Ich bin anderer Ansicht.｜我有不同的看法。
die Haltung｜一貫的態度、立場（zu +Dat）｜Die Haltung der Regierung bleibt unverändert.｜政府的立場不變。
der Standpunkt｜在爭論中堅持的立場｜Beide Seiten beharren auf ihrem Standpunkt.｜雙方都堅持自己的立場。
die Stellungnahme｜對外的正式聲明、表態｜Die Behörde lehnte eine Stellungnahme ab.｜主管機關拒絕表態。
@goal｜目標、目的｜goal, purpose
!Ziel 是要到達的地方，Zweck 是東西或行動的用處，Absicht 是心裡的打算。
das Ziel｜想達到的目標；目的地｜Unser Ziel ist eine Lösung bis Mai.｜我們的目標是五月前解決。
der Zweck｜東西或行動的用途、目的｜Der Zweck der Übung ist klar.｜這次演練的目的很清楚。
die Absicht｜心裡的打算、意圖｜Das war nicht meine Absicht.｜那不是我的本意。
@deadline｜期限、日期｜deadline, date
!Frist 是一段時間，Termin 和 Stichtag 是某一天或某個時刻。
die Frist｜一段期限，要在這之前完成｜Die Frist für die Bewerbung endet am Freitag.｜應徵期限到星期五。
der Termin｜約好的時間、預約｜Ich habe um zehn einen Termin beim Arzt.｜我十點有約看醫生。
der Stichtag｜計算或生效的基準日｜Der Stichtag für die Zählung ist der erste Mai.｜統計的基準日是五月一日。
@situation｜情況、狀態｜situation, state
!Lage 和 Situation 說局勢，Zustand 說人或東西好不好，Stand 說進行到哪裡。
die Lage｜局勢、處境，新聞最常用；也指位置｜Die Lage im Krisengebiet ist angespannt.｜危機地區的局勢緊張。
die Situation｜情況，和 Lage 相近，日常也用｜In dieser Situation hilft nur Geduld.｜這種情況只能耐心等待。
der Zustand｜人或東西的狀態好壞｜Der Zustand des Patienten ist stabil.｜病人的情況穩定。
der Stand｜目前的進度、最新消息｜Nach aktuellem Stand gibt es keine Verletzten.｜依目前掌握的消息，沒有人受傷。
@attack｜攻擊｜attack
!Angriff 什麼攻擊都行；Anschlag 是預謀的恐攻；Attentat 針對特定人物。
der Angriff｜攻擊：軍事、網路、言語｜Der Angriff traf mehrere Städte.｜攻擊波及數個城市。
der Anschlag｜預謀的恐怖攻擊（auf +Akk）｜Bei dem Anschlag wurden drei Menschen verletzt.｜三人在恐攻中受傷。
das Attentat｜針對特定人物的刺殺行動｜Das Attentat auf den Politiker scheiterte.｜刺殺該政治人物的行動失敗。
der Überfall｜突襲；搶劫｜Nach dem Überfall auf die Bank flohen die Täter.｜搶銀行後歹徒逃逸。
@growth｜增加、成長｜increase, growth
!跟著動詞走：ansteigen 自己上升 → Anstieg，erhöhen 有人調高 → Erhöhung。
der Anstieg｜數字自己上升｜Der Anstieg der Mieten macht vielen Sorgen.｜房租上漲讓很多人擔心。
die Erhöhung｜有人調高：價格、稅、薪資｜Die Erhöhung des Mindestlohns ist beschlossen.｜調高最低工資已經定案。
die Zunahme｜數量或程度增加｜Die Polizei meldet eine Zunahme der Einbrüche.｜警方通報闖空門案增加。
das Wachstum｜持續成長：經濟、人口，沒有複數｜Das Wachstum der Wirtschaft verlangsamt sich.｜經濟成長放緩。
@reduction｜減少、調降｜decrease, cut
!Rückgang 是自己變少，Senkung 和 Kürzung 是有人決定減少。
der Rückgang｜數字自己下降｜Der Rückgang der Geburten setzt sich fort.｜出生人數持續下降。
die Senkung｜調降稅、價格、利率｜Die Senkung der Steuern kostet Milliarden.｜減稅要花數十億。
die Kürzung｜刪減經費、補助、薪水｜Gegen die Kürzungen gibt es Proteste.｜有人抗議刪減經費。
der Abbau｜逐步裁減、拆除：職位、債務、設施｜Der Konzern plant den Abbau von 800 Stellen.｜集團計畫裁減八百個職位。
@shortage｜缺乏、短缺｜shortage, lack
!Engpass 是暫時卡住，之後會好；Mangel 可以是長期的，後面接 an +Dat。
der Mangel｜缺乏（an +Dat）；也指缺陷｜Der Mangel an Fachkräften bremst die Wirtschaft.｜專業人力不足拖累經濟。
die Knappheit｜東西不夠分｜Die Knappheit auf dem Wohnungsmarkt hält an.｜住宅市場持續短缺。
der Engpass｜暫時的供應瓶頸｜Bei einigen Medikamenten gibt es Engpässe.｜有些藥品供應吃緊。
@people｜人民、居民｜citizens, population
!Bürger 說權利，Einwohner 說人數，Bevölkerung 說整體。
der Bürger｜公民、市民，有權利義務｜Die Bürger stimmen über das Projekt ab.｜市民就這個計畫投票。
der Einwohner｜居民，算人數用｜Die Stadt hat rund eine Million Einwohner.｜這座城市約有一百萬居民。
die Bevölkerung｜全體人口，用單數｜Die Bevölkerung wird immer älter.｜人口越來越老化。
@condition｜條件、要求｜condition, requirement
!Bedingung 是談好或開出的條件；Voraussetzung 是事先就得具備的前提；Auflage 是主管機關核准時附加的規定；Anforderung 是對能力或品質的要求。
die Bedingung｜沒達到就不成立的條件；複數也指工作、生活環境｜Die Bank stellt strenge Bedingungen.｜銀行開出嚴格的條件。
die Voraussetzung｜先具備才能往下走的前提（für +Akk）｜Gute Sprachkenntnisse sind eine Voraussetzung für die Stelle.｜語言能力好是這個職位的前提。
die Auflage｜核准時附帶的規定；也指書的版次｜Die Behörde genehmigt den Bau nur unter strengen Auflagen.｜主管機關只在嚴格的附帶規定下核准興建。
die Anforderung｜人或產品要達到的要求，多用複數｜Das Gerät erfüllt alle Anforderungen.｜這台機器符合所有要求。
@proposal｜提議、草案｜proposal, suggestion
!Anregung 語氣最客氣，只是提供參考；Entwurf 已經寫成文字，還能改。
der Vorschlag｜提議、建議｜Der Vorschlag fand breite Zustimmung.｜提議獲得廣泛贊同。
die Anregung｜供參考的想法，語氣客氣｜Vielen Dank für Ihre Anregungen.｜謝謝您的建議。
der Entwurf｜草稿、草案｜Der Entwurf liegt dem Parlament vor.｜草案已送交國會。
@important｜重要｜important, crucial
!強度由一般到最強：wichtig → wesentlich → entscheidend；maßgeblich 說的是影響力。
wichtig｜重要，最通用｜Diese Frage ist sehr wichtig.｜這個問題很重要。
bedeutend｜重大、有份量：人物、成就、地點｜Berlin ist ein bedeutender Standort.｜柏林是重要的據點。
wesentlich｜核心的；加比較級是「……得多」｜Der Bericht nennt drei wesentliche Punkte.｜報告提出三個核心重點。
entscheidend｜決定成敗的｜Die nächsten Tage sind entscheidend.｜接下來幾天是關鍵。
maßgeblich｜起主導作用的，書面｜Er war maßgeblich an der Reform beteiligt.｜他在改革中扮演主導角色。
=die Wichtigkeit 重要性｜die Bedeutung 重要性；意思
@necessary｜必要｜necessary, required
!強度由弱到強：nötig → notwendig、erforderlich → unerlässlich。
nötig｜需要的，日常｜Eine Anmeldung ist nicht nötig.｜不需要報名。
notwendig｜必要的，較正式｜Die Reform ist dringend notwendig.｜改革刻不容緩。
erforderlich｜依規定需要的：公文、徵才廣告｜Gute Englischkenntnisse sind erforderlich.｜需具備良好的英文能力。
unerlässlich｜絕對不可少的（für +Akk）｜Vertrauen ist für die Zusammenarbeit unerlässlich.｜合作不能沒有信任。
=die Notwendigkeit 必要性
@difficult｜困難｜difficult, demanding
!schwer 說吃力，schwierig 說棘手，kompliziert 說複雜；anspruchsvoll 是正面的「有挑戰性」。
schwer｜難、吃力；也指「重」「嚴重」｜Die Prüfung war schwer.｜考試很難。
schwierig｜棘手，要顧慮很多事｜Die Verhandlungen sind schwierig.｜談判很棘手。
kompliziert｜複雜、不容易搞懂｜Das Verfahren ist zu kompliziert.｜程序太複雜了。
anspruchsvoll｜要求高、有挑戰性，徵才廣告常見｜Wir bieten eine anspruchsvolle Tätigkeit.｜我們提供有挑戰性的工作。
@clear｜清楚、明顯｜clear, obvious
!eindeutig 是只有一種解釋，offensichtlich 是一看就知道；deutlich 也常表示「幅度大」。
klar｜清楚明白；口語也是「當然」｜Die Regeln sind klar.｜規則很清楚。
deutlich｜看得出來、聽得清楚；幅度明顯｜Die Preise sind deutlich gestiegen.｜價格明顯上漲。
eindeutig｜只有一種解釋，沒有疑義｜Das Ergebnis ist eindeutig.｜結果毫無疑義。
offensichtlich｜一看就知道｜Der Fehler ist offensichtlich.｜錯誤很明顯。
=die Klarheit 清楚｜die Deutlichkeit 明確
@apparently｜看來、據說｜apparently, allegedly
!新聞用這幾個字標示可信度。嚴格來說 anscheinend 是「看來是真的」，scheinbar 是「看起來像，其實不是」，口語常混用。
offenbar｜有跡象看得出來，新聞最常用｜Der Täter handelte offenbar allein.｜歹徒顯然是單獨犯案。
anscheinend｜看來是真的，日常｜Anscheinend ist niemand zu Hause.｜看來沒有人在家。
scheinbar｜看起來像，其實不是｜Die scheinbar einfache Lösung war teuer.｜看似簡單的辦法其實很貴。
angeblich｜據說，記者不背書｜Der Minister wusste angeblich nichts davon.｜部長據稱不知情。
vermutlich｜大概，有根據的推測｜Die Ursache war vermutlich ein Kurzschluss.｜起因可能是短路。
@continuous｜持續、不間斷｜continuous, constant
!kontinuierlich 和 stetig 是平穩、不中斷地發展；ständig 是「老是、一直」，常帶抱怨；dauerhaft 是能長久維持；anhaltend 是已經持續一陣子、還沒停。
kontinuierlich｜平穩不中斷，正式，報告和新聞常用｜Die Zahl der Nutzer wächst kontinuierlich.｜使用者人數持續成長。
stetig｜一點一點穩定地變化，常跟 steigen、wachsen 一起用｜Der Umsatz ist in den letzten Jahren stetig gestiegen.｜營業額這幾年穩定上升。
ständig｜一直、老是；放在名詞前也指「常設的」｜Das Telefon klingelt ständig.｜電話一直響。
dauerhaft｜長久、能維持下去｜Wir suchen eine dauerhafte Lösung.｜我們在找長久的解決辦法。
anhaltend｜持續一陣子還沒停，常說天氣、局勢｜Die anhaltende Trockenheit schadet der Ernte.｜持續的乾旱損害收成。
=die Kontinuität 連續性｜die Beständigkeit 持久、穩定｜die Dauer 持續的時間
@same｜相同、相似｜same, similar
!identisch 是一模一樣；gleich 是同一種、同樣多；ähnlich 只是相像；vergleichbar 是程度相當、可以拿來比。
gleich｜一樣的；當副詞還有「馬上」的意思｜Frauen und Männer sollen den gleichen Lohn bekommen.｜女性和男性應該領一樣的薪水。
identisch｜完全相同、找不出差別，正式（mit +Dat）｜Die Kopie ist mit dem Original identisch.｜副本和正本完全相同。
ähnlich｜相像但不一樣；「像某人」接 +Dat｜Die beiden Parteien verfolgen ähnliche Ziele.｜這兩個政黨的目標很像。
vergleichbar｜程度相當（mit +Dat）｜Die Mieten sind mit denen in Berlin vergleichbar.｜房租和柏林差不多。
=die Gleichheit 相同；平等｜die Identität 身分；同一性｜die Ähnlichkeit 相似
@currently｜目前｜currently, at present
!意思都是「目前」，差在語氣。zurzeit 連在一起寫；zur Zeit 分開寫是「在……的時代」。
derzeit｜新聞、公文最常用｜Derzeit gibt es keine Hinweise auf eine Gefahr.｜目前沒有危險的跡象。
zurzeit｜日常和書面都行｜Herr Braun ist zurzeit nicht im Büro.｜Braun 先生目前不在辦公室。
aktuell｜目前的、最新的，常當形容詞｜Die aktuellen Zahlen liegen vor.｜最新數字已經出來了。
momentan｜此刻，暫時這樣，偏口語｜Ich habe momentan viel zu tun.｜我現在很忙。
gegenwärtig｜現今的，比較書面｜Die gegenwärtige Lage ist unsicher.｜當前局勢不穩定。
@immediately｜立刻、不久｜immediately, soon
!sofort 是現在就做；umgehend 是商業書信的「盡快」；unverzüglich 是法律上的「不得拖延」。
sofort｜馬上，日常｜Bitte rufen Sie sofort einen Arzt.｜請馬上叫醫生。
umgehend｜盡快，商業書信｜Wir werden uns umgehend bei Ihnen melden.｜我們會盡快與您聯絡。
unverzüglich｜不得拖延：法律、公文｜Änderungen sind unverzüglich mitzuteilen.｜如有變更須立即通知。
demnächst｜不久之後，時間不確定｜Demnächst eröffnet hier ein neues Restaurant.｜這裡不久會開一家新餐廳。
@different｜不同｜different
!anders 不放在名詞前面，也不變化；名詞前用 ander-、verschieden、unterschiedlich。
unterschiedlich｜各不相同，強調差異｜Die Meinungen sind unterschiedlich.｜意見不一。
verschieden｜不一樣；複數放名詞前是「各種」｜Es gibt verschiedene Möglichkeiten.｜有各種可能。
anders｜跟原本或別的不一樣｜Diesmal ist alles anders.｜這次一切都不同。
abweichend｜和標準、計畫有出入｜Abweichende Regelungen sind möglich.｜可以另訂不同的規定。
=der Unterschied 差別｜die Verschiedenheit 差異｜die Abweichung 偏差
@effective｜有效｜effective, efficient
!effektiv 是有沒有達到目的，effizient 是有沒有省時省力。
wirksam｜有效果的：藥、措施；法律上「生效」｜Das Medikament ist gegen das Virus wirksam.｜這種藥對病毒有效。
effektiv｜達到目的的；也指「實際的」｜Wir brauchen eine effektive Strategie.｜我們需要有效的策略。
effizient｜省時省力、效率高｜Die neue Heizung arbeitet sehr effizient.｜新暖氣的運轉效率很高。
=die Wirksamkeit 效力｜die Effektivität 成效｜die Effizienz 效率
@however｜但是、儘管如此｜however, nevertheless
!jedoch、allerdings 是對比或補一個限制；dennoch、trotzdem 是「照理不會，結果還是」。
jedoch｜但是，書面，比 aber 正式｜Die Kosten sind jedoch hoch.｜但是費用很高。
allerdings｜不過，補上一個限制｜Das Angebot ist gut, allerdings sehr teuer.｜這個方案不錯，不過很貴。
dennoch｜儘管如此還是，書面｜Es regnete, dennoch kamen Tausende.｜下著雨，還是來了好幾千人。
trotzdem｜還是、仍然，日常｜Er war krank und ging trotzdem zur Arbeit.｜他生病了還是去上班。
@responsible｜負責｜responsible
!問「該找誰」用 zuständig，問「是誰的責任」用 verantwortlich，兩個都接 für +Akk。
zuständig｜業務歸誰管｜Für Visa ist die Botschaft zuständig.｜簽證由大使館負責。
verantwortlich｜出事要負責｜Wer ist für den Fehler verantwortlich?｜誰要為這個錯誤負責？
=die Zuständigkeit 管轄、權責｜die Verantwortung 責任
`;

/** split｜type｜root｜gloss｜English, as in focus/format.ts: the words above that no other list has. */
export const NEW_WORD_LINES = `
ver+spät+en｜V sich｜spät｜遲到、誤點｜be late, be delayed
auf|schieben｜V +Akk｜schieb｜拖延、延後｜put off, postpone
hinaus|zögern｜V +Akk｜zöger｜（故意）拖延｜drag out, delay
melden｜V +Akk｜meld｜報導；通報；（sich）聯絡、報到｜report; get in touch
steigen｜V sein｜steig｜上升、上漲；登上｜rise, climb
wachsen｜V sein｜wachs｜成長、長大｜grow
steigern｜V +Akk｜steig｜提升、增加｜increase, boost
sinken｜V sein｜sink｜下降；下沉｜fall, sink
senken｜V +Akk｜senk｜調降、降低｜lower, reduce
reduzieren｜V +Akk｜reduz｜減少、降低｜reduce
kürzen｜V +Akk｜kurz｜縮短、刪減｜cut, shorten
be+stimmen｜V +Akk｜stimm｜決定、規定｜determine, decide
weigern｜V sich｜weiger｜拒絕（做某事）｜refuse
er+klären｜V +Akk｜klar｜解釋、說明；聲明｜explain, declare
be+mängel+n｜V +Akk｜mangel｜指出缺點、挑出毛病｜criticize, find fault with
prüfen｜V +Akk｜prüf｜檢查、審查｜check, examine
kontrollieren｜V +Akk｜kontroll｜檢查；控制｜check, control
garantieren｜V +Akk｜garant｜保證｜guarantee
ver+wenden｜V +Akk｜wend｜使用、運用｜use
nutzen｜V +Akk｜nutz｜利用、使用｜use, make use of
an|wenden｜V +Akk｜wend｜應用、套用｜apply
ver+ändern｜V +Akk｜änder｜改變｜change, alter
enden｜V｜end｜結束、告終｜end
passieren｜V sein｜passier｜發生｜happen, occur
geschehen｜V sein｜scheh｜發生｜happen, occur
er+eig+n+en｜V sich｜eig｜發生（事故、事件）｜occur, take place
be+wirken｜V +Akk｜wirk｜造成、產生效果｜bring about, cause
hervor|rufen｜V +Akk｜ruf｜引起、激起｜evoke, cause
ver+nicht+en｜V +Akk｜nicht｜毀滅、消滅｜destroy, annihilate
schaden｜V +Dat｜schad｜損害、有害｜harm, damage
aus|scheiden｜V sein｜scheid｜離開（職位）；出局｜leave, be eliminated
schätzen｜V +Akk｜schätz｜估計；重視｜estimate; appreciate
be+merken｜V +Akk｜merk｜注意到、察覺｜notice
emp+fangen｜V +Akk｜fang｜接待；接收｜receive
kriegen｜V +Akk｜krieg｜（口語）得到、拿到｜get
be+nöt+igen｜V +Akk｜not｜需要｜need, require
er+fordern｜V +Akk｜forder｜需要（某種條件）｜require, call for
be+dürfen｜V +Gen｜dürf｜需要（書面）｜require, need
aus|tauschen｜V +Akk｜tausch｜更換、交換｜replace, exchange
ab|lösen｜V +Akk｜lös｜接替、取代；剝下｜replace, relieve
be+an+stand+en｜V +Akk｜steh｜指出不合格、提出異議｜object to, complain about
reklamieren｜V +Akk｜reklam｜（因瑕疵）要求退換、投訴｜complain about, return
Grund｜m ¨-e｜grund｜理由、原因；底部｜reason; ground
Aus+lös+er｜m -｜lös｜導火線、觸發點；快門｜trigger; shutter release
Folge｜f -n｜folg｜後果；一集｜consequence; episode
Sitz+ung｜f -en｜sitz｜（正式）會議｜meeting, session
Tag+ung｜f -en｜tag｜研討會、會議｜conference
Treff+en｜n -｜treff｜會面、聚會｜meeting, get-together
Ver+samml+ung｜f -en｜sammel｜集會、大會｜assembly, gathering
Lohn｜m ¨-e｜lohn｜工資｜wage, pay
Ein+komm+en｜n -｜komm｜收入、所得｜income
Honorar｜n -e｜honorar｜（自由業的）酬勞｜fee
Gebühr｜f -en｜gebühr｜規費、手續費｜fee, charge
Firma｜f Firmen｜firm｜公司｜company, firm
Be+trieb｜m -e｜treib｜工廠、企業；運作｜business; operation
Konzern｜m -e｜konzern｜（企業）集團｜corporate group
Mit+arbeit+er｜m -｜arbeit｜員工、同事｜employee, staff member
An+gestellt+er｜m Angestellte｜stell｜職員、受雇者｜employee
Be+schäftigt+er｜m Beschäftigte｜schäft｜受雇者、就業人員｜employee, employed person
Hürde｜f -n｜hürd｜障礙、門檻｜hurdle, obstacle
Pflicht｜f -en｜pflicht｜義務｜duty, obligation
Wandel｜m ohne｜wandel｜轉變、變遷｜change, transformation
Wende｜f -n｜wend｜轉折、轉捩點｜turning point
Mein+ung｜f -en｜mein｜意見、看法｜opinion
Stand+punkt｜m -e｜steh｜立場、觀點｜point of view, position
Ziel｜n -e｜ziel｜目標；目的地｜goal; destination
Zweck｜m -e｜zweck｜目的、用途｜purpose
Termin｜m -e｜termin｜約定的時間、預約｜appointment, date
Stich+tag｜m -e｜tag｜基準日、截止日｜cut-off date
Lage｜f -n｜leg｜情勢、處境；位置｜situation; location
Attentat｜n -e｜attentat｜刺殺行動｜assassination attempt
wichtig｜A｜wichtig｜重要的｜important
be+deut+end｜A｜deut｜重要的、重大的｜significant, important
wesent+lich｜A｜wesen｜核心的、重大的｜essential, substantial
nöt+ig｜A｜not｜需要的、必要的｜necessary
not+wend+ig｜A｜wend｜必要的｜necessary
un+er+läss+lich｜A｜lass｜不可或缺的｜indispensable, essential
schwier+ig｜A｜schwer｜困難的、棘手的｜difficult, tricky
schwer｜A｜schwer｜難的；重的；嚴重的｜difficult; heavy; serious
kompliziert｜A｜kompliz｜複雜的｜complicated
deut+lich｜A｜deut｜清楚的、明顯的｜clear, distinct
klar｜A｜klar｜清楚的｜clear
an+schein+end｜Adv｜schein｜看來、似乎｜apparently, seemingly
schein+bar｜A｜schein｜表面上的、看似｜seeming, ostensible
ver+mut+lich｜Adv｜mut｜可能、大概｜presumably, probably
zur+zeit｜Adv｜zeit｜目前｜currently, at present
momentan｜A｜moment｜目前的、此刻的｜current, at the moment
gegen+wärt+ig｜A｜wärt｜目前的、現今的｜current, present
sofort｜Adv｜sofort｜立刻、馬上｜immediately, at once
dem+nächst｜Adv｜nah｜不久之後｜soon, shortly
unter+schied+lich｜A｜scheid｜不同的、各異的｜different, varying
ver+schied+en｜A｜scheid｜不同的、各種的｜different, various
anders｜Adv｜ander｜不一樣地、不同｜different, differently
ab+weich+end｜A｜weich｜有出入的、不同的｜divergent, differing
effizient｜A｜effizient｜有效率的｜efficient
jedoch｜Adv｜doch｜然而、但是｜however
aller+dings｜Adv｜ding｜不過、然而｜however, though
dennoch｜Adv｜noch｜儘管如此、仍然｜nevertheless, still
trotz+dem｜Adv｜trotz｜儘管如此、還是｜nevertheless, anyway
Bürg+er｜m -｜bürg｜公民、市民｜citizen
An+reg+ung｜f -en｜reg｜建議；啟發｜suggestion; stimulus
Knapp+heit｜f ohne｜knapp｜短缺｜shortage, scarcity
Wachs+tum｜n ohne｜wachs｜成長｜growth
Senk+ung｜f -en｜senk｜調降、降低｜reduction, lowering
Kürz+ung｜f -en｜kurz｜刪減、縮短｜cut, reduction
Ab+bau｜m ohne｜bau｜裁減；拆除；開採｜reduction; dismantling
Auf+lage｜f -n｜leg｜（核准時附帶的）規定；（書的）版次｜condition, requirement; edition
kontinuierlich｜A｜kontinu｜持續的、不間斷的｜continuous, steady
stet+ig｜A｜stet｜穩定持續的｜steady, constant
ständ+ig｜A｜steh｜一直、老是；常設的｜constant, permanent
gleich｜A｜gleich｜相同的；馬上｜same, equal; right away
identisch｜A｜ident｜完全相同的｜identical
ähn+lich｜A｜ähn｜相似的｜similar
ver+gleich+bar｜A｜gleich｜可以相比的、程度相當的｜comparable
aus|helfen｜V +Dat｜helf｜（臨時）幫忙、支援｜help out
assistieren｜V +Dat｜assist｜協助、當助手｜assist
ver+treiben｜V +Akk｜treib｜趕走、驅逐；經銷｜drive out, expel; sell, distribute
ver+jagen｜V +Akk｜jag｜趕跑、嚇跑｜chase away
ver+drängen｜V +Akk｜dräng｜擠掉、取代；（心理）壓抑｜displace, push out; repress
aus|weisen｜V +Akk｜weis｜驅逐出境；（sich）出示證件｜expel, deport; prove one's identity
Weiger+ung｜f -en｜weiger｜不肯（做某事）｜refusal
Er+örter+ung｜f -en｜ort｜（逐點的）討論、探討｜discussion
Reklamation｜f -en｜reklam｜客訴、（因瑕疵）退換貨要求｜complaint, claim
`;
