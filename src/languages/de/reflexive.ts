/**
 * Verbs that mean something else with sich: zeichnet sich ab is what can be seen coming, not a
 * drawing. The dictionary has that as one of its later senses, in English. Those the word lists
 * have with sich (sich verlaufen) are not here. In brackets what follows the verb.
 */
import type { WordEntry } from '../../core/types';
import { entriesOf, lemmasFor, type DeDict } from './dict';
import { AUX, clausesOf, JOINS } from './participle';

export const REFLEXIVE: ReadonlyMap<string, string> = new Map(`
abarbeiten｜拚命工作；費力對付（an） abfinden｜接受、認了（mit） abflachen｜趨緩 abgewöhnen｜戒掉、改掉 abmelden｜登出、取消登記 abnutzen｜磨損 abregen｜冷靜下來
abschotten｜封閉自己、與外界隔絕（von） abseilen｜垂降；（口）開溜 absetzen｜逃往國外；與…拉開距離（von） absichern｜保障自己（gegen） abspielen｜發生、進行 abwechseln｜輪流 abwenden｜轉過身、背棄（von） abzeichnen｜顯現、（趨勢）看得出來
amüsieren｜玩得開心；覺得好笑（über） anbahnen｜即將發生、醞釀中 anbieten｜很適合、值得考慮；自願幫忙 aneignen｜學會、據為己有 anfreunden｜交朋友；慢慢接受（mit） anfühlen｜摸起來、感覺起來 angewöhnen｜養成（習慣）
ängstigen｜擔憂、害怕（um／vor） anhören｜聽起來；仔細聽 anlegen｜槓上、起衝突（mit） anmaßen｜擅自、自以為有權 anmelden｜報名、登記 annähern｜接近、趨近（an） annehmen｜關心、負責處理（+Gen） anpassen｜適應（an） ansammeln｜累積、積聚
anschleichen｜偷偷靠近 anschnallen｜繫好安全帶 ansehen｜仔細看、看（影片、展覽） ansiedeln｜定居、（企業）進駐 anspannen｜繃緊 anstellen｜排隊；裝作、表現得 anstrengen｜努力、使勁 antun｜傷害自己、自殺（委婉）
anziehen｜穿衣服 arrangieren｜達成妥協、將就（mit） aufblähen｜膨脹；自大 aufführen｜（不好的）表現、舉止 aufgeben｜自暴自棄 aufhalten｜停留、待在 aufheitern｜放晴；開朗起來 auflehnen｜反抗（gegen） auflösen｜解散、消散；溶解
aufmachen｜動身、出發 aufopfern｜犧牲奉獻（für） aufreiben｜耗盡心力 aufrichten｜站直、坐起來；振作 aufspielen｜擺架子、逞威風 auftun｜（機會、裂縫）出現、展開 auftürmen｜高高堆起 ausbreiten｜蔓延、擴散
ausdehnen｜擴大、延伸（auf） auseinandersetzen｜深入探討、面對（mit） ausgleichen｜互相抵銷 ausleben｜盡情發揮 ausmalen｜想像 ausprägen｜（特徵）形成、顯現 ausrechnen｜估算（自己的機會） ausruhen｜休息
ausschließen｜互相矛盾、不能並存；把自己鎖在門外 aussprechen｜表態支持、反對（für／gegen）；把話說開 austoben｜盡情玩鬧、發洩 ausweinen｜痛哭一場 ausweiten｜擴大 auswirken｜產生影響（auf） auszahlen｜值得、有回報
bahnen｜開出（一條路） bedienen｜利用（+Gen）；自己取用 beeilen｜趕快、加快 befassen｜處理、探討（mit） befreien｜掙脫、擺脫（von） begeistern｜熱衷、著迷（für） begnügen｜滿足於、將就（mit） begreifen｜把自己看作（als）
behaupten｜站穩腳步、不被淘汰 behelfen｜將就、湊合（mit） beherrschen｜克制自己 beißen｜（顏色）不搭；互相矛盾 beklagen｜抱怨、投訴（über） bekleckern｜把自己弄髒 bekriegen｜互相攻打 belaufen｜總計達（auf） bequemen｜總算肯（做某事）
beraten｜商議（mit） bereichern｜圖利自己、發財（an） bereiterklären｜同意、表示願意（zu） berufen｜援引、以…為依據（auf） beruhigen｜平靜下來 besaufen｜喝得爛醉 beschränken｜限於、只做（auf） besinnen｜思考、想起（auf） bessern｜好轉
bestätigen｜得到證實 betrinken｜喝醉 beugen｜彎腰；屈服（+Dat） bewaffnen｜武裝自己 bewahrheiten｜成真、得到證實 bewähren｜證明可靠、經得起考驗 bewegen｜動、移動；運動 bewölken｜轉為多雲 bezeichnen｜自稱（als） beziffern｜總計達（auf）
biegen｜彎曲 bieten｜（機會）出現 bilden｜形成；進修 brüsten｜自誇（mit） bücken｜彎腰 davonmachen｜溜走 decken｜吻合、一致（mit） denken｜料到、心想 distanzieren｜與…劃清界線（von） drängen｜推擠、擠向 drehen｜轉、旋轉；關於（um）
ducken｜低頭閃避、蹲低 durchringen｜終於下定決心（zu） durchschlagen｜勉強維生 eignen｜適合（für／zu） einbilden｜憑空想像；自負（auf） einbürgern｜成為慣例、普及 einfangen｜染上（病）、招來 einfinden｜到場、到達
einfühlen｜設身處地、體會（in） eingraben｜埋進、鑽進；深深印在 einnisten｜築巢；賴著不走 einprägen｜牢牢記住 einschalten｜介入、插手 einschleichen｜悄悄混入 einschleimen｜拍馬屁、討好（bei）
einschränken｜節省開支 einspielen｜上軌道、有默契 einstellen｜準備好面對、適應（auf）；（結果）出現 empfehlen｜是明智的、值得推薦 empören｜憤慨（über） engagieren｜投入、積極參與（für） entfalten｜展開、充分發揮 entfernen｜離開、遠離（von）
entgegenstellen｜反對、阻擋（+Dat） enthalten｜棄權；克制不做（+Gen） enthüllen｜顯露出來 entladen｜（情緒、雷雨）爆發 entledigen｜擺脫、脫掉（+Gen） entpuppen｜結果原來是（als） entrüsten｜憤慨（über） entsinnen｜記得、想起（+Gen）
entspannen｜放鬆；緩和 entwickeln｜發展、逐漸形成 entzünden｜發炎；因…引發（an） entzweien｜鬧翻 erbarmen｜憐憫（+Gen） erbrechen｜嘔吐 erfreuen｜享有（+Gen）；以…為樂（an） erfüllen｜實現、成真 ergänzen｜互補
ergehen｜長篇大論（in） ergießen｜湧入、流入（in） erhängen｜上吊 erhitzen｜變熱；激動起來 erhöhen｜升高、增加 erkälten｜感冒 ernähren｜以…為食、靠…維生（von） erschrecken｜嚇一跳 ersparen｜省掉、免去（麻煩） erstrecken｜延伸、涵蓋（auf／über）
erübrigen｜變得多餘、沒有必要 erwärmen｜變暖；對…產生興趣（für） etablieren｜站穩地位、確立 fangen｜恢復鎮定、站穩 fernhalten｜避開、不靠近（von） fertigmachen｜準備好 festhalten｜抓住、扶好（an） festlegen｜表態、確定下來（auf）
flüchten｜逃到、躲進（in） fortbilden｜進修 fortsetzen｜持續下去 fragen｜納悶、自問 fügen｜順從（+Dat） fühlen｜覺得（自己）… gabeln｜分岔 gedulden｜耐心等待 genieren｜難為情、不好意思 gesellen｜加入、湊過來（zu） getrauen｜敢
gleichen｜彼此相像 gliedern｜分成（in） gruseln｜覺得毛骨悚然（vor） gründen｜以…為根據（auf） halten｜自認為（für）；遵守（an）；維持住 häufen｜越來越多、頻繁發生 häuten｜蛻皮 heben｜升起、抬升 heraushalten｜不介入（aus） herausnehmen｜擅自、膽敢
herausputzen｜盛裝打扮 herausstellen｜結果發現、證明（是） herumschlagen｜跟…糾纏、傷腦筋（mit） herumsprechen｜（消息）傳開 herumtreiben｜四處遊蕩、鬼混 hervortun｜表現突出；愛現 hingeben｜沉浸於、獻身於（+Dat）
hinlegen｜躺下 hinknien｜跪下 hinsetzen｜坐下 hinwegsetzen｜無視、不顧（über） hinziehen｜拖延很久 hocharbeiten｜一步步往上爬 holen｜（給自己）去拿；染上（病） hüten｜當心、避免（vor） infizieren｜被感染（mit） informieren｜查資料、了解（über）
irren｜弄錯、搞錯 jähren｜滿週年 klammern｜緊抓不放（an） krankmelden｜請病假 kurzschließen｜（口）私下聯絡、商量（mit） langweilen｜覺得無聊 lassen｜可以（被）…；讓人（對自己）… legen｜躺下；平息 lehnen｜靠著（an）
leisten｜買得起、負擔得起 lesen｜讀起來（…） lichten｜變稀疏；（霧）散去 lohnen｜值得 lösen｜鬆脫、脫離（von） losreißen｜掙脫、捨得離開（von） lossagen｜決裂、脫離（von） mausern｜蛻變成（zu）；換羽 mäßigen｜節制、克制 mehren｜增多
melden｜報到、聯絡、出聲回應 messen｜較量（mit） mühen｜費力、努力 nähern｜接近、靠近（+Dat） neigen｜傾斜；接近（尾聲） niederlassen｜定居、開業；坐下 niederschlagen｜反映在（in） normalisieren｜恢復正常 offenbaren｜顯露出來；吐露心事
öffnen｜打開、敞開 orientieren｜辨認方向；以…為準（an） outen｜出櫃、公開承認 paaren｜交配 präsentieren｜展現自己、亮相 produzieren｜愛現、出風頭 prügeln｜打架 qualifizieren｜取得資格、晉級（für） quetschen｜擠進去
rächen｜報仇（an）；帶來惡果 räuspern｜清喉嚨 raushalten｜不介入（aus） rechnen｜划算、有利潤 rechtfertigen｜為自己辯解 recken｜伸展身體 regen｜動；（疑問、抵抗）開始出現 reihen｜排成一列 reimen｜押韻 reinhängen｜（口）全力投入
rentieren｜划算、有收益 retten｜逃生、脫險 revanchieren｜回報；報復 richten｜針對、朝向（an／gegen）；取決於（nach） röten｜變紅 rühmen｜自誇（+Gen） rühren｜動、有動靜 sammeln｜聚集；集中精神 schämen｜感到羞愧（für）
scheiden｜（lassen）離婚 scheren｜在乎（um，多用否定）；滾開 scheuen｜顧忌、不敢（vor） schicken｜合乎禮節（多用否定） schleichen｜悄悄溜走、溜進 schließen｜關上、閉合 schonen｜休養、別太累 schützen｜保護自己、防備（vor）
senken｜下降、下沉 solidarisieren｜聲援（mit） sonnen｜曬太陽 spalten｜分裂 sparen｜省了、不必費（力氣、話） spezialisieren｜專攻、專精（auf） spiegeln｜映照；反映在（in） sputen｜趕快 stabilisieren｜穩定下來 stärken｜吃點東西補充體力
starkmachen｜大力支持、爭取（für） stauen｜堵塞、積聚 stehlen｜偷偷溜走 stellen｜自首；面對（+Dat）；（問題）出現 stemmen｜頂住、抗拒（gegen） stoßen｜撞到；對…反感（an） sträuben｜抗拒（gegen） strecken｜伸懶腰、舒展
stützen｜以…為依據、倚靠（auf） summieren｜累計達（auf） täuschen｜弄錯、看錯 trauen｜敢 treffen｜見面、碰面 tummeln｜嬉戲、來回穿梭 türmen｜堆積如山 überarbeiten｜工作過度 übergeben｜嘔吐 überheben｜自不量力；搬重物受傷
überleben｜過時 überlegen｜考慮、想清楚 übernehmen｜逞強、負擔過重 überschulden｜負債累累 überwerfen｜鬧翻（mit） überzeugen｜親自確認（von） umbringen｜自殺 umdrehen｜轉身、回頭 umkleiden｜換衣服 umschauen｜環顧四周、逛逛
umstellen｜適應、改變習慣（auf） unterreden｜商談 unterscheiden｜有區別、不同（von） unterstehen｜膽敢 unterwerfen｜屈服、服從（+Dat） unterziehen｜接受（手術、檢查）（+Dat） verabreden｜約好見面（mit） verändern｜改變、變化
verantworten｜出面負責、受審（für） verbeißen｜咬住不放、埋頭於（in） verbessern｜變好、進步 verbeugen｜鞠躬 verbiegen｜彎掉 verbitten｜不容許、嚴正拒絕 verbreiten｜蔓延、傳開 verbrennen｜燒傷、燙傷 verbünden｜結盟（mit） verbürgen｜擔保（für）
verdichten｜（跡象）越來越明確 verdoppeln｜翻倍 verdreifachen｜增為三倍 verdrücken｜（口）溜走 vereinfachen｜變簡單 verengen｜變窄 verfangen｜纏住、陷入（in） verfeinden｜結怨、反目（mit） verfünffachen｜增為五倍
vergehen｜侵犯（an）；違反（gegen） vergewissern｜確認、弄清楚（+Gen） vergnügen｜玩樂、消遣 vergrößern｜變大、擴大 vergucken｜看錯；（口）愛上（in） verheddern｜纏在一起；說話打結 verheiraten｜結婚（mit） verirren｜迷路
verkalkulieren｜算錯、估計錯誤 verkaufen｜賣得（好、不好） verkleinern｜變小 verklemmen｜卡住 verkneifen｜忍住、克制 verkriechen｜躲起來 verkürzen｜縮短、變短 verlagern｜轉移 verlängern｜延長、變長 verlesen｜唸錯、看錯
verletzen｜受傷 verlieren｜漸漸消失；迷失 verloben｜訂婚（mit） vermählen｜結婚（書面） vermehren｜繁殖；增加 vermessen｜量錯 vermischen｜混在一起 vermummen｜蒙面 verneigen｜鞠躬致意（vor） verpflichten｜承諾、保證（zu）
verrennen｜鑽牛角尖（in） verringern｜減少、變小 versammeln｜聚集、集合 verschärfen｜加劇、惡化 verschieben｜延後；移位 verschlechtern｜惡化 verschlimmern｜惡化 verschlucken｜嗆到 verschnaufen｜喘口氣 verschulden｜負債
verschwören｜密謀（gegen） versichern｜確認、弄清楚（+Gen） versöhnen｜和好（mit） verspannen｜（肌肉）緊繃 verständigen｜溝通；達成協議（auf） verstärken｜增強、加劇 verstecken｜躲起來 verstopfen｜堵住 verteilen｜分散、分布
vertun｜弄錯 vervielfachen｜大幅增加、倍增 vervierfachen｜增為四倍 verwahren｜強烈抗議（gegen） verwandeln｜變成（in） verwenden｜替人說情（für） verzählen｜數錯 verzehnfachen｜增為十倍 verzehren｜渴望、思念（nach） verziehen｜散去、溜走；變形
verzögern｜延遲、延誤 vollziehen｜發生、進行（書面） vorbehalten｜保留（權利） vorbeugen｜往前傾 vordrängeln｜插隊 vorknöpfen｜（口）找來訓一頓 wagen｜敢去、敢碰（an） wälzen｜翻滾 wandeln｜轉變 wappnen｜做好準備（gegen）
weiden｜幸災樂禍地看（an） weiten｜擴大、變寬 widerspiegeln｜反映在（in） widersprechen｜自相矛盾 widmen｜投入、專心於（+Dat） wiederholen｜重演、重複 wiedersehen｜再見面 winden｜扭動；蜿蜒 wohlfühlen｜覺得自在、舒服
wünschen｜想要、希望得到 zanken｜吵架 zeigen｜顯示出、看得出來 zerstreiten｜吵翻、鬧翻 zerstreuen｜散開；消遣 ziehen｜拖很久；延伸 zieren｜扭捏、裝客氣 zubewegen｜朝…移動（auf） zufriedengeben｜滿足於、罷休（mit） zulegen｜（給自己）添購
zurechtfinden｜找到方向、適應 zurechtmachen｜打扮 zurückhalten｜克制、保留 zurücklehnen｜往後靠、放鬆 zurückmelden｜回覆；歸隊 zurückziehen｜退出、撤離；獨處 zusammenbrauen｜（風暴、災禍）醞釀 zusammenreißen｜振作、克制自己
zusammenschließen｜聯合、合併 zusammensetzen｜由…組成（aus）；坐下來談 zusammentun｜聯手、合夥 zusammenziehen｜收縮；（雲）聚集 zuspitzen｜（情勢）惡化、升高 zuwenden｜轉向、開始關注（+Dat） zuziehen｜受（傷）、染上（病）；招來
`.trim().split(/\s+/).map((x) => x.split('｜') as [string, string]));

