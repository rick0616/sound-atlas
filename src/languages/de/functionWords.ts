/**
 * Articles, pronouns, auxiliaries, contractions and small words as they stand in
 * a sentence. The dictionary has them under other words that look the same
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
was | | 什麼；…的事 | what; which
dieser diese dieses diesen diesem | dieser | 這個 | this
jener jene jenes jenen jenem | jener | 那個 | that
jeder jede jedes jeden jedem | jeder | 每個 | every, each
welcher welche welches welchen welchem | welcher | 哪個 | which
solcher solche solches solchen solchem solch | solcher | 這樣的 | such
alle allen aller allem | alle | 所有的、全部 | all
ist sind war waren bin bist seid gewesen sei seien wäre wären | sein | 是；助動詞（完成式） | to be; to have (perfect)
hat haben habe hast habt hatte hatten gehabt hätte hätten | haben | 有；助動詞（完成式） | to have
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
bitte | | 請；不客氣 | please
mehr | | 更多、更；nicht mehr 不再 | more
mehrere mehreren mehrerer | mehrere | 好幾個 | several
weitere weiteren weiterer weiteres weiterem | weiter | 其他的、更多的 | further, more
`;

const byForm = new Map<string, WordEntry>();
for (const line of TABLE.trim().split('\n')) {
  const [forms, lemma, gloss, en] = line.split('|').map((x) => x.trim());
  // `say` even when it is the same: sein here is no form of the verb.
  for (const form of forms.split(' ')) byForm.set(form, { text: lemma || form, say: lemma || form, gloss, en });
}

/** `first`: the word begins its sentence, so that its capital says nothing. */
export const functionWord = (form: string, first: boolean): WordEntry | undefined =>
  byForm.get(form) ?? (first ? byForm.get(form.charAt(0).toLowerCase() + form.slice(1)) : undefined);
