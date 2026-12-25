/**
 * How German pages show a word: nouns with their article in the gender's
 * colour (der blue, die red, das green), reflexive verbs with sich, and
 * optionally how the word is built (ver·stehen, an|kommen). Clicking opens the
 * word drawer and speaks the article or sich along, to help remember them.
 */
import { useWordPanel } from '../../components/WordPanel';
import { useLang } from '../../pages/useLang';
import { AddSet } from '../../components/AddSet';
import { Headword } from '../../components/Headword';
import type { WordEntry } from '../../core/types';
import { afterArticle, ARTICLE, englishOf, glossLine, morphLabel, toEntry, type DeWord } from './lexicon';

/** The article, coloured by gender. */
export function Article({ w }: { w: DeWord }) {
  return w.pos === 'N' && w.gender ? <span className={`de-art g-${w.gender}`}>{ARTICLE[w.gender]} </span> : null;
}

export { morphLabel };

/** `colloc`: the word is learned with its preposition, so that is what is spoken and saved (sich freuen auf). */
export function DeWordChip({ w, showMorph = false, showGloss = true, colloc }: { w: DeWord; showMorph?: boolean; showGloss?: boolean; colloc?: boolean }) {
  const lang = useLang();
  const open = useWordPanel();
  return (
    <button type="button" className="chip de-chip" onClick={() => lang && open(lang, toEntry(w, colloc))} title="點一下：播放＋查詢">
      <b lang="de">
        <Article w={w} />
        {w.refl ? <span className="muted">sich </span> : null}
        {afterArticle(w)}
      </b>
      {showMorph && /[+|]/.test(w.morph) ? <span className="chip-pron" lang="de">{morphLabel(w.morph)}</span> : null}
      {showGloss ? <small>{glossLine(w)}</small> : null}
      {showGloss && w.en ? <small className="en" lang="en">{englishOf(w)}</small> : null}
    </button>
  );
}

/** The same for a word the site's lists do not have. */
export function DictWordChip({ word }: { word: WordEntry }) {
  const lang = useLang();
  const open = useWordPanel();
  return (
    <button type="button" className="chip de-chip" onClick={() => lang && open(lang, word)} title="點一下：播放＋查詢">
      <b><Headword text={word.say ?? word.text} lang="de" /></b>
      {word.gloss ? <small>{word.gloss}</small> : null}
      {word.en ? <small className="en" lang="en">{word.en}</small> : null}
    </button>
  );
}

/** A word inside running text: article + word, no gloss line. */
export function DeInlineWord({ w, colloc }: { w: DeWord; colloc?: boolean }) {
  const lang = useLang();
  const open = useWordPanel();
  return (
    <button type="button" className="iw" lang="de" onClick={() => lang && open(lang, toEntry(w, colloc))} title={w.en ? `${w.gloss}｜${englishOf(w)}` : w.gloss}>
      <Article w={w} />
      {w.refl ? 'sich ' : ''}
      {afterArticle(w)}
    </button>
  );
}

/** "＋ 整組加入單字卡" for a group of German words. */
export function DeAddSet({ words, what, colloc }: { words: DeWord[]; what?: string; colloc?: boolean }) {
  const lang = useLang();
  return lang ? <AddSet lang={lang} words={words.map((w) => toEntry(w, colloc))} what={what} /> : null;
}