/** English where the dictionary has none for sich, or a rarer sense first. */
const ENGLISH: ReadonlyMap<string, string> = new Map(`
abmelden: to sign off
abnutzen: to wear out
amüsieren: to enjoy oneself; to be amused
ausdehnen: to expand, to extend
begreifen: to see oneself
beraten: to confer
bewegen: to move
drängen: to crowd, to push
eingraben: to dig in
einstellen: to prepare, to adjust; to appear
ersparen: to spare oneself
fortbilden: to continue one's education
fragen: to wonder
hinknien: to kneel down
hinwegsetzen: to disregard
krankmelden: to call in sick
lehnen: to lean
nähern: to approach
raushalten: to stay out of it
reimen: to rhyme
schämen: to be ashamed
schleichen: to sneak
sparen: to save oneself
sputen: to hurry
überleben: to become outdated
verschnaufen: to catch one's breath
wiedersehen: to meet again
zusammenziehen: to contract; to gather
absetzen: to flee abroad; to set oneself apart
absichern: to cover oneself
abzeichnen: to become apparent; to stand out
aneignen: to acquire; to appropriate
anhören: to sound; to listen to
anmelden: to register, to sign up
annähern: to approach, to converge
antun: to harm oneself
aufreiben: to wear oneself out
ausbreiten: to spread
ausgleichen: to cancel each other out
ausschließen: to be mutually exclusive; to lock oneself out
aussprechen: to speak out for or against; to talk it out
auswirken: to have an effect
bedienen: to make use of; to help oneself
bereichern: to enrich oneself
bessern: to improve
bestätigen: to be confirmed
bewaffnen: to arm oneself
beziffern: to amount to
bilden: to form; to educate oneself
decken: to coincide
denken: to think to oneself, to expect
distanzieren: to distance oneself
drehen: to turn; to be about
durchschlagen: to scrape by
einbürgern: to become established
einschränken: to cut back
einspielen: to settle into a routine
empfehlen: to be advisable
entfalten: to unfold, to develop fully
entladen: to erupt, to discharge
entpuppen: to turn out to be
entwickeln: to develop
entzünden: to become inflamed; to be sparked by
ergänzen: to complement each other
erhöhen: to increase
ernähren: to feed on, to live on
etablieren: to establish oneself
fangen: to regain one's composure or balance
fortsetzen: to continue
fügen: to comply
gliedern: to be divided into
gründen: to be based on
halten: to consider oneself; to keep to; to last
häufen: to become more frequent, to pile up
herausstellen: to turn out
hingeben: to devote oneself, to abandon oneself
jähren: to have its anniversary
lassen: can be (done); to have (something done)
legen: to lie down; to subside
lösen: to come loose, to detach oneself
lossagen: to break away
mausern: to turn into; to moult
melden: to report, to get in touch
neigen: to lean; to draw to a close
niederlassen: to settle, to set up in business; to sit down
niederschlagen: to be reflected
öffnen: to open
präsentieren: to present oneself
richten: to be directed at; to depend on
schicken: to be proper
schließen: to close
senken: to sink
spiegeln: to be reflected
stellen: to turn oneself in; to face; (of a question) to arise
stoßen: to bump; to take exception
stützen: to be based on
summieren: to add up
trauen: to dare
überwerfen: to fall out
umstellen: to adapt, to change one's habits
verabreden: to arrange to meet
verantworten: to answer for, to stand trial
verdichten: to become more certain
vergehen: to assault; to violate
verlagern: to shift
verlängern: to be extended
verlieren: to fade away; to get lost
vermehren: to multiply, to reproduce
verpflichten: to commit oneself
verringern: to decrease
verschärfen: to get worse, to intensify
verschieben: to be postponed; to shift
verschlechtern: to deteriorate
versichern: to make sure
verstärken: to intensify
wandeln: to change
widerspiegeln: to be reflected
widmen: to devote oneself
wiederholen: to repeat itself
zeigen: to show, to become apparent
ziehen: to drag on; to stretch
zurückhalten: to hold back, to restrain oneself
zuspitzen: to come to a head
`.trim().split('\n').map((x) => x.split(': ') as [string, string]));

