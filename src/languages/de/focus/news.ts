/**
 * News vocabulary (B2–C1), picked from the words that are far more frequent in
 * Tagesschau reports than in German at large. Line format: focus/format.ts.
 * Example sentences are our own, written in the style of a news report.
 */
import type { FocusTheme } from './format';

export const NEWS_THEMES: FocusTheme[] = [
  {
    id: 'news-verbs',
    area: 'news',
    title: '新聞動詞：宣布、強調、駁斥',
    native: 'Verben in den Nachrichten',
    note: '新聞裡「某人說」很少用 sagen。先把這組背熟，讀任何一則報導都用得到。',
    lines: `
an|künd+igen｜V｜kund｜宣布、預告｜announce｜3 朝外 (an) 告知 (kündigen，和 Kunde「消息」同源) → 事先宣布｜Die Regierung hat neue Maßnahmen angekündigt.｜政府宣布了新的措施。
be+tonen｜V｜ton｜強調｜stress, emphasize｜3 給它 (be-) 加上重音 (Ton) → 強調｜Der Kanzler betonte die Bedeutung des Abkommens.｜總理強調這項協議的重要性。
hervor|heben｜V｜heb｜突顯、特別強調｜highlight, emphasize｜3 往前面 (hervor) 舉起來 (heben) → 突顯｜Die Ministerin hob die gute Zusammenarbeit hervor.｜部長特別強調了雙方良好的合作。
ver+weisen｜V auf +Akk｜weis｜指出、援引、請對方參考｜refer to, point to｜2 把人指 (weisen) 到別處去 (ver-) → 引用、叫你去看那邊｜Der Sprecher verwies auf laufende Ermittlungen.｜發言人表示調查仍在進行，不便多談。
zurück|weisen｜V｜weis｜駁斥、拒絕（指控、要求）｜reject, dismiss｜3 往回 (zurück) 指 (weisen) → 把指控擋回去｜Moskau wies die Vorwürfe zurück.｜莫斯科駁斥了這些指控。
ein|räumen｜V｜räum｜承認（錯誤、問題）；給予（權利）｜admit, concede; grant｜2 讓出空間 (Raum) 放進去 (ein) → 讓對方的說法有位置 → 承認｜Der Konzern räumte Fehler ein.｜該集團承認犯了錯。
be+kräft+igen｜V｜kraft｜重申、再次強調｜reaffirm｜3 使 (be-) 有力 (kräftig) → 讓說過的話更有力｜Die NATO bekräftigte ihre Unterstützung für die Ukraine.｜北約重申對烏克蘭的支持。
auf|fordern｜V zu +Dat｜forder｜要求、呼籲（某人做某事）｜call on, ask (sb to do sth)｜3 向上推 (auf) ＋ 要求 (fordern) → 要對方動起來｜Die Polizei forderte die Demonstranten auf, den Platz zu verlassen.｜警方要求示威者離開廣場。
auf|rufen｜V zu +Dat｜ruf｜呼籲、號召｜call for, appeal｜3 大聲叫 (rufen) 大家起來 (auf) → 號召｜Die Gewerkschaft hat zum Streik aufgerufen.｜工會號召罷工。
mahnen｜V｜mahn｜告誡、敦促｜urge, warn｜1 單一詞根，直接背；Mahnung 就是「催繳單」｜Experten mahnen zur Vorsicht.｜專家呼籲謹慎。
be+stät+igen｜V｜stät｜證實、確認｜confirm｜2 使 (be-) 穩固 (stätig，和 stet「固定不變」同源) → 把消息坐實｜Ein Sprecher bestätigte den Bericht.｜發言人證實了這則報導。
dementieren｜V｜dementier｜否認（官方闢謠）｜deny (officially)｜0 官方用語，反義詞是 bestätigen｜Das Ministerium dementierte die Berichte.｜該部否認了這些報導。
be+fürchten｜V｜furcht｜擔憂、恐怕（會發生）｜fear｜3 對某件事 (be-) 感到害怕 (fürchten)｜Beobachter befürchten eine weitere Eskalation.｜觀察家擔心情勢進一步升高。
be+grüßen｜V｜gruß｜歡迎、贊同（決定、提案）｜welcome｜2 對它 (be-) 打招呼 (grüßen) → 在新聞裡多指「樂見」｜Umweltverbände begrüßten die Entscheidung.｜環保團體對這項決定表示歡迎。
be+für+worten｜V｜wort｜贊成、支持｜support, advocate｜3 替它 (für) 說話 (Wort) → 贊成｜Eine Mehrheit befürwortet das Tempolimit.｜多數人贊成速限。
ver+schärfen｜V｜scharf｜加劇；使更嚴格｜tighten; aggravate｜3 使變得 (ver-) 尖銳 (scharf)｜Die EU verschärft die Sanktionen gegen Russland.｜歐盟對俄羅斯加強制裁。
lockern｜V｜locker｜放寬、鬆綁｜loosen, relax｜3 使變鬆 (locker)｜Die Behörden lockern die Beschränkungen.｜當局放寬限制。
gewähr+leisten｜V｜leist｜保障、確保｜guarantee, ensure｜3 履行 (leisten) 保證 (Gewähr) → 確保。整個字不可分｜Der Staat muss die Sicherheit der Bürger gewährleisten.｜國家必須確保公民的安全。
be+ein+trächtigen｜V｜tracht｜損害、妨礙｜impair, affect｜1 看字面猜不出來，記整個字：造成負面影響｜Der Streik beeinträchtigt den Bahnverkehr.｜罷工影響了鐵路交通。
ver+ur+sachen｜V｜sach｜造成、引起｜cause｜3 變成 (ver-) 原因 (Ursache)｜Das Unwetter verursachte Schäden in Millionenhöhe.｜這場暴風雨造成數百萬的損失。
aus|lösen｜V｜lös｜引發、觸發｜trigger｜3 把扣住的東西鬆開 (lösen) 放出去 (aus) → 觸發｜Die Äußerung löste heftige Kritik aus.｜這番言論引發強烈批評。
ver+hindern｜V｜hinder｜阻止、防止（發生）｜prevent｜3 妨礙 (hindern) 到底 (ver-) → 讓它不發生｜Die Feuerwehr konnte Schlimmeres verhindern.｜消防隊阻止了更糟的情況發生。
ver+meiden｜V｜meid｜避免｜avoid｜2 ver- 加強 ＋ meiden「避開」｜Beide Seiten wollen einen offenen Konflikt vermeiden.｜雙方都想避免公開衝突。
ein|schränken｜V｜schrank｜限制、縮減｜restrict, limit｜3 圍進 (ein) 柵欄 (Schranke) 裡 → 限制｜Das Gesetz schränkt die Pressefreiheit ein.｜這項法律限制了新聞自由。
aus|weiten｜V｜weit｜擴大（範圍）｜expand, extend｜3 向外 (aus) 變寬 (weit)｜Die Bahn weitet ihr Angebot aus.｜德鐵擴大服務範圍。
ab|schaffen｜V｜schaff｜廢除｜abolish｜3 弄 (schaffen) 掉 (ab) → 廢除｜Das Parlament will die Sonderregelung abschaffen.｜國會想廢除這項特別規定。
ver+zeichnen｜V｜zeichn｜記錄到、出現（成長、下跌）｜record, register｜2 用記號 (Zeichen) 記下來 → 統計上出現｜Das Land verzeichnet einen Rekord bei den Exporten.｜該國出口創下紀錄。
be+schleun+igen｜V｜schleunig｜加速｜speed up, accelerate｜3 使 (be-) 變快 (schleunig，趕快的)｜Der Bund will den Ausbau der Windkraft beschleunigen.｜聯邦政府想加速擴建風力發電。
ver+zögern｜V｜zöger｜拖延、延誤｜delay｜3 猶豫 (zögern) 過頭 (ver-) → 延誤｜Technische Probleme verzögern den Start.｜技術問題延誤了啟動時間。
be+wältigen｜V｜walt｜克服、應付（危機、難題）｜cope with, overcome｜2 對它 (be-) 有支配力 (Gewalt、walten) → 應付得來｜Die Kommunen müssen die Krise gemeinsam bewältigen.｜各地方政府必須共同克服危機。
ein|dämmen｜V｜damm｜遏止、控制（擴散）｜contain, curb｜3 用堤防 (Damm) 圍起來 (ein) → 控制蔓延｜Die Regierung versucht, die Inflation einzudämmen.｜政府試圖抑制通膨。
ge+fährden｜V｜fahr｜危及、使陷入危險｜endanger, jeopardize｜3 使陷入危險 (Gefahr)｜Der Streit gefährdet die Koalition.｜這場爭執危及聯合政府。
nach|weisen｜V｜weis｜證明、檢測出｜prove, detect｜3 事後 (nach) 指出 (weisen) → 拿出證據｜Forscher haben das Virus im Abwasser nachgewiesen.｜研究人員在廢水中檢測出病毒。
ver+öffentlichen｜V｜offen｜公布、發表｜publish, release｜3 使變得 (ver-) 公開 (öffentlich)｜Die Behörde veröffentlichte neue Zahlen.｜當局公布了新的數據。
er+läutern｜V｜lauter｜說明、解釋（細節）｜explain, elaborate on｜2 使變得 (er-) 清楚純淨 (lauter) → 講清楚｜Die Ministerin erläuterte ihre Pläne im Bundestag.｜部長在聯邦議院說明她的計畫。
bevor|stehen｜V +Dat｜steh｜即將來臨｜be imminent, lie ahead｜3 站 (stehen) 在前面 (bevor) → 就要到了｜Dem Land steht ein harter Winter bevor.｜該國即將面臨嚴冬。
`,
  },
  {
    id: 'news-hedges',
    area: 'news',
    title: '報導語氣：據稱、疑似、預計',
    native: 'laut, angeblich, voraussichtlich',
    note: '這些詞決定一句話有多確定。angeblich 帶懷疑，mutmaßlich 是還沒判決的「涉嫌」，offenbar 是記者依跡象推斷。',
    lines: `
an+geb+lich｜A｜geb｜據稱的（說話者存疑）｜alleged｜3 照對方給的說法 (angeben 聲稱) → 據稱｜Der Mann war angeblich allein unterwegs.｜據稱這名男子當時獨自一人。
mut+maß+lich｜A｜maß｜涉嫌的、推定的｜suspected, presumed｜3 用心思 (Mut 古義) 去衡量 (Maß) → 推測的｜Der mutmaßliche Täter wurde festgenommen.｜嫌犯已遭逮捕。
offen+bar｜A｜offen｜顯然、看來（依跡象判斷）｜apparently, evident｜3 攤開 (offen) 可見的 (-bar)｜Offenbar gab es ein technisches Problem.｜看來是出了技術問題。
offen+sicht+lich｜A｜seh｜明顯的｜obvious｜3 公開 (offen) 看得到 (Sicht) 的 (-lich)｜Der Fehler war offensichtlich.｜錯誤很明顯。
voraus+sicht+lich｜A｜seh｜預計、可望｜expected, probable｜3 往前 (voraus) 看 (Sicht) 得到的 → 預計｜Die Wahl findet voraussichtlich im Herbst statt.｜選舉預計在秋天舉行。
vor+läuf+ig｜A｜lauf｜暫時的、初步的｜provisional, preliminary｜3 跑 (laufen) 在前面 (vor) 的 → 先行的、還沒定案｜Nach vorläufigen Ergebnissen liegt die Opposition vorn.｜根據初步結果，反對黨領先。
vorüber+geh+end｜A｜geh｜暫時的｜temporary｜3 正在走 (gehen) 過去 (vorüber) 的 → 會過去的｜Der Flughafen wurde vorübergehend geschlossen.｜機場暫時關閉。
end+gült+ig｜A｜gelt｜最終的、確定的｜final, definitive｜3 最後 (Ende) 有效 (gültig) 的 → 定案｜Das endgültige Ergebnis steht noch nicht fest.｜最終結果還沒確定。
maß+geb+lich｜A｜geb｜關鍵的、起決定作用的｜decisive, significant｜3 給出 (geben) 尺度 (Maß) 的 → 別人都得照它｜Sie war maßgeblich an der Reform beteiligt.｜她在這次改革中扮演關鍵角色。
um+stritt+en｜A｜streit｜有爭議的｜controversial｜3 大家圍著它 (um) 爭吵 (streiten – gestritten) → 有爭議｜Das umstrittene Gesetz tritt im Januar in Kraft.｜這項有爭議的法律一月生效。
bei+spiel+los｜A｜spiel｜史無前例的｜unprecedented｜3 沒有 (-los) 例子 (Beispiel) 可比的｜Die Zerstörung ist beispiellos.｜破壞程度前所未見。
ver+heer+end｜A｜heer｜毀滅性的、災難性的｜devastating｜3 像軍隊 (Heer) 踏過一樣 → 毀滅性的｜Ein verheerendes Erdbeben hat die Region getroffen.｜一場毀滅性的地震襲擊了該地區。
an+halt+end｜A｜halt｜持續不斷的｜persistent, ongoing｜3 一直撐著 (anhalten 持續) 的｜Wegen der anhaltenden Kämpfe fliehen viele Menschen.｜由於戰鬥持續，許多人逃離。
um+fass+end｜A｜fass｜全面的｜comprehensive｜3 四周 (um) 都抓住 (fassen) 的 → 包山包海｜Die Opposition fordert eine umfassende Aufklärung.｜反對黨要求全面釐清真相。
weit+geh+end｜A｜geh｜大致上、很大程度的｜largely, extensive｜3 走 (gehen) 得遠 (weit) 的 → 很大程度｜Die Lage ist weitgehend ruhig.｜情勢大致平靜。
er+heb+lich｜A｜heb｜可觀的、相當大的｜considerable｜2 突出來 (erheben 抬高) 的 → 大到不能忽略｜Es entstand erheblicher Sachschaden.｜造成了相當大的財物損失。
aus+drück+lich｜A｜druck｜明確地、特別地｜explicit｜3 說出來 (ausdrücken 表達) 的 → 講明白的｜Sie lobte ausdrücklich die Einsatzkräfte.｜她特別稱讚了救援人員。
zu+nehm+end｜A｜nehm｜越來越…的｜increasing｜3 正在增加 (zunehmen) 的｜Die Lage wird zunehmend unübersichtlich.｜局勢越來越難以掌握。
künft+ig｜A｜komm｜今後的、未來的｜future, from now on｜3 將要來 (-kunft ← kommen) 的｜Künftig sollen strengere Regeln gelten.｜今後將適用更嚴格的規定。
ver+gleich+s+weise｜Adv｜gleich｜相對來說、比較起來｜comparatively｜3 用比較 (Vergleich) 的方式 (-weise)｜Die Beteiligung war vergleichsweise niedrig.｜投票率相對偏低。
der+zeit｜Adv｜zeit｜目前｜currently｜3 在這個 (der) 時間 (Zeit)｜Derzeit laufen noch Verhandlungen.｜目前談判仍在進行。
mittler+weile｜Adv｜weile｜如今、在這期間已經｜meanwhile, by now｜2 在中間 (mittler) 這段時間 (Weile) 裡 → 到現在已經｜Mittlerweile sind alle Straßen wieder frei.｜如今所有道路都已恢復通行。
dem+nach｜Adv｜nach｜據此、照這樣說｜accordingly, therefore｜3 按照 (nach) 那個 (dem) → 前一句提過的消息來源｜Demnach stieg die Zahl der Opfer auf zwölf.｜據此，罹難人數增至十二人。
zu+folge｜P +Dat（放在名詞後）｜folg｜根據…（消息來源）｜according to｜3 跟著 (folgen) 它 → 根據。放在名詞後面｜Medienberichten zufolge gab es mehrere Verletzte.｜根據媒體報導，有多人受傷。
an+ge+sicht+s｜P +Gen｜seh｜鑑於、面對（某情況）｜in view of, given｜3 看著它的臉 (Angesicht) → 面對這個情況｜Angesichts der hohen Preise sparen viele Haushalte.｜面對高物價，許多家庭縮衣節食。
in+folge｜P +Gen｜folg｜由於、因…而導致｜as a result of｜3 在它的後果 (Folge) 之中｜Infolge des Unfalls war die Autobahn gesperrt.｜因為這起事故，高速公路封閉。
`,
  },
  {
    id: 'news-politics',
    area: 'news',
    title: '政治與選舉',
    native: 'Politik und Wahlen',
    lines: `
Bund+es+regier+ung｜f -en｜regier｜聯邦政府｜federal government｜3 聯邦 (Bund) 的 ＋ 治理 (regieren) 的機構｜Die Bundesregierung hat den Haushalt beschlossen.｜聯邦政府通過了預算案。
Ab+geordnet+er｜m Abgeordnete｜ordn｜議員｜member of parliament｜2 被派 (abordnen 委派) 出去的人 → 民意代表。照形容詞變化：der Abgeordnete／ein Abgeordneter｜Ein Abgeordneter der Opposition stellte die Frage.｜一名反對黨議員提出了這個問題。
Koalition｜f -en｜koalition｜聯合政府、執政聯盟｜coalition｜0 英文 coalition｜Die Koalition streitet über die Rente.｜執政聯盟為年金爭執不休。
Fraktion｜f -en｜fraktion｜黨團｜parliamentary group（≠ fraction）｜0 英文 fraction／faction → 國會裡同一黨的議員｜Die Fraktion stimmte geschlossen dagegen.｜黨團一致投下反對票。
Gesetz+ent+wurf｜m ¨-e｜werf｜法律草案｜bill, draft law｜3 法律 (Gesetz) ＋ 草案 (Entwurf：先「拋」werfen 出來的東西)｜Der Gesetzentwurf liegt dem Bundestag vor.｜法案已送交聯邦議院。
Ab+stimm+ung｜f -en｜stimm｜表決；（工作上的）協調｜vote; coordination｜3 投下 (ab) 自己的一票 (Stimme) → 表決｜Die Abstimmung wurde verschoben.｜表決延後了。
Minder+heit｜f -en｜minder｜少數（人）、少數族群｜minority｜3 較少 (minder) ＋ -heit；反義 Mehrheit｜Die Rechte von Minderheiten müssen geschützt werden.｜少數族群的權利必須受到保護。
Wahl+kampf｜m ¨-e｜kämpf｜競選活動、選戰｜election campaign｜3 選舉 (Wahl) ＋ 戰鬥 (Kampf)｜Im Wahlkampf ging es vor allem um Migration.｜選戰主要圍繞移民議題。
Wahl+be+teil+ig+ung｜f -en｜teil｜投票率｜voter turnout｜3 選舉 (Wahl) ＋ 參與 (Beteiligung ← Teil「部分」)｜Die Wahlbeteiligung lag bei 76 Prozent.｜投票率是 76%。
Stich+wahl｜f -en｜wähl｜決選（第二輪投票）｜runoff election｜2 Stich 來自 stechen，比賽裡指「加賽分勝負」＋ 選舉 (Wahl)｜Keiner der Kandidaten gewann, es kommt zur Stichwahl.｜沒有候選人勝出，將舉行決選。
Rück+tritt｜m -e｜tret｜辭職、下台｜resignation｜3 往回 (zurück) 踏 (treten) → 退下來｜Die Opposition fordert den Rücktritt des Ministers.｜反對黨要求部長下台。
Amt+s+zeit｜f -en｜zeit｜任期｜term of office｜3 職位 (Amt) 的時間 (Zeit)｜Seine zweite Amtszeit endet im Mai.｜他的第二個任期在五月結束。
Haus+halt｜m -e｜halt｜預算；家戶、家計｜budget; household｜2 維持 (halten) 一個家 (Haus) → 家計 → 國家的預算｜Der Haushalt für das kommende Jahr steht.｜明年度的預算已經敲定。
Um+frag+e｜f -n｜frag｜民調、問卷調查｜survey, poll｜3 到處 (um) 問 (fragen)｜Laut einer Umfrage sinkt die Zustimmung.｜根據民調，支持度下滑。
einig+en｜V sich auf +Akk｜einig｜達成協議、取得一致｜agree, reach an agreement｜3 變成一致 (einig ← ein「一」)｜Die Parteien haben sich auf einen Kompromiss geeinigt.｜各黨達成了妥協。
Ein+ig+ung｜f -en｜einig｜協議、共識｜agreement, settlement｜3 變成一致 (einig)｜Eine Einigung ist noch nicht in Sicht.｜目前還看不到共識。
Ver+ordn+ung｜f -en｜ordn｜行政命令、法規；處方｜regulation, decree; prescription｜3 下令 (verordnen) ＋ -ung｜Die Verordnung gilt ab sofort.｜這項命令即刻生效。
Bünd+nis｜n -se｜bind｜聯盟、同盟｜alliance｜3 綁 (binden – Bund) 在一起 → 結盟｜Schweden ist dem Bündnis beigetreten.｜瑞典加入了這個聯盟。
Zu+ge+ständ+nis｜n -se｜steh｜讓步｜concession｜2 承認對方有理 (zugestehen) → 讓步｜Beide Seiten machten Zugeständnisse.｜雙方都做出讓步。
Vor+sitz+end+er｜m Vorsitzende｜sitz｜主席、黨主席｜chairperson｜3 坐 (sitzen) 在前面 (vor) 的人。照形容詞變化｜Die Partei wählt einen neuen Vorsitzenden.｜該黨選出新主席。
Kanzler+amt｜n ¨-er｜amt｜總理府｜chancellery｜3 總理 (Kanzler) ＋ 官署 (Amt)｜Im Kanzleramt beraten die Spitzen der Koalition.｜執政聯盟高層在總理府開會。
Volk+s+ent+scheid｜m -e｜scheid｜公民投票｜referendum｜3 人民 (Volk) 的決定 (entscheiden)｜Über die Frage soll ein Volksentscheid entscheiden.｜這個問題將交由公投決定。
Behörd+e｜f -n｜behörde｜主管機關、當局｜authority, agency｜1 直接背；新聞裡複數 die Behörden 就是「當局」｜Die Behörden warnen vor Hochwasser.｜當局發布洪水警報。
Stell+ung+nahme｜f -n｜nehm｜（正式的）表態、聲明｜statement, comment｜3 採取 (nehmen) 立場 (Stellung) → zu etwas Stellung nehmen｜Das Ministerium lehnte eine Stellungnahme ab.｜該部拒絕發表評論。
Äußer+ung｜f -en｜äußer｜言論、發言｜remark, statement｜3 把想法表達到外面 (außen)｜Seine Äußerungen sorgten für Empörung.｜他的言論引發眾怒。
Forder+ung｜f -en｜forder｜要求｜demand, claim｜3 要求 (fordern) ＋ -ung｜Die Forderung nach höheren Löhnen wächst.｜加薪的呼聲越來越高。
Aus+einander+setz+ung｜f -en｜setz｜爭執、衝突；深入探討｜dispute; in-depth look｜2 把彼此 (einander) 分開 (aus) 坐 (setzen) → 對立；mit etwas 則是「好好研究」｜Bei der Demonstration kam es zu Auseinandersetzungen.｜示威中發生了衝突。
`,
  },
  {
    id: 'news-justice',
    area: 'news',
    title: '司法與犯罪',
    native: 'Justiz und Kriminalität',
    lines: `
Staat+s+anwalt+schaft｜f -en｜anwalt｜檢察署、檢方｜public prosecutor's office｜3 國家 (Staat) 的律師 (Anwalt) 團體 (-schaft)｜Die Staatsanwaltschaft hat Anklage erhoben.｜檢方已提起公訴。
er+mitteln｜V gegen +Akk｜mittel｜調查、偵辦；查出｜investigate; determine｜2 透過各種手段 (Mittel) 得到結果 (er-) → 查出來｜Die Polizei ermittelt gegen drei Verdächtige.｜警方正在調查三名嫌疑人。
Er+mittl+ung｜f -en｜mittel｜調查、偵查｜investigation｜2 ermitteln ＋ -ung；常用複數｜Die Ermittlungen dauern an.｜調查仍在進行。
Ver+dacht｜m -e｜denk｜嫌疑、懷疑｜suspicion｜3 往壞處 (ver-) 想 (denken – dachte)｜Der Verdacht gegen ihn hat sich bestätigt.｜對他的懷疑得到證實。
ver+dächt+igen｜V +Gen｜denk｜懷疑（某人犯罪）｜suspect｜3 使有嫌疑 (Verdacht)。jdn. einer Sache verdächtigen｜Sie wird der Spionage verdächtigt.｜她涉嫌從事間諜活動。
An+klag+e｜f -n｜klag｜起訴、控告｜charge, indictment｜3 對著人 (an) 控訴 (klagen)｜Die Anklage lautet auf Betrug.｜起訴罪名是詐欺。
Klag+e｜f -n｜klag｜訴訟；抱怨｜lawsuit; complaint｜3 控訴 (klagen)｜Das Gericht wies die Klage ab.｜法院駁回了訴訟。
Ur+teil｜n -e｜teil｜判決；判斷｜verdict, ruling; judgment｜2 裁定時「分派」(teilen) 出來的結果 → 判決｜Das Urteil ist noch nicht rechtskräftig.｜判決尚未確定。
ver+ur+teilen｜V zu +Dat｜teil｜判刑；譴責｜convict, sentence; condemn｜3 給出判決 (Urteil)；政治人物用則是「譴責」｜Er wurde zu vier Jahren Haft verurteilt.｜他被判處四年徒刑。
Haft+strafe｜f -n｜straf｜徒刑｜prison sentence｜3 監禁 (Haft) 的刑罰 (Strafe)｜Ihm droht eine lange Haftstrafe.｜他可能面臨長期徒刑。
fest|nehmen｜V｜nehm｜逮捕｜arrest｜3 牢牢 (fest) 抓住 (nehmen)｜Die Polizei nahm zwei Männer fest.｜警方逮捕了兩名男子。
Fest+nahme｜f -n｜nehm｜逮捕（行動）｜arrest｜3 牢牢 (fest) 抓住 (nehmen – nahm)｜Bei den Protesten gab es zahlreiche Festnahmen.｜抗議中有許多人被捕。
Straf+tat｜f -en｜tu｜犯罪行為｜criminal offense｜3 該罰 (Strafe) 的行為 (Tat ← tun)｜Die Zahl der Straftaten ist gesunken.｜犯罪數量下降了。
Tät+er｜m -｜tu｜犯人、行兇者｜perpetrator, offender｜3 做 (tun – Tat) 的人 (-er)｜Der Täter ist weiter auf der Flucht.｜犯人仍在逃。
Ver+brech+en｜n -｜brech｜罪行、重罪｜crime｜3 打破 (brechen) 法律｜Das Verbrechen ist bis heute ungeklärt.｜這起罪案至今未破。
be+schuld+igen｜V +Gen｜schuld｜指控｜accuse｜3 把罪責 (Schuld) 加到人身上 (be-)｜Er wird der Korruption beschuldigt.｜他被指控貪污。
be+streiten｜V｜streit｜否認、反駁｜deny, dispute｜3 對它 (be-) 爭辯 (streiten) → 說沒這回事｜Der Angeklagte bestreitet die Tat.｜被告否認犯行。
frei|sprechen｜V｜sprech｜判無罪｜acquit｜3 宣告 (sprechen) 自由 (frei)｜Das Gericht sprach ihn frei.｜法院判他無罪。
Durch+such+ung｜f -en｜such｜搜索（住處）｜search｜3 徹底 (durch) 找 (suchen)｜Bei der Durchsuchung fanden Beamte Waffen.｜警員搜索時發現武器。
Ge+richt+s+hof｜m ¨-e｜hof｜（最高層級的）法院｜court of justice｜3 法庭 (Gericht) ＋ 宮廷、院 (Hof)｜Der Europäische Gerichtshof gab der Klage statt.｜歐洲法院判原告勝訴。
Grund+ge+setz｜n -e｜setz｜《基本法》（德國憲法）｜Basic Law (constitution)｜3 基礎的 (Grund) 法律 (Gesetz)｜Das Grundgesetz schützt die Menschenwürde.｜《基本法》保障人性尊嚴。
Ver+fass+ung｜f -en｜fass｜憲法；（身心）狀態｜constitution; condition｜2 寫定 (verfassen) 下來的東西 → 憲法｜Die Reform verstößt gegen die Verfassung.｜這項改革違反憲法。
Be+ruf+ung｜f -en｜ruf｜上訴；任命｜appeal; appointment｜2 訴諸 (sich berufen auf) 更高的法院 → 上訴｜Die Verteidigung legt Berufung ein.｜辯方提出上訴。
ver+hängen｜V｜häng｜頒布、處以（制裁、罰則、宵禁）｜impose｜2 把東西掛 (hängen) 上去蓋住 → 把處罰罩在頭上｜Die USA verhängten neue Sanktionen.｜美國實施了新的制裁。
Recht+s+staat｜m -en｜staat｜法治國家｜state under the rule of law｜3 法律 (Recht) 的國家 (Staat)｜In einem Rechtsstaat sind Gerichte unabhängig.｜在法治國家，法院是獨立的。
`,
  },
  {
    id: 'news-foreign',
    area: 'news',
    title: '外交、戰爭與安全',
    native: 'Außenpolitik und Sicherheit',
    lines: `
ver+handeln｜V über +Akk｜handel｜談判｜negotiate｜3 來回交涉 (handeln 交易) → 談條件｜Beide Länder verhandeln über ein Abkommen.｜兩國正在談判一項協議。
Ver+handl+ung｜f -en｜handel｜談判、協商；（法院的）審理｜negotiation; hearing｜3 verhandeln ＋ -ung｜Die Verhandlungen sind gescheitert.｜談判破裂。
Ab+komm+en｜n -｜komm｜協定、協議｜agreement, treaty｜2 雙方談到最後「走到」(kommen) 一致 → 協定｜Das Abkommen soll nächste Woche unterzeichnet werden.｜協定預計下週簽署。
Waffe+n+still+stand｜m ¨-e｜steh｜停火｜ceasefire, armistice｜3 武器 (Waffen) 靜止 (still) 站著 (stehen – Stand)｜Der Waffenstillstand hält bisher.｜停火至今仍維持。
Waffe+n+liefer+ung｜f -en｜liefer｜武器供應、軍援｜arms delivery｜3 武器 (Waffen) ＋ 交貨 (liefern)｜Berlin prüft weitere Waffenlieferungen.｜柏林正在評估進一步的軍援。
Streit+kraft｜f ¨-e｜kraft｜武裝部隊（多用複數 Streitkräfte）｜armed forces｜3 作戰 (Streit) 的力量 (Kraft)｜Die Streitkräfte wurden in Alarmbereitschaft versetzt.｜武裝部隊進入戒備狀態。
Verteidig+ung｜f -en｜verteidig｜防衛、國防；辯護｜defense｜1 拆開沒有幫助，記 verteidigen「防守、辯護」｜Die Ausgaben für Verteidigung steigen.｜國防支出增加。
Ver+bündet+er｜m Verbündete｜bind｜盟友｜ally｜3 結盟 (verbünden ← Bund) 的人。照形容詞變化｜Washington berät sich mit seinen Verbündeten.｜華府正與盟友商議。
Bei+tritt｜m -e｜tret｜加入（組織）｜accession, joining｜3 踏 (treten) 到旁邊 (bei) → 加入｜Der Beitritt zur EU dauert Jahre.｜加入歐盟需要好幾年。
Bot+schaft+er｜m -｜botschaft｜大使｜ambassador｜3 帶訊息 (Botschaft) 的人 (-er)。Botschaft 也是「大使館」｜Der deutsche Botschafter wurde einbestellt.｜德國大使遭到召見。
Gipfel+treffen｜n -｜treff｜高峰會｜summit meeting｜3 山頂 (Gipfel) ＋ 會面 (Treffen)｜Das Gipfeltreffen endete ohne Ergebnis.｜高峰會無果而終。
Be+droh+ung｜f -en｜droh｜威脅｜threat｜3 對人 (be-) 威脅 (drohen)｜Cyberangriffe sind eine wachsende Bedrohung.｜網路攻擊是日益嚴重的威脅。
Ab+schreck+ung｜f -en｜schreck｜嚇阻｜deterrence｜3 把人嚇 (schrecken) 走 (ab)｜Die NATO setzt auf Abschreckung.｜北約採取嚇阻策略。
Auf+rüst+ung｜f -en｜rüst｜擴張軍備｜arms buildup, rearmament｜3 往上 (auf) 裝備 (rüsten)；反義 Abrüstung 裁軍｜Kritiker warnen vor einer neuen Aufrüstung.｜批評者警告新一波軍備擴張。
Ein+marsch｜m ¨-e｜marsch｜入侵、進軍｜invasion｜3 行軍 (Marsch) 進去 (ein)｜Der Einmarsch wurde weltweit verurteilt.｜這次入侵遭到全球譴責。
Rück+zug｜m ¨-e｜zieh｜撤退｜withdrawal, retreat｜3 往回 (zurück) 移動 (ziehen – Zug)｜Der Rückzug der Truppen hat begonnen.｜部隊已開始撤退。
Truppe｜f -n｜truppe｜部隊｜troops｜0 英文 troop｜Die Truppen rücken weiter vor.｜部隊持續推進。
Zivil+ist｜m -en｜zivil｜平民｜civilian｜0 英文 civilian｜Bei dem Angriff starben mehrere Zivilisten.｜這次攻擊造成多名平民死亡。
ver+mitteln｜V zwischen +Dat｜mittel｜調停；傳達、介紹｜mediate; convey｜3 站在中間 (Mitte) → 居中｜Katar vermittelt zwischen den Konfliktparteien.｜卡達在衝突各方之間調停。
Geheim+dienst｜m -e｜dienst｜情報機構｜intelligence service｜3 秘密的 (geheim) ＋ 勤務 (Dienst)｜Der Geheimdienst hatte vor Anschlägen gewarnt.｜情報機構曾警告會有恐攻。
Souveränität｜f -en｜souveränität｜主權｜sovereignty｜0 英文 sovereignty｜Kiew pocht auf seine Souveränität.｜基輔堅持其主權。
Stell+vertret+er｜m -｜tret｜代理人、副手｜deputy, representative｜3 站到那個位置 (Stelle) 代替 (vertreten) 的人 (-er)｜Sein Stellvertreter übernimmt die Leitung.｜由他的副手接手領導。
Un+ab+häng+ig+keit｜f ohne｜häng｜獨立｜independence｜3 不 (un-) ＋ 掛在別人身上 (abhängen) → 不依賴｜Das Land feiert seine Unabhängigkeit.｜該國慶祝獨立。
Be+zieh+ung｜f -en｜zieh｜關係｜relationship｜3 牽 (ziehen) 到某人身上 (be-) → 有牽連｜Die Beziehungen zu China sind angespannt.｜與中國的關係緊張。
Ver+gelt+ung｜f -en｜gelt｜報復｜retaliation｜3 還 (vergelten) 給對方 → 報復｜Teheran drohte mit Vergeltung.｜德黑蘭揚言報復。
`,
  },
  {
    id: 'news-economy',
    area: 'news',
    title: '經濟與財政',
    native: 'Wirtschaft und Finanzen',
    lines: `
Wirt+schaft+s+wachs+tum｜n ohne｜wachs｜經濟成長｜economic growth｜3 經濟 (Wirtschaft) 的成長 (wachsen ＋ -tum)｜Das Wirtschaftswachstum fällt schwächer aus als erwartet.｜經濟成長比預期疲弱。
Auf+schwung｜m ¨-e｜schwing｜景氣上揚、復甦｜upturn, recovery｜3 往上 (auf) 盪 (schwingen)｜Der Aufschwung lässt auf sich warten.｜景氣復甦遲遲未到。
Konjunktur｜f -en｜konjunktur｜景氣｜economic cycle, economy｜1 直接背：die Konjunktur ＝ 整體經濟的起伏｜Die Konjunktur hat sich leicht erholt.｜景氣略有回升。
Nach+frag+e｜f -n｜frag｜需求；追問｜demand; inquiry｜3 跟在後面 (nach) 問 (fragen) → 有人要 → 需求｜Die Nachfrage nach Wohnungen ist groß.｜住房需求很大。
Um+satz｜m ¨-e｜setz｜營業額｜turnover, sales｜3 轉換 (umsetzen) 成錢 → 賣出的總額，不是利潤｜Der Umsatz stieg um fünf Prozent.｜營業額成長了 5%。
Gewinn｜m -e｜gewinn｜利潤；獲勝｜profit; win｜1 直接背 gewinnen「贏得」；商業上就是「盈餘」｜Der Konzern hat seinen Gewinn verdoppelt.｜該集團利潤翻倍。
Ver+lust｜m -e｜verlust｜損失、虧損｜loss｜2 和 verlieren (verlor) 同一家｜Die Airline meldet hohe Verluste.｜這家航空公司回報鉅額虧損。
Leit+zins｜m -en｜zins｜基準利率｜key interest rate｜3 帶領 (leiten) 其他利率的利率 (Zins)｜Die EZB lässt den Leitzins unverändert.｜歐洲央行維持基準利率不變。
Ver+schuld+ung｜f -en｜schuld｜負債｜debt, indebtedness｜3 陷入 (ver-) 債務 (Schulden)｜Die Verschuldung der Staaten nimmt zu.｜各國負債增加。
An+leg+er｜m -｜leg｜投資人｜investor｜3 把錢放 (anlegen) 進去的人｜Anleger reagierten nervös.｜投資人反應緊張。
Liefer+kette｜f -n｜kette｜供應鏈｜supply chain｜3 交貨 (liefern) ＋ 鏈 (Kette)｜Viele Lieferketten sind unterbrochen.｜許多供應鏈中斷。
Eng+pass｜m ¨-e｜pass｜瓶頸、短缺｜bottleneck, shortage｜3 狹窄的 (eng) 隘口 (Pass) → 瓶頸｜Bei Medikamenten gibt es Engpässe.｜藥品出現短缺。
Tarif+ver+handl+ung｜f -en｜handel｜勞資薪資談判｜collective bargaining（≠ tariff）｜3 團體協約薪資 (Tarif) ＋ 談判 (Verhandlung)｜Die Tarifverhandlungen gehen in die nächste Runde.｜勞資談判進入下一輪。
Ge+werk+schaft｜f -en｜werk｜工會｜trade union｜3 行業 (Gewerk) 的團體 (-schaft)｜Die Gewerkschaft fordert acht Prozent mehr Lohn.｜工會要求加薪 8%。
ent+lasten｜V｜last｜減輕（負擔）｜relieve｜3 拿掉 (ent-) 負擔 (Last)｜Das Paket soll Familien entlasten.｜這套方案要減輕家庭負擔。
Ent+last+ung｜f -en｜last｜減輕負擔、紓困｜relief｜3 拿掉 (ent-) 負擔 (Last)｜Die Bürger warten auf Entlastung.｜民眾等待減負措施。
Be+last+ung｜f -en｜last｜負擔、壓力｜burden, strain｜3 加上 (be-) 負擔 (Last)｜Die hohen Mieten sind eine Belastung.｜高房租是一種負擔。
schrumpfen｜V sein｜schrumpf｜萎縮｜shrink｜1 單一詞根，直接背；反義 wachsen｜Die deutsche Wirtschaft ist erneut geschrumpft.｜德國經濟再度萎縮。
an|kurbeln｜V｜kurbel｜刺激、提振（經濟）｜boost, stimulate｜3 轉動曲柄 (Kurbel) 發動引擎 → 提振｜Steuersenkungen sollen den Konsum ankurbeln.｜減稅要刺激消費。
ein|brechen｜V haben/sein｜brech｜暴跌；闖入行竊｜slump, collapse; break in｜3 往內 (ein) 破 (brechen) → 塌陷、暴跌｜Die Exporte sind eingebrochen.｜出口暴跌。
Rück+gang｜m ¨-e｜geh｜下降、減少｜decline, decrease｜3 往回 (zurück) 走 (gehen – Gang)｜Der Rückgang der Bestellungen beunruhigt die Branche.｜訂單減少讓業界憂心。
An+stieg｜m -e｜steig｜上升、增加｜rise, increase｜3 往上走 (ansteigen)｜Der Anstieg der Preise hat sich verlangsamt.｜物價漲幅趨緩。
Kauf+kraft｜f ohne｜kraft｜購買力｜purchasing power｜3 買 (kaufen) 的力量 (Kraft)｜Die Kaufkraft der Verbraucher sinkt.｜消費者的購買力下降。
Ver+brauch+er｜m -｜brauch｜消費者｜consumer｜3 用掉 (verbrauchen) 東西的人｜Verbraucher müssen mehr für Strom zahlen.｜消費者得付更多電費。
Fach+kräfte+mangel｜m ohne｜mangel｜專業人力短缺｜shortage of skilled workers｜3 專業 (Fach) 人力 (Kräfte) 的缺乏 (Mangel)｜Der Fachkräftemangel bremst die Wirtschaft.｜專業人力短缺拖累經濟。
Arbeit+s+los+ig+keit｜f ohne｜arbeit｜失業（率）｜unemployment｜3 沒有 (-los) 工作 (Arbeit) 的狀態 (-igkeit)｜Die Arbeitslosigkeit ist leicht gestiegen.｜失業率略微上升。
Zahl+ung+s+un+fäh+ig+keit｜f ohne｜fähig｜無力償債、破產｜insolvency｜3 付款 (Zahlung) ＋ 沒有 (un-) 能力 (Fähigkeit)。同義 die Insolvenz｜Dem Unternehmen droht die Zahlungsunfähigkeit.｜該公司恐將無力償債。
wett+be+werb+s+fäh+ig｜A｜fähig｜有競爭力的｜competitive｜3 競爭 (Wettbewerb) 的能力 (fähig)｜Die Industrie muss wettbewerbsfähig bleiben.｜產業必須保持競爭力。
Ein+spar+ung｜f -en｜spar｜節省、縮減開支｜savings, cutback｜3 省 (sparen) 下來 (ein)｜Der Konzern plant Einsparungen in Milliardenhöhe.｜該集團計畫縮減數十億開支。
`,
  },
  {
    id: 'news-society',
    area: 'news',
    title: '社會與移民',
    native: 'Gesellschaft und Migration',
    lines: `
Be+völker+ung｜f -en｜volk｜人口、居民｜population｜3 住滿 (be-) 人 (Volk – Völker)｜Die Bevölkerung wurde aufgefordert, zu Hause zu bleiben.｜民眾被要求待在家中。
Ge+sell+schaft｜f -en｜gesell｜社會；公司（GmbH 的 G）｜society; company｜2 同伴 (Geselle) 的集合 (-schaft)｜Die Gesellschaft wird immer älter.｜社會越來越高齡化。
ge+sell+schaft+lich｜A｜gesell｜社會的｜social, societal｜3 社會 (Gesellschaft) ＋ -lich｜Das Thema hat große gesellschaftliche Bedeutung.｜這個議題對社會意義重大。
Ein+wander+ung｜f -en｜wander｜移入、移民｜immigration｜3 走 (wandern) 進來 (ein)；反義 Auswanderung｜Deutschland ist auf Einwanderung angewiesen.｜德國仰賴移民。
Zu+wander+ung｜f -en｜wander｜移入（官方用語）｜immigration｜3 往這邊 (zu) 遷徙 (wandern)｜Die Regierung will die Zuwanderung begrenzen.｜政府想限制移民人數。
Asyl+be+werb+er｜m -｜werb｜尋求庇護者｜asylum seeker｜3 申請 (bewerben) 庇護 (Asyl) 的人｜Die Asylbewerber warten monatelang auf eine Entscheidung.｜尋求庇護者等待裁定長達數月。
ab|schieben｜V｜schieb｜驅逐出境；推卸｜deport; shift (blame)｜3 把人推 (schieben) 走 (ab)｜Straftäter sollen schneller abgeschoben werden.｜罪犯將更快被驅逐出境。
Ab+schieb+ung｜f -en｜schieb｜驅逐出境｜deportation｜3 推 (schieben) 走 (ab)｜Die Abschiebung wurde in letzter Minute gestoppt.｜驅逐行動在最後一刻喊停。
Auf+ent+halt+s+er+laub+nis｜f -se｜laub｜居留許可｜residence permit｜3 停留 (Aufenthalt) 的許可 (Erlaubnis)｜Ihre Aufenthaltserlaubnis läuft im März ab.｜她的居留許可三月到期。
Staat+s+an+ge+hör+ig+keit｜f -en｜hör｜國籍｜nationality, citizenship｜3 屬於 (angehören) 哪個國家 (Staat)｜Er besitzt die deutsche Staatsangehörigkeit.｜他擁有德國國籍。
Gleich+be+recht+ig+ung｜f ohne｜recht｜平權、男女平等｜equal rights｜3 同等 (gleich) 享有權利 (Recht)｜Bei der Gleichberechtigung gibt es noch viel zu tun.｜平權方面還有很多事要做。
be+nach+teil+igen｜V｜teil｜使處於不利、歧視｜disadvantage, discriminate against｜3 加給人 (be-) 不利 (Nachteil)｜Niemand darf wegen seiner Herkunft benachteiligt werden.｜任何人都不得因出身而受歧視。
Zusammen+halt｜m ohne｜halt｜凝聚力、團結｜cohesion, solidarity｜3 一起 (zusammen) 撐住 (halten)｜Der Bundespräsident rief zu mehr Zusammenhalt auf.｜聯邦總統呼籲更加團結。
Arm+ut｜f ohne｜arm｜貧窮｜poverty｜3 貧窮的 (arm) → 名詞。注意是 die｜Immer mehr Kinder leben in Armut.｜越來越多兒童生活在貧困中。
Alter+s+vor+sorg+e｜f ohne｜sorg｜養老準備、退休規劃｜retirement provision｜3 為老年 (Alter) 預先 (vor) 操心 (sorgen)｜Die private Altersvorsorge wird wichtiger.｜私人退休規劃越來越重要。
Wohn+ung+s+not｜f ohne｜not｜住房短缺｜housing shortage｜3 住宅 (Wohnung) 的困境 (Not)｜In den Großstädten herrscht Wohnungsnot.｜大城市面臨住房短缺。
ehr+en+amt+lich｜A｜amt｜志工性質的、無給職的｜voluntary, unpaid｜3 為了榮譽 (Ehre) 擔任的職務 (Amt)｜Viele Menschen engagieren sich ehrenamtlich.｜許多人投入志工服務。
Spalt+ung｜f -en｜spalt｜分裂、對立｜division, split｜3 劈開 (spalten)｜Die Debatte vertieft die Spaltung der Gesellschaft.｜這場辯論加深了社會分裂。
Vor+ur+teil｜n -e｜teil｜偏見｜prejudice｜3 在事前 (vor) 就下的判斷 (Urteil)｜Vorurteile gegen Zugewanderte sind weit verbreitet.｜對移民的偏見很普遍。
Un+gleich+heit｜f -en｜gleich｜不平等｜inequality｜3 不 (un-) 相等 (gleich)｜Die soziale Ungleichheit wächst.｜社會不平等加劇。
Pflege+kraft｜f ¨-e｜kraft｜照護人員｜care worker, nurse｜3 照護 (Pflege) 的人力 (Kraft)｜Es fehlen Tausende Pflegekräfte.｜缺少數千名照護人員。
Kinder+be+treu+ung｜f ohne｜treu｜托育、幼兒照顧｜childcare｜3 孩子 (Kinder) ＋ 照顧 (betreuen)｜Die Kinderbetreuung ist in vielen Städten teuer.｜許多城市的托育費用昂貴。
Be+troffen+er｜m Betroffene｜treff｜受影響的人、當事人｜person affected｜3 被打中 (betreffen – betroffen) 的人。照形容詞變化｜Die Betroffenen erhalten schnelle Hilfe.｜受影響的人將迅速獲得協助。
Ein+wohn+er｜m -｜wohn｜居民｜inhabitant, resident｜3 住 (wohnen) 在裡面 (ein) 的人｜Die Stadt hat rund 80.000 Einwohner.｜這座城市約有八萬居民。
Öffent+lich+keit｜f ohne｜offen｜大眾、公眾｜the public｜3 公開的 (öffentlich) ＋ -keit｜Der Bericht wurde der Öffentlichkeit vorgestellt.｜報告向大眾公開。
Miss+stand｜m ¨-e｜steh｜弊端、不良狀況｜grievance, deplorable state｜3 不好的 (miss-) 狀態 (Stand)｜Journalisten deckten die Missstände auf.｜記者揭發了這些弊端。
`,
  },
  {
    id: 'news-climate',
    area: 'news',
    title: '氣候、能源與天災',
    native: 'Klima, Energie, Naturkatastrophen',
    lines: `
Klima+wandel｜m ohne｜wandel｜氣候變遷｜climate change｜3 氣候 (Klima) ＋ 變化 (Wandel)｜Der Klimawandel verschärft die Dürren.｜氣候變遷使乾旱加劇。
Klima+schutz｜m ohne｜schutz｜氣候保護｜climate protection｜3 氣候 (Klima) ＋ 保護 (Schutz)｜Tausende demonstrierten für mehr Klimaschutz.｜數千人上街要求加強氣候保護。
Erd+er+wärm+ung｜f ohne｜warm｜全球暖化｜global warming｜3 地球 (Erde) ＋ 變暖 (erwärmen)｜Die Erderwärmung soll auf 1,5 Grad begrenzt werden.｜全球暖化要控制在 1.5 度以內。
Um+welt+ver+schmutz+ung｜f -en｜schmutz｜環境污染｜pollution｜3 環境 (Umwelt) ＋ 弄髒 (verschmutzen ← Schmutz)｜Die Umweltverschmutzung bedroht viele Arten.｜環境污染威脅許多物種。
er+neuer+bar｜A｜neu｜可再生的｜renewable｜3 可以 (-bar) 更新 (erneuern) 的｜Erneuerbare Energien decken die Hälfte des Bedarfs.｜再生能源滿足一半的需求。
Energie+wend+e｜f -n｜wend｜能源轉型｜energy transition｜3 能源 (Energie) ＋ 轉折 (wenden)｜Die Energiewende kostet Milliarden.｜能源轉型要花費數十億。
Ver+sorg+ung｜f -en｜sorg｜供應；照護｜supply; care｜3 照顧到 (versorgen) → 供應｜Die Versorgung mit Gas ist gesichert.｜天然氣供應無虞。
Aus+stoß｜m ¨-e｜stoß｜排放（量）；產量｜emissions; output｜3 往外 (aus) 推 (stoßen)｜Der Ausstoß von CO2 ist gesunken.｜二氧化碳排放量下降了。
Treib+haus+gas｜n -e｜gas｜溫室氣體｜greenhouse gas｜3 溫室 (Treibhaus：催 treiben 植物生長的房子) ＋ 氣體 (Gas)｜Treibhausgase heizen die Atmosphäre auf.｜溫室氣體使大氣升溫。
Aus+stieg｜m -e｜steig｜退出、淘汰（核電、燃煤）；下車｜phase-out, exit｜3 下車 (aussteigen) → 不玩了、退出｜Der Ausstieg aus der Kohle ist beschlossen.｜退出燃煤已成定案。
Über+schwemm+ung｜f -en｜schwemm｜淹水、水災｜flooding, flood｜3 水漫過去 (über) 沖刷 (schwemmen)｜Die Überschwemmungen haben ganze Dörfer zerstört.｜水災摧毀了整座村莊。
Hoch+wasser｜n -｜wasser｜洪水、高水位｜high water, flood｜3 高 (hoch) ＋ 水 (Wasser)｜Das Hochwasser hat seinen Höchststand erreicht.｜洪水已達最高水位。
Dürr+e｜f -n｜dürr｜乾旱｜drought｜3 乾枯的 (dürr) → 名詞｜Die Dürre gefährdet die Ernte.｜乾旱危及收成。
Wald+brand｜m ¨-e｜brenn｜森林大火｜forest fire｜3 森林 (Wald) ＋ 火災 (Brand ← brennen)｜Die Waldbrände sind außer Kontrolle.｜森林大火失控。
Un+wetter｜n -｜wetter｜惡劣天氣、暴風雨｜severe weather, storm｜3 un- 在這裡是「糟糕的」＋ 天氣 (Wetter)｜Schwere Unwetter sind über Bayern gezogen.｜強烈暴風雨席捲巴伐利亞。
nach+halt+ig｜A｜halt｜永續的；持久的｜sustainable; lasting｜3 之後 (nach) 還撐得住 (halten) 的 → 永續｜Wir brauchen eine nachhaltige Lösung.｜我們需要永續的解決方案。
Nach+halt+ig+keit｜f ohne｜halt｜永續性｜sustainability｜3 之後 (nach) 還撐得住 (halten) 的性質｜Nachhaltigkeit spielt beim Einkauf eine große Rolle.｜永續性在採購時很重要。
Roh+stoff｜m -e｜stoff｜原物料｜raw material｜3 未加工 (roh 生的) 的材料 (Stoff)｜Europa ist bei Rohstoffen abhängig.｜歐洲在原物料上依賴他人。
Ent+sorg+ung｜f -en｜sorg｜（廢棄物）處理｜disposal｜3 解除 (ent-) 掛心 (Sorge) → 處理掉｜Die Entsorgung von Atommüll ist ungelöst.｜核廢料處理仍是未解難題。
Art+en+sterb+en｜n ohne｜sterb｜物種滅絕｜extinction of species｜3 物種 (Arten) ＋ 死亡 (Sterben)｜Das Artensterben schreitet voran.｜物種滅絕持續惡化。
um+welt+freund+lich｜A｜freund｜環保的｜environmentally friendly｜3 對環境 (Umwelt) 友善 (freundlich) 的｜Die Stadt setzt auf umweltfreundliche Busse.｜該市採用環保公車。
Auf+räum+arbeit｜f -en｜arbeit｜清理工作（多用複數）｜cleanup work｜3 清理 (aufräumen) 的工作 (Arbeit)｜Nach dem Sturm haben die Aufräumarbeiten begonnen.｜暴風過後，清理工作已經展開。
Er+schütter+ung｜f -en｜schütt｜震動；震驚｜tremor, shock｜2 使搖晃 (schütteln 同家族) → 震動、內心震撼｜Die Erschütterung war kilometerweit zu spüren.｜數公里外都感受得到震動。
`,
  },
  {
    id: 'news-health',
    area: 'news',
    title: '健康、傷亡與緊急狀況',
    native: 'Gesundheit und Notlagen',
    lines: `
Impf+stoff｜m -e｜stoff｜疫苗｜vaccine｜3 接種 (impfen) 的物質 (Stoff)｜Der Impfstoff ist für Kinder zugelassen.｜該疫苗獲准用於兒童。
Er+krank+ung｜f -en｜krank｜疾病、患病｜illness, disease｜3 變成 (er-) 生病 (krank)｜Die Zahl der Erkrankungen steigt.｜患病人數增加。
an|stecken｜V sich mit +Dat｜steck｜（被）傳染；點燃｜get infected, catch｜3 插 (stecken) 到身上 (an) → 傳染｜Viele haben sich im Urlaub angesteckt.｜許多人在度假時被傳染。
Neben+wirk+ung｜f -en｜wirk｜副作用｜side effect｜3 旁邊的 (neben) 作用 (Wirkung)｜Schwere Nebenwirkungen sind selten.｜嚴重的副作用很少見。
Be+handl+ung｜f -en｜handel｜治療；對待｜treatment｜3 用手 (Hand) 處理 (behandeln)｜Die Behandlung dauert mehrere Wochen.｜治療需要好幾週。
Gesund+heit+s+wesen｜n ohne｜wesen｜醫療體系｜healthcare system｜3 健康 (Gesundheit) ＋ 體系 (Wesen)｜Das Gesundheitswesen steht unter Druck.｜醫療體系面臨壓力。
Vor+sorg+e｜f -n｜sorg｜預防、預先準備｜prevention, precaution｜3 事先 (vor) 操心 (sorgen)｜Regelmäßige Vorsorge kann Leben retten.｜定期預防檢查能救命。
Tod+es+opfer｜n -｜opfer｜罹難者、死亡人數｜fatality, casualty｜3 死亡 (Tod) 的犧牲者 (Opfer)｜Der Sturm forderte mindestens zehn Todesopfer.｜暴風造成至少十人死亡。
Verletzt+er｜m Verletzte｜verletz｜傷者｜injured person｜3 受傷 (verletzt) 的人。照形容詞變化｜Die Verletzten wurden in Krankenhäuser gebracht.｜傷者被送往醫院。
Rett+ung+s+kraft｜f ¨-e｜kraft｜救援人員（多用複數）｜rescue worker｜3 救援 (Rettung) 的人力 (Kraft)｜Rettungskräfte suchen nach Vermissten.｜救援人員正在搜尋失蹤者。
leb+ens+ge+fähr+lich｜A｜fahr｜有生命危險的｜life-threatening｜3 對生命 (Leben) 有危險 (gefährlich) 的｜Zwei Personen wurden lebensgefährlich verletzt.｜兩人受到危及生命的重傷。
Aus+nahme+zu+stand｜m ¨-e｜steh｜緊急狀態、戒嚴｜state of emergency｜3 例外 (Ausnahme) 的狀態 (Zustand)｜Der Präsident hat den Ausnahmezustand ausgerufen.｜總統宣布進入緊急狀態。
Not+stand｜m ¨-e｜steh｜緊急狀態、（人力）嚴重短缺｜emergency; critical shortage｜3 困境 (Not) 的狀態 (Stand)｜In der Pflege herrscht ein Notstand.｜照護領域人力嚴重短缺。
Ein+schränk+ung｜f -en｜schrank｜限制｜restriction｜3 圍進 (ein) 柵欄 (Schranke) 裡｜Reisende müssen mit Einschränkungen rechnen.｜旅客須有交通受限的心理準備。
Be+schränk+ung｜f -en｜schrank｜限制（措施）｜limitation, restriction｜3 加上 (be-) 柵欄 (Schranke)｜Die Beschränkungen gelten bis Ende März.｜限制措施持續到三月底。
Vor+sicht+s+maß+nahme｜f -n｜nehm｜預防措施｜precaution｜3 謹慎 (Vorsicht) 的措施 (Maßnahme)｜Die Schule wurde als Vorsichtsmaßnahme geräumt.｜學校疏散以策安全。
`,
  },
  {
    id: 'news-nouns',
    area: 'news',
    title: '報導裡的抽象名詞',
    native: 'Abstrakte Nomen',
    note: '不管哪個主題的報導都會出現。這些詞拆開來幾乎都說得通，最適合用拆解來記。',
    lines: `
Maß+nahme｜f -n｜nehm｜措施｜measure, action｜2 取 (nehmen) 尺寸 (Maß) → 量好再動手 → 採取的辦法｜Die Maßnahmen zeigen erste Wirkung.｜這些措施初見成效。
Zwischen+fall｜m ¨-e｜fall｜（突發）事件、意外插曲｜incident｜3 中途 (zwischen) 掉下來 (fallen) 的事｜Die Demonstration verlief ohne Zwischenfälle.｜示威過程平和，沒有意外。
Voraus+setz+ung｜f -en｜setz｜前提、條件｜prerequisite, condition｜3 先放 (setzen) 在前面 (voraus) 的東西｜Eine Einigung ist Voraussetzung für weitere Hilfen.｜達成協議是進一步援助的前提。
Heraus+forder+ung｜f -en｜forder｜挑戰｜challenge｜3 把人叫 (fordern) 出來 (heraus) 單挑｜Die Integration bleibt eine große Herausforderung.｜融合仍是一大挑戰。
Hinter+grund｜m ¨-e｜grund｜背景、緣由｜background｜3 後面 (hinter) 的底 (Grund)｜Die Hintergründe der Tat sind noch unklar.｜犯案背景尚不清楚。
Fort+schritt｜m -e｜schreit｜進步、進展｜progress｜3 往前 (fort) 的步伐 (Schritt)｜Bei den Gesprächen gab es kaum Fortschritte.｜會談幾乎沒有進展。
Rück+schlag｜m ¨-e｜schlag｜挫折、打擊｜setback｜3 往回 (zurück) 的一擊 (Schlag)｜Die Niederlage ist ein schwerer Rückschlag für die Partei.｜這次落敗對該黨是一大打擊。
Aus+wirk+ung｜f -en auf +Akk｜wirk｜影響、後果｜effect, impact｜3 作用 (wirken) 到外面 (aus)｜Die Auswirkungen auf die Umwelt sind unklar.｜對環境的影響尚不清楚。
Zusammen+hang｜m ¨-e｜häng｜關聯；（上下文）脈絡｜connection, context｜3 掛 (hängen) 在一起 (zusammen)｜Die Polizei prüft einen Zusammenhang zwischen den Taten.｜警方正在查證兩案是否有關聯。
Ur+sach+e｜f -n｜sach｜原因｜cause｜3 最初的 (ur-) 事 (Sache)｜Die Ursache des Brandes ist noch unbekannt.｜起火原因尚不清楚。
Vor+wurf｜m ¨-e｜werf｜指責、指控｜reproach, accusation｜3 把東西丟 (werfen – Wurf) 到人面前 (vor)｜Der Minister weist alle Vorwürfe zurück.｜部長駁斥所有指控。
Be+schluss｜m ¨-e｜schließ｜決議｜resolution, decision｜3 把討論關 (schließen – Schluss) 起來 → 拍板定案｜Der Beschluss fiel einstimmig.｜決議全票通過。
Um+gang｜m ohne｜geh｜應對方式；往來｜handling, dealings｜3 繞著它 (um) 走 (gehen – Gang) → 怎麼跟它相處。der Umgang mit etwas｜Der Umgang mit der Krise wird kritisiert.｜危機的處理方式受到批評。
Vor+gehen｜n ohne｜geh｜作法、行動｜approach, course of action｜3 往前 (vor) 走 (gehen) 的方式｜Das Vorgehen der Polizei ist umstritten.｜警方的作法有爭議。
Er+kennt+nis｜f -se｜kenn｜認識、（調查所得的）結論｜insight, finding｜3 認出來 (erkennen) 的東西｜Nach bisherigen Erkenntnissen war es Brandstiftung.｜根據目前掌握的情況，這是縱火。
`,
  },
];
