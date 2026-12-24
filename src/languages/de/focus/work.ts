/**
 * Workplace vocabulary (B2–C1): applying, contracts, meetings, e-mails,
 * projects, management. Picked by hand (no free German office corpus exists to
 * count), so the choice is ours. Line format: focus/format.ts.
 */
import type { FocusTheme } from './format';

export const WORK_THEMES: FocusTheme[] = [
  {
    id: 'work-apply',
    area: 'work',
    title: '求職與面試',
    native: 'Bewerbung',
    lines: `
Be+werb+ung｜f -en｜werb｜應徵、求職申請｜application｜3 為自己爭取 (werben) 某個位子 → sich bewerben um｜Vielen Dank für Ihre Bewerbung.｜感謝您的應徵。
Vor+stell+ung+s+ge+spräch｜n -e｜sprech｜面試｜job interview｜3 介紹自己 (sich vorstellen) 的談話 (Gespräch)｜Wir möchten Sie zu einem Vorstellungsgespräch einladen.｜我們想邀請您來面試。
Stelle+n+an+zeig+e｜f -n｜zeig｜徵才廣告｜job advertisement｜3 職缺 (Stelle) 的廣告 (Anzeige)｜Ich habe Ihre Stellenanzeige mit großem Interesse gelesen.｜我懷著高度興趣讀了貴公司的徵才廣告。
Leb+ens+lauf｜m ¨-e｜lauf｜履歷｜CV, résumé｜3 人生 (Leben) 跑過 (laufen) 的路｜Bitte senden Sie uns Ihren Lebenslauf.｜請將您的履歷寄給我們。
An+schreib+en｜n -｜schreib｜求職信、正式信函｜cover letter｜3 對著某人 (an) 寫 (schreiben)｜Im Anschreiben sollte Ihre Motivation deutlich werden.｜求職信應清楚表達您的動機。
Be+ruf+s+er+fahr+ung｜f -en｜fahr｜工作經驗｜work experience｜3 職業 (Beruf) ＋ 經驗 (Erfahrung：走過 fahren 才得到)｜Mehrjährige Berufserfahrung ist von Vorteil.｜具多年工作經驗者佳。
Kennt+nis｜f -se｜kenn｜知識、（專業）能力（多用複數）｜knowledge, skills｜3 認識 (kennen) ＋ -nis｜Sehr gute Kenntnisse in Excel werden vorausgesetzt.｜須精通 Excel。
Eign+ung｜f ohne｜eign｜適任、適合度｜suitability｜3 適合 (sich eignen) ＋ -ung｜Wir prüfen Ihre Eignung für die Stelle.｜我們會評估您是否適任這個職位。
ge+eign+et｜A｜eign｜合適的、適任的｜suitable｜3 sich eignen 的過去分詞。für etwas geeignet sein｜Wir suchen eine geeignete Kandidatin.｜我們在找合適的人選。
Weiter+bild+ung｜f -en｜bild｜進修、在職訓練｜further training｜3 繼續 (weiter) 培養 (bilden)｜Die Firma übernimmt die Kosten für die Weiterbildung.｜公司負擔進修費用。
Aus+bild+ung｜f -en｜bild｜（職業）訓練、學徒制培訓｜vocational training, apprenticeship｜3 培養 (bilden) 到完成 (aus)｜Sie hat eine Ausbildung zur Kauffrau gemacht.｜她完成了商務人員的職業培訓。
Zu+sag+e｜f -n｜sag｜答應、錄取通知｜acceptance, job offer｜3 對你 (zu) 說 (sagen) 好｜Ich habe gestern die Zusage bekommen.｜我昨天收到錄取通知。
Ab+sag+e｜f -n｜sag｜拒絕、婉拒信；取消｜rejection; cancellation｜3 把它說 (sagen) 掉 (ab)｜Auf zehn Bewerbungen kamen acht Absagen.｜投了十份履歷，收到八封拒絕信。
Fach+kraft｜f ¨-e｜kraft｜專業人員｜skilled worker｜3 專業 (Fach) 的人力 (Kraft)｜Qualifizierte Fachkräfte sind schwer zu finden.｜合格的專業人員很難找。
Führ+ung+s+kraft｜f ¨-e｜kraft｜主管、管理階層｜manager, executive｜3 領導 (Führung) 的人力 (Kraft)｜Als Führungskraft trägt sie viel Verantwortung.｜身為主管，她責任重大。
be+last+bar｜A｜last｜抗壓的；可靠的（數據）｜resilient; reliable｜3 可以 (-bar) 加上負擔 (belasten) 的｜Sie sind teamfähig und belastbar.｜您具團隊精神且抗壓性高。
team+fäh+ig=team+fähig｜A｜team｜有團隊精神的｜able to work in a team｜3 團隊 (Team) ＋ 有能力 (fähig)｜Wir suchen teamfähige Mitarbeiter.｜我們在找能與團隊合作的員工。
eigen+ständ+ig｜A｜steh｜獨立自主的｜independent｜3 自己 (eigen) 站得住 (stehen – Stand) 的｜Sie arbeiten gern eigenständig.｜您喜歡獨立作業。
ziel+orient+iert｜A｜orient｜目標導向的｜goal-oriented｜3 朝目標 (Ziel) 定方向 (orientiert) 的｜Er arbeitet strukturiert und zielorientiert.｜他工作有條理，且以目標為導向。
Quer+ein+steig+er｜m -｜steig｜轉職者（非本科出身）｜career changer｜3 從旁邊橫著 (quer) 上車 (einsteigen) 的人｜Auch Quereinsteiger sind willkommen.｜也歡迎非本科背景的轉職者。
Probe+zeit｜f -en｜zeit｜試用期｜probation period｜3 測試 (Probe) 的時間 (Zeit)｜Die Probezeit beträgt sechs Monate.｜試用期為六個月。
ein|arbeiten｜V｜arbeit｜帶新人、使熟悉工作；sich einarbeiten 上手｜train, familiarize (with a job)｜3 工作 (arbeiten) 到裡面去 (ein) → 進入狀況｜Eine Kollegin wird Sie in den ersten Wochen einarbeiten.｜前幾週會有同事帶您熟悉工作。
Ein+arbeit+ung｜f -en｜arbeit｜職前培訓、交接上手｜onboarding, induction｜3 工作 (arbeiten) 到裡面去 (ein)｜Wir bieten eine gründliche Einarbeitung.｜我們提供完整的到職培訓。
`,
  },
  {
    id: 'work-contract',
    area: 'work',
    title: '合約、薪資與工時',
    native: 'Arbeitsvertrag und Gehalt',
    lines: `
Arbeit+s+ver+trag｜m ¨-e｜trag｜勞動契約｜employment contract｜3 工作 (Arbeit) ＋ 契約 (Vertrag)｜Bitte schicken Sie den Arbeitsvertrag unterschrieben zurück.｜請將簽好的勞動契約寄回。
be+frist+et｜A｜frist｜定期的、有期限的｜fixed-term｜3 加上 (be-) 期限 (Frist) 的｜Die Stelle ist auf zwei Jahre befristet.｜這個職位以兩年為期。
un+be+frist+et｜A｜frist｜無限期的、不定期（契約）｜permanent, open-ended｜3 沒有 (un-) 期限 (Frist) 的｜Sie bekommt einen unbefristeten Vertrag.｜她拿到不定期契約。
Künd+ig+ung｜f -en｜kund｜解約、解雇、離職（通知）｜termination, notice｜2 告知 (Kunde「消息」) 對方要結束｜Die Kündigung muss schriftlich erfolgen.｜解約必須以書面為之。
Künd+ig+ung+s+frist｜f -en｜frist｜解約預告期｜notice period｜3 解約 (Kündigung) 的期限 (Frist)｜Die Kündigungsfrist beträgt drei Monate zum Quartalsende.｜解約預告期為三個月，至季末為止。
Ge+halt｜n ¨-er｜halt｜薪水（月薪）｜salary｜2 拿到手、握住 (halten) 的 → das Gehalt 薪水；der Gehalt 是「含量、內涵」｜Das Gehalt wird am Monatsende überwiesen.｜薪水於月底匯入。
Ge+halt+s+er+höh+ung｜f -en｜hoch｜加薪｜pay raise｜3 薪水 (Gehalt) ＋ 提高 (erhöhen ← hoch)｜Ich möchte über eine Gehaltserhöhung sprechen.｜我想談談加薪。
Ver+güt+ung｜f -en｜gut｜報酬、酬勞（正式用語）｜remuneration｜3 補償 (vergüten：把它弄好 gut) → 給錢｜Die Vergütung richtet sich nach dem Tarifvertrag.｜報酬依團體協約計算。
Über+stunde｜f -n｜stund｜加班時數（多用複數）｜overtime｜3 超過 (über) 的小時 (Stunde)｜Überstunden werden ausgezahlt oder durch Freizeit ausgeglichen.｜加班會付加班費，或以補休抵銷。
Gleit+zeit｜f ohne｜zeit｜彈性工時｜flexitime｜3 滑動的 (gleiten) 時間 (Zeit)｜Bei uns gibt es Gleitzeit und Homeoffice.｜我們有彈性工時和遠距上班。
Teil+zeit｜f ohne｜zeit｜部分工時｜part-time｜3 部分 (Teil) 時間 (Zeit)；反義 Vollzeit｜Seit der Geburt ihres Kindes arbeitet sie in Teilzeit.｜孩子出生後，她改為部分工時。
Ur+laub+s+an+spruch｜m ¨-e｜sprech｜特休天數、休假權利｜vacation entitlement｜3 休假 (Urlaub) ＋ 主張的權利 (Anspruch)｜Der Urlaubsanspruch beträgt 30 Tage im Jahr.｜每年享有 30 天特休。
Krank+meld+ung｜f -en｜meld｜病假通報｜sick note, calling in sick｜3 生病 (krank) ＋ 報告 (melden)｜Die Krankmeldung muss am ersten Tag vorliegen.｜病假須於第一天通報。
Betrieb+s+rat｜m ¨-e｜rat｜企業職工委員會｜works council｜3 企業 (Betrieb) ＋ 委員會 (Rat)｜Der Betriebsrat muss vor jeder Kündigung angehört werden.｜每次解雇前，都必須徵詢職工委員會的意見。
Tarif+ver+trag｜m ¨-e｜trag｜團體協約（薪資協議）｜collective agreement（≠ tariff）｜3 薪資標準 (Tarif) ＋ 契約 (Vertrag)｜Der neue Tarifvertrag gilt für zwei Jahre.｜新的團體協約效期兩年。
Sozial+ver+sicher+ung｜f ohne｜sicher｜社會保險｜social insurance｜3 社會的 (sozial) ＋ 保險 (Versicherung：使安全 sicher)｜Die Beiträge zur Sozialversicherung steigen.｜社會保險費率上升。
Steuer+er+klär+ung｜f -en｜klar｜報稅、所得稅申報｜tax return｜3 稅 (Steuer) ＋ 說明清楚 (erklären ← klar)｜Die Steuererklärung muss bis Ende Juli abgegeben werden.｜報稅須於七月底前完成。
Lohn+ab+rechn+ung｜f -en｜rechn｜薪資單｜payslip｜3 工資 (Lohn) ＋ 結算 (abrechnen)｜Auf der Lohnabrechnung stehen alle Abzüge.｜薪資單上列有所有扣除額。
Arbeit+geb+er｜m -｜geb｜雇主｜employer｜3 給 (geben) 工作 (Arbeit) 的人｜Der Arbeitgeber zahlt die Hälfte der Beiträge.｜雇主負擔一半的保費。
Arbeit+nehm+er｜m -｜nehm｜受雇者、勞工｜employee｜3 拿 (nehmen) 工作 (Arbeit) 的人｜Arbeitnehmer haben Anspruch auf Pausen.｜受雇者有休息的權利。
Kurz+arbeit｜f ohne｜arbeit｜縮短工時（政府補貼）｜short-time work｜3 短 (kurz) ＋ 工作 (Arbeit)｜Das Werk hat Kurzarbeit angemeldet.｜該工廠已申請縮短工時。
Ab+find+ung｜f -en｜find｜資遣費、補償金｜severance pay｜2 用錢了結 (abfinden) → 給一筆就此作罷｜Sie erhielt eine Abfindung in Höhe von drei Monatsgehältern.｜她拿到相當於三個月薪水的資遣費。
Zu+schuss｜m ¨-e｜schieß｜補助、津貼｜subsidy, grant｜3 額外 (zu) 投 (schießen – Schuss) 錢進去｜Die Firma zahlt einen Zuschuss zum Jobticket.｜公司補助通勤月票。
Dienst+reise｜f -n｜reis｜出差｜business trip｜3 公務 (Dienst) ＋ 旅行 (Reise)｜Nächste Woche bin ich auf Dienstreise.｜我下週出差。
Ver+ein+bar+keit=Ver+einbar+keit｜f ohne｜einbar｜兼顧、相容｜compatibility｜3 能合成一 (vereinbar ← ein「一」)｜Die Vereinbarkeit von Familie und Beruf ist uns wichtig.｜我們重視家庭與工作的兼顧。
`,
  },
  {
    id: 'work-meeting',
    area: 'work',
    title: '會議與討論',
    native: 'Besprechung',
    lines: `
Be+sprech+ung｜f -en｜sprech｜會議、討論｜meeting｜3 針對某事 (be-) 談 (sprechen)｜Die Besprechung wurde auf Montag verlegt.｜會議改到星期一。
Tag+es+ordn+ung｜f -en｜ordn｜議程｜agenda｜3 當天 (Tag) 的順序 (Ordnung)｜Das steht heute nicht auf der Tagesordnung.｜這不在今天的議程上。
Rück+meld+ung｜f -en｜meld｜回覆、回饋意見｜feedback, reply｜3 報告 (melden) 回來 (zurück)｜Ich freue mich auf Ihre Rückmeldung.｜期待您的回覆。
Rück+frag+e｜f -n｜frag｜（針對細節的）追問、疑問｜query, follow-up question｜3 往回 (zurück) 問 (fragen)｜Bei Rückfragen stehe ich gern zur Verfügung.｜如有疑問，歡迎與我聯絡。
Rück+sprach+e｜f -n｜sprech｜商量、（事先）請示｜consultation｜3 回頭 (zurück) 跟人談 (sprechen)。固定說法：nach Rücksprache mit／Rücksprache halten｜Nach Rücksprache mit der Chefin können wir zusagen.｜和主管確認後，我們可以答應。
ab|stimmen｜V sich mit +Dat｜stimm｜協調、對齊；表決｜coordinate｜3 把聲音 (Stimme) 調到一致 → 對齊。über etwas abstimmen 則是「表決」｜Bitte stimmen Sie sich mit der Rechtsabteilung ab.｜請與法務部門協調。
Ab+sprach+e｜f -n｜sprech｜約定、協調｜agreement, arrangement｜3 談 (sprechen) 定 (ab)｜Das geht nur in Absprache mit dem Team.｜這必須先跟團隊協調。
ab|sprechen｜V sich mit +Dat｜sprech｜商量好、講定｜arrange, agree (in advance)｜3 談 (sprechen) 定 (ab)｜Wir sollten uns vorher kurz absprechen.｜我們應該事先簡單商量一下。
An+lieg+en｜n -｜lieg｜（想提出的）事項、請求｜concern, request｜2 躺 (liegen) 在心上 (an) 的事｜Was ist Ihr Anliegen?｜您想洽詢什麼事？
klären｜V｜klar｜釐清、解決（疑問）｜clarify, sort out｜3 使清楚 (klar)｜Das müssen wir noch intern klären.｜這件事我們還要內部釐清。
Ein+wand｜m ¨-e｜wend｜反對意見、異議｜objection｜3 轉 (wenden – wandte) 進來 (ein) 擋住 → 插進反對意見｜Gibt es Einwände gegen den Vorschlag?｜對這個提案有異議嗎？
ein|wenden｜V gegen +Akk｜wend｜提出異議、反駁說｜object｜3 轉 (wenden) 進來 (ein) → 插進反對意見｜Dagegen lässt sich nichts einwenden.｜這一點無可反駁。
zusammen|fassen｜V｜fass｜總結、摘要｜summarize｜3 抓 (fassen) 在一起 (zusammen)｜Ich fasse die wichtigsten Punkte kurz zusammen.｜我簡單總結重點。
Zusammen+fass+ung｜f -en｜fass｜摘要、總結｜summary｜3 抓 (fassen) 在一起 (zusammen)｜Eine Zusammenfassung finden Sie im Anhang.｜摘要請見附件。
an|merken｜V｜merk｜補充說明、指出｜remark, note｜3 在旁邊 (an) 做記號 (merken)｜Ich möchte noch etwas anmerken.｜我想補充一點。
An+merk+ung｜f -en｜merk｜註解、意見｜note, comment｜3 在旁邊 (an) 做記號 (merken)｜Vielen Dank für Ihre Anmerkungen zum Entwurf.｜感謝您對草案的意見。
ver+tagen｜V auf +Akk｜tag｜延期（會議、審理）｜adjourn, postpone｜3 挪到別 (ver-) 天 (Tag)｜Die Sitzung wird auf nächste Woche vertagt.｜會議延到下週。
ver+schieben｜V auf +Akk｜schieb｜延後、改期；挪動｜postpone; move｜3 推 (schieben) 到別處 (ver-)｜Können wir den Termin auf Freitag verschieben?｜可以把時間改到星期五嗎？
er+örtern｜V｜ort｜（詳細）討論、探討｜discuss｜2 把問題的位置 (Ort) 弄清楚 (er-)｜Wir werden die Vor- und Nachteile erörtern.｜我們會詳細討論優缺點。
nach|voll+ziehen｜V｜zieh｜理解（別人的想法、決定）｜understand, follow｜3 跟著 (nach) 走 (vollziehen 執行) 一遍 → 能理解｜Ich kann Ihre Entscheidung gut nachvollziehen.｜我很能理解您的決定。
nach+voll+zieh+bar｜A｜zieh｜可以理解的、有跡可循的｜understandable, comprehensible｜3 能 (-bar) 跟著走一遍 (nachvollziehen) 的｜Die Gründe sind für mich nachvollziehbar.｜這些理由我可以理解。
An+sprech+partner｜m -｜partner｜聯絡窗口、負責人｜contact person｜3 可以去跟他說話 (ansprechen) 的夥伴 (Partner)｜Herr Weber ist Ihr Ansprechpartner für alle technischen Fragen.｜技術問題請洽 Weber 先生。
aus|tauschen｜V sich über +Akk｜tausch｜交換（意見、資訊）｜exchange (views)｜3 交換 (tauschen) 出去 (aus)｜Wir haben uns über den aktuellen Stand ausgetauscht.｜我們交流了目前的進度。
ein|bringen｜V sich｜bring｜積極參與、貢獻（想法）｜contribute, get involved｜3 把自己帶 (bringen) 進去 (ein)｜Alle können sich mit eigenen Ideen einbringen.｜大家都可以貢獻自己的想法。
Aus+tausch｜m ohne｜tausch｜交流、交換｜exchange｜3 交換 (tauschen) 出去 (aus)｜Der regelmäßige Austausch im Team ist wichtig.｜團隊定期交流很重要。
`,
  },
  {
    id: 'work-mail',
    area: 'work',
    title: 'E-Mail 與正式書信',
    native: 'Geschäftskorrespondenz',
    note: '例句都可以直接改成自己的信。固定句型整句背，比單背一個字有用。',
    lines: `
An+hang｜m ¨-e｜häng｜附件｜attachment｜3 掛 (hängen) 在上面 (an)｜Im Anhang finden Sie die Unterlagen.｜文件請見附件。
an+bei｜Adv｜bei｜隨信附上｜enclosed, attached｜3 在旁邊 (bei) 附著 (an)｜Anbei sende ich Ihnen das Protokoll.｜隨信附上會議紀錄。
bei|fügen｜V +Dat｜füg｜附上、附加｜attach, enclose｜3 接合 (fügen) 到旁邊 (bei)｜Die Rechnung habe ich dieser E-Mail beigefügt.｜發票已附在這封信中。
Unter+lag+e｜f -n｜leg｜文件、資料（多用複數）｜documents, papers｜2 墊在下面 (unter) 放 (legen) 的東西 → 依據的文件｜Bitte reichen Sie die fehlenden Unterlagen nach.｜請補交缺少的文件。
ein|reichen｜V｜reich｜提交、遞交（申請、文件）｜submit, hand in｜3 遞 (reichen) 進去 (ein)｜Den Antrag können Sie online einreichen.｜您可以線上提交申請。
be+züg+lich｜P +Gen｜zieh｜關於（書面用語）｜regarding｜3 有關聯 (Bezug ← ziehen) 的｜Bezüglich Ihrer Anfrage kann ich Ihnen Folgendes mitteilen.｜關於您的詢問，謹回覆如下。
hin+sicht+lich｜P +Gen｜seh｜在…方面、關於｜with regard to｜3 往那邊 (hin) 看 (Sicht) → 就這方面來看｜Hinsichtlich des Zeitplans gibt es noch offene Fragen.｜時程方面還有未決的問題。
gegeben+en+falls｜Adv｜geb｜必要時、如適用（縮寫 ggf.）｜if necessary, if applicable｜3 在給定的 (gegeben) 情況 (Fall) 下｜Gegebenenfalls melden wir uns telefonisch.｜必要時我們會電話聯絡。
um+geh+end｜A｜geh｜立即、儘速｜immediate, prompt｜2 原本指隨「回程」的郵件答覆 (umgehen 繞回來) → 馬上｜Ich melde mich umgehend bei Ihnen.｜我會儘速與您聯絡。
un+ver+züg+lich｜A｜zieh｜立即、不得拖延（法律、公文用語）｜immediate, without delay｜3 不 (un-) 拖延 (Verzug ← ziehen) 的｜Bitte informieren Sie uns unverzüglich.｜請立即通知我們。
vor+ab｜Adv｜vor｜事先、預先｜in advance｜3 在前面 (vor) 先弄掉 (ab)｜Vielen Dank vorab für Ihre Mühe.｜先謝謝您費心。
Un+an+nehm+lich+keit｜f -en｜nehm｜不便、麻煩（多用複數）｜inconvenience｜3 不 (un-) 好接受 (annehmen) 的事｜Wir bitten, die Unannehmlichkeiten zu entschuldigen.｜造成不便，敬請見諒。
Be+scheid｜m -e｜scheid｜（官方）通知、答覆｜notification, reply｜2 決定 (entscheiden 同家族) 之後告訴你｜Sagen Sie mir bitte bis Freitag Bescheid.｜請在星期五前告訴我。
An+frag+e｜f -n｜frag｜詢問、洽詢｜inquiry, request｜3 向某人 (an) 問 (fragen)｜Vielen Dank für Ihre Anfrage vom 3. Mai.｜感謝您五月三日的來信詢問。
Aus+kunft｜f ¨-e｜komm｜（回覆的）資訊、答覆｜information｜3 出來 (aus) 的消息 (-kunft ← kommen)｜Leider kann ich Ihnen dazu keine Auskunft geben.｜很抱歉，這方面我無法提供資訊。
Kennt+nis+nahme｜f ohne｜nehm｜知悉｜acknowledgement, (for your) information｜3 拿到 (nehmen) 認知 (Kenntnis)｜Ich leite Ihnen die Mail zur Kenntnisnahme weiter.｜此信轉寄給您，供您知悉。
entgegen|kommen｜V sein +Dat｜komm｜通融、配合；迎面而來｜accommodate; come toward｜3 迎著你 (entgegen) 走過來 (kommen) → 各退一步｜Beim Preis können wir Ihnen etwas entgegenkommen.｜價格方面我們可以稍作讓步。
ver+bind+lich｜A｜bind｜有約束力的、確定的｜binding｜3 把你綁住 (verbinden) 的 → 算數的｜Bitte geben Sie uns eine verbindliche Zusage.｜請給我們確定的答覆。
un+ver+bind+lich｜A｜bind｜無約束力的、（報價）僅供參考的｜non-binding｜3 不 (un-) 綁住你 (verbinden) 的｜Gern erstellen wir Ihnen ein unverbindliches Angebot.｜我們很樂意提供不具約束力的報價。
Be+stät+ig+ung｜f -en｜stät｜確認（信）｜confirmation｜3 使穩固 (bestätigen)｜Sie erhalten in Kürze eine Bestätigung per E-Mail.｜您很快會收到確認信。
weiter|leiten｜V an +Akk｜leit｜轉寄、轉交｜forward, pass on｜3 繼續 (weiter) 引導 (leiten) 下去｜Ich leite Ihre Nachricht an die zuständige Kollegin weiter.｜我會把您的訊息轉給負責的同事。
be+dauern｜V｜dauer｜感到遺憾｜regret｜1 和 dauern「持續」看起來一樣但不同源，直接背｜Wir bedauern, Ihnen absagen zu müssen.｜很遺憾必須婉拒您。
Rechn+ung｜f -en｜rechn｜帳單、發票｜invoice, bill｜3 計算 (rechnen) 出來的東西｜Die Rechnung ist innerhalb von 14 Tagen zu zahlen.｜帳單須於 14 天內付款。
Mahn+ung｜f -en｜mahn｜催款通知；告誡｜payment reminder; warning｜3 告誡 (mahnen) ＋ -ung｜Wir haben bereits die zweite Mahnung erhalten.｜我們已經收到第二次催款通知。
`,
  },
  {
    id: 'work-project',
    area: 'work',
    title: '專案、時程與流程',
    native: 'Projekte und Abläufe',
    lines: `
Ab+lauf｜m ¨-e｜lauf｜流程；到期｜process, procedure; expiry｜3 一路跑 (laufen) 完 (ab)｜Wir müssen die internen Abläufe verbessern.｜我們必須改善內部流程。
Frist｜f -en｜frist｜期限｜deadline, time limit｜1 單一詞根，很多複合詞靠它：Kündigungsfrist、befristet、fristlos｜Die Frist endet am 15. März.｜期限到三月十五日。
Um+setz+ung｜f -en｜setz｜執行、落實｜implementation｜3 把計畫轉 (um) 放 (setzen) 到現實裡｜Die Umsetzung dauert länger als geplant.｜執行時間比預計的長。
be+auf+tragen｜V mit +Dat｜trag｜委託、指派｜commission, assign｜3 給人 (be-) 一個任務 (Auftrag)｜Wir haben eine Agentur mit dem Entwurf beauftragt.｜我們委託了一家公司負責設計。
Auf+trag+geb+er｜m -｜geb｜委託人、業主｜client｜3 給 (geben) 委託 (Auftrag) 的人｜Der Auftraggeber wünscht einige Änderungen.｜業主希望做些修改。
Zu+ständ+ig+keit｜f -en｜steh｜權責、管轄範圍｜responsibility, jurisdiction｜3 該你站 (stehen – Stand) 的位置 → 歸你管｜Die Zuständigkeiten sind klar geregelt.｜權責劃分清楚。
Auf+wand｜m ohne｜wend｜（時間、金錢的）花費、投入｜effort, expense｜3 花上去 (aufwenden) 的東西｜Der Aufwand lohnt sich nicht.｜不值得花這麼多功夫。
auf+wend+ig｜A｜wend｜費工的、花成本的｜time-consuming, costly｜3 要花很多 (aufwenden) 的｜Das Verfahren ist sehr aufwendig.｜這個程序非常費工。
Zwischen+stand｜m ¨-e｜steh｜目前進度｜interim status｜3 中途 (zwischen) 的狀態 (Stand)｜Könnten Sie mir einen kurzen Zwischenstand geben?｜可以簡單跟我說一下目前進度嗎？
An+forder+ung｜f -en｜forder｜要求、需求（規格）｜requirement｜3 對著某事 (an) 要求 (fordern)｜Das Produkt erfüllt alle Anforderungen.｜產品符合所有要求。
er+füllen｜V｜voll｜滿足（條件）、履行｜fulfill, meet｜3 裝滿 (füllen ← voll) 到達成 (er-)｜Er erfüllt alle Voraussetzungen für die Stelle.｜他符合這個職位的所有條件。
be+arbeiten｜V｜arbeit｜處理（案件）、編輯｜process, work on; edit｜3 對它 (be-) 做工 (arbeiten)｜Ihr Antrag wird derzeit bearbeitet.｜您的申請正在處理中。
er+ledigen｜V｜ledig｜辦完、處理掉｜take care of, get done｜3 使解脫 (ledig「無牽掛的」) → 辦完就輕鬆｜Ich erledige das bis morgen Mittag.｜我明天中午前會辦好。
reib+ung+s+los｜A｜reib｜順利的、無摩擦的｜smooth｜3 沒有 (-los) 摩擦 (Reibung)｜Die Zusammenarbeit läuft reibungslos.｜合作進行得很順利。
Schnitt+stelle｜f -n｜stell｜介面、銜接窗口｜interface｜3 切 (schneiden – Schnitt) 開的地方 (Stelle) → 兩邊相接處｜Sie ist die Schnittstelle zwischen Vertrieb und Technik.｜她是業務和技術之間的窗口。
Über+blick｜m -e｜blick｜概觀、總覽｜overview｜3 從上面 (über) 看 (blicken)｜Die Liste gibt einen guten Überblick über die offenen Punkte.｜這份清單清楚列出待辦事項。
ge+nehm+igen｜V｜nehm｜批准、核准｜approve, authorize｜3 使成為可接受的 (genehm ← nehmen)｜Der Urlaub muss vom Vorgesetzten genehmigt werden.｜休假須經主管核准。
Ge+nehm+ig+ung｜f -en｜nehm｜許可、核准｜permit, approval｜3 使成為可接受的 (genehm ← nehmen)｜Ohne Genehmigung dürfen wir nicht beginnen.｜沒有許可，我們不能開始。
Frei+gabe｜f -n｜geb｜放行、核准（發布、付款）｜approval, release｜3 給 (geben – Gabe) 它自由 (frei)｜Wir warten noch auf die Freigabe durch den Kunden.｜我們還在等客戶放行。
frei|geben｜V｜geb｜放行、核准｜approve, release｜3 給 (geben) 它自由 (frei)｜Der Text wurde zur Veröffentlichung freigegeben.｜文稿已核准發布。
Ver+zöger+ung｜f -en｜zöger｜延誤｜delay｜3 猶豫 (zögern) 過頭 (ver-)｜Leider kommt es zu Verzögerungen bei der Lieferung.｜很抱歉，出貨會有延誤。
Zeit+druck｜m ohne｜druck｜時間壓力｜time pressure｜3 時間 (Zeit) ＋ 壓力 (Druck)｜Unter Zeitdruck passieren mehr Fehler.｜在時間壓力下比較容易出錯。
ein|halten｜V｜halt｜遵守（期限、規定）｜keep to, comply with｜3 守 (halten) 在範圍裡 (ein)｜Den Termin können wir leider nicht einhalten.｜很抱歉，我們無法如期完成。
über+nehmen｜V｜nehm｜接手、承擔；收購｜take over, take on｜3 拿 (nehmen) 過來 (über)｜Wer übernimmt die Präsentation?｜誰來負責簡報？
voran|treiben｜V｜treib｜推動、推進｜push ahead, advance｜3 往前 (voran) 趕 (treiben)｜Wir wollen das Projekt schnell vorantreiben.｜我們想快速推進這個專案。
`,
  },
  {
    id: 'work-company',
    area: 'work',
    title: '公司、管理與客戶',
    native: 'Unternehmen und Kunden',
    lines: `
Vor+gesetzt+er｜m Vorgesetzte｜setz｜主管、上司｜superior, boss｜3 被放 (setzen – gesetzt) 在你前面 (vor) 的人。照形容詞變化｜Besprechen Sie das bitte mit Ihrem Vorgesetzten.｜請和您的主管討論這件事。
Ge+schäft+s+führ+er｜m -｜führ｜總經理、執行長（GmbH）｜managing director｜3 帶領 (führen) 生意 (Geschäft) 的人｜Der Geschäftsführer stellte die Zahlen vor.｜總經理報告了各項數據。
Vor+stand｜m ¨-e｜steh｜董事會（執行）、理事會｜executive board｜3 站 (stehen – Stand) 在前面 (vor) 的一群人｜Der Vorstand hat der Übernahme zugestimmt.｜董事會同意了收購案。
Auf+sicht+s+rat｜m ¨-e｜rat｜監事會｜supervisory board｜3 監督 (Aufsicht：從上面看) 的委員會 (Rat)｜Der Aufsichtsrat kontrolliert den Vorstand.｜監事會監督董事會。
Ab+teil+ung｜f -en｜teil｜部門｜department｜3 分 (teilen) 出來 (ab) 的一塊｜Sie leitet die Abteilung seit drei Jahren.｜她領導這個部門三年了。
Unter+nehm+en｜n -｜nehm｜企業、公司｜company, enterprise｜2 動手去做 (unternehmen) 的事 → 事業｜Das Unternehmen beschäftigt 500 Mitarbeiter.｜這家企業有 500 名員工。
Nieder+lass+ung｜f -en｜lass｜分公司、據點｜branch office｜3 在那裡坐下來 (sich niederlassen) → 設點｜Wir eröffnen eine Niederlassung in Taipeh.｜我們將在台北設立分公司。
Be+ur+teil+ung｜f -en｜teil｜考核、評價｜assessment, appraisal｜3 對人 (be-) 下判斷 (Urteil)｜Die jährliche Beurteilung findet im Dezember statt.｜年度考核在十二月進行。
Leist+ung｜f -en｜leist｜績效、表現；（保險）給付｜performance; benefit｜3 做到、履行 (leisten)｜Gute Leistungen werden belohnt.｜表現好會有獎勵。
be+fördern｜V｜förder｜升遷；運送｜promote; transport｜3 往前推 (fördern)｜Sie wurde zur Teamleiterin befördert.｜她升為組長。
Be+förder+ung｜f -en｜förder｜升遷；運輸｜promotion; transport｜3 往前推 (fördern)｜Er hofft auf eine Beförderung.｜他希望能升遷。
Wert+schätz+ung｜f ohne｜schätz｜重視、賞識｜appreciation｜3 看重 (schätzen) 價值 (Wert)｜Viele Beschäftigte vermissen Wertschätzung.｜許多員工覺得不受重視。
Zusammen+arbeit｜f ohne｜arbeit｜合作｜cooperation, collaboration｜3 一起 (zusammen) 工作 (Arbeit)｜Vielen Dank für die gute Zusammenarbeit.｜感謝良好的合作。
Um+struktur+ier+ung｜f -en｜struktur｜組織重整｜restructuring｜3 重新 (um) 安排結構 (Struktur)｜Durch die Umstrukturierung fallen Stellen weg.｜組織重整後有些職位會消失。
Kosten+vor+an+schlag｜m ¨-e｜schlag｜估價單｜cost estimate, quote｜2 費用 (Kosten) ＋ 事先 (vor) 估算 (anschlagen 古義)｜Bitte schicken Sie uns einen Kostenvoranschlag.｜請寄估價單給我們。
wirt+schaft+lich｜A｜wirt｜經濟的；划算的、有效益的｜economic; economical｜3 經濟 (Wirtschaft) ＋ -lich｜Das Projekt ist wirtschaftlich nicht sinnvoll.｜這個專案在經濟上不划算。
Wett+be+werb｜m -e｜werb｜競爭；比賽｜competition｜3 較勁 (Wette 打賭) ＋ 爭取 (bewerben)｜Der Wettbewerb in der Branche ist hart.｜業界競爭激烈。
Be+schwer+de｜f -n｜schwer｜投訴、申訴｜complaint｜3 心裡沉重 (schwer) 的事 → 抱怨｜Wir nehmen Ihre Beschwerde sehr ernst.｜我們非常重視您的投訴。
be+schweren｜V sich über +Akk｜schwer｜抱怨、投訴｜complain｜3 心裡沉重 (schwer) → 說出來｜Mehrere Kunden haben sich über die Wartezeit beschwert.｜多位客戶抱怨等候時間。
Liefer+ant=Lieferant｜m -en｜lieferant｜供應商｜supplier｜3 交貨 (liefern) 的人 (-ant)。n-Deklination：den Lieferanten｜Wir haben den Lieferanten gewechselt.｜我們換了供應商。
Be+stell+ung｜f -en｜stell｜訂單、訂購｜order｜2 叫人擺 (stellen) 好給你｜Ihre Bestellung ist unterwegs.｜您的訂單已在運送途中。
Kunde+n+be+treu+ung｜f ohne｜treu｜客戶服務｜customer service｜3 客戶 (Kunden) ＋ 照顧 (betreuen)｜Er ist für die Kundenbetreuung zuständig.｜他負責客戶服務。
Ver+trieb｜m -e｜treib｜業務部、銷售｜sales, distribution｜3 把貨趕 (treiben – trieb) 出去 (ver-) → 銷售｜Sie arbeitet im Vertrieb.｜她在業務部工作。
Ver+trag+s+ab+schluss｜m ¨-e｜schließ｜簽約、成交｜conclusion of a contract｜3 契約 (Vertrag) ＋ 完成 (Abschluss ← schließen)｜Der Vertragsabschluss ist für Juni geplant.｜預計六月簽約。
kosten+günst+ig｜A｜gunst｜成本低的、划算的｜inexpensive, cost-effective｜3 費用 (Kosten) 上有利 (günstig) 的｜Wir suchen eine kostengünstige Lösung.｜我們在找低成本的解決方案。
`,
  },
];
