/** Japanese for 填空 (core/quiz.ts): a word in 漢字 may be answered in かな. */
import type { QuizLang } from '../../core/types';
import { readingOf } from './tokenizer';

const KANA_END = /[ぁ-ゖ]*$/;

export const quizJapanese: QuizLang = {
  readings: (answer, { lemma, pron }) => {
    const out = [readingOf(answer)];
    if (answer === lemma) out.push(pron);
    // 行く is いく, so 行きます is いきます; good without the tokenizer, whose data is large.
    const end = KANA_END.exec(lemma)![0];
    const stem = lemma.slice(0, lemma.length - end.length);
    if (stem && pron.endsWith(end) && answer.startsWith(stem)) out.push(pron.slice(0, pron.length - end.length) + answer.slice(stem.length));
    return out.filter((r) => r !== undefined);
  },
};
