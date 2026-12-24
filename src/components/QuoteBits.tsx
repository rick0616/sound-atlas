/** Parts of the 句子本 shown on other pages too: where a sentence is from, and the kept sentences that have a word. */
import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import type { Card } from '../core/cards';
import { backLink, highlights, quoteKey, reasonsOf, siteOf, sourceLine, useQuotes, useQuotesWith, WHY, type Quote, type Why } from '../core/quotes';
import type { LanguageModule } from '../core/types';
import { TapText } from './TapText';

/** ↗ tagesschau.de: back to the page, at the sentence. A magazine without an address is only named. `label` stands for the site where that is already said. */
export function SourceTag({ quote, title, label }: { quote: Quote; title?: boolean; label?: string }) {
  const href = backLink(quote);
  if (!href && label) return null;
  if (!href) return quote.source ? <span className="tag static">{quote.source}</span> : null;
  return (
    <span className="source">
      <a className="tag static source-tag" href={href} target="_blank" rel="noopener noreferrer" title={`回到原文${quote.source ? `：${quote.source}` : ''}`}>↗ {label ?? siteOf(quote.url)}</a>
      {title && quote.source ? <small className="muted">{quote.source}</small> : null}
    </span>
  );
}

/** The colours of a word's reasons: a line for each under it, and with `fill` the background shared between them. */
export function hlStyle(whys: Why[], fill = true, line = 2): CSSProperties {
  const band = (w: Why, k: number) => `color-mix(in srgb, var(--why-${w}) 32%, transparent) ${(k / whys.length) * 100}% ${((k + 1) / whys.length) * 100}%`;
  return {
    ...(fill ? { background: `linear-gradient(${whys.map(band).join(', ')})` } : {}),
    boxShadow: whys.map((w, k) => `0 ${line * (k + 1)}px 0 var(--why-${w})`).join(', '),
  };
}

/** The sentence with the words it was kept for highlighted. */
export function QuoteText({ lang, quote }: { lang: LanguageModule; quote: Quote }) {
  const spans = highlights(quote).map((h) => ({ ...h, className: 'hl', style: hlStyle(h.whys) }));
  return <span lang={lang.code}><TapText lang={lang} text={quote.text} translation={quote.translation} source={sourceLine(quote) || undefined} spans={spans} /></span>;
}

/** 連接詞 weshalb: what the sentence was kept for. `secret`: without the words, where they are the answer. */
export function ReasonTags({ lang, quote, secret }: { lang: LanguageModule; quote: Quote; secret?: boolean }) {
  return reasonsOf(quote).map(({ why, words }) => (
    <span key={why} className={`tag static why-tag hl-${why}`}>{WHY[why]}{words && !secret ? <b lang={lang.code}>{words}</b> : null}</span>
  ));
}

/** Where a card's sentence is from: the page itself, when the sentence is in the 句子本. `title`: with the article's name. */
export function CardSource({ card, title = true }: { card: Card; title?: boolean }) {
  const quotes = useQuotes(card.lang);
  const key = card.sentence ? quoteKey({ lang: card.lang, text: card.sentence }) : '';
  const quote = key ? quotes.find((q) => quoteKey(q) === key) : undefined;
  if (quote && (quote.url || quote.source)) return <div><SourceTag quote={quote} title={title} /></div>;
  return card.source ? <div className="muted small">🎬 {card.source}</div> : null;
}

/** 你收過的句子: those with the word, in any form; one is shown and the rest on request, as the page is about the word. `except` is the sentence already on screen. */
export function MyQuotes({ lang, word, context, except }: { lang: LanguageModule; word: string; context?: string; except?: string }) {
  const own = except ? quoteKey({ lang: lang.code, text: except }) : '';
  const list = useQuotesWith(lang, word, context).filter((q) => quoteKey(q) !== own);
  const [all, setAll] = useState(false);
  if (!list.length) return null;
  const shown = all ? list : list.slice(0, 1);
  return (
    <div className="my-quotes">
      <h4>你收過的句子（{list.length}）</h4>
      {shown.map((q) => (
        <div key={q.id} className="my-quote">
          <div><QuoteText lang={lang} quote={q} /></div>
          {q.translation ? <div className="muted small">{q.translation}</div> : null}
          <div className="row"><SourceTag quote={q} /><Link className="small-link" to={`/${lang.code}/quotes/${q.id}`}>骨架・仿寫 →</Link></div>
        </div>
      ))}
      {list.length > shown.length ? <button type="button" className="link-btn small" onClick={() => setAll(true)}>再看 {list.length - shown.length} 句</button> : null}
    </div>
  );
}