/** The senses the dictionary has only with sich; (transitive or reflexive) means the same without it. */
const SENSE = /^\((?!(?:[^()]* )?or )[^()]*\breflexive\b(?! or )[^()]*\)\s*/;
const verbsOf = (d: DeDict, lemma: string) => entriesOf(d, lemma).filter((e) => e.pos === '動詞');

/** The verb with its sich, as a word of its own; `sense`: 可分 or 不可分, of the two that are spelled the same. */
export function withSich(d: DeDict | null, lemma: string, sense?: string): WordEntry | undefined {
  const gloss = REFLEXIVE.get(lemma);
  if (!gloss || (sense && (sense === '不可分') !== WHOLE.test(lemma))) return undefined;
  const own = d ? verbsOf(d, lemma).flatMap((e) => e.senses).find((s) => SENSE.test(s)) : undefined;
  const en = ENGLISH.get(lemma) ?? own?.replace(SENSE, '').replace(/\s*(?:\[[^\]]*\]|\([^)]*\))/g, '').split(';')[0];
  return { text: lemma, say: `sich ${lemma}`, gloss, ...(en ? { en } : {}) };
}

/** The dictionary leaves out what they are without it: ein Magnet zieht an, das amüsiert mich. */
const ALSO_PLAIN = new Set(`
amüsieren anziehen austoben bahnen bekleckern bekriegen einbilden einnisten entgegenstellen herausputzen klammern losreißen mäßigen niederlassen
normalisieren orientieren paaren spezialisieren umkleiden verabreden verbürgen verdoppeln verloben vermummen versöhnen vertun weiten zusammenschließen
`.trim().split(/\s+/));

