/**
 * 填空: answering a card by typing instead of turning it over. A card can be
 * asked for the word missing in its sentence, for the word a meaning belongs
 * to, or for a noun's gender and plural; which one changes from review to
 * review. The answer only suggests a grade: the learner still gives it.
 */
import { cardEnglish, cardFront, cardInfo, cardSentence, type Card } from './cards';
import type { Grade } from './srs';
import type { LanguageModule, NounForms } from './types';

export type QuizKind = 'cloze' | 'recall' | 'noun';

export const QUIZ_KINDS: { kind: QuizKind; label: string; ask: string }[] = [
  { kind: 'cloze', label: '例句挖空', ask: '填入句子裡缺的字' },
  { kind: 'recall', label: '看意思寫字', ask: '看意思寫出這個字' },
  { kind: 'noun', label: '名詞的性與複數', ask: '這個名詞的性與複數' },
];

export interface QuizSettings {
  /** Off: cards are turned over. */
  on: boolean;
  kinds: QuizKind[];
}

const KEY = 'sound-atlas:quiz';

export function loadQuiz(): QuizSettings {
  const all = QUIZ_KINDS.map((k) => k.kind);
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return { on: !!v.on, kinds: Array.isArray(v.kinds) ? all.filter((k) => v.kinds.includes(k)) : all };
  } catch {
    return { on: false, kinds: all };
  }
}
export const saveQuiz = (s: QuizSettings) => localStorage.setItem(KEY, JSON.stringify(s));

/** The kinds a language has questions of. */
export const kindsOf = (lang: LanguageModule) => QUIZ_KINDS.filter((k) => k.kind !== 'noun' || lang.quiz?.noun);

export type Question =
  /** `parts`: the sentence, cut where the word stood. */
  | { kind: 'cloze'; parts: string[]; answer: string; translation?: string }
  | { kind: 'recall'; answer: string }
  | { kind: 'noun'; forms: NounForms };

// ------------------------------------------------------------------ asking

