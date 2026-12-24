/**
 * deshalb and weshalb, dabei and wobei: words in d- and w- that mean the same and are built into the
 * sentence differently, those that only look like a pair, and their English relatives thereby and whereby.
 * A tab of the connector topic (TwinsTab.tsx). The finite verb of each clause stands in *…*.
 */
import { parseQuestions } from './connectorPairs';
import { TWIN_NEWS } from './connectorNews';

export interface Marked {
  text: string;
  /** The verb whose place matters, and the text cut around it; '' and null when there is none. */
  verb: string;
  parts: string[] | null;
}

/** 'Deshalb *bleibt* sie zu.' */
export function marked(line: string): Marked {
  const [before, verb = '', after = ''] = line.split('*');
  return { text: before + verb + after, verb, parts: verb ? [before, after] : null };
}

export interface Twin {
  d: string;
  w: string;
  zh: string;
  /** Two sentences with the d- word, one with the w- word; they say the same. */
  two: Marked;
  one: Marked;
  gloss: string;
  note: string;
  /** News reports with each, in any use, of worth.ts REPORTS. */
  news: [d: number, w: number];
}

/** d-｜w-｜meaning｜two sentences｜one sentence｜translation｜note. scripts/count_de_connectors.py reads the first two. */
const TWIN_LINES = `
deshalb｜weshalb｜因此、所以｜Der Strom fiel aus. Deshalb *musste* die Klinik Patienten verlegen.｜Der Strom fiel aus, weshalb die Klinik Patienten verlegen *musste*.｜停電了，醫院因此必須把病人轉走。｜最單純的一對，意思完全一樣。des- 指「那件事」，wes- 是 was 的舊第二格，-halb 表示原因。
deswegen｜weswegen｜因此、所以｜Der Zug hatte Verspätung. Deswegen *verpasste* sie ihren Flug.｜Der Zug hatte Verspätung, weswegen sie ihren Flug *verpasste*.｜火車誤點，她因此錯過了班機。｜跟上面那一對意思一樣。weswegen 很少見，自己寫用 weshalb 就好。
dadurch｜wodurch｜因而、藉此（造成）｜Ein Baum stürzte auf die Gleise. Dadurch *kam* es zu langen Verspätungen.｜Ein Baum stürzte auf die Gleise, wodurch es zu langen Verspätungen *kam*.｜一棵樹倒在鐵軌上，造成長時間誤點。｜前面那件事是手段或直接原因。dadurch 後面還能接 dass（dadurch, dass …），wodurch 不行。
daraufhin｜woraufhin｜於是（隨即反應）｜Ein Passagier roch Rauch. Daraufhin *kehrte* das Flugzeug um.｜Ein Passagier roch Rauch, woraufhin das Flugzeug *umkehrte*.｜一名乘客聞到煙味，飛機於是折返。｜前面那件事引發的反應。可分動詞到了子句句尾要連寫：kehrte … um 變成 umkehrte。
dabei｜wobei｜過程中、同時｜Ein Auto prallte gegen einen Baum. Dabei *wurde* der Fahrer schwer verletzt.｜Ein Auto prallte gegen einen Baum, wobei der Fahrer schwer verletzt *wurde*.｜一輛車撞上樹，駕駛受了重傷。｜意外新聞最常見的一對。只有「過程中」這個意思能互換，其他用法看下面。
damit｜womit｜這麼一來、於是就｜Das Team gewann auch das letzte Spiel. Damit *steht* es im Finale.｜Das Team gewann auch das letzte Spiel, womit es im Finale *steht*.｜球隊最後一場也贏了，於是進入決賽。｜報結果時用。表示「為了」的 damit 是另一種用法，不能換成 womit。
demnach｜wonach｜根據這個、內容是｜Es gibt einen neuen Bericht. Demnach *steigen* die Mieten weiter.｜Es gibt einen neuen Bericht, wonach die Mieten weiter *steigen*.｜有一份新報告指出，房租會繼續上漲。｜跟 wonach 成對的是 demnach。danach 多半是「之後」，對不上。
hingegen｜wohingegen｜相較之下、則｜Im Westen steigen die Löhne. Im Osten *sinken* sie hingegen.｜Im Westen steigen die Löhne, wohingegen sie im Osten *sinken*.｜西部薪資上漲，東部則下降。｜hingegen 常放在句中，wohingegen 一定在子句開頭。dagegen／wogegen 也能這樣用。平常說 während。
dazu｜wozu｜對此、去做這件事｜Der Chef lädt alle zum Essen ein. Dazu *hat* er auch allen Grund.｜Der Chef lädt alle zum Essen ein, wozu er auch allen Grund *hat*.｜老闆請大家吃飯，他也確實很有理由這麼做。｜後面的詞要配 zu 才能用：Grund zu、bereit zu、gehören zu。
darüber｜worüber｜對這件事｜Der Eintritt ist jetzt frei. Darüber *freuen* sich vor allem Familien.｜Der Eintritt ist jetzt frei, worüber sich vor allem Familien *freuen*.｜現在免費入場，最高興的是帶小孩的家庭。｜用哪個介系詞由動詞決定：sich freuen über。其他也照樣成對：darauf／worauf、daran／woran、davon／wovon、dafür／wofür。
`;

