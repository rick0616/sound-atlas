/**
 * Global "click any word" drawer — the YouGlish-style interaction:
 * hear it, see why it sounds that way, jump to real-world usage.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule, TappedWord, WordEntry } from '../core/types';
import { recordedAs, recordingsFor } from '../core/recordings';
import { speak } from '../core/tts';
import { addCard, analyzeWithReading, cardKey, collectsCards, draftCard, useCards, wordKey } from '../core/cards';
import { cut } from '../core/quiz';
import { AnalysisView, ExternalLinks } from './AnalysisView';
import { CardMemo } from './CardMemo';
import { Headword } from './Headword';
import { MyQuotes } from './QuoteBits';
import { SpeakButton } from './Speak';
import { TapText } from './TapText';
import { WordExplain } from './WordExplain';
import { PitchBrief } from './Pitch';
import { useExplainData } from './useExplainData';

interface Open { lang: LanguageModule; word: WordEntry }
const Ctx = createContext<(lang: LanguageModule, word: WordEntry) => void>(() => {});
const CloseCtx = createContext<() => void>(() => {});

export const useWordPanel = () => useContext(Ctx);
export const useCloseWordPanel = () => useContext(CloseCtx);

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
    const said = word.say ?? word.text;
    const recordings = recordingsFor(said, lang.ttsLang);
    // 工場 listed as こうば: the recording says こうじょう. (`pron` is IPA in some lists.)
    const kana = word.pron && /^[ぁ-んァ-ヶー]+$/.test(word.pron) ? word.pron : undefined;
    speak(kana && recordings?.[0].reading && !recordedAs(recordings, kana) ? kana : said, lang.ttsLang);
  }, []);
  const close = useCallback(() => setOpen(null), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <Ctx.Provider value={show}>
      <CloseCtx.Provider value={close}>
        {children}
        {open ? <Drawer open={open} close={close} /> : null}
      </CloseCtx.Provider>
    </Ctx.Provider>
  );
}

/** What a word tapped in a sentence is, for a language that looks that up (`wordIn`); a word that came with its meaning is left as it is. */
function useTapped({ lang, word }: Open): { status: 'none' | 'loading' | 'found' | 'missing' | 'error'; found?: TappedWord } {
  const [done, setDone] = useState<{ word: WordEntry; found?: TappedWord; error?: boolean }>();
  const bare = !!lang.wordIn && isSingleWord(word.text) && !word.gloss && !word.say && !word.sense && !word.etymology;
  useEffect(() => {
    if (!bare) return;
    let live = true;
    lang.wordIn!(word.text, word.context).then((found) => live && setDone({ word, found }), () => live && setDone({ word, error: true }));
    return () => { live = false; };
  }, [lang, word, bare]);
  if (!bare) return { status: 'none' };
  if (done?.word !== word) return { status: 'loading' };
  return done.found ? { status: 'found', found: done.found } : { status: done.error ? 'error' : 'missing' };
}

