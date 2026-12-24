/** Parts the card list and the review share. */
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule } from '../core/types';
import { cardWord, collectsCards, type Card } from '../core/cards';
import { useWordPanel } from './WordPanel';

/** What the language's lists know about a card's word; its sentence is left out, the card already says which word it is. */
export function cardInfo(lang: LanguageModule, card: Card) {
  const info = lang.cardFor?.({ ...cardWord(card), context: undefined });
  // A card with a part of speech was saved under its dictionary form: enden is not a form of das Ende.
  return info && card.pos && info.lemma !== card.lemma ? undefined : info;
}

/** The card's word in English, from the language's lists; '' when they have none or the card's own meaning says it. */
export function cardEnglish(lang: LanguageModule, card: Card): string {
  const en = cardInfo(lang, card)?.en ?? '';
  return en && !card.meaning.toLowerCase().includes(en.split('（')[0].toLowerCase()) ? en : '';
}

export function CardEnglish({ lang, card }: { lang: LanguageModule; card: Card }) {
  const en = cardEnglish(lang, card);
  return en ? <div className="en" lang="en">{en}</div> : null;
}

/** Opens a card's word: the lookup page, or the word drawer for a language without one. */
export function CardLink({ lang, card, className, children }: { lang: LanguageModule; card: Card; className?: string; children: ReactNode }) {
  const open = useWordPanel();
  if (!lang.analyze) {
    return (
      <button type="button" className={`link-btn ${className ?? ''}`} onClick={() => open(lang, cardWord(card))}>
        {children}
      </button>
    );
  }
  const q = new URLSearchParams({
    q: card.word, lemma: cardInfo(lang, card)?.id ?? card.lemma,
    ...(card.sentence ? { ctx: card.sentence } : {}),
    ...(card.translation ? { tr: card.translation } : {}),
    ...(card.source ? { src: card.source } : {}),
  });
  return <Link to={`/${lang.code}/lookup?${q}`} className={className}>{children}</Link>;
}

/** Where a card's word comes from: its breakdown where the language has one, else the note kept on the card. */
export function CardOrigin({ lang, card }: { lang: LanguageModule; card: Card }) {
  const { WordBrief } = lang;
  if (WordBrief) return <WordBrief id={cardInfo(lang, card)?.id} etymology={card.etymology} />;
  return card.etymology ? <div className="muted small">詞源：{card.etymology}</div> : null;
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
      {lang.analyze ? <>到 <Link to={`/${lang.code}/lookup`}>{lang.WordDetail ? '單字查詢' : '發音查詢'}</Link> 查一個字，按「＋ 加入單字卡」。</> : null}
      {lang.cardFor ? <>點 <Link to={`/${lang.code}/vocab`}>背單字</Link> 或 <Link to={`/${lang.code}/topics`}>專題</Link> 裡的任何單字，在抽屜按「＋ 單字卡」；每一組單字也能整組加入。</> : null}
      {collectsCards(lang) ? null : '這個語言還不能收單字卡。'}
    </p>
  );
}