const rows = (text: string, fields: number, what: string) => text.trim().split('\n').map((l) => {
  const f = l.split('｜');
  if (f.length !== fields) throw new Error(`connectorTwins ${what}: expected ${fields} fields: ${l}`);
  return f;
});

export const TWINS: Twin[] = rows(TWIN_LINES, 7, 'pairs').map(([d, w, zh, two, one, gloss, note]) => ({
  d, w, zh, two: marked(two), one: marked(one), gloss, note, news: [TWIN_NEWS[d], TWIN_NEWS[w]],
}));

/** What tells them apart, whatever the pair. */
export const TWIN_RULES: { what: string; d: string; w: string }[] = rows(`
動詞｜第二位；字放句首時，動詞緊接在後｜放最後
前面的標點｜句點、逗號都可以，能另起一句｜用逗號，正式寫作不另起一句
站在哪裡｜句首或句中：Wir fahren deshalb mit dem Bus.｜只能在子句開頭
指什麼｜前一句，甚至前面一整段｜逗號前面那半句
能不能強調｜可以：gerade deshalb、nur deshalb、deshalb, weil …｜不行
單獨出現｜回答：Deshalb!｜變成問句：Weshalb?
讀起來｜兩件事一樣重要，停頓一下再說結果｜後半句是順著補充，一口氣講完
在哪裡用｜說話和寫作都常用｜書面為主；說話時多半用 und deshalb、und dabei
`, 3, 'rules').map(([what, d, w]) => ({ what, d, w }));

export interface NoTwin {
  word: string;
  zh: string;
  example: Marked;
  gloss: string;
  /** What to use instead, and why the partner does not do. */
  instead: string;
}

