/** Parts the card list and the review share. */
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../core/types';
import { collectsCards, type Card } from '../core/cards';
import { useWordPanel } from './WordPanel';

/** Opens a card's word: the lookup page, or the word drawer for a language without one. */
export function CardLink({ lang, card, className, children }: { lang: LanguageModule; card: Card; className?: string; children: ReactNode }) {
  const open = useWordPanel();
  if (!lang.analyze) {
    const { lemma, say, sense, meaning, sentence, source } = card;
    return (
      <button type="button" className={`link-btn ${className ?? ''}`} onClick={() => open(lang, { text: lemma, gloss: meaning, say, sense, context: sentence, source })}>
        {children}
      </button>
    );
  }
  const q = new URLSearchParams({
    q: card.word, lemma: card.lemma,
    ...(card.sentence ? { ctx: card.sentence } : {}),
    ...(card.translation ? { tr: card.translation } : {}),
    ...(card.source ? { src: card.source } : {}),
  });
  return <Link to={`/${lang.code}/lookup?${q}`} className={className}>{children}</Link>;
}

/** 可分／不可分, beside a word that another card spells the same; left out when the part of speech already says it. */
export function SenseTag({ card }: { card: Card }) {
  return card.sense && card.sense !== card.pos ? <span className="pos-tag">{card.sense}</span> : null;
}

/** Where cards come from, shown while there are none. */
export function NoCards({ lang }: { lang: LanguageModule }) {
  return (
    <p className="empty">
      還沒有卡片。
      {lang.analyze ? <>到 <Link to={`/${lang.code}/lookup`}>發音查詢</Link> 查一個字，按「＋ 加入單字卡」。</> : null}
      {lang.cardFor ? <>點 <Link to={`/${lang.code}/vocab`}>背單字</Link> 或 <Link to={`/${lang.code}/topics`}>專題</Link> 裡的任何單字，在抽屜按「＋ 單字卡」；每一組單字也能整組加入。</> : null}
      {collectsCards(lang) ? null : '這個語言還不能收單字卡。'}
    </p>
  );
}
