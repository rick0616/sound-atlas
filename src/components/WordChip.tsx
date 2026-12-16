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
    </button>
  );
}
