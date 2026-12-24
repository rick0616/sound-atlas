/**
 * Chinese meanings of the pieces that only the dictionary's words have
 * (dictParts.ts): rarer prefixes and suffixes, and everyday words that are not
 * in the site's lists but stand inside longer ones. One meaning each, the one
 * the word has inside other words. Pieces that are not here show the
 * dictionary's English.
 */
const lines = (s: string) => new Map(s.trim().split(/\s+/).map((x) => x.split('｜') as [string, string]));

export const MORE_PREFIXES = lines(`
ob｜在上（古義） psycho｜心理的 vize｜副的 general｜總的 sonder｜特別的 außen｜外面 innen｜裡面 mittel｜中間的 haupt｜主要的 ober｜上面的、上級的
doppel｜雙重的 erz｜首要的、徹底的 fehl｜錯誤的 ex｜前任的 schwieger｜姻親的 stief｜繼（父、母…） riesen｜巨大的
de｜去除 re｜再、回 einzel｜單獨的 aller｜最…的（加強） dr｜那裡 super｜超級 vorher｜事先 grund｜根本、非常 stink｜極（貶）
elektro｜電的 vorder｜前面的 drauf｜在上面 scheiß｜爛（粗） sau｜超（粗） dazu｜加上去 rum｜繞、到處 raus｜出去 rein｜進去
runter｜下去 rauf｜上去 ran｜靠近 inter｜之間 homo｜相同的 anti｜反對 kilo｜千 mikro｜微小的 milli｜千分之一 außer｜在…之外 öko｜生態的
bio｜生物的 letzt｜最後的 all｜所有 bi｜雙 dran｜在上面 stock｜極為 infra｜下層的 nicht｜不、非 für｜為了 geo｜地球的 hetero｜相異的
astro｜星的 multi｜多的 hex｜六 neu｜新的 geno｜種族的 kontra｜對立的 ana｜重新、往上 theo｜神的 auto｜自動的、自己的 mega｜巨大的
pädo｜兒童的 zentral｜中央的 mono｜單一的 stein｜極為 hunde｜狗的 nano｜奈米的 onko｜腫瘤的 kardio｜心臟的 intra｜內部的 dahin｜往那裡
chemo｜化學的 durcheinander｜亂成一團 post｜之後的 peri｜周圍的 dahinter｜在後面 stereo｜立體的 physio｜身體的 darauf｜在上面 e｜電子的
foto｜光的、照片的 baro｜氣壓的 pseudo｜假的 dies｜這 jen｜那 blitz｜閃電般
mindest｜最低的 höchst｜最高的 tiefst｜最低的 fiskal｜財政的 disziplinar｜紀律的 kultus｜文教的 krypto｜加密的 tele｜遠距的 cyber｜網路的 petro｜石油的 agrar｜農業的 kommunal｜地方的
`);

export const MORE_SUFFIXES = lines(`
in｜女性的… s｜（副詞字尾） erl｜小的（南德、奧地利） erei｜一直做這件事；做這行的地方 igkeit｜名詞：性質、狀態 el｜名詞：小東西、工具
erweise｜副詞：…的是 ität｜名詞：性質（外來字） ler｜…的人 ner｜…的人 mal｜…次 ens｜（副詞字尾） te｜第…（序數） st｜最…的 ste｜第…、最…的
wärts｜往…方向 sel｜名詞：結果、東西 sal｜名詞：狀態、結果 i｜（暱稱） är｜…的；…的人（外來字） al｜…的（外來字） ell｜…的（外來字）
alisch｜…的（外來字） anisch｜…的（國家） iv｜…性的（外來字） ös｜…的（外來字） artig｜像…樣的 seits｜在…那一方 fach｜…倍、…重
eur｜…的人（外來字） ator｜做…的人或機器 or｜做…的人或機器 ation｜名詞：動作或結果（外來字） ion｜名詞：動作或結果（外來字）
frei｜沒有…的、免…的 zig｜…十 erlei｜…種 age｜名詞：動作或結果（外來字） ismus｜…主義 es｜（中性字尾）
log｜研究…的 loge｜研究…的人 logie｜…學 mals｜…次、…時候 an｜（字尾） mächtig｜有力量…的 sen｜（動詞字尾） zen｜（動詞字尾）
ern｜…做的（材料） selig｜充滿…的 jährig｜…歲的、…年的 is｜（半音：降、升） path｜患…的人 graf｜記錄…的人 grafie｜…的記錄 at｜名詞：機構、職位
bold｜愛…的人 wärtig｜…方向的 skop｜看…的儀器 wertig｜…價值的 falt｜…重 fält｜…重 halber｜為了… halb｜在…邊 aner｜…地方的人 li｜小的（瑞士）
rich｜雄性、人 icht｜（詞尾） blütig｜…血的 werk｜作品 l｜（縮小） prozentig｜百分之…的 kratie｜由…統治 äugig｜…眼的 abel｜可以…的（外來字）
fon｜聲音 phil｜喜愛…的 ese｜…國人 ur｜名詞：結果（外來字） gleich｜相同的 köpfig｜…頭的 um｜（元素、拉丁字尾） ine｜女性的… gen｜產生…的、適合…的
nomie｜…的法則 lings｜（副詞字尾） zid｜殺死… kunde｜…的知識 gramm｜寫下的東西 meter｜測量…的儀器 haltig｜含有…的 ik｜…學、…術 ert｜（詞尾）
sinnig｜…心思的 gamie｜…婚 reif｜成熟到可以…的 farben｜…色的 ar｜（外來字尾） maßen｜以…的程度 ent｜…的人（外來字） ium｜（拉丁字尾）
lig｜…的 erisch｜…的 isieren｜使…化 isierung｜名詞：…化 ifizieren｜使…化 iker｜…的人 and｜（詞尾） anz｜名詞（外來字） enz｜名詞（外來字）
feindlich｜敵視…的 eigen｜…自有的 trächtig｜帶有…的 tägig｜…天的 wöchig｜…週的 förmig｜…形狀的 pflichtig｜有…義務的
ien｜國名、地名 it｜…的人（外來字） ial｜…的（外來字） iell｜…的（外來字） istisch｜…的（外來字） tisch｜…的 kunft｜來 berg｜（地名） ken｜（姓氏）
ianer｜…的人 ne｜…國人 ol｜醇（化學） zyt｜細胞
`);

