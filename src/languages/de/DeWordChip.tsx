/**
 * How German pages show a word: nouns with their article in the gender's
 * colour (der blue, die red, das green), reflexive verbs with sich, and
 * optionally how the word is built (ver·stehen, an|kommen). Clicking opens the
 * word drawer and speaks the article or sich along, to help remember them.
 */
import { useWordPanel } from '../../components/WordPanel';
import { useLang } from '../../pages/useLang';
import { afterArticle, ARTICLE, glossLine, toEntry, type DeWord } from './lexicon';

/** The article, coloured by gender. */
export function Article({ w }: { w: DeWord }) {
  return w.pos === 'N' && w.gender ? <span className={`de-art g-${w.gender}`}>{ARTICLE[w.gender]} </span> : null;
}

/** an|er+kennen → an|er·kennen: · for inseparable joins, | for separable ones. */
export const morphLabel = (morph: string) => morph.replace(/\+/g, '·');

export function DeWordChip({ w, showMorph = false, showGloss = true }: { w: DeWord; showMorph?: boolean; showGloss?: boolean }) {
  const lang = useLang();
  const open = useWordPanel();
  return (
    <button type="button" className="chip de-chip" onClick={() => lang && open(lang, toEntry(w))} title="點一下：播放＋查詢">
      <b lang="de">
        <Article w={w} />
        {w.refl ? <span className="muted">sich </span> : null}
        {afterArticle(w)}
      </b>
      {showMorph ? <span className="chip-pron" lang="de">{morphLabel(w.morph)}</span> : null}
      {showGloss ? <small>{glossLine(w)}</small> : null}
    </button>
  );
}

/** A word inside running text: article + word, no gloss line. */
export function DeInlineWord({ w }: { w: DeWord }) {
  const lang = useLang();
  const open = useWordPanel();
  return (
    <button type="button" className="iw" lang="de" onClick={() => lang && open(lang, toEntry(w))} title={w.gloss}>
      <Article w={w} />
      {w.refl ? 'sich ' : ''}
      {afterArticle(w)}
    </button>
  );
}