/** Is it a verb only with sich: sich beeilen? */
export const onlySich = (d: DeDict, lemma: string): boolean => {
  const all = entriesOf(d, lemma);
  return REFLEXIVE.has(lemma) && !ALSO_PLAIN.has(lemma) && all.length > 0 && all.every((e) => e.pos === '動詞' && e.senses.length > 0 && e.senses.every((s) => SENSE.test(s)));
};

/** Whose sich it is, for those that are not always one: ich sehe mir das an, but er sieht mich an. */
const SUBJECT: Record<string, string> = { mich: 'ich', mir: 'ich', dich: 'du', dir: 'du', uns: 'wir', euch: 'ihr' };
/** Those with mir and dir, beside something else they do: ich leiste mir ein Auto. */
const DATIVE = new Set(`
abgewöhnen aneignen angewöhnen anhören anmaßen ansehen antun anziehen ausmalen ausrechnen bahnen denken einbilden einfangen einprägen ersparen
herausnehmen holen lassen leisten sparen überlegen verbitten verkneifen vorbehalten vorknöpfen wünschen zulegen zuziehen
`.trim().split(/\s+/));
/** Their prefix stays on; apart it is another verb: ich lege mir eine Decke über. */
const WHOLE = /^(?:über|unter|voll|wiederhol|widersprech)/;
/** Not the verb's own: an sich, für sich, etwas mit sich bringen; but um sich zu schützen. */
const BEFORE = new Set('an auf aus bei durch für gegen hinter in mit nach neben über unter von vor zu zwischen'.split(' '));
const MODAL = /^(?:kann|kannst|k[öo]nn(?:en|t|ten?|test|tet)|muss|musst|m[üu]ss(?:en|t|ten?)|soll(?:en|st|t|ten?)?|will|willst|woll(?:en|t|ten?)|darf|darfst|d[üu]rf(?:en|t|ten?)|mag|m[öo]ch(?:te|ten|test|tet))$/;
const LET = /^(?:lass|lasse|lasst|lässt|lassen|ließ|ließen|ließe)$/i;

