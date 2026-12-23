/**
 * German confusable verb sets (AG-DE-3): words learners already know individually
 * that get mixed up when placed side by side (erhalten / behalten / enthalten /
 * sich verhalten). Each set explains the core difference and supplies cloze
 * sentences where only one word of the set fits.
 */
import type { Cloze } from '../../../core/cards';
import { headword, senseOf, type DeWord } from '../lexicon';

export interface ClozeItem {
  /** 0-based index of the correct word in `ConfusableSet.words`. */
  answer: number;
  /** Complete original B2 German sentence (new spelling). */
  sentence: string;
  /** Forms of the answer as they stand in `sentence`: 1 piece, or 2 when a separable verb splits. */
  pieces: string[];
  /** Traditional Chinese translation of the full sentence. */
  gloss: string;
}

export interface ConfusableSet {
  id: string;
  title: string;
  words: DeWord[];
  /** How to tell the words apart, in 1–2 sentences (Traditional Chinese). */
  tip: string;
  items: ClozeItem[];
}

export interface SentenceToken {
  text: string;
  matched: boolean;
}

const WORD_PART = /^[A-Za-zÄÖÜäöüß]+$/;

/**
 * Split a sentence into alternating German-word and non-word tokens, marking
 * exact whole-word matches of `pieces` (so `"an"` never matches inside `"kann"`).
 */
export function splitSentenceByPieces(sentence: string, pieces: readonly string[]): SentenceToken[] {
  const target = new Set(pieces);
  return sentence
    .split(/([A-Za-zÄÖÜäöüß]+)/)
    .filter((part) => part.length > 0)
    .map((text) => ({ text, matched: WORD_PART.test(text) && target.has(text) }));
}

/** 可分／不可分 for a word the set has twice under one spelling (umgehen), so that its options can be told apart. */
export const twinSense = (set: ConfusableSet, w: DeWord): string | undefined =>
  set.words.some((x) => x !== w && headword(x) === headword(w)) ? senseOf(w) : undefined;

/** A question as a review card keeps it. */
export function clozeOf(set: ConfusableSet, item: ClozeItem): Cloze {
  const parts = [''];
  for (const t of splitSentenceByPieces(item.sentence, item.pieces)) {
    if (t.matched) parts.push(t.text, '');
    else parts[parts.length - 1] += t.text;
  }
  const options = set.words.map((w) => {
    const sense = twinSense(set, w);
    return { text: headword(w) + (sense ? `（${sense}）` : ''), gloss: w.gloss };
  });
  return { parts, options, answer: item.answer, tip: set.tip };
}

const v = (text: string, morph: string, root: string, gloss: string, extra: Partial<DeWord> = {}): DeWord => ({
  text,
  morph,
  pos: 'V',
  root,
  gloss,
  ...extra,
});

const n = (text: string, morph: string, gender: 'm' | 'f' | 'n', plural: string, root: string, gloss: string, extra: Partial<DeWord> = {}): DeWord => ({
  text,
  morph,
  pos: 'N',
  gender,
  plural,
  root,
  gloss,
  ...extra,
});

