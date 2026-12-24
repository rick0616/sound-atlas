/**
 * Global "click any word" drawer — the YouGlish-style interaction:
 * hear it, see why it sounds that way, jump to real-world usage.
 */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule, WordEntry } from '../core/types';
import { speak } from '../core/tts';
import { addCard, analyzeWithReading, cardKey, collectsCards, draftCard, useCards, wordKey } from '../core/cards';
import { AnalysisView, ExternalLinks } from './AnalysisView';
import { CardMemo } from './CardMemo';
import { Headword } from './Headword';
import { SpeakButton } from './Speak';
import { WordExplain } from './WordExplain';
import { PitchBrief } from './Pitch';
import { useExplainData } from './useExplainData';

interface Open { lang: LanguageModule; word: WordEntry }
const Ctx = createContext<(lang: LanguageModule, word: WordEntry) => void>(() => {});

export const useWordPanel = () => useContext(Ctx);

/** ＋ 單字卡 for one word, or a note that it has a card. */
export function QuickAdd({ lang, word }: Open) {
  const cards = useCards(lang.code);
  if (!collectsCards(lang)) return null;
  const draft = draftCard(lang, word);
  const key = cardKey(draft);
  if (cards.some((c) => cardKey(c) === key)) return <span className="muted small">已在單字卡 ✓</span>;
  return (
    <button type="button" className="link-btn" onClick={() => addCard(draft)}>
      ＋ 單字卡
    </button>
  );
}

/** The memo on the word's card, also when the card was made with another sentence. */
function WordMemo({ lang, word }: Open) {
  const cards = useCards(lang.code);
  if (!collectsCards(lang) || !cards.length) return null;
  const draft = draftCard(lang, word);
  const card = cards.find((c) => cardKey(c) === cardKey(draft)) ?? cards.find((c) => c.memo && wordKey(c) === wordKey(draft));
  return card ? <CardMemo key={card.id} card={card} /> : null;
}

/** One word, not a phrase or sentence: what `LanguageModule.pitch` looks up. */
export const isSingleWord = (text: string) => !!text.trim() && !/\s/u.test(text.trim()) && [...text.trim()].length <= 20;

export function WordPanelProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<Open | null>(null);
  const show = useCallback((lang: LanguageModule, word: WordEntry) => {
    setOpen({ lang, word });
    speak(word.say ?? word.text, lang.ttsLang);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <Ctx.Provider value={show}>
      {children}
      {open ? <Drawer open={open} close={() => setOpen(null)} /> : null}
    </Ctx.Provider>
  );
}

function Drawer({ open, close }: { open: Open; close: () => void }) {
  // Re-render when the tokenizer arrives: 漢字 can then be read and explained.
  useExplainData(open.lang, false);
  // The word behind the clicked form, from the language's own lists (German: kündigt … an → ankündigen).
  const info = open.lang.cardFor?.(open.word);
  const { WordBrief } = open.lang;
  const en = open.word.en ?? info?.en;
  return (
        <aside className="drawer" role="dialog" aria-label={`「${open.word.text}」的發音`}>
          <button className="drawer-close" onClick={() => close()} aria-label="關閉">×</button>
          {open.word.gloss || info?.meaning ? <div className="drawer-gloss">{open.word.gloss || info?.meaning}</div> : null}
          {en ? <div className="en" lang="en">{en}</div> : null}
          {open.lang.analyze ? (
            <AnalysisView
              lang={open.lang}
              analysis={analyzeWithReading(open.lang, info ? info.spelled ?? info.lemma : open.word.text, open.word.pron)!}
              head={info ? info.say ?? info.lemma : undefined}
              compact
            />
          ) : (
            <div className="drawer-word">
              <Headword text={open.word.say ?? open.word.text} lang={open.lang.code} />
              <SpeakButton text={open.word.say ?? open.word.text} lang={open.lang.ttsLang} label="播放" />
            </div>
          )}
          {/* Pitch is for dictionary forms: いたい in ここにいたい is いる＋たい, not 痛い. */}
          {open.lang.pitch && isSingleWord(open.word.text) && (!open.word.explain || open.word.explain.lemma === open.word.text) ? <PitchBrief lang={open.lang} text={open.word.text} /> : null}
          {WordBrief && (info?.id || open.word.etymology) ? <WordBrief id={info?.id} etymology={open.word.etymology} /> : null}
          <WordMemo {...open} />
          <WordExplain lang={open.lang} text={open.word.text} known={open.word.explain} onNavigate={() => close()} />
          {open.word.context ? (
            <div className="drawer-context">
              <SpeakButton text={open.word.context} lang={open.lang.ttsLang} />
              <div>
                <div lang={open.lang.code}>{open.word.context}</div>
                {open.word.source ? <small className="muted">— {open.word.source}</small> : null}
              </div>
            </div>
          ) : null}
          <div className="drawer-foot">
            {open.lang.analyze ? (
              <Link
                to={`/${open.lang.code}/lookup?${new URLSearchParams({
                  q: open.word.text,
                  ...(info?.id ? { lemma: info.id } : {}),
                  ...(open.word.context ? { ctx: open.word.context } : {}),
                  ...(open.word.source ? { src: open.word.source } : {}),
                })}`}
                onClick={() => close()}
              >
                {WordBrief ? '拆解・詞族 →' : '詞源・聯想 →'}
              </Link>
            ) : null}
            <QuickAdd {...open} />
            <ExternalLinks lang={open.lang} text={open.word.text} />
          </div>
        </aside>
  );
}