const isFinite = (d: DeDict, t: string) => /^\p{Ll}/u.test(t) && (AUX.has(t) || MODAL.test(t) || entriesOf(d, lemmasFor(d, t)[0] ?? '').some((e) => e.pos === '動詞'));

/** The verb of a form that is an adjective, too: die Erde bewegt sich, but er fühlt sich niedergeschlagen. */
export function verbBySich(d: DeDict, form: string, sentence: string): string | undefined {
  if (!/^\p{Ll}+t$/u.test(form)) return undefined;
  const clause = clausesOf(sentence).find((c) => c.includes(form));
  if (!clause) return undefined;
  const k = clause.indexOf(form);
  const next = clause[k + 1] ?? '';
  const own = next === 'sich' || !!SUBJECT[next] || (k === clause.length - 1 && !clause.slice(0, k).some((t) => isFinite(d, t)));
  return own ? lemmasFor(d, form).find((l) => REFLEXIVE.has(l) && hasSich(d, l, sentence)) : undefined;
}

/** Does the verb have a sich of its own in the sentence? Er freut sich und zeichnet das Bild ab: not this one. */
export function hasSich(d: DeDict, lemma: string, sentence: string): boolean {
  const is = (t: string, l: string) => lemmasFor(d, t).includes(l);
  const participles = verbsOf(d, lemma).flatMap((e) => e.verb?.participle ?? []);
  return clausesOf(sentence).some((c, n, all) => {
    const low = c.map((w) => w.toLowerCase());
    const at = c.flatMap((t, k) => (is(t, lemma) || (!WHOLE.test(lemma) && c.slice(k + 1).some((p) => lemma.startsWith(p) && is(t, lemma.slice(p.length)))) ? [k] : []));
    if (!at.length) return false;
    // fühlen sich verpflichtet, handelt sich um einen verbreiteten Irrtum: the sich of another verb.
    const adjective = (k: number) => c[k] !== lemma && participles.some((p) => c[k].startsWith(p)) && !/^(?:sich|ich|du|er|sie|es|man|wir|ihr)$/.test(low[k + 1] ?? '') && !c.some((w) => AUX.has(w))
      && c.some((w, j) => !at.includes(j) && !MODAL.test(w) && isFinite(d, w));
    // Die Lage hat sich, so die Polizei, beruhigt.
    const early = at[0] === 0 && n > 1 && participles.includes(c[0]) && all.slice(0, n).some((x) => x.at(-1) === 'sich' && x.some((w) => AUX.has(w)));
    if (early) return true;
    // Er lässt sich überzeugen: sich is what lässt has.
    if (lemma !== 'lassen' && lemma !== 'scheiden' && c.some((w) => LET.test(w))) return false;
    return at.some((v) => !adjective(v) && low.some((w, r) => {
      // Beruhige dich!
      const told = v === 0 && r === 1 && /^(?:dich|dir|euch)$/.test(w);
      if (w !== 'sich' && !told && !(SUBJECT[w] && low.includes(SUBJECT[w]))) return false;
      if (/^[md]ir$/.test(w) && !DATIVE.has(lemma)) return false;
      if (BEFORE.has(low[r - 1])) return false;
      const joins = low.flatMap((x, k) => (JOINS.has(x) && k > Math.min(r, v) && k < Math.max(r, v) ? [k] : []));
      if (!joins.length) return true;
      // hat sich in Berlin und Hamburg gezeigt, but not: freut sich und hat ihn gezeigt.
      const last = joins.at(-1)!;
      return r < v && (c[v] === lemma || participles.includes(c[v])) && !c.slice(last + 1, v).some((x, k) => (k ? AUX.has(x) || MODAL.test(x) : isFinite(d, x)));
    }));
  });
}