export const CONFUSABLES: ConfusableSet[] = [
  {
    id: 'halten',
    title: 'erhalten／behalten／enthalten／sich verhalten',
    words: [
      v('erhalten', 'er+halten', 'halt', '收到、保留（較正式）', { gov: '+Akk', en: 'receive / preserve', level: 'B2' }),
      v('behalten', 'be+halten', 'halt', '留著、記住不放', { gov: '+Akk', en: 'keep', level: 'B1' }),
      v('enthalten', 'ent+halten', 'halt', '包含、含有（成分）', { gov: '+Akk', en: 'contain', level: 'B2' }),
      v('verhalten', 'ver+halten', 'halt', '表現、舉止', { refl: true, en: 'behave', level: 'B1' }),
    ],
    tip: 'er- 是「拿到、維持結果」（erhalten 收到），be- 是「留在自己身邊不還」（behalten），ent- 在這裡表「內含的成分」（enthalten）；加 sich 的 verhalten 才是「舉止表現」。',
    items: [
      {
        answer: 0,
        sentence: 'Gestern haben wir endlich die offizielle Zusage der Universität erhalten.',
        pieces: ['erhalten'],
        gloss: '昨天我們終於收到大學的正式錄取通知了。',
      },
      {
        answer: 1,
        sentence: 'Du darfst den alten Regenschirm ruhig behalten, ich habe schon einen neuen.',
        pieces: ['behalten'],
        gloss: '這把舊雨傘你儘管留著吧，我已經有新的了。',
      },
      {
        answer: 2,
        sentence: 'Dieses Getränk enthält keinen Zucker, sondern nur natürliches Aroma.',
        pieces: ['enthält'],
        gloss: '這瓶飲料不含糖，只含有天然香料。',
      },
      {
        answer: 3,
        sentence: 'Trotz der großen Aufregung verhielt sich die Kandidatin im Gespräch völlig ruhig.',
        pieces: ['verhielt'],
        gloss: '儘管非常緊張，那位應徵者在面試中表現得相當冷靜。',
      },
    ],
  },
  {
    id: 'fahren',
    title: 'erfahren／sich verfahren／das Verfahren',
    words: [
      v('erfahren', 'er+fahren', 'fahr', '得知、獲悉', { aux: 'haben', gov: '+Akk / von +Dat', en: 'learn / find out', level: 'B1' }),
      v('verfahren', 'ver+fahren', 'fahr', '開錯路、迷路', { refl: true, aux: 'haben', en: 'get lost while driving', level: 'B1' }),
      n('Verfahren', 'Ver+fahr+en', 'n', '-', 'fahr', '程序、方法、手續', { en: 'procedure / process', level: 'B2' }),
    ],
    tip: 'erfahren 是「經由聽聞而得知」（用 haben），sich verfahren 遵循 ver- 的「做錯」義（開車迷路，同樣用 haben）；大寫中性名詞 das Verfahren 則是「程序、工藝、手續」，複數同形。',
    items: [
      {
        answer: 0,
        sentence: 'Erst aus der Zeitung habe ich erfahren, dass die Brücke gesperrt wird.',
        pieces: ['erfahren'],
        gloss: '我是看了報紙才知道那座橋要封閉了。',
      },
      {
        answer: 1,
        sentence: 'Ohne Navigationsgerät hätten wir uns im Industriegebiet bestimmt verfahren.',
        pieces: ['verfahren'],
        gloss: '沒有導航的話，我們在工業區一定會開錯路。',
      },
      {
        answer: 2,
        sentence: 'Das neue Verfahren zur Wasserreinigung spart viel Energie und Zeit.',
        pieces: ['Verfahren'],
        gloss: '這套新的淨水程序省下了大量能源與時間。',
      },
    ],
  },
  {
    id: 'lassen',
    title: 'entlassen／verlassen／erlassen／überlassen',
    words: [
      v('entlassen', 'ent+lassen', 'lass', '解僱、讓出院／釋放', { gov: '+Akk', en: 'dismiss / discharge', level: 'B2' }),
      v('verlassen', 'ver+lassen', 'lass', '離開、拋棄', { gov: '+Akk', en: 'leave', level: 'B1' }),
      v('erlassen', 'er+lassen', 'lass', '頒布（法令）、免除', { gov: '+Akk / +Dat +Akk', en: 'enact / waive', level: 'C1' }),
      v('überlassen', 'über+lassen', 'lass', '交給、留給某人決定', { gov: '+Dat +Akk', en: 'leave to someone', level: 'B2' }),
    ],
    tip: 'entlassen 是把人「放出去」（開除或出院）；verlassen 是自己「離開某地或某人」；erlassen 是官方「發布法令或免除義務」；überlassen 則是把東西或決定權「移交給對方」。',
    items: [
      {
        answer: 0,
        sentence: 'Nach der Operation wurde der Patient bereits am dritten Tag aus der Klinik entlassen.',
        pieces: ['entlassen'],
        gloss: '手術後第三天，那位病人就已經獲准出院了。',
      },
      {
        answer: 1,
        sentence: 'Sie verließ das Büro pünktlich um fünf, um den letzten Zug zu erreichen.',
        pieces: ['verließ'],
        gloss: '她五點準時離開辦公室，好趕上最後一班火車。',
      },
      {
        answer: 2,
        sentence: 'Das Parlament will noch vor Jahresende ein strengeres Gesetz erlassen.',
        pieces: ['erlassen'],
        gloss: '國會打算在年底前頒布更嚴格的法律。',
      },
      {
        answer: 3,
        sentence: 'Die Entscheidung über die genaue Terminplanung überlasse ich dir.',
        pieces: ['überlasse'],
        gloss: '具體的時程安排就交給你決定了。',
      },
    ],
  },
  {
    id: 'kennen',
    title: 'erkennen／bekennen／anerkennen',
    words: [
      v('erkennen', 'er+kennen', 'kenn', '認出、察覺、意識到', { gov: '+Akk', en: 'recognize / realize', level: 'B1' }),
      v('bekennen', 'be+kennen', 'kenn', '坦白、承認（過錯）、表態支持', { gov: '+Akk / sich zu +Dat', en: 'confess / acknowledge', level: 'B2' }),
      v('anerkennen', 'an|er+kennen', 'kenn', '正式承認、認可（學歷、成就）', { gov: '+Akk', en: 'officially recognize', level: 'B2' }),
    ],
    tip: 'erkennen 是感官或理智上的「認出來、看出問題」；bekennen 多半帶道德或立場（承認罪責、公開支持）；anerkennen 帶雙前綴且可分，專門表「官方認可學歷或肯定成就」。',
    items: [
      {
        answer: 0,
        sentence: 'Auf dem alten Gruppenfoto habe ich meinen Lehrer kaum erkannt.',
        pieces: ['erkannt'],
        gloss: '在那張舊合照上，我幾乎認不出我的老師。',
      },
      {
        answer: 1,
        sentence: 'Der Zeuge bekannte vor Gericht offen, dass er früher geschwiegen hatte.',
        pieces: ['bekannte'],
        gloss: '證人在法庭上坦白自己先前保持了沉默。',
      },
      {
        answer: 2,
        sentence: 'Viele Länder erkennen diesen ausländischen Abschluss nicht automatisch an.',
        pieces: ['erkennen', 'an'],
        gloss: '許多國家不會自動承認這個外國學歷。',
      },
      {
        answer: 2,
        sentence: 'Es fiel dem Trainer nicht schwer, die faire Leistung des Gegners anzuerkennen.',
        pieces: ['anzuerkennen'],
        gloss: '對教練來說，肯定對手的公平表現並不難。',
      },
    ],
  },
  {
    id: 'raten',
    title: 'beraten／verraten／erraten',
    words: [
      v('beraten', 'be+raten', 'rat', '提供建議、諮詢（專業）', { gov: '+Akk', en: 'advise / consult', level: 'B2' }),
      v('verraten', 'ver+raten', 'rat', '洩漏（秘密）、背叛', { gov: '+Akk / +Dat +Akk', en: 'betray / give away', level: 'B2' }),
      v('erraten', 'er+raten', 'rat', '猜中、猜出來', { gov: '+Akk', en: 'guess correctly', level: 'B1' }),
    ],
    tip: 'beraten 是「給建議、商議」（顧問諮詢）；verraten 把本來該藏好的「說出去或背叛」；erraten 則是 er-「做到結果」——真的猜對答案。',
    items: [
      {
        answer: 0,
        sentence: 'Ein erfahrener Steuerberater berät unsere Firma schon seit fünf Jahren.',
        pieces: ['berät'],
        gloss: '一位經驗豐富的稅務顧問已經為我們公司提供建議五年了。',
      },
      {
        answer: 1,
        sentence: 'Bitte verrate niemandem das Ende des Romans, ich habe ihn noch nicht fertig gelesen.',
        pieces: ['verrate'],
        gloss: '拜託別把小說結局告訴任何人，我還沒讀完。',
      },
      {
        answer: 2,
        sentence: 'Nach nur zwei kurzen Hinweisen hat sie das schwierige Lösungswort erraten.',
        pieces: ['erraten'],
        gloss: '只聽了兩個簡短提示，她就猜中了那個很難的謎底。',
      },
    ],
  },
  {
    id: 'stellen',
    title: 'bestellen／erstellen／herstellen／darstellen／feststellen／vorstellen',
    words: [
      v('bestellen', 'be+stellen', 'stell', '訂購、點餐', { gov: '+Akk', en: 'order', level: 'B1' }),
      v('erstellen', 'er+stellen', 'stell', '編寫、製作（報告、清單、網頁）', { gov: '+Akk', en: 'create / compile', level: 'B2' }),
      v('herstellen', 'her|stellen', 'stell', '製造、生產；建立（聯繫）', { gov: '+Akk', en: 'manufacture / establish', level: 'B2' }),
      v('darstellen', 'dar|stellen', 'stell', '呈現、描繪；構成（問題）', { gov: '+Akk', en: 'represent / depict', level: 'B2' }),
      v('feststellen', 'fest|stellen', 'stell', '發現、查明、確認', { gov: '+Akk', en: 'determine / notice', level: 'B2' }),
      v('vorstellen', 'vor|stellen', 'stell', '介紹、呈現（方案）', { gov: '+Akk / +Dat +Akk', en: 'introduce / present', level: 'B1' }),
    ],
    tip: '不可分看對象：bestellen 是「訂購」、erstellen 是「產出文件與系統」。可分看空間意象：herstellen（做出來生產）、darstellen（擺在眼前呈現或構成）、feststellen（釘住確認發現）、vorstellen（推到前面介紹）。',
    items: [
      {
        answer: 0,
        sentence: 'Wir haben die Ersatzteile bereits am Montag beim Lieferanten bestellt.',
        pieces: ['bestellt'],
        gloss: '我們星期一就已經向供應商訂購備用零件了。',
      },
      {
        answer: 1,
        sentence: 'Bis Freitag muss ich eine detaillierte Statistik für den Vorstand erstellen.',
        pieces: ['erstellen'],
        gloss: '星期五之前我必須為董事會編製一份詳細統計表。',
      },
      {
        answer: 2,
        sentence: 'Dieser kleine Betrieb stellt seit Generationen hochwertige Fahrräder her.',
        pieces: ['stellt', 'her'],
        gloss: '這間小工廠好幾代以來都生產高品質的腳踏車。',
      },
      {
        answer: 3,
        sentence: 'Die steigenden Mieten stellen für viele Studierende ein ernstes Problem dar.',
        pieces: ['stellen', 'dar'],
        gloss: '不斷上漲的房租對許多大學生構成嚴重的問題。',
      },
      {
        answer: 4,
        sentence: 'Bei der Kontrolle stellte der Techniker sofort einen Riss im Gehäuse fest.',
        pieces: ['stellte', 'fest'],
        gloss: '檢查時，技師立刻發現外殼上有一道裂痕。',
      },
      {
        answer: 5,
        sentence: 'Im nächsten Meeting stellt meine Kollegin das neue Konzept vor.',
        pieces: ['stellt', 'vor'],
        gloss: '下次會議上，我的同事會介紹這項新提案。',
      },
    ],
  },
  {
    id: 'ziehen',
    title: 'erziehen／beziehen／entziehen／verziehen／verzeihen',
    words: [
      v('erziehen', 'er+ziehen', 'zieh', '教育、教養（子女）', { gov: '+Akk', en: 'raise / educate', level: 'B2' }),
      v('beziehen', 'be+ziehen', 'zieh', '入住、領取、套（床單）', { gov: '+Akk', en: 'move into / obtain', level: 'B2' }),
      v('entziehen', 'ent+ziehen', 'zieh', '剝奪、撤銷（權利、執照）', { gov: '+Dat +Akk', en: 'withdraw / revoke', level: 'C1' }),
      v('verziehen', 'ver+ziehen', 'zieh', '寵壞（小孩）', { gov: '+Akk', en: 'spoil', level: 'B2' }),
      v('verzeihen', 'ver+zeihen', 'zeih', '原諒、寬恕', { gov: '+Dat', en: 'forgive', level: 'B1' }),
    ],
    tip: '前四個屬於 zieh 詞族（erziehen 教養、beziehen 領取或入住、entziehen 抽走剝奪、verziehen 教歪寵壞）。注意拼法陷阱：verziehen（過去分詞 verzogen）常和 verzeihen（原諒，過去分詞卻寫成 verziehen！）混淆。',
    items: [
      {
        answer: 0,
        sentence: 'Meine Großeltern haben vier Kinder mit viel Geduld und Konsequenz erzogen.',
        pieces: ['erzogen'],
        gloss: '我的祖父母用極大的耐心和原則養育了四個孩子。',
      },
      {
        answer: 1,
        sentence: 'Wegen eines Wasserschadens konnten die Mieter die Wohnung erst spät beziehen.',
        pieces: ['beziehen'],
        gloss: '由於漏水受損，房客很晚才得以入住這間公寓。',
      },
      {
        answer: 2,
        sentence: 'Nach dem schweren Unfall entzog die Behörde dem Fahrer sofort den Führerschein.',
        pieces: ['entzog'],
        gloss: '那場嚴重車禍後，主管機關立刻吊銷了駕駛的駕照。',
      },
      {
        answer: 3,
        sentence: 'Oma verzieht den kleinen Enkel oft, indem sie ihm ständig Süßigkeiten schenkt.',
        pieces: ['verzieht'],
        gloss: '奶奶常把小孫子寵壞，老是送他糖果。',
      },
      {
        answer: 4,
        sentence: 'Kannst du mir noch einmal verzeihen, dass ich deinen Geburtstag vergessen habe?',
        pieces: ['verzeihen'],
        gloss: '你可以再原諒我一次忘記你的生日嗎？',
      },
    ],
  },
  {
    id: 'setzen',
    title: 'ersetzen／versetzen／besetzen／übersetzen',
    words: [
      v('ersetzen', 'er+setzen', 'setz', '取代、更換', { gov: '+Akk', en: 'replace', level: 'B2' }),
      v('versetzen', 'ver+setzen', 'setz', '調職、移動位置', { gov: '+Akk', en: 'transfer / relocate', level: 'B2' }),
      v('besetzen', 'be+setzen', 'setz', '佔滿、填補（職缺）、佔領', { gov: '+Akk', en: 'occupy / fill a position', level: 'B2' }),
      v('übersetzen', 'über+setzen', 'setz', '翻譯（不可分）', { gov: '+Akk', en: 'translate', level: 'B1' }),
    ],
    tip: 'ersetzen 是「換上新的來取代舊的」；versetzen 是「把人或東西移到另一處（如調職）」；besetzen 是「把位子或職缺填滿佔住」；不可分的 übersetzen（重音在 setz）則是「翻譯」。',
    items: [
      {
        answer: 0,
        sentence: 'Der kaputte Akku lässt sich leider nicht so einfach durch ein Fremdmodell ersetzen.',
        pieces: ['ersetzen'],
        gloss: '這顆壞掉的電池可惜沒辦法輕易用副廠型號取代。',
      },
      {
        answer: 1,
        sentence: 'Der Konzern versetzte den Projektleiter für zwei Jahre in die Filiale nach Wien.',
        pieces: ['versetzte'],
        gloss: '這家集團把專案經理調派到維也納的分公司兩年。',
      },
      {
        answer: 2,
        sentence: 'Alle freien Stellen in der Abteilung wurden bereits vor dem Sommer besetzt.',
        pieces: ['besetzt'],
        gloss: '部門裡所有空缺的職位在夏天前就已經補滿了。',
      },
      {
        answer: 3,
        sentence: 'Ein renommierter Literaturübersetzer hat den gesamten Roman ins Deutsche übersetzt.',
        pieces: ['übersetzt'],
        gloss: '一位知名的文學譯者把整本小說翻譯成了德文。',
      },
    ],
  },
  {
    id: 'sprechen',
    title: 'versprechen／besprechen／entsprechen／widersprechen',
    words: [
      v('versprechen', 'ver+sprechen', 'sprech', '承諾、保證', { gov: '+Dat +Akk', en: 'promise', level: 'B1' }),
      v('besprechen', 'be+sprechen', 'sprech', '討論、商討（某事）', { gov: '+Akk', en: 'discuss', level: 'B1' }),
      v('entsprechen', 'ent+sprechen', 'sprech', '符合、相當於', { gov: '+Dat', en: 'correspond to / meet', level: 'B2' }),
      v('widersprechen', 'wider+sprechen', 'sprech', '反駁、與……矛盾', { gov: '+Dat', en: 'contradict / disagree', level: 'B2' }),
    ],
    tip: '這組要注意格的搭配：besprechen（討論）接 Akk；entsprechen（符合）和 widersprechen（反駁）都接 Dat；versprechen 則是「答應某人（Dat）某事（Akk）」。',
    items: [
      {
        answer: 0,
        sentence: 'Er hat mir fest versprochen, dass er heute Abend pünktlich erscheint.',
        pieces: ['versprochen'],
        gloss: '他向我鄭重承諾，今天晚上一定會準時到場。',
      },
      {
        answer: 1,
        sentence: 'Die offenen Details des Vertrags besprechen wir morgen in Ruhe.',
        pieces: ['besprechen'],
        gloss: '合約裡尚未敲定的細節，我們明天再好好討論。',
      },
      {
        answer: 2,
        sentence: 'Das Ergebnis entspricht überhaupt nicht den Erwartungen der Kundschaft.',
        pieces: ['entspricht'],
        gloss: '這個結果完全不符合顧客的預期。',
      },
      {
        answer: 3,
        sentence: 'Seine neue Aussage widerspricht den Daten aus dem Laborbericht deutlich.',
        pieces: ['widerspricht'],
        gloss: '他的新說法明顯與實驗室報告的數據相矛盾。',
      },
    ],
  },
  {
    id: 'tragen',
    title: 'ertragen／vertragen／betragen／übertragen／beitragen',
    words: [
      v('ertragen', 'er+tragen', 'trag', '忍受（痛苦、噪音、態度）', { gov: '+Akk', en: 'endure / bear', level: 'B2' }),
      v('vertragen', 'ver+tragen', 'trag', '承受、消化得了（食物、藥物、陽光）', { gov: '+Akk', en: 'tolerate / digest', level: 'B2' }),
      v('betragen', 'be+tragen', 'trag', '共計、金額或數量為', { gov: '+Akk', en: 'amount to', level: 'B2' }),
      v('übertragen', 'über+tragen', 'trag', '轉播、傳染、交辦', { gov: '+Akk / +Dat +Akk', en: 'broadcast / transmit / transfer', level: 'B2' }),
      v('beitragen', 'bei|tragen', 'trag', '做出貢獻、有助於', { gov: 'zu +Dat', en: 'contribute to', level: 'B2' }),
    ],
    tip: 'ertragen 是心理或感官上「硬撐忍受」（噪音、羞辱）；vertragen 是身體「耐受得住」（海鮮、乳糖、酒精）；betragen 表數值「總計為」；übertragen 是「從這邊傳到那邊」（轉播、傳染、託付）；可分的 beitragen 接 zu，表「貢獻」。',
    items: [
      {
        answer: 0,
        sentence: 'Den ständigen Baulärm unter unserem Fenster kann ich nicht länger ertragen.',
        pieces: ['ertragen'],
        gloss: '窗戶底下沒完沒了的施工噪音我再也受不了了。',
      },
      {
        answer: 1,
        sentence: 'Leider vertrage ich keine Milchprodukte und trinke deshalb Hafermilch.',
        pieces: ['vertrage'],
        gloss: '可惜我的身體受不了乳製品，所以都喝燕麥奶。',
      },
      {
        answer: 2,
        sentence: 'Die gesamte Gebühr für den Kurs beträgt zweihundertachtzig Euro.',
        pieces: ['beträgt'],
        gloss: '這門課程的總費用是兩百八十歐元。',
      },
      {
        answer: 3,
        sentence: 'Das Endspiel wird am Samstagabend live im Fernsehen übertragen.',
        pieces: ['übertragen'],
        gloss: '決賽將在週六晚上於電視現場轉播。',
      },
      {
        answer: 4,
        sentence: 'Jeder Einzelne trägt mit kleinen Gewohnheiten zum Klimaschutz bei.',
        pieces: ['trägt', 'bei'],
        gloss: '每個人都能透過小習慣為氣候保護做出貢獻。',
      },
    ],
  },
  {
    id: 'sorgen',
    title: 'besorgen／versorgen／entsorgen',
    words: [
      v('besorgen', 'be+sorgen', 'sorg', '弄到、買到、代辦', { gov: '+Akk', en: 'get / procure', level: 'B1' }),
      v('versorgen', 'ver+sorgen', 'sorg', '供應、照料（飲食、能源、病患）', { gov: '+Akk mit +Dat', en: 'supply / care for', level: 'B2' }),
      v('entsorgen', 'ent+sorgen', 'sorg', '清運、回收處理（廢棄物）', { gov: '+Akk', en: 'dispose of', level: 'B2' }),
    ],
    tip: 'sorgen 家族是三個不可分前綴的縮影：be-「取得拿到」（買票、買材料）、ver-「持續供應與照顧」（供電、照護傷患）、ent-「移除清掉」（合法丟棄垃圾或電池）。',
    items: [
      {
        answer: 0,
        sentence: 'Ich besorge noch schnell frisches Brot beim Bäcker, bevor er schließt.',
        pieces: ['besorge'],
        gloss: '趁麵包店還沒關門，我趕快去買條新鮮麵包。',
      },
      {
        answer: 1,
        sentence: 'Die Sanitäter versorgten den verletzten Radfahrer sofort mit einem Verband.',
        pieces: ['versorgten'],
        gloss: '救護人員立刻幫受傷的騎士包紮處理。',
      },
      {
        answer: 2,
        sentence: 'Alte Batterien darf man nicht in den Hausmüll werfen, sondern muss sie getrennt entsorgen.',
        pieces: ['entsorgen'],
        gloss: '舊電池不能丟進一般家庭垃圾，必須分類回收處理。',
      },
    ],
  },
  {
    id: 'greifen',
    title: 'begreifen／ergreifen／angreifen／eingreifen',
    words: [
      v('begreifen', 'be+greifen', 'greif', '真正理解、領悟', { gov: '+Akk', en: 'grasp / comprehend', level: 'B2' }),
      v('ergreifen', 'er+greifen', 'greif', '抓住（機會）、採取（措施）', { gov: '+Akk', en: 'seize / take', level: 'B2' }),
      v('angreifen', 'an|greifen', 'greif', '攻擊、抨擊；腐蝕', { gov: '+Akk', en: 'attack', level: 'B2' }),
      v('eingreifen', 'ein|greifen', 'greif', '介入、干預（阻止情況惡化）', { en: 'intervene', level: 'B2' }),
    ],
    tip: 'begreifen 是腦袋「抓住」（完全領悟）；ergreifen 是伸手「抓到結果」（掌握機會、採取行動）；angreifen 是朝目標「撲上去攻擊」；eingreifen 則是「伸進中間插手干預」。',
    items: [
      {
        answer: 0,
        sentence: 'Erst nach der praktischen Übung begriff ich den Sinn der Formel.',
        pieces: ['begriff'],
        gloss: '實際練習過後，我才真正領悟這個公式的意義。',
      },
      {
        answer: 1,
        sentence: 'Wir sollten diese seltene Chance sofort ergreifen und den Vertrag prüfen.',
        pieces: ['ergreifen'],
        gloss: '我們應該立刻抓住這個難得的機會並檢視合約。',
      },
      {
        answer: 2,
        sentence: 'Im Wahlkampf greifen sich die beiden Politikerinnen häufig scharf an.',
        pieces: ['greifen', 'an'],
        gloss: '在選戰中，這兩位政治人物經常猛烈抨擊彼此。',
      },
      {
        answer: 3,
        sentence: 'Als der Streit eskalierte, griff der Sicherheitsdienst sofort ein.',
        pieces: ['griff', 'ein'],
        gloss: '爭執升級時，保全人員立刻介入處理。',
      },
    ],
  },
  {
    id: 'richten',
    title: 'berichten／errichten／unterrichten／einrichten',
    words: [
      v('berichten', 'be+richten', 'richt', '報導、彙報', { gov: 'über +Akk / von +Dat', en: 'report', level: 'B1' }),
      v('errichten', 'er+richten', 'richt', '興建、設立（建築、機構）', { gov: '+Akk', en: 'erect / build', level: 'C1' }),
      v('unterrichten', 'unter+richten', 'richt', '授課、教導；通知', { gov: '+Akk', en: 'teach / inform', level: 'B1' }),
      v('einrichten', 'ein|richten', 'richt', '佈置（房間）、開立（帳戶）、設立', { gov: '+Akk', en: 'furnish / set up', level: 'B2' }),
    ],
    tip: 'berichten 是把事情「報導出來」；errichten 偏向大型工程「蓋起來、設立」；unterrichten 是「教書授課」（也有正式的「通知」義）；einrichten 是把空間或系統「安排妥當、佈置或開通」。',
    items: [
      {
        answer: 0,
        sentence: 'Der Korrespondent berichtete live über die Folgen des starken Sturms.',
        pieces: ['berichtete'],
        gloss: '特派記者現場報導了這場強烈風暴帶來的影響。',
      },
      {
        answer: 1,
        sentence: 'Am Stadtrand wird derzeit ein modernes Krankenhaus errichtet.',
        pieces: ['errichtet'],
        gloss: '市郊目前正在興建一座現代化醫院。',
      },
      {
        answer: 2,
        sentence: 'Seit zwei Jahren unterrichtet meine Schwester Mathematik an einem Gymnasium.',
        pieces: ['unterrichtet'],
        gloss: '我姊姊兩年來一直在一家文法中學教數學。',
      },
      {
        answer: 3,
        sentence: 'Nach dem Umzug richten wir das Arbeitszimmer möglichst hell ein.',
        pieces: ['richten', 'ein'],
        gloss: '搬家之後，我們要把書房佈置得盡可能明亮。',
      },
    ],
  },
  {
    id: 'kommen',
    title: 'bekommen／entkommen／umkommen／ankommen',
    words: [
      v('bekommen', 'be+kommen', 'komm', '得到、收到（用 haben！）', { aux: 'haben', gov: '+Akk', en: 'get / receive', level: 'B1' }),
      v('entkommen', 'ent+kommen', 'komm', '逃脫、脫身', { aux: 'sein', gov: '+Dat', en: 'escape', level: 'B2' }),
      v('umkommen', 'um|kommen', 'komm', '喪命、遇難', { aux: 'sein', en: 'perish / die in an accident', level: 'B2' }),
      v('ankommen', 'an|kommen', 'komm', '抵達；取決於（auf +Akk）', { aux: 'sein', en: 'arrive / depend', level: 'B1' }),
    ],
    tip: '特別注意完成式助動詞：只有 bekommen 因為是及物動詞而改用 haben（ich habe bekommen），另外三個 entkommen（逃離）、umkommen（喪生）、ankommen（抵達）都維持 sein！',
    items: [
      {
        answer: 0,
        sentence: 'Für mein Praktikum habe ich gestern überraschend eine Zusage bekommen.',
        pieces: ['bekommen'],
        gloss: '我的實習申請昨天出乎意料地收到了錄取通知。',
      },
      {
        answer: 1,
        sentence: 'Der verletzte Fuchs ist den Jägern im dichten Nebel entkommen.',
        pieces: ['entkommen'],
        gloss: '那隻受傷的狐狸在濃霧中逃過了獵人的追捕。',
      },
      {
        answer: 2,
        sentence: 'Bei dem schweren Lawinenunglück kamen drei erfahrene Bergsteiger tragisch um.',
        pieces: ['kamen', 'um'],
        gloss: '在那場嚴重的雪崩意外中，三名經驗豐富的登山客不幸罹難。',
      },
      {
        answer: 3,
        sentence: 'Wegen der Baustelle kommt der Regionalzug heute zehn Minuten später an.',
        pieces: ['kommt', 'an'],
        gloss: '因為施工的關係，區間火車今天晚十分鐘抵達。',
      },
    ],
  },
  {
    id: 'mieten',
    title: 'mieten／vermieten',
    words: [
      v('mieten', 'mieten', 'miet', '租進（自己是房客）', { gov: '+Akk', en: 'rent (from someone)', level: 'B1' }),
      v('vermieten', 'ver+mieten', 'miet', '出租（自己是房東）', { gov: '+Akk', en: 'rent out', level: 'B1' }),
    ],
    tip: 'ver- 在這裡表示「方向反過來、交出去」：mieten 是付錢租進來（房客），vermieten 是收錢租出去（房東），跟 kaufen／verkaufen 同一組規律。',
    items: [
      {
        answer: 0,
        sentence: 'Für unseren Urlaub in Bayern mieten wir ein kleines Ferienhaus am See.',
        pieces: ['mieten'],
        gloss: '為了去巴伐利亞度假，我們租了一棟湖邊的小度假屋。',
      },
      {
        answer: 0,
        sentence: 'Da sein Auto in der Werkstatt war, hat er kurzfristig einen Wagen gemietet.',
        pieces: ['gemietet'],
        gloss: '因為他的車在修車廠，他臨時租了一輛車。',
      },
      {
        answer: 1,
        sentence: 'Die Eigentümerin vermietet ihre Dachgeschosswohnung nur an Nichtraucher.',
        pieces: ['vermietet'],
        gloss: '屋主只把頂樓公寓出租給不吸菸的人。',
      },
      {
        answer: 1,
        sentence: 'Bis Ende des Monats soll das leer stehende Ladenlokal wieder vermietet werden.',
        pieces: ['vermietet'],
        gloss: '這間空置的店面預計在月底前重新出租出去。',
      },
    ],
  },
  {
    id: 'leihen',
    title: 'leihen／verleihen／ausleihen',
    words: [
      v('leihen', 'leihen', 'leih', '借給（或向人借）', { gov: '+Dat +Akk', en: 'lend / borrow', level: 'B1' }),
      v('verleihen', 'ver+leihen', 'leih', '出租（商業）、頒發（獎項）', { gov: '+Dat +Akk', en: 'rent out / award', level: 'B2' }),
      v('ausleihen', 'aus|leihen', 'leih', '（從圖書館、單位）借出／借來', { gov: '+Akk', en: 'borrow / check out', level: 'B1' }),
    ],
    tip: '日常親友間用 leihen（雙向，靠上下文或詞序區分）；verleihen 表「商業出租」或正式的「頒發獎項、授予稱號」；ausleihen 則常用於圖書館借書或向機構借器材。',
    items: [
      {
        answer: 0,
        sentence: 'Kannst du mir dein Ladegerät für heute Nachmittag kurz leihen?',
        pieces: ['leihen'],
        gloss: '今天下午你可以借我一下你的充電器嗎？',
      },
      {
        answer: 1,
        sentence: 'Die Jury verleiht den internationalen Filmpreis jedes Jahr im Februar.',
        pieces: ['verleiht'],
        gloss: '評審團每年二月頒發這項國際電影獎。',
      },
      {
        answer: 2,
        sentence: 'Mit diesem Ausweis leihe ich mir regelmäßig Fachbücher in der Stadtbibliothek aus.',
        pieces: ['leihe', 'aus'],
        gloss: '憑這張證件，我會定期去市立圖書館借專業書籍。',
      },
      {
        answer: 2,
        sentence: 'Hast du das Stativ wirklich selbst gekauft oder nur beim Verein ausgeliehen?',
        pieces: ['ausgeliehen'],
        gloss: '這支腳架真的是你自己買的，還是只是跟社團借的？',
      },
    ],
  },
  {
    id: 'erinnern',
    title: 'sich erinnern／erinnern／sich merken／merken',
    words: [
      v('erinnern', 'er+innern', 'inner', '回想起、記得', { refl: true, gov: 'an +Akk', en: 'remember', level: 'B1' }),
      v('erinnern', 'er+innern', 'inner', '提醒某人；讓某人聯想到', { gov: '+Akk an +Akk', en: 'remind', level: 'B1' }),
      v('merken', 'merken', 'merk', '刻意記牢（腦中記下）', { refl: true, gov: '+Dat +Akk', en: 'memorize / keep in mind', level: 'B1' }),
      v('merken', 'merken', 'merk', '察覺、感覺到', { gov: '+Akk', en: 'notice / sense', level: 'B1' }),
    ],
    tip: 'erinnern 管「過去」：sich erinnern an 是自己想起來，不反身則是「提醒別人或像某人」。merken 管「現在與往後」：sich (Dat) etwas merken 是「牢記起來」，不反身的 merken 則是「注意到、感覺到」。',
    items: [
      {
        answer: 0,
        sentence: 'Ich erinnere mich noch genau an unseren ersten Tag in Heidelberg.',
        pieces: ['erinnere'],
        gloss: '我還清楚記得我們在海德堡的第一天。',
      },
      {
        answer: 1,
        sentence: 'Bitte erinnere mich morgen früh an den wichtigen Arzttermin.',
        pieces: ['erinnere'],
        gloss: '明天早上拜託提醒我那個重要的看診預約。',
      },
      {
        answer: 2,
        sentence: 'Diese lange Telefonnummer kann ich mir ohne Zettel einfach nicht merken.',
        pieces: ['merken'],
        gloss: '這串這麼長的電話號碼沒有紙條我根本記不住。',
      },
      {
        answer: 3,
        sentence: 'Sofort merkte sie, dass jemand die Unterlagen auf ihrem Schreibtisch sortiert hatte.',
        pieces: ['merkte'],
        gloss: '她立刻察覺有人整理過她書桌上的文件。',
      },
    ],
  },
  {
    id: 'lernen-lehren',
    title: 'lernen／lehren／studieren',
    words: [
      v('lernen', 'lernen', 'lern', '學習（技能、字詞、備試）', { gov: '+Akk', en: 'learn / study for', level: 'B1' }),
      v('lehren', 'lehren', 'lehr', '教導、傳授（書面、大學）', { gov: '+Akk +Akk', en: 'teach', level: 'B2' }),
      v('studieren', 'studieren', 'studier', '在大學攻讀（科系）', { gov: '+Akk', en: 'major in / study at university', level: 'B1' }),
    ],
    tip: 'lernen 是「自己學技能或背書」；lehren 是「教別人」（較正式，日常多用 unterrichten 或 beibringen）；studieren 只用於「在大學主修某個學科」或「仔細研讀文件」。',
    items: [
      {
        answer: 0,
        sentence: 'Für die mündliche Prüfung lernen die Teilnehmenden jede Woche zusammen.',
        pieces: ['lernen'],
        gloss: '為了口試，學員們每週都會一起溫習準備。',
      },
      {
        answer: 1,
        sentence: 'Die erfahrene Professorin lehrt seit über zwanzig Jahren europäische Geschichte.',
        pieces: ['lehrt'],
        gloss: '那位資深教授二十多年來一直講授歐洲史。',
      },
      {
        answer: 2,
        sentence: 'Nach dem Abitur möchte mein Bruder in München Maschinenbau studieren.',
        pieces: ['studieren'],
        gloss: '高中畢業後，我弟弟想在慕尼黑攻讀機械工程。',
      },
    ],
  },
  {
    id: 'legen-liegen',
    title: 'legen／liegen',
    words: [
      v('legen', 'legen', 'leg', '把……平放下去（規則動詞、+Akk 方向）', { gov: '+Akk', en: 'lay / put flat', level: 'B1' }),
      v('liegen', 'liegen', 'leg', '躺著、位於（強變化、+Dat 位置）', { en: 'lie / be located', level: 'B1' }),
    ],
    tip: '及物配動作、不及物配狀態：legen（規則：legte – gelegt）表示「放下去（wohin +Akk）」；liegen（強變化：lag – gelegen）表示「已經躺在某處（wo +Dat）」。',
    items: [
      {
        answer: 0,
        sentence: 'Er legt den Schlüssel immer sofort auf die Kommode neben der Haustür.',
        pieces: ['legt'],
        gloss: '他總是立刻把鑰匙放到大門旁的矮櫃上。',
      },
      {
        answer: 0,
        sentence: 'Hast du die saubere Tischdecke schon in die untere Schublade gelegt?',
        pieces: ['gelegt'],
        gloss: '你已經把乾淨的桌巾放進下層抽屜了嗎？',
      },
      {
        answer: 1,
        sentence: 'Die wichtigen Unterlagen liegen noch offen auf dem Besprechungstisch.',
        pieces: ['liegen'],
        gloss: '那些重要文件還攤開放在會議桌上。',
      },
      {
        answer: 1,
        sentence: 'Wegen der starken Grippe hat mein Kollege die ganze Woche im Bett gelegen.',
        pieces: ['gelegen'],
        gloss: '因為重感冒，我的同事整個禮拜都躺在床上。',
      },
    ],
  },
  {
    id: 'setzen-sitzen',
    title: 'setzen／sich setzen／sitzen',
    words: [
      v('setzen', 'setzen', 'setz', '把（別人或東西）放坐下（+Akk）', { gov: '+Akk', en: 'set / seat', level: 'B1' }),
      v('setzen', 'setzen', 'setz', '自己坐下（wohin +Akk）', { refl: true, en: 'sit down', level: 'B1' }),
      v('sitzen', 'sitzen', 'sitz', '坐著（wo +Dat）', { en: 'be sitting', level: 'B1' }),
    ],
    tip: 'setzen（setzte – gesetzt）表動作：沒反身是「讓別人或物品坐下」，加 sich 是「自己坐下（wohin +Akk）」。sitzen（saß – gesessen）則表「已經坐著（wo +Dat）」。',
    items: [
      {
        answer: 0,
        sentence: 'Der Vater setzte das müde Kind vorsichtig in den Kindersitz.',
        pieces: ['setzte'],
        gloss: '父親小心地把睏了的孩子抱進兒童安全座椅裡。',
      },
      {
        answer: 1,
        sentence: 'Bitte setzen Sie sich doch ans Fenster, dort ist es viel ruhiger.',
        pieces: ['setzen'],
        gloss: '請坐到窗邊吧，那裡安靜多了。',
      },
      {
        answer: 2,
        sentence: 'Seit zwei Stunden sitzen wir schon im Wartezimmer und warten auf das Ergebnis.',
        pieces: ['sitzen'],
        gloss: '我們已經在候診室坐了兩個小時等結果了。',
      },
    ],
  },
  {
    id: 'stellen-stehen',
    title: 'stellen／stehen',
    words: [
      v('stellen', 'stellen', 'stell', '把……直立放好（規則、+Akk 方向）', { gov: '+Akk', en: 'put upright', level: 'B1' }),
      v('stehen', 'stehen', 'steh', '站著、寫著、立於（強變化、+Dat 位置）', { en: 'stand / be written', level: 'B1' }),
    ],
    tip: 'stellen（規則：stellte – gestellt）是「把東西立著放過去（wohin +Akk）」；stehen（強變化：stand – gestanden）是「站立在某處，或文字寫在上面（wo +Dat）」。',
    items: [
      {
        answer: 0,
        sentence: 'Stell die Vase bitte nicht direkt an den Rand des Balkons.',
        pieces: ['Stell'],
        gloss: '拜託別把花瓶直接放在陽台邊緣。',
      },
      {
        answer: 0,
        sentence: 'Die Umzugshelfer haben das schwere Regal direkt ins Wohnzimmer gestellt.',
        pieces: ['gestellt'],
        gloss: '搬家工人把那個重書架直接搬進客廳立好了。',
      },
      {
        answer: 1,
        sentence: 'Die genauen Abfahrtszeiten stehen gut sichtbar auf der blauen Tafel.',
        pieces: ['stehen'],
        gloss: '確切的發車時間清楚地寫在那塊藍色告示牌上。',
      },
      {
        answer: 1,
        sentence: 'Vor der Tür hat ein Paket für die Nachbarin im Erdgeschoss gestanden.',
        pieces: ['gestanden'],
        gloss: '門口先前放著一個要給一樓女鄰居的包裹。',
      },
    ],
  },
  {
    id: 'stehen',
    title: 'verstehen／bestehen／entstehen／gestehen／aufstehen',
    words: [
      v('verstehen', 'ver+stehen', 'steh', '理解、聽懂', { gov: '+Akk', en: 'understand', level: 'B1' }),
      v('bestehen', 'be+stehen', 'steh', '通過（考試）、存在、由……組成', { gov: '+Akk / aus +Dat', en: 'pass / exist / consist of', level: 'B1' }),
      v('entstehen', 'ent+stehen', 'steh', '產生、形成', { aux: 'sein', en: 'emerge / arise', level: 'B2' }),
      v('gestehen', 'ge+stehen', 'steh', '坦承（過錯、秘密）', { gov: '+Dat +Akk', en: 'confess / admit', level: 'B2' }),
      v('aufstehen', 'auf|stehen', 'steh', '起床、起立', { aux: 'sein', en: 'get up', level: 'B1' }),
    ],
    tip: 'verstehen（理解）與 bestehen（通過考試／存在）搭配 haben；entstehen（產生形成）和可分的 aufstehen（起床）因為表示狀態變化而用 sein；gestehen 則是「坦白承認」。',
    items: [
      {
        answer: 0,
        sentence: 'Leider verstehe ich diesen Dialekt trotz meines langen Aufenthalts kaum.',
        pieces: ['verstehe'],
        gloss: '雖然住了很久，我還是幾乎聽不懂這個方言。',
      },
      {
        answer: 1,
        sentence: 'Mit guter Vorbereitung hat fast die gesamte Gruppe die Prüfung bestanden.',
        pieces: ['bestanden'],
        gloss: '因為準備充分，幾乎整組人都通過了考試。',
      },
      {
        answer: 2,
        sentence: 'Durch den plötzlichen Regen ist auf der Autobahn ein langer Stau entstanden.',
        pieces: ['entstanden'],
        gloss: '由於突如其來的大雨，高速公路上出現了長長車陣。',
      },
      {
        answer: 3,
        sentence: 'Am Ende gestand der Schüler ehrlich, dass er die Aufgabe abgeschrieben hatte.',
        pieces: ['gestand'],
        gloss: '最後那名學生誠實坦承自己抄了作業。',
      },
      {
        answer: 4,
        sentence: 'Im Winter steht sie meistens erst kurz vor sieben Uhr auf.',
        pieces: ['steht', 'auf'],
        gloss: '冬天時她通常快七點才起床。',
      },
    ],
  },
  {
    id: 'fallen',
    title: 'auffallen／einfallen／ausfallen／gefallen／überfallen',
    words: [
      v('auffallen', 'auf|fallen', 'fall', '引人注目、被注意到', { aux: 'sein', gov: '+Dat', en: 'stand out / catch notice', level: 'B2' }),
      v('einfallen', 'ein|fallen', 'fall', '突然想到（點子）', { aux: 'sein', gov: '+Dat', en: 'come to mind', level: 'B1' }),
      v('ausfallen', 'aus|fallen', 'fall', '取消、停辦；故障', { aux: 'sein', en: 'be canceled / fail', level: 'B1' }),
      v('gefallen', 'ge+fallen', 'fall', '令人喜歡', { aux: 'haben', gov: '+Dat', en: 'please / appeal to', level: 'B1' }),
      v('überfallen', 'über+fallen', 'fall', '搶劫、突襲', { aux: 'haben', gov: '+Akk', en: 'rob / raid', level: 'B2' }),
    ],
    tip: '可分的 auffallen（引起注意）、einfallen（靈光一閃）和 ausfallen（取消）都用 sein，前兩個常接 Dat。不可分的 gefallen（討人喜歡，Dat）與 überfallen（突襲搶劫，Akk）則都用 haben。',
    items: [
      {
        answer: 0,
        sentence: 'Mir fällt sofort auf, dass der Flur seit gestern frisch gestrichen ist.',
        pieces: ['fällt', 'auf'],
        gloss: '我立刻注意到走廊從昨天開始已經重新粉刷過了。',
      },
      {
        answer: 1,
        sentence: 'Zum Glück fiel mir sein Nachname noch rechtzeitig vor der Vorstellung ein.',
        pieces: ['fiel', 'ein'],
        gloss: '幸好在介紹之前，我及時想起了他的姓氏。',
      },
      {
        answer: 2,
        sentence: 'Wegen Krankheit des Dozenten fällt das Seminar am Donnerstag leider aus.',
        pieces: ['fällt', 'aus'],
        gloss: '因為講師生病，星期四的研討課可惜取消了。',
      },
      {
        answer: 3,
        sentence: 'Der ruhige Altbau mit den hohen Decken hat uns sofort gefallen.',
        pieces: ['gefallen'],
        gloss: '那棟挑高且安靜的老房子我們一眼就很喜歡。',
      },
      {
        answer: 4,
        sentence: 'Zwei maskierte Täter überfielen kurz vor Ladenschluss das kleine Juweliergeschäft.',
        pieces: ['überfielen'],
        gloss: '兩名蒙面嫌犯在打烊前搶劫了那間小珠寶店。',
      },
    ],
  },
  {
    id: 'nehmen',
    title: 'annehmen／aufnehmen／abnehmen／übernehmen／unternehmen／teilnehmen',
    words: [
      v('annehmen', 'an|nehmen', 'nehm', '接受、假設以為', { gov: '+Akk', en: 'accept / assume', level: 'B2' }),
      v('aufnehmen', 'auf|nehmen', 'nehm', '錄製、接待、收留', { gov: '+Akk', en: 'record / admit / take in', level: 'B2' }),
      v('abnehmen', 'ab|nehmen', 'nehm', '變瘦減少；接手或摘下', { gov: '+Dat +Akk', en: 'lose weight / decrease / take off', level: 'B1' }),
      v('übernehmen', 'über+nehmen', 'nehm', '接管、承擔（責任、費用）', { gov: '+Akk', en: 'take over / cover', level: 'B2' }),
      v('unternehmen', 'unter+nehmen', 'nehm', '採取（行動）、出遊進行活動', { gov: '+Akk', en: 'undertake / do together', level: 'B1' }),
      v('teilnehmen', 'teil|nehmen', 'nehm', '參加、參與', { gov: 'an +Dat', en: 'participate in', level: 'B1' }),
    ],
    tip: '可分的 an-「接受或假設」、auf-「吸納或錄下來」、ab-「減少變瘦或拿走」、teil-「分一份＝參與（an +Dat）」。不可分的 übernehmen 是「接手責任或費用」，unternehmen 是「著手去做活動或採取對策」。',
    items: [
      {
        answer: 0,
        sentence: 'Sie nahm das faire Arbeitsangebot des Verlags ohne langes Zögern an.',
        pieces: ['nahm', 'an'],
        gloss: '她毫不猶豫地接受了出版社合理的工作邀約。',
      },
      {
        answer: 1,
        sentence: 'Für unseren Podcast nehmen wir jedes Interview in einem ruhigen Studio auf.',
        pieces: ['nehmen', 'auf'],
        gloss: '為了我們的 Podcast，每段訪談我們都在安靜的錄音室錄製。',
      },
      {
        answer: 2,
        sentence: 'Seit er regelmäßig schwimmt, nimmt er langsam und gesund ab.',
        pieces: ['nimmt', 'ab'],
        gloss: '自從他規律游泳之後，體重慢慢且健康地下降了。',
      },
      {
        answer: 3,
        sentence: 'Der Arbeitgeber übernimmt die gesamten Kosten für die berufliche Weiterbildung.',
        pieces: ['übernimmt'],
        gloss: '雇主會負擔這次在職進修的全部費用。',
      },
      {
        answer: 4,
        sentence: 'Die Stadtverwaltung muss endlich etwas gegen die rasenden Autos unternehmen.',
        pieces: ['unternehmen'],
        gloss: '市政府必須終於採取行動來應對飆車問題了。',
      },
      {
        answer: 5,
        sentence: 'Über fünfzig Fachleute nehmen morgen an der internationalen Konferenz teil.',
        pieces: ['nehmen', 'teil'],
        gloss: '明天有超過五十位專家參加這場國際會議。',
      },
    ],
  },
  {
    id: 'geben',
    title: 'abgeben／angeben／aufgeben／ausgeben／vergeben／übergeben',
    words: [
      v('abgeben', 'ab|geben', 'geb', '繳交、轉交；放棄', { gov: '+Akk', en: 'hand in', level: 'B1' }),
      v('angeben', 'an|geben', 'geb', '填寫提供（資料）；炫耀', { gov: '+Akk', en: 'state / boast', level: 'B2' }),
      v('aufgeben', 'auf|geben', 'geb', '放棄；寄送（包裹）、點餐', { gov: '+Akk', en: 'give up / send', level: 'B1' }),
      v('ausgeben', 'aus|geben', 'geb', '花費（錢）、請客', { gov: '+Akk', en: 'spend / treat', level: 'B1' }),
      v('vergeben', 'ver+geben', 'geb', '核發、分配（名額、獎學金）', { gov: '+Akk', en: 'award / allocate', level: 'C1' }),
      v('übergeben', 'über+geben', 'geb', '親自移交（權力、物品）', { gov: '+Dat +Akk', en: 'hand over', level: 'B2' }),
    ],
    tip: 'abgeben 是「交出去」（作業、投票）；angeben 是「填報資料」（口語也有炫耀）；aufgeben 是「放棄」（或寄件）；ausgeben 是「花錢出去」。不可分的 vergeben 表「核發分配」，übergeben 表「正式移交給對方」。',
    items: [
      {
        answer: 0,
        sentence: 'Alle Studierenden geben ihre Hausarbeit spätestens nächsten Montag ab.',
        pieces: ['geben', 'ab'],
        gloss: '所有學生最晚要在下星期一繳交報告。',
      },
      {
        answer: 1,
        sentence: 'Im Formular gibst du bitte auch deine aktuelle Mobilnummer an.',
        pieces: ['gibst', 'an'],
        gloss: '請在表格裡也填上你目前的手機號碼。',
      },
      {
        answer: 2,
        sentence: 'Trotz mehrerer Rückschläge gibt das kleine Team seinen Traum nicht auf.',
        pieces: ['gibt', 'auf'],
        gloss: '儘管遭遇好幾次挫折，這支小團隊仍不放棄夢想。',
      },
      {
        answer: 3,
        sentence: 'Im letzten Urlaub gaben wir deutlich weniger Geld für Hotels aus.',
        pieces: ['gaben', 'aus'],
        gloss: '上次度假時我們花在飯店上的錢明顯少了許多。',
      },
      {
        answer: 4,
        sentence: 'Die Stiftung hat dieses Jahr zehn Stipendien an junge Forschende vergeben.',
        pieces: ['vergeben'],
        gloss: '這個基金會今年將十份獎學金核發給了年輕研究人員。',
      },
      {
        answer: 5,
        sentence: 'Der bisherige Geschäftsführer übergab die Unterlagen feierlich seinem Nachfolger.',
        pieces: ['übergab'],
        gloss: '卸任的執行長莊重地把文件移交給了繼任者。',
      },
    ],
  },
  {
    id: 'gehen',
    title: 'begehen／vergehen／entgehen／umgehen（不可分／可分）',
    words: [
      v('begehen', 'be+gehen', 'geh', '犯下（錯誤、罪行）；慶祝', { aux: 'haben', gov: '+Akk', en: 'commit / celebrate', level: 'B2' }),
      v('vergehen', 'ver+gehen', 'geh', '（時間）流逝、過去', { aux: 'sein', en: 'pass (time)', level: 'B1' }),
      v('entgehen', 'ent+gehen', 'geh', '錯過、逃過（注意）', { aux: 'sein', gov: '+Dat', en: 'escape notice / miss out on', level: 'C1' }),
      v('umgehen', 'um+gehen', 'geh', '繞過、規避（規定、塞車）', { aux: 'haben', gov: '+Akk', en: 'bypass / evade', level: 'B2' }),
      v('umgehen', 'um|gehen', 'geh', '對待、處理（某人或某物）', { aux: 'sein', gov: 'mit +Dat', en: 'handle / treat', level: 'B2' }),
    ],
    tip: '特別留意兩個 umgehen：不可分的 umgehen（重音在 geh，用 haben）接 Akk，是「繞過、規避」；可分的 umgehen（重音在 um，用 sein）接 mit +Dat，是「怎麼對待或處理」。另外 begehen 接罪行或節日用 haben，vergehen 與 entgehen 用 sein。',
    items: [
      {
        answer: 0,
        sentence: 'Aus Eile hat der Sachbearbeiter leider einen groben Rechenfehler begangen.',
        pieces: ['begangen'],
        gloss: '因為趕時間，那位經辦人員不幸犯了嚴重的計算錯誤。',
      },
      {
        answer: 1,
        sentence: 'Die Wochen vor dem Umzug vergingen viel schneller als gedacht.',
        pieces: ['vergingen'],
        gloss: '搬家前的那幾個星期過得比想像中快得多。',
      },
      {
        answer: 2,
        sentence: 'Dieser kleine Hinweis in der Fußnote ist fast allen Lesern entgangen.',
        pieces: ['entgangen'],
        gloss: '腳註裡這個小小的提示幾乎被所有讀者忽略了。',
      },
      {
        answer: 3,
        sentence: 'Manche Unternehmen versuchen, die neuen Umweltauflagen geschickt zu umgehen.',
        pieces: ['umgehen'],
        gloss: '有些企業試圖巧妙地規避新的環保規範。',
      },
      {
        answer: 4,
        sentence: 'Die Ärztin geht sehr einfühlsam mit ängstlichen Kindern um.',
        pieces: ['geht', 'um'],
        gloss: '那位女醫師非常溫柔體貼地對待害怕的孩子。',
      },
    ],
  },
  {
    id: 'schreiben',
    title: 'beschreiben／verschreiben／sich verschreiben／unterschreiben／aufschreiben／abschreiben',
    words: [
      v('beschreiben', 'be+schreiben', 'schreib', '描述、形容', { gov: '+Akk', en: 'describe', level: 'B1' }),
      v('verschreiben', 'ver+schreiben', 'schreib', '開立（處方藥）', { gov: '+Dat +Akk', en: 'prescribe', level: 'B2' }),
      v('verschreiben', 'ver+schreiben', 'schreib', '寫錯、拼錯', { refl: true, en: 'make a slip of the pen', level: 'B2' }),
      v('unterschreiben', 'unter+schreiben', 'schreib', '簽名、簽署', { gov: '+Akk', en: 'sign', level: 'B1' }),
      v('aufschreiben', 'auf|schreiben', 'schreib', '記下來、抄寫下來', { gov: '+Akk', en: 'write down', level: 'B1' }),
      v('abschreiben', 'ab|schreiben', 'schreib', '抄襲、照抄（別人答案）', { gov: '+Akk / von +Dat', en: 'copy / cheat', level: 'B1' }),
    ],
    tip: 'verschreiben 有兩個意思：及物給病人是「開處方」，加 sich 則是 ver- 的「寫錯」。unterschreiben 是簽在文件下方；可分的 aufschreiben 是「筆記記下來」，abschreiben 是「從別人那裡照抄」。',
    items: [
      {
        answer: 0,
        sentence: 'Zeugen konnten den verdächtigen Wagen sehr genau beschreiben.',
        pieces: ['beschreiben'],
        gloss: '目擊者能夠非常精確地描述那輛可疑車輛。',
      },
      {
        answer: 1,
        sentence: 'Der Hausarzt hat mir gegen die Entzündung ein mildes Medikament verschrieben.',
        pieces: ['verschrieben'],
        gloss: '家醫針對發炎開了一種溫和的藥給我。',
      },
      {
        answer: 2,
        sentence: 'Entschuldigung, ich habe mich bei Ihrer E-Mail-Adresse leider verschrieben.',
        pieces: ['verschrieben'],
        gloss: '抱歉，我不小心把您的電子郵件地址拼錯了。',
      },
      {
        answer: 3,
        sentence: 'Bitte lesen Sie alle Klauseln sorgfältig, bevor Sie den Mietvertrag unterschreiben.',
        pieces: ['unterschreiben'],
        gloss: '在簽署租賃合約前，請仔細閱讀所有條款。',
      },
      {
        answer: 4,
        sentence: 'Ich schreibe mir die genaue Adresse sofort in meinen Kalender auf.',
        pieces: ['schreibe', 'auf'],
        gloss: '我立刻把確切地址記到我的行事曆裡。',
      },
      {
        answer: 5,
        sentence: 'Während der Klausur schrieb der Student fast die ganze Lösung von seinem Nachbarn ab.',
        pieces: ['schrieb', 'ab'],
        gloss: '考試期間那名學生幾乎把鄰座的整題解答都抄下來了。',
      },
    ],
  },
  {
    id: 'suchen',
    title: 'besuchen／versuchen／untersuchen／aussuchen',
    words: [
      v('besuchen', 'be+suchen', 'such', '拜訪、參觀；修習（課程）', { gov: '+Akk', en: 'visit / attend', level: 'B1' }),
      v('versuchen', 'ver+suchen', 'such', '嘗試、試著', { gov: '+Akk / zu +Inf', en: 'try / attempt', level: 'B1' }),
      v('untersuchen', 'unter+suchen', 'such', '檢查（身體）、調查（原因）', { gov: '+Akk', en: 'examine / investigate', level: 'B2' }),
      v('aussuchen', 'aus|suchen', 'such', '挑選、選出', { gov: '+Akk', en: 'choose / pick out', level: 'B1' }),
    ],
    tip: 'besuchen 是「去拜訪或上課」；versuchen 是「試圖做看看」；untersuchen 是「深入底下檢查或調查」（醫師、警方）；可分的 aussuchen 則是「從裡面挑出來」。',
    items: [
      {
        answer: 0,
        sentence: 'Nächsten Herbst besucht mein Neffe zum ersten Mal ein Konzert in Leipzig.',
        pieces: ['besucht'],
        gloss: '明年秋天我的外甥將第一次去萊比錫聽音樂會。',
      },
      {
        answer: 1,
        sentence: 'Trotz des starken Gegenwinds versuchte die Läuferin, ihr Tempo zu halten.',
        pieces: ['versuchte'],
        gloss: '儘管迎面風勢很強，那位跑者仍試著維持她的配速。',
      },
      {
        answer: 2,
        sentence: 'Der Orthopäde untersuchte das geschwollene Knie gründlich mit Ultraschall.',
        pieces: ['untersuchte'],
        gloss: '骨科醫師用超音波徹底檢查了腫起來的膝蓋。',
      },
      {
        answer: 3,
        sentence: 'Zum Geburtstag suchte sich meine Tochter selbst eine blaue Jacke aus.',
        pieces: ['suchte', 'aus'],
        gloss: '生日時我女兒自己挑了一件藍色外套。',
      },
    ],
  },
  {
    id: 'decken',
    title: 'bedecken／entdecken／verdecken／aufdecken',
    words: [
      v('bedecken', 'be+decken', 'deck', '覆蓋（表面）', { gov: '+Akk', en: 'cover', level: 'B2' }),
      v('entdecken', 'ent+decken', 'deck', '發現（新事物、秘密、地點）', { gov: '+Akk', en: 'discover', level: 'B1' }),
      v('verdecken', 'ver+decken', 'deck', '遮住、擋住（視線、瑕疵）', { gov: '+Akk', en: 'conceal / block', level: 'B2' }),
      v('aufdecken', 'auf|decken', 'deck', '揭發、揭露（醜聞、真相）', { gov: '+Akk', en: 'uncover / expose', level: 'B2' }),
    ],
    tip: 'bedecken 是「均勻覆蓋在上面」（如雪覆蓋屋頂）；verdecken 是「把某物遮起來不讓人看見」；entdecken 是「掀起蓋子＝發現」；aufdecken 也是掀開，但多用於記者或調查「揭發弊案真相」。',
    items: [
      {
        answer: 0,
        sentence: 'Über Nacht hatte frischer Schnee die gesamten Felder weiß bedeckt.',
        pieces: ['bedeckt'],
        gloss: '一夜之間，新下的雪把整片田野覆蓋成白色。',
      },
      {
        answer: 1,
        sentence: 'Beim Aufräumen des Dachbodens entdeckten wir alte Briefe aus den Siebzigern.',
        pieces: ['entdeckten'],
        gloss: '整理閣樓時，我們發現了七〇年代的舊信件。',
      },
      {
        answer: 2,
        sentence: 'Ein großer Baum vor dem Balkon verdeckt leider fast das ganze Abendrot.',
        pieces: ['verdeckt'],
        gloss: '陽台前的一棵大樹可惜擋住了幾乎整片晚霞。',
      },
      {
        answer: 3,
        sentence: 'Eine mutige Journalistin deckte den jahrelangen Finanzskandal endlich auf.',
        pieces: ['deckte', 'auf'],
        gloss: '一位勇敢的女記者終於揭發了這樁持續多年的財務醜聞。',
      },
    ],
  },
  {
    id: 'schlagen',
    title: 'vorschlagen／nachschlagen／abschlagen／zuschlagen',
    words: [
      v('vorschlagen', 'vor|schlagen', 'schlag', '提議、建議', { gov: '+Dat +Akk', en: 'suggest / propose', level: 'B1' }),
      v('nachschlagen', 'nach|schlagen', 'schlag', '查閱（字典、參考書）', { gov: '+Akk', en: 'look up', level: 'B2' }),
      v('abschlagen', 'ab|schlagen', 'schlag', '拒絕（請求、提議）', { gov: '+Dat +Akk', en: 'turn down / refuse', level: 'C1' }),
      v('zuschlagen', 'zu|schlagen', 'schlag', '用力關門；下手搶購；出手打人', { en: 'slam shut / grab a deal', level: 'B2' }),
    ],
    tip: '四個全是可分動詞：vorschlagen 把想法「推到前面」＝提議；nachschlagen 是「往後翻查」字典；abschlagen 是「擋掉」別人的請求；zuschlagen 則常表示門「砰地關上」，或遇到好價錢「立刻下手買」。',
    items: [
      {
        answer: 0,
        sentence: 'Mein Kollege schlägt eine kürzere Pause vor, damit wir früher fertig werden.',
        pieces: ['schlägt', 'vor'],
        gloss: '我的同事提議縮短休息時間，這樣我們就能早點結束。',
      },
      {
        answer: 1,
        sentence: 'Unbekannte Fachbegriffe schlage ich meistens sofort im Wörterbuch nach.',
        pieces: ['schlage', 'nach'],
        gloss: '不認識的專業術語我通常會立刻查字典。',
      },
      {
        answer: 2,
        sentence: 'Er schlug das verlockende Angebot aus familiären Gründen höflich ab.',
        pieces: ['schlug', 'ab'],
        gloss: '基於家庭因素，他禮貌地婉拒了那個誘人的邀約。',
      },
      {
        answer: 3,
        sentence: 'Wegen des plötzlichen Durchzugs schlug die schwere Holztür laut zu.',
        pieces: ['schlug', 'zu'],
        gloss: '因為突然一陣穿堂風，那扇厚重的木門砰地關上了。',
      },
    ],
  },
  {
    id: 'brechen',
    title: 'abbrechen／unterbrechen／zerbrechen／aufbrechen／zusammenbrechen',
    words: [
      v('abbrechen', 'ab|brechen', 'brech', '中斷、中途放棄（學業、談判）', { gov: '+Akk', en: 'break off / drop out', level: 'B2' }),
      v('unterbrechen', 'unter+brechen', 'brech', '打斷（對話、節目，之後會繼續）', { gov: '+Akk', en: 'interrupt', level: 'B1' }),
      v('zerbrechen', 'zer+brechen', 'brech', '打碎、弄碎成碎片', { gov: '+Akk', en: 'shatter / break into pieces', level: 'B1' }),
      v('aufbrechen', 'auf|brechen', 'brech', '動身出發；撬開', { aux: 'sein', en: 'set off', level: 'B2' }),
      v('zusammenbrechen', 'zusammen|brechen', 'brech', '崩潰、倒塌、昏倒', { aux: 'sein', en: 'collapse', level: 'B2' }),
    ],
    tip: 'abbrechen 是「就此中止不再繼續」（退學、取消談判），unterbrechen 則是「暫時打斷」（插話、廣告插播）。zerbrechen 表示「碎成片」；不及物的 aufbrechen（出發）與 zusammenbrechen（崩潰、昏倒）都用 sein。',
    items: [
      {
        answer: 0,
        sentence: 'Wegen der finanziellen Schwierigkeiten brach die Gruppe die Expedition frühzeitig ab.',
        pieces: ['brach', 'ab'],
        gloss: '由於財務困難，那支團隊提前中止了探險行程。',
      },
      {
        answer: 1,
        sentence: 'Es ist unhöflich, jemanden mitten im Satz ständig zu unterbrechen.',
        pieces: ['unterbrechen'],
        gloss: '老是在別人講到一半時打斷對方是不禮貌的。',
      },
      {
        answer: 2,
        sentence: 'Aus Versehen hat das Kind die teure Porzellantasse zerbrochen.',
        pieces: ['zerbrochen'],
        gloss: '那孩子不小心把那只昂貴的瓷杯摔碎了。',
      },
      {
        answer: 3,
        sentence: 'Um den ersten Zug zu erwischen, brachen wir bereits im Morgengrauen auf.',
        pieces: ['brachen', 'auf'],
        gloss: '為了趕上第一班火車，我們天剛亮就出發了。',
      },
      {
        answer: 4,
        sentence: 'Nach dem stundenlangen Stromausfall brach das gesamte Mobilfunknetz zusammen.',
        pieces: ['brach', 'zusammen'],
        gloss: '停電好幾個小時之後，整個行動通訊網路崩潰了。',
      },
    ],
  },
  {
    id: 'schliessen',
    title: 'beschließen／abschließen／anschließen／ausschließen／sich entschließen／verschließen',
    words: [
      v('beschließen', 'be+schließen', 'schließ', '正式決定、決議', { gov: '+Akk / zu +Inf', en: 'decide / resolve', level: 'B2' }),
      v('abschließen', 'ab|schließen', 'schließ', '完成（學業）、鎖上、簽訂（合約）', { gov: '+Akk', en: 'complete / lock / sign', level: 'B2' }),
      v('anschließen', 'an|schließen', 'schließ', '接上（電源、設備）；（sich）加入', { gov: '+Akk', en: 'connect', level: 'B2' }),
      v('ausschließen', 'aus|schließen', 'schließ', '排除（可能性）、將人排除在外', { gov: '+Akk', en: 'rule out / exclude', level: 'B2' }),
      v('entschließen', 'ent+schließen', 'schließ', '下定決心（做某事）', { refl: true, gov: 'zu +Dat', en: 'make up one’s mind', level: 'B2' }),
      v('verschließen', 'ver+schließen', 'schließ', '把……緊鎖、封閉起來', { gov: '+Akk', en: 'lock up / seal', level: 'B2' }),
    ],
    tip: '決策類分兩個：beschließen 是團體或個人「決定」，sich entschließen 接 zu，強調「猶豫後終於下定決心」。其餘看前綴方向：abschließen（結尾完成、上鎖）、anschließen（接上去）、ausschließen（排除在外）、verschließen（封鎖緊閉）。',
    items: [
      {
        answer: 0,
        sentence: 'Der Stadtrat hat gestern beschlossen, den Radweg deutlich zu verlängern.',
        pieces: ['beschlossen'],
        gloss: '市議會昨天決議要大幅延長這條自行車道。',
      },
      {
        answer: 1,
        sentence: 'Im Juli schließt meine Freundin ihr Masterstudium mit Bestnote ab.',
        pieces: ['schließt', 'ab'],
        gloss: '我的女性朋友七月將以優異成績完成碩士學業。',
      },
      {
        answer: 2,
        sentence: 'Der Techniker schließt den neuen Drucker sofort über das Kabel ans Netzwerk an.',
        pieces: ['schließt', 'an'],
        gloss: '技師立刻透過連接線把新印表機接到網路上。',
      },
      {
        answer: 3,
        sentence: 'Ein technisches Versagen schließt die Ermittlungsbehörde derzeit nicht komplett aus.',
        pieces: ['schließt', 'aus'],
        gloss: '調查單位目前還沒有完全排除技術故障的可能性。',
      },
      {
        answer: 4,
        sentence: 'Nach langem Überlegen entschloss er sich endlich zu einem Berufswechsel.',
        pieces: ['entschloss'],
        gloss: '經過長時間考慮後，他終於下定決心轉換跑道。',
      },
      {
        answer: 5,
        sentence: 'Bitte verschließen Sie die Eingangstür am Abend immer doppelt.',
        pieces: ['verschließen'],
        gloss: '晚上請務必把大門鎖兩道。',
      },
    ],
  },
  {
    id: 'sehen',
    title: 'ansehen／aussehen／absehen／einsehen／übersehen',
    words: [
      v('ansehen', 'an|sehen', 'seh', '觀看、注視', { gov: '+Akk', en: 'watch / look at', level: 'B1' }),
      v('aussehen', 'aus|sehen', 'seh', '看起來（外貌、樣子）', { en: 'look / appear', level: 'B1' }),
      v('absehen', 'ab|sehen', 'seh', '不計較、暫不考慮（von +Dat）', { gov: 'von +Dat', en: 'disregard / apart from', level: 'C1' }),
      v('einsehen', 'ein|sehen', 'seh', '認錯、領會接受（理由）；查閱', { gov: '+Akk', en: 'realize / see reason', level: 'B2' }),
      v('übersehen', 'über+sehen', 'seh', '漏看、忽略沒注意到', { gov: '+Akk', en: 'overlook / miss', level: 'B2' }),
    ],
    tip: 'ansehen 是主動「看某物」；aussehen 是「看起來怎麼樣」；absehen von 表示「把某事撇開不談」；einsehen 是「看進道理＝終於承認理解」；不可分的 übersehen 則是「眼睛掃過去沒看到＝漏看」。',
    items: [
      {
        answer: 0,
        sentence: 'Am Wochenende sehen wir uns die neue Dokumentation über die Alpen an.',
        pieces: ['sehen', 'an'],
        gloss: '週末我們要看那部關於阿爾卑斯山的新紀錄片。',
      },
      {
        answer: 1,
        sentence: 'Nach dem langen Flug sieht er zwar müde, aber trotzdem zufrieden aus.',
        pieces: ['sieht', 'aus'],
        gloss: '長途飛行後他看起來雖然累，但仍然很滿意。',
      },
      {
        answer: 2,
        sentence: 'Wegen des schlechten Wetters sahen die Veranstalter vom geplanten Feuerwerk ab.',
        pieces: ['sahen', 'ab'],
        gloss: '因為天氣不好，主辦單位取消了原定的煙火。',
      },
      {
        answer: 3,
        sentence: 'Erst nach dem zweiten Gespräch sah er seinen eigenen Fehler endlich ein.',
        pieces: ['sah', 'ein'],
        gloss: '直到第二次談話後，他才終於認清自己的錯誤。',
      },
      {
        answer: 4,
        sentence: 'Beim Korrekturlesen habe ich diesen kleinen Tippfehler völlig übersehen.',
        pieces: ['übersehen'],
        gloss: '校對時我完全漏看了這個小錯字。',
      },
    ],
  },
  {
    id: 'treten',
    title: 'auftreten／eintreten／beitreten／betreten／vertreten／zurücktreten',
    words: [
      v('auftreten', 'auf|treten', 'tret', '登台演出、出現（症狀、問題）', { aux: 'sein', en: 'perform / occur', level: 'B2' }),
      v('eintreten', 'ein|treten', 'tret', '進入（場所）、發生；為……挺身', { aux: 'sein', en: 'enter / occur', level: 'B2' }),
      v('beitreten', 'bei|treten', 'tret', '加入（組織、協會、政黨）', { aux: 'sein', gov: '+Dat', en: 'join (an organization)', level: 'B2' }),
      v('betreten', 'be+treten', 'tret', '踏入、進入（房間、場地）', { aux: 'haben', gov: '+Akk', en: 'enter (a place)', level: 'B2' }),
      v('vertreten', 'ver+treten', 'tret', '代表（立場）、代班（同事）', { aux: 'haben', gov: '+Akk', en: 'represent / stand in for', level: 'B2' }),
      v('zurücktreten', 'zurück|treten', 'tret', '辭職、退位；後退', { aux: 'sein', en: 'resign / step back', level: 'B2' }),
    ],
    tip: '四個可分動詞都用 sein：auftreten（登台或發生）、eintreten（走進或應驗）、beitreten（加團體，接 Dat）、zurücktreten（辭職退位）。兩個不可分動詞都接 Akk 且用 haben：betreten（踏入某空間）、vertreten（代表或代班）。',
    items: [
      {
        answer: 0,
        sentence: 'Dieser seltene Fehler tritt meistens erst nach einem Systemupdate auf.',
        pieces: ['tritt', 'auf'],
        gloss: '這個罕見的錯誤通常在系統更新之後才會出現。',
      },
      {
        answer: 1,
        sentence: 'Leider ist genau der ungünstigste Fall schneller als erwartet eingetreten.',
        pieces: ['eingetreten'],
        gloss: '可惜最不利的情況比預期更快地發生了。',
      },
      {
        answer: 2,
        sentence: 'Letzten Monat trat mein Vater dem lokalen Wanderverein bei.',
        pieces: ['trat', 'bei'],
        gloss: '上個月我父親加入了當地的健行社團。',
      },
      {
        answer: 3,
        sentence: 'Nur autorisiertes Personal darf dieses Labor mit Schutzkleidung betreten.',
        pieces: ['betreten'],
        gloss: '只有獲授權的人員才能穿著防護衣進入這間實驗室。',
      },
      {
        answer: 4,
        sentence: 'Während meines Urlaubs vertritt mich die Kollegin aus dem zweiten Stock.',
        pieces: ['vertritt'],
        gloss: '我休假期間會由二樓的那位同事幫我代班。',
      },
      {
        answer: 5,
        sentence: 'Nach der verlorenen Wahl trat der Minister noch am selben Abend zurück.',
        pieces: ['trat', 'zurück'],
        gloss: '敗選之後，那位部長在當天晚上就辭職了。',
      },
    ],
  },
  {
    id: 'bringen',
    title: 'beibringen／verbringen／umbringen／unterbringen／mitbringen',
    words: [
      v('beibringen', 'bei|bringen', 'bring', '教會（技能，口語常見）', { gov: '+Dat +Akk', en: 'teach (someone something)', level: 'B1' }),
      v('verbringen', 'ver+bringen', 'bring', '度過（時間、假期）', { gov: '+Akk', en: 'spend (time)', level: 'B1' }),
      v('umbringen', 'um|bringen', 'bring', '殺害（也常誇飾表示快累死）', { gov: '+Akk', en: 'kill', level: 'B2' }),
      v('unterbringen', 'unter|bringen', 'bring', '安頓、提供住宿或放置空間', { gov: '+Akk', en: 'accommodate / house', level: 'B2' }),
      v('mitbringen', 'mit|bringen', 'bring', '順道帶來', { gov: '+Akk', en: 'bring along', level: 'B1' }),
    ],
    tip: 'beibringen 是「手把手教會某人（Dat）某件事（Akk）」；verbringen 專門接「時間」（度過）；unterbringen 是「幫人或物品安排容身處」；mitbringen 是「隨身帶來」；umbringen 則是「殺死」。',
    items: [
      {
        answer: 0,
        sentence: 'Mein Onkel bringt meinem kleinen Sohn gerade das Schachspielen bei.',
        pieces: ['bringt', 'bei'],
        gloss: '我叔叔正在教我小兒子下西洋棋。',
      },
      {
        answer: 1,
        sentence: 'Wir haben die Feiertage entspannt bei den Verwandten in der Schweiz verbracht.',
        pieces: ['verbracht'],
        gloss: '我們在瑞士的親戚家放鬆地度過了假期。',
      },
      {
        answer: 2,
        sentence: 'Im Kriminalroman wollte der Gärtner seinen wohlhabenden Chef heimlich umbringen.',
        pieces: ['umbringen'],
        gloss: '在這本推理小說裡，園丁想偷偷殺害他富有的老闆。',
      },
      {
        answer: 3,
        sentence: 'Die Gemeinde brachte die obdachlosen Familien vorübergehend im Sporthotel unter.',
        pieces: ['brachte', 'unter'],
        gloss: '地方政府暫時將無家可歸的家庭安置在運動旅館裡。',
      },
      {
        answer: 4,
        sentence: 'Wenn du zur Party kommst, bring bitte noch etwas Orangensaft mit.',
        pieces: ['bring', 'mit'],
        gloss: '你來派對的時候，麻煩順便再帶一點柳橙汁來。',
      },
    ],
  },
  {
    id: 'binden',
    title: 'verbinden／einbinden／anbinden／entbinden',
    words: [
      v('verbinden', 'ver+binden', 'bind', '連接、轉接電話、包紮；將……連結', { gov: '+Akk', en: 'connect / bandage', level: 'B1' }),
      v('einbinden', 'ein|binden', 'bind', '納入、讓……參與（團隊、系統）', { gov: '+Akk', en: 'integrate / involve', level: 'C1' }),
      v('anbinden', 'an|binden', 'bind', '把……拴住、綁在柱子上', { gov: '+Akk', en: 'tie up / tether', level: 'B2' }),
      v('entbinden', 'ent+binden', 'bind', '解除（義務、職務）；接生', { gov: '+Akk von +Dat', en: 'release from / deliver a baby', level: 'C1' }),
    ],
    tip: 'verbinden 是「把兩邊連在一起」（網路、電話、包紮）；einbinden 是「把人或元件整合進整體裡」；anbinden 是具體「綁在某個物體上」；entbinden 則走 ent- 的去除義，表「解除某人的義務或責任」。',
    items: [
      {
        answer: 0,
        sentence: 'Die neue Schnellbahnlinie verbindet die beiden Hafenstädte in unter zwei Stunden.',
        pieces: ['verbindet'],
        gloss: '這條新的高鐵路線在兩小時內就將兩座港口城市連接起來。',
      },
      {
        answer: 1,
        sentence: 'Die Projektleitung bindet alle betroffenen Abteilungen frühzeitig in die Planung ein.',
        pieces: ['bindet', 'ein'],
        gloss: '專案負責人很早就讓所有相關部門參與規劃。',
      },
      {
        answer: 2,
        sentence: 'Vor dem Supermarkt band die Frau ihren Hund kurz am Metallgeländer an.',
        pieces: ['band', 'an'],
        gloss: '那位女士在超市門口暫時把狗拴在金屬欄杆上。',
      },
      {
        answer: 3,
        sentence: 'Ein ärztliches Attest entbindet den Schüler für heute von der Sportpflicht.',
        pieces: ['entbindet'],
        gloss: '醫師證明免除了那名學生今天的體育課義務。',
      },
    ],
  },
  {
    id: 'fuehren',
    title: 'ausführen／durchführen／einführen／entführen／verführen',
    words: [
      v('ausführen', 'aus|führen', 'führ', '執行（任務、指令）、詳細說明；遛（狗）', { gov: '+Akk', en: 'execute / elaborate', level: 'B2' }),
      v('durchführen', 'durch|führen', 'führ', '實施、舉辦（調查、活動、測試）', { gov: '+Akk', en: 'carry out / conduct', level: 'B2' }),
      v('einführen', 'ein|führen', 'führ', '引進、推行（制度）、進口', { gov: '+Akk', en: 'introduce / import', level: 'B2' }),
      v('entführen', 'ent+führen', 'führ', '綁架、劫持', { gov: '+Akk', en: 'kidnap / hijack', level: 'B2' }),
      v('verführen', 'ver+führen', 'führ', '誘惑、唆使（做壞事或衝動消費）', { gov: '+Akk', en: 'tempt / seduce', level: 'B2' }),
    ],
    tip: '可分的三個是職場高頻：ausführen（依指令執行或詳細闡述）、durchführen（從頭到尾舉辦實驗或專案）、einführen（把新制或商品引進來）。不可分的兩個則是犯罪與誘惑：entführen（拐走＝綁架）、verführen（引到歧途＝誘惑）。',
    items: [
      {
        answer: 0,
        sentence: 'Der Roboter führt die programmierten Arbeitsschritte mit höchster Präzision aus.',
        pieces: ['führt', 'aus'],
        gloss: '這台機器人以極高的精準度執行已編程好的工作步驟。',
      },
      {
        answer: 1,
        sentence: 'Nächsten Monat führen wir eine umfassende Befragung aller Fahrgäste durch.',
        pieces: ['führen', 'durch'],
        gloss: '下個月我們將對所有乘客進行一次全面問卷調查。',
      },
      {
        answer: 2,
        sentence: 'Viele Betriebe führen wegen des Fachkräftemangels flexiblere Arbeitszeiten ein.',
        pieces: ['führen', 'ein'],
        gloss: '由於專業人才短缺，許多企業開始推行更有彈性的工時制度。',
      },
      {
        answer: 3,
        sentence: 'Im Film wird der Sohn des Diplomaten mitten am Tag entführt.',
        pieces: ['entführt'],
        gloss: '在電影裡，外交官的兒子在大白天遭到綁架。',
      },
      {
        answer: 4,
        sentence: 'Aggressive Rabattaktionen verführen viele Käufer dazu, unnötige Dinge zu bestellen.',
        pieces: ['verführen'],
        gloss: '激烈的折扣促銷誘使許多買家下單買了不必要的東西。',
      },
    ],
  },
  {
    id: 'finden',
    title: 'sich befinden／empfinden／erfinden／stattfinden／herausfinden',
    words: [
      v('befinden', 'be+finden', 'find', '位於、處於（狀態）', { refl: true, en: 'be located', level: 'B1' }),
      v('empfinden', 'emp+finden', 'find', '感受到（情緒、疼痛）', { gov: '+Akk', en: 'feel / perceive', level: 'B2' }),
      v('erfinden', 'er+finden', 'find', '發明；編造（藉口）', { gov: '+Akk', en: 'invent / make up', level: 'B1' }),
      v('stattfinden', 'statt|finden', 'find', '舉行、發生（會議、活動）', { en: 'take place', level: 'B1' }),
      v('herausfinden', 'heraus|finden', 'find', '查明、找出（真相、答案）', { gov: '+Akk', en: 'find out', level: 'B2' }),
    ],
    tip: 'emp- 只出現在三個動詞裡，empfinden 是主觀內在的「感受」（喜怒哀樂）；sich befinden 表「所在地點或狀態」；erfinden 是「發明或憑空捏造」；stattfinden 是「如期舉行」；herausfinden 是「經調查找出答案」。',
    items: [
      {
        answer: 0,
        sentence: 'Das kleine Museum befindet sich direkt gegenüber dem historischen Rathaus.',
        pieces: ['befindet'],
        gloss: '這間小博物館就位在歷史悠久的市政廳正對面。',
      },
      {
        answer: 1,
        sentence: 'Viele Mitarbeitende empfanden die plötzliche Kritik als äußerst ungerecht.',
        pieces: ['empfanden'],
        gloss: '許多員工覺得這場突如其來的批評非常不公平。',
      },
      {
        answer: 2,
        sentence: 'Statt eine Ausrede zu erfinden, solltest du lieber offen die Wahrheit sagen.',
        pieces: ['erfinden'],
        gloss: '與其編造藉口，你不如坦白說出真相。',
      },
      {
        answer: 3,
        sentence: 'Wegen des Unwetters findet das Open-Air-Konzert heute Abend nicht statt.',
        pieces: ['findet', 'statt'],
        gloss: '由於惡劣天氣，今晚的戶外演唱會取消不舉行。',
      },
      {
        answer: 4,
        sentence: 'Nach langer Recherche fand die Polizei die wahre Ursache des Brandes heraus.',
        pieces: ['fand', 'heraus'],
        gloss: '經過漫長調查，警方終於查明了這場火災的真正原因。',
      },
    ],
  },
  {
    id: 'denken',
    title: 'bedenken／nachdenken／sich ausdenken／umdenken',
    words: [
      v('bedenken', 'be+denken', 'denk', '考慮周全、顧及（風險、後果）', { gov: '+Akk', en: 'consider / keep in mind', level: 'B2' }),
      v('nachdenken', 'nach|denken', 'denk', '深思、仔細思考（über +Akk）', { gov: 'über +Akk', en: 'reflect on / think over', level: 'B1' }),
      v('ausdenken', 'aus|denken', 'denk', '想出、構思（主意、故事）', { refl: true, gov: '+Dat +Akk', en: 'come up with / devise', level: 'B2' }),
      v('umdenken', 'um|denken', 'denk', '轉變觀念、重新調整思維', { en: 'rethink / change one’s mindset', level: 'B2' }),
    ],
    tip: 'bedenken 直接接名詞，強調「要把某個因素算進去」；nachdenken 接 über +Akk，是「靜下來好好思考」；sich (Dat) etwas ausdenken 是「構思出一個新點子」；umdenken 則表示「改變原本的想法模式」。',
    items: [
      {
        answer: 0,
        sentence: 'Bei dieser Investition muss man unbedingt auch die laufenden Wartungskosten bedenken.',
        pieces: ['bedenken'],
        gloss: '進行這項投資時，也務必要把持續的維護費用考慮進去。',
      },
      {
        answer: 1,
        sentence: 'Ich denke noch das ganze Wochenende gründlich über deinen Vorschlag nach.',
        pieces: ['denke', 'nach'],
        gloss: '整個週末我都會再仔細思考你的建議。',
      },
      {
        answer: 2,
        sentence: 'Die Kinder dachten sich für das Schulfest ein lustiges Theaterstück aus.',
        pieces: ['dachten', 'aus'],
        gloss: '孩子們為校慶構思了一齣有趣的戲劇。',
      },
      {
        answer: 3,
        sentence: 'Angesichts der Energiekrise denkt die gesamte Branche gerade radikal um.',
        pieces: ['denkt', 'um'],
        gloss: '面對能源危機，整個產業正在徹底轉變思維。',
      },
    ],
  },
  {
    id: 'hoeren',
    title: 'anhören／aufhören／gehören／zuhören／sich verhören',
    words: [
      v('anhören', 'an|hören', 'hör', '聽取、試聽（意見、歌曲）', { gov: '+Akk', en: 'listen to', level: 'B1' }),
      v('aufhören', 'auf|hören', 'hör', '停止（mit +Dat）', { gov: 'mit +Dat', en: 'stop / cease', level: 'B1' }),
      v('gehören', 'ge+hören', 'hör', '屬於（+Dat）', { gov: '+Dat', en: 'belong to', level: 'B1' }),
      v('zuhören', 'zu|hören', 'hör', '專心傾聽（說話的人，+Dat）', { gov: '+Dat', en: 'listen attentively to', level: 'B1' }),
      v('verhören', 'ver+hören', 'hör', '聽錯', { refl: true, en: 'mishear', level: 'B2' }),
    ],
    tip: 'anhören（接 Akk）多半用於聽意見、錄音或音樂；zuhören（接 Dat）則是「專注聽對方說話」。aufhören 是「停止做某事」，gehören 是「屬於某人或某類」，sich verhören 是「耳朵聽錯了」。',
    items: [
      {
        answer: 0,
        sentence: 'Zuerst höre ich mir beide Seiten ruhig an, bevor ich urteile.',
        pieces: ['höre', 'an'],
        gloss: '在下判斷之前，我會先冷靜地聽取雙方的說法。',
      },
      {
        answer: 1,
        sentence: 'Gegen Mittag hörte der heftige Schneefall endlich auf.',
        pieces: ['hörte', 'auf'],
        gloss: '到了中午前後，那場大雪終於停了。',
      },
      {
        answer: 2,
        sentence: 'Dieser schwarze Rucksack unter der Bank gehört vermutlich dem Gast aus Zimmer vier.',
        pieces: ['gehört'],
        gloss: '長椅底下這個黑色背包大概是四號房客人的。',
      },
      {
        answer: 3,
        sentence: 'Während der Erzählung hörten alle Kinder ihrem Großvater gebannt zu.',
        pieces: ['hörten', 'zu'],
        gloss: '講故事的時候，所有孩子都入神地聽著爺爺說。',
      },
      {
        answer: 4,
        sentence: 'Hast du wirklich dreihundert Euro gesagt, oder habe ich mich verhört?',
        pieces: ['verhört'],
        gloss: '你剛才真的是說三百歐元，還是我聽錯了？',
      },
    ],
  },
  {
    id: 'steigen',
    title: 'einsteigen／aussteigen／umsteigen／ansteigen／besteigen',
    words: [
      v('einsteigen', 'ein|steigen', 'steig', '上車、登機', { aux: 'sein', en: 'get on / board', level: 'B1' }),
      v('aussteigen', 'aus|steigen', 'steig', '下車、退出', { aux: 'sein', en: 'get off / exit', level: 'B1' }),
      v('umsteigen', 'um|steigen', 'steig', '轉車、轉機', { aux: 'sein', en: 'transfer / change', level: 'B1' }),
      v('ansteigen', 'an|steigen', 'steig', '上升、增加（數據、溫度、價格）', { aux: 'sein', en: 'rise / increase', level: 'B2' }),
      v('besteigen', 'be+steigen', 'steig', '攀登（山峰）、登上（船隻、寶座）', { aux: 'haben', gov: '+Akk', en: 'climb / ascend', level: 'B2' }),
    ],
    tip: '四個可分動詞都用 sein：einsteigen（上車）、aussteigen（下車）、umsteigen（換車）、ansteigen（數值攀升）。注意及物的 besteigen（攀登某座山）因為是 be- 及物化，改接 Akk 並用 haben！',
    items: [
      {
        answer: 0,
        sentence: 'Wegen des hohen Andrangs steigen viele Pendler schon am vorderen Eingang ein.',
        pieces: ['steigen', 'ein'],
        gloss: '因為人潮擁擠，許多通勤族直接從前門上車。',
      },
      {
        answer: 1,
        sentence: 'An der nächsten Haltestelle steige ich aus und gehe den Rest zu Fuß.',
        pieces: ['steige', 'aus'],
        gloss: '下一站我就下車，剩下的路用走的。',
      },
      {
        answer: 2,
        sentence: 'Auf dem Weg nach Hamburg sind wir in Hannover einmal kurz umgestiegen.',
        pieces: ['umgestiegen'],
        gloss: '去漢堡的路上，我們在漢諾威短暫轉了一次車。',
      },
      {
        answer: 3,
        sentence: 'Seit Januar steigt die Zahl der neuen Anträge kontinuierlich an.',
        pieces: ['steigt', 'an'],
        gloss: '自一月以來，新申請案的數量持續上升。',
      },
      {
        answer: 4,
        sentence: 'Die erfahrene Bergsteigerin hat den Gipfel im Sommer ohne Sauerstoffgerät bestiegen.',
        pieces: ['bestiegen'],
        gloss: '那位經驗豐富的登山家在夏天沒有使用氧氣瓶就登上了這座山峰。',
      },
    ],
  },
  {
    id: 'aendern-wechseln',
    title: 'ändern／wechseln／tauschen／verwechseln',
    words: [
      v('ändern', 'ändern', 'änder', '修改、改變（內容、計畫、行為）', { gov: '+Akk', en: 'change / modify', level: 'B1' }),
      v('wechseln', 'wechseln', 'wechsel', '更換成另一個（電池、錢幣、工作、衣服）', { gov: '+Akk', en: 'switch / exchange', level: 'B1' }),
      v('tauschen', 'tauschen', 'tausch', '互換、交換（彼此的東西）', { gov: '+Akk', en: 'swap / trade', level: 'B1' }),
      v('verwechseln', 'ver+wechseln', 'wechsel', '弄混、認錯（人或物品）', { gov: '+Akk', en: 'confuse / mix up', level: 'B2' }),
    ],
    tip: 'ändern 是「把原本的改掉」（內容或計畫）；wechseln 是「換成新的同類」（換輪胎、換工作、換匯）；tauschen 強調「雙方互換」（換座位）；verwechseln 則是 ver- 的「換錯＝搞混」。',
    items: [
      {
        answer: 0,
        sentence: 'Nach dem Feedback der Kundschaft änderten wir das Design der Startseite komplett.',
        pieces: ['änderten'],
        gloss: '收到顧客回饋後，我們徹底修改了首頁的設計。',
      },
      {
        answer: 1,
        sentence: 'Vor der langen Winterfahrt muss mein Vater noch die Reifen wechseln.',
        pieces: ['wechseln'],
        gloss: '在冬季長途開車之前，我爸爸還得先把輪胎換掉。',
      },
      {
        answer: 2,
        sentence: 'Können wir unsere Sitzplätze tauschen, damit ich neben meiner Schwester sitzen kann?',
        pieces: ['tauschen'],
        gloss: '我們可以互換座位，好讓我坐在妹妹旁邊嗎？',
      },
      {
        answer: 3,
        sentence: 'Wegen ihrer ähnlichen Stimmen verwechsle ich die beiden Zwillinge am Telefon ständig.',
        pieces: ['verwechsle'],
        gloss: '因為聲音很像，我在電話裡總是把那對雙胞胎搞混。',
      },
    ],
  },
  {
    id: 'brauchen',
    title: 'brauchen／verbrauchen／gebrauchen／missbrauchen',
    words: [
      v('brauchen', 'brauchen', 'brauch', '需要（時間、幫助、物品）', { gov: '+Akk', en: 'need', level: 'B1' }),
      v('verbrauchen', 'ver+brauchen', 'brauch', '消耗、用盡（電、水、資源）', { gov: '+Akk', en: 'consume / use up', level: 'B2' }),
      v('gebrauchen', 'ge+brauchen', 'brauch', '派上用場、使用', { gov: '+Akk', en: 'make use of', level: 'B2' }),
      v('missbrauchen', 'miss+brauchen', 'brauch', '濫用（信任、權力、藥物）', { gov: '+Akk', en: 'abuse / misuse', level: 'B2' }),
    ],
    tip: 'brauchen 是單純的「需要」；verbrauchen 遵循 ver- 的「耗盡」義（消耗水電或燃料）；gebrauchen 偏重「派得上用場或運用」；missbrauchen 加上 miss- 表「錯誤且不當地使用＝濫用」。',
    items: [
      {
        answer: 0,
        sentence: 'Für die Reparatur des Fahrrads brauche ich nur noch einen kleineren Schlüssel.',
        pieces: ['brauche'],
        gloss: '修這台腳踏車我只需要再一把小一點的扳手。',
      },
      {
        answer: 1,
        sentence: 'Die neue Waschmaschine verbraucht spürbar weniger Strom und Wasser als das alte Modell.',
        pieces: ['verbraucht'],
        gloss: '這台新洗衣機比舊款明顯省電又省水。',
      },
      {
        answer: 2,
        sentence: 'So ein stabiles Zelt könnten wir auf unserer nächsten Tour wirklich gut gebrauchen.',
        pieces: ['gebrauchen'],
        gloss: '這麼堅固的帳篷在我們下次露營旅行中一定很派得上用場。',
      },
      {
        answer: 3,
        sentence: 'Der Beamte wurde entlassen, weil er sein Amt zum eigenen Vorteil missbraucht hatte.',
        pieces: ['missbraucht'],
        gloss: '那名公務員因為濫用職權圖利自己而被免職。',
      },
    ],
  },
  {
    id: 'laufen',
    title: 'ablaufen／verlaufen／sich verlaufen／auslaufen',
    words: [
      v('ablaufen', 'ab|laufen', 'lauf', '到期（效期、合約）；（事件）進行', { aux: 'sein', en: 'expire / proceed', level: 'B2' }),
      v('verlaufen', 'ver+laufen', 'lauf', '（過程、討論、康復）進展順利與否', { aux: 'sein', en: 'go / progress', level: 'B2' }),
      v('verlaufen', 'ver+laufen', 'lauf', '走路迷路', { refl: true, aux: 'haben', en: 'get lost on foot', level: 'B1' }),
      v('auslaufen', 'aus|laufen', 'lauf', '漏出（液體）；船隻離港；（合約）屆滿', { aux: 'sein', en: 'leak / set sail / run out', level: 'B2' }),
    ],
    tip: 'ablaufen 是證件或期限「到期」（也可以說流程怎麼走）；verlaufen（無反身，sein）表事件「進行得如何」，加 sich（用 haben）則是「走路迷路」；auslaufen 常用於液體「漏出來」或船隻離港。',
    items: [
      {
        answer: 0,
        sentence: 'Mein Reisepass läuft bereits im nächsten Monat ab, also muss ich ihn verlängern.',
        pieces: ['läuft', 'ab'],
        gloss: '我的護照下個月就要到期了，所以我得去換發。',
      },
      {
        answer: 1,
        sentence: 'Die Verhandlungen zwischen den beiden Firmen sind erstaunlich harmonisch verlaufen.',
        pieces: ['verlaufen'],
        gloss: '兩家公司之間的談判進行得出乎意料地和諧。',
      },
      {
        answer: 2,
        sentence: 'Ohne Wanderkarte hatten wir uns im dichten Bergwald komplett verlaufen.',
        pieces: ['verlaufen'],
        gloss: '沒有登山地圖，我們在茂密的山林裡徹底迷路了。',
      },
      {
        answer: 3,
        sentence: 'Weil der Deckel locker war, lief die ganze Suppe in meiner Tasche aus.',
        pieces: ['lief', 'aus'],
        gloss: '因為蓋子沒轉緊，整碗湯全漏進我的包包裡了。',
      },
    ],
  },
];
