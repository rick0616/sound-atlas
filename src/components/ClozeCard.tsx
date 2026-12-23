/** A fill-in question from practice, in the review and in the card list. */
import type { LanguageModule } from '../core/types';
import { cardFront, type Card, type Cloze } from '../core/cards';
import { CardLink } from './CardWord';
import { Headword } from './Headword';
import { SpeakButton } from './Speak';

/** Picked instead of an option: 不知道. */
export const NO_IDEA = -1;

/** The sentence with its blanks, or with the answer in bold. */
export function ClozeSentence({ cloze, filled }: { cloze: Cloze; filled: boolean }) {
  return <>{cloze.parts.map((p, i) => (i % 2 ? (filled ? <b key={i}>{p}</b> : <span key={i} className="pattern">＿＿＿</span>) : p))}</>;
}

/** The question and, once `picked`, its answer. `order` is the order the options are shown in. */
export function ClozeCard({ lang, card, cloze, order, picked, onPick }: {
  lang: LanguageModule;
  card: Card;
  cloze: Cloze;
  order: number[];
  picked?: number;
  onPick: (option: number) => void;
}) {
  const done = picked !== undefined;
  const right = picked === cloze.answer;
  return (
    <>
      <div className="review-front">
        <div><span className="pos-tag">填空</span></div>
        <p className="review-sentence review-cloze" lang={lang.code}>
          <ClozeSentence cloze={cloze} filled={done} />
          {done && card.sentence ? <> <SpeakButton text={card.sentence} lang={lang.ttsLang} /></> : null}
        </p>
        <div className="chips review-options">
          {order.map((o, i) => (
            <button key={o} type="button" disabled={done} onClick={() => onPick(o)}
              className={`chip${done && o === cloze.answer ? ' pitfall-good' : done && o === picked ? ' pitfall-bad' : ''}`}>
              {done ? null : <small className="muted">{i + 1}</small>}
              <Headword text={cloze.options[o].text} lang={lang.code} />
              {done ? <small>{cloze.options[o].gloss}</small> : null}
            </button>
          ))}
        </div>
      </div>
      {done ? (
        <div className="review-back">
          <b className={`verdict ${right ? 'good' : 'bad'}`} role="status">{right ? '✓ 答對了' : <>{picked === NO_IDEA ? '' : '✗ '}答案是 <span lang={lang.code}>{cloze.options[cloze.answer].text}</span></>}</b>
          {card.translation ? <div>{card.translation}</div> : null}
          {card.meaning ? <div className="small"><b><Headword text={cardFront(card)} lang={lang.code} /></b> {card.meaning}</div> : null}
          {cloze.tip ? <p className="small review-tip"><b>怎麼分：</b>{cloze.tip}</p> : null}
          <CardLink className="small" lang={lang} card={card}>查詢 {cardFront(card)} →</CardLink>
        </div>
      ) : null}
    </>
  );
}
