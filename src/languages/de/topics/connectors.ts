/**
 * What holds written German together: conjunctions, connecting adverbs and the
 * prepositions of news and official letters, B2 and up (topics/ConnectorsTopic.tsx).
 * What tells the ones that get mixed up apart is in connectorPairs.ts; how many
 * news reports use each is counted by scripts/count_de_connectors.py. They can
 * also be looked up, tapped and collected as cards (phrases.ts, inText.ts).
 *
 * One line per connector, fields separated by ｜ (full-width):
 *   connector[=other forms, comma]｜type｜everyday word｜meaning｜English｜use｜example｜translation[｜example｜translation]
 * Type: kind, for prepositions the case, register, `*` when the count would be of something else:
 *   K coordinating conjunction, Adv adverb, Sub subordinating conjunction, 2 in two halves, Z addition without a verb;
 *   P preposition, N after its noun, PN either, U around it: `P +Gen/von+Dat b`.
 *   a everywhere, b written, o officialese and law, g elevated or rare.
 * Everyday word: — when there is none.
 */
import type { WordEntry } from '../../../core/types';
import { CONNECTOR_NEWS } from './connectorNews';

export type ConnectorKind = 'K' | 'Adv' | 'Sub' | '2' | 'Z' | 'P' | 'N' | 'PN' | 'U';
export type ConnectorRegister = 'a' | 'b' | 'o' | 'g';

export interface Connector {
  /** From the text: im-gegensatz-zu. */
  id: string;
  group: string;
  text: string;
  /** Spelled or said another way, used the same: mit Hilfe, weswegen. */
  also: string[];
  kind: ConnectorKind;
  /** Prepositions: +Gen, +Gen/von+Dat. */
  gov?: string;
  register: ConnectorRegister;
  /** What one says every day instead. */
  plain?: string;
  gloss: string;
  en: string;
  use: string;
  examples: { de: string; zh: string }[];
  /** News reports it is in, of 21,847; undefined when it cannot be counted by its spelling. */
  news?: number;
}

export interface ConnectorGroup {
  id: string;
  title: string;
  /** What the group says, and how its words differ in one line. */
  intro: string;
  /** The words of B1 it starts from. */
  known: string;
  lines: string;
}

export const KINDS: Record<ConnectorKind, { label: string; order: string }> = {
  K: { label: '並列連接詞', order: '不佔位置，後面是完整主句' },
  Adv: { label: '副詞', order: '動詞仍在第二位' },
  Sub: { label: '從屬連接詞', order: '動詞放最後' },
  2: { label: '成對', order: '兩半一起用' },
  Z: { label: '補充語', order: '夾在句中，不影響動詞' },
  P: { label: '介系詞', order: '後面接名詞' },
  N: { label: '介系詞', order: '放在名詞後面' },
  PN: { label: '介系詞', order: '放名詞前後都行' },
  U: { label: '介系詞', order: '名詞夾在中間' },
};

export const REGISTERS: Record<ConnectorRegister, { label: string; desc: string }> = {
  a: { label: '通用', desc: '說話、寫作都能用' },
  b: { label: '書面', desc: '新聞、報告、正式信件；聊天時說會太正式' },
  o: { label: '公文・法律', desc: '合約、規定、機關來信；一般文章少用' },
  g: { label: '文雅・少見', desc: '看懂就好，自己寫用日常說法比較自然' },
};

