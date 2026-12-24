/**
 * Loanwords from Latin, French and Greek: kontinuierlich = kontinu + ier + lich.
 * Their endings are few and regular, and the stem is mostly an English word in
 * another spelling, which is the best way to remember it. The stems here have a
 * Chinese meaning; dictParts.ts finds the English of others in the dictionary.
 */
import { SUFFIXES } from './pieces';

export interface LoanRoot {
  /** The first spelling, the same for all of them: produz, produk → produz. */
  id: string;
  gloss: string;
  en: string;
  cognate?: string;
}

/** spellings｜meaning｜English｜English cognate when it is another word, - when there is none */
const LOAN_LINES = `
absolv｜完成（學業、課程）｜complete｜absolve
abonn｜訂閱｜subscribe｜-
abstrakt abstrah｜抽象｜abstract
absurd｜荒謬｜absurd
adapt｜適應｜adapt
add addit｜加｜add
administr｜行政管理｜administer
adopt｜收養；採用｜adopt
adress｜地址；對著某人｜address
aggress｜攻擊性｜aggressive
akadem｜學院、大學｜academy
akkredit｜認可、授權｜accredit
akkumul｜累積｜accumulate
akt｜行動｜act
aktiv｜活躍、起作用｜active
aktu aktual｜此刻的｜current｜actual
akzent｜重音、重點｜accent
akzept｜接受｜accept
alarm｜警報｜alarm
allerg｜過敏｜allergy
alternat｜另一個選擇｜alternative
ambition｜抱負｜ambition
amüs｜逗樂｜amuse
analog｜類比｜analogy
analys analyt｜分析｜analyze
anarch｜無政府｜anarchy
anim｜帶動、激起｜animate
annekt annex｜併吞｜annex
annull｜作廢｜annul
anonym｜匿名｜anonymous
appell｜呼籲｜appeal
applaud applaus｜鼓掌｜applaud
archiv｜檔案｜archive
argument｜論點｜argument
arrang｜安排｜arrange
arrog｜傲慢｜arrogant
artikul｜清楚說出來｜articulate
assimil｜同化｜assimilate
assist｜協助｜assist
assozi｜聯想、結合｜associate
ästhet｜美感｜aesthetic
attack｜攻擊｜attack
attrakt｜吸引｜attract
authent authentiz｜真實｜authentic
automat｜自動｜automatic
autonom｜自主｜autonomous
autor autorit｜權威、作者｜author
balanc｜平衡｜balance
banal｜平庸、沒內容｜banal
barbar｜野蠻｜barbarian
bas｜基礎｜base
blam｜出醜｜embarrass｜blame
block｜封鎖、擋住｜block
boykott｜抵制｜boycott
brill｜出色、閃亮｜brilliant
brutal｜殘暴｜brutal
bürokrat｜官僚｜bureaucrat
chaot｜混亂｜chaotic
charakter｜性格、特徵｜character
chem｜化學｜chemistry
chron｜時間、長期｜chronic
debatt｜辯論｜debate
defin definit｜定義｜define
defizit｜不足、赤字｜deficit
deklar｜宣告、申報｜declare
dekor｜裝飾｜decorate
deleg｜委派｜delegate
dement｜（官方）否認｜deny｜-
demokrat｜民主｜democrat
demonstr｜示威；展示｜demonstrate
denunz｜告密｜denounce
depon｜存放｜deposit
deport｜驅逐出境｜deport
depress deprim｜壓低、憂鬱｜depress
destrukt｜破壞｜destroy｜destructive
detaill｜細節｜detail
detekt｜偵測｜detect
deton｜爆炸｜detonate
dezim｜大量減少｜decimate
diagnos diagnost diagnostiz｜診斷｜diagnose
differ differenz｜差別、區分｜differ
diffam｜誹謗｜defame
digital｜數位｜digital
dikt diktat｜口述；獨裁｜dictate
dimension｜面向、大小｜dimension
diplomat｜外交｜diplomat
direkt dirig｜指揮；直接｜direct
diskredit｜破壞名聲｜discredit
diskret｜不張揚、保密｜discreet
diskrimin｜歧視｜discriminate
diskut diskuss｜討論｜discuss
dispon dispos｜支配、安排｜dispose
distanz｜距離｜distance
disziplin｜紀律｜discipline
divers｜多樣｜diverse
dogmat｜教條｜dogma
dokument｜文件、記錄｜document
domin｜主導｜dominate
dos｜劑量｜dose
dot｜給錢資助、設獎金｜endow｜-
dramat｜戲劇｜drama
dynam｜動力｜dynamic
effekt｜效果｜effect
effizi｜效率｜efficient
ego｜自我｜ego
elektr elektron｜電｜electric
eleg｜優雅｜elegant
element｜基本元素｜element
elimin｜排除｜eliminate
emanzip｜解放、平權｜emancipate
emigr｜移民出國｜emigrate
emotion｜情緒｜emotion
empath｜同理心｜empathy
empir｜從經驗、數據得來｜empirical
energ energet｜能量、活力｜energy
engag｜投入、聘用｜engage
eskal｜升高、惡化｜escalate
etabl｜建立、站穩｜establish
eth｜倫理｜ethics
ethn｜族群｜ethnic
europä｜歐洲｜Europe
evaku｜疏散｜evacuate
evalu｜評估｜evaluate
exekut｜執行｜execute
exist existenz｜存在｜exist
exklus｜排他、獨家｜exclusive
exot｜異國｜exotic
expand expans｜擴張｜expand
experiment｜實驗｜experiment
explod explos｜爆炸｜explode
export｜出口｜export
extrem｜極端｜extreme
exzell｜卓越｜excellent
exzess｜過度｜excess
fabriz fabrik｜工廠、製造｜manufacture｜fabricate
fantas fantast｜幻想｜fantasy
faszin｜迷住｜fascinate
fatal｜致命、糟糕｜fatal
favor｜偏好｜favour
femin｜女性｜feminine
fikt｜虛構｜fiction
finanz｜財務、出錢｜finance
fix｜固定｜fix
flex flexibil｜彈性｜flexible
flor｜興旺｜flourish
föder｜聯邦｜federal
form｜形狀、形成｜form
formal｜形式｜formal
formul｜用字表達｜formulate
fotograf｜攝影｜photograph
frustr｜挫折｜frustrate
fund｜有根據｜found
fundament｜根基｜fundament
funktion fung｜運作、功能｜function
fusion｜合併｜fusion
garant｜保證｜guarantee
gener｜產生｜generate
general generell｜一般、整體｜general
genet｜基因、遺傳｜genetic
geni｜天才｜genius
global｜全球｜global
gradu｜逐步｜gradual
gratul｜恭喜｜congratulate
grav｜重、嚴重｜grave
grupp｜群組｜group
harmon｜和諧｜harmony
histor｜歷史｜history
honor｜酬勞；肯定｜honour
human humanit｜人性、人道｜human
hygien｜衛生｜hygiene
hyster｜歇斯底里｜hysteria
ide ideal｜觀念、理想｜idea
ident｜同一個｜identical
ideolog｜意識形態｜ideology
ignor｜無視、不知道｜ignore
illustr｜插圖、說明｜illustrate
imit｜模仿｜imitate
immigr｜移民入境｜immigrate
immun｜免疫｜immune
implement｜導入、實施｜implement
impliz｜隱含｜imply｜implicit
import｜進口｜import
impon｜讓人佩服｜impress｜-
improvis｜即興｜improvise
impuls｜衝動、推力｜impulse
indik｜顯示、指標｜indicate
individu｜個人｜individual
industri｜工業｜industry
infekt infiz｜感染｜infect
inflation｜通膨｜inflation
inform informat｜告知、資訊｜inform
initi｜發起｜initiate
injiz injekt｜注射｜inject
innov｜創新｜innovate
inspir｜啟發｜inspire
inspiz inspekt｜視察｜inspect
install｜安裝｜install
institut institution｜機構｜institution
instrument｜工具｜instrument
instru instrukt｜指示｜instruct
inszen｜搬上舞台、製造場面｜stage｜scene
integr｜融入、整合｜integrate
intellekt intellektu｜智識｜intellect
intellig｜智力｜intelligent
intens｜強烈、密集｜intense
interess｜興趣、利益｜interest
intern｜內部｜internal
interpret｜解讀｜interpret
interven｜介入｜intervene
intim｜親密｜intimate
intuit｜直覺｜intuition
invas｜入侵｜invade
invest｜投資｜invest
involv｜牽涉｜involve
iron｜反諷｜irony
irrit｜弄糊塗、惹惱｜irritate
isol｜隔開｜isolate
journal｜新聞業｜journal
jur jurist｜法律｜law｜jurist
kalkul｜計算｜calculate
kandid kandidat｜候選｜candidate
kapital｜資本｜capital
kapitul｜投降｜capitulate
katastroph｜災難｜catastrophe
kategor｜類別；斷然｜category
klass｜等級、經典｜class
klin｜臨床、醫院｜clinic
koal koalit｜聯合執政｜coalition
kollabor｜（跟敵人）合作｜collaborate
kollab kollaps｜垮掉｜collapse
kolleg｜同事｜colleague
kollekt｜集體｜collective
kollid kollis｜相撞｜collide
kolon koloni｜殖民｜colony
kombin｜組合｜combine
komment｜評論｜comment
kommerz｜商業｜commerce
kommun｜共同、地方｜common｜commune
kommuniz kommunik｜溝通｜communicate
kompat kompatibil｜相容｜compatible
kompens｜補償｜compensate
kompet｜能力、權限｜competent
komplett｜完整｜complete
komplex｜複雜｜complex
kompliz komplik｜複雜、麻煩｜complicate
kompon｜作曲、組成｜compose｜component
kondition｜條件、體能｜condition
konfer｜會議｜confer
konfisz｜沒收｜confiscate
konfront｜面對、對質｜confront
konfus｜混亂、糊塗｜confused
konkret｜具體｜concrete
konkurr｜競爭｜compete｜concur
konsequ｜前後一貫；後果｜consistent｜consequence
konserv｜保存、保守｜conserve
konsist｜前後一致、濃稠度｜consistent
konsolid｜鞏固｜consolidate
konst｜固定不變｜constant
konstat｜指出、確認｜note, state｜-
konstitu konstitut｜構成、成立｜constitute
konstru konstrukt｜建造、設計｜construct
konsult｜請教｜consult
konsum｜消費｜consume
kontakt｜聯繫｜contact
kontamin｜汙染｜contaminate
kontinu｜連續｜continue
kontroll｜檢查、控制｜control
kontrovers｜有爭議｜controversy
konvention｜慣例、公約｜convention
konvert｜轉換｜convert
konzentr｜集中｜concentrate
konzept konzip｜構想｜concept
kooper｜合作｜cooperate
koordin｜協調｜coordinate
kop｜複製｜copy
korrekt korrig｜改正；正確｜correct
korrespond｜通信、對應｜correspond
korrupt｜貪腐｜corrupt
kre kreat｜創造｜create
krimin｜犯罪｜crime｜criminal
krit｜批評；關鍵｜critic
kultiv｜培養｜cultivate
kultur｜文化｜culture
kumul｜累加｜accumulate｜cumulate
legal｜合法｜legal
legitim｜正當｜legitimate
liberal｜自由、放寬｜liberal
liquid｜清算；有現金｜liquid
liter literar｜文學｜literature
log｜邏輯｜logic
logist｜物流｜logistics
lok lokal｜當地｜local
loyal｜忠誠｜loyal
luxuri｜奢華｜luxury
manag｜管理｜manage
manipul｜操控｜manipulate
manu｜手｜manual
mark｜標示｜mark
maschin｜機器｜machine
mass｜大量｜mass
materi material｜物質｜material
maxim｜最大｜maximum
mechan｜機械｜mechanic
medizin｜醫學｜medicine
mental｜心態、心理｜mental
method｜方法｜method
migr｜遷移｜migrate
milit militär｜軍事｜military
minim｜最小｜minimum
mobil｜移動、動員｜mobile
moder｜主持、溫和｜moderate
modern｜現代｜modern
modifiz modifik｜修改｜modify
monet｜貨幣｜monetary
mont｜安裝、組裝｜mount
moral｜道德｜moral
motiv｜動機｜motive
multipliz｜相乘｜multiply
musik｜音樂｜music
mysteri｜神秘｜mystery
nation national｜國家｜nation
neg｜否定｜negate
nerv｜神經；煩｜nerve
neutral｜中立｜neutral
nomin｜提名；名義｜nominate
norm normal｜標準、正常｜norm
not｜記下｜note
objekt｜對象、客觀｜object
offens｜進攻｜offensive
offizi｜官方｜official
ökolog｜生態｜ecology
ökonom｜經濟｜economy
oper｜運作；動手術｜operate
opposit oppon｜反對｜oppose
optim｜最好、樂觀｜optimum
option｜選項｜option
organ｜組織｜organ
orient｜定方向｜orient
origin original｜原本、獨創｜origin
parlament｜國會｜parliament
partizip｜參與｜participate
pass｜經過；發生｜pass
passiv｜被動｜passive
pension｜退休｜pension
perfekt perfektion｜完美｜perfect
period｜週期｜period
person personal｜人、個人｜person
perspektiv｜前景、觀點｜perspective
pessim｜悲觀｜pessimism
philosoph｜哲學｜philosophy
phys physik｜物理、身體｜physics
pläd｜主張、替…說話｜plead
plaus plausibil｜說得通｜plausible
polar｜兩極｜polar
polit｜政治｜politics
popul popular｜大眾、受歡迎｜popular
posit｜正面｜positive
position｜位置、立場｜position
potenz｜潛力｜potential
präfer｜偏好｜prefer
pragmat｜務實｜pragmatic
prakt praktik praktiz｜實際、實作｜practice
präsent präs｜呈現、在場｜present
präsid｜主席、總統｜president
prävent｜預防｜prevent
präzis｜精確｜precise
prim primär｜首要｜primary
prior｜優先｜prior
privat｜私人｜private
privileg｜特權｜privilege
problemat｜問題｜problem
produz produkt｜生產｜produce
profess｜職業、專業｜profession
profil｜輪廓、打響名號｜profile
profit｜獲利｜profit
prognos prognost prognostiz｜預測｜prognosis
programm｜節目、程式｜program
projekt projiz｜計畫、投射｜project
promov promot｜讀博士；推廣｜do a doctorate｜promote
protest｜抗議｜protest
provoz provok｜挑釁、引發｜provoke
prozess｜過程、訴訟｜process
psych psycholog｜心理｜psyche
publiz publik｜發表、公開｜publish
punkt punktu｜點｜point
qual qualit｜品質、合格｜quality
quant quantit｜數量｜quantity
radikal｜激進、徹底｜radical
raffin｜精明；提煉｜refine
rass｜種族｜race
ration rational｜理性；配給｜rational
reag reakt｜反應｜react
real realit｜實際｜real
rebell｜造反｜rebel
recherch｜查資料｜research
reduz reduk redukt｜減少｜reduce
refer｜報告、參照｜refer
reflekt reflex｜反射、反思｜reflect
reform｜改革｜reform
region regional｜地區｜region
registr｜登記；察覺｜register
regul｜調節、規則｜regulate
reklam｜投訴｜complain about｜reclaim
rekonstru rekonstrukt｜重建｜reconstruct
rekrut｜招募｜recruit
relativ｜相對｜relative
relev｜有關、重要｜relevant
religi｜宗教｜religion
renomm｜名聲｜renown
renov｜翻修｜renovate
rent｜划算、收益｜pay off｜rent
repar｜修理｜repair
repräsent｜代表｜represent
reserv｜預留｜reserve
resign｜灰心放棄｜resign
respekt｜尊重｜respect
restaur｜修復｜restore
result｜產生結果｜result
revid revis｜修正、上訴｜revise
revolution｜革命｜revolution
risk｜風險｜risk
rival｜對手｜rival
romant｜浪漫｜romantic
rot｜轉動、輪流｜rotate
ruin｜毀掉｜ruin
sabot｜暗中破壞｜sabotage
san sanit｜整修、重整（弄健康）｜renovate, restore｜sane
sanktion｜制裁｜sanction
schock｜震驚｜shock
selekt｜挑選｜select
sens sensibil｜感覺、敏感｜sensitive
separ separat｜分開｜separate
serv｜服務、上菜｜serve
sexu｜性｜sexual
signal｜訊號｜signal
signifik｜明顯｜significant
simul｜模擬｜simulate
skandal｜醜聞｜scandal
skept｜懷疑｜sceptic
solidar｜團結｜solidarity
sort｜分類｜sort
souverän｜自主、從容｜sovereign
sozial｜社會｜social
spekul｜投機、臆測｜speculate
spezi spezial spezif spezifiz｜特別、專門｜special
stabil｜穩定｜stable
stagn｜停滯｜stagnate
standard｜標準｜standard
statist｜統計｜statistics
station｜駐紮、住院｜station
stimul｜刺激｜stimulate
strateg｜策略｜strategy
struktur｜結構｜structure
stud studi｜研讀｜study
subjekt｜主觀｜subject
subvention｜補助｜subsidize｜subvention
summ｜加總｜sum
symbol｜象徵｜symbol
sympath｜好感｜likeable｜sympathy
system systemat｜系統｜system
takt｜戰術｜tactics
techn technolog｜技術｜technology
tend tendenz｜傾向｜tend
terror｜恐怖｜terror
themat｜主題｜theme
theor theoret｜理論｜theory
therap therapeut｜治療｜therapy
toler｜寬容、容忍｜tolerate
total totalit｜全部｜total
tour｜旅遊｜tour
tradition｜傳統｜tradition
trag｜悲劇｜tragic
train｜訓練｜train
transform｜轉型｜transform
transpar｜透明｜transparent
transport｜運送｜transport
traumat｜創傷｜trauma
triumph｜勝利｜triumph
typ｜類型、典型｜type
univers｜全體、普遍｜universe
valid｜驗證、有效｜valid
vari｜變化｜vary
vegetar｜素食｜vegetarian
verifiz verifik｜查證｜verify
virtu｜虛擬｜virtual
vis visu vision｜看；願景｜vision
vital｜有活力｜vital
zens｜審查｜censor
zentr zentral｜中心｜centre
zertifiz zertifik｜認證｜certify
zirkul｜流通｜circulate
zit｜引用｜cite
zivil｜平民、文明｜civil
zyn｜冷嘲｜cynic
`;

