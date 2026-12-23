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
doppel｜雙重的 erz｜首要的、徹底的 fehl｜錯誤的 höchst｜極為 ex｜前任的 schwieger｜姻親的 stief｜繼（父、母…） riesen｜巨大的
de｜去除 re｜再、回 einzel｜單獨的 aller｜最…的（加強） dr｜那裡 super｜超級 vorher｜事先 grund｜根本、非常 stink｜極（貶）
elektro｜電的 vorder｜前面的 drauf｜在上面 scheiß｜爛（粗） sau｜超（粗） dazu｜加上去 rum｜繞、到處 raus｜出去 rein｜進去
runter｜下去 rauf｜上去 ran｜靠近 inter｜之間 homo｜相同的 anti｜反對 kilo｜千 mikro｜微小的 milli｜千分之一 außer｜在…之外 öko｜生態的
bio｜生物的 letzt｜最後的 all｜所有 bi｜雙 dran｜在上面 stock｜極為 infra｜下層的 nicht｜不、非 für｜為了 geo｜地球的 hetero｜相異的
astro｜星的 multi｜多的 hex｜六 neu｜新的 geno｜種族的 kontra｜對立的 ana｜重新、往上 theo｜神的 auto｜自動的、自己的 mega｜巨大的
pädo｜兒童的 zentral｜中央的 mono｜單一的 stein｜極為 hunde｜狗的 nano｜奈米的 onko｜腫瘤的 kardio｜心臟的 intra｜內部的 dahin｜往那裡
chemo｜化學的 durcheinander｜亂成一團 post｜之後的 peri｜周圍的 dahinter｜在後面 stereo｜立體的 physio｜身體的 darauf｜在上面 e｜電子的
foto｜光的、照片的 baro｜氣壓的 pseudo｜假的 dies｜這 jen｜那 blitz｜閃電般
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
lig｜…的 erisch｜…的 isieren｜使…化 ifizieren｜使…化 iker｜…的人 and｜（詞尾） anz｜名詞（外來字） enz｜名詞（外來字）
`);

/** By dictionary form, nouns with their capital: Arm is not arm. */
export const WORD_GLOSS = lines(`
Abart｜變種 Abend｜晚上 aber｜但是 Aberglaube｜迷信 abreden｜約定 absenden｜寄出 abwesend｜不在場的 Acetyl｜乙醯基 Acht｜注意
acht｜八 Acker｜耕地 Adel｜貴族 Affe｜猴子 Agent｜代理人、特務 Ägypten｜埃及 ahmen｜模仿 Ahn｜祖先 ahnen｜預感 Akte｜檔案 Aktie｜股票
Aktion｜行動 Alarm｜警報 Alb｜精靈、夢魘 Albanien｜阿爾巴尼亞 Alkoholiker｜酗酒者 All｜宇宙 all｜所有 alle｜全部 allein｜獨自的
alt｜老的、舊的 Amerikaner｜美國人 an｜在…邊 Analyse｜分析 ander｜另外的 anderen｜其他的 anderer｜另一個 anders｜不同地 anderweit｜別的
Anfall｜發作 Anfang｜開始 angebracht｜恰當的 Angel｜釣竿；鉸鏈 Angst｜害怕 Anker｜錨 Anlage｜設施、投資 anleiten｜指導 anspielen｜影射
Anstalt｜機構 Antiquität｜古董 anwarten｜等待…職位 anwesend｜在場的 anzahlen｜付訂金 Araber｜阿拉伯人 arbeiten｜工作
Architekt｜建築師 ärgern｜激怒 Arm｜手臂 Arrest｜拘留 Arsch｜屁股（粗） Artikel｜文章；物品 Asche｜灰燼 Assistent｜助理
Astronaut｜太空人 Atem｜呼吸 Athlet｜運動員 atmen｜呼吸 Atom｜原子 Attacke｜攻擊 Attentat｜暗殺 auf｜在…上 Aufenthalt｜停留
Aufgang｜上升 aufkleben｜貼上 Aufruhr｜暴動 Auge｜眼睛 aus｜從…出來 außer｜除了 Ausflug｜出遊 Aussage｜陳述 aussehend｜看起來…的
Automat｜自動販賣機 Autor｜作者 Backe｜臉頰 Bad｜沐浴 baden｜洗澡 Bagger｜挖土機 baggern｜挖掘 Balg｜毛皮 Ball｜球 Ballon｜氣球
Band｜帶子 Bank｜長椅；銀行 bannen｜迷住、驅除 Bar｜酒吧 Bär｜熊 Barbar｜野蠻人 Barkeeper｜酒保 barmen｜憐憫 Bart｜鬍子 Baseball｜棒球
Bauch｜肚子 Bauer｜農夫 Baum｜樹 beamen｜傳送 beamt｜有公職的 Beamter｜公務員 Beben｜地震 beben｜震動 Becher｜杯子 Becken｜盆、骨盆
bedingt｜有條件的 Beere｜莓果 Befehl｜命令 Befehlshaber｜指揮官 befugt｜有權的 begleiten｜陪伴 begrenzt｜有限的 Behagen｜舒適
behagen｜使舒服 Bein｜腿 beißen｜咬 bekannt｜已知的、有名的 bemerkt｜被注意到的 Benzin｜汽油 bequem｜舒適的 beraubend｜奪走…的
berechenbar｜可以計算的 Bereich｜領域 Berg｜山 bergen｜救出、藏 Berlin｜柏林 Beruhigung｜平靜、安撫 berühmt｜有名的 besessen｜著魔的
besiegbar｜可以打敗的 Besitz｜擁有物 besoffen｜喝醉的 besonder｜特別的 besondere｜特別的 besorgt｜擔心的 best｜最好的 bestatten｜安葬
besten｜最好的 bestraft｜受過罰的 beten｜祈禱 Betreuer｜照顧者 Bett｜床 Beule｜腫包 Beute｜獵物、戰利品 Beutel｜袋子 bewaffnet｜武裝的
bewähren｜證明可靠 bewegen｜移動、促使 bewusst｜有意識的 bezahlbar｜付得起的 biegen｜彎曲 Bier｜啤酒 Bild｜圖片 Birne｜梨子；燈泡 bis｜直到
Bischof｜主教 Biss｜咬 Bissen｜一口 bitten｜請求 bitter｜苦的 blähen｜使膨脹 Blase｜氣泡、膀胱 blasen｜吹 blass｜蒼白的 Blatt｜葉子、紙張
blau｜藍的 Blei｜鉛 bleiben｜停留、保持 bleichen｜漂白 blenden｜使目眩 Blitz｜閃電 blitzen｜閃 Block｜塊、街區 blöd｜笨的 Blume｜花
Blut｜血 Blüte｜花、盛開 Bock｜公羊 Boden｜地面 Bogen｜弓、弧 bohren｜鑽 Bombarde｜射石砲 Bombe｜炸彈 Boom｜熱潮 Boot｜船 Bord｜船上；架子
borgen｜借 Börse｜證券交易所 Böse｜惡 böse｜壞的、生氣的 Botanik｜植物學 Box｜盒子 boxen｜打拳擊 Brand｜火災、燃燒 Braten｜烤肉 braten｜煎、烤
Braue｜眉毛 braun｜棕色的 Braut｜新娘 Brechung｜折斷 Brei｜粥 breit｜寬的 Bremse｜煞車 Brett｜木板 Brief｜信 Brille｜眼鏡
Bringer｜帶來…的人（或物） Brocken｜塊 brocken｜剝成塊 Brot｜麵包 Brücke｜橋 brücken｜橋 brüllen｜吼叫 brummen｜發低沉聲
Brunnen｜井、噴泉 Brust｜胸 Bube｜男孩、小子 Buch｜書 Buche｜山毛櫸 Bucht｜海灣 Bude｜攤子、小屋 Bügel｜衣架、環 Bund｜聯盟 Bunker｜地堡
Burg｜城堡 Bürge｜擔保人 Büro｜辦公室 Bürste｜刷子 Bus｜公車 Busch｜灌木 büßen｜付出代價 Butter｜奶油 checken｜檢查 Chemie｜化學
Chicago｜芝加哥 Chinese｜中國人 Chirurg｜外科醫師 Chirurgie｜外科 Chor｜合唱團 Christ｜基督徒 Club｜俱樂部 Computer｜電腦
Container｜貨櫃 Creme｜乳霜 Dach｜屋頂 damal｜當時 Dame｜女士 Dämmerung｜黃昏、黎明 Dämon｜惡魔 Dampf｜蒸汽 Dämpfer｜減震器
darbieten｜呈獻 Darm｜腸 dass｜（引導子句）那件事 Daten｜資料 dauern｜持續 dazu｜對此、此外 Dealer｜毒販 Decke｜被子；天花板 Deckung｜掩護
dehnen｜伸展 denn｜因為、究竟 des｜那個的 dessen｜他的、它的 Dezernat｜（警局）部門 Diamant｜鑽石 dicht｜緊密的 dichten｜作詩；密封 Dieb｜小偷
Dienstag｜星期二 diesjahr｜今年 Dillingen｜迪林根（地名） Ding｜東西、事情 Dings｜那個東西 Diplom｜文憑 Direktor｜主管、校長 doch｜可是、卻
Dock｜船塢 Doktor｜醫生、博士 Donner｜雷 Donnerstag｜星期四 Doping｜禁藥 Dorf｜村莊 Dorn｜刺 dort｜那裡 Dose｜罐頭 Draht｜鐵絲
dran｜在上面、輪到 drängen｜推擠、催促 drauf｜在上面 Dreck｜髒東西 drehen｜轉 drei｜三 drein｜進到裡面 dreschen｜打穀 dringen｜擠進、逼迫
dritte｜第三 Droge｜毒品 dröhnen｜隆隆響 Drossel｜鶇鳥 Drüse｜腺體 du｜你 Duft｜香味 dumm｜笨的 düngen｜施肥 dunkel｜暗的 durch｜穿過
eben｜平的；剛才 echt｜真的 Ecke｜角落 edel｜高貴的 Effekt｜效果 egal｜無所謂 Ego｜自我 Ehe｜婚姻 ehebrechen｜通姦 ehren｜尊敬 Ei｜蛋
Eichhorn｜松鼠 Eifer｜熱心 Eile｜匆忙 eilen｜趕快 Eimer｜桶 ein｜一 einen｜統一 einer｜一個 eingenommen｜有偏好的 Einkauf｜購物
Eintritt｜入場 einwandern｜移入 einzeln｜單獨的 einzig｜唯一的 Eis｜冰 Eisen｜鐵 eitel｜虛榮的 Ekel｜噁心 ekeln｜使噁心 Elf｜精靈
elf｜十一 Elle｜尺骨 Eltern｜父母 Engel｜天使 England｜英格蘭 Enkel｜孫子；腳踝 entbehren｜缺少 Ente｜鴨子 entschlossen｜堅決的 er｜他
erbarmen｜憐憫 erben｜繼承 erdig｜土的 erklärlich｜可以解釋的 erlaubt｜允許的 Ernst｜認真 ernst｜認真的 erobern｜征服 erregend｜刺激的
errungen｜爭取到的 ersparen｜省下 erst｜最先、才 erste｜第一 erwartet｜預期的 Eskalation｜升級、惡化 Europa｜歐洲 ewig｜永遠的
Fabel｜寓言 Facebook｜臉書 fachen｜煽（火） Fackel｜火把 fädeln｜穿線 fahnden｜追緝 Fahne｜旗子 Fähre｜渡船 Fahrt｜行駛、旅程
fair｜公平的 Fall｜落下；情況 Falle｜陷阱 fällen｜砍倒 falls｜如果 falsch｜錯的、假的 fälschen｜偽造 falten｜折疊 Familie｜家庭
Fänger｜捕手 Farbe｜顏色 färben｜染色 Farm｜農場 Fass｜桶 fassbar｜可以理解的 faul｜懶的；腐爛的 faulen｜腐爛 Faust｜拳頭 fechten｜擊劍、鬥
Fee｜仙女 fegen｜掃 fehlen｜缺少；犯錯 Fehler｜錯誤 Feier｜慶祝 feig｜膽小的 Feige｜無花果 feige｜膽小的 fein｜細的 Feind｜敵人
Feld｜田、場地 Fell｜毛皮 Fels｜岩石 Fenster｜窗戶 Ferien｜假期 Fessel｜束縛、鐐銬 Fest｜慶典 festigen｜使牢固 Fetzen｜碎片 fetzen｜撕碎
feucht｜潮濕的 Feuer｜火 feuern｜開火；解雇 Fick｜性交（粗） ficken｜性交（粗） Fieber｜發燒 Fight｜打鬥 Figur｜人物、身材 Finanz｜財務
finanzieren｜出資 Finger｜手指 finster｜黑暗的 Fisch｜魚 Fischer｜漁夫 Fitness｜健身 flach｜平的、淺的 Flasche｜瓶子 Flash｜閃光
Fleck｜污點 flehen｜懇求 Fleiß｜勤勞 Fleisch｜肉 fleischen｜切肉 Flinte｜獵槍 flittern｜度蜜月 Flitz｜箭 Flocke｜雪片 Floh｜跳蚤
Fluch｜詛咒 fluchen｜咒罵 Flucht｜逃跑 Flug｜飛行 Flügel｜翅膀 flüstern｜耳語 Flut｜洪水 fluten｜淹沒 folgender｜以下的 Folter｜酷刑
Form｜形狀 Foto｜照片 Fracht｜貨物 Frankfurt｜法蘭克福 Franzose｜法國人 Frau｜女人 frech｜無禮的 Freitag｜星期五 fremd｜陌生的
Frequenz｜頻率 fressen｜（動物）吃 Fresser｜大吃的人 Freund｜朋友 Friede｜和平 frisch｜新鮮的 frischen｜使新鮮 frisieren｜梳理頭髮
froh｜高興的 Front｜前線、正面 Frosch｜青蛙 Frost｜霜凍 Frucht｜果實 Fuchs｜狐狸 Fug｜正當 Fund｜發現物 fünf｜五 Funk｜無線電 Funke｜火花
Furche｜犁溝、皺紋 Fürst｜諸侯 Fuß｜腳 Futter｜飼料；襯裡 Gabe｜給的東西 Gabel｜叉子 Game｜遊戲 Gang｜走、進行；走廊 Gänger｜走路的人 Gans｜鵝
ganz｜整個的 gar｜煮熟的；完全 Garage｜車庫 Garten｜花園 Gasse｜小巷 Gast｜客人 Gatte｜丈夫 Gauner｜騙子 geachtet｜受尊敬的 gebären｜生產
Gebiet｜地區、領域 geboren｜出生的 Gebot｜戒律、命令 gebunden｜綁住的 Geburt｜出生 gedacht｜想過的 Gefahr｜危險 Gefolge｜隨從
gefragt｜搶手的 Gegenwart｜現在 Gegner｜對手 geheuer｜安心的 Gehorsam｜服從 gehorsam｜聽話的 Geige｜小提琴 Geist｜精神、鬼魂
Geister｜鬼魂 geister｜鬼魂 gelb｜黃的 Geld｜錢 gelegen｜位於…的 Gelenk｜關節 gelöst｜解決了的 gemäß｜按照 gemein｜共同的
Gemeinnutz｜公益 genannt｜被稱為…的 genau｜精確的 genehm｜合意的 General｜將軍 genesen｜康復 Genf｜日內瓦 Genosse｜同志、夥伴
genugtun｜使滿足 gerade｜直的；剛好 gerecht｜公正的 Gericht｜法院 gern｜樂意 Geruch｜氣味 gesamt｜全部的 Gesang｜歌唱 geschehen｜發生
Geschichte｜故事、歷史 Geschick｜命運；技巧 geschickt｜靈巧的 Geschlecht｜性別 Geschoss｜子彈；樓層 geschwind｜快速的 Gesinde｜僕役
Gespinst｜織物 Gestalt｜形體 gestern｜昨天 gestraft｜受罰的 Gewächs｜植物 gewahr｜察覺到的 Gewalt｜暴力 Gewicht｜重量 gewinnen｜贏
Gewirr｜雜亂 gewiss｜確定的 gewohn｜習慣的 gezogen｜拉過的 gießen｜澆、倒 Gift｜毒 Gigant｜巨人 Gitarre｜吉他 Glas｜玻璃 glatt｜光滑的
Glatze｜禿頭 Globulin｜球蛋白 Globus｜地球儀 Glocke｜鐘 Glücks｜運氣 glühen｜發紅光、灼熱 Gnade｜恩典 Gold｜黃金 Golf｜海灣；高爾夫
gönnen｜樂見、給予 Gott｜神 Götter｜神 Gouverneur｜州長、總督 Graben｜壕溝 Grad｜度、程度 Graf｜伯爵 Gram｜悲痛 Gramm｜公克
Granate｜手榴彈 Gras｜草 Grat｜山脊 Grauen｜恐怖 grauen｜使害怕 Grieche｜希臘人 Gries｜粗粒粉 Griff｜握把 groß｜大的 größten｜最大的
Grube｜坑 grün｜綠的 Gruppe｜團體 gruseln｜使發毛 gucken｜看 gültig｜有效的 Gummi｜橡膠 gunsten｜好處 Gurke｜黃瓜 Gurt｜帶子
gürten｜束上 Gut｜好處、財產 gut｜好的 Haar｜頭髮 habend｜擁有的 Hack｜絞肉 hacken｜砍、劈 Hafer｜燕麥 haften｜黏著；負責 Hahn｜公雞；水龍頭
Haken｜鉤子 haken｜鉤住 halb｜一半 Halde｜堆積場 Halle｜大廳 hallo｜哈囉 Halm｜莖稈 Hals｜脖子 Hamburg｜漢堡 Hammer｜鎚子 Hand｜手
Hände｜手 hände｜手 Handel｜貿易 handeln｜行動、交易 Hang｜斜坡 Harm｜悲傷、傷害 harren｜等待 hart｜硬的 Hasch｜大麻 Hase｜兔子 Hass｜恨
Hast｜匆忙 Haube｜罩、帽 hauen｜打、砍 Haufen｜堆 häufen｜堆積 Haut｜皮膚 heben｜舉起 hehlen｜隱瞞 Heil｜安好、救贖 heil｜完好的
heilen｜治癒 heilig｜神聖的 heim｜回家 Heirat｜結婚 heiraten｜結婚 heiß｜熱的 heißen｜叫做 heiter｜開朗的 heizen｜加熱、開暖氣 Held｜英雄
hell｜亮的 hellen｜變亮 Hemd｜襯衫 hemmen｜抑制 henken｜吊死 her｜往這邊 Herberge｜旅舍 Herrschaft｜統治 herrschen｜統治 Herz｜心
herzig｜可愛的 Herzog｜公爵 hetzen｜追趕、煽動 Heu｜乾草 heucheln｜假裝 heuern｜雇用（船員） heute｜今天 Hexe｜女巫 hexen｜施巫術
hick｜嗝（擬聲） Hilfe｜幫助 Himmel｜天空 hinten｜在後面 hinter｜在…後 Hinterhalt｜埋伏 Hinterhält｜埋伏 Hirn｜腦 hoch｜高的
hocken｜蹲 Hof｜院子、宮廷 hohl｜空心的 Holland｜荷蘭 Hölle｜地獄 holpern｜顛簸 Holz｜木頭 Hörer｜聽眾；聽筒 Horn｜角、號角 Horror｜恐怖
Hotel｜飯店 Hub｜升起 Huf｜蹄 Huhn｜雞 Huld｜恩惠 hüllen｜包裹 Hülse｜殼 Hund｜狗 Hunde｜狗 hunde｜狗 hundert｜百 Hupe｜喇叭
hüpfen｜跳 Hure｜妓女（貶） Hut｜帽子；保護 hüten｜看守 Hygiene｜衛生 identifizieren｜辨認 Idiot｜白痴 immer｜總是 immun｜免疫的
Import｜進口 in｜在…裡 Infarkt｜梗塞 Ingenieur｜工程師 Inhalt｜內容 innen｜裡面 ins｜進入 Insel｜島 Instinkt｜本能
interessant｜有趣的 Interesse｜興趣 intern｜內部的 intim｜親密的 Irak｜伊拉克 irdisch｜塵世的 Ire｜愛爾蘭人 irgend｜隨便、任一 Irre｜迷途
irren｜弄錯、迷路 Irrer｜瘋子 isolieren｜隔離 Israel｜以色列 Italien｜義大利 ja｜是 Jacke｜夾克 Jagd｜打獵 jagen｜打獵、追 Jammer｜悲慘
jammern｜哀嘆 Japan｜日本 je｜每、曾經 jeder｜每個 jemand｜某人 jene｜那些 Job｜工作 Jubel｜歡呼 Jude｜猶太人 Jugend｜青少年 jung｜年輕的
Jünger｜門徒 Jungfer｜未婚女子 Junggeselle｜單身漢 Jurist｜法律人 Justiz｜司法 Juwel｜珠寶 Kabel｜電線 kabeln｜拍電報 kacken｜拉屎（粗）
Kaiser｜皇帝 Kalb｜小牛 Kalender｜日曆 kalt｜冷的 Kamera｜相機 Kamerad｜夥伴 kämmen｜梳頭 Kammer｜小房間 Kampagne｜宣傳活動
Kampf｜戰鬥 kämpfen｜戰鬥 Kanada｜加拿大 Kandidat｜候選人 Kanne｜壺 Kanone｜大砲 Kanzel｜講道壇 Kapital｜資本 Kapsel｜膠囊、艙
kaputt｜壞掉的 Karte｜卡片、票 Kartoffel｜馬鈴薯 Käse｜起司 Kasse｜收銀台 Kasten｜箱子 Kater｜公貓；宿醉 Katz｜貓 Katze｜貓 kauen｜嚼
Kehle｜喉嚨 kein｜沒有 keines｜沒有一個 Keks｜餅乾 Keller｜地下室 Kerl｜傢伙 Kern｜核心 Kerze｜蠟燭 Kessel｜鍋爐 Ketzer｜異端 kicken｜踢
kiffen｜抽大麻 killen｜殺 Kind｜小孩 Kino｜電影院 kippen｜傾倒 Kirche｜教堂 Kissen｜枕頭、墊子 Kissingen｜基辛根（地名） Kiste｜箱子
Kitsch｜俗氣的東西 Kitt｜油灰、黏著劑 Kitzel｜癢、刺激 Klang｜聲響 Klappe｜蓋子 klappen｜翻、拍合 klappern｜喀噠響 Klaps｜輕拍 klären｜使清楚
Klasse｜班級、等級 Klassik｜古典音樂 Klatsch｜八卦 klatschen｜鼓掌；八卦 Klavier｜鋼琴 kleben｜黏 Kleber｜膠水 Kleid｜洋裝、衣服
kleiden｜穿衣 Kleider｜衣服 klein｜小的 klemmen｜夾 Klempner｜水管工 Klient｜客戶 Klinge｜刀刃 Klingel｜門鈴 klingen｜聽起來、響
Klinik｜診所 Klo｜廁所 klopfen｜敲 Klub｜俱樂部 klug｜聰明的 knacken｜喀嚓打開 Knall｜砰的一聲 knallen｜砰地響 Kneipe｜小酒館 knicken｜折
Knie｜膝蓋 Knochen｜骨頭 Knopf｜鈕扣 Knoten｜結 Koch｜廚師 Koffer｜行李箱 Kohl｜甘藍菜 Kohle｜煤 Kokos｜椰子 kollateral｜附帶的
Komfort｜舒適 Komiker｜喜劇演員 kommandieren｜指揮 Kommandite｜有限合夥 Kommando｜指揮 Kommission｜委員會 Kommunist｜共產主義者
komponieren｜作曲 König｜國王 Konserve｜罐頭 Konsul｜領事 Kontakt｜聯絡 Konto｜帳戶 Kontrolle｜控制、檢查 Kopf｜頭 Kopie｜影本
Korb｜籃子 Korea｜韓國 Korn｜穀物、顆粒 Körper｜身體 Kosmetik｜美容保養 kosten｜花費；品嚐 Kraftwagen｜汽車 Kram｜雜物 Krampf｜抽筋
Kranker｜病人 kratzen｜抓、刮 Kraut｜草藥、菜 Krebs｜癌症；蟹 Kredit｜貸款 kreieren｜創造 Kreis｜圓圈 kreisen｜繞圈 Kreuz｜十字
kriechen｜爬 Krieg｜戰爭 kriminal｜犯罪的 Krise｜危機 Krone｜王冠 krönen｜加冕 Kröte｜蟾蜍 Krug｜壺 Küche｜廚房 Kuchen｜蛋糕
Kugel｜球、子彈 kühl｜涼的 kühn｜大膽的 Kummer｜憂愁 Kumpe｜夥伴 kunden｜告知 Kunst｜藝術 kuppeln｜連接 Kur｜療養 Kür｜選擇 küren｜選出
Kurs｜課程；匯率 Kurve｜彎道 Kuss｜吻 küssen｜親吻 Küste｜海岸 Kutsche｜馬車 Labor｜實驗室 lachen｜笑 Lack｜漆 Lade｜抽屜 Laden｜商店
Lady｜淑女 lagern｜存放、紮營 Lampe｜燈 landen｜降落、登陸 lang｜長的 lange｜長久 langen｜伸到、夠到 langweilen｜使無聊 Lappen｜抹布
Lärm｜噪音 Larve｜幼蟲；面具 Laser｜雷射 Latein｜拉丁文 Laub｜樹葉 Lauf｜跑、過程 läufig｜跑動的 Laune｜心情 Laus｜蝨子 lauschen｜傾聽
Laut｜聲音 laut｜大聲的 Läuten｜鐘聲 läuten｜敲鐘 lebend｜活著的 lecken｜舔 leer｜空的 Legende｜傳說 Leib｜身體 Leiche｜屍體
leicht｜輕的、容易的 Leichtsinn｜輕率 Leid｜痛苦 leid｜痛苦的 Leiden｜痛苦 leiden｜受苦 leidig｜煩人的 Leine｜繩子 Leiter｜主管；梯子
lenken｜操控方向 letzen｜傷害（古） leuchten｜發光 leugnen｜否認 Leute｜人們 Leutnant｜少尉 Level｜等級 Licht｜光 licht｜明亮的
Lid｜眼皮 lieb｜親愛的 Liebe｜愛 lieben｜愛 liebhaben｜喜愛 Like｜按讚 lind｜溫和的 Linie｜線 link｜左邊的 Lippe｜嘴唇 List｜計謀
Liste｜名單 loben｜稱讚 Loch｜洞 Löcher｜洞 löcher｜洞 locken｜引誘 Löffel｜湯匙 Log｜日誌 Lok｜火車頭 London｜倫敦 Lord｜勳爵
löschen｜熄滅、刪除 Lot｜鉛垂 Lücke｜空隙 Luft｜空氣 Lüge｜謊言 lügen｜說謊 Lunch｜午餐 Lunge｜肺 Lust｜興致 lutschen｜吸吮 Macht｜權力
Mädchen｜女孩 Magen｜胃 Magie｜魔法 Magistrat｜市政府 Magnet｜磁鐵 Mäher｜割草機 Mahl｜一餐 mählich｜慢慢的 Makel｜瑕疵 Makler｜仲介
Mal｜次 mal｜次、倍 manch｜有些 Mann｜男人 Manöver｜演習 Mantel｜大衣 Märchen｜童話 Mark｜馬克；骨髓 Marke｜品牌、標記 markieren｜標記
Markt｜市場 Marschall｜元帥 Maschine｜機器 Maße｜尺寸 maßen｜程度 Maske｜面具 Maskotte｜吉祥物 Masse｜大量、群眾 Massel｜好運
massieren｜按摩 Mathematik｜數學 Matte｜墊子 Mauer｜牆 mauern｜砌牆 Maul｜（動物的）嘴 Maus｜老鼠 Mechanik｜機械學 Medizin｜醫學、藥
Meer｜海 Meier｜邁爾（姓）；…的傢伙 Meile｜英里 meiner｜我的 meisten｜大多數的 Meister｜大師、師傅 Melancholie｜憂鬱 Melone｜瓜
Menge｜數量、人群 Mensch｜人 Menschen｜人 menschen｜人 Meter｜公尺 metzeln｜屠殺 Metzger｜肉販 miau｜喵 mies｜差勁的 Miete｜租金
Milch｜牛奶 Militär｜軍隊 Milliarde｜十億 Million｜百萬 mindest｜最少的 Mine｜礦坑；地雷 Mineral｜礦物 Minister｜部長
Ministerium｜（政府）部 missen｜缺少 misshandeln｜虐待 Misstrauen｜不信任 mit｜和…一起 Mittag｜中午 Mittwoch｜星期三 Möbel｜家具
mobil｜可移動的 Mode｜時尚 Model｜模特兒 modern｜現代的 mögen｜喜歡 Monat｜月 Mond｜月亮 Montag｜星期一 Moral｜道德 Mord｜謀殺
Morgen｜早晨 morgen｜明天 Moskau｜莫斯科 motivieren｜激勵 Motor｜引擎 muh｜哞 Mühle｜磨坊 Müll｜垃圾 Müller｜磨坊主 Mumme｜面具
Mund｜嘴 munter｜有精神的 Münze｜硬幣 murren｜抱怨 Mus｜泥（食物） Muskel｜肌肉 muten｜期待 Mystik｜神秘主義 na｜嘿 Nabel｜肚臍
nachlässig｜隨便的 nächst｜下一個 Nächsten｜鄰人 Nacht｜夜晚 Nachzug｜隨後遷入 Nacken｜後頸 nackt｜裸的 Nagel｜釘子；指甲 nagen｜啃
nähen｜縫 nähern｜接近 Nahme｜拿、取 nähren｜餵養 Nahrung｜食物 Name｜名字 Namen｜名字 Narr｜傻瓜 Nase｜鼻子 national｜國家的
Neandertal｜尼安德塔（河谷） Nebel｜霧 neben｜在…旁邊 Neger｜黑人（冒犯語） neigen｜傾斜、傾向 nennen｜稱呼 Nerv｜神經 Nerven｜神經
nerven｜使人煩 Nest｜巢 Netz｜網 neu｜新的 neun｜九 Neurologie｜神經醫學 nicht｜不 nichts｜什麼都沒有 Nicker｜打盹 nie｜從不
nieder｜低下 nießen｜享用（古） nimmer｜再也不 Nobel｜諾貝爾 nobel｜高貴的 noch｜還 Nord｜北 normal｜正常的 Note｜成績；音符 Notiz｜筆記
Nudel｜麵條 Nummer｜號碼 Nuss｜堅果 Nutzen｜用處 nutzen｜使用 ob｜是否 Obdach｜住處 oben｜在上面 ober｜上面的 Obst｜水果 Ochs｜公牛
offiziell｜正式的 Offizier｜軍官 Öffner｜開…的工具 öfter｜較常 Ohr｜耳朵 Oktan｜辛烷 Öl｜油 Onkel｜叔叔 Oper｜歌劇 Operation｜手術
Oppenheim｜奧本海姆（地名） Optik｜光學 Orange｜柳橙 orange｜橘色的 ordentlich｜整齊的 Organisation｜組織 Ost｜東 Österreich｜奧地利
Paar｜一對 paar｜一對 Panik｜恐慌 Panzer｜坦克、裝甲 Papier｜紙 Papst｜教宗 Park｜公園 parken｜停車 Party｜派對 passen｜合適
Pasta｜膏、義大利麵 Pastor｜牧師 Pate｜教父 Patrone｜子彈、墨水匣 Pause｜休息 Pech｜倒楣；瀝青 Pein｜痛苦 Pelz｜毛皮 pennen｜睡（口）
Pension｜退休金；民宿 Person｜人 pervers｜變態的 Pfanne｜平底鍋 Pfarrer｜牧師 Pfeffer｜胡椒 pfeifen｜吹口哨 Pferd｜馬 Pfiff｜哨聲
Pflanze｜植物 Physik｜物理 Pilot｜飛行員 Pilz｜蘑菇 Pinsel｜畫筆 Pirat｜海盜 Pisse｜尿（粗） plan｜平的 planen｜計畫 Plastik｜塑膠；雕塑
platschen｜啪嗒濺水 platt｜扁平的 Platte｜板、唱片 platzen｜爆裂 plaudern｜聊天 Poker｜撲克 Pol｜極點 Polen｜波蘭 Polizei｜警察
poltern｜砰砰作響 Pop｜流行 Portugiese｜葡萄牙人 Post｜郵政 Posten｜職位、崗位 Pracht｜華麗 prägen｜壓印 prallen｜撞上
präsentieren｜展示 predigen｜講道 Preis｜價格、獎 Preise｜價格 prellen｜撞傷；詐騙 Premier｜總理 premier｜首要的 Presse｜新聞界；壓機
pressen｜壓 Prinz｜王子 Prinzess｜公主 privat｜私人的 probieren｜試 Produkt｜產品 produktiv｜有生產力的 Professor｜教授
Programm｜節目、程式 programmieren｜寫程式 prophezeien｜預言 protestieren｜抗議 Protz｜炫耀的人 Prügel｜毆打、棍子 Psyche｜心理
Psychiater｜精神科醫師 Psycho｜心理 Puder｜粉 Pulver｜粉末 Pumpe｜幫浦 Punkt｜點 Puppe｜娃娃 pusten｜吹氣 putzen｜清潔 Qual｜折磨
Quartier｜住處 quetschen｜擠壓 Rad｜輪子 radieren｜擦掉 Radio｜收音機 ragen｜聳立 Rahmen｜框架 Ramme｜打樁機 Rampe｜斜坡 ran｜靠近
Rand｜邊緣 Rang｜等級 raschen｜快速 Rasen｜草坪 rasen｜狂奔 rasieren｜刮鬍子 Rasse｜種族、品種 Rast｜休息 Rat｜建議；議會 Rate｜比率、分期款
Ratte｜老鼠 Raub｜搶劫 rauben｜搶 Rauch｜煙 rauchen｜抽菸 rauf｜上去 raus｜出去 Rausch｜醉、陶醉 Rave｜銳舞派對 reagieren｜反應
real｜真實的 recht｜正確的、右邊的 recken｜伸展 Redakteur｜編輯 Rede｜演說 Regen｜雨 Register｜登記簿 Reich｜帝國 reich｜富有的
reicher｜更豐富的 reif｜成熟的 Reifen｜輪胎 reifen｜成熟 Reihe｜排、系列 rein｜純的 reiten｜騎馬 Rekorder｜錄音機 Rektor｜校長
renken｜扭 Rennen｜賽跑 rennen｜跑 Reporter｜記者 Respekt｜尊重 Rest｜剩餘 reuen｜使後悔 Revanche｜復仇 Revier｜轄區
Rhythmus｜節奏 Richter｜法官 richtig｜正確的 riechen｜聞 Riese｜巨人 Rind｜牛 Ring｜戒指、環 ringen｜摔角、搏鬥 rinnen｜流 Riss｜裂縫
Ritter｜騎士 roboten｜做苦工 Rock｜裙子、外衣 Rohr｜管子 rollen｜滾 Rom｜羅馬 Romantik｜浪漫 Röntgen｜X光 röntgen｜照X光 Rose｜玫瑰
Rost｜鏽 rotten｜腐爛 Rottweil｜羅特韋爾（地名） Rotz｜鼻涕 Ruck｜猛然一拉 Rücken｜背 rücken｜移動、挪 Ruhe｜安靜、休息 ruhen｜休息
rühmen｜讚揚 rühren｜攪動 Ruin｜毀滅 rumpeln｜隆隆作響 rund｜圓的 runter｜下去 Russe｜俄國人 rutschen｜滑 Saal｜大廳 sabotieren｜破壞
Sack｜袋子 Saft｜果汁 Sage｜傳說 Säge｜鋸子 Sahne｜鮮奶油 Salat｜沙拉 Salbe｜藥膏 Salicylsäure｜水楊酸 Salon｜沙龍 Samen｜種子
sammeln｜收集 Samstag｜星期六 Sand｜沙 sanft｜溫柔的 Sang｜歌唱 Sanität｜醫護 Sattel｜馬鞍 Sau｜母豬 sauber｜乾淨的 sauer｜酸的
saufen｜喝（粗） saugen｜吸 säugen｜哺乳 Sauger｜吸…的東西 Säule｜柱子 säumen｜拖延 scannen｜掃描 Schäbe｜疥癬（古） Schach｜西洋棋
Schachtel｜盒子 Schädel｜頭骨 Schaf｜綿羊 Schall｜聲音 Scham｜羞恥 Schande｜恥辱 Schatten｜陰影 schatten｜投下陰影 Schatz｜寶物
Schau｜展示 Schaukel｜鞦韆 Schaum｜泡沫 Scheibe｜片、圓盤 Schein｜光；證件 Scheiß｜屎、爛東西（粗） scheiß｜爛（粗） Scheiße｜屎（粗）
scheißen｜拉屎（粗） Scheit｜木柴 Schelle｜鈴；銬環 Schenkel｜大腿 schenken｜贈送 scheu｜害羞的、怕生的 Scheuche｜嚇走…的東西
scheuchen｜嚇走 Schicht｜層；輪班 schief｜斜的 Schiene｜軌道 Schiff｜船 Schild｜牌子、盾 Schirm｜傘、屏 Schlacht｜戰役
schlachten｜宰殺 Schlaf｜睡眠 schlafen｜睡 Schlag｜打擊 schlagbar｜可以打敗的 schlampen｜馬虎做事 Schlange｜蛇；隊伍 schlapp｜無力的
schlau｜聰明的 Schlauch｜軟管 schleichen｜悄悄走 Schleier｜面紗 Schleife｜蝴蝶結 schleifen｜磨；拖 Schleim｜黏液
schleimen｜黏液；奉承 schleppen｜拖 schleudern｜甩 Schleuse｜水閘 schlicht｜簡樸的 schlimm｜糟糕的 schlingen｜纏繞
schlitzen｜劃開 schlucken｜吞 Schlumpf｜藍色小精靈 Schluss｜結束 schlussfolgern｜推論 schmeicheln｜奉承 schmeichen｜討好
schmeißen｜丟 schmettern｜用力摔 Schmiere｜油污 Schminke｜化妝品 Schmuck｜首飾 schmuggeln｜走私 Schmutz｜污垢 schmutzen｜弄髒
schnallen｜扣上 schnaufen｜喘氣 Schnee｜雪 schnell｜快的 schnellsten｜最快的 Schnitz｜切片 schnitzen｜雕刻 Schnuppe｜燭花
Schnur｜繩子 schnurren｜（貓）呼嚕 Schock｜震驚 Schoko｜巧克力 schön｜美的 schonen｜愛惜 Schopf｜頭髮 schöpfen｜舀、汲取
Schornstein｜煙囪 Schoß｜大腿上、懷裡 schräg｜斜的 Schrank｜櫃子 Schraube｜螺絲 schreien｜喊叫 Schriftsteller｜作家 Schritt｜步伐
Schrot｜霰彈、粗粒 Schrott｜廢鐵 Schub｜推力 schüchtern｜害羞的 Schuh｜鞋 schulden｜欠 Schule｜學校 Schuss｜射擊 schütten｜倒、灑
schüttern｜震動 Schütze｜射手 schwach｜弱的 Schwader｜一排割下的草；隊 Schwager｜姐夫、妹夫、大舅子 schwanger｜懷孕的 Schwanz｜尾巴
Schwarm｜群 schwärmen｜成群；迷戀 schwarz｜黑的 schwatzen｜閒聊 schwätzen｜閒聊 Schwein｜豬 Schweine｜豬 Schweiz｜瑞士
schwellen｜腫脹 schwer｜重的、難的 Schwester｜姐妹 schwimmen｜游泳 schwindeln｜頭暈；騙人 schwitzen｜流汗 schwören｜發誓 sechs｜六
See｜湖；海 Seele｜靈魂 Seife｜肥皂 Sein｜存在 sein｜是；存在 seit｜自從 Sekretär｜秘書 selbe｜同一個 Selbst｜自我 selbst｜自己、本身
selig｜極幸福的 seltsam｜奇怪的 Senator｜參議員 senden｜寄送、播送 Senkel｜繩帶 senken｜降低 Serie｜系列 Service｜服務 seufzen｜嘆氣
Sex｜性 sexual｜性的 sexuell｜性的 sichern｜保護、確保 Sicht｜視線、看 sieben｜七 siedeln｜定居 Sieg｜勝利 siegeln｜蓋印封上
siegen｜勝利 Signal｜信號 singen｜唱 sinken｜下沉 sinnen｜思索 sinnig｜有意義的 Sklave｜奴隸 Skrupel｜顧忌 so｜這樣 sofort｜立刻
Sohle｜鞋底、底部 Sohn｜兒子 Sommer｜夏天 sondern｜分開；而是 Sonne｜太陽 sonst｜否則、其他 sorgen｜擔心、照料 Soße｜醬汁 Sowjet｜蘇維埃
spähen｜窺探 Spanien｜西班牙 Spaß｜樂趣 spät｜晚的 späteste｜最晚的 Spatz｜麻雀 spazieren｜散步 Speicher｜儲藏處 Speise｜食物、菜餚
Sperre｜封鎖、障礙 sperren｜封鎖、鎖住 spezial｜特別的 Sphäre｜領域、球體 Spiel｜遊戲、比賽 spielen｜玩 Spieß｜烤肉叉 Spion｜間諜 Spitz｜尖端
spitz｜尖的 Spitze｜尖端、頂尖 Splitter｜碎片 Sport｜運動 Spot｜短片廣告 spotten｜嘲笑 sprengen｜炸開 sprich｜說 spritzen｜噴、注射
Sprosse｜梯級；斑 sprühen｜噴灑 spucken｜吐口水 Spuk｜鬼魂出沒 Spule｜線圈 spülen｜沖洗 Spur｜痕跡、車道 Stab｜棒子；幕僚 stabil｜穩定的
Stachel｜刺 Staffel｜（影集）一季；接力隊 Stall｜畜舍 Stamm｜樹幹、部族 stammen｜來自 Stand｜狀態、站立 Stange｜桿 Stapel｜堆、疊 Star｜明星
stark｜強的 starr｜僵硬的 starren｜盯著看 Start｜開始、起跑 starten｜啟動 Station｜站 Statt｜地方 statt｜代替 Stätte｜場所
statten｜配備 Status｜狀態 Staub｜灰塵 stauchen｜壓縮 stauen｜堆放、堵住 stehlen｜偷 steif｜僵硬的 Steig｜小徑 steigern｜提高
Stein｜石頭 Stelle｜地方、位置 Stempel｜印章 Steuer｜稅；方向盤 steuern｜駕駛、控制 Stich｜刺 sticken｜刺繡 Stiefel｜靴子 Stift｜筆
stiften｜創立、捐助 Stil｜風格 stimmen｜使一致；投票 stinken｜發臭 Stock｜棍子；樓層 stopfen｜塞 Stopp｜停止 Stöpsel｜塞子
Strahl｜光線、射線 Strand｜海灘 Straße｜街道 Strauß｜花束；鴕鳥 strecken｜伸展 Streich｜擊打；惡作劇 Streicher｜到處晃的人；弦樂手
Streife｜巡邏 Streik｜罷工 streng｜嚴格的 Stress｜壓力 streuen｜撒 Strich｜線、筆劃 stricken｜編織 Stripper｜脫衣舞者 Stroh｜稻草
Strom｜電流；大河 strömen｜湧流 Strumpf｜長襪 Stube｜房間 Stück｜塊、件 stückeln｜切成小塊 Student｜大學生 Studenten｜大學生
Studio｜工作室 Stufe｜階梯、階段 Stuhl｜椅子 stumm｜啞的 Stummel｜殘段 Stumpf｜殘樁 stumpf｜鈍的 Stunde｜小時 Stunden｜小時 Sturm｜暴風
Sturz｜跌落 stürzen｜跌落、衝 Stütz｜支撐 stutzen｜修剪；愣住 Süd｜南 summen｜嗡嗡響 Sumpf｜沼澤 Sünde｜罪 super｜超棒的 Suppe｜湯
Symbol｜象徵 Sympathie｜好感 Syrien｜敘利亞 System｜系統 Szene｜場景 Tablette｜藥片 Tadel｜責備 Tafel｜黑板、桌 Tag｜白天、日 Tage｜日子
tagen｜開會 Takt｜節拍；分寸 Tank｜油箱 Tante｜阿姨 Tanz｜舞蹈 tanzen｜跳舞 Tape｜膠帶 tapfer｜勇敢的 tappen｜摸索著走 tarnen｜偽裝
Tasche｜包、口袋 Tasse｜杯子 tätigen｜進行 tätowieren｜刺青 taub｜聾的 Tausend｜千 tausend｜千 Taxi｜計程車 Tee｜茶 teils｜部分
Telefon｜電話 Telepathie｜心電感應 Teller｜盤子 Tennis｜網球 Termin｜約定的時間 Terror｜恐怖 Test｜測試 Teufel｜魔鬼 Text｜文字
Theater｜劇院 Therapeut｜治療師 Therapie｜治療 Thron｜王位 Ticket｜票 tief｜深的 Tier｜動物 Tiger｜老虎 Tisch｜桌子 Titel｜頭銜、標題
titeln｜下標題 Toilette｜廁所 toll｜很棒的；瘋的 Tomate｜番茄 Ton｜聲音、語氣 tönen｜發出聲音 Tonne｜桶；公噸 Topf｜鍋 Tor｜大門；球門
Torte｜奶油蛋糕 tot｜死的 Tote｜死者 Tour｜旅程 Tracht｜服裝 Train｜訓練 train｜訓練 Trainer｜教練 Training｜訓練 trampen｜搭便車
Träne｜眼淚 tränken｜浸濕、餵水 Traube｜葡萄 Trauer｜悲傷、哀悼 trauern｜哀悼 trennen｜分開 Treppe｜樓梯 treu｜忠誠的 Trick｜把戲
trocken｜乾的 Trommel｜鼓 Trost｜安慰 Trottel｜笨蛋 Trotz｜倔強 trotz｜儘管 trüb｜混濁的 trügen｜欺騙 Truhe｜箱子 Trümmer｜廢墟
Trumpf｜王牌 trunken｜醉的 Trupp｜小隊 Trut｜火雞 Tuch｜布 Tücke｜陰險 Tunnel｜隧道 Tür｜門 Türke｜土耳其人 Turm｜塔 turnen｜做體操
Turtel｜斑鳩 Tüte｜袋子 Twitter｜推特 Tyrann｜暴君 Übel｜禍害 übel｜壞的 über｜在…上方、關於 überheben｜免除；自大 überlegt｜考慮過的
Uhr｜時鐘 um｜圍繞、為了 und｜和 ungerecht｜不公平的 Unheil｜災禍 unter｜在…下 unterbrochen｜中斷的 Unterhalt｜生活費 Urlaub｜休假
Valentin｜情人節（聖瓦倫丁） vegan｜純素的 verändert｜改變了的 Verdächtiger｜嫌疑人 verdammen｜譴責、詛咒 verdammt｜該死的 verdauen｜消化
vergangen｜過去的 Vergießen｜灑出 vergießen｜灑出 Verhalten｜行為 verhalten｜表現 verleumden｜誹謗 verlobt｜訂婚的
Vernunft｜理性 verpflegen｜供餐 Verrat｜背叛 Verräter｜叛徒 verrückt｜瘋的 Versagen｜失靈、失敗 versagen｜失靈、失敗
versammeln｜聚集 verschämt｜害羞的 Verschiedenheit｜差異 Verschwörer｜陰謀者 versehrt｜受傷的 versöhnen｜和解
versprechend｜有希望的 Versuch｜嘗試 verwandt｜有親戚關係的 verzeihlich｜可原諒的 verzweifeln｜絕望 Video｜影片 Vieh｜牲畜 viel｜多
vier｜四 Viertel｜四分之一 Visite｜拜訪、巡房 Vogel｜鳥 von｜從、的 vor｜在…前 vorahnen｜預感 vorladen｜傳喚 wach｜醒著的 Wache｜守衛
Wacht｜守衛 Wächter｜守衛 wackeln｜搖晃 Wagen｜車 wagen｜敢 Wahn｜妄想 während｜在…期間 wahrhaft｜真實的 Wahrheit｜真相
wahrsagen｜算命 Waise｜孤兒 Wald｜森林 walken｜揉壓 wallen｜翻騰 walzen｜輾壓 Wand｜牆 wandeln｜改變 Wanne｜浴缸 Ware｜商品
warm｜溫暖的 wärmen｜使溫暖 Warze｜疣 waschen｜洗 Wasser｜水 Web｜網路 Wechsel｜更換 wecken｜叫醒 Weg｜路 weg｜離開、不見 wegen｜因為
wegs｜路 Weh｜疼痛 weh｜痛的 Wehr｜防衛 wehren｜抵抗 weich｜軟的 weichen｜退讓 Weide｜牧場；柳樹 weihen｜奉獻給 Weihnacht｜聖誕節
weihnacht｜聖誕節 Weihnachten｜聖誕節 Wein｜葡萄酒 weis｜知曉的 weiß｜白的 Weise｜方式 weise｜有智慧的 weitern｜擴大 Welle｜波浪
Wende｜轉折 wendig｜靈活的 wer｜誰 werden｜變成 Werfer｜投擲者 werken｜做手工 Werker｜工作者 wert｜有價值的 West｜西 wetten｜打賭
wichsen｜上蠟；自慰（粗） Wicht｜小傢伙 wichtigtun｜裝重要 wider｜違反 wie｜如何、像 wiegen｜重…；搖 Wien｜維也納 wild｜野的 Wind｜風
winden｜纏繞 Winkel｜角度 Winter｜冬天 Wirbel｜漩渦 wirr｜混亂的 wischen｜擦 wissend｜知道的 Witwe｜寡婦 Witz｜笑話 Woche｜星期
Wochen｜星期 Wohl｜福祉 wohl｜好、舒適 Wolle｜羊毛 Worträtsel｜字謎 wühlen｜翻找 Wunde｜傷口 Wunder｜奇蹟 wundern｜使驚訝 Wunsch｜願望
Würde｜尊嚴 Würden｜尊嚴 Würfel｜骰子、方塊 würgen｜勒、噎 Wurm｜蟲 Wurst｜香腸 Wurz｜植物的根、香草 wüst｜荒涼的 Wut｜憤怒 wüten｜發怒
Zahl｜數字 zählen｜數 Zahn｜牙齒 Zapfen｜塞子、錐狀物 zapfen｜汲取（酒） zart｜柔嫩的 Zauber｜魔法 zaubern｜變魔術 zehn｜十 zehren｜消耗
Zeile｜行 Zelle｜細胞；小房間 Zelt｜帳篷 zerren｜拉扯 zertrennen｜拆開 Zettel｜紙條 Zeug｜東西、用具 Zicke｜母山羊；潑辣女 Ziege｜山羊
ziemen｜合乎禮節 Zier｜裝飾 Ziffern｜數字 Zimmer｜房間 zocken｜賭 Zoll｜關稅 Zone｜區域 Zorn｜憤怒 Zucht｜飼養；紀律 zücken｜抽出
Zug｜火車；拉 zuneigen｜傾向、喜愛 Zunge｜舌頭 zur｜到… Zusatz｜附加物 Zwang｜強迫 zwanzig｜二十 Zweck｜目的 Zweifel｜懷疑
zweifels｜懷疑 Zweig｜樹枝 Zwerg｜矮人 Zwiebel｜洋蔥 Zwielicht｜昏暗的光 Zwilling｜雙胞胎 zwingen｜強迫 zwischen｜在…之間
`);