export const CONNECTOR_GROUPS: ConnectorGroup[] = [
  {
    id: 'gegensatz',
    title: '對比、轉折',
    intro: '先分兩種：jedoch、allerdings 是「但是」，同一件事有正有反；hingegen、während 是「相較之下」，把兩個對象擺在一起比。',
    known: 'aber、sondern',
    lines: `
jedoch｜Adv b｜aber｜但是、然而｜however｜書面的 aber。新聞裡二十次有十九次放在句子中間；放句首時動詞緊接在後，也有人像 aber 一樣放在第 0 位。｜Die Zahl der Einbrüche ist gesunken, die Zahl der Betrugsfälle ist jedoch gestiegen.｜入室竊盜案減少了，詐騙案卻增加了。
allerdings｜Adv a｜aber｜不過、只是｜however, though｜先承認前面說的，再補一個限制或缺點。單獨回答 Allerdings! 是「可不是嗎」。｜Der Impfstoff wirkt gut, allerdings muss er stark gekühlt werden.｜疫苗效果很好，不過必須低溫保存。
doch｜K b *｜aber｜但是、可是｜but, yet｜比 aber 簡短有力，新聞標題和段落開頭很常見。當「但是」時不佔位置，後面是完整主句。｜Die Gewerkschaft fordert mehr Lohn, doch die Arbeitgeber lehnen ab.｜工會要求加薪，但資方拒絕。
hingegen｜Adv b｜aber｜相較之下、卻｜by contrast, whereas｜A 這樣，B 那樣：一定有兩個對象。常緊跟在第二個對象後面。｜Im Süden regnet es seit Tagen, der Norden hingegen leidet unter Trockenheit.｜南部連下了好幾天雨，北部卻飽受乾旱之苦。
dagegen｜Adv a *｜aber｜相較之下；（另一個意思）反對、對抗它｜by contrast; against it｜意思同 hingegen，說話也用。Ich bin dagegen. 則是「我反對」，看句子有沒有在比較兩邊。｜Vor der Krise kamen zwei Millionen Gäste, im vergangenen Jahr waren es dagegen nur 800.000.｜危機前來了兩百萬名旅客，去年卻只有八十萬。
demgegenüber｜Adv b｜dagegen｜與此相對｜in contrast to this｜dem＋gegenüber「面對前面那件事」。多半放句首，用來比較數字和立場。｜Die Exporte wuchsen um drei Prozent. Demgegenüber gingen die Importe leicht zurück.｜出口成長百分之三，相對地進口則微幅下滑。
während｜Sub a *｜aber｜（對比）…，而…｜whereas｜除了「當…的時候」，während 也用來對比兩邊：兩件事如果是在比較，就翻「而」。｜Während die Preise für Öl fallen, wird Strom immer teurer.｜油價下跌，電價卻越來越貴。
wohingegen=wogegen｜Sub b｜während｜而…則｜whereas｜只有對比，沒有時間的意思，而且一定放在後半句。跟 hingegen 差在動詞：wohingegen 的動詞放最後。｜Ältere Wähler blieben der Partei treu, wohingegen viele junge zur Konkurrenz wechselten.｜年長選民依然支持該黨，許多年輕選民則轉投對手。
indes=indessen｜Adv b｜aber, inzwischen｜然而；與此同時｜however; meanwhile｜新聞用字，兩個意思都有，看上下文。indessen 相同，更文雅。｜Der Minister verteidigte den Plan. Die Opposition sprach indes von einem Skandal.｜部長為計畫辯護，反對黨卻說這是醜聞。
wiederum｜Adv b｜aber｜而（另一方）又、則｜in turn｜接力：A 對 B，B 又對 C，或 B 反過來對 A。也可以是「又、再次」。｜Die Firma gibt dem Lieferanten die Schuld, dieser wiederum verweist auf den Zoll.｜公司怪供應商，供應商則又推給海關。
umgekehrt｜Adv a *｜andersherum｜反過來（說）｜conversely, the other way round｜把前面那句倒過來也成立。｜Wer früh bucht, spart Geld. Umgekehrt zahlt drauf, wer lange wartet.｜早訂省錢，反過來說，等太久就得多付。
vielmehr｜Adv b｜sondern｜而是、倒不如說｜rather｜糾正前一句：不是那樣，而是這樣。前面幾乎都有否定。分開寫的 viel mehr 是「多很多」。｜Das ist kein Einzelfall. Vielmehr handelt es sich um ein strukturelles Problem.｜這不是個案，而是結構性的問題。
stattdessen｜Adv a｜—｜取而代之、反而是｜instead｜statt＋dessen「代替那件事」：前面那件沒做，改做這件。｜Die Regierung senkt die Steuern nicht. Stattdessen will sie mehr investieren.｜政府不減稅，而是打算增加投資。
im Gegenteil｜Adv a｜—｜正好相反｜on the contrary｜強調事實跟前面說的剛好相反，後面常接冒號或逗號。｜Die Lage hat sich nicht entspannt. Im Gegenteil: Die Kämpfe nehmen zu.｜情勢沒有緩和，正好相反：戰鬥越來越激烈。
im Gegensatz zu｜P +Dat a｜anders als｜跟…相反、不像…｜in contrast to, unlike｜後面接被拿來比的人或事。｜Im Gegensatz zu seinem Vorgänger meidet der neue Präsident soziale Medien.｜跟前任不同，新總統不碰社群媒體。
im Unterschied zu｜P +Dat b｜anders als｜跟…不同的是｜unlike｜只說「不一樣」，沒有 im Gegensatz zu 那麼對立。｜Im Unterschied zu früher werden die Daten heute automatisch geprüft.｜跟以前不同，現在資料是自動檢查的。
im Vergleich zu=verglichen mit｜P +Dat a｜—｜跟…相比｜compared to｜數字新聞的基本句型：zum Vorjahr、zum Vormonat。｜Im Vergleich zum Vorjahr stiegen die Mieten um fünf Prozent.｜跟前一年相比，房租漲了百分之五。
entgegen｜PN +Dat b｜anders als｜跟…相反、違背｜contrary to｜後面是期待、說法或規定：entgegen den Erwartungen、entgegen dem Verbot。多半放在名詞前面。｜Entgegen den Erwartungen der Analysten stieg der Gewinn.｜跟分析師的預期相反，獲利增加了。
einerseits … andererseits=auf der einen Seite … auf der anderen Seite｜2 a｜—｜一方面…另一方面｜on the one hand … on the other hand｜兩邊互相拉扯，很難兩全。放在句首時，動詞緊接在後。｜Einerseits fehlen Fachkräfte, andererseits werden Stellen gestrichen.｜一方面缺專業人才，另一方面又在裁撤職位。
`,
  },
  {
    id: 'einraeumung',
    title: '讓步：儘管、即使',
    intro: '照理不會這樣，結果還是這樣。意思幾乎都一樣，差在結構：obwohl 類動詞放最後，dennoch 類動詞放第二，trotz 類後面接名詞。',
    known: 'obwohl、trotzdem、trotz',
    lines: `
dennoch｜Adv b｜trotzdem｜儘管如此，還是｜nevertheless｜書面的 trotzdem。前一句是阻礙，這一句照樣發生。能換成「但是」不一定能換成 dennoch：一定要「出乎意料」。｜Die Firma macht hohe Gewinne. Dennoch baut sie Stellen ab.｜公司獲利豐厚，卻還是裁員。
gleichwohl｜Adv b｜trotzdem｜儘管如此、但仍然｜nonetheless｜意思同 dennoch，更正式，社論和法律文字常見。｜Das Gericht sah keine Schuld. Gleichwohl kritisierte es das Verhalten der Behörde.｜法院認為沒有過失，但仍批評該機關的作法。
nichtsdestotrotz=nichtsdestoweniger｜Adv a｜trotzdem｜儘管如此｜nonetheless｜原本是開玩笑拼出來的字，現在很普遍。正式文章用 dennoch 比較保險；nichtsdestoweniger 是老派的正式說法。｜Die Anreise war mühsam, nichtsdestotrotz hat sich der Besuch gelohnt.｜路程很累，不過還是值得一去。
ungeachtet dessen=dessen ungeachtet｜Adv b｜trotzdem｜不管這些、儘管如此｜notwithstanding this｜兩種順序都對，後面動詞放第二位。｜Die Frist ist abgelaufen. Ungeachtet dessen nimmt die Behörde noch Anträge an.｜期限已過，儘管如此，該機關仍收件。
trotz alledem｜Adv b｜trotzdem｜儘管有這一切｜in spite of all that｜前面說了一連串困難之後的總結。｜Es fehlt an Geld und an Personal. Trotz alledem bleibt die Stimmung gut.｜既缺錢又缺人，儘管如此，氣氛還是很好。
immerhin｜Adv a｜wenigstens｜至少、好歹｜at least, after all｜結果不夠好，但有一點值得肯定。跟數字連用是「還有…之多」：immerhin 40 Prozent。｜Das Ziel wurde verfehlt, immerhin sind die Kosten gesunken.｜目標沒達成，但至少成本降下來了。
freilich｜Adv b｜allerdings｜不過（也得承認）、當然｜of course, admittedly｜補一個讀者也會想到的限制，比 allerdings 文雅。在南德口語裡是「當然」。｜Der Plan klingt gut. Billig wird er freilich nicht.｜計畫聽起來不錯，不過當然不會便宜。
dabei｜Adv a *｜obwohl｜在這過程中；（表示讓步時）明明、其實｜in the process; and yet｜新聞裡多半是「在這過程中」。表示讓步時是「明明」：後面那句讓前面顯得奇怪。｜Er klagt über zu viel Arbeit, dabei hat er nur eine halbe Stelle.｜他抱怨工作太多，明明只有半職。｜Zwei Züge stießen zusammen. Dabei wurden zehn Menschen verletzt.｜兩列火車相撞，造成十人受傷。
wenngleich｜Sub b｜obwohl｜雖然、儘管｜although｜多半放在後半句，補一個保留。｜Die Reform ist richtig, wenngleich sie spät kommt.｜改革是對的，雖然來得晚。
obgleich=obschon｜Sub g｜obwohl｜雖然｜although｜等於 obwohl，老派、文學味。obschon 在瑞士比較常見。看懂就好。｜Obgleich er gewarnt worden war, fuhr er los.｜儘管有人警告過他，他還是開車上路。
auch wenn｜Sub a｜obwohl｜即使、就算；雖然｜even if, even though｜假設和事實都能用。wenn auch 順序相反，用法不同，見下面。｜Auch wenn die Inflation sinkt, bleiben Lebensmittel teuer.｜即使通膨下降，食品還是很貴。
selbst wenn｜Sub a｜auch wenn｜就算、即使（多半是假設）｜even if｜比 auch wenn 強烈，多半是還沒發生、極端的情況。｜Selbst wenn alle zustimmen, beginnt der Bau frühestens im Herbst.｜就算大家都同意，最快也要秋天才動工。
wenn auch｜Z b｜aber｜雖然只是…｜albeit｜夾在名詞或形容詞前面，補一個小小的保留，通常沒有動詞。｜Es ist ein wichtiger, wenn auch kleiner Schritt.｜這是重要的一步，雖然只是一小步。
zwar … aber=zwar … doch,zwar … jedoch｜2 a｜obwohl｜雖然…但是｜admittedly … but｜先讓一步，重點在 aber 後面。讀到 zwar，就等著後面的 aber、doch 或 jedoch。｜Die Arbeitslosigkeit ist zwar gesunken, aber viele Stellen sind befristet.｜失業率雖然下降，但很多職缺是定期契約。
so … auch｜2 b *｜obwohl｜不管多…、再怎麼…｜however … (it may be)｜so＋形容詞＋主詞＋auch＋動詞（放最後）。後面的主句通常從主詞開始，不倒裝。｜So wichtig das Thema auch ist, eine Lösung fehlt noch immer.｜這個議題再怎麼重要，解決方案還是沒有著落。
ungeachtet｜PN +Gen b｜trotz｜不顧、儘管｜despite, regardless of｜trotz 的正式版，多了「不理會」的味道：ungeachtet aller Warnungen。｜Ungeachtet aller Warnungen ging das Kraftwerk ans Netz.｜不顧所有警告，電廠仍併網運轉。
bei aller=bei allem｜P +Dat b｜trotz｜儘管有再多…｜for all, despite all｜後面接抽象名詞：bei aller Kritik、bei allem Respekt。｜Bei aller Kritik bleibt das Abkommen ein Fortschritt.｜儘管批評很多，這份協議仍是進步。
unbeschadet｜P +Gen o｜—｜在不影響…的前提下｜without prejudice to｜法律用語：另有規定，但不影響這一條。｜Unbeschadet anderer Vorschriften gilt eine Frist von zwei Wochen.｜在不影響其他規定的前提下，期限為兩週。
`,
  },
  {
    id: 'grund',
    title: '原因',
    intro: '接句子用 da、zumal；接名詞用 aufgrund、infolge、angesichts、dank。選哪一個，看原因是事實、事件、眼前的情況，還是好事。',
    known: 'weil、denn、wegen',
    lines: `
da｜Sub b *｜weil｜因為、既然｜since, as｜原因是讀者已經知道的，或不是重點，所以常放在前半句。回答 Warum? 只能用 weil。｜Da die Verhandlungen gescheitert sind, drohen neue Streiks.｜由於談判破裂，可能又要罷工。
zumal｜Sub b｜vor allem weil｜尤其是因為、何況｜especially since｜前面已經有一個理由，zumal 再加一個更有力的。放在後半句。｜Der Umbau lohnt sich kaum, zumal das Gebäude bald verkauft wird.｜改建不太划算，何況這棟樓很快就要賣掉。
nämlich｜Adv a｜denn｜因為（其實是…）；也就是｜you see, because; namely｜永遠不放句首，緊跟在動詞後面。前一句是結果，這一句才說原因。｜Der Flug fällt aus. Das Personal streikt nämlich.｜航班取消了，因為人員在罷工。
schließlich｜Adv a｜doch｜最後；（說理由時）畢竟｜finally; after all｜兩個意思。解釋理由時是「畢竟」，敘述經過時是「最後」。｜Die Bürger wollen Antworten, schließlich geht es um ihr Geld.｜民眾要答案，畢竟那是他們的錢。｜Nach zehn Stunden einigten sich beide Seiten schließlich doch.｜談了十小時，雙方最後還是達成協議。
nicht zuletzt｜Adv b｜auch｜很大一部分也（是因為）｜not least｜字面是「不是排最後」，意思是「也很重要」。後面常接 wegen、weil、dank。｜Der Erfolg ist nicht zuletzt den vielen Freiwilligen zu verdanken.｜成功很大一部分要歸功於眾多志工。
vor diesem Hintergrund｜Adv b｜deshalb｜在這樣的背景下｜against this background｜把前面整段當成背景，接著說決定或要求。｜Die Preise steigen weiter. Vor diesem Hintergrund fordern Verbände mehr Hilfe.｜物價持續上漲，在這樣的背景下，各團體要求增加補助。
aufgrund=auf Grund｜P +Gen/von+Dat a｜wegen｜由於、基於｜because of, on the basis of｜正式的 wegen，後面多半是客觀事實。名詞沒有冠詞也沒有形容詞時用 aufgrund von。｜Aufgrund eines technischen Defekts fiel der Strom aus.｜由於技術故障而停電。
infolge｜P +Gen/von+Dat b｜wegen｜由於（某事件的後果）｜as a result of｜in＋Folge「後果」：後面接事件或過程，如 Unfall、Krieg、Dürre。跟 zufolge「根據」只差兩個字母。｜Infolge der Dürre stiegen die Getreidepreise.｜由於乾旱，糧價上漲。
angesichts｜P +Gen b｜wegen｜面對、有鑑於｜in view of｜Angesicht 是「臉」：看著眼前的情況，所以要做某事。｜Angesichts der steigenden Fallzahlen warnen Ärzte vor Engpässen.｜面對病例增加，醫師警告醫療可能吃緊。
in Anbetracht｜P +Gen b｜wegen｜考慮到｜considering｜比 angesichts 更正式，強調「把這點算進去」。｜In Anbetracht der kurzen Zeit ist das Ergebnis beachtlich.｜考慮到時間這麼短，成果相當可觀。
dank｜P +Gen/+Dat a｜wegen｜多虧｜thanks to｜原因帶來好結果才用。壞結果用 wegen 或 infolge。｜Dank einer schnellen Warnung kam niemand ums Leben.｜多虧及時警告，沒有人喪生。
mangels｜P +Gen o｜weil … fehlt｜因為缺乏｜for lack of｜法院新聞常見。後面多半沒有冠詞；複數看不出第二格時改用第三格：mangels Beweisen。｜Das Verfahren wurde mangels Beweisen eingestellt.｜訴訟因證據不足而終止。
anlässlich｜P +Gen b｜zu｜值此…之際、為了（紀念、慶祝）｜on the occasion of｜後面接紀念日、訪問、會議。Anlass 是「契機」，不是真正的原因。｜Anlässlich des Jahrestages legte die Kanzlerin einen Kranz nieder.｜適逢週年紀念日，總理獻上花圈。
halber｜N +Gen b *｜wegen｜為了、出於｜for the sake of｜放在名詞後面。也會黏成一個字：sicherheitshalber「為了安全起見」、vorsichtshalber。｜Der Einfachheit halber rechnen wir mit runden Zahlen.｜為了方便，我們用整數來算。
um … willen｜U +Gen b｜für｜為了…的緣故｜for the sake of｜名詞夾在中間：um des Friedens willen、um Gottes willen。｜Um des Friedens willen machten beide Seiten Zugeständnisse.｜為了和平，雙方都讓步。
kraft｜P +Gen o｜durch｜憑著（職權、法律）｜by virtue of｜幾乎只在固定說法裡：kraft Gesetzes、kraft ihres Amtes。小寫，跟名詞 die Kraft 分開。｜Kraft ihres Amtes darf die Präsidentin die Sitzung unterbrechen.｜主席依職權可以中斷會議。
`,
  },
  {
    id: 'folge',
    title: '結果、推論',
    intro: '前一句是原因，這一句是結果。分三種：事情的後果（infolgedessen）、邏輯推論（folglich、somit）、根據資料（demnach）。',
    known: 'deshalb、deswegen、darum、also',
    lines: `
daher｜Adv b｜deshalb｜因此｜therefore｜等於 deshalb，書面較多。也可能是「從那裡來」：Das kommt daher, dass …｜Die Brücke ist beschädigt und bleibt daher gesperrt.｜橋梁受損，因此繼續封閉。
aus diesem Grund｜Adv a｜deshalb｜基於這個理由｜for this reason｜說得比 deshalb 慎重，前面最好真的有一個清楚的理由。｜Das Wasser ist verunreinigt. Aus diesem Grund bleibt das Bad geschlossen.｜水質遭到汙染，因此泳池暫停開放。
somit｜Adv b｜also, damit｜於是、因此也就｜thus｜前一句成立，這一句就自動成立。常用來報結果或下結論。｜Die Mannschaft gewann auch das letzte Spiel und steht somit im Finale.｜球隊最後一場也贏了，於是進入決賽。
folglich｜Adv b｜also｜所以（可以推論）｜consequently｜既然 A，那麼 B。論說文、學術文用得多。｜Die Daten sind unvollständig, folglich lässt sich nichts Sicheres sagen.｜資料不完整，因此無法做出確定的結論。
infolgedessen｜Adv b｜deshalb｜結果、因此｜as a result｜infolge＋dessen：前面那件事造成的實際後果，不是推論。｜Ein Kabel wurde beschädigt. Infolgedessen standen alle Züge still.｜一條電纜受損，結果所有列車停駛。
demzufolge｜Adv b｜also｜因此；根據這個｜consequently; according to this｜兩個意思，看前一句：是事實就翻「因此」，是報告或說法就翻「據此」。｜Die Nachfrage ist gesunken, demzufolge wird weniger produziert.｜需求下降，因此減產。
demnach｜Adv b｜danach｜據此、（這份報告）指出｜according to this; thus｜新聞裡前一句多半剛提到報告、調查或某人的說法，demnach 接著轉述內容。少數時候是「因此」。｜Das Institut hat 2.000 Menschen befragt. Demnach fürchtet jeder Dritte um seinen Arbeitsplatz.｜該機構訪問了兩千人，結果顯示每三人就有一人擔心飯碗不保。
dementsprechend｜Adv a｜—｜相應地｜accordingly｜程度跟前面相配：前面多大，後面就多大。常直接放在形容詞前面。｜Die Nachfrage ist groß, dementsprechend lang sind die Wartezeiten.｜需求很大，等待時間也相應地長。
mithin｜Adv g｜also｜因此、也就是說｜hence｜法律、學術和社論。看懂就好。｜Der Vertrag wurde nie unterschrieben und ist mithin ungültig.｜合約從未簽署，因此無效。
sodass=so dass｜Sub a｜—｜以致於、所以｜so that (result)｜接「結果」；接「目的」要用 damit。拆開的 so … dass 強調程度：so laut, dass …｜Der Fluss trat über die Ufer, sodass mehrere Straßen gesperrt werden mussten.｜河水氾濫，以致於多條道路必須封閉。
weshalb=weswegen｜Sub b｜und deshalb｜因此（接前一句）；為什麼｜which is why; why｜wo-／we- 開頭接在逗號後面，指前面整句，動詞放最後。也可以是疑問詞「為什麼」。｜Der Zeuge widersprach sich mehrfach, weshalb das Gericht ihm nicht glaubte.｜證人多次前後矛盾，因此法院不採信。
woraufhin｜Sub b｜und dann｜於是（隨即）｜whereupon｜前面那件事引發了反應。daraufhin 意思一樣，但是另起一句，動詞在第二位。｜Eine Frau rief um Hilfe, woraufhin die Täter flohen.｜一名女子呼救，歹徒隨即逃跑。
wodurch｜Sub b｜und dadurch｜從而、因而（造成）｜as a result of which｜前面整件事是手段或原因。｜Ein Rohr platzte, wodurch der Keller überflutet wurde.｜水管爆裂，導致地下室淹水。
`,
  },
  {
    id: 'bedingung',
    title: '條件、例外',
    intro: 'wenn 的書面說法很多，差在「條件」還是「範圍」：sofern 是條件成立才算，soweit 是到這個程度為止。es sei denn 是「除非」。',
    known: 'wenn、falls、sonst',
    lines: `
sofern｜Sub b｜wenn｜只要、如果（前提是）｜provided that, if｜書面的 wenn，強調「條件成立才算」。合約和規定很常見。｜Der Vertrag verlängert sich um ein Jahr, sofern niemand kündigt.｜只要沒有人終止，合約就自動延長一年。
soweit｜Sub b｜so viel｜就…的範圍、在…的程度內｜as far as｜講範圍，不是條件：soweit bekannt「就目前所知」。分開寫的 so weit 是「那麼遠、到了這一步」。｜Soweit bekannt ist, wurde niemand verletzt.｜就目前所知，無人受傷。
vorausgesetzt｜Sub b｜wenn｜前提是｜provided (that)｜後面接 dass 子句；也可以不要 dass，直接接主句的語序：vorausgesetzt, es regnet nicht.｜Die Messe findet statt, vorausgesetzt, dass sich genug Aussteller anmelden.｜展覽會照常舉行，前提是有足夠的參展商報名。
es sei denn｜K b｜außer wenn｜除非｜unless｜後面是主句的語序，動詞在第二位。例外成立時，前半句就不算數。｜Der Streik beginnt am Montag, es sei denn, die Arbeitgeber lenken ein.｜罷工週一開始，除非資方讓步。
unter der Bedingung, dass=unter der Voraussetzung dass｜Sub b｜wenn｜在…的條件下｜on condition that｜談判、合約：有一方提出條件。｜Er stimmte unter der Bedingung zu, dass der Preis nicht steigt.｜他在價格不漲的條件下同意了。
für den Fall, dass｜Sub a｜falls｜萬一、以備…的情況｜in case｜事先準備好，不一定會發生。｜Für den Fall, dass der Strom ausfällt, stehen Generatoren bereit.｜發電機已備妥，以防停電。
im Falle｜P +Gen/von+Dat b｜wenn, bei｜若發生…｜in the event of｜接名詞，不接句子。也寫成 im Fall；im Fall＋人名則是「在某某案中」。｜Im Falle einer Niederlage will der Trainer zurücktreten.｜如果輸球，教練打算辭職。
andernfalls｜Adv b｜sonst｜否則｜otherwise｜書面的 sonst：前面的要求沒做到，就會發生這件事。｜Die Miete muss bis Freitag eingehen, andernfalls droht die Kündigung.｜房租週五前必須入帳，否則可能被解約。
ansonsten｜Adv a｜sonst｜除此之外；否則｜apart from that; otherwise｜新聞裡多半是「除此之外、其他部分」，也可以是「否則」。｜Im Norden gibt es Schauer, ansonsten bleibt es trocken.｜北部有陣雨，其他地方維持乾燥。
je nachdem｜Sub a｜—｜看…而定｜depending on (how, whether)｜後面接 ob、wie、wer 引導的子句。單獨說 Je nachdem. 是「看情況」。｜Der Preis schwankt, je nachdem, wie viele Gäste kommen.｜價格隨來客多寡而變動。
je nach｜P +Dat a｜—｜依…而定｜depending on｜接名詞，常常不加冠詞：je nach Region、je nach Alter。｜Je nach Region gelten andere Regeln.｜不同地區有不同的規定。
unabhängig von｜P +Dat a｜egal｜不論、跟…無關｜regardless of, independently of｜接句子時說 unabhängig davon, ob …｜Unabhängig vom Ergebnis will sie im Amt bleiben.｜不論結果如何，她都打算留任。
vorbehaltlich｜P +Gen o｜wenn … zustimmt｜須經…才算數｜subject to｜合約和公告：還差一道同意手續。｜Der Verkauf erfolgt vorbehaltlich der Zustimmung des Kartellamts.｜出售案須經反壟斷機關同意才生效。
gegebenenfalls｜Adv b｜wenn nötig｜必要時、視情況｜if necessary, if applicable｜縮寫 ggf.，表格和說明書上到處都是。｜Die Behörde wird die Regeln gegebenenfalls anpassen.｜主管機關必要時會調整規定。
notfalls｜Adv a｜—｜萬不得已時｜if need be｜其他辦法都不行，才走這一步。｜Die Gewerkschaft will notfalls vor Gericht ziehen.｜工會表示，萬不得已時將訴諸法院。
`,
  },
  {
    id: 'mittel',
    title: '方法、目的',
    intro: '接句子用 indem；接名詞看是什麼：幫手或工具用 mithilfe，技術方法用 mittels，判斷的依據用 anhand。',
    known: 'damit、um … zu、mit、durch、für',
    lines: `
indem｜Sub a｜—｜藉由（做…）｜by (doing)｜說明怎麼做到的，兩個動作通常是同一個人做的。不是「在…當中」。｜Die Firma spart Kosten, indem sie Büros zusammenlegt.｜公司藉由合併辦公室節省成本。
dadurch, dass｜Sub a｜weil, indem｜因為、藉由｜by the fact that, because｜兩句的主詞可以不同。dadurch 放在主句裡，內容放在 dass 後面。｜Der Schaden entstand dadurch, dass Wasser in das Dach eindrang.｜損害是因為水滲進屋頂造成的。
mithilfe=mit Hilfe｜P +Gen/von+Dat a｜mit｜藉助、用｜with the help of｜mit＋Hilfe：有工具或有人幫忙。｜Mithilfe einer Drohne fanden die Retter den Vermissten.｜救難人員藉助無人機找到失蹤者。
mittels｜P +Gen b｜mit｜用、以（工具、方法）｜by means of｜比 mithilfe 更技術、更像公文。後面是工具或程序，不能是人。｜Die Proben werden mittels eines neuen Verfahrens untersucht.｜樣本用一種新方法檢驗。
anhand｜P +Gen/von+Dat b｜mit, an｜根據、從…（看出、說明）｜on the basis of, using｜後面是拿來判斷或說明的材料：Daten、Fotos、Beispiele。｜Die Polizei identifizierte den Mann anhand seiner Fingerabdrücke.｜警方從指紋確認了該男子的身分。
in Form｜P +Gen/von+Dat b｜als｜以…的形式｜in the form of｜說明東西以什麼樣子出現。｜Die Hilfe kommt vor allem in Form von Krediten.｜援助主要以貸款的形式提供。
zwecks｜P +Gen o｜für, um … zu｜為了（辦理）｜for the purpose of｜公文味很重。自己寫用 zur 或 um … zu 比較自然。｜Der Mann wurde zwecks Vernehmung auf die Wache gebracht.｜該男子被帶回警局訊問。
zugunsten=zu Gunsten｜P +Gen/von+Dat b｜für｜有利於、為了…（募款）｜in favour of, for the benefit of｜Gunst 是「好處」。相反是 zulasten 或 zuungunsten。｜Das Gericht entschied zugunsten der Mieter.｜法院判房客勝訴。
zulasten=zu Lasten｜P +Gen/von+Dat b｜—｜由…承擔、不利於｜at the expense of, to the detriment of｜Last 是「負擔」：壞處落在誰身上。｜Die Einsparungen gehen zulasten der Patienten.｜省下的錢，後果由病患承擔。
auf Kosten｜P +Gen/von+Dat a｜—｜犧牲…；由…出錢｜at the expense of｜Das geht auf Kosten der Umwelt. 是「犧牲環境」；字面用法是「由誰付錢」。｜Das Wachstum ging auf Kosten der Umwelt.｜成長犧牲了環境。
im Sinne｜P +Gen b｜für｜符合…的利益、照…的意思｜in the interest of; within the meaning of｜im Sinne des Gesetzes 是「依該法的定義」。｜Eine schnelle Lösung ist im Sinne aller Beteiligten.｜盡快解決符合各方的利益。
zuliebe｜N +Dat a｜für｜為了…（好）｜for the sake of｜放在名詞或代名詞後面：dir zuliebe「為了你」。｜Der Umwelt zuliebe verzichtet die Stadt auf das Feuerwerk.｜為了環境，市府決定不放煙火。
ohne dass｜Sub a｜—｜卻沒有…、在…沒有的情況下｜without (…ing)｜前後主詞不同才用；主詞相同多半用 ohne … zu。｜Das Gesetz wurde geändert, ohne dass die Öffentlichkeit davon erfuhr.｜法律修改了，大眾卻毫不知情。
`,
  },
  {
    id: 'zeit',
    title: '時間、過程',
    intro: '「與此同時」有一大串：inzwischen、mittlerweile 重點在「現在已經變成」，unterdessen、derweil 重點在「另一邊同時在」。',
    known: 'nachdem、bevor、während、seit、danach',
    lines: `
sobald｜Sub a｜wenn｜一…就｜as soon as｜條件一到，立刻發生。｜Sobald die Straße geräumt ist, fahren die Busse wieder.｜道路一清空，公車就恢復行駛。
solange｜Sub a｜—｜只要…（期間）｜as long as｜兩件事一樣長。分開寫的 so lange 是「那麼久」。｜Solange der Fluss steigt, bleiben die Schulen geschlossen.｜只要河水還在上漲，學校就繼續關閉。
ehe｜Sub b｜bevor｜在…之前｜before｜書面的 bevor。小寫；大寫的 die Ehe 是「婚姻」。｜Es dauerte Stunden, ehe die Feuerwehr den Brand löschen konnte.｜過了好幾個小時，消防隊才撲滅火勢。
kaum … da=kaum … als｜2 b *｜sobald｜才剛…就｜no sooner … than｜kaum 放句首，動詞緊接；後半句可以加 da、als，也可以什麼都不加。｜Kaum war das Urteil verkündet, da begannen die Proteste.｜判決才剛宣布，抗議就開始了。
seitdem｜Sub a｜seit｜自從；從那以後｜since; since then｜兩用。當連接詞，動詞放最後；當副詞「從那以後」，動詞在第二位。｜Seitdem die Grenze offen ist, hat der Verkehr stark zugenommen.｜邊界開放以來，車流大增。｜Der Minister trat 2021 zurück. Seitdem ist es still um ihn geworden.｜部長 2021 年下臺，從那以後就沉寂了。
seither｜Adv b｜seitdem｜從那以後｜since then｜只能當副詞，不能引導子句。｜Das Gesetz wurde 2015 verschärft. Seither gibt es weniger Unfälle.｜法律在 2015 年從嚴修訂，從那以後事故變少了。
zunächst｜Adv a｜zuerst｜起初、一開始；首先｜at first, initially｜新聞裡暗示「後來可能會變」：zunächst unklar「目前還不清楚」。｜Die Ursache des Feuers war zunächst unklar.｜起火原因一開始並不清楚。
vorerst｜Adv b｜erst mal｜暫時、目前先｜for the time being｜講的是「從現在到某個時候」，之後再說。zunächst 講的是過程的第一段。｜Der Flughafen bleibt vorerst geschlossen.｜機場暫時關閉。
zuvor｜Adv b｜vorher｜在那之前｜before that, previously｜書面的 vorher，動詞常是過去完成式（hatte …）。｜Der Minister trat am Abend zurück. Zuvor hatte er Fehler eingeräumt.｜部長當晚辭職，在那之前他已經承認錯誤。
daraufhin｜Adv b｜danach｜於是、隨即（因為那件事）｜thereupon, as a result｜不只是「之後」，而是前面那件事引發的反應。｜Ein Fahrgast bedrohte den Fahrer. Daraufhin rief dieser die Polizei.｜一名乘客威脅司機，司機於是報警。
anschließend｜Adv a｜danach｜接著、隨後｜afterwards｜緊接在後的下一步，中間沒有因果。｜Der Präsident hielt eine Rede und beantwortete anschließend Fragen.｜總統發表演說，接著回答提問。
im Anschluss an｜P +Akk b｜nach｜緊接在…之後｜following｜接名詞。單獨的 im Anschluss＝anschließend。｜Im Anschluss an die Sitzung informierte sie die Presse.｜會議結束後，她隨即向媒體說明。
inzwischen｜Adv a｜jetzt｜（到現在）已經；這段時間裡｜by now; meanwhile｜重點在現在的狀態，跟之前不同了。｜Der Verdächtige ist inzwischen wieder frei.｜嫌犯現在已經獲釋。
mittlerweile｜Adv a｜inzwischen｜如今（已經）｜by now｜跟 inzwischen 幾乎一樣，更強調慢慢變成這樣。｜Mittlerweile arbeitet jeder Vierte teilweise zu Hause.｜如今每四人就有一人部分時間在家工作。
unterdessen｜Adv b｜inzwischen｜與此同時｜meanwhile｜新聞用來切換場景：這邊還沒完，那邊同時發生別的事。｜Die Rettungsarbeiten dauern an. Unterdessen wächst die Kritik an den Behörden.｜救援仍在進行，與此同時，對主管機關的批評越來越多。
derweil｜Adv b｜inzwischen｜與此同時｜meanwhile｜新聞裡跟 unterdessen 一樣，常放在句中。偶爾也當連接詞，意思是 während。｜In Paris wird noch verhandelt, in Berlin laufen derweil die Vorbereitungen.｜巴黎還在談判，柏林這邊同時在進行準備。
währenddessen｜Adv a｜inzwischen｜在那期間｜during that time, meanwhile｜während＋dessen：就在前面那件事進行的時候。｜Die Eltern füllten den Antrag aus, die Kinder spielten währenddessen im Hof.｜父母填寫申請表，孩子那時在院子裡玩。
zwischenzeitlich｜Adv b｜eine Zeit lang｜一度、這期間｜temporarily, in the meantime｜新聞裡多半是「一度」：後來又恢復了。｜Die Strecke war zwischenzeitlich gesperrt.｜該路線一度封閉。
gleichzeitig｜Adv a｜—｜同時；但同時也｜at the same time｜時間上同時，也可以用來補另一面：「但同時也…」。｜Der Umsatz steigt, gleichzeitig sinkt der Gewinn.｜營業額上升，獲利卻同時下降。
zugleich｜Adv b｜gleichzeitig｜同時也｜at the same time, both｜一個人或一件事同時有兩種性質，用 zugleich 最貼切。｜Die Reform ist notwendig und zugleich umstritten.｜這項改革有必要，同時也有爭議。
im Laufe｜P +Gen a｜während｜在…的過程中、…之內｜in the course of｜時間慢慢過去：im Laufe des Tages、im Laufe der Jahre。｜Im Laufe des Tages ziehen im Westen Wolken auf.｜西部白天雲量漸增。
im Zuge｜P +Gen b｜bei｜在（推動、調查）…的過程中｜in the course of, as part of｜後面是一個正在推進的行動：Ermittlungen、Reform、Sparmaßnahmen。｜Im Zuge der Ermittlungen wurden drei Wohnungen durchsucht.｜偵查過程中搜索了三間住處。
im Rahmen｜P +Gen b｜bei｜在…的架構下、作為…的一部分｜within the framework of｜Rahmen 是「框」：後面是計畫、活動、法律。｜Im Rahmen des Programms erhalten Schulen neue Computer.｜在這項計畫下，學校會得到新電腦。
im Vorfeld｜P +Gen/von+Dat b｜vor｜在…之前（的準備階段）｜in the run-up to｜後面是大事：高峰會、選舉、會議。單獨用是「事先」。｜Im Vorfeld des Gipfels wurden die Kontrollen verschärft.｜高峰會召開前加強了管制。
binnen｜P +Gen/+Dat b｜innerhalb von｜在…（時間）之內｜within｜只能用在時間。binnen weniger Stunden（Gen）和 binnen wenigen Stunden（Dat）都對。｜Binnen weniger Stunden stand das Dorf unter Wasser.｜短短幾小時內，整個村子就淹在水裡。
`,
  },
  {
    id: 'ergaenzung',
    title: '補充、列舉',
    intro: '「此外」的意思都一樣，差在語氣：zudem 最中性，darüber hinaus 更進一步，ferner、des Weiteren 像在列點。',
    known: 'und、auch、außerdem、entweder … oder',
    lines: `
zudem｜Adv b｜außerdem｜此外、而且｜in addition｜新聞最常用的「此外」。｜Die Straße ist sehr schmal. Zudem fehlt ein Radweg.｜這條路很窄，而且沒有自行車道。
darüber hinaus｜Adv b｜außerdem｜除此之外、更進一步｜beyond that, furthermore｜字面「超出那個」：前面已經不少，還有更多。｜Die Firma zahlt gute Löhne. Darüber hinaus bietet sie Wohnungen an.｜公司薪水好，除此之外還提供住處。
überdies｜Adv g｜außerdem｜此外、況且｜moreover｜比 zudem 文雅，常用來加重批評。｜Der Antrag kam zu spät und war überdies unvollständig.｜申請交得太晚，而且資料還不齊。
ferner｜Adv b｜außerdem｜此外、再者｜furthermore｜報告和法律文字，列點時用。也可能是形容詞 fern「遠的」的變化。｜Der Verband verlangt höhere Strafen. Ferner fordert er strengere Kontrollen.｜該協會要求提高罰則，此外也要求加強管制。
des Weiteren｜Adv b｜außerdem｜此外｜furthermore｜Weiteren 要大寫。正式信件和報告的列點用語。｜Des Weiteren sollen die Öffnungszeiten verlängert werden.｜此外，開放時間也將延長。
obendrein｜Adv a｜noch dazu｜還外加、更糟的是｜on top of that｜多半是壞事再加一件壞事。｜Das Hotel war laut und obendrein teuer.｜那間旅館很吵，而且還很貴。
hinzu kommt｜Adv b｜außerdem｜再加上｜added to this｜後面直接接名詞，或接 dass 子句。常用來多加一個原因。｜Das Personal ist knapp. Hinzu kommt, dass viele krank sind.｜人手本來就不足，再加上很多人生病。
sowie｜K b｜und｜以及｜as well as｜列舉的最後一項，免得一直重複 und。只連接詞和片語，不連接兩個主句。｜Betroffen sind Bayern und Sachsen sowie Teile von Hessen.｜受影響的有拜仁、薩克森，以及黑森部分地區。
sowohl … als auch=sowohl … wie auch｜2 a｜und｜…和…都、既…又…｜both … and｜兩邊一樣重要。只連接句子成分，不連接兩個主句。｜Sowohl die Regierung als auch die Opposition begrüßten den Beschluss.｜執政黨和反對黨都歡迎這項決議。
nicht nur … sondern auch｜2 a｜und｜不只…而且…｜not only … but also｜重點在後面那一半。｜Die Krise trifft nicht nur Banken, sondern auch kleine Betriebe.｜危機衝擊的不只是銀行，還有小企業。
weder … noch｜2 a｜—｜既不…也不…｜neither … nor｜本身就是否定，不要再加 nicht 或 kein。｜Der Sprecher wollte die Meldung weder bestätigen noch dementieren.｜發言人不願證實，也不願否認這則消息。
zum einen … zum anderen｜2 b｜erstens … zweitens｜一來…二來…｜for one thing … for another｜並列兩個理由或兩點，不像 einerseits 那樣互相拉扯。｜Das Projekt scheiterte zum einen am Geld, zum anderen am Widerstand der Anwohner.｜計畫失敗，一來因為錢，二來因為居民反對。
teils … teils｜2 b｜—｜有的…有的…｜partly … partly｜反應、天氣、意見不一致時用。｜Die Reaktionen waren teils positiv, teils skeptisch.｜反應不一，有的正面，有的存疑。
sei es … oder=sei es … sei es｜2 b *｜ob … oder｜不管是…還是…｜be it … or｜舉例說明「都包括」。｜Jeder kann helfen, sei es mit Geld oder mit Zeit.｜每個人都能幫忙，不管是出錢還是出時間。
ebenso｜Adv a｜auch｜同樣地、也｜likewise｜跟前面一樣的情況。加 wie 是「跟…一樣」：ebenso wie im Vorjahr。｜Die Schulen bleiben geschlossen, ebenso die Kitas.｜學校繼續關閉，托兒所也一樣。
ebenfalls=gleichfalls｜Adv a｜auch｜也、同樣｜also, likewise｜書面的 auch，但是不能像 auch 那樣放在名詞前面：Auch er kam. → Er kam ebenfalls.｜Der Chef trat zurück, die Finanzchefin kündigte ebenfalls.｜執行長下臺，財務長也辭職了。
gleichermaßen｜Adv b｜beide｜同樣程度地、都｜equally｜常放在「A und B」後面。｜Die Regel gilt für Mieter und Eigentümer gleichermaßen.｜這項規定對房客和屋主同樣適用。
geschweige denn｜K b｜und schon gar nicht｜更不用說、遑論｜let alone｜前面一定要有否定的意思。｜Das Geld reicht nicht für die Miete, geschweige denn für einen Urlaub.｜這些錢連房租都不夠，更別說度假了。
unter anderem｜Z a｜zum Beispiel｜其中包括｜among other things｜縮寫 u. a.，只舉幾個，還有別的。｜Betroffen sind unter anderem Hamburg und Bremen.｜受影響的地方包括漢堡和布來梅。
allen voran｜Z b｜vor allem｜尤以…為首｜above all, led by｜後面是最有代表性的那一個。｜Viele Staaten protestierten, allen voran Frankreich.｜許多國家提出抗議，以法國為首。
`,
  },
  {
    id: 'erklaerung',
    title: '說明、限定、總結',
    intro: '把話說得更精確：補細節（und zwar、wobei）、畫範圍（insofern、zumindest）、下結論（letztlich、unterm Strich）。',
    known: 'das heißt、zum Beispiel、vor allem',
    lines: `
und zwar｜Z a｜nämlich｜而且是、具體來說｜namely, … at that｜補上更精確的時間、數量或方式。跟 zwar … aber 沒有關係。｜Der Vertrag endet früher, und zwar schon im März.｜合約會提早結束，而且三月就到期。
beziehungsweise｜K a｜oder｜分別是；或者說｜respectively; or rather｜縮寫 bzw.。一種是「兩個各自對應」，一種是「更精確地說」。｜Die beiden Kinder sind acht beziehungsweise zehn Jahre alt.｜兩個孩子分別是八歲和十歲。
respektive｜K g｜beziehungsweise｜分別是；或者說｜respectively｜等於 beziehungsweise，瑞士用得多。｜Die Tarife steigen um drei respektive fünf Prozent.｜費率分別調漲百分之三和百分之五。
sprich｜Z a｜das heißt｜也就是、說白了｜in other words｜把前面的話講得更直接。｜Der Konzern will schlanker werden, sprich: Stellen streichen.｜集團想要「瘦身」，說白了就是裁員。
wobei｜Sub a｜aber｜其中、不過（補充一點）｜with …, although｜接在主句後面補細節或限制，動詞放最後。口語裡常另起一句、動詞放第二，寫作時不要學。｜Rund 200 Menschen wurden verletzt, wobei die genaue Zahl noch unklar ist.｜約兩百人受傷，不過確切數字還不清楚。
insofern｜Adv b｜—｜就這點來說｜in that respect｜指前面剛說的那一點。｜Die Zahlen sind veraltet. Insofern ist der Vergleich problematisch.｜數據過時了，就這點來說，這個比較有問題。
insofern … als｜2 b｜weil｜之所以…，在於…｜insofar as, in that｜insofern 放主句，als 後面說是哪一點，動詞放最後。｜Die Studie ist insofern wichtig, als sie erstmals alle Länder vergleicht.｜這份研究重要，在於它首度比較了所有國家。
insoweit｜Adv o｜insofern｜在這個範圍內、就此部分｜to that extent｜法律文字：只有這一部分算。｜Die Klage ist insoweit unbegründet.｜訴訟就此部分無理由。
inwiefern｜Sub b｜wie｜在哪方面、怎麼說｜in what way｜間接問句。問「在哪一點上」。｜Unklar ist, inwiefern die neue Regel kleine Betriebe betrifft.｜目前不清楚新規定在哪些方面會影響小企業。
inwieweit｜Sub b｜wie weit｜到什麼程度｜to what extent｜間接問句。問「多少、多大程度」。｜Experten prüfen, inwieweit das Dach beschädigt ist.｜專家正在檢查屋頂受損的程度。
insbesondere｜Z b｜vor allem｜尤其、特別是｜in particular｜書面的 vor allem、besonders。｜Die Mieten steigen, insbesondere in den Großstädten.｜房租上漲，尤其是大城市。
namentlich｜Z b｜vor allem｜具名、指名地；尤其是｜by name; notably｜兩個意思。新聞裡多半是「具名」：Er wollte namentlich nicht genannt werden. 接在主詞前面才是「尤其是」。｜Namentlich kleine Betriebe leiden unter den hohen Kosten.｜尤其是小企業受高成本所苦。
etwa｜Z b *｜zum Beispiel｜例如；大約｜for instance; about｜接名詞多半是「例如」，接數字才是「大約」。在問句裡是「難道」。｜Viele Länder, etwa Spanien, haben die Regeln gelockert.｜許多國家放寬了規定，例如西班牙。
beispielsweise｜Adv b｜zum Beispiel｜例如｜for example｜意思同 zum Beispiel，位置也一樣自由。｜Beispielsweise sind Medikamente dort deutlich günstiger.｜例如那裡的藥品便宜很多。
zumindest｜Adv a｜wenigstens｜至少（這一點可以確定）｜at least｜其他部分不敢說，這一點可以保證。｜Der Brand ist zumindest unter Kontrolle.｜火勢至少已受到控制。
jedenfalls｜Adv a｜—｜總之、反正｜in any case｜前面不確定的先不管，這一點是確定的。｜Warum er ging, ist unklar. Im Amt ist er jedenfalls nicht mehr.｜他為什麼離開並不清楚，總之已經不在職位上了。
ohnehin｜Adv b｜sowieso｜本來就、反正｜anyway, already｜書面的 sowieso。常放在形容詞前面：ohnehin schwach「本來就弱」。｜Die neue Steuer trifft die ohnehin schwache Wirtschaft.｜新稅衝擊本來就疲弱的經濟。
im Übrigen｜Adv b｜übrigens, sonst｜其餘部分；此外｜otherwise; moreover｜Übrigen 要大寫。說完重點之後處理剩下的部分。｜Im Übrigen gilt die bisherige Regelung.｜其餘部分仍適用現行規定。
letztlich=letztendlich,letzten Endes｜Adv b｜am Ende｜說到底、最終｜ultimately｜把所有因素算進去之後的結論，不是單純的時間「最後」。｜Letztlich entscheidet das Parlament über den Vertrag.｜最終由國會決定這項條約。
unterm Strich=im Endeffekt｜Adv a｜am Ende｜算下來、結果是｜the bottom line is｜像算帳一樣：線畫下去，下面就是總數。｜Unterm Strich bleibt den Familien weniger Geld.｜算下來，家庭手上的錢變少了。
alles in allem｜Adv a｜insgesamt｜總的來說｜all in all｜優缺點都講完以後的總評。｜Alles in allem war es ein erfolgreiches Jahr.｜總的來說，這是成功的一年。
kurzum｜Adv b｜kurz gesagt｜總之、一句話｜in short｜後面常接冒號或逗號，把前面整串縮成一句。｜Die Technik versagt, das Geld fehlt. Kurzum: Das Projekt ist gescheitert.｜技術失靈，資金短缺，總之計畫失敗了。
`,
  },
  {
    id: 'vergleich',
    title: '比例、比較',
    intro: '「越…越…」和「好像」都有固定的句型，動詞的位置最容易錯。',
    known: 'als、wie、so … wie',
    lines: `
je … desto=je … umso｜2 a｜—｜越…越…｜the … the｜je 那半句動詞放最後；desto＋比較級後面馬上接動詞。｜Je länger der Streit dauert, desto schwieriger wird eine Einigung.｜爭執拖得越久，達成協議就越難。
umso｜Adv a｜noch｜更加、越發｜all the more｜後面一定接比較級：umso wichtiger、umso mehr。原因在前一句。｜Die Zeit ist knapp, umso wichtiger ist eine gute Planung.｜時間不多，好好規劃就更重要了。
als ob=als wenn｜Sub a｜—｜好像（其實不是）｜as if｜動詞多半用第二虛擬式。只說 als 時動詞緊接在後：als wäre nichts geschehen.｜Er tat so, als ob er nichts gewusst hätte.｜他裝作什麼都不知道。
als dass｜Sub b｜um … zu｜（太…）以致於不能｜too … (for …) to｜前面有 zu＋形容詞。句子寫成肯定，意思卻是否定。｜Das Risiko ist zu groß, als dass man es ignorieren könnte.｜風險大到無法忽視。
gemessen an｜P +Dat b｜im Vergleich zu｜以…來衡量｜measured against｜換一個標準來看數字。｜Gemessen an der Einwohnerzahl ist die Zahl der Ärzte niedrig.｜以人口來衡量，醫師的數量偏低。
`,
  },
  {
    id: 'quelle',
    title: '來源、依據',
    intro: '「根據」分兩種：某人說的（laut、zufolge、nach Angaben），或規定寫的（gemäß、entsprechend）。',
    known: 'nach',
    lines: `
laut｜P +Dat/+Gen a｜nach｜根據、據…說｜according to｜新聞裡多半不加冠詞：laut Polizei。後面是人、機構或文件。跟形容詞 laut「大聲」同一個拼法。｜Laut einem Bericht des Ministeriums fehlen Tausende Lehrer.｜根據部會的一份報告，缺少數千名教師。
zufolge｜N +Dat b｜nach｜根據…（的說法）｜according to｜放在名詞後面：einem Bericht zufolge。跟 infolge「由於」只差兩個字母，意思完全不同。｜Medienberichten zufolge plant der Konzern einen Verkauf.｜據媒體報導，該集團打算出售。
nach Angaben｜P +Gen/von+Dat b｜—｜根據…提供的說法｜according to statements by｜警察、部會、公司說的，記者沒有自己查證。｜Nach Angaben der Polizei wurden zwei Menschen verletzt.｜據警方表示，有兩人受傷。
wonach｜Sub b｜—｜（報導、規定）說…的｜according to which｜接在 Bericht、Meldung、Regel 後面，說出內容。｜Berichte, wonach der Minister zurücktritt, sind falsch.｜關於部長辭職的報導並不屬實。
unter Berufung auf｜P +Akk b｜laut｜援引…（消息來源）｜citing｜記者交代消息從哪裡來。｜Das berichtet die Zeitung unter Berufung auf Regierungskreise.｜該報引述政府人士如此報導。
mit Verweis auf=unter Verweis auf｜P +Akk b｜wegen｜以…為由、指出｜referring to｜拒絕或主張時搬出的理由。｜Der Sprecher lehnte eine Antwort mit Verweis auf laufende Ermittlungen ab.｜發言人以偵查中為由拒絕回答。
gemäß｜PN +Dat o｜nach｜依照（規定、協議）｜in accordance with｜後面是規定，不是某人的說法。永遠接 Dativ，不接 Genitiv。也能放名詞後面：dem Gesetz gemäß。｜Gemäß dem Abkommen ziehen beide Seiten ihre Truppen ab.｜依照協議，雙方撤軍。
entsprechend｜PN +Dat b *｜nach｜按照、跟…相應｜in accordance with, corresponding to｜也是形容詞和副詞「相應的」：eine entsprechende Regelung。｜Die Beiträge werden entsprechend dem Einkommen berechnet.｜保費依收入計算。
auf Grundlage=auf der Grundlage,auf Basis,auf der Basis｜P +Gen/von+Dat b｜nach｜以…為基礎｜on the basis of｜後面是資料、法律或協議，在這個基礎上做出決定。｜Das Gericht entschied auf Grundlage neuer Gutachten.｜法院根據新的鑑定報告作出判決。
im Einklang mit｜P +Dat b｜—｜與…一致、符合｜in line with｜Einklang 是「合音」：兩邊不衝突。｜Das Vorgehen steht im Einklang mit dem Völkerrecht.｜這項作法符合國際法。
im Namen｜P +Gen/von+Dat a｜für｜代表…、以…的名義｜on behalf of, in the name of｜代替別人說話或行動。｜Sie dankte im Namen aller Betroffenen.｜她代表所有當事人致謝。
im Auftrag｜P +Gen/von+Dat a｜für｜受…委託｜on behalf of, commissioned by｜有人付錢或下命令，讓別人去做。｜Die Studie entstand im Auftrag der Bundesregierung.｜這份研究由聯邦政府委託進行。
seitens=vonseiten,von Seiten｜P +Gen b｜von｜來自…方面｜on the part of｜說明批評、要求或支持來自哪一方。｜Seitens der Opposition gab es scharfe Kritik.｜反對黨方面提出強烈批評。
qua｜P +名詞（不加冠詞） g｜durch, als｜憑著、以…的身分｜by virtue of, as｜學術文和社論用字：qua Amt、qua Gesetz。｜Die Bürgermeisterin ist qua Amt Mitglied des Aufsichtsrats.｜市長依職位就是監事會成員。
`,
  },
  {
    id: 'bezug',
    title: '關於、著眼於',
    intro: '回顧「關於某件事」用 bezüglich、hinsichtlich；往前看「考慮到將來」用 im Hinblick auf、mit Blick auf。',
    known: 'über、zu、für',
    lines: `
hinsichtlich｜P +Gen b｜bei, zu｜就…方面、關於｜with regard to｜從某個面向來看：Kosten、Sicherheit、Qualität。｜Hinsichtlich der Kosten gibt es noch offene Fragen.｜關於費用方面，還有些問題沒有解決。
bezüglich｜P +Gen o｜zu, wegen｜關於｜regarding, concerning｜正式信件的開場白：Bezüglich Ihrer Anfrage …。針對某一件事。｜Bezüglich Ihrer Anfrage teilen wir Ihnen Folgendes mit.｜關於您的詢問，我們答覆如下。
in Bezug auf｜P +Akk a｜bei, zu｜關於、在…方面｜with regard to, in relation to｜三個裡面最通用，說話也能用。Bezug 要大寫。｜In Bezug auf den Datenschutz gelten strenge Regeln.｜在資料保護方面有嚴格的規定。
diesbezüglich｜Adv o｜dazu｜關於這一點｜in this regard｜指前面剛提到的事。也當形容詞：diesbezügliche Fragen。｜Diesbezüglich liegen der Polizei keine Hinweise vor.｜關於這一點，警方沒有接獲線索。
hierzu=hierbei,hierfür｜Adv b｜dazu｜關於這點、為此｜on this, for this｜hier- 是 da- 的書面版：hierzu＝dazu、hierbei＝dabei、hierfür＝dafür。｜Hierzu äußerte sich das Ministerium nicht.｜對此部會沒有表示意見。
mit Blick auf｜P +Akk b｜wegen, zu｜著眼於、談到｜with a view to, regarding｜新聞超常見。可以是「考慮到將來」，也可以只是「談到」。｜Mit Blick auf den Winter füllt das Land seine Gasspeicher.｜著眼於冬天，該國正在填滿儲氣設施。
im Hinblick auf｜P +Akk b｜wegen, für｜著眼於、考慮到｜with a view to, in view of｜比 mit Blick auf 正式，後面多半是將來的事或目標。｜Im Hinblick auf die Wahl vermeidet die Partei jeden Streit.｜著眼於選舉，該黨避免任何內鬥。
im Zusammenhang mit｜P +Dat b｜wegen, bei｜與…有關｜in connection with｜警察新聞常見：有關聯，但還沒說是原因。｜Im Zusammenhang mit dem Anschlag wurden zwei Männer festgenommen.｜兩名男子因涉及這起攻擊案被捕。
gegenüber｜PN +Dat a｜zu｜對（某人）；跟…相比；在…對面｜towards, to; compared with; opposite｜三個用法。代名詞一定放前面：mir gegenüber。新聞裡 gegenüber dem Vorjahr 是「跟前一年相比」。｜Gegenüber dem Sender bestätigte die Ministerin ihre Pläne.｜部長向該電視臺證實了她的計畫。｜Gegenüber dem Vorjahr sank der Umsatz um zehn Prozent.｜跟前一年相比，營業額減少了百分之十。
was … betrifft=was … angeht｜2 a｜zu｜至於…｜as far as … is concerned｜was＋名詞（第四格）＋betrifft，後面的主句從動詞開始，前面也可以加 so。｜Was die Kosten betrifft, gibt es keine neuen Zahlen.｜至於費用，沒有新的數字。
rund um｜P +Akk a｜über｜圍繞著…的（一切）｜around, surrounding｜一件事加上所有相關的事。｜Die Affäre rund um den Konzern weitet sich aus.｜圍繞該集團的醜聞越演越烈。
betreffend｜PN +Akk o｜über｜關於、涉及｜concerning｜公文用語，多半放在名詞後面：den Vertrag betreffend。｜Fragen den Vertrag betreffend richten Sie bitte an die Kanzlei.｜關於合約的問題，請洽事務所。
`,
  },
  {
    id: 'ort',
    title: '位置、範圍',
    intro: '這些都是介系詞，後面多半接 Genitiv。不只講地方，也講抽象的範圍：jenseits der Vorstellungskraft「超出想像」。',
    known: 'in、neben、hinter、über、unter',
    lines: `
jenseits｜P +Gen/von+Dat b｜hinter｜在…的另一邊；超出…之外｜beyond, on the other side of｜jen- 是「那」：界線的那一邊。界線可以是邊界、山、河，也可以是抽象的範圍。是介系詞，後面接名詞，不能連接兩個句子。｜Jenseits der Grenze warten Tausende auf Hilfe.｜邊界另一側有數千人等待援助。｜Die Preise liegen längst jenseits der Millionengrenze.｜價格早已超過百萬大關。
diesseits｜P +Gen/von+Dat b｜auf dieser Seite von｜在…的這一邊｜on this side of｜dies- 是「這」：跟 jenseits 相反，界線靠我們的這一邊。｜Diesseits des Flusses blieb alles ruhig.｜河的這一邊一切平靜。
innerhalb｜P +Gen/von+Dat a｜in｜在…之內（空間、時間、組織）｜within, inside｜後面是沒有冠詞的複數時用 von：innerhalb von drei Tagen。｜Innerhalb der Partei wächst der Widerstand.｜黨內的反對聲浪越來越大。｜Innerhalb eines Jahres hat sich der Preis verdoppelt.｜一年內價格漲了一倍。
außerhalb｜P +Gen/von+Dat a｜nicht in｜在…之外｜outside｜只說「不在裡面」，沒有說在哪一邊。｜Außerhalb der Stadt gilt das Verbot nicht.｜這項禁令不適用於市區以外。
oberhalb｜P +Gen/von+Dat b｜über｜在…上方；高於｜above｜比 über 精確：從這條線往上。｜Oberhalb der Baumgrenze liegt noch Schnee.｜林木線以上還有積雪。
unterhalb｜P +Gen/von+Dat b｜unter｜在…下方；低於｜below｜也用在數值和層級：unterhalb der Schwelle。｜Die Temperaturen bleiben unterhalb des Gefrierpunkts.｜氣溫維持在冰點以下。
abseits｜P +Gen/von+Dat b｜weg von｜遠離…、在…之外｜away from, off｜離開熱鬧的地方，偏在一旁：abseits der Hauptstraße。足球的 das Abseits 是「越位」。｜Abseits der Kameras gaben sich beide versöhnlich.｜離開鏡頭後，兩人的態度都和緩了。
fernab｜P +Gen/von+Dat g｜weit weg von｜遠離…｜far from｜比 abseits 更遠，帶一點文學味。｜Fernab der Front wirkt die Stadt fast normal.｜遠離前線，這座城市看起來幾乎跟平常一樣。
unweit｜P +Gen/von+Dat b｜in der Nähe von｜離…不遠｜not far from｜新聞交代地點。｜Unweit des Bahnhofs entsteht ein neues Stadtviertel.｜車站附近正在興建一個新社區。
nahe｜P +Dat b *｜in der Nähe von｜在…附近｜near｜接 Dativ，不是 Genitiv。常接地名：nahe Berlin。｜Nahe der Hauptstadt ist ein Kleinflugzeug abgestürzt.｜首都附近有一架小飛機墜毀。
inmitten｜P +Gen/von+Dat b｜mitten in｜在…之中、正值｜in the midst of｜地方和情況都能用：inmitten der Krise。｜Inmitten der Krise trat der Finanzminister zurück.｜正值危機之際，財政部長辭職了。
entlang｜PN +Gen/+Dat b｜an … vorbei｜沿著｜along｜放前面接 Genitiv 或 Dativ；放名詞後面接 Akkusativ：den Fluss entlang。｜Entlang der Strecke stehen neue Windräder.｜沿線立起了新的風力發電機。
über … hinaus｜U +Akk b｜—｜超出…、持續到…之後｜beyond｜時間、範圍或人數超過原本的界線。｜Das Projekt wird über das Jahr hinaus verlängert.｜計畫將延長到今年以後。
über … hinweg｜U +Akk b｜—｜跨越…；橫跨（一段時間）｜across; over (a period of)｜跨過分界：über alle Grenzen hinweg；或整段時間：über Jahre hinweg。｜Über alle Parteigrenzen hinweg gab es Zustimmung.｜跨越黨派，各方一致贊成。
bis hin zu｜P +Dat a｜bis zu｜甚至到…｜up to and including｜列舉一串，說到最極端的那一個。｜Die Strafen reichen von Geldbußen bis hin zu Haft.｜處罰從罰鍰到監禁都有。
gen｜P +Akk g｜nach｜往、朝（方向）｜towards｜只接方向和少數固定說法，不加冠詞：gen Süden、gen Himmel。｜Die Truppen ziehen gen Westen.｜部隊往西移動。
`,
  },
  {
    id: 'ersatz',
    title: '代替、包含、排除',
    intro: '價格、名單和合約裡的加加減減：含（einschließlich）、不含（exklusive）、加上（zuzüglich）、扣掉（abzüglich）、除了（abgesehen von）。',
    known: 'mit、ohne、außer、statt',
    lines: `
statt=anstatt｜P +Gen a｜—｜而不是、代替｜instead of｜接名詞；也能接 zu 不定式，見下面。跟 stattdessen 差在：stattdessen 是副詞，自成一句。｜Statt eines Neubaus plant die Stadt eine Sanierung.｜市府不蓋新的，而是打算整修。
statt … zu=anstatt … zu｜2 a｜—｜不…反而｜instead of (doing)｜兩個動作是同一個人做的。zu＋動詞放在這半句的最後。｜Statt zu verhandeln, drohen beide Seiten mit neuen Zöllen.｜雙方不談判，反而以新關稅相互威脅。
anstelle=an Stelle｜P +Gen/von+Dat b｜statt｜代替（某人的位子）｜in place of｜an＋Stelle「在…的位置上」：換人、換零件時最貼切。｜Anstelle des erkrankten Ministers reist seine Stellvertreterin.｜部長生病，由副手代為前往。
im Gegenzug｜Adv b｜dafür｜作為交換、相對地｜in return｜我給你這個，你給我那個。外交和貿易新聞常見。｜Das Land öffnet seinen Markt. Im Gegenzug fallen die Zölle weg.｜該國開放市場，作為交換，關稅取消。
neben｜P +Dat a *｜außer｜除了…還有；在…旁邊｜besides, in addition to; next to｜新聞裡的 neben 常常不是「旁邊」，而是「除了」，後面會有 auch。｜Neben Deutschland beteiligen sich auch zehn andere Länder.｜除了德國，還有十個國家參加。
abgesehen von｜P +Dat a｜außer｜除了…之外、撇開…不談｜apart from｜先把例外放一邊，其他都一樣。接句子說 abgesehen davon, dass …｜Abgesehen von kleineren Zwischenfällen blieb die Demonstration friedlich.｜除了一些小衝突，示威過程平和。
mit Ausnahme｜P +Gen/von+Dat b｜außer｜除了…（例外）｜with the exception of｜書面的 außer，規定和公告常見。｜Mit Ausnahme der Apotheken bleiben alle Geschäfte geschlossen.｜除了藥局，所有商店都不營業。
einschließlich｜P +Gen b｜mit｜包括、含｜including｜沒有冠詞的單數名詞不變化：einschließlich Frühstück。｜Die Miete beträgt 900 Euro einschließlich aller Nebenkosten.｜房租九百歐元，含所有附加費用。
inklusive｜P +Gen a｜mit｜含｜inclusive of｜價目表用字，縮寫 inkl.。｜Die Reise kostet 500 Euro inklusive aller Mahlzeiten.｜這趟旅行五百歐元，含所有餐點。
exklusive｜P +Gen b *｜ohne｜不含｜exclusive of｜inklusive 的相反。形容詞 exklusiv 則是「獨家、高級」。｜Der Preis beträgt 80 Euro exklusive Versandkosten.｜價格八十歐元，不含運費。
zuzüglich｜P +Gen o｜plus｜外加｜plus｜帳單和租約：另外還要付。縮寫 zzgl.。｜Das Zimmer kostet 100 Euro zuzüglich Mehrwertsteuer.｜房間一百歐元，營業稅另計。
abzüglich｜P +Gen o｜minus｜扣除｜less, minus｜zuzüglich 的相反。｜Die Kaution wird abzüglich der Reparaturkosten zurückgezahlt.｜押金扣除修理費後退還。
samt=mitsamt｜P +Dat a｜mit｜連同…一起｜together with｜整套帶走。大寫的 der Samt 是「天鵝絨」。｜Das Haus wurde samt Garten verkauft.｜房子連同花園一起賣掉了。
nebst｜P +Dat g｜mit｜以及、連同｜together with｜老派的 samt，看懂就好。｜Zu verkaufen ist ein Bauernhof nebst Scheune.｜農舍出售，附穀倉。
wider｜P +Akk g｜gegen｜違反、出乎｜against, contrary to｜只剩固定說法：wider Erwarten「出乎意料」、wider Willen「不情願地」。跟 wieder「又」差一個 e。｜Wider Erwarten stimmte die Mehrheit zu.｜出乎意料，多數人同意了。
`,
  },
];

