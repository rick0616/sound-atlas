import type { ReactNode } from 'react';
import type { LanguageModule, WordEntry } from '../core/types';
import { useWordPanel } from './WordPanel';

export function WordChip({ lang, word, showPron = true }: { lang: LanguageModule; word: WordEntry; showPron?: boolean }) {
  const open = useWordPanel();
  const pron = word.pron ?? (showPron && lang.analyze ? lang.analyze(word.text).output : undefined);
  return (
    <button type="button" className="chip" onClick={() => open(lang, word)} title="點一下：播放＋發音分析">
      <b>{word.text}</b>
      {pron && pron !== word.text ? <span className="chip-pron">[{pron}]</span> : null}
      {word.gloss ? <small>{word.gloss}</small> : null}
      {word.en ? <small className="en" lang="en">{word.en}</small> : null}
    </button>
  );
}

/**
 * A word inside running text or a table cell: click to hear it and open the panel.
 * `text` is what gets spoken and analysed; `label` (default: text) is what is shown,
 * e.g. show 明日 but speak みょうにち.
 */
export function InlineWord({ lang, text, gloss, label }: { lang: LanguageModule; text: string; gloss?: string; label?: ReactNode }) {
  const open = useWordPanel();
  return (
    <button type="button" className="iw" onClick={() => open(lang, { text, gloss: gloss ?? '' })} title="點一下：播放＋發音分析">
      {label ?? text}
    </button>
  );
}