const BY_FORM = new Map<string, LoanRoot>();
for (const line of LOAN_LINES.trim().split('\n')) {
  const [forms, gloss, en, cognate = en] = line.split('｜');
  const [id] = forms.split(' ');
  for (const f of forms.split(' ')) BY_FORM.set(f, { id, gloss, en, ...(cognate === '-' ? {} : { cognate }) });
}
export const LOAN_ROOTS: ReadonlyMap<string, LoanRoot> = BY_FORM;
export const loanRoot = (id: string): LoanRoot | undefined => BY_FORM.get(id);
/** produz, produkt; a stem that is not listed has one spelling. */
export const loanSpellings = (id: string): string[] => {
  const all = [...BY_FORM].filter(([, r]) => r.id === id).map(([f]) => f);
  return all.length ? all : [id];
};

/** Endings of loanwords and the pieces they are made of. */
const ENDINGS = new Map(`
ieren isieren ifizieren ier·ung isier·ung ifizier·ung ier·lich ier·bar isier·bar iert isiert ifiziert ier·end
isch al·isch at·isch ist·isch ar·isch ation it·ion is·ation ifik·ation ion ion·ell ion·är
ität al·ität iv·ität iv at·iv it·iv iv·e at·iv·e iv·ieren al i·al u·al ell i·ell u·ell al·isieren al·isier·ung al·is·ation u·al·isieren
ant ent ant·in ent·in ant·e anz enz ismus al·ismus ist al·ist ist·in al·ist·in är ös i·ös ar abel ibel ator it·or or ator·in
ik iker iker·in ie ur at·ur age eur eur·in ement at
`.trim().split(/\s+/).map((e) => [e.replaceAll('·', ''), e.split('·')] as const));
/** Endings that say nothing by themselves: enough to find the family, not worth a block. */
const PLAIN = new Set(['', 'e', 'en', 'um', 'us', 'er']);