/** They look like halves of a pair, but the other half means something else or does not exist. */
export const NO_TWINS: NoTwin[] = rows(`
dabei｜明明、其實｜Er klagt über Stress, dabei *hat* er gerade Urlaub.｜他抱怨壓力大，明明正在休假。｜這個意思不能換成 wobei。想用子句就用 obwohl：obwohl er gerade Urlaub hat。
wobei｜不過、只是｜Das Hotel ist schön, wobei das Frühstück besser sein *könnte*.｜旅館很漂亮，不過早餐可以再好一點。｜這個意思不能換成 dabei。想另起一句就用 allerdings：Allerdings könnte das Frühstück besser sein. 說話時常聽到 wobei 停頓一下，後面動詞卻在第二位；書寫時不要這樣。
damit｜為了、好讓｜Sprich bitte lauter, damit dich alle *hören*.｜請說大聲一點，好讓大家都聽得到。｜da-＋介系詞的字裡，只有它會自己帶子句。看動詞就能分：動詞第二位是「這麼一來」，動詞最後是「為了」。
danach｜之後｜Erst wird gewählt, danach *beginnen* die Gespräche.｜先選舉，之後才開始會談。｜wonach 多半是「內容是、根據」，不是「之後」。前一件事引發後一件事時，用 woraufhin。
darum｜所以｜Es regnet, darum *bleiben* wir zu Hause.｜下雨了，所以我們待在家。｜不能換成 warum。warum 問「為什麼」：Ich weiß nicht, warum er fehlt. 要接結果就用 weshalb。
daher｜因此｜Die Straße ist glatt, daher *fahren* alle langsam.｜路很滑，因此大家都開得很慢。｜woher 是「從哪裡」：Woher kommt der Rauch? 要接結果一樣用 weshalb。
darunter｜其中有｜Zwölf Menschen wurden verletzt, darunter zwei Kinder.｜十二人受傷，其中有兩名兒童。｜後面只接名詞，沒有動詞，新聞報傷亡和名單時很常見。worunter 不能這樣換，它多半跟著動詞走：worunter viele leiden（很多人因此受苦）。
trotzdem｜還是、儘管如此｜Es regnet, trotzdem *gehen* wir spazieren.｜在下雨，我們還是去散步。｜沒有 w- 的搭檔。用子句就要改放在原因那半句：Obwohl es regnet, gehen wir spazieren.
`, 5, 'no pairs').map(([word, zh, example, gloss, instead]) => ({ word, zh, example: marked(example), gloss, instead }));

/** wo- or a preposition with a relative pronoun: wobei, bei dem. */
export const WO_OR_WHICH: { of: string; use: string; example: Marked; gloss: string }[] = rows(`
前面整件事｜wo-：wobei｜Zwei Züge stießen zusammen, wobei zehn Menschen verletzt *wurden*.｜兩列火車相撞，十人受傷。
一個名詞（事物）｜介系詞＋關係代名詞：bei dem｜Der Unfall, bei dem zehn Menschen verletzt *wurden*, geschah am Morgen.｜造成十人受傷的那場事故發生在早上。
報告、規定、法律的內容｜wonach｜Es gibt eine Studie, wonach Kinder zu wenig *schlafen*.｜有研究指出，兒童睡得太少。
alles、etwas、nichts、das｜wo-：woran｜Das ist alles, woran ich mich *erinnere*.｜我記得的就這些了。
人｜一定用介系詞＋關係代名詞：auf die｜Die Frau, auf die wir *warten*, kommt später.｜我們在等的那位女士晚點才來。
`, 4, 'relative').map(([of, use, example, gloss]) => ({ of, use, example: marked(example), gloss }));

/** German da- is there, wo- is where, hier- is here. — where English has no such word. */
export const ENGLISH: { de: string; there: string; where: string; now: string }[] = rows(`
dadurch／wodurch｜thereby｜whereby｜thereby＋-ing 仍常用。whereby 是「藉由它、依照它」，正式文章才用。
deshalb／weshalb｜therefore｜wherefore｜therefore 仍常用。wherefore 是古語，現在說 which is why。
daraufhin／woraufhin｜thereupon｜whereupon｜都很文雅，whereupon 多見於敘事。平常說 and then。
danach｜thereafter｜whereafter｜thereafter 是正式的 after that，whereafter 幾乎沒人用。
darin／worin｜therein｜wherein｜法律和學術用語。Therein lies the problem 等於 Darin liegt das Problem。
davon／wovon｜thereof｜whereof｜合約用語，平常說 of it、of which。
damit／womit｜therewith｜wherewith｜幾乎只剩法律文件，平常說 with it、with which。
wohingegen｜—｜whereas｜仍常用。德文平常說 während。
hiermit｜hereby｜—｜正式宣告：Hiermit kündige ich … 就是 I hereby resign …
dabei／wobei｜—｜—｜英文沒有對應的字。看意思換成 -ing、in the process 或 although。
`, 4, 'English').map(([de, there, where, now]) => ({ de, there, where, now }));

