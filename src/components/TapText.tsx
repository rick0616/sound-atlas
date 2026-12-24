/** An example sentence whose words can be tapped: hear one and read about it in the drawer, without leaving the page. */
import { useMemo, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { piecesOf, type Piece } from '../core/pieces';
import type { LanguageModule } from '../core/types';
import { startExplainData, useExplainData } from './useExplainData';
import { useWordPanel } from './WordPanel';

/**
 * A `<button>` in all but name: text in a real one cannot be selected on phones,
 * and a sentence should still be there to copy.
 */
const tappable = (open: () => void, title: string) => ({
  role: 'button', tabIndex: 0, className: 'tap', title,
  onClick: (e: MouseEvent<HTMLElement>) => {
    if (window.getSelection()?.isCollapsed === false) return;
    // Space goes on answering the card, and a phone's keyboard does not cover the drawer.
    const at = document.activeElement;
    if (at instanceof HTMLElement && (at === e.currentTarget || matchMedia('(pointer: coarse)').matches)) at.blur();
    open();
  },
  onKeyDown: (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    e.stopPropagation();
    open();
  },
});

export function TapText({ lang, text, translation, source, parts, word = '', spans, locked, blank }: {
  lang: LanguageModule;
  text: string;
  translation?: string;
  source?: string;
  /** `text` cut where `word` stands (core/quiz.ts `cut`), to mark it there. */
  parts?: string[] | null;
  word?: string;
  /** Stretches of the text to mark, each in its own way; instead of `parts` and `word`. */
  spans?: { from: number; to: number; className: string; style?: CSSProperties }[];
  /** The marked word cannot be tapped: its meaning is what the card asks. */
  locked?: boolean;
  /** Shown in place of the marked word, which is what the reader has to find; the drawer then does not quote the sentence. */
  blank?: ReactNode;
}) {
  const show = useWordPanel();
  const { status, load } = useExplainData(lang, false);
  const [asked, setAsked] = useState(false);
  const pieces = useMemo(() => piecesOf(lang, text), [lang, text, status]);

  let end = 0;
  const marks: { from: number; to: number; className?: string; style?: CSSProperties }[] = spans ?? (word ? (parts ?? []).slice(0, -1).map((p) => { const from = end + p.length; return { from, to: (end = from + word.length) }; }) : []);
  /** The text from `a` to `b` with the marks in it. */
  const slice = (a: number, b: number): ReactNode[] => {
    const out: ReactNode[] = [];
    let at = a;
    for (const m of marks) {
      const [from, to] = [Math.max(m.from, a), Math.min(m.to, b)];
      if (from >= to) continue;
      out.push(text.slice(at, from));
      if (m.className) out.push(<mark key={from} className={m.className} style={m.style}>{text.slice(from, to)}</mark>);
      else if (blank === undefined) out.push(<b key={from}>{text.slice(from, to)}</b>);
      // A blank for several words stands where the first one does.
      else if (from === m.from) out.push(<span key={from}>{blank}</span>);
      at = to;
    }
    out.push(text.slice(at, b));
    return out;
  };

  if (!pieces) {
    return (
      <>
        <span {...tappable(() => { setAsked(true); load(); }, `點一下：下載斷詞字典（${lang.explainDataSize}，只需一次），之後每個詞都能點`)}>{slice(0, text.length)}</span>
        {asked ? <small className="muted"> {status === 'error' ? '斷詞字典載入失敗，再點一次重試。' : `載入斷詞字典中（${lang.explainDataSize}，只需下載一次），好了就能點單字…`}</small> : null}
      </>
    );
  }

  const open = ({ x }: Piece, w: string) => {
    // A small file, for more meanings; the drawer fills them in.
    if (!lang.explainDataSize) startExplainData(lang);
    const known = x ?? lang.explain?.(w)[0];
    show(lang, { text: w, gloss: known?.gloss ?? '', ...(x ? { explain: x } : {}), ...(blank === undefined ? { context: text, translation, source } : {}) });
  };
  let pos = 0;
  return (
    <>
      {pieces.map((p, k) => {
        const from = pos;
        pos += p.tok.length;
        const { w } = p;
        const a = from + (w ? p.tok.indexOf(w) : 0);
        const b = a + (w?.length ?? 0);
        if (!w || ((locked || blank !== undefined) && marks.some((m) => m.from < b && m.to > a))) return <span key={k}>{slice(from, pos)}</span>;
        return <span key={k}>{slice(from, a)}<span {...tappable(() => open(p, w), '點一下：播放＋查這個字')}>{slice(a, b)}</span>{slice(b, pos)}</span>;
      })}
    </>
  );
}