const LOAN_SUFFIX = new Map(Object.entries({
  ieren: '動詞字尾（外來字）', isieren: '動詞：使…化', ifizieren: '動詞：使成為…',
  ier: '（外來動詞 -ieren）', isier: '（外來動詞 -isieren：…化）', ifizier: '（外來動詞 -ifizieren）', ifik: '（來自 -ifizieren）', is: '（來自 -isieren：…化）',
  iert: '已經…的', isiert: '已經…化的', ifiziert: '已經成為…的',
  ion: '名詞：動作或結果', ation: '名詞：動作或結果', ität: '名詞：性質', iv: '…性的', al: '…的', ell: '…的', at: '（連接用的字尾）', it: '（連接用的字尾）',
  i: '（連接音）', u: '（連接音）', ant: '…的', ent: '…的', anz: '名詞：性質、狀態', enz: '名詞：性質、狀態', ismus: '…主義；…現象', ist: '…的人、…主義者',
  är: '…的', ös: '…的', ar: '…的', abel: '可以…的', ibel: '可以…的', ator: '做…的人或機器', or: '做…的人或機器', ik: '名詞：學科、整體', iker: '…的人',
  ie: '名詞（外來字）', ur: '名詞（外來字）', age: '名詞：動作或結果', eur: '…的人', ement: '名詞：動作或結果', e: '名詞字尾', in: '女性',
}));
const NATIVE_SUFFIX = new Map(SUFFIXES.flatMap((a) => a.forms.map((f) => [f, a.gloss] as const)));