/** Where German and English relatives lead astray. */
export const ENGLISH_TRAPS: { title: string; why: string; de: Marked; en: string; wrong?: string }[] = rows(`
wobei 不是 whereby｜長得像，但是 whereby 裡的 by 是「藉由」，bei 是「在…的時候」。wobei 翻成英文多半是 -ing 或 with。｜Zwei Züge stießen zusammen, wobei zehn Menschen verletzt *wurden*.｜Two trains collided, injuring ten people.｜Two trains collided, whereby ten people were injured.
whereby 多半是 wonach、bei dem｜接在 system、rule、agreement 後面的 whereby 是「依照它」，德文用 wonach 或介系詞＋關係代名詞。｜Es gilt eine Regel, wonach jeder nur einmal abstimmen *darf*.｜There is a rule whereby everyone may vote only once.｜—
thereby＋-ing 是 wodurch 或 und … dadurch｜德文沒有這種 -ing 句型，要改成子句，或用 und 再接一個動詞。｜Die Firma schloss zwei Werke, wodurch sie Millionen *sparte*.｜The company closed two plants, thereby saving millions.｜—
weshalb 是 which is why｜不要翻成 wherefore 或 why。英文的 why 不能直接接在一句話後面說結果，德文的 warum 也不行。｜Der Strom fiel aus, weshalb die Klinik Patienten verlegen *musste*.｜The power failed, which is why the hospital had to transfer patients.｜The power failed, why the hospital had to transfer patients.
`, 5, 'traps').map(([title, why, de, en, wrong]) => ({ title, why, de: marked(de), en, ...(wrong === '—' ? {} : { wrong }) }));