/** By dictionary form, nouns with their capital: Arm is not arm. */
export const WORD_GLOSS = lines(`
Abart｜變種 Abbau｜拆除、削減 Abend｜晚上 aber｜但是 Aberglaube｜迷信 Abfertigung｜辦理手續 Abfuhr｜清運 Abgas｜廢氣
abgeordnet｜被派出的 Abgeordnete｜議員 abhören｜竊聽 Abiturient｜高中畢業生 Abo｜訂閱 abrechnen｜結算 Abrechnung｜結算
abreden｜約定 Abrüstung｜裁軍 Absatz｜銷售、段落 Abschlag｜預付款、折價 abschleppen｜拖吊 Abschnitt｜段、章節 absenden｜寄出
absperren｜封鎖 Absturz｜墜毀 Abtreibung｜墮胎 abwärts｜往下 Abwasser｜廢水 Abwehr｜防禦 abwesend｜不在場的 abwickeln｜處理、清算
Abwicklung｜處理、清算 abzeichnen｜照著畫下來；簽核 Account｜帳號 Acetyl｜乙醯基 Acht｜注意 acht｜八 Acker｜耕地 Action｜動作（英） Adel｜貴族 Adler｜老鷹
Administration｜行政當局 Administrator｜系統管理員 Adresse｜地址 Affäre｜醜聞、事件 Affe｜猴子 Affenpocken｜猴痘 Afrika｜非洲
afrikanisch｜非洲的 Agent｜代理人、特務 Agentur｜機構、署 Aggregat｜機組 Ägypten｜埃及 ahmen｜模仿 Ahn｜祖先 ahnen｜預感 ähnlich｜類似的
Airline｜航空公司 Akademie｜學院 Akt｜行為 Akte｜檔案 Akteur｜參與者 Aktie｜股票 Aktion｜行動 Aktionär｜股東 Aktivist｜運動人士
aktualisieren｜更新 akzeptabel｜可接受的 Alarm｜警報 Alb｜精靈、夢魘 Albanien｜阿爾巴尼亞 Alge｜藻類 Alkohol｜酒精 Alkoholiker｜酗酒者
All｜宇宙 all｜所有 alle｜全部 allein｜獨自的 allgemein｜普遍的 Allianz｜聯盟 Alltag｜日常 Alpen｜阿爾卑斯山 alt｜老的、舊的
alternativ｜替代的 Altlast｜歷史包袱、汙染舊址 Aluminium｜鋁 Amazonas｜亞馬遜 Amerika｜美洲、美國 Amerikaner｜美國人
amerikanisch｜美國的 Ampel｜紅綠燈 Amt｜局、職務 an｜在…邊 Analyse｜分析 Analyst｜分析師 Anästhesie｜麻醉 Anbau｜種植 Anbieter｜供應商
ander｜另外的 anderen｜其他的 anderer｜另一個 anders｜不同地 anderweit｜別的 Anfall｜發作 Anfang｜開始 Angebot｜供應、提議
angebracht｜恰當的 Angeklagte｜被告 angekündigt｜宣布的 Angel｜釣竿；鉸鏈 angelegt｜投資的、設置的 Angestellte｜職員
Angestellter｜職員 Angst｜害怕 Anhalt｜安哈特 Anhebung｜調高 Anker｜錨 Anlage｜設施、投資 Anlagenbau｜設備工程 Anleihe｜債券
anleiten｜指導 Anleitung｜指引 Anmeldung｜登記、報名 Anna｜安娜（人名） Annexion｜併吞 Anpassung｜調整 anregen｜提議、激勵
anschaulich｜生動的 anspielen｜影射 Ansprache｜致詞 Anstalt｜機構 ansteckend｜會傳染的 Ansteckung｜傳染 Anstrengung｜努力
Anteil｜份額 Antibiotikum｜抗生素 Antigen｜抗原 Antiquität｜古董 Antisemitismus｜反猶主義 Antrieb｜動力 Antritt｜就任
Anwältin｜女律師 anwarten｜等待…職位 anwenden｜應用 Anwendung｜應用 anwesend｜在場的 anzahlen｜付訂金 Anzeige｜廣告、報案
anzeigen｜顯示、檢舉 Apotheke｜藥局 Apotheker｜藥師 App｜應用程式 Apparat｜機構、裝置 Araber｜阿拉伯人 arbeiten｜工作 Arbeiterin｜女工人
Arbeitsgericht｜勞動法院 Arbeitskraft｜勞動力 Arbeitsloser｜失業者 Arbeitsmarkt｜勞動市場 Arbeitsministerium｜勞動部
Arbeitszeit｜工時 Architekt｜建築師 Architektur｜建築 Archiv｜檔案庫 ärgern｜激怒 Arm｜手臂 Armee｜軍隊 Arrest｜拘留
Arsch｜屁股（粗） Arsenal｜軍火庫 artig｜…類的 Artikel｜文章；物品 Artillerie｜火砲 Arznei｜藥品 Arzneimittel｜藥品
Arzneimittelbehörde｜藥品管理局 Ärztin｜女醫師 Arztpraxis｜診所 Asche｜灰燼 asiatisch｜亞洲的 Asien｜亞洲 Assad｜阿薩德（人名）
Assistent｜助理 Assistentin｜女助理 Assistenz｜助理工作 Astronaut｜太空人 Atem｜呼吸 Atemweg｜呼吸道 Athlet｜運動員 Atlantik｜大西洋
atlantisch｜大西洋的 atmen｜呼吸 Atmosphäre｜氣氛、大氣層 Atom｜原子 Atomenergie｜核能 Atomwaffe｜核武 Attacke｜攻擊 Attentat｜暗殺
Attentäter｜行兇者 Audio｜音訊 auf｜在…上 Aufbau｜建設、結構 Aufbereitung｜處理、整理 Aufenthalt｜停留 auffangen｜接住、緩衝
auffrischen｜更新、補強 Aufgang｜上升 aufkleben｜貼上 Aufkommen｜總量、收入 Auflage｜條件、發行量 aufräumen｜收拾 Aufruhr｜暴動
Aufseher｜監督者 Aufsichtsbehörde｜監管機關 aufstocken｜增加 Auftakt｜開場 Auftritt｜登場、露面 aufwärts｜往上
Aufzeichnung｜紀錄 Aufzug｜電梯 Auge｜眼睛 Auktion｜拍賣 aus｜從…出來 Ausbilder｜培訓師 Außenbeauftragte｜外交專員
Außengrenze｜外部邊界 Außenhandel｜對外貿易 Außenminister｜外交部長 Außenministerium｜外交部 außer｜除了 Ausflug｜出遊
Ausfuhr｜出口 Ausführung｜執行 Ausgleich｜平衡、補償 Ausland｜國外 Ausländer｜外國人 auslasten｜充分利用 Auslieferung｜引渡、交貨
ausreisen｜出境 ausrüsten｜裝備 Ausrüstung｜裝備 Aussage｜陳述 ausschütten｜發放（股利）、倒出 aussehend｜看起來…的
Ausstattung｜設備 Auswahl｜選擇 Ausweis｜證件 auswerten｜分析、評估 Auswertung｜分析評估 Autobahn｜高速公路 Autobauer｜汽車製造商
Automat｜自動販賣機 Automatisierung｜自動化 Automobil｜汽車 Autonomie｜自治 Autor｜作者 autorisieren｜授權 Baby｜嬰兒
Bachelor｜學士 Backe｜臉頰 Bad｜沐浴 baden｜洗澡 Bagger｜挖土機 baggern｜挖掘 Bahn｜鐵路、軌道 Balg｜毛皮 Balkan｜巴爾幹 Ball｜球
Ballon｜氣球 Balte｜波羅的海人 Band｜帶子 Bande｜幫派 Bank｜銀行、長椅 Banker｜銀行家 bannen｜迷住、驅除 Bar｜酒吧 Bär｜熊 bar｜現金的
Barbar｜野蠻人 Bargeld｜現金 Barkeeper｜酒保 barmen｜憐憫 Barometer｜氣壓計、指標 Bart｜鬍子 Baseball｜棒球 basiert｜以…為基礎的
Basis｜基礎 Bataillon｜營（軍隊） Batterie｜電池 Bau｜建造 Bauch｜肚子 Bauer｜農夫 Bauherr｜業主 Bauingenieur｜土木工程師 Baum｜樹
Baumeister｜建築師傅 bausparen｜存錢購屋 Baustelle｜工地 Baustoff｜建材 Bauwerk｜建築物 Bayer｜巴伐利亞人 Bayern｜巴伐利亞 beamen｜傳送
beamt｜有公職的 Beamte｜公務員 Beamter｜公務員 Bearbeiter｜承辦人 Bearbeitung｜處理、加工 Beauftragte｜專責官員 Beauftragter｜專責官員
Beben｜地震 beben｜震動 Becher｜杯子 Becken｜盆、骨盆 bedienen｜服務、操作 bedingen｜造成 bedingt｜有條件的 bedürftig｜需要的
Beere｜莓果 Befehl｜命令 Befehlshaber｜指揮官 Befestigung｜固定 Befragung｜調查、詢問 Befreiung｜解放 befugt｜有權的
Befürworter｜贊成者 Beginn｜開始 begleiten｜陪伴 Begleiter｜陪同者 Begleitung｜陪同 begrenzt｜有限的 Behagen｜舒適
behagen｜使舒服 behandeln｜對待、治療 beherrschen｜控制、精通 Behinderte｜身障者 Behörde｜機關、當局 Bein｜腿 beißen｜咬
Beistand｜協助 bekannt｜已知的、有名的 Bekleidung｜服裝 belästigen｜騷擾 beleben｜活絡 Beleuchtung｜照明 beliefern｜供貨給
bemannt｜載人的 bemerkt｜被注意到的 Bemühung｜努力 Benz｜賓士 Benzin｜汽油 Beobachter｜觀察者 Beobachtung｜觀察 bequem｜舒適的
Berater｜顧問 Beratung｜諮詢 beraubend｜奪走…的 berechenbar｜可以計算的 Berechnung｜計算 berechtigt｜有權的 Berechtigter｜有權者
Bereich｜領域 bereinigt｜調整後的 Bereitschaft｜意願、待命 Berg｜山 Bergbau｜採礦 bergen｜救出、藏 Bergmann｜礦工 Bericht｜報導、報告
Berlin｜柏林 beruflich｜職業上的 Berufserfahrung｜工作經驗 Beruhigung｜平靜、安撫 berühmt｜有名的 Besatzung｜機組人員
Beschädigung｜損壞 beschaffen｜採購、取得 Beschaffung｜採購 Beschäftigte｜受僱者 Beschäftigter｜受僱者 Beschäftigung｜就業
beschlagnahmen｜沒收 beschränkt｜有限的 Beschreibung｜描述 besessen｜著魔的 Besetzung｜占領 besiegbar｜可以打敗的 Besitz｜擁有物
Besitzer｜擁有者 besoffen｜喝醉的 besonder｜特別的 besondere｜特別的 besorgt｜擔心的 bessern｜改善 best｜最好的 bestatten｜安葬
besten｜最好的 Besteuerung｜課稅 Bestimmung｜規定 bestraft｜受過罰的 bestreben｜努力 Besuch｜拜訪 beten｜祈禱 Beton｜混凝土
Betreiber｜營運者 Betreuer｜照顧者 Betreuung｜照顧 Betrieb｜企業、營運 betrieben｜運作的 Betriebswirtschaft｜企業管理 Betrug｜詐騙
Bett｜床 Beule｜腫包 Beute｜獵物、戰利品 Beutel｜袋子 bewaffnet｜武裝的 bewähren｜證明可靠 Bewährung｜緩刑、考驗 bewegen｜移動、促使
Bewegung｜運動 Bewerb｜競賽 Bewerber｜應徵者 Bewerbung｜應徵 Bewertung｜評價 Bewirtschaftung｜經營 Bewohner｜居民
bewusst｜有意識的 Bewusstsein｜意識 bezahlbar｜付得起的 bezahlen｜付款 Bezirk｜行政區 bezogen｜和…有關的 biegen｜彎曲 Bier｜啤酒
Bild｜圖片 Bildung｜教育 billig｜便宜的 Binde｜繃帶 Bindung｜聯繫、綁定 binnen｜在…之內 Binnenmarkt｜內部市場 Bio｜有機 Biogas｜沼氣
Biotechnologie｜生物科技 Birne｜梨子；燈泡 bis｜直到 Bischof｜主教 Biss｜咬 Bissen｜一口 bitten｜請求 bitter｜苦的 blähen｜使膨脹
Blase｜氣泡、膀胱 blasen｜吹 blass｜蒼白的 Blatt｜葉子、紙張 blau｜藍的 Blech｜金屬板 Blei｜鉛 bleiben｜停留、保持 bleibend｜持久的
bleichen｜漂白 blenden｜使目眩 Blick｜目光 Blitz｜閃電 blitzen｜閃 Block｜塊、街區 Blockade｜封鎖 blöd｜笨的 Blog｜部落格
Blogger｜部落客 Blume｜花 Blut｜血 Blüte｜花、盛開 Bock｜公羊 Boden｜地面 Bogen｜弓、弧 bohren｜鑽 Böller｜鞭炮 Bombarde｜射石砲
Bombe｜炸彈 Bonus｜獎金 Boom｜熱潮 Boot｜船 Bord｜船上；架子 borgen｜借 Börse｜證券交易所 Böse｜惡 böse｜壞的、生氣的 Bosnien｜波士尼亞
Boss｜老闆 Botanik｜植物學 Botschaft｜大使館、訊息 Botschafterin｜女大使 Boulevard｜大道 Box｜盒子 boxen｜打拳擊 Boykott｜抵制
Branche｜產業 Brand｜火災、燃燒 Brandenburg｜布蘭登堡 Braten｜烤肉 braten｜煎、烤 Brauch｜使用、習俗 Braue｜眉毛 braun｜棕色的 Braut｜新娘
Brechung｜折斷 Brei｜粥 breit｜寬的 Bremse｜煞車 bremsen｜煞車、抑制 Brennstoff｜燃料 Brett｜木板 Brexit｜英國脫歐 Brief｜信
Brigade｜旅（軍隊） Brille｜眼鏡 Bringer｜帶來…的人（或物） britisch｜英國的 Brocken｜塊 brocken｜剝成塊 Bronze｜銅 Brot｜麵包
Brücke｜橋 brücken｜橋 brüllen｜吼叫 brummen｜發低沉聲 Brunnen｜井、噴泉 Brüssel｜布魯塞爾 Brust｜胸 brutto｜總（未扣除） Bube｜男孩、小子
Buch｜書 Buche｜山毛櫸 Buchhalter｜會計人員 Buchhaltung｜會計 Bucht｜海灣 Buchung｜預訂 Bude｜攤子、小屋 Budget｜預算 Bügel｜衣架、環
Bühne｜舞台 Bund｜聯邦、聯盟 Bundesamt｜聯邦局 Bundesaußenminister｜聯邦外交部長 Bundesbank｜德國聯邦銀行
Bundesinnenminister｜聯邦內政部長 Bundeskanzler｜聯邦總理 Bundesland｜聯邦州 Bundespolizei｜聯邦警察 Bundesstaat｜州（聯邦國家）
Bundestag｜聯邦議院 Bundestagsabgeordnete｜聯邦議員 Bundestagsabgeordneter｜聯邦議員 Bundeswehr｜德國聯邦國防軍 Bunker｜地堡
Burg｜城堡 Bürge｜擔保人 Burger｜漢堡 Bürger｜公民 Bürgergeld｜公民金（基本救助） Bürgerkrieg｜內戰 Bürgermeister｜市長
Bürgerrecht｜公民權 Büro｜辦公室 Bürokratie｜官僚體系 bürokratisch｜官僚的 Bürste｜刷子 Bus｜公車 Busch｜灌木 Buße｜罰款、懺悔
büßen｜付出代價 Butter｜奶油 Callcenter｜客服中心 Camp｜營地 Cannabis｜大麻 Center｜中心 Chance｜機會 Chaos｜混亂 Charta｜憲章
Chat｜聊天 Check｜檢查 checken｜檢查 Chef｜主管 Chefin｜女主管 Chemie｜化學 Chemikalie｜化學品 Chicago｜芝加哥 China｜中國
Chinese｜中國人 chinesisch｜中國的 Chip｜晶片 Chirurg｜外科醫師 Chirurgie｜外科 Chor｜合唱團 Christ｜基督徒 City｜市中心 Cloud｜雲端
Club｜俱樂部 Coach｜教練 Code｜代碼 Community｜社群 Computer｜電腦 Container｜貨櫃 Corona｜新冠 Coronavirus｜新冠病毒 Creme｜乳霜
da｜那裡 Dach｜屋頂 Dachdecker｜屋頂工 damal｜當時 Dame｜女士 Dämmerung｜黃昏、黎明 Dämon｜惡魔 Dampf｜蒸汽 Dämpfer｜減震器
darbieten｜呈獻 Darlehen｜貸款 Darm｜腸 Darstellung｜呈現 dass｜（引導子句）那件事 Daten｜資料 Datenbank｜資料庫 Datenschutz｜個資保護
dauern｜持續 dauernd｜持續的 dazu｜對此、此外 Deal｜協議 Dealer｜毒販 Debatte｜辯論 Deck｜甲板 Decke｜被子；天花板 deckeln｜設上限
Deckung｜掩護 Defizit｜赤字 dehnen｜伸展 Deich｜堤防 Delegation｜代表團 Delikt｜罪行 Demo｜示威 Demokrat｜民主黨人
Demonstration｜示威 demonstrieren｜示威 Denkmal｜紀念碑 denn｜因為、究竟 Depot｜倉庫 des｜那個的 Design｜設計 designen｜設計
dessen｜他的、它的 destabilisieren｜使不穩定 Detail｜細節 deutsch｜德國的 Deutscher｜德國人 Deutschland｜德國 Devise｜外匯、座右銘
Dezember｜十二月 Dezernat｜（警局）部門 Diagnose｜診斷 Diakonie｜教會社福 Dialog｜對話 Dialyse｜洗腎 Diamant｜鑽石 dicht｜緊密的
dichten｜作詩；密封 Dieb｜小偷 Diebstahl｜竊盜 Dienst｜服務 Dienstag｜星期二 Dienstleister｜服務業者 Dienstleistung｜服務
dienstlich｜公務的 Diesel｜柴油 diesjahr｜今年 digital｜數位的 digitalisieren｜數位化 Digitalisierung｜數位化 Diktatur｜獨裁
Dillingen｜迪林根（地名） Ding｜東西、事情 dingen｜僱用（古） Dings｜那個東西 Diplom｜文憑 Diplomat｜外交官 Diplomatie｜外交 direkt｜直接的
Direktion｜管理處 Direktor｜主管、校長 Direktorin｜女主任 diskreditieren｜敗壞名聲 diskriminieren｜歧視 Diskriminierung｜歧視
Disziplin｜紀律 diversifizieren｜多元化 Diversität｜多元性 Dividende｜股利 doch｜可是、卻 Dock｜船塢 Doktor｜醫生、博士
Dokumentation｜紀錄（片） Dollar｜美元 Donner｜雷 Donnerstag｜星期四 Doping｜禁藥 Dorf｜村莊 Dorn｜刺 dort｜那裡 Dose｜罐頭
Dosis｜劑量 Draht｜鐵絲 Drama｜戲劇 dran｜在上面、輪到 drängen｜推擠、催促 drauf｜在上面 Dreck｜髒東西 drehen｜轉 Drei｜三 drei｜三
Dreier｜三個一組 drein｜進到裡面 dreschen｜打穀 dringen｜擠進、逼迫 Dringlichkeit｜急迫性 dritte｜第三 Drittel｜三分之一 Droge｜毒品
Drohne｜無人機 dröhnen｜隆隆響 Drossel｜鶇鳥 Druck｜壓力 Drüse｜腺體 du｜你 Dublin｜都柏林 Duell｜對決 Duft｜香味 Duisburg｜杜伊斯堡
dumm｜笨的 Dumping｜傾銷 Düngemittel｜肥料 düngen｜施肥 dunkel｜暗的 durch｜穿過 durchhalten｜撐住 Durchschnitt｜平均
Durchsetzung｜執行、貫徹 Dynamik｜動力 E-Mail｜電子郵件 eben｜平的；剛才 Ebene｜層級 echt｜真的 Ecke｜角落 edel｜高貴的 Effekt｜效果
effizient｜有效率的 Effizienz｜效率 egal｜無所謂 Ego｜自我 Ehe｜婚姻 ehebrechen｜通姦 ehren｜尊敬 Ei｜蛋 Eichhorn｜松鼠 Eifer｜熱心
Eigentum｜所有權 Eile｜匆忙 eilen｜趕快 Eimer｜桶 ein｜一 Einarbeitung｜到職訓練 Einbuße｜損失 einen｜統一 einer｜一個 Einfuhr｜進口
Einführung｜引進、導入 eingenommen｜有偏好的 Eingliederung｜融入 Einheit｜單位、統一 Einkauf｜採購 Einkäufer｜採購員
Einkommen｜收入 Einkunft｜所得 Einlage｜存款 einmal｜一次 Einnahme｜收入 einreisen｜入境 einsparen｜節省 Einsteiger｜新手
Einstellung｜態度、錄用 Einstieg｜進入、入股 einstimmen｜附和 Eintritt｜入場 einwandern｜移入 einwilligen｜同意
Einzelhandel｜零售業 einzeln｜單獨的 einzig｜唯一的 Eis｜冰 Eisen｜鐵 Eisenbahn｜鐵路 eitel｜虛榮的 Ekel｜噁心 ekeln｜使噁心
Elektrik｜電力設備 Elektriker｜電工 Elektroauto｜電動車 Elektronik｜電子 Elektroniker｜電子技師 Elektrotechnik｜電機工程
Elf｜精靈 elf｜十一 Elite｜菁英 Elle｜尺骨 Eltern｜父母 Elternzeit｜育嬰假 Embargo｜禁運 Emission｜排放、發行 Empfang｜接收、接待
Empfänger｜收件人、領取者 empören｜激怒 Endlager｜（核廢料）最終處置場 endlich｜有限的、終於 Energiepreis｜能源價格 Engel｜天使
England｜英格蘭 Enkel｜孫子；腳踝 entbehren｜缺少 Ente｜鴨子 entern｜登上 Entgelt｜報酬 Entnahme｜取出 Entschädigung｜賠償
entschlossen｜堅決的 entsenden｜派遣 Entsorgung｜廢棄物處理 Entwickler｜開發者 Entwicklung｜發展 Epidemie｜流行病 er｜他
erbarmen｜憐憫 erben｜繼承 Erdbeben｜地震 Erdgas｜天然氣 erdig｜土的 Erdöl｜石油 erfassen｜掌握、登錄 Erfassung｜登錄 Erfolg｜成功
Ergänzung｜補充 Erhaltung｜保存 Erhebung｜徵收、調查 Erholung｜復甦、休養 erklärlich｜可以解釋的 erklärt｜公開宣稱的 erlaubt｜允許的
Erleichterung｜放寬、減輕 Erlös｜收益 Ermittler｜調查人員 Ernährung｜飲食、糧食 ernennen｜任命 Ernennung｜任命 erneuern｜更新
Ernst｜認真 ernst｜認真的 Ernte｜收成 erobern｜征服 Eröffnung｜開幕 erpressen｜勒索 erregend｜刺激的 errungen｜爭取到的 Ersatz｜替代
Ersatzteil｜備用零件 ersparen｜省下 erst｜最先、才 erstatten｜退還 Erstattung｜退還 erste｜第一 erstürmen｜攻占 erwartet｜預期的
Erweiterung｜擴大 Erwerb｜取得 Erzeuger｜生產者 Erzeugnis｜產品 Erzeugung｜生產 Erziehung｜教養、教育 Eskalation｜升級、惡化
eskalieren｜升高、惡化 Etappe｜階段 Etat｜預算 Ethik｜倫理 Euro｜歐元 Europa｜歐洲 europäisch｜歐洲的 evakuieren｜撤離
Evakuierung｜撤離 Event｜活動 ewig｜永遠的 Ex｜前任 Exekutive｜行政權 Exklave｜飛地 Expansion｜擴張 Experte｜專家 Expertin｜女專家
Explosion｜爆炸 Export｜出口 Exporteur｜出口商 Express｜快速 extra｜額外 Extrem｜極端 extrem｜極端的 Fabel｜寓言 Facebook｜臉書
Fachbereich｜專業領域 fachen｜煽（火） Fachfrau｜女專家 Fachgebiet｜專業領域 Fachkraft｜專業人員 Fachmann｜專家 Fackel｜火把
fädeln｜穿線 fahnden｜追緝 Fahne｜旗子 Fähre｜渡船 fahrend｜行駛中的 Fahrgast｜乘客 Fahrplan｜時刻表 Fahrrad｜腳踏車 Fahrt｜行駛、旅程
Fahrzeug｜車輛 fair｜公平的 Fake｜假的 Fakt｜事實 Faktor｜因素 Fall｜落下；情況 Falle｜陷阱 fällen｜砍倒 fällig｜到期的 falls｜如果
Fallzahl｜病例數 falsch｜錯的、假的 fälschen｜偽造 falten｜折疊 Familie｜家庭 Fan｜球迷、粉絲 Fang｜捕撈 Fänger｜捕手 Fantasie｜想像
Farbe｜顏色 färben｜染色 Farm｜農場 Faser｜纖維 Fass｜桶 Fassade｜門面 fassbar｜可以理解的 Fassung｜版本、鎮定 fasten｜齋戒
faul｜懶的；腐爛的 faulen｜腐爛 Faust｜拳頭 fechten｜擊劍、鬥 Feder｜羽毛、彈簧 Fee｜仙女 fegen｜掃 fehlen｜缺少；犯錯 Fehler｜錯誤
Feier｜慶祝 Feiertag｜假日 feig｜膽小的 Feige｜無花果 feige｜膽小的 fein｜細的 Feind｜敵人 feindlich｜敵對的 Feinstaub｜懸浮微粒
Feld｜田、場地 Fell｜毛皮 Fels｜岩石 Fenster｜窗戶 Ferien｜假期 Fernsehen｜電視 Fernwärme｜區域供暖 fertigen｜製造 Fertigung｜製造
Fessel｜束縛、鐐銬 Fest｜慶典 festigen｜使牢固 Festival｜節慶 Feststellung｜確認 Fetzen｜碎片 fetzen｜撕碎 feucht｜潮濕的 Feuer｜火
feuern｜開火；解雇 Feuerwehr｜消防隊 Feuerwerk｜煙火 Fick｜性交（粗） ficken｜性交（粗） Fieber｜發燒 Fight｜打鬥 Figur｜人物、身材
Filiale｜分店 Filter｜過濾器 Finale｜決賽 Finanz｜財務 finanzieren｜出資 Finanzierung｜資金籌措 Finanzmarkt｜金融市場
Finanzminister｜財政部長 Finanzministerium｜財政部 Finger｜手指 Finne｜芬蘭人 finster｜黑暗的 Firma｜公司 Fisch｜魚 Fischer｜漁夫
Fischerei｜漁業 Fitness｜健身 flach｜平的、淺的 Fläche｜面積 Flagge｜旗 Flanke｜側翼 Flasche｜瓶子 Flash｜閃光 flau｜疲軟的
Flaute｜低迷 Fleck｜污點 flehen｜懇求 Fleiß｜勤勞 Fleisch｜肉 fleischen｜切肉 Flieger｜飛行員、飛機 Fliese｜磁磚 Flinte｜獵槍
flittern｜度蜜月 Flitz｜箭 Flocke｜雪片 Floh｜跳蚤 Flotte｜艦隊、車隊 Fluch｜詛咒 fluchen｜咒罵 Flucht｜逃跑 Flug｜飛行 Flügel｜翅膀
Fluggast｜飛機乘客 Flughafen｜機場 Flugzeug｜飛機 Flüssiggas｜液化氣 flüstern｜耳語 Flut｜洪水 fluten｜淹沒 Föderation｜聯邦
Folge｜後果 folgend｜接下來的 folgender｜以下的 Folter｜酷刑 Fonds｜基金 Förderung｜資助、促進 Form｜形狀 Format｜格式 formell｜正式的
formulieren｜表述 Forscher｜研究者 Forschung｜研究 Forschungsinstitut｜研究所 Forst｜森林 Forum｜論壇 Foto｜照片 Fracht｜貨物
Frachter｜貨船 Frage｜問題 Fraktionschef｜黨團主席 Fraktionsvize｜黨團副主席 Fraktionsvorsitzender｜黨團主席 Franke｜法蘭克人
Franken｜瑞士法郎 Frankfurt｜法蘭克福 Frankreich｜法國 Franzose｜法國人 französisch｜法國的 Frau｜女人 Fraunhofer｜弗勞恩霍夫（人名）
frech｜無禮的 Freibetrag｜免稅額 Freiheitsstrafe｜徒刑 Freitag｜星期五 Freiwillige｜志工 Freizeit｜休閒時間 fremd｜陌生的
Frequenz｜頻率 fressen｜（動物）吃 Fresser｜大吃的人 Freund｜朋友 freundlich｜友善的 Friede｜和平 Friedhof｜墓園
Friedrich｜腓特烈（人名） frisch｜新鮮的 frischen｜使新鮮 Friseur｜理髮師 frisieren｜梳理頭髮 froh｜高興的 Front｜前線、正面 Frosch｜青蛙
Frost｜霜凍 Frucht｜果實 Frühjahr｜春季 Frühstück｜早餐 Fuchs｜狐狸 Fug｜正當 führend｜領先的 Führer｜領導者、嚮導 Führerschein｜駕照
Fuhrpark｜車隊 Führung｜領導 Fund｜發現物 Fünf｜五 fünf｜五 Funk｜無線電 Funke｜火花 Funktionär｜幹部 Furche｜犁溝、皺紋
Fürsorge｜照顧 Fürst｜諸侯 Fuß｜腳 Fußball｜足球 Fusion｜合併 Futter｜飼料；襯裡 Future｜期貨 Gabe｜給的東西 Gabel｜叉子
Gabelstapler｜堆高機 Gala｜晚會 Game｜遊戲 Gang｜走、進行；走廊 Gänger｜走路的人 Gans｜鵝 ganz｜整個的 gar｜煮熟的；完全 Garage｜車庫
Garantie｜保證 Garde｜衛隊 Garten｜花園 Gärtner｜園丁 Gas｜天然氣、氣體 Gasse｜小巷 Gasspeicher｜儲氣槽 Gast｜客人
Gastgeber｜主辦者、主人 Gastronomie｜餐飲業 Gasversorgung｜天然氣供應 Gate｜登機門、醜聞 Gatte｜丈夫 Gauner｜騙子 geachtet｜受尊敬的
gebären｜生產 gebaut｜建造的 Geber｜給予者 Gebet｜禱告 Gebiet｜地區、領域 gebildet｜受過教育的 geboren｜出生的 Gebot｜戒律、命令
gebraucht｜用過的 Gebühr｜費用 gebunden｜綁住的 Geburt｜出生 gedacht｜想過的 gedenken｜紀念 Gefahr｜危險 gefährdet｜受威脅的
Gefangener｜囚犯、戰俘 Gefängnis｜監獄 Gefecht｜戰鬥 Geflügel｜家禽 Gefolge｜隨從 gefragt｜搶手的 Gefühl｜感覺 geführt｜帶領的
Gegenwart｜現在 Gegner｜對手 Gehalt｜薪水 geheuer｜安心的 Gehorsam｜服從 gehorsam｜聽話的 Geige｜小提琴 Geisel｜人質 Geist｜精神、鬼魂
Geister｜鬼魂 geister｜鬼魂 Gelände｜場地 gelassen｜沉著的 gelb｜黃的 Geld｜錢 Geldwäsche｜洗錢 gelegen｜位於…的 Gelenk｜關節
gelöst｜解決了的 gemäß｜按照 gemein｜共同的 Gemeinde｜鄉鎮、社區 Gemeinnutz｜公益 Gemeinschaft｜共同體 Gemüse｜蔬菜 Gen｜基因
genannt｜被稱為…的 genau｜精確的 Gender｜性別 genehm｜合意的 General｜將軍 Generaldirektor｜總經理 Generalsekretär｜秘書長
Generalsekretärin｜女秘書長 Generation｜世代 Generator｜發電機 genesen｜康復 Genf｜日內瓦 Genosse｜同志、夥伴
Genossenschaft｜合作社 genugtun｜使滿足 geordnet｜有秩序的 Gepard｜獵豹（防空戰車） gepflegt｜整潔的 gerade｜直的；剛好 Gerät｜設備
gerecht｜公正的 Gerechtigkeit｜正義 geregelt｜有規範的 Gericht｜法院 gern｜樂意 Geruch｜氣味 Gerüst｜鷹架 gesamt｜全部的
Gesandte｜特使 Gesang｜歌唱 Geschäftsklima｜商業景氣 Geschäftsstelle｜辦事處 Geschehen｜事件 geschehen｜發生 Geschenk｜禮物
Geschichte｜故事、歷史 Geschick｜命運；技巧 geschickt｜靈巧的 Geschlecht｜性別 geschlechtlich｜性別的 geschlossen｜關閉的
Geschoss｜子彈；樓層 geschützt｜受保護的 geschwind｜快速的 Geschwindigkeit｜速度 Gesellschaft｜公司、社會 Gesellschafter｜股東
Gesetzgebung｜立法 Gesicht｜臉 Gesinde｜僕役 Gespinst｜織物 Gestalt｜形體 gestalten｜塑造、設計 Gestalter｜設計者
Gestaltung｜設計 Geständnis｜認罪 Gestein｜岩石 gestern｜昨天 gesteuert｜操控的 gestraft｜受罰的 Gesuch｜申請
Gesundheitsbehörde｜衛生機關 Gesundheitsexperte｜衛生專家 Gesundheitsminister｜衛生部長 Gesundheitsministerium｜衛生部
Getreide｜穀物 Gewächs｜植物 gewählt｜選出的 gewahr｜察覺到的 Gewährleistung｜保固 Gewahrsam｜拘留 Gewalt｜暴力 Gewässer｜水域
Gewerbe｜行業 gewesen｜前任的 Gewicht｜重量 gewinnen｜贏 Gewinner｜贏家 Gewinnung｜取得、開採 Gewirr｜雜亂 gewiss｜確定的
gewohn｜習慣的 geworden｜變成的 gezogen｜拉過的 gießen｜澆、倒 Gift｜毒 Giftgas｜毒氣 Gigant｜巨人 Gipfel｜高峰會、山頂 Gitarre｜吉他
Glas｜玻璃 Glasfaser｜光纖 glatt｜光滑的 Glatze｜禿頭 Gläubiger｜債權人 Gleichheit｜平等 Gleis｜軌道 Gletscher｜冰河
Globulin｜球蛋白 Globus｜地球儀 Glocke｜鐘 Glücks｜運氣 glühen｜發紅光、灼熱 GmbH｜有限公司 Gnade｜恩典 Gold｜黃金 Golf｜海灣；高爾夫
gönnen｜樂見、給予 Google｜谷歌 Gott｜神 Götter｜神 Gottesdienst｜禮拜 Gouverneur｜州長、總督 Graben｜壕溝 Grad｜度、程度 Graf｜伯爵
Gram｜悲痛 Gramm｜公克 Granate｜手榴彈 Gras｜草 Grat｜山脊 gratis｜免費 grau｜灰的 Grauen｜恐怖 grauen｜使害怕 Gremium｜委員會
Grenzschutz｜邊境保護 Grenzwert｜上限值 Grieche｜希臘人 Gries｜粗粒粉 Griff｜握把 Grippe｜流感 groß｜大的 Großbritannien｜英國
Großhandel｜批發 größten｜最大的 Grube｜坑 grün｜綠的 Gründer｜創辦人 Grundrecht｜基本權 Grundsatz｜原則
Grundsicherung｜基本生活保障 Grundstück｜土地 Gründung｜成立 Gruppe｜團體 gruppieren｜分組 Gruppierung｜團體 Gruß｜問候
gruseln｜使發毛 gucken｜看 Guerilla｜游擊隊 gültig｜有效的 Gummi｜橡膠 gunsten｜好處 günstig｜有利的、便宜的 Gurke｜黃瓜 Gurt｜帶子
gürten｜束上 Guss｜澆鑄 Gut｜好處、財產 gut｜好的 Gutachten｜鑑定報告 Haar｜頭髮 habend｜擁有的 Hack｜絞肉 hacken｜砍、劈 Hacker｜駭客
Hafer｜燕麥 haften｜黏著；負責 Haftung｜責任 Hagel｜冰雹 Hahn｜公雞；水龍頭 Haken｜鉤子 haken｜鉤住 halb｜一半 Halbinsel｜半島
Halbjahr｜半年 Halbleiter｜半導體 Halde｜堆積場 Hälfte｜一半 Hall｜回聲 Halle｜大廳 hallo｜哈囉 Halm｜莖稈 Hals｜脖子 Halt｜停止、支撐
Halter｜持有人 Hamburg｜漢堡 Hammer｜鎚子 Hand｜手 Hände｜手 hände｜手 Handel｜貿易 handeln｜行動、交易 Handelskammer｜商會
Händler｜商人 Handlung｜行動 handlungsfähig｜有行動能力的 Handwerk｜手工業 Handwerker｜工匠 Hang｜斜坡 Hans｜漢斯（人名）
Hardliner｜強硬派 Hardware｜硬體 Harm｜悲傷、傷害 harren｜等待 hart｜硬的 Härtefall｜困難個案 härten｜硬化 Hasch｜大麻 Hase｜兔子
Hass｜恨 Hast｜匆忙 Haube｜罩、帽 Haubitze｜榴彈砲 hauen｜打、砍 Haufen｜堆 häufen｜堆積 Hausarzt｜家庭醫師 hausen｜居住（貶）
Haushalt｜預算、家務 Haushaltsplan｜預算案 Haut｜皮膚 hebeln｜撬 heben｜舉起 hehlen｜隱瞞 Heil｜安好、救贖 heil｜完好的 heilen｜治癒
heilig｜神聖的 heim｜回家 Heimat｜家鄉 Heinz｜海因茨（人名） Heirat｜結婚 heiraten｜結婚 heiß｜熱的 heißen｜叫做 heiter｜開朗的
heizen｜加熱、開暖氣 Heizöl｜燃料油 Heizung｜暖氣 Held｜英雄 Helfer｜幫手 Helferin｜女助手 hell｜亮的 hellen｜變亮 Helm｜頭盔 Hemd｜襯衫
hemmen｜抑制 henken｜吊死 her｜往這邊 Herberge｜旅舍 Herbst｜秋天 Herd｜爐灶 Herrschaft｜統治 herrschen｜統治
herrschend｜統治的、主流的 Hersteller｜製造商 Herstellung｜生產 Herz｜心 herzig｜可愛的 Herzog｜公爵 Hesse｜黑森人 Hessen｜黑森
hetzen｜追趕、煽動 Heu｜乾草 heucheln｜假裝 heuern｜雇用（船員） heute｜今天 Hexe｜女巫 hexen｜施巫術 hick｜嗝（擬聲） Hilfe｜幫助
Himmel｜天空 Hinsicht｜方面 hinten｜在後面 hinter｜在…後 Hinterhalt｜埋伏 Hinterhält｜埋伏 Hirn｜腦 Historiker｜歷史學家
Hitler｜希特勒（人名） hoch｜高的 Hochspannung｜高壓電 hocken｜蹲 Hof｜院子、宮廷 Hoheit｜主權、殿下 hohl｜空心的 Höhle｜洞穴
Holding｜控股公司 Holland｜荷蘭 Hölle｜地獄 Hollywood｜好萊塢 Holocaust｜猶太大屠殺 holpern｜顛簸 Holz｜木頭 Homeoffice｜在家工作
Honorar｜酬金 Hörer｜聽眾；聽筒 Horn｜角、號角 Horror｜恐怖 Hotel｜飯店 Hotspot｜熱點 House｜房子（英） Hub｜升起 Hubschrauber｜直升機
Huf｜蹄 Huhn｜雞 Huld｜恩惠 hüllen｜包裹 Hülse｜殼 human｜人道的 Hund｜狗 Hunde｜狗 hunde｜狗 hundert｜百 Hupe｜喇叭 hüpfen｜跳
Hürde｜障礙 Hure｜妓女（貶） Hut｜帽子；保護 hüten｜看守 Hüter｜守護者 Hütte｜小屋、冶煉廠 hybrid｜混合的 Hygiene｜衛生 Hymne｜頌歌、國歌
Hypothek｜房屋貸款 identifizieren｜辨認 Ideologe｜意識形態擁護者 Ideologie｜意識形態 ideologisch｜意識形態的 Idiot｜白痴 Image｜形象
immer｜總是 Immobilie｜不動產 immun｜免疫的 Immunität｜免疫、豁免權 Imperium｜帝國 Impfpflicht｜強制接種 Impfung｜疫苗接種 Import｜進口
Importeur｜進口商 in｜在…裡 Inbetriebnahme｜啟用 Index｜指數 Indien｜印度 Indikator｜指標 indisch｜印度的 Infarkt｜梗塞
Infektion｜感染 Infizierte｜感染者 Inflation｜通貨膨脹 Influenza｜流感 Info｜資訊 Informatik｜資訊工程 Infrastruktur｜基礎設施
Ingenieur｜工程師 Ingenieurin｜女工程師 Inhaber｜持有人 Inhalt｜內容 Initiative｜倡議 Inland｜國內 innen｜裡面
Innenminister｜內政部長 Innenministerium｜內政部 Innovation｜創新 ins｜進入 Insekt｜昆蟲 Insel｜島 Insider｜內部人士
Insolvenz｜破產 Inspektion｜檢查 Inspektor｜督察 Installateur｜水電工 Installation｜安裝 Instandhaltung｜保養維護
Instandsetzung｜維修 Instinkt｜本能 Institut｜研究所 Institution｜機構 Instrument｜工具、樂器 Integration｜融入、整合
Intendant｜台長、院長 interessant｜有趣的 Interesse｜興趣 intern｜內部的 Internet｜網路 Interview｜訪談 intim｜親密的
Invasion｜入侵 investigativ｜調查性的 Investment｜投資 Investor｜投資人 Inzidenz｜發生率 Ion｜離子 Irak｜伊拉克 Iran｜伊朗
iranisch｜伊朗的 irdisch｜塵世的 Ire｜愛爾蘭人 irgend｜隨便、任一 irisch｜愛爾蘭的 Irland｜愛爾蘭 Irre｜迷途 irre｜瘋狂的 irren｜弄錯、迷路
Irrer｜瘋子 Islam｜伊斯蘭教 islamisch｜伊斯蘭的 Isolation｜隔離 isolieren｜隔離 Israel｜以色列 israelisch｜以色列的 Italien｜義大利
ja｜是 Jacht｜遊艇 Jacke｜夾克 Jagd｜打獵 jagen｜打獵、追 Jahrhundert｜世紀 jährig｜…歲的 jährlich｜每年的 Jammer｜悲慘 jammern｜哀嘆
Japan｜日本 je｜每、曾經 jeder｜每個 jemand｜某人 jene｜那些 Jet｜噴射機 Job｜工作 Jobcenter｜就業服務中心 Johannes｜約翰（人名）
Jordan｜約旦河 Journalistin｜女記者 Jubel｜歡呼 Jubiläum｜週年紀念 Jude｜猶太人 Jugend｜青少年 jung｜年輕的 Jünger｜門徒
Jungfer｜未婚女子 Junggeselle｜單身漢 Junior｜初階、小 Jurist｜法律人 Justiz｜司法 Justizminister｜司法部長
Justizministerium｜司法部 Juwel｜珠寶 Kabel｜電線 kabeln｜拍電報 Kabine｜客艙 Kabinett｜內閣 kacken｜拉屎（粗） Kaiser｜皇帝
Kalb｜小牛 Kalender｜日曆 kalibrieren｜校準 kalkulieren｜計算 kalt｜冷的 Kälte｜寒冷 Kamera｜相機 Kamerad｜夥伴 Kamikaze｜自殺攻擊
kämmen｜梳頭 Kammer｜小房間 Kampagne｜宣傳活動 Kampf｜戰鬥 kämpfen｜戰鬥 Kämpfer｜戰士 Kampfjet｜戰鬥機 Kampfpanzer｜主戰車
Kanada｜加拿大 Kanal｜頻道、運河 Kandidat｜候選人 Kandidatin｜女候選人 Kandidatur｜參選 Kanne｜壺 Kanone｜大砲 Kantine｜員工餐廳
Kanzel｜講道壇 Kanzlei｜事務所 Kapazität｜容量、產能 Kapital｜資本 Kapitalmarkt｜資本市場 Kapsel｜膠囊、艙 kaputt｜壞掉的
Karfreitag｜耶穌受難日 Karibik｜加勒比海 Karl｜卡爾（人名） Karneval｜狂歡節 Karosserie｜車身 Karriere｜職涯 Karte｜卡片、票
Kartell｜卡特爾 Kartoffel｜馬鈴薯 Käse｜起司 Kasse｜收銀台 kassieren｜收錢 Kasten｜箱子 Katalog｜目錄 Katastrophe｜災難
Katastrophenschutz｜災害防護 Kater｜公貓；宿醉 Katz｜貓 Katze｜貓 kauen｜嚼 Käufer｜買家 Kauffrau｜女商務人員 Kaufmann｜商務人員
Kehle｜喉嚨 Kehr｜轉回 kein｜沒有 keines｜沒有一個 Keks｜餅乾 Keller｜地下室 Kenner｜行家 Kennzeichen｜標記、車牌 Kennzeichnung｜標示
Kerl｜傢伙 Kern｜核心 Kerze｜蠟燭 Kessel｜鍋爐 Ketzer｜異端 kicken｜踢 kiesen｜選擇（古） Kiew｜基輔 kiffen｜抽大麻 killen｜殺
Kilometer｜公里 Kind｜小孩 Kindergeld｜兒童津貼 Kino｜電影院 kippen｜傾倒 Kirche｜教堂 Kissen｜枕頭、墊子 Kissingen｜基辛根（地名）
Kiste｜箱子 Kita｜托兒所 Kitsch｜俗氣的東西 Kitt｜油灰、黏著劑 Kitzel｜癢、刺激 Kläger｜原告 Klang｜聲響 Klappe｜蓋子 klappen｜翻、拍合
klappern｜喀噠響 Klaps｜輕拍 klären｜使清楚 Klasse｜班級、等級 Klassik｜古典音樂 Klatsch｜八卦 klatschen｜鼓掌；八卦 Klausel｜條款
Klausur｜閉門會議、筆試 Klavier｜鋼琴 kleben｜黏 Kleber｜膠水 Kleid｜洋裝、衣服 kleiden｜穿衣 Kleider｜衣服 Kleidung｜衣物 klein｜小的
klemmen｜夾 Klempner｜水管工 Klient｜客戶 Klinge｜刀刃 Klingel｜門鈴 klingen｜聽起來、響 Klinik｜診所 klinisch｜臨床的 Klo｜廁所
klopfen｜敲 Kloster｜修道院 Klub｜俱樂部 klug｜聰明的 knacken｜喀嚓打開 Knall｜砰的一聲 knallen｜砰地響 knapp｜短缺的 Knappheit｜短缺
Knecht｜僕人 Kneipe｜小酒館 knicken｜折 Knie｜膝蓋 Knochen｜骨頭 Knopf｜鈕扣 Knoten｜結 Koch｜廚師 Koffer｜行李箱 Kohl｜甘藍菜
Kohle｜煤 Kohlekraftwerk｜燃煤電廠 Kohlendioxid｜二氧化碳 Kokos｜椰子 kollateral｜附帶的 Kollegin｜女同事 Köln｜科隆
kolonial｜殖民的 Kolonie｜殖民地 Kolonne｜車隊、縱隊 Komfort｜舒適 Komiker｜喜劇演員 Komitee｜委員會 Kommandeur｜指揮官
kommandieren｜指揮 Kommandite｜有限合夥 Kommando｜指揮 kommend｜即將到來的 Kommentar｜評論 Kommissar｜專員 Kommissariat｜專員公署
Kommission｜委員會 kommunal｜地方自治的 Kommune｜地方政府 Kommunikation｜溝通 Kommunist｜共產主義者 kompetent｜能幹的
komplett｜完整的 Komplex｜綜合體 komplex｜複雜的 Komponente｜零件 komponieren｜作曲 Kompromiss｜妥協 Konflikt｜衝突
konform｜符合的 Kongress｜國會、大會 König｜國王 Konrad｜康拉德（人名） konservativ｜保守的 Konserve｜罐頭 Konstruktion｜設計、結構
Konsul｜領事 Konsultation｜諮詢 Konsumgut｜消費品 Kontakt｜聯絡 Kontingent｜配額 Konto｜帳戶 Kontrakt｜合約 Kontrast｜對比
Kontrolle｜控制、檢查 Kontrolleur｜稽查員 Konvention｜公約 Konvoi｜車隊 Konzept｜構想 Konzern｜大型企業集團 Konzert｜音樂會
Kooperation｜合作 Koordination｜協調 koordinieren｜協調 Koordinierung｜協調 Kopf｜頭 Kopftuch｜頭巾 Kopie｜影本
koppeln｜連結 Koralle｜珊瑚 Korb｜籃子 Korea｜韓國 koreanisch｜韓國的 Korn｜穀物、顆粒 Körper｜身體 Körperschaft｜法人團體
Korrektur｜修正 Korrespondent｜特派記者 Korrespondentin｜女特派記者 korrespondieren｜通信、對應 Korridor｜走廊 Korruption｜貪腐
Kosmetik｜美容保養 Kosovo｜科索沃 Kost｜食物 kosten｜花費；品嚐 Kraftfahrzeug｜機動車輛 kräftig｜強力的 Kraftstoff｜燃料
Kraftwagen｜汽車 Kraftwerk｜發電廠 Kram｜雜物 Krampf｜抽筋 Kran｜起重機 Krankenkasse｜健保機構 Krankenpflege｜護理
Krankenpfleger｜護理師 Krankenschwester｜女護理師 Kranker｜病人 krankschreiben｜開病假單 kratzen｜抓、刮 Kraut｜草藥、菜
Krawall｜騷亂 Krebs｜癌症；蟹 Kredit｜貸款 kreieren｜創造 Kreis｜圈、縣 kreisen｜繞圈 Kreislauf｜循環 Kreml｜克里姆林宮 Kreuz｜十字
Kreuzfahrt｜郵輪旅遊 kriechen｜爬 Krieg｜戰爭 Kriegsverbrecher｜戰犯 kriminal｜犯罪的 Kriminalität｜犯罪 Krise｜危機
Kritiker｜批評者 Krone｜王冠 krönen｜加冕 Kröte｜蟾蜍 Krug｜壺 Küche｜廚房 Kuchen｜蛋糕 Kugel｜球、子彈 kühl｜涼的 kühlen｜冷卻
kühn｜大膽的 Kult｜崇拜 Kultusminister｜文教部長 Kummer｜憂愁 Kumpe｜夥伴 Kunde｜客戶 kunden｜告知 Kundendienst｜客服
Kundenservice｜客服 Kundgebung｜集會 kündigen｜通知、解約 Kündigung｜解約、解僱 Kundin｜女客戶 Kunst｜藝術 Künstler｜藝術家
Kunststoff｜塑膠 Kupfer｜銅 kuppeln｜連接 Kur｜療養 Kür｜選擇 Kurde｜庫德族人 kurdisch｜庫德族的 küren｜選出 Kurier｜快遞員
Kurs｜匯率、課程 Kurve｜彎道 Kürzung｜削減 Kuss｜吻 küssen｜親吻 Küste｜海岸 Kutsche｜馬車 Label｜標籤 Labor｜實驗室
Laboratorium｜實驗室 lachen｜笑 Lack｜漆 lackieren｜噴漆 Lade｜抽屜 Laden｜商店 Ladung｜貨物、充電量 Lady｜淑女 Lage｜情勢、位置
Lager｜倉庫、營 lagern｜存放、紮營 Lampe｜燈 Land｜國家、邦、土地 landen｜降落、登陸 Landtag｜邦議會 Landtagswahl｜邦議會選舉
Landung｜降落、登陸 Landwirtschaft｜農業 lang｜長的 lange｜長久 langen｜伸到、夠到 Langstrecke｜長途 langweilen｜使無聊 Lappen｜抹布
Lärm｜噪音 Larve｜幼蟲；面具 Laser｜雷射 lässig｜隨意的 Laster｜卡車 Latein｜拉丁文 lateral｜側面的 Laub｜樹葉 Lauf｜跑、過程
laufend｜進行中的 Läufer｜跑者 läufig｜跑動的 Laufzeit｜期限 Laune｜心情 Laus｜蝨子 lauschen｜傾聽 Laut｜聲音 laut｜大聲的 Läuten｜鐘聲
läuten｜敲鐘 Lawine｜雪崩 lebend｜活著的 Lebensmittel｜食品 Lebensversicherung｜人壽保險 leck｜漏的 lecken｜舔 leer｜空的
legalisieren｜合法化 Legende｜傳說 Leger｜放置者 Lehre｜學說、學徒訓練 Leib｜身體 Leiche｜屍體 leicht｜輕的、容易的 Leichtsinn｜輕率
Leid｜痛苦 leid｜痛苦的 Leiden｜痛苦 leiden｜受苦 leidig｜煩人的 Leine｜繩子 Leipzig｜萊比錫 Leiter｜主管 Leiterin｜女主管
Leitung｜管線、領導 Lena｜蓮娜（人名） lenken｜操控方向 Leon｜里昂（人名） Leopard｜豹（戰車） Lette｜拉脫維亞人 letzen｜傷害（古） leuchten｜發光
leugnen｜否認 Leugner｜否認者 Leute｜人們 Leutnant｜少尉 Level｜等級 liberal｜自由派的 Licht｜光 licht｜明亮的 Lid｜眼皮 lieb｜親愛的
Liebe｜愛 lieben｜愛 liebhaben｜喜愛 Lieferant｜供應商 Lieferung｜交貨、供應 liegend｜躺著的、位於…的 Liegenschaft｜不動產
Liga｜聯賽、聯盟 Like｜按讚 Limit｜限額 lind｜溫和的 Linie｜線 Link｜連結 link｜左邊的 links｜左邊 Lippe｜嘴唇 liquid｜有流動資金的
Liquidität｜流動資金 List｜計謀 Liste｜名單 Lithium｜鋰 live｜現場直播 Lizenz｜執照 Lob｜稱讚 Lobby｜遊說團體 loben｜稱讚 Loch｜洞
Löcher｜洞 löcher｜洞 Lockdown｜封城 locken｜引誘 Löffel｜湯匙 Log｜日誌 Loge｜包廂 Logistik｜物流 Logistiker｜物流人員
Lohnerhöhung｜加薪 Lok｜火車頭 lokal｜地方的 London｜倫敦 Lord｜勳爵 Los｜籤、命運 los｜脫離 löschen｜熄滅、刪除 Lot｜鉛垂 Lücke｜空隙
Ludwig｜路德維希（人名） Luft｜空氣 Luftabwehr｜防空 lüften｜通風 Luftfahrt｜航空 Lufthansa｜漢莎航空 Lufthoheit｜領空權
Luftraum｜領空 Lüftung｜通風 Luftwaffe｜空軍 Lüge｜謊言 lügen｜說謊 Lunch｜午餐 Lunge｜肺 Lust｜興致 lutschen｜吸吮 Luxus｜奢侈
Macher｜實行者 Macht｜權力 Mädchen｜女孩 Mafia｜黑手黨 Magazin｜雜誌 Magen｜胃 Magie｜魔法 Magistrat｜市政府 Magnet｜磁鐵
Mäher｜割草機 Mahl｜一餐 mählich｜慢慢的 Main｜美因河 Makel｜瑕疵 Makler｜仲介 Mal｜次 mal｜次、倍 Maler｜畫家、油漆工 Mammut｜長毛象、超大型
Management｜管理 Manager｜經理人 Managerin｜女經理人 manch｜有些 Mandat｜授權、席次 Mangellage｜短缺狀態 Manipulation｜操縱
Mann｜男人 Manöver｜演習 Mantel｜大衣 Marathon｜馬拉松 Märchen｜童話 Marder｜貂（步兵戰車） Marge｜利潤率 Marie｜瑪麗（人名） Marine｜海軍
Mark｜馬克；骨髓 Marke｜品牌、標記 Marketing｜行銷 markieren｜標記 Markt｜市場 Marktführer｜市場龍頭 Marschall｜元帥 Maschine｜機器
Maschinenbau｜機械工程 Maße｜尺寸 maßen｜程度 mäßig｜…方面的、適度的 Maske｜面具 Maskotte｜吉祥物 Massaker｜屠殺 Masse｜大量、群眾
Massel｜好運 massieren｜按摩 massiv｜大規模的 Mast｜桅杆、電塔 Master｜碩士 Material｜材料 Mathematik｜數學 Matte｜墊子 Mauer｜牆
mauern｜砌牆 Maul｜（動物的）嘴 Maus｜老鼠 Maut｜道路通行費 Max｜馬克斯（人名） maximal｜最大的 Maximilian｜馬克西米利安（人名） Mechanik｜機械學
Mechaniker｜技工 Mechatroniker｜機電技師 Medikament｜藥物 Medium｜媒體 Medizin｜醫學、藥 Mediziner｜醫師 medizinisch｜醫療的
Meer｜海 Megawatt｜百萬瓦 Mehrwertsteuer｜增值稅 Meier｜邁爾（姓）；…的傢伙 Meile｜英里 Meiler｜（核）反應爐 meiner｜我的 Meinung｜意見
meist｜最多的 meisten｜大多數的 Meister｜大師、師傅 Melancholie｜憂鬱 Meldung｜通報、消息 Melone｜瓜 Menge｜數量、人群 Mensch｜人
Menschen｜人 menschen｜人 Menschenrecht｜人權 Messe｜展覽 Meta｜Meta（公司） Metall｜金屬 Meter｜公尺 Methode｜方法
Metropole｜大都市 metzeln｜屠殺 Metzger｜肉販 miau｜喵 mies｜差勁的 Miete｜租金 Mieter｜房客 Migrant｜移民 Migration｜移民
Milch｜牛奶 Milieu｜圈子 Militär｜軍隊 militärisch｜軍事的 Miliz｜民兵 Milliardär｜億萬富翁 Milliarde｜十億 Million｜百萬
Minderung｜減少 mindest｜最少的 Mindestlohn｜最低工資 Mine｜礦坑；地雷 Mineral｜礦物 Mineralöl｜石油 minimal｜最小的 Minister｜部長
Ministerin｜女部長 Ministerium｜（政府）部 Ministerpräsident｜邦總理、總理 Minus｜減少、負 Minute｜分鐘 Missbrauch｜濫用
missen｜缺少 misshandeln｜虐待 Mission｜任務 Misstrauen｜不信任 mit｜和…一起 Mitarbeit｜合作 Mitarbeiter｜員工 Mitglied｜成員
Mitgliedsstaat｜會員國 Mitgliedstaat｜會員國 Mittag｜中午 Mitte｜中間 Mittelmeer｜地中海 Mittwoch｜星期三 Möbel｜家具
mobil｜可移動的 Mobilfunk｜行動通訊 mobilisieren｜動員 Mobilität｜移動、交通 Mode｜時尚 Model｜模特兒 Modell｜模式、型號
Moderator｜主持人 modern｜現代的 Modernisierung｜現代化 Modul｜模組 Modus｜模式 mögen｜喜歡 Monat｜月 Mond｜月亮 Monitor｜監視、螢幕
Monopol｜獨占 Montag｜星期一 Montage｜裝配 Monteur｜裝配技工 Moor｜濕地 Moral｜道德 Moratorium｜暫停、延期 Mord｜謀殺 Morgen｜早晨
morgen｜明天 Moschee｜清真寺 Moskau｜莫斯科 Motiv｜動機、主題 motivieren｜激勵 Motor｜引擎 muh｜哞 Mühle｜磨坊 Müll｜垃圾 Müller｜磨坊主
Mumme｜面具 München｜慕尼黑 Mund｜嘴 Munition｜彈藥 munter｜有精神的 Münze｜硬幣 murren｜抱怨 Mus｜泥（食物） Muskel｜肌肉
Muster｜模式、樣本 Mutation｜突變 muten｜期待 mutmaßen｜推測 Mutterkonzern｜母公司 Mystik｜神秘主義 Mythos｜神話 na｜嘿 Nabel｜肚臍
Nachfolge｜繼任 Nachlass｜遺產 nachlässig｜隨便的 Nachmittag｜下午 Nachricht｜消息 Nachrichten｜新聞
Nachrichtendienst｜情報機關 nachrüsten｜加裝 Nachschub｜補給 nächst｜下一個 Nächsten｜鄰人 Nacht｜夜晚 Nachtrag｜追加
Nachtwache｜夜班看護 nachverfolgen｜追蹤 Nachweis｜證明 Nachwuchs｜新生代 nachzahlen｜補繳 Nachzug｜隨後遷入 Nacken｜後頸
nackt｜裸的 Nagel｜釘子；指甲 nagen｜啃 Nähe｜附近 nähen｜縫 nähern｜接近 Nahme｜拿、取 nähren｜餵養 Nahrung｜食物
Nahrungsmittel｜食物 Nahverkehr｜短程交通 Name｜名字 Namen｜名字 Narr｜傻瓜 Nase｜鼻子 national｜國家的 Naturschutz｜自然保育
Nazi｜納粹 Neandertal｜尼安德塔（河谷） Nebel｜霧 neben｜在…旁邊 Nebenkosten｜附加費用 Negativ｜負面 Neger｜黑人（冒犯語） Nehmer｜接受者
neigen｜傾斜、傾向 Neigung｜傾向 nennen｜稱呼 Neonazi｜新納粹 Nerv｜神經 Nerven｜神經 nerven｜使人煩 Nest｜巢 netto｜淨 Netz｜網
Netzwerk｜網絡 neu｜新的 Neubau｜新建 Neuinfektion｜新增感染 Neujahr｜新年 Neun｜九 neun｜九 Neurologie｜神經醫學 neutral｜中立的
Neutralität｜中立 nicht｜不 nichts｜什麼都沒有 Nicker｜打盹 nie｜從不 nieder｜低下 Niederlande｜荷蘭 niederlassen｜定居、開業
Niedersachsen｜下薩克森 niedrig｜低的 Niere｜腎 nießen｜享用（古） nimmer｜再也不 Nische｜利基 Niveau｜水準 Nobel｜諾貝爾 nobel｜高貴的
Nobelpreis｜諾貝爾獎 Nobelpreisträger｜諾貝爾獎得主 noch｜還 nominieren｜提名 Nord｜北 Norden｜北方 Nordirland｜北愛爾蘭
Nordost｜東北 Nordsee｜北海 Nordwest｜西北 Norm｜規範 Normal｜標準 normal｜正常的 Notar｜公證人 Note｜紙鈔、分數 Notenbank｜央行
Notfall｜緊急情況 Nothilfe｜緊急援助 Notiz｜筆記 Notlage｜困境 Notruf｜緊急電話 Nudel｜麵條 nuklear｜核子的 Null｜零 Nummer｜號碼
Nuss｜堅果 Nutzen｜用處 nutzen｜使用 Nutzer｜使用者 Nutzfahrzeug｜商用車 Nutzung｜使用 ob｜是否 Obdach｜住處 oben｜在上面 ober｜上面的
Oberbürgermeister｜大市長 Oberfläche｜表面 Obergrenze｜上限 Oberhaupt｜首腦 Oberleitung｜架空電線 Oberst｜上校 Objekt｜物件
Obst｜水果 Ochs｜公牛 Ochse｜公牛 offensiv｜進攻的 Offensive｜攻勢 öffentlich｜公開的、公共的 Office｜辦公室 offiziell｜正式的
Offizier｜軍官 Öffner｜開…的工具 Öffnung｜開放 öfter｜較常 Ohr｜耳朵 Ökonom｜經濟學家 Ökostrom｜綠電 Oktan｜辛烷 Öl｜油 Olympia｜奧運
Onkel｜叔叔 online｜線上 Oper｜歌劇 Operation｜手術 Oppenheim｜奧本海姆（地名） Opposition｜反對黨 Optik｜光學 Optimierung｜最佳化
Option｜選項 Orange｜柳橙 orange｜橘色的 Orden｜勳章 ordentlich｜整齊的 Ordnung｜秩序 Organ｜機關、器官 Organisation｜組織
orientiert｜以…為導向的 Orientierung｜方向 orthodox｜東正教的、正統的 Oskar｜奧斯卡（人名） Ost｜東 Osten｜東方 Ostern｜復活節
Österreich｜奧地利 Ostsee｜波羅的海 Oxid｜氧化物 Paar｜一對 paar｜一對 Pädagoge｜教育工作者 Paket｜方案、包裹 Pakt｜協定 Palast｜宮殿
Palästinenser｜巴勒斯坦人 Pandemie｜大流行病 Panik｜恐慌 Panne｜故障 Panzer｜坦克、裝甲 Papier｜紙 Papst｜教宗 Parade｜閱兵
parallel｜平行的 Paris｜巴黎 Park｜公園 parken｜停車 Parlamentarier｜國會議員 Partei｜政黨 Parteichef｜黨主席 parteilich｜黨派的
Parteitag｜黨代表大會 Partie｜場次、部分 Partnerschaft｜夥伴關係 Party｜派對 Passagier｜乘客 passen｜合適 Pasta｜膏、義大利麵
Pastor｜牧師 Pate｜教父 Patriot｜愛國者 Patrone｜子彈、墨水匣 Paul｜保羅（人名） pauschal｜統一計價的 Pauschale｜定額補助 Pause｜休息
Pazifik｜太平洋 Pech｜倒楣；瀝青 Pegel｜水位 peilen｜測定方位 Pein｜痛苦 Peking｜北京 Pelz｜毛皮 pendeln｜通勤、擺動 Pendler｜通勤者
pennen｜睡（口） Pension｜退休金；民宿 Pentagon｜五角大廈 Periode｜時期 Person｜人 Personal｜人員 Personaldienstleister｜人力派遣公司
Persönlichkeit｜人格、名人 Perspektive｜觀點、前景 pervers｜變態的 Pestizid｜農藥 Peter｜彼得（人名） Pfalz｜普法爾茲 Pfand｜押金
Pfanne｜平底鍋 Pfarrer｜牧師 Pfeffer｜胡椒 pfeifen｜吹口哨 Pfeiler｜支柱 Pferd｜馬 Pfiff｜哨聲 Pfingsten｜五旬節 Pflanze｜植物
pflanzen｜種植 Pflege｜照護 Pflegeheim｜安養院 Pfleger｜看護 pflichtig｜有義務的 Phänomen｜現象 Pharma｜製藥 Phase｜階段
Photovoltaik｜太陽能光電 Physik｜物理 Physiotherapie｜物理治療 Pille｜藥丸 Pilot｜飛行員 Pilz｜蘑菇 Pinsel｜畫筆 Pionier｜先驅
Pipeline｜管線 Pirat｜海盜 Pisse｜尿（粗） plagen｜折磨 Plakat｜海報 plan｜平的 planen｜計畫 Planung｜規劃 Plastik｜塑膠；雕塑
platschen｜啪嗒濺水 platt｜扁平的 Platte｜板、唱片 Plattform｜平台 platzen｜爆裂 plaudern｜聊天 Pleite｜破產 pleite｜破產的
Plus｜增加、正 plus｜加 Pocken｜天花 Podcast｜播客節目 Poker｜撲克 Pol｜極點 polar｜極地的 Polen｜波蘭 Polier｜工地領班 Politiker｜政治人物
Politikerin｜女政治人物 Politikwissenschaftler｜政治學者 Polizei｜警察 polnisch｜波蘭的 poltern｜砰砰作響 Pool｜共用池 Pop｜流行
populistisch｜民粹的 Portal｜入口網站 Portfolio｜投資組合 Portugiese｜葡萄牙人 Position｜立場、位置 positionieren｜定位 Post｜郵政
Posten｜職位、崗位 Potenzial｜潛力 Power｜力量（英） Pracht｜華麗 prägen｜壓印 Praktik｜做法 prallen｜撞上 Prämie｜獎金、保費
präsentieren｜展示 Präsenz｜在場 Präsidentin｜女總統、女主席 Präsidentschaft｜總統職位 Präsidium｜主席團 Prävention｜預防
Praxis｜實務、診所 Präzision｜精準 predigen｜講道 Preis｜價格 Preisbremse｜價格限制 Preisdeckel｜價格上限 Preise｜價格
prellen｜撞傷；詐騙 Premier｜總理 premier｜首要的 Premierminister｜總理、首相 Presse｜新聞界；壓機 Pressekonferenz｜記者會
pressen｜壓 Prestige｜聲望 primär｜首要的 Prinz｜王子 Prinzess｜公主 Prinzip｜原則 privat｜私人的 Privileg｜特權 pro｜每、支持
probieren｜試 problematisch｜有問題的 Produkt｜產品 produktiv｜有生產力的 Produzent｜生產者 professionell｜專業的
Professor｜教授 Profi｜職業選手、專業人士 Profil｜形象、簡介 Profit｜利潤 Prognose｜預測 Programm｜節目、程式 programmieren｜寫程式
Programmierer｜程式設計師 Projekt｜計畫 Propaganda｜宣傳 prophezeien｜預言 Proportion｜比例 proportional｜成比例的
Protein｜蛋白質 protestieren｜抗議 Protokoll｜紀錄、議定書 Protz｜炫耀的人 Provinz｜省 Prozent｜百分比 Prozess｜審判、過程
Prüfung｜審查、考試 Prügel｜毆打、棍子 Psyche｜心理 Psychiater｜精神科醫師 Psychiatrie｜精神科 Psycho｜心理 Publikum｜觀眾 Puder｜粉
Pulver｜粉末 Pumpe｜幫浦 pumpen｜抽（水） Punkt｜點 Puppe｜娃娃 pusten｜吹氣 putzen｜清潔 Quadrat｜平方 Qual｜折磨
Qualifikation｜資格 qualifizieren｜使有資格 Quarantäne｜隔離檢疫 Quartal｜季度 Quartier｜住處 Quelle｜來源 quetschen｜擠壓
Quote｜比率、配額 Rabatt｜折扣 Rache｜報復 Rad｜輪子 Radar｜雷達 radieren｜擦掉 radikal｜激進的 Radikaler｜激進分子
radikalisieren｜激進化 Radio｜收音機 radioaktiv｜放射性的 Raffinerie｜煉油廠 ragen｜聳立 Rahmen｜框架 Rakete｜火箭、飛彈
Raketenabwehr｜飛彈防禦 Raketenwerfer｜火箭發射器 Rally｜漲勢 Ramme｜打樁機 Rampe｜斜坡 ran｜靠近 Rand｜邊緣 Rang｜等級 Rapper｜饒舌歌手
raschen｜快速 Rasen｜草坪 rasen｜狂奔 rasieren｜刮鬍子 Rasse｜種族、品種 Rast｜休息 Rat｜委員會、建議 Rate｜比率、分期款
ratifizieren｜批准（條約） Ratte｜老鼠 Raub｜搶劫 rauben｜搶 Rauch｜煙 rauchen｜抽菸 rauf｜上去 Raumfahrt｜太空飛行 raus｜出去
Rausch｜醉、陶醉 Rave｜銳舞派對 Razzia｜突襲搜查 reagieren｜反應 Reaktor｜反應爐 real｜真實的 Rebell｜叛軍 Rechenschaft｜交代、說明
Recherche｜調查研究 Rechner｜計算機 recht｜正確的、右邊的 rechts｜右邊 Rechtsanwalt｜律師 Rechtslage｜法律狀況 rechtswidrig｜違法的
recken｜伸展 Recycling｜回收 Redakteur｜編輯 Redaktion｜編輯部 Rede｜演說 Reduktion｜減少 reduzieren｜減少 Reede｜錨地
Reederei｜航運公司 Referat｜報告、科室 Referendum｜公投 Referent｜報告人、專員 Referenz｜參考 Reform｜改革 Regal｜架子 regeln｜規範
Regen｜雨 Regenwald｜雨林 Regierung｜政府 Regierungschef｜政府首長 Regierungschefin｜女政府首長 Regierungssprecher｜政府發言人
Regime｜政權 Regiment｜團（軍隊） Region｜地區 regional｜地區的 Register｜登記簿 registrieren｜登記 regulieren｜調節、管制
Regulierung｜管制 Reha｜復健 Reibung｜摩擦 Reich｜帝國 reich｜富有的 reicher｜更豐富的 reif｜成熟的 Reifen｜輪胎 reifen｜成熟
Reihe｜排、系列 rein｜純的 Reiniger｜清潔劑 Reinigung｜清潔 Reise｜旅行 Reisender｜旅客 reiten｜騎馬 Reiter｜騎士 Rekord｜紀錄
Rekorder｜錄音機 rekrutieren｜招募 Rektor｜校長 relevant｜重要的 Religion｜宗教 religiös｜宗教的 Rendite｜收益率 renken｜扭
Rennen｜賽跑 rennen｜跑 Reparation｜賠款 Report｜報告 Reporter｜記者 Repräsentantenhaus｜眾議院 repräsentieren｜代表
Republik｜共和國 Republikaner｜共和黨人 Reserve｜儲備 Residenz｜居所、官邸 Resolution｜決議 Respekt｜尊重 Ressort｜主管部門
Ressource｜資源 Rest｜剩餘 Restriktion｜限制 Retter｜救援者 Rettung｜救援 reuen｜使後悔 Revanche｜復仇 Revier｜轄區
Revolution｜革命 Rezept｜食譜、處方 Rezession｜經濟衰退 Rhein｜萊茵河 Rheinland｜萊茵蘭 Rhythmus｜節奏 Richter｜法官
Richterin｜女法官 richtig｜正確的 Richtlinie｜準則、指令 Richtung｜方向 riechen｜聞 Riese｜巨人 Rind｜牛 Ring｜戒指、環
ringen｜摔角、搏鬥 rinnen｜流 Risiko｜風險 Risikogebiet｜高風險地區 Riss｜裂縫 Ritter｜騎士 Rivale｜對手 roboten｜做苦工
Roboter｜機器人 Rock｜裙子、外衣 Rohöl｜原油 Rohr｜管子 Rohrleitung｜管路 rollen｜滾 Rom｜羅馬 Romantik｜浪漫 Röntgen｜X光
röntgen｜照X光 Rose｜玫瑰 Ross｜馬 Rost｜鏽 rotten｜腐爛 Rottweil｜羅特韋爾（地名） Rotz｜鼻涕 Route｜路線 Ruck｜猛然一拉 Rücken｜背
rücken｜移動、挪 Rückkauf｜買回 Rückkehrer｜返回者 Rückstand｜落後、殘留 Ruf｜名聲、呼叫 Ruhe｜安靜、休息 ruhen｜休息 rühmen｜讚揚
Ruhr｜魯爾河 rühren｜攪動 Ruin｜毀滅 rumpeln｜隆隆作響 rund｜圓的 Runde｜回合、一輪 Rundfunk｜廣播 runter｜下去 Russe｜俄國人
russisch｜俄羅斯的 Russland｜俄羅斯 Rüstung｜軍備 rutschen｜滑 Saal｜大廳 Saar｜薩爾 Saat｜種子 Sabotage｜蓄意破壞 sabotieren｜破壞
Sachbearbeiter｜承辦人員 Sachbearbeitung｜承辦業務 Sachse｜薩克森人 Sachsen｜薩克森 sächsisch｜薩克森的
Sachverständige｜專家、鑑定人 Sack｜袋子 Saft｜果汁 Sage｜傳說 Säge｜鋸子 Sahne｜鮮奶油 Saison｜季節 Salat｜沙拉 Salbe｜藥膏
Salicylsäure｜水楊酸 Salon｜沙龍 Samen｜種子 sammeln｜收集 Sammlung｜收集 Samstag｜星期六 Sand｜沙 sanft｜溫柔的 Sang｜歌唱
sanieren｜整修、重整 Sanierung｜整修、重整 sanitär｜衛浴的 Sanität｜醫護 Sanitäter｜救護員 Sanktion｜制裁 Satellit｜衛星 Sattel｜馬鞍
Satz｜率、句子 Sau｜母豬 sauber｜乾淨的 sauer｜酸的 saufen｜喝（粗） saugen｜吸 säugen｜哺乳 Sauger｜吸…的東西 Säule｜柱子 säumen｜拖延
scannen｜掃描 Schäbe｜疥癬（古） Schach｜西洋棋 Schachtel｜盒子 Schädel｜頭骨 Schadenersatz｜損害賠償 Schadensersatz｜損害賠償
schädlich｜有害的 Schädling｜害蟲 Schadstoff｜污染物 Schaf｜綿羊 Schall｜聲音 Schalte｜連線 Schaltung｜電路 Scham｜羞恥
Schande｜恥辱 schärfen｜加強、磨利 Schatten｜陰影 schatten｜投下陰影 Schatz｜寶物 Schau｜節目、展示 Schaukel｜鞦韆 Schaum｜泡沫
Scheibe｜片、圓盤 Scheidung｜離婚 Schein｜光；證件 Scheiß｜屎、爛東西（粗） scheiß｜爛（粗） Scheiße｜屎（粗） scheißen｜拉屎（粗）
Scheit｜木柴 Schelle｜鈴；銬環 Schenkel｜大腿 schenken｜贈送 scheu｜害羞的、怕生的 Scheuche｜嚇走…的東西 scheuchen｜嚇走
Schicht｜輪班、層 Schicksal｜命運 schief｜斜的 Schiene｜軌道 Schiff｜船 Schifffahrt｜航運 Schild｜牌子、盾 Schirm｜傘、屏
Schlacht｜戰役 schlachten｜宰殺 Schlaf｜睡眠 schlafen｜睡 Schlag｜打擊 schlagbar｜可以打敗的 schlampen｜馬虎做事 Schlange｜蛇；隊伍
schlapp｜無力的 schlau｜聰明的 Schlauch｜軟管 schleichen｜悄悄走 Schleier｜面紗 Schleife｜蝴蝶結 schleifen｜磨；拖 Schleim｜黏液
schleimen｜黏液；奉承 schleppen｜拖 schleudern｜甩 Schleuse｜水閘 schlicht｜簡樸的 Schließung｜關閉 schlimm｜糟糕的
schlingen｜纏繞 schlitzen｜劃開 Schlosser｜鉗工 schlucken｜吞 Schlumpf｜藍色小精靈 Schluss｜結束 schlussfolgern｜推論
schmeicheln｜奉承 schmeichen｜討好 schmeißen｜丟 Schmelze｜融化 Schmetterling｜蝴蝶 schmettern｜用力摔 Schmiere｜油污
Schminke｜化妝品 Schmuck｜首飾 Schmuggel｜走私 schmuggeln｜走私 Schmutz｜污垢 schmutzen｜弄髒 schnallen｜扣上 schnaufen｜喘氣
Schnee｜雪 Schneider｜裁縫 schnell｜快的 schnellsten｜最快的 Schnitt｜切口、平均 Schnitz｜切片 schnitzen｜雕刻 Schnuppe｜燭花
Schnur｜繩子 schnüren｜綁 schnurren｜（貓）呼嚕 Schock｜震驚 Schoko｜巧克力 schön｜美的 schonen｜愛惜 schonend｜溫和的 Schopf｜頭髮
schöpfen｜舀、汲取 Schornstein｜煙囪 Schoß｜大腿上、懷裡 schräg｜斜的 Schrank｜櫃子 schränken｜交叉（限制） Schraube｜螺絲
schrauben｜轉螺絲 Schrei｜喊叫 schreien｜喊叫 Schriftsteller｜作家 Schritt｜步伐 Schrot｜霰彈、粗粒 Schrott｜廢鐵 Schub｜推力
schüchtern｜害羞的 Schuh｜鞋 schulden｜欠 Schuldner｜債務人 Schule｜學校 Schüler｜學生 Schuss｜射擊 Schusswaffe｜槍枝
schütten｜倒、灑 schüttern｜震動 Schütze｜射手 Schützer｜保護者 Schutzmaske｜口罩 Schutzmaßnahme｜防護措施 Schutzschirm｜保護傘
schwach｜弱的 Schwäche｜弱點 Schwader｜一排割下的草；隊 Schwager｜姐夫、妹夫、大舅子 schwanger｜懷孕的 Schwangerschaft｜懷孕
schwanken｜波動 Schwankung｜波動 Schwanz｜尾巴 Schwarm｜群 schwärmen｜成群；迷戀 schwarz｜黑的 schwatzen｜閒聊 schwätzen｜閒聊
Schwede｜瑞典人 Schweden｜瑞典 Schwein｜豬 Schweine｜豬 schweißen｜焊接 Schweiz｜瑞士 Schwelle｜門檻 schwellen｜腫脹
schwer｜重的、難的 Schwerpunkt｜重點 Schwester｜姐妹 schwimmen｜游泳 schwindeln｜頭暈；騙人 schwitzen｜流汗 schwören｜發誓
Scooter｜滑板車 sechs｜六 See｜湖；海 Seele｜靈魂 Seenot｜海難 Segen｜祝福 Segment｜區段 segnen｜祝福 Seide｜絲 Seife｜肥皂 Seil｜繩索
Sein｜存在 sein｜是；存在 seit｜自從 Sekretär｜秘書 Sekretariat｜秘書處 Sekte｜教派 Sektor｜部門、領域 sekundär｜次要的 selbe｜同一個
Selbst｜自我 selbst｜自己、本身 selig｜極幸福的 seltsam｜奇怪的 Semester｜學期 Semitismus｜（反）猶 Senat｜參議院 Senator｜參議員
Senatorin｜女參議員 senden｜寄送、播送 Sender｜電視台 Sendung｜節目 Senior｜年長者、資深 Senkel｜繩帶 senken｜降低 Senkung｜降低
Sensor｜感測器 Separatist｜分離主義者 serbisch｜塞爾維亞的 Serie｜系列 Service｜服務 Seuche｜瘟疫 seufzen｜嘆氣 Sex｜性 sexual｜性的
sexuell｜性的 Shop｜商店 Shopping｜購物 Show｜表演 Sicherheitsrat｜安全理事會 sichern｜保護、確保 Sicherung｜保障 Sicht｜視線、看
Sieben｜七 sieben｜七 siedeln｜定居 Siedlung｜聚落、屯墾區 Sieg｜勝利 siegeln｜蓋印封上 siegen｜勝利 Sieger｜勝利者 Signal｜信號
Silvester｜除夕（跨年夜） singen｜唱 sinken｜下沉 sinnen｜思索 sinnig｜有意義的 Sitte｜習俗 Sitz｜席位、所在地 Sitzung｜會議 Skandal｜醜聞
Skeptiker｜懷疑者 Ski｜滑雪 Sklave｜奴隸 Skrupel｜顧忌 Smartphone｜智慧型手機 so｜這樣 sofort｜立刻 Software｜軟體 Sohle｜鞋底、底部
Sohn｜兒子 solar｜太陽能的 Söldner｜傭兵 Soli｜團結稅 Solidarität｜團結 solo｜獨自 Sommer｜夏天 Sonde｜探測器 sondern｜分開；而是
Sondervermögen｜特別基金 Sonne｜太陽 Sonntag｜星期日 sonst｜否則、其他 sorgen｜擔心、照料 Sorte｜種類 sortieren｜分類 Soße｜醬汁
souverän｜有主權的 Sowjet｜蘇維埃 Sowjetrepublik｜蘇維埃共和國 spähen｜窺探 Spanien｜西班牙 Spanne｜幅度 Spannung｜緊張、電壓
Sparkasse｜儲蓄銀行 Sparte｜部門 Spaß｜樂趣 spät｜晚的 späteste｜最晚的 Spatz｜麻雀 spazieren｜散步 Spedition｜貨運公司
Speicher｜儲藏處 speichern｜儲存 Speicherung｜儲存 Speise｜食物、菜餚 Spende｜捐款 Spender｜捐贈者 Sperre｜封鎖、障礙
sperren｜封鎖、鎖住 spezial｜特別的 spezialisieren｜專精 spezifisch｜特定的 Sphäre｜領域、球體 Spiel｜遊戲、比賽 spielen｜玩
Spielraum｜迴旋餘地 Spieß｜烤肉叉 Spion｜間諜 Spionage｜間諜活動 Spirale｜螺旋 Spital｜醫院 Spitz｜尖端 spitz｜尖的 Spitze｜尖端、頂尖
Spitzenkandidat｜首席候選人 Spitzenpolitiker｜高層政治人物 Splitter｜碎片 Sport｜運動 Sportwagen｜跑車 Spot｜短片廣告 spotten｜嘲笑
Sprecherin｜女發言人 sprengen｜炸開 Sprengstoff｜炸藥 sprich｜說 Sprit｜汽油 Spritze｜針筒、注射 spritzen｜噴、注射 Sprosse｜梯級；斑
sprühen｜噴灑 spucken｜吐口水 Spuk｜鬼魂出沒 Spule｜線圈 spülen｜沖洗 Spur｜痕跡、車道 spüren｜感覺到 Staatsanwalt｜檢察官
Staatssekretär｜國務秘書 Stab｜棒子；幕僚 stabil｜穩定的 Stabilisierung｜穩定化 Stabilität｜穩定 Stabschef｜幕僚長、參謀長
Stachel｜刺 Stadion｜體育場 Staffel｜（影集）一季；接力隊 Stahl｜鋼 Stahlwerk｜鋼鐵廠 Stall｜畜舍 Stamm｜樹幹、部族 stammen｜來自
Stand｜狀態、站立 Standard｜標準 standhalten｜承受住 ständig｜持續的 Standort｜地點 Stange｜桿 Stapel｜堆、疊 Stapler｜堆高機
Star｜明星 stark｜強的 stärken｜加強 starr｜僵硬的 starren｜盯著看 Start｜開始、起跑 starten｜啟動 Station｜站 stationär｜住院的、固定的
Statt｜地方 statt｜代替 Stätte｜場所 statten｜配備 Status｜狀態 Stau｜塞車 Staub｜灰塵 stauchen｜壓縮 stauen｜堆放、堵住
stehend｜站著的 stehlen｜偷 steif｜僵硬的 Steig｜小徑 steigern｜提高 Steigerung｜提高 Stein｜石頭 Stelle｜職位、地方
Stellenabbau｜裁員 Stempel｜印章 Steuer｜稅；方向盤 steuern｜駕駛、控制 Steuersatz｜稅率 Steuerung｜控制 Stich｜刺
Stichprobe｜抽樣 sticken｜刺繡 Stickstoff｜氮 Stiefel｜靴子 Stieg｜登上 Stift｜筆 stiften｜創立、捐助 Stiftung｜基金會 Stil｜風格
stimmen｜使一致；投票 Stimmung｜氣氛 stinken｜發臭 Stock｜棍子；樓層 stopfen｜塞 Stopp｜停止 Stöpsel｜塞子 Störung｜干擾、故障 Stoß｜撞擊
straffen｜拉緊、精簡 Strafrecht｜刑法 Strahl｜光線、射線 strahlen｜發光、輻射 Strahlung｜輻射 Strand｜海灘 Straße｜街道
Straßenverkehr｜道路交通 Stratege｜策略師 Strauß｜花束；鴕鳥 Stream｜串流 Streaming｜串流 Strecke｜路段 strecken｜伸展
Streich｜擊打；惡作劇 Streicher｜到處晃的人；弦樂手 Streichung｜刪除、取消 Streife｜巡邏 streifen｜擦過 Streik｜罷工 Streit｜爭執
streitig｜有爭議的 streng｜嚴格的 Stress｜壓力 streuen｜撒 Strich｜線、筆劃 stricken｜編織 Stripper｜脫衣舞者 Stroh｜稻草
Strom｜電流；大河 strömen｜湧流 Strumpf｜長襪 Stube｜房間 Stück｜塊、件 stückeln｜切成小塊 Student｜大學生 Studenten｜大學生
Studie｜研究報告 Studiengang｜學程 Studierende｜大學生 Studio｜工作室 Stufe｜階梯、階段 stufen｜分級 stufig｜…級的 Stuhl｜椅子
stumm｜啞的 Stummel｜殘段 Stumpf｜殘樁 stumpf｜鈍的 Stunde｜小時 Stunden｜小時 Sturm｜暴風 Sturz｜跌落 stürzen｜跌落、衝
Stuttgart｜斯圖加特 Stütz｜支撐 stutzen｜修剪；愣住 Stützpunkt｜基地 Subvention｜補貼 Süd｜南 Süden｜南方 Südost｜東南 Südwest｜西南
Suizid｜自殺 Summe｜總額 summen｜嗡嗡響 Sumpf｜沼澤 Sünde｜罪 super｜超棒的 Supermarkt｜超市 Suppe｜湯 Support｜支援 Symbol｜象徵
Sympathie｜好感 Symptom｜症狀 Syndrom｜症候群 Syrien｜敘利亞 syrisch｜敘利亞的 System｜系統 Szenario｜情境 Szene｜場景 Tabak｜菸草
Tablette｜藥片 Tadel｜責備 Tafel｜黑板、桌 Tag｜日 Tage｜日子 tagen｜開會 Tagung｜會議 Taiwan｜台灣 Takt｜節拍；分寸 Taktik｜戰術
taktisch｜戰術的 Tal｜山谷 Taliban｜塔利班 Tank｜油箱 Tankstelle｜加油站 Tante｜阿姨 Tanz｜舞蹈 tanzen｜跳舞 Tape｜膠帶 tapfer｜勇敢的
tappen｜摸索著走 tariflich｜按薪資協議的 tarnen｜偽裝 Tasche｜包、口袋 Tasse｜杯子 Tat｜行為 tätigen｜進行 tätowieren｜刺青 taub｜聾的
tauglich｜適用的 Tausch｜交換 Tausend｜千 tausend｜千 Taxi｜計程車 Teamleiter｜組長 Technik｜技術 Techniker｜技術員
technisch｜技術的 Techno｜電子音樂 Technologie｜技術 Tee｜茶 Teich｜池塘 Teil｜部分 Teilnehmer｜參加者 teils｜部分 Teilung｜分裂
Telefon｜電話 Telekom｜電信 Telekommunikation｜電信 Telepathie｜心電感應 Teller｜盤子 Tempel｜寺廟 Tempo｜速度 Tennis｜網球
Teppich｜地毯 Termin｜約定的時間 Terminal｜航廈、碼頭 territorial｜領土的 Terror｜恐怖 Terrorismus｜恐怖主義 Terrorist｜恐怖分子
Test｜測試 testen｜測試 teuer｜貴的 Teuerung｜物價上漲 Teufel｜魔鬼 Text｜文字 Textil｜紡織品 Theater｜劇院 Theke｜櫃台 Thema｜主題
Therapeut｜治療師 Therapie｜治療 Thron｜王位 Ticket｜票 tief｜深的 tiefkühlen｜冷凍 Tier｜動物 Tierschutz｜動物保護 Tiger｜老虎
Tisch｜桌子 Titel｜頭銜、標題 titeln｜下標題 Toilette｜廁所 toll｜很棒的；瘋的 Tomate｜番茄 Ton｜聲音、語氣 tönen｜發出聲音 Tonne｜桶；公噸
Top｜頂尖 Topf｜鍋 Tor｜大門；球門 Torte｜奶油蛋糕 tot｜死的 total｜全面的 Tote｜死者 Toter｜死者 Tötung｜殺害 Tour｜旅程 Tracht｜服裝
Träger｜承載者、主辦單位 Train｜訓練 train｜訓練 Trainer｜教練 Training｜訓練 trampen｜搭便車 Träne｜眼淚 tränken｜浸濕、餵水
trans｜跨性別的 Transaktion｜交易 Transfer｜轉移 Transformation｜轉型 Transit｜過境 transparent｜透明的 Transparenz｜透明
Transplantation｜移植 Transport｜運輸 Transporter｜貨車 Trasse｜路線 Traube｜葡萄 Trauer｜悲傷、哀悼 trauern｜哀悼
Treiber｜推動因素 Treibstoff｜燃料 Trend｜趨勢 trennen｜分開 Treppe｜樓梯 treu｜忠誠的 Treue｜忠誠 Treuhand｜信託 Tribunal｜法庭
Trick｜把戲 Trieb｜推動 Tritt｜踏、踢 trocken｜乾的 Trommel｜鼓 Tropen｜熱帶 Trost｜安慰 Trottel｜笨蛋 Trotz｜倔強 trotz｜儘管
trüb｜混濁的 trügen｜欺騙 Truhe｜箱子 Trümmer｜廢墟 Trumpf｜王牌 trunken｜醉的 Trupp｜小隊 Trut｜火雞 Tscheche｜捷克人 Tuch｜布
Tücke｜陰險 Tunnel｜隧道 Tür｜門 Turbine｜渦輪機 Turbulenz｜動盪、亂流 Türke｜土耳其人 Türkei｜土耳其 türkisch｜土耳其的 Turm｜塔
turnen｜做體操 Turtel｜斑鳩 Tüte｜袋子 Twitter｜推特 Typ｜類型 Tyrann｜暴君 Übel｜禍害 übel｜壞的 über｜在…上方、關於
übergreifend｜跨…的 überheben｜免除；自大 überleben｜倖存 Überlebende｜倖存者 überlegt｜考慮過的 übermitteln｜傳送
Übermittlung｜傳送 Überprüfung｜審查 Überraschung｜驚喜 Übertragung｜傳染、轉播 überwachen｜監控 Überwachung｜監視
Übung｜練習、演習 Ufer｜岸 Uhr｜時鐘 Ukraine｜烏克蘭 ukrainisch｜烏克蘭的 um｜圍繞、為了 Umbau｜改建 Umfeld｜環境 Umlage｜分攤費
Umsturz｜推翻 Umweltminister｜環境部長 Umweltministerium｜環境部 Umweltschutz｜環保 und｜和 Ungarn｜匈牙利 ungerecht｜不公平的
Unglück｜不幸、事故 Unheil｜災禍 Union｜聯盟 Unsicherheit｜不確定性 unter｜在…下 unterbrochen｜中斷的 Unterhalt｜生活費
Unterhaltung｜娛樂、談話 Unterhändler｜談判代表 Unterhaus｜下議院 Unternehmer｜企業家 Unternehmung｜事業、行動 Unterricht｜課
Unterstützer｜支持者 Unterstützung｜支持 Unze｜盎司 Update｜更新 Upload｜上傳 Uran｜鈾 Urheber｜作者 Urheberrecht｜著作權
Urkunde｜證書 Urlaub｜休假 Urne｜票箱、骨灰罈 USA｜美國 Valentin｜情人節（聖瓦倫丁） Variante｜變異株、版本 vegan｜純素的 verändert｜改變了的
Veranstaltung｜活動 Verantwortlicher｜負責人 Verarbeitung｜加工、處理 Verband｜協會、聯合會 Verbrauch｜消耗量 verbrennen｜燃燒
Verbrenner｜燃油車 Verbrennung｜燃燒 Verbund｜聯合體 Verbündete｜盟友 Verdächtiger｜嫌疑人 verdammen｜譴責、詛咒 verdammt｜該死的
verdauen｜消化 verdienen｜賺（錢） Verdiener｜賺錢的人 Verdienst｜收入、功績 verdrahten｜接線 Verein｜協會、社團 Vereinigung｜聯合
Verfall｜衰敗 Verfassungsschutz｜憲法保衛局 Vergabe｜發放、授予 vergangen｜過去的 Vergießen｜灑出 vergießen｜灑出 Vergütung｜報酬
Verhalten｜行為 verhalten｜表現 Verkauf｜販售 Verkäufer｜銷售員 Verkehr｜交通 Verkehrsminister｜交通部長 verladen｜裝載
Verlag｜出版社 Verlegung｜遷移、鋪設 Verleihung｜頒發 verleumden｜誹謗 verlobt｜訂婚的 vermessen｜測量 Vermittler｜調解人
Vermittlung｜調解、介紹 Vermögen｜財產 Vernunft｜理性 Verpackung｜包裝 verpflegen｜供餐 Verpflegung｜膳食 Verrat｜背叛
Verräter｜叛徒 Verrechnung｜結算 verrückt｜瘋的 Versagen｜失靈、失敗 versagen｜失靈、失敗 versammeln｜聚集 Versammlung｜集會
Versand｜寄送 verschämt｜害羞的 Verschärfung｜加劇、收緊 Verschiebung｜延後、位移 Verschiedenheit｜差異 verschleppen｜擄走
verschmutzen｜弄髒 Verschmutzung｜污染 Verschwendung｜浪費 Verschwiegenheit｜保密 Verschwörer｜陰謀者 Verschwörung｜陰謀
versehrt｜受傷的 Versicherer｜保險公司 Versicherung｜保險 Version｜版本 versöhnen｜和解 Versorger｜供應業者 Versprechen｜承諾
versprechend｜有希望的 Versuch｜嘗試 Verteidiger｜防守者、辯護律師 Verteidigungsminister｜國防部長
Verteidigungsministerium｜國防部 verteilen｜分配 Verteilung｜分配 Vertraute｜親信 Vertreter｜代表 Vertretung｜代表、代理
Vertrieb｜業務、銷售 Vertriebsmitarbeiter｜業務員 verunsichern｜使不安 veruntreuen｜侵占 Verwalter｜管理人
Verwaltung｜管理、行政 Verwaltungsgericht｜行政法院 Verwaltungsrat｜董事會 verwandt｜有親戚關係的 Verweigerung｜拒絕
verzeihlich｜可原諒的 Verzerrung｜扭曲 verzinsen｜計息 Verzug｜延遲 verzweifeln｜絕望 Veto｜否決 Video｜影片 Vieh｜牲畜 viel｜多
Vier｜四 vier｜四 Viertel｜四分之一 Virus｜病毒 Visa｜簽證 Visite｜拜訪、巡房 Visum｜簽證 Vize｜副手 Vizepräsident｜副總統、副主席
Vizepräsidentin｜女副總統、女副主席 Vogel｜鳥 Völkerrecht｜國際法 Volkswagen｜福斯汽車 Volkswirt｜經濟學家 Vollversammlung｜全體大會
Vollzeit｜全職 Volt｜伏特 Volumen｜總量 von｜從、的 vor｜在…前 vorahnen｜預感 Vorgabe｜規定 Vorjahr｜前一年 Vorkommen｜礦藏、出現
vorladen｜傳喚 Vorlage｜草案、範本 vorn｜前面 Vorrat｜庫存 Vorsitz｜主席職位 Vorstandsmitglied｜董事 vorstellbar｜可以想像的
Vorwahl｜初選、區碼 Votum｜表決 wach｜醒著的 Wache｜守衛 Wachstum｜成長 Wacht｜守衛 Wächter｜守衛 wackeln｜搖晃 Wagen｜車 wagen｜敢
Wähler｜選民 Wahlrecht｜選舉權 Wahn｜妄想 während｜在…期間 wahrhaft｜真實的 Wahrheit｜真相 wahrsagen｜算命 Währung｜貨幣
Waise｜孤兒 Wal｜鯨魚 Wald｜森林 walken｜揉壓 Wall｜土牆 wallen｜翻騰 Walter｜瓦爾特（人名） walzen｜輾壓 wälzen｜滾動 Wand｜牆
wandeln｜改變 Wanne｜浴缸 Ware｜商品 Warenhaus｜百貨公司 warm｜溫暖的 wärmen｜使溫暖 Wärmepumpe｜熱泵 Wart｜管理員 Wartung｜保養
Warze｜疣 waschen｜洗 Washington｜華盛頓 Wasser｜水 Wasserstoff｜氫 Wasserversorgung｜供水 Watt｜潮間帶、瓦特 Web｜網路
Wechsel｜更換 wecken｜叫醒 Weg｜路 weg｜離開、不見 wegen｜因為 wegs｜路 Weh｜疼痛 weh｜痛的 Wehr｜防衛 wehren｜抵抗 weich｜軟的
Weiche｜道岔 weichen｜退讓 Weide｜牧場；柳樹 weihen｜奉獻給 Weihnacht｜聖誕節 weihnacht｜聖誕節 Weihnachten｜聖誕節 weilen｜停留
Wein｜葡萄酒 weis｜知曉的 weiß｜白的 Weise｜方式 weise｜有智慧的 Weite｜寬度、遠 weiten｜擴大 weiter｜繼續、進一步 Weiterbildung｜進修
weitern｜擴大 Weizen｜小麥 Welle｜波浪 Welthandel｜世界貿易 Weltklima｜全球氣候 Weltraum｜太空 Wende｜轉折 wendig｜靈活的 wer｜誰
Werbung｜廣告 Werden｜形成 werden｜變成 Werfer｜投擲者 werken｜做手工 Werker｜工作者 Werkstatt｜修車廠、工坊 Werkzeug｜工具
wert｜有價值的 werten｜評價 Wertpapier｜有價證券 West｜西 Weste｜背心 Westen｜西方 wetten｜打賭 wichsen｜上蠟；自慰（粗） Wicht｜小傢伙
wichtigtun｜裝重要 wider｜違反 widrig｜違反的 wie｜如何、像 wieder｜再次 Wiederholung｜重複 wiegen｜重…；搖 Wien｜維也納 wild｜野的
willig｜願意的 willkommen｜歡迎 Wind｜風 winden｜纏繞 Windkraft｜風力 Winkel｜角度 winken｜揮手 Winter｜冬天 Wirbel｜漩渦
wirkend｜起作用的 Wirkung｜效果 wirr｜混亂的 Wirtschaft｜經濟 wirtschaften｜經營 Wirtschaftsforum｜經濟論壇
Wirtschaftskraft｜經濟實力 Wirtschaftsminister｜經濟部長 Wirtschaftsministerium｜經濟部 wischen｜擦 wissend｜知道的
Wissenschaftler｜科學家 Witwe｜寡婦 Witz｜笑話 Woche｜星期 Wochen｜星期 Wochenende｜週末 Wohl｜福祉 wohl｜好、舒適 Wohlfahrt｜福利
Wohnungsbau｜住宅興建 Wolf｜狼 Wolke｜雲 Wolle｜羊毛 Worträtsel｜字謎 Wrack｜殘骸 Wuchs｜生長 wühlen｜翻找 Wunde｜傷口 Wunder｜奇蹟
wundern｜使驚訝 Wunsch｜願望 wünschen｜希望 Würde｜尊嚴 Würden｜尊嚴 Würfel｜骰子、方塊 würgen｜勒、噎 Wurm｜蟲 Wurst｜香腸
Wurz｜植物的根、香草 wüst｜荒涼的 Wüste｜沙漠 Wut｜憤怒 wüten｜發怒 Zahl｜數字 zählen｜數 Zähler｜計數器 Zahlung｜付款 Zählung｜計數
Zahn｜牙齒 Zapfen｜塞子、錐狀物 zapfen｜汲取（酒） zart｜柔嫩的 Zauber｜魔法 zaubern｜變魔術 Zaun｜圍籬 Zehn｜十 zehn｜十 zehren｜消耗
Zeichner｜製圖員 Zeile｜行 Zeitarbeit｜派遣工作 zeitig｜及時的 Zeitraum｜期間 Zeitung｜報紙 Zelle｜細胞；小房間 Zelt｜帳篷
Zentralbank｜中央銀行 Zentrale｜總部 Zeremonie｜典禮 zerren｜拉扯 Zertifikat｜證書 zertrennen｜拆開 Zettel｜紙條 Zeug｜東西、用具
Zicke｜母山羊；潑辣女 Ziege｜山羊 ziemen｜合乎禮節 Zier｜裝飾 Ziffer｜數字 Ziffern｜數字 Zigarette｜香菸 Zimmer｜房間 Zimmermann｜木匠
Zinserhöhung｜升息 zocken｜賭 Zoll｜關稅 Zone｜區域 Zorn｜憤怒 Zucht｜飼養；紀律 zücken｜抽出 Zug｜火車、拉 zugehörig｜所屬的
zulässig｜允許的 Zulassung｜許可 Zulieferer｜零件供應商 zuneigen｜傾向、喜愛 Zunge｜舌頭 zur｜到… zureichend｜足夠的 zurück｜回
Zurückhaltung｜克制 Zusage｜承諾 Zusagen｜承諾 zusammen｜一起 Zusatz｜附加物 Zusteller｜投遞員 Zustellung｜投遞 Zuwachs｜增長
Zwang｜強迫 zwanzig｜二十 Zweck｜目的 Zweifel｜懷疑 zweifels｜懷疑 Zweig｜樹枝 zweit｜第二 Zwerg｜矮人 Zwiebel｜洋蔥
Zwielicht｜昏暗的光 Zwilling｜雙胞胎 zwingen｜強迫 zwischen｜在…之間 Zyklus｜週期 Zypern｜賽普勒斯
`);