/** 不, 之間…: what may stand before a loanword's stem. */
const LOAN_PREFIX = new Map(Object.entries({ in: '不', im: '不', ir: '不', il: '不', dis: '不、分開', des: '去除、反', un: '不', inter: '之間', multi: '多', anti: '反對', re: '再、回', de: '去除、反', trans: '橫越', ultra: '極度' }));

export interface LoanPiece {
  text: string;
  kind: 'pre' | 'root' | 'suf' | 'link';
  gloss: string;
}

/** On a noun: der Demonstrant, der Student, das Formular. */
const NOUN_SUFFIX = new Map(Object.entries({ ant: '…的人', ent: '…的人', ar: '名詞（外來字）', al: '名詞（外來字）', iv: '名詞（外來字）' }));

/** The pieces of a loanword's ending; undefined for what is no such ending. */
export function loanEnding(ending: string, word: string): LoanPiece[] | undefined {
  const noun = /^\p{Lu}/u.test(word);
  return ENDINGS.get(ending)?.map((text, k, all) => ({
    text,
    kind: /^[iu]$/.test(text) ? 'link' : 'suf',
    gloss: (noun && k === all.length - 1 ? NOUN_SUFFIX.get(text) : undefined) ?? LOAN_SUFFIX.get(text) ?? NATIVE_SUFFIX.get(text) ?? '',
  }));
}