/** As CONNECTOR_QUIZ. */
export const TWIN_QUIZ = parseQuestions(`
strom｜Der Strom fiel aus, _ die Klinik Patienten verlegen musste.｜停電了，醫院因此必須把病人轉走。｜weshalb=動詞 musste 在最後，所以用 w-。｜deshalb=意思對，但是動詞要緊接在後：deshalb musste die Klinik …｜warum=只能問「為什麼」，不能接在一句話後面說結果。
flug｜Der Zug hatte Verspätung, _ verpasste sie ihren Flug.｜火車誤點，她因此錯過了班機。｜deshalb=動詞 verpasste 緊接在後，所以用 d-。｜weshalb=動詞要放最後：weshalb sie ihren Flug verpasste。｜weswegen=跟 weshalb 一樣，動詞要放最後。
baum｜Ein Baum stürzte auf die Straße, _ der Verkehr stundenlang stillstand.｜一棵樹倒在路上，造成交通停擺數小時。｜wodurch=樹倒是直接原因，動詞放最後。｜dadurch=意思對，但是動詞要緊接在後：dadurch stand der Verkehr …｜wonach=「內容是、根據」，要接在報告或規定後面。
rauch｜Ein Passagier roch Rauch. _ kehrte das Flugzeug um.｜一名乘客聞到煙味，飛機於是折返。｜Daraufhin=另起一句，動詞在第二位，用 d-。｜Woraufhin=前面只能是逗號，不能另起一句。｜Wobei=前面只能是逗號，而且是「過程中」。
unfall｜Zwei Züge stießen zusammen, _ zehn Menschen verletzt wurden.｜兩列火車相撞，十人受傷。｜wobei=相撞過程中發生的事，動詞放最後。｜dabei=意思對，但是動詞要緊接在後：dabei wurden zehn Menschen verletzt。｜wonach=「內容是、根據」，要接在報告或規定後面。
relativ｜Der Unfall, _ zehn Menschen verletzt wurden, geschah am Morgen.｜造成十人受傷的那場事故發生在早上。｜bei dem=修飾名詞 der Unfall，用介系詞＋關係代名詞。｜dabei=是副詞，不能帶子句。｜wobei=指前面整件事，不修飾一個名詞。
finale｜Das Team gewann auch das letzte Spiel. _ steht es im Finale.｜球隊最後一場也贏了，於是進入決賽。｜Damit=「這麼一來」，另起一句用 d-。｜Womit=前面只能是逗號，不能另起一句。｜Dabei=「過程中」或「明明」，不是結果。
laut｜Sprich bitte lauter, _ dich alle hören.｜請說大聲一點，好讓大家都聽得到。｜damit=「為了」，這個用法動詞放最後。｜womit=「這麼一來」或「用什麼」，不表示目的。｜deshalb=說結果，而且動詞要緊接在後。
bericht｜Es gibt Berichte, _ der Minister zurücktreten will.｜有報導說部長打算辭職。｜wonach=接在報導後面，說出內容。｜danach=「之後」，而且動詞要緊接在後。｜wodurch=「造成」：報導不會讓部長想辭職。
urlaub｜Er klagt über Stress, _ hat er gerade Urlaub.｜他抱怨壓力大，明明正在休假。｜dabei=「明明」，動詞緊接在後。｜obwohl=意思對，但是動詞要放最後：obwohl er gerade Urlaub hat。｜wobei=動詞要放最後，而且只是「不過」。
hotel｜Das Hotel ist schön, _ das Frühstück besser sein könnte.｜旅館很漂亮，不過早餐可以再好一點。｜wobei=補一個小缺點，動詞放最後。｜allerdings=意思對，但是動詞要緊接在後：allerdings könnte das Frühstück …｜dabei=動詞要緊接在後，而且是「明明」。
regen｜Es regnet, _ bleiben wir zu Hause.｜下雨了，所以我們待在家。｜darum=「所以」，動詞緊接在後。｜warum=只能問「為什麼」。｜weshalb=動詞要放最後：weshalb wir zu Hause bleiben。
frei｜Der Eintritt ist frei, _ sich viele Familien freuen.｜免費入場，很多家庭都很高興。｜worüber=sich freuen über，動詞放最後。｜darüber=意思對，但是動詞要緊接在後：darüber freuen sich …｜wobei=freuen 配的介系詞是 über，不是 bei。
frau｜Die Frau, _ wir warten, kommt später.｜我們在等的那位女士晚點才來。｜auf die=指人，只能用介系詞＋關係代名詞。｜darauf=是副詞，不能帶子句。｜worauf=wo- 不能指人。
alles｜Das ist alles, _ ich mich erinnere.｜我記得的就這些了。｜woran=alles 後面用 wo-，介系詞來自 sich erinnern an。｜daran=是副詞，不能帶子句。｜worüber=erinnern 配的介系詞是 an，不是 über。
kinder｜Zwölf Menschen wurden verletzt, _ zwei Kinder.｜十二人受傷，其中有兩名兒童。｜darunter=「其中有」，後面只接名詞。｜wobei=後面要有動詞。｜demnach=「據此」，後面要有動詞。
dorf｜Die Straße ist gesperrt, wir fahren _ über die Dörfer.｜道路封閉，所以我們走村莊那邊。｜deshalb=放在句子中間，只能用 d-。｜weshalb=只能站在子句開頭。｜wodurch=只能站在子句開頭。
kuchen｜Sie kam nur _, weil es Kuchen gab.｜她只是因為有蛋糕才來的。｜deshalb=deshalb, weil … 前後呼應，只能用 d-。｜weshalb=不能跟 weil 呼應。｜womit=「這麼一來」，不能跟 weil 呼應。
werk｜Die Firma schloss zwei Werke, _ sie Millionen sparte.｜公司關閉兩座工廠，藉此省下數百萬（thereby saving millions）。｜wodurch=關廠是省錢的方法，等於 thereby＋-ing。｜dadurch=動詞要緊接在後：dadurch sparte sie …｜wonach=「內容是、根據」，要接在報告或規定後面。
regel｜Es gilt eine Regel, _ jeder nur einmal abstimmen darf.｜有一條規定，每人只能投票一次（a rule whereby …）。｜wonach=說出規定的內容，等於這裡的 whereby。｜wobei=長得像 whereby，意思卻是「過程中、不過」。｜demnach=意思接近，但是動詞要緊接在後：demnach darf jeder …
`);

const WORDS = new Set([...TWINS.flatMap((t) => [t.d, t.w]), ...NO_TWINS.map((n) => n.word)]);
/** Is it one of the words this tab tells apart? The lookup page then links here. */
export const isTwin = (word: string) => WORDS.has(word.toLowerCase());
