/**
 * Articles, pronouns, auxiliaries, contractions, modal particles and small words
 * as they stand in a sentence, and what speech shortens (haste, aufm). The dictionary has them under other words that look the same
 * (eine: einen 統一, will: wollen 羊毛的) or explains them by their grammar.
 *
 * One word a line: its forms, its dictionary form unless each is shown as it is, Chinese, English.
 */
import type { WordEntry } from '../../core/types';

const TABLE = `
der die das den dem des | | 定冠詞（der／die／das）；也當關係代名詞「…的那個」 | the; that, which
denen | | 那些（人、東西），第三格；關係代名詞 | (to) them; whom, which
dessen deren | | …的（關係代名詞第二格） | whose, of which
ein eine einen einem einer eines | ein | 一個（不定冠詞） | a, an; one
kein keine keinen keinem keiner keines | kein | 沒有、不是（否定名詞） | no, not a
mein meine meinen meinem meiner meines | mein | 我的 | my
dein deine deinen deinem deiner deines | dein | 你的 | your
unser unsere unseren unserem unserer unseres unsre unsren | unser | 我們的 | our
euer eure euren eurem eurer eures | euer | 你們的 | your (plural)
sein | | 他的、它的；動詞「是」 | his, its; to be
seine seinen seinem seiner seines | sein | 他的、它的 | his, its
ihr | | 她的、他們的；你們；她（第三格） | her, their; you (plural)
ihre ihren ihrem ihrer ihres | ihr | 她的、他們的 | her, their
Ihr Ihre Ihren Ihrem Ihrer Ihres | Ihr | 您的（在句首也可能是「她的、他們的」） | your (formal)
ich | | 我 | I
mich | | 我（第四格） | me
mir | | 我（第三格） | (to) me
du | | 你 | you
dich | | 你（第四格） | you
dir | | 你（第三格） | (to) you
er | | 他、它 | he, it
ihn | | 他、它（第四格） | him, it
ihm | | 他、它（第三格） | (to) him, it
sie | | 她；他們、它們 | she; they, them
Sie | | 您（在句首也可能是「她、他們」） | you (formal)
es | | 它；形式上的主詞或受詞 | it
wir | | 我們 | we
uns | | 我們（第三、四格） | us
euch | | 你們（第三、四格） | you (plural)
ihnen | | 他們（第三格） | (to) them
Ihnen | | 您（第三格） | (to) you (formal)
sich | | 自己；互相（反身代名詞） | oneself; each other
man | | 人們、大家（泛指） | one, people
wer | | 誰 | who
wen | | 誰（第四格） | whom
wem | | 誰（第三格） | (to) whom
wessen | | 誰的 | whose
was | | 什麼；…的事；口語不在句首時多半是 etwas：某件事、一點東西 | what; which; something
dieser diese dieses diesen diesem | dieser | 這個 | this
jener jene jenes jenen jenem | jener | 那個 | that
jeder jede jedes jeden jedem | jeder | 每個 | every, each
welcher welche welches welchen welchem | welcher | 哪個 | which
solcher solche solches solchen solchem solch | solcher | 這樣的 | such
alle allen aller allem | alle | 所有的、全部 | all
ist is sind sin war waren bin bist seid gewesen sei seien wäre wären | sein | 是；助動詞（完成式） | to be; to have (perfect)
hat haben ham habe hab hast habt hatte hatten gehabt hätte hätten | haben | 有；助動詞（完成式） | to have
werden wird wirst werdet werde wurde wurden worden geworden würde würden | werden | 變成；助動詞：將要、會（未來）；被（被動） | to become; will; to be (passive)
will willst wollen wollt wollte wollten wolltest gewollt | wollen | 想要、打算 | to want to
möchte möchten möchtest möchtet | möchten | 想要（客氣） | would like to
im | | in＋dem：在…裡、在…期間 | in the
ins | | in＋das：進…裡 | into the
am | | an＋dem：在…（日期、邊上）；最…（am＋最高級） | on the, at the
ans | | an＋das：到…邊上 | to the
zum | | zu＋dem：到…去；作為、為了 | to the, for the
zur | | zu＋der：到…去；作為、為了 | to the, for the
vom | | von＋dem：從…；…的 | from the, of the
beim | | bei＋dem：在…那裡；在做…時 | at the, while
aufs | | auf＋das：到…上 | onto the
fürs | | für＋das：為了… | for the
ums | | um＋das：圍繞…、關於… | around the
übers | | über＋das：關於…、越過… | about the, over the
durchs | | durch＋das：穿過… | through the
als | | 作為；比（比較級後）；當…時（過去） | as; than; when
ab | | 從…起 | from … on
ob | | 是否 | whether, if
dass | | 引導子句，不用翻 | that
da | | 那裡；因為 | there; because
während | | 當…的時候、在…期間；對比兩邊：而 | while, during; whereas
bitte | | 請；不客氣 | please
mehr | | 更多、更；nicht mehr 不再 | more
ja | | 是；句子中間是語氣詞：…耶（驚訝）、你也知道 | yes; (surprise, or: as you know)
doch | | 語氣詞：…嘛、明明就…；反駁否定句：有啦、才不；可是 | after all, do …!; yes, I do; but
mal | | 語氣詞：一下（讓請求變輕）；某個時候、曾經（＝einmal） | just, for a moment; once, sometime
halt | | 語氣詞：就是這樣、沒辦法；也可能是 halten 的命令：停、拿好 | just, simply; stop, hold
eben | | 剛才；語氣詞：就是這樣；Eben! 就是說啊 | just now; just, simply; exactly
eh | | 反正、本來就（＝sowieso） | anyway
denn | | 問句裡是語氣詞：…呀、到底；兩句之間：因為 | (in questions) then; because
schon | | 已經；語氣詞：是…啦、會…的（安慰） | already; all right, surely
wohl | | 大概、應該是；舒服 | probably; well
bloß | | 只；語氣詞：到底（問句）、千萬（警告） | only; on earth; whatever you do
nur | | 只；語氣詞：到底（問句）、千萬（警告） | only; on earth; whatever you do
muss musst müssen müsst | müssen | 必須、一定要 | to have to, must
lass | lassen | 讓…（做）；Lass das! 別這樣 | to let; to leave
weiß weißt | wissen | 知道；形容詞 weiß 是「白的」 | to know; white
ne | | 對吧？（放句尾，北部、西部） | right?
jein | | 是，也不是（ja＋nein） | yes and no
na | | 嘿、怎麼樣；na ja 還好啦、嗯… | well, hey
tja | | 唉、沒辦法、怎麼辦呢 | oh well
hä | | 蛤？（沒聽懂，很隨便） | huh?
joa | | 嗯、還可以啦 | yeah, sort of
ähm | | 呃（在想） | um
hey | | 嘿 | hey
drin | | 在裡面；nicht drin 沒辦法、不可能 | in it, inside; possible
drauf | | 在上面（＝darauf）；gut drauf 心情好 | on it
drüber | | 在上面、關於這個（＝darüber） | over it, about it
rein | | 進來、進去（＝herein、hinein）；形容詞：純的 | in, into; pure
raus | | 出來、出去（＝heraus、hinaus） | out
runter | | 下來、下去（＝herunter、hinunter） | down
rauf | | 上來、上去（＝herauf、hinauf） | up
rum | | 四處；圍著（＝herum） | around
rüber | | 過來、過去（＝herüber、hinüber） | over, across
mehrere mehreren mehrerer | mehrere | 好幾個 | several
weitere weiteren weiterer weiteres weiterem | weiter | 其他的、更多的 | further, more
Prio | | 優先順序（die Priorität 的縮短）；keine Prio 不急 | priority
Lead | | （專案的）負責人、主導 | lead
alignen | | 對過、協調一致（辦公室用語） | to align
forwarden forwarde | forwarden | 轉寄（辦公室用語，德文是 weiterleiten） | to forward
asap | | 越快越好 | as soon as possible
Casual | | 休閒的；Casual Friday 便服星期五 | casual
Friday | | 英文的星期五；Casual Friday 便服星期五 | Friday
`;