/** The same endings in English: Identität, identity. */
export const LOAN_SUFFIX_ENGLISH = new Map(Object.entries({
  isieren: '-ize', ifizieren: '-ify', isier: '-ize', ifizier: '-ify', isiert: '-ized', ifiziert: '-ified', ion: '-ion', ation: '-ation', ität: '-ity', iv: '-ive', al: '-al', ell: '-al',
  ent: '-ent', anz: '-ance', enz: '-ence', ismus: '-ism', är: '-ary', ös: '-ous', ar: '-ar', abel: '-able', ibel: '-ible', ator: '-ator', or: '-or', ik: '-ic, -ics', ie: '-y', ur: '-ure', age: '-age', ement: '-ment',
}));

/** Every way to take an ending off a word, the shortest stem last. */
export const loanStems = (word: string): { stem: string; ending: string }[] => {
  const low = word.toLowerCase();
  const out: { stem: string; ending: string }[] = [];
  for (let k = low.length; k >= 2; k--) if (PLAIN.has(low.slice(k)) || ENDINGS.has(low.slice(k))) out.push({ stem: low.slice(0, k), ending: low.slice(k) });
  return out;
};

/** Words that only look like one of these. */
export const NOT_LOAN = new Set(`
Passion Oper rot Rot Rote Trage Tragen tragen Ingenieur Republik Devise Visage retour neger Neger Brille Komplize Resort Dissens Sense Qual Dose Formular
not Not Note Noten intakt Takt massieren Masseur Fund Infusion Transfusion Empire Intendant orientalisch gravieren Gravur Aktie Aktionär summen Summen Log Loge
Konstanz Restaurant Reaktivieren informell Notar Rentier loggen Protestant passen Basar markant Offizier Personalie Reparation Kommunion Liter Moneten
`.trim().split(/\s+/));

/** The listed stem of a loanword, with what stands before and after it: in·stabil·ität. */
export function loanStem(word: string): { prefix?: string; stem: string; ending: string; root: LoanRoot } | undefined {
  if (NOT_LOAN.has(word)) return undefined;
  const known = (w: string) => loanStems(w).find((s) => BY_FORM.has(s.stem));
  const whole = known(word);
  if (whole) return { ...whole, root: BY_FORM.get(whole.stem)! };
  for (const prefix of LOAN_PREFIX.keys()) {
    if (!word.toLowerCase().startsWith(prefix) || word.length < prefix.length + 4) continue;
    const rest = known(word.slice(prefix.length));
    if (rest) return { prefix, ...rest, root: BY_FORM.get(rest.stem)! };
  }
  return undefined;
}

/** The same in English; des- is dis- there, the others are spelled alike. */
export const loanPrefixEnglish = (p: string): string | undefined => (LOAN_PREFIX.has(p) ? `${p === 'des' ? 'dis' : p}-` : undefined);

/** What the prefix of a loanword means: in- 不 (inaktiv). */
export const loanPrefix = (p: string): LoanPiece => ({ text: p, kind: 'pre', gloss: LOAN_PREFIX.get(p)! });
