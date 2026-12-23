/**
 * German declension grammar points (AG-DE-7): signal rule, adjective endings
 * after der / ein / no article, n-Deklination, nominalized adjectives,
 * genitive singular -s / -es, and dative plural -n.
 * Plan: docs/german-plan.md〈3b〉〈3c〉〈3d〉. Spec: docs/antigravity/AG-DE-7-declension.md.
 */
import type { GrammarPoint } from '../../../core/types';

export const GRAMMAR_DECLENSION: GrammarPoint[] = [
  {
    id: 'signal-rule',
    title: '訊號規則：三條規則取代 48 格',
    pattern: 'Det + Adj + N（訊號至少出現一次）',
    level: 'B1',
    category: '變格',
    meaning: '形容詞詞尾看似有 48 格，其實只需要掌握一個核心原則：名詞片語裡，標示性與格的「訊號」（-r、-s、-m、-n、-e）至少要出現一次。看冠詞有沒有帶訊號，就能推出形容詞詞尾。',
    forms: [
      { when: '規則 1：訊號必須出現一次', form: '-r / -s / -m / -n / -e', example: 'der Mann / guter Wein' },
      { when: '規則 2：冠詞已帶訊號', form: '形容詞退成 -e 或 -en', example: 'der gute Mann / den guten Mann' },
      { when: '規則 3：冠詞沒帶訊號', form: '訊號移到形容詞上', example: 'ein guter Mann / ein gutes Kind / kaltem Wasser' },
      { when: '規則 3 的唯一例外', form: '陽、中性單數屬格名詞已有 -s → 形容詞用 -en', example: 'guten Weines / kalten Wassers' },
    ],
    examples: [
      { text: 'Der alte Lehrer erklärt den neuen Text sehr klar.', gloss: '那位老老師把新課文解釋得很清楚。' },
      { text: 'Ein guter Freund hilft mir bei einem schwierigen Problem.', gloss: '一位好朋友幫我解決一個棘手的問題。' },
      { text: 'Nach langem Warten trinken wir endlich kaltes Wasser.', gloss: '等了很久之後，我們終於喝到冰水。' },
      { text: 'Trotz starken Regens gehen viele Leute noch spazieren.', gloss: '儘管下著大雨，還是有很多人出去散步。' },
    ],
    notes: [
      '「強變化詞尾」其實就是定冠詞 der / die / das / den / dem / des 的字尾（-r、-e、-s、-n、-m）。',
      '判斷順序很單純：先問「冠詞有沒有清楚標出性與格？」有 → 弱變化（-e／-en）；沒有 → 強變化（把訊號補在形容詞上，只有陽性與中性單數屬格退回 -en）。',
      '可搭配工具〈變格表〉切換不同冠詞類型，直接看哪一個字被標成訊號色。',
    ],
  },
  {
    id: 'adj-after-der',
    title: 'der／dieser 後面：-e 或 -en（弱變化）',
    pattern: 'der / dieser / jeder / welcher + Adj-e/-en + N',
    level: 'B1',
    category: '變格',
    meaning: '定冠詞 der 與指示詞 dieser、jeder、welcher、solcher 等本身已經帶了完整的性與格訊號，所以後面的形容詞只需要在「-e」和「-en」之間二選一。單複數 16 格裡只有 5 格是 -e，其餘 11 格全部是 -en。',
    forms: [
      { when: '單數主格（陽、陰、中）', form: '-e', example: 'der gute Mann / die gute Frau / das gute Kind' },
      { when: '單數受格（陰、中）', form: '-e', example: 'die gute Frau / das gute Kind' },
      { when: '單數受格（陽）', form: '-en', example: 'den guten Mann' },
      { when: '所有與格、屬格與複數', form: '-en', example: 'dem guten Mann / dieser jungen Frau / die neuen Autos' },
    ],
    examples: [
      { text: 'Die neue Wohnung liegt direkt neben dem kleinen Park.', gloss: '這間新公寓就在那座小公園旁邊。' },
      { text: 'Ich lese gerade den langen Artikel über das alte Gebäude.', gloss: '我正在讀那篇關於老建築的長文章。' },
      { text: 'Dieser jungen Frau vertraue ich ohne jeden Zweifel.', gloss: '我毫無疑問地信任這位年輕女士。' },
      { text: 'Die Ergebnisse der letzten Prüfung wurden heute veröffentlicht.', gloss: '上次考試的結果今天公布了。' },
    ],
    notes: [
      '記「5 格 -e」的方法：主格單數三格（der / die / das），加上與主格長得一模一樣的陰性與中性受格（die / das）——剛好畫成一個「鍋子」形狀。',
      '複數只要前面有定冠詞或 dieser、alle、beide，四格形容詞一律是 -en。',
    ],
  },
  {
    id: 'adj-after-ein',
    title: 'ein／kein／mein 後面：三格要自己帶訊號（混合變化）',
    pattern: 'ein / kein / mein… + Adj + N',
    level: 'B1',
    category: '變格',
    meaning: '不定冠詞 ein、否定冠詞 kein 以及所有格冠詞 mein、dein、sein、ihr、unser、euer、Ihr 的字尾相同，但有 3 個格子冠詞完全沒有詞尾：陽性單數主格、中性單數主格與受格。這 3 格的訊號必須移到形容詞上（-er、-es、-es），其餘格子與 der 後面完全一樣。',
    forms: [
      { when: '陽性單數主格（冠詞無詞尾）', form: '-er', example: 'ein guter Mann / mein alter Freund' },
      { when: '中性單數主格／受格（冠詞無詞尾）', form: '-es', example: 'ein dunkles Zimmer / unser altes Haus' },
      { when: '陰性單數主格／受格', form: '-e', example: 'eine nette Kollegin / keine neue Idee' },
      { when: '其他單數格與複數（kein / 所有格）', form: '-en', example: 'einen guten Tag / eurer neuen Wohnung / keine guten Freunde' },
    ],
    examples: [
      { text: 'Ein guter Freund hat mir gestern unser altes Haus gezeigt.', gloss: '一位好朋友昨天帶我看了我們的老房子。' },
      { text: 'Wir suchen ein ruhiges Zimmer in der Nähe der Universität.', gloss: '我們正在找大學附近一間安靜的房間。' },
      { text: 'In eurer neuen Wohnung fehlt nur noch ein großer Tisch.', gloss: '你們的新公寓只差一張大桌子了。' },
      { text: 'Leider habe ich heute keine guten Nachrichten für dich.', gloss: '可惜我今天沒有好消息要告訴你。' },
    ],
    notes: [
      'ein 沒有複數！不定冠詞的複數就是「無冠詞」（例如：gute Freunde、guten Freunden）。',
      '所有格 euer 加上詞尾時要去掉中間的 e：eure、eurem、eurer、euren（例如 eurer neuen Wohnung）；unser 則不必去掉：unsere、unserem。',
      '形容詞加詞尾前的常見變化：hoch → hohe（去 c）、dunkel → dunkles（去 e）、teuer → teure（去 e）。',
    ],
  },
  {
    id: 'adj-no-article',
    title: '沒有冠詞：形容詞像冠詞，屬格例外 -en（強變化）',
    pattern: '（無冠詞）+ Adj（帶冠詞詞尾）+ N',
    level: 'B2',
    category: '變格',
    meaning: '前面沒有冠詞時（包含不可數名詞、泛指複數、數字後面），形容詞必須親自扛起性與格的訊號，詞尾幾乎完全照搬定冠詞 der / die / das 的字尾。唯一的例外是陽性與中性單數屬格：名詞本身已經帶了 -s / -es，所以形容詞退成 -en。',
    forms: [
      { when: '主格（陽／陰／中／複）', form: '-er / -e / -es / -e', example: 'guter Wein / kalte Luft / frisches Brot / teure Autos' },
      { when: '受格（陽／陰／中／複）', form: '-en / -e / -es / -e', example: 'guten Wein / warme Milch / kaltes Wasser / gute Freunde' },
      { when: '與格（陽／陰／中／複）', form: '-em / -er / -em / -en', example: 'kaltem Wasser / großer Freude / guten Freunden' },
      { when: '屬格單數（陽、中）例外', form: '-en（名詞已有 -(e)s）', example: 'guten Weines / starken Regens' },
      { when: '屬格（陰／複）', form: '-er / -er', example: 'trotz großer Mühe / dank guter Freunde' },
    ],
    examples: [
      { text: 'Morgens trinke ich gern kaltes Wasser und starken Kaffee.', gloss: '我早上喜歡喝冰水和濃咖啡。' },
      { text: 'Teure Autos passen nicht in die engen Straßen der Altstadt.', gloss: '昂貴的車子開不進舊城區狹窄的街道。' },
      { text: 'Der Geschmack guten Weines hängt stark vom Wetter ab.', gloss: '好葡萄酒的風味很大程度取決於天氣。' },
      { text: 'Nach kurzer Pause arbeiteten wir mit neuer Energie weiter.', gloss: '短暫休息後，我們帶著新的精力繼續工作。' },
    ],
    notes: [
      '「guten Weines」不是拼錯！寫成 gutes Weines 是傳統舊式用法，現代標準德語一律用 -en，因為名詞 Weines 的 -es 已經標示了屬格。',
      'viele、einige、wenige、mehrere 後面的形容詞原則上走強變化（viele gute Freunde、mit einigen neuen Ideen）。',
    ],
  },
  {
    id: 'n-deklination',
    title: 'n-Deklination（陽性弱變化名詞）',
    pattern: 'der 名詞 → den / dem / des 名詞-(e)n',
    level: 'B2',
    category: '變格',
    meaning: '一群以陽性名詞為主的字（大多指人或動物），在單數主格以外的所有格（受格、與格、屬格）都要加上 -n 或 -en，複數也一律是 -n / -en。常見判斷線索是詞尾 -e、以及外來語指人的 -ant、-ent、-ist、-oge、-at、-graf。',
    forms: [
      { when: '-e 結尾的陽性人、動物', form: '加 -n', example: 'der Kollege → den Kollegen（另如 Junge、Löwe、Kunde）' },
      { when: '-ant/-ent/-ist/-oge/-at/-graf', form: '加 -en', example: 'der Student → dem Studenten（另如 Präsident、Journalist、Biologe、Soldat）' },
      { when: 'der Herr / der Nachbar', form: '單數加 -n、複數各不同', example: 'den Herrn / die Herren；den Nachbarn / die Nachbarn' },
      { when: '屬格加 -ns 的一組', form: '單數屬格 -ns，受/與格 -n', example: 'der Name → dem Namen / des Namens（另如 Gedanke、Glaube、Wille、Buchstabe、Friede、Funke、Same）' },
      { when: '唯一中性不規則詞 das Herz', form: '受格不變，與格 Herzen，屬格 Herzens', example: 'das Herz / dem Herzen / des Herzens' },
    ],
    examples: [
      { text: 'Ich habe gestern einen neuen Kollegen aus Berlin kennengelernt.', gloss: '我昨天認識了一位來自柏林的新同事。' },
      { text: 'Die Professorin erklärt dem Studenten die Aufgabe noch einmal.', gloss: '女教授把題目又向那位男大學生解釋了一遍。' },
      { text: 'Können Sie mir bitte den Namen dieses Herrn buchstabieren?', gloss: '可以請您為我拼一下這位先生的名字嗎？' },
      { text: 'Sie hat mir die Geschichte aus tiefstem Herzen erzählt.', gloss: '她發自內心地把這段故事告訴了我。' },
    ],
    notes: [
      '只有陽性名詞會是 n-Deklination（唯一特別記的中性詞是 das Herz，且它的單數受格仍保持 das Herz，不加 -en）。',
      '常見不在規則詞尾裡但仍屬 n-Deklination 的高頻詞：der Mensch（den Menschen）、der Held（den Helden）、der Bär（den Bären）。',
      'der Name 類名詞其實是歷史上 -n 詞尾與屬格 -s 合併成 -ns：der Name / Gedanke / Glaube / Wille / Buchstabe / Friede / Funke / Same。',
    ],
  },
  {
    id: 'nominalized-adj',
    title: '名詞化形容詞（der Bekannte／etwas Neues）',
    pattern: 'Det + Adj（大寫，照形容詞變格）',
    level: 'B2',
    category: '變格',
    meaning: '形容詞或分詞可以直接大寫當名詞用（例如 bekannt → der Bekannte「熟人」），但它雖然大寫，骨子裡仍完全照形容詞的訊號規則變格，不會像普通名詞一樣在陽性單數屬格多加名詞字尾。',
    forms: [
      { when: '定冠詞後（陽／陰／複）', form: '弱變化 -e / -en', example: 'der Bekannte / die Bekannte / die Bekannten' },
      { when: '不定冠詞後（陽性單數主格）', form: '混合變化 -er', example: 'ein Bekannter / ein Deutscher' },
      { when: '無冠詞複數', form: '強變化 -e / -en / -er', example: 'Bekannte / Deutsche / von Bekannten' },
      { when: '職業例外：der Beamte / die Beamtin', form: '男用形容詞變格，女用一般名詞 -in', example: 'ein Beamter / die Beamtin' },
      { when: 'etwas / nichts / alles + 中性形容詞', form: '前兩者強變化 -es；alles 後弱變化 -e', example: 'etwas Neues / nichts Besonderes / alles Gute' },
    ],
    examples: [
      { text: 'Auf der Party habe ich einen alten Bekannten wiedergetroffen.', gloss: '我在派對上重遇了一位老熟人。' },
      { text: 'Die Deutsche wohnt seit fünf Jahren mit einer Beamtin zusammen.', gloss: '這位德國女性五年來和一位女公務員同住。' },
      { text: 'Gibt es heute etwas Neues oder nichts Besonderes im Büro?', gloss: '辦公室今天有什麼新鮮事嗎，還是沒什麼特別的？' },
      { text: 'Zum Geburtstag wünschen wir dir von Herzen alles Gute.', gloss: '生日快樂，我們衷心祝你一切順利。' },
    ],
    notes: [
      'der Beamte（男性公務員）照形容詞變格（ein Beamter、den Beamten），但對應的女性則是普通名詞 die Beamtin（複數 die Beamtinnen），不再用 die Beamte。',
      'etwas、nichts、viel、wenig 本身沒有性與格的詞尾，所以後面要加 -es（etwas Neues、nichts Besonderes）；但 alles 帶有 -es，所以後面退回弱變化 -e（alles Gute、nach allem Guten）。',
    ],
  },
  {
    id: 'genitive-s',
    title: '單數屬格：-s 還是 -es',
    pattern: 'des / eines + 陽・中性名詞 -(e)s',
    level: 'B1',
    category: '變格',
    meaning: '陽性與中性單數名詞（n-Deklination 除外）在屬格要加上 -s 或 -es；陰性名詞在單數永遠不加詞尾。選擇 -es 還是 -s 主要看發音順不順口與音節數。',
    forms: [
      { when: 's / ß / x / z / sch 結尾（含 tz）', form: '必須加 -es', example: 'des Hauses / des Platzes / des Tisches / des Gesetzes' },
      { when: '-nis 結尾', form: '雙寫 s 加 -es', example: 'des Ergebnisses / des Verständnisses' },
      { when: '單音節子音結尾', form: '常用 -es（部分可 -s）', example: 'des Mannes / des Tages / des Jahres / des Berges' },
      { when: '多音節或母音結尾', form: '加 -s', example: 'des Vaters / des Zimmers / des Autos / des Kaffees' },
      { when: '陰性單數名詞', form: '不加詞尾', example: 'der Frau / der Stadt / dieser Wohnung' },
    ],
    examples: [
      { text: 'Die Tür des Hauses stand den ganzen Abend offen.', gloss: '這棟房子的門整個晚上都開著。' },
      { text: 'Am Ende des Tages bin ich froh über das gute Ergebnis.', gloss: '一天結束時，我為這個好結果感到高興。' },
      { text: 'Die Qualität dieses Films hat uns alle sehr überrascht.', gloss: '這部電影的品質讓我們所有人都很驚訝。' },
      { text: 'Wegen des Autos meines Vaters mussten wir früher losfahren.', gloss: '因為我父親那輛車的緣故，我們得早點出發。' },
    ],
    notes: [
      '部分單音節詞在現代德語裡 -s 和 -es 都可以，但像 des Films（而非 Filmes）已經固定偏向只用 -s。',
      '如果是多音節但以 -s、-z 結尾的詞（如 das Gesetz），仍然必須加 -es：des Gesetzes。',
    ],
  },
  {
    id: 'dative-plural',
    title: '複數與格加 -n',
    pattern: 'den / 複數冠詞 + 複數名詞-(n)',
    level: 'B1',
    category: '變格',
    meaning: '所有名詞在複數與格（Dativ Plural）都必須以 -n 結尾。如果名詞的複數形本身不是以 -n 或 -s 結尾，就必須額外補上一個 -n；已經以 -n 或 -s 結尾的則不再重複加。',
    forms: [
      { when: '複數不以 -n / -s 結尾', form: '加 -n', example: 'die Männer → den Männern / die Kinder → den Kindern' },
      { when: '複數已以 -n 結尾', form: '不再加', example: 'die Frauen → den Frauen / die Wohnungen → den Wohnungen' },
      { when: '複數以 -s 結尾', form: '不加 -n', example: 'die Autos → den Autos / die Kaffees → den Kaffees' },
      { when: '沒有複數的名詞', form: '無複數形式', example: 'das Wasser / die Geduld' },
    ],
    examples: [
      { text: 'Ich spiele am Wochenende gern mit den Kindern im Garten.', gloss: '我週末喜歡和孩子們在花園裡玩。' },
      { text: 'Mit zwei neuen Büchern und guten Freunden vergeht die Zeit schnell.', gloss: '有兩本新書和好朋友陪伴，時間過得很快。' },
      { text: 'Mit den neuen Autos fahren wir am Wochenende in die Berge.', gloss: '我們週末開著那幾輛新車進山裡。' },
      { text: 'Er hat sich bei den älteren Männern für ihre Hilfe bedankt.', gloss: '他向那幾位年長的男士感謝他們的幫忙。' },
    ],
    notes: [
      '這是 B1～B2 寫作與口說最容易漏掉的小詞尾之一：看到 mit、von、bei、zu、aus、nach 後面接複數名詞時，記得檢查字尾是不是已經有 -n 或 -s。',
      '無冠詞的複數與格除了名詞補 -n，形容詞本身也會是 -en（mit guten Freunden）。',
    ],
  },
];