/** Words that everyday speech has shortened or run together: heard as one, written in full as another. */
const SHORT = `
haste | hast du | 你有（問句） | have you, do you have
kannste | kannst du | 你可以（問句） | can you
biste | bist du | 你是、你在（問句） | are you
weißte | weißt du | 你知道（嗎） | do you know
willste | willst du | 你想要（問句） | do you want
siehste | siehst du | 你看（吧）、你有看到 | (you) see
meinste | meinst du | 你覺得、你是說（問句） | do you think
gibt's | gibt es | 有、存在（es gibt） | there is, is there
geht's | geht es | 行得通、過得（如何） | it goes, it works
hab's | habe es | （我）有它、好了 | have it
haben's | haben es | （他們、我們）有它；也可能是「已經…了」的助動詞 | have it
hat's | hat es | 它有 | it has, has it
ist's isses | ist es | 它是 | it is, is it
war's | war es | 它是（過去）；Das war's. 就這樣 | it was, was it
wär's | wäre es | 那就…（假設） | it would be
wenn's | wenn es | 如果它、當它 | if it, when it
reicht's | reicht es | 夠了；Mir reicht's. 我受夠了 | it is enough
mach's | mach es | 做吧；Mach's gut! 保重、再見 | do it; take care
hamwa | haben wir | 我們有（柏林、魯爾區） | have we, we have
'n | ein | 一個（ein，也可能是 einen 或 denn 縮短） | a, an
'ne | eine | 一個 | a, an
'nen | einen | 一個（第四格） | a, an
'nem | einem | 一個（第三格） | (to) a
'ner | einer | 一個（陰性第三格） | (to) a
so'n | so ein | 這樣的一個 | such a
so'ne | so eine | 這樣的一個 | such a
für'n | für ein | 為了一個；was für'n＝was für ein 什麼樣的 | for a; what kind of
fürn | für den | 為了、給 | for the
aufm | auf dem | 在…上 | on the
aufn | auf den | 到…上 | onto the
ausm | aus dem | 從…裡出來 | out of the
mitm | mit dem | 和、用、搭（交通工具） | with the, by
nachm | nach dem | 在…之後 | after the
vorm | vor dem | 在…前面 | in front of the
hinterm | hinter dem | 在…後面 | behind the
unterm | unter dem | 在…下面 | under the
überm | über dem | 在…上方 | above the
nich | nicht | 不、沒有 | not
nix | nichts | 什麼都沒有 | nothing
jetz | jetzt | 現在 | now
un | und | 和 | and
ma | mal | 一下 | just, for a moment
nomma | noch mal | 再一次 | again
ick | ich | 我（柏林） | I
irgendwas | irgendetwas | 隨便什麼、某件事 | something, anything
`;

