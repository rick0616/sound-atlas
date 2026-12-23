import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule, WordEntry } from '../core/types';
import { addCards, collectsCards, draftCard, removeCards, useCards, wordKey } from '../core/cards';

/** Adds a whole group of words to the cards, leaving out those already there; can be undone while the page is open. */
export function AddSet({ lang, words, what = '整組' }: {
  lang: LanguageModule;
  words: WordEntry[];
  /** What the group is called on the button, e.g. 名詞. */
  what?: string;
}) {
  const cards = useCards(lang.code);
  const [added, setAdded] = useState<string[]>([]);
  if (!collectsCards(lang) || !words.length) return null;

  const drafts = new Map(words.map((w) => draftCard(lang, w)).map((d) => [wordKey(d), d]));
  const have = new Set(cards.map(wordKey));
  const missing = [...drafts].filter(([k]) => !have.has(k)).map(([, d]) => d);
  const undoable = added.filter((id) => cards.some((c) => c.id === id && !c.srs));

  return (
    <span className="add-set">
      {missing.length ? (
        <button type="button" className="link-btn small" onClick={() => setAdded(addCards(missing).map((c) => c.id))}>
          {missing.length === drafts.size ? `＋ ${what}加入單字卡（${missing.length}）` : `＋ 其餘 ${missing.length} 個加入單字卡`}
        </button>
      ) : (
        <Link to={`/${lang.code}/cards`} className="small-link">{what}都在單字卡 ✓</Link>
      )}
      {undoable.length ? (
        <button type="button" className="link-btn small muted" onClick={() => { removeCards(undoable); setAdded([]); }}>↶ 復原</button>
      ) : null}
    </span>
  );
}
