/**
 * Global "click any word" drawer — the YouGlish-style interaction:
 * hear it, see why it sounds that way, jump to real-world usage.
 */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule, WordEntry } from '../core/types';
import { speak } from '../core/tts';
import { addCard, analyzeWithReading, cardFromInfo, collectsCards, explainedPos, sameCard, useCards } from '../core/cards';
import { dictionaryForm } from '../core/explain';
import { AnalysisView, ExternalLinks } from './AnalysisView';
import { SpeakButton } from './Speak';
import { WordExplain } from './WordExplain';
import { PitchBrief } from './Pitch';
import { useExplainData } from './useExplainData';

interface Open { lang: LanguageModule; word: WordEntry }
const Ctx = createContext<(lang: LanguageModule, word: WordEntry) => void>(() => {});

export const useWordPanel = () => useContext(Ctx);

function QuickAdd({ lang, word }: Open) {
  // Lyrics and sentences pass an inflected form (사랑했어): store the dictionary form, keep the line as the example.
  const readings = word.explain ? [word.explain] : lang.explain?.(word.text) ?? [];
  const x = readings[0];
  const lemma = dictionaryForm(readings) ?? word.text;
  const cards = useCards(lang.code);
  const info = lang.wordInfo?.(word.text, word.id, word.context);
  const known = info && cardFromInfo(lang, info, { word: word.text, sentence: word.context, source: word.source });
  const saved = cards.some((c) => sameCard(c, known ?? { lemma, sentence: word.context }));
  if (!collectsCards(lang)) return null;
  if (saved) return <span className="muted small">已在單字卡 ✓</span>;
  return (
    <button
      type="button"
      className="link-btn"
      onClick={() => {
        if (known) {
          addCard(known);
          return;
        }
        // Japanese words keep their kana reading in `pron` (学校 → がっこう); it is the reading of the clicked form.
        const a = analyzeWithReading(lang, lemma, lemma === word.text ? word.pron : undefined);
        addCard({
          lang: lang.code, word: word.text, lemma, pron: a && !a.unread ? a.output : '', roman: a && !a.unread ? a.romanization ?? '' : '',
          meaning: word.gloss || x?.gloss || '', related: [],
          ...(explainedPos(x) && x?.lemma === lemma ? { pos: explainedPos(x) } : {}),
          ...(word.context ? { sentence: word.context } : {}),
          ...(word.source ? { source: word.source } : {}),
        });
      }}
    >
      ＋ 單字卡
    </button>
  );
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
  const { WordBrief } = open.lang;
  const info = open.lang.wordInfo?.(open.word.text, open.word.id, open.word.context);
  return (
        <aside className="drawer" role="dialog" aria-label={`「${open.word.text}」的發音`}>
          <button className="drawer-close" onClick={() => close()} aria-label="關閉">×</button>
          {open.word.gloss ? <div className="drawer-gloss">{open.word.gloss}</div> : null}
          {open.lang.analyze ? (
            <AnalysisView lang={open.lang} analysis={analyzeWithReading(open.lang, info?.read ?? open.word.text, open.word.pron)!} compact />
          ) : (
            <div className="spelled">{open.word.text}</div>
          )}
          {/* Pitch is for dictionary forms: いたい in ここにいたい is いる＋たい, not 痛い. */}
          {open.lang.pitch && isSingleWord(open.word.text) && (!open.word.explain || open.word.explain.lemma === open.word.text) ? <PitchBrief lang={open.lang} text={open.word.text} /> : null}
          {info && WordBrief ? <WordBrief id={info.id} /> : null}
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
                  ...(open.word.id ? { lemma: open.word.id } : {}),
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
