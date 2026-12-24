/** German for 填空 (core/quiz.ts): typing without umlauts, articles, and a noun's gender and plural. */
import type { NounForms, QuizLang, QuizWord } from '../../core/types';
import { formIn, pick } from './breakdown';
import { germanCard } from './cards';
import { deDictNow, entriesOf, lemmasFor, loadDeDict, type DeDict } from './dict';
import { splitCompound } from './gender';
import { afterArticle, ARTICLE, pluralOf } from './lexicon';

/** The list entry a card is for. */
function entryOf(c: QuizWord) {
  const id = germanCard({ text: c.lemma, gloss: c.meaning, say: c.say, sense: c.sense })?.id;
  return id && !id.startsWith('P:') ? pick('', id) : undefined;
}

const nouns = (d: DeDict, lemma: string) => entriesOf(d, lemma).filter((e) => e.pos === '名詞' && e.genders.some((g) => g !== 'pl'));

function nounForms(c: QuizWord): NounForms | undefined {
  const said = /^(der|die|das) \S+$/.exec(c.say ?? '')?.[1];
  if (c.pos ? !c.pos.includes('名詞') : !said && !/^\p{Lu}\S*$/u.test(c.lemma)) return undefined;
  const d = deDictNow();
  const w = entryOf(c)?.w;
  if (w?.pos === 'N' && w.gender) {
    // The dictionary may know a plural the list leaves out: die Zukünfte.
    const more = d ? nouns(d, w.text).filter((e) => e.genders.includes(w.gender!)).flatMap((e) => e.plural).map((p) => (p === '-' ? '' : p)) : [];
    return { text: afterArticle(w), articles: [ARTICLE[w.gender]], plurals: [...new Set([pluralOf(w) ?? '', ...more])] };
  }
  if (!d) return undefined;
  const own = nouns(d, c.lemma);
  // A compound the dictionary lacks goes by its last word: das Spielbrett, die Spielbretter.
  const cut = own.length ? null : splitCompound(d, c.lemma);
  const list = cut ? nouns(d, cut.head) : own;
  const join = (p: string) => (cut ? c.lemma.slice(0, -cut.head.length) + p.toLowerCase() : p);
  const forms = list.flatMap((e) => e.genders.filter((g) => g !== 'pl').map((g) => ({ article: ARTICLE[g], plurals: e.plural.map((p) => (p === '-' ? '' : join(p))) })));
  // The article on the card says which: der Leiter, die Leiter.
  const meant = forms.some((f) => f.article === said) ? forms.filter((f) => f.article === said) : forms;
  const plurals = [...new Set(meant.flatMap((f) => f.plurals))];
  return meant.length && plurals.length ? { text: c.lemma, articles: [...new Set(meant.map((f) => f.article))], plurals } : undefined;
}

/** The form in a sentence of a word only the dictionary knows: stelle … durch for durchstellen, brachte for aus dem Konzept bringen. */
function dictForm(d: DeDict, lemma: string, tokens: string[]): string | undefined {
  const verb = lemma.split(' ').pop()!;
  const whole = tokens.find((t) => lemmasFor(d, t)[0] === verb) ?? tokens.find((t) => lemmasFor(d, t).includes(verb));
  if (whole) return whole;
  const prefix = entriesOf(d, verb).find((e) => e.separable)?.verb?.present.split(' ')[1];
  const at = prefix ? tokens.lastIndexOf(prefix) : -1;
  return at < 0 ? undefined : tokens.slice(0, at).find((t) => lemmasFor(d, t).includes(verb.slice(prefix!.length)));
}

/** Lemmas a word can be a form of, itself among them; none for a word the dictionary does not have. */
function lemmasOf(d: DeDict, word: string): string[] {
  const low = word.toLowerCase();
  return [word, low, low.charAt(0).toUpperCase() + low.slice(1)].flatMap((w) => [...(d.byLemma.has(w) ? [w] : []), ...(d.forms.get(w) ?? [])]);
}

/** Two words that begin alike: Schachspiel – Schachspiele, not Schach – Schachspiel. */
const alike = (lemma: string, token: string) => {
  const stem = lemma.toLowerCase().replace(/e?n$/, '');
  return stem.length >= 4 && token.toLowerCase().startsWith(stem) && token.length <= lemma.length + 3;
};

export const quizGerman: QuizLang = {
  keys: ['ä', 'ö', 'ü', 'ß'],
  plain: (s) => s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss'),
  lead: /^(?:der|die|das|den|dem|ein|eine|einen|einem|einer|sich)\s+/i,
  hint: (meaning) => meaning.split('｜').filter((p) => !/^(?:複數|無複數|ein) ?/.test(p)).join('｜').replace(/（[^）]*複數[^）]*）/g, ''),
  formIn: (c, sentence) => {
    const e = entryOf(c);
    const listed = e && formIn(e, sentence);
    if (listed) return listed;
    const d = deDictNow();
    const tokens = sentence.match(/\p{L}+/gu) ?? [];
    return (d && dictForm(d, c.lemma, tokens)) ?? tokens.find((t) => alike(c.lemma, t));
  },
  sameWord: (typed, answer) => {
    const d = deDictNow();
    const known = d ? lemmasOf(d, typed) : [];
    return known.length ? lemmasOf(d!, answer).some((l) => known.includes(l)) : undefined;
  },
  noun: nounForms,
  load: loadDeDict,
};