const idOf = (text: string) =>
  text.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');

function parse(line: string, group: string): Connector {
  const f = line.split('｜');
  if (f.length !== 8 && f.length !== 10) throw new Error(`connectors/${group}: expected 8 or 10 fields: ${line}`);
  const [name, type, plain, gloss, en, use, ...ex] = f;
  const [text, also] = name.split('=');
  const m = /^(K|Adv|Sub|2|Z|P|N|PN|U)(?: (\+\S+))? ([abog])( \*)?$/.exec(type);
  if (!m) throw new Error(`connectors/${group}: bad type "${type}": ${text}`);
  const [, kind, gov, register, uncounted] = m;
  return {
    id: idOf(text), group, text, also: also?.split(',') ?? [], kind: kind as ConnectorKind, ...(gov ? { gov } : {}), register: register as ConnectorRegister,
    ...(plain === '—' ? {} : { plain }), gloss, en, use,
    examples: ex.flatMap((de, i) => (i % 2 ? [] : [{ de, zh: ex[i + 1] }])),
    ...(uncounted ? {} : { news: CONNECTOR_NEWS[text] ?? 0 }),
  };
}

export const CONNECTORS: Connector[] = CONNECTOR_GROUPS.flatMap((g) => g.lines.trim().split('\n').map((l) => parse(l, g.id)));