function Drawer({ open: tapped, close }: { open: Open; close: () => void }) {
  const show = useWordPanel();
  // Re-render when the tokenizer arrives: 漢字 can then be read and explained.
  useExplainData(tapped.lang, false);
  const { status, found } = useTapped(tapped);
  const box = useRef<HTMLElement>(null);
  useEffect(() => { if (box.current) box.current.scrollTop = 0; }, [tapped]);
  const { lang, word: { text, form = text, context, translation, source } } = tapped;
  const there = { form, ...(context ? { context } : {}), ...(translation ? { translation } : {}), ...(source ? { source } : {}) };
  const open: Open = found ? { lang, word: { ...found.word, ...there } } : tapped;
  // The word behind the clicked form, from the language's own lists (German: kündigt … an → ankündigen).
  const info = status === 'loading' ? undefined : lang.cardFor?.(open.word);
  const { WordBrief } = lang;
  const en = open.word.en ?? info?.en;
  const gloss = open.word.gloss || info?.meaning;
  const other = open.word.form && open.word.form.toLowerCase() !== open.word.text.toLowerCase();
  return (
        <aside ref={box} className="drawer" role="dialog" aria-label={`「${form}」的發音`}>
          <button className="drawer-close" onClick={() => close()} aria-label="關閉">×</button>
          {gloss ? <div className="drawer-gloss">{gloss}</div> : null}
          {en ? <div className="en" lang="en">{en}</div> : null}
          {status === 'loading' ? <div className="drawer-gloss" role="status">正在查字典…</div> : null}
          {!gloss && status === 'missing' ? <div className="drawer-gloss">內建字典沒有這個字，可以用下方的外部辭典查。</div> : null}
          {!gloss && status === 'error' ? <div className="drawer-gloss">字典載入失敗，請稍後再試。</div> : null}
          {lang.analyze ? (
            <AnalysisView
              lang={lang}
              analysis={analyzeWithReading(lang, info ? info.spelled ?? info.lemma : open.word.text, open.word.pron)!}
              head={info ? info.say ?? info.lemma : open.word.form ? open.word.say : undefined}
              written={open.word.text}
              compact
            />
          ) : (
            <div className="drawer-word">
              <Headword text={open.word.say ?? open.word.text} lang={lang.code} />
              <SpeakButton text={open.word.say ?? open.word.text} lang={lang.ttsLang} label="播放" />
            </div>
          )}
          {other ? <p className="muted small">「<span lang={lang.code}>{open.word.form}</span>」{context ? '在這句裡' : ''}是 <b lang={lang.code}>{info?.say ?? open.word.say ?? open.word.text}</b>。</p> : null}
          {found?.others.length ? (
            <p className="muted small">
              也可能是：{found.others.map((o) => (
                <button key={`${o.say ?? o.text} ${o.sense ?? ''}`} type="button" className="link-btn" onClick={() => show(lang, { ...o, ...there })}>
                  <span lang={lang.code}>{o.say ?? o.text}</span>{o.sense ? `（${o.sense}）` : ''}
                </button>
              ))}
            </p>
          ) : null}
          {/* Pitch is for dictionary forms: いたい in ここにいたい is いる＋たい, not 痛い. */}
          {lang.pitch && isSingleWord(open.word.text) && (!open.word.explain || open.word.explain.lemma === open.word.text) ? <PitchBrief lang={lang} text={open.word.text} /> : null}
          {WordBrief && (info?.id || open.word.etymology) ? <WordBrief id={info?.id} etymology={open.word.etymology} /> : null}
          <WordMemo {...open} />
          <WordExplain lang={lang} text={open.word.text} known={open.word.explain} onNavigate={() => close()} />
          {context ? (
            <div className="drawer-context">
              <SpeakButton text={context} lang={lang.ttsLang} />
              <div>
                {/* On a phone the drawer covers the sentence it was opened from: the next word is tapped here. */}
                <div lang={lang.code}><TapText lang={lang} text={context} translation={translation} source={source} parts={cut(context, form)} word={form} /></div>
                {source ? <small className="muted">— {source}</small> : null}
              </div>
            </div>
          ) : null}
          {status === 'loading' ? null : <MyQuotes lang={lang} word={info?.lemma ?? open.word.text} context={context} except={context} />}
          <div className="drawer-foot">
            {lang.analyze ? (
              <Link
                to={`/${lang.code}/lookup?${new URLSearchParams({
                  q: form,
                  ...(info?.id ? { lemma: info.id } : open.word.form ? { lemma: open.word.text } : {}),
                  ...(context ? { ctx: context } : {}),
                  ...(translation ? { tr: translation } : {}),
                  ...(source ? { src: source } : {}),
                })}`}
                onClick={() => close()}
              >
                {WordBrief ? '拆解・詞族 →' : '詞源・聯想 →'}
              </Link>
            ) : null}
            {status === 'loading' ? null : <QuickAdd {...open} />}
            <ExternalLinks lang={lang} text={open.word.text} />
          </div>
        </aside>
  );
}