const LATIN = /^[\p{Script=Latin}\s'’-]+$/u;

/** The sentence cut at every place the word stands: whole words, or for Korean and Japanese also with an ending on them. Null when it is not there. */
export function cut(sentence: string, word: string): string[] | null {
  if (!word || !sentence.includes(word)) return null;
  const w = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tries = [`(?<!\\p{L})${w}(?!\\p{L})`, ...(LATIN.test(word) ? [] : [`(?<!\\p{L})${w}`, w])];
  for (const t of tries) {
    const parts = sentence.split(new RegExp(t, 'u'));
    // A sentence that is only the word leaves nothing to go by.
    if (parts.length > 1) return parts.some((p) => /\p{L}/u.test(p)) ? parts : null;
  }
  return null;
}

/** The card's word as it stands in a sentence: as marked on the card, as it is, or a form of it the language finds. */
function clozeOf(lang: LanguageModule, card: Card): Extract<Question, { kind: 'cloze' }> | undefined {
  const own = cardSentence(card);
  // Cards saved before the site had an example for their word.
  const ex = own ? undefined : cardInfo(lang, card)?.example;
  const s = own ?? (ex && { text: ex.text, translation: ex.translation, word: ex.form ?? card.word });
  if (!s) return undefined;
  const read = () => {
    const words = lang.segment?.(s.text)?.map((x) => ({ text: x.text, lemma: x.explain?.lemma }))
      ?? (lang.explain ? s.text.match(/[\p{L}\p{M}]+/gu)?.map((text) => ({ text, lemma: lang.explain!(text)[0]?.lemma })) : undefined);
    return words?.find((x) => x.lemma === card.lemma)?.text;
  };
  for (const form of [() => s.word, () => card.lemma, () => lang.quiz?.formIn?.(card, s.text), read]) {
    const answer = form();
    const parts = answer ? cut(s.text, answer) : null;
    if (parts) return { kind: 'cloze', parts, answer: answer!, ...(s.translation ? { translation: s.translation } : {}) };
  }
  return undefined;
}

/** What tells the word without showing it: its meaning, in English, and explained in its own language. */
export function hintsOf(lang: LanguageModule, card: Card, answer = ''): { meaning: string; en: string; definition: string } {
  const words = [answer, cardFront(card), card.lemma].filter((w) => w.length > 1);
  // The word may stand in its own explanation, or in a remark: Name（屬格 Namens）, boss（≠ chef）.
  const told = (s: string) => s.startsWith('（≠') || words.some((w) => s.toLowerCase().includes(w.toLowerCase()));
  const hide = (text: string) => words.reduce((t, w) => cut(t, w)?.join('…') ?? t, text.replace(/（[^）]*）/g, (s) => (told(s) ? '' : s)));
  return {
    meaning: hide(lang.quiz?.hint?.(card.meaning) ?? card.meaning),
    en: hide(cardEnglish(lang, card)),
    definition: hide(card.definition ?? ''),
  };
}

const LETTER = /[\p{L}\p{N}]/u;
const INITIALS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const KANA = /^[\p{Script=Hiragana}\p{Script=Katakana}ー\s]+$/u;

/**
 * An answer shown letter by letter, `_` for those still hidden: s____, st___, …
 * up to all but the last. The article is left out, a Korean syllable starts
 * with its first consonant (ㅎ_, 학_), and 漢字 are given by their reading.
 */
export function letterHints(lang: LanguageModule, card: Pick<Card, 'lemma' | 'pron'>, answer: string): string[] {
  const { lead, readings } = lang.quiz ?? {};
  const kana = /\p{Script=Han}/u.test(answer) ? readings?.(answer, card).find((r) => KANA.test(r)) : undefined;
  const chars = [...(kana ?? answer.slice(lead?.exec(answer)?.[0].length ?? 0)).normalize('NFC')];
  const at = chars.flatMap((ch, k) => (LETTER.test(ch) ? [k] : []));
  const shown = (n: number, next?: string) => chars.map((ch, k) => (k < (at[n] ?? chars.length) || !LETTER.test(ch) ? ch : k === at[n] && next ? next : '_')).join('');
  return at.flatMap((k, n) => {
    const syllable = chars[k].charCodeAt(0) - 0xac00;
    const start = syllable >= 0 && syllable < 11172 ? [shown(n, INITIALS[Math.floor(syllable / 588)])] : [];
    return n < at.length - 1 ? [...start, shown(n + 1)] : start;
  });
}

/** What to ask for a card now; undefined when it is to be turned over, as there is nothing of the picked kinds to ask. New cards are asked too. */
export function questionFor(lang: LanguageModule, card: Card, settings: QuizSettings): Question | undefined {
  if (!settings.on) return undefined;
  const ask: Record<QuizKind, () => Question | undefined> = {
    cloze: () => clozeOf(lang, card),
    recall: () => {
      const h = hintsOf(lang, card);
      return [h.meaning, h.en, h.definition].some((t) => /[\p{L}]/u.test(t)) ? { kind: 'recall', answer: cardFront(card) } : undefined;
    },
    noun: () => {
      const forms = lang.quiz?.noun?.(card);
      return forms && { kind: 'noun', forms };
    },
  };
  const all = settings.kinds.flatMap((k) => ask[k]() ?? []);
  return all[(card.srs?.reps ?? 0) % all.length];
}

// ------------------------------------------------------------------ checking

/** `close`: the right word with a slip, or in another form. */
export type Verdict = 'right' | 'close' | 'wrong';

const SUGGESTED: Record<Verdict, Grade> = { right: 3, close: 2, wrong: 1 };

/** The grade for an answer; one that took letters is not better than 困難. */
export const suggest = (a: { verdict: Verdict; hinted?: boolean }): Grade => (a.hinted && a.verdict === 'right' ? SUGGESTED.close : SUGGESTED[a.verdict]);

/** Without punctuation, for comparing. */
export const clean = (s: string) => s.normalize('NFC').replace(/[.,!?;:"„“”«»…。、！？（）()[\]]/g, ' ').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();

/** Letters to change, add or leave out to get from one to the other; Hangul and accents count by their parts. */
function distance(a: string, b: string): number {
  const [s, t] = [a, b].map((x) => [...x.normalize('NFD')]);
  let row = t.map((_, k) => k + 1);
  s.forEach((ch, i) => {
    let diag = i;
    let left = i + 1;
    row = row.map((up, k) => {
      const d = Math.min(up + 1, left + 1, diag + (ch === t[k] ? 0 : 1));
      diag = up;
      left = d;
      return d;
    });
  });
  return row.at(-1) ?? s.length;
}

const slips = (answer: string) => {
  const n = answer.normalize('NFD').length;
  return n >= 9 ? 2 : n >= 4 ? 1 : 0;
};

/** How good a typed answer is. Capitals and ä typed as ae do not count; an article may be left out, but not be another one. */
export function checkText(lang: LanguageModule, typed: string, answer: string, card?: Pick<Card, 'lemma' | 'pron'>): Verdict {
  const { plain = (s: string) => s, lead } = lang.quiz ?? {};
  const read = (s: string) => {
    const c = clean(s);
    const first = lead?.exec(c)?.[0] ?? '';
    return { lead: first.trim().toLowerCase(), word: plain(c.slice(first.length).toLowerCase()) };
  };
  const [t, a] = [read(typed), read(answer)];
  if (!t.word) return 'wrong';
  if (t.word === a.word) return t.lead && t.lead !== a.lead ? 'close' : 'right';
  if (card) {
    const sound = (s: string) => { const r = s ? lang.analyze?.(s) : undefined; return r?.unread ? undefined : r?.output; };
    const kana = lang.quiz?.readings && sound(clean(typed));
    if (kana && lang.quiz!.readings!(answer, card).some((r) => sound(r) === kana)) return 'right';
    if (kana && sound(card.pron) === kana) return 'close';
  }
  const sorted = (s: string) => s.split(' ').sort().join(' ');
  if (sorted(t.word) === sorted(a.word) || (card && t.word === read(card.lemma).word)) return 'close';
  const same = lang.quiz?.sameWord?.(clean(typed).slice(t.lead ? t.lead.length + 1 : 0), clean(answer).slice(a.lead ? a.lead.length + 1 : 0));
  if (same !== undefined) return same ? 'close' : 'wrong';
  return distance(t.word, a.word) <= slips(a.word) ? 'close' : 'wrong';
}

export interface NounAnswer { article: string; plural: string }

/** Both parts of a noun question; one of the two right is `close`. */
export function checkNoun(lang: LanguageModule, typed: NounAnswer, forms: NounForms): { verdict: Verdict; article: boolean; plural: boolean } {
  const article = forms.articles.includes(typed.article);
  const given = clean(typed.plural);
  const plural = forms.plurals.some((p) => (p && given ? checkText(lang, given, `die ${p}`) === 'right' : p === given));
  return { verdict: article && plural ? 'right' : article || plural ? 'close' : 'wrong', article, plural };
}