/** +Gen/von+Dat → ＋Genitiv／von＋Dativ */
export const caseLabel = (gov: string) =>
  gov.split('/').map((g) => g.replace(/^(\p{L}*)\+/u, '$1＋').replace('Gen', 'Genitiv').replace('Dat', 'Dativ').replace('Akk', 'Akkusativ')).join(' 或 ');

/** 介系詞＋Genitiv, 副詞 */
export const kindLabel = (c: Connector) => `${KINDS[c.kind].label}${c.gov ? caseLabel(c.gov) : ''}`;

export const connectorEntry = (c: Connector): WordEntry => ({ text: c.text, gloss: c.gov ? `${c.gloss}｜${c.gov}` : c.gloss, en: c.en });

const bySpelling = new Map<string, Connector>();
/** Halves that say on their own which pair they belong to; aber, auch and the like do not. */
const HALVES = ['einerseits', 'andererseits', 'zwar', 'sowohl', 'weder', 'desto', 'teils'];
/** Lowercase, without punctuation and …: unter der bedingung dass. */
export const connectorKey = (s: string) => (s.toLowerCase().match(/\p{L}+/gu) ?? []).join(' ');
for (const c of CONNECTORS) for (const s of [c.text, ...c.also]) if (!bySpelling.has(connectorKey(s))) bySpelling.set(connectorKey(s), c);
for (const h of HALVES) if (!bySpelling.has(h)) bySpelling.set(h, CONNECTORS.find((c) => c.text.split(' ').includes(h))!);