const byForm = new Map<string, WordEntry>();
for (const line of (TABLE.trim() + SHORT.trimEnd()).split('\n')) {
  const [forms, lemma, gloss, en] = line.split('|').map((x) => x.trim());
  // `say` even when it is the same: sein here is no form of the verb.
  for (const form of forms.split(' ')) byForm.set(form, { text: lemma || form, say: lemma || form, gloss, en });
}

/** `first`: the word begins its sentence, so that its capital says nothing. */
export const functionWord = (form: string, first: boolean): WordEntry | undefined =>
  byForm.get(form) ?? (first ? byForm.get(form.charAt(0).toLowerCase() + form.slice(1)) : undefined);

const short = new Set(SHORT.trim().split('\n').flatMap((l) => l.split('|')[0].trim().split(' ')));

/** haste, aufm, 'ne: what is meant, written in full. Also from two words in full, which have no page of their own: hast du. */
export const shortForm = (typed: string): { form: string; full: WordEntry } | undefined => {
  const form = typed.trim().toLowerCase().replace(/’/g, "'").replace(/[.,!?]+$/, '');
  const said = short.has(form) ? form : /\s/.test(form) ? [...short].find((s) => byForm.get(s)!.text === form) : undefined;
  return said ? { form: said, full: byForm.get(said)! } : undefined;
};
