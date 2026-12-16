/**
 * Global "click any word" drawer — the YouGlish-style interaction:
 * hear it, see why it sounds that way, jump to real-world usage.
 */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule, WordEntry } from '../core/types';
import { speak } from '../core/tts';
import { AnalysisView, ExternalLinks } from './AnalysisView';
import { SpeakButton } from './Speak';
import { WordExplain } from './WordExplain';

interface Open { lang: LanguageModule; word: WordEntry }
const Ctx = createContext<(lang: LanguageModule, word: WordEntry) => void>(() => {});

export const useWordPanel = () => useContext(Ctx);

export function WordPanelProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<Open | null>(null);
  const show = useCallback((lang: LanguageModule, word: WordEntry) => {
    setOpen({ lang, word });
    speak(word.text, lang.ttsLang);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <Ctx.Provider value={show}>
      {children}
      {open ? (
        <aside className="drawer" role="dialog" aria-label={`「${open.word.text}」的發音`}>
          <button className="drawer-close" onClick={() => setOpen(null)} aria-label="關閉">×</button>
          {open.word.gloss ? <div className="drawer-gloss">{open.word.gloss}</div> : null}
          {open.lang.analyze ? (
            <AnalysisView lang={open.lang} analysis={open.lang.analyze(open.word.text)} compact />
          ) : (
            <div className="spelled">{open.word.text}</div>
          )}
          <WordExplain lang={open.lang} text={open.word.text} onNavigate={() => setOpen(null)} />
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
              <Link to={`/${open.lang.code}/lookup?q=${encodeURIComponent(open.word.text)}`} onClick={() => setOpen(null)}>
                完整分析 →
              </Link>
            ) : null}
            <ExternalLinks lang={open.lang} text={open.word.text} />
          </div>
        </aside>
      ) : null}
    </Ctx.Provider>
  );
}