/** Also nouns, which then have a capital: der Dank, der Samt, die Kraft, der Laut. */
const NOUNS = new Set(['Dank', 'Samt', 'Kraft', 'Laut', 'Ehe']);

/** By any of its spellings: mit Hilfe, weswegen, einerseits. */
export const connectorOf = (typed: string): Connector | undefined =>
  (NOUNS.has(typed.trim()) ? undefined : bySpelling.get(connectorKey(typed)));

/** von is also vom, zu zum and zur, an am. */
const bend = (w: string) => ({ von: 'vo[nm]', zu: 'zu[mr]?', an: 'a[nm]' })[w] ?? w;

/** The connector as it stands in a sentence, for two halves the first: Im Vergleich zum. */
export function formOfConnector(c: Connector, sentence: string): string | undefined {
  for (const s of [c.text, ...c.also]) {
    const words = s.split(' … ')[0].replace(/,/g, '').split(' ');
    const m = new RegExp(`(?<!\\p{L})${words.map(bend).join(',? ')}(?!\\p{L})`, 'iu').exec(sentence);
    if (m) return m[0];
  }
  // Er stimmte unter der Bedingung zu, dass …
  const head = c.text.split(',')[0];
  const at = sentence.toLowerCase().indexOf(head.toLowerCase());
  return at < 0 ? undefined : sentence.slice(at, at + head.length);
}
