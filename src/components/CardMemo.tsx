/**
 * 記憶救星: the learner's own line for remembering a word, kept on its card
 * (`Card.memo`), or a piece of it, shared by every word with that piece
 * (core/pieceMemos.ts). Written in place, saved on leaving the field.
 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cardFront, updateCard, type Card } from '../core/cards';

const GROWS = typeof CSS !== 'undefined' && !!CSS.supports?.('field-sizing', 'content');

/** A text field as tall as its text. */
export function MemoField({ value, onChange, onDone, label = '記憶救星', title = '記憶救星', placeholder = '寫一句自己的聯想', id, autoFocus }: {
  value: string;
  onChange: (text: string) => void;
  onDone?: () => void;
  /** Read by screen readers. */
  label?: string;
  /** In front of the text. */
  title?: ReactNode;
  placeholder?: string;
  id?: string;
  autoFocus?: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (GROWS || !el) return;
    el.style.height = 'auto';
    if (el.scrollHeight) el.style.height = `${el.scrollHeight}px`;
  }, [value]);
  return (
    <label className="memo">
      <span className="memo-label">{title}</span>
      <textarea
        ref={ref} rows={1} value={value} data-memo={id} autoFocus={autoFocus} aria-label={label} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)} onBlur={onDone}
      />
    </label>
  );
}

/** The text of a memo while it is being written; `save` gets it, trimmed, when it changed. */
export function useMemoDraft(saved: string, save: (text: string) => void) {
  const [text, setText] = useState(saved);
  const typing = useRef(false);
  // Changed elsewhere (sync, another tab): show it, unless it is being written here.
  useEffect(() => { if (!typing.current) setText(saved); }, [saved]);

  const done = () => {
    typing.current = false;
    if (text.trim() !== saved) save(text.trim());
  };
  // Going away without leaving the field first: Escape in the drawer, the browser's back button, another app on the phone.
  const last = useRef(done);
  last.current = () => { if (typing.current) done(); };
  useEffect(() => {
    const flush = () => last.current();
    document.addEventListener('visibilitychange', flush);
    window.addEventListener('pagehide', flush);
    return () => {
      document.removeEventListener('visibilitychange', flush);
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, []);
  return { value: text, onChange: (t: string) => { typing.current = true; setText(t); }, onDone: done };
}

/** A card's memo: the text, editable, or a button to write one (`open`: the empty field right away). */
export function CardMemo({ card, open = false }: { card: Card; open?: boolean }) {
  const draft = useMemoDraft(card.memo ?? '', (memo) => updateCard(card.id, { memo: memo || undefined }));
  const [writing, setWriting] = useState(false);
  // Stays open once written in, so that leaving it empty moves nothing under the pointer.
  if (!card.memo && !draft.value && !writing && !open) {
    return <button type="button" className="link-btn small memo-add" onClick={() => setWriting(true)}>＋ 記憶救星</button>;
  }
  return <MemoField {...draft} onChange={(t) => { setWriting(true); draft.onChange(t); }} autoFocus={writing} label={`${cardFront(card)} 的記憶救星`} />;
}
