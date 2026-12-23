import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../core/types';
import { askTomorrow, cardKey, undoAsk, useCards, type AskedAgain, type CardDraft } from '../core/cards';
import { statusLabel } from '../core/srs';

const AUTO_KEY = 'sound-atlas:quiz-review';

/** Puts practice questions into review: missed ones by themselves unless the learner turns that off. */
export function useReviewLater() {
  const [auto, setAutoState] = useState(() => typeof localStorage === 'undefined' || localStorage.getItem(AUTO_KEY) !== '0');
  const [last, setLast] = useState<AskedAgain>();
  const add = (d: CardDraft) => setLast(askTomorrow(d));
  return {
    auto,
    setAuto: (on: boolean) => { setAutoState(on); localStorage.setItem(AUTO_KEY, on ? '1' : '0'); },
    last,
    add,
    /** Call once per answer. */
    answered: (d: CardDraft, right: boolean) => { if (!right && auto) add(d); else setLast(undefined); },
    undo: () => { if (last) undoAsk(last); setLast(undefined); },
  };
}

type Later = ReturnType<typeof useReviewLater>;

export function AutoReview({ later }: { later: Later }) {
  return (
    <label className="small muted">
      <input type="checkbox" checked={later.auto} onChange={(e) => later.setAuto(e.target.checked)} /> 答錯自動排進複習
    </label>
  );
}

/** Below an answered question: when it comes back, or a button to have it come back. */
export function ReviewLater({ lang, later, draft }: { lang: LanguageModule; later: Later; draft: CardDraft }) {
  const cards = useCards(lang.code);
  const card = cards.find((c) => cardKey(c) === cardKey(draft));
  return (
    <span className="add-set">
      {card ? (
        <Link to={`/${lang.code}/cards`} className="small-link">在複習裡 ✓（{statusLabel(card.srs, Date.now())}）</Link>
      ) : (
        <button type="button" className="link-btn small" onClick={() => later.add(draft)}>＋ 把這題排進複習</button>
      )}
      {card && later.last?.id === card.id ? (
        <button type="button" className="link-btn small muted" onClick={later.undo}>↶ 復原</button>
      ) : null}
    </span>
  );
}
