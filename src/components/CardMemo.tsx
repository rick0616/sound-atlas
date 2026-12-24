/** 記憶救星: the learner's own line for remembering a word, kept on its card (`Card.memo`) and written in place. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cardFront, updateCard, type Card } from '../core/cards';

const GROWS = typeof CSS !== 'undefined' && !!CSS.supports?.('field-sizing', 'content');

/** A text field as tall as its text. */
export function MemoField({ value, onChange, onDone, label = '記憶救星', autoFocus }: {
  value: string;
  onChange: (text: string) => void;
  onDone?: () => void;
  label?: string;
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
      <span className="memo-label">記憶救星</span>
      <textarea
        ref={ref} rows={1} value={value} autoFocus={autoFocus} aria-label={label} placeholder="寫一句自己的聯想"
        onChange={(e) => onChange(e.target.value)} onBlur={onDone}
      />
    </label>
  );
}

/** A card's memo: the text, editable, or a button to write one (`open`: the empty field right away). */
export function CardMemo({ card, open = false }: { card: Card; open?: boolean }) {
  const saved = card.memo ?? '';
  const [text, setText] = useState(saved);
  const [writing, setWriting] = useState(false);
  const typing = useRef(false);
  // Changed elsewhere (sync, another tab): show it, unless it is being written here.
  useEffect(() => { if (!typing.current) setText(saved); }, [saved]);

  const save = () => {
    typing.current = false;
    if (text.trim() !== saved) updateCard(card.id, { memo: text.trim() || undefined });
  };
  // Leaving the page without leaving the field first: Escape in the drawer, the browser's back button.
  const last = useRef(save);
  last.current = () => { if (typing.current) save(); };
  useEffect(() => () => last.current(), []);

  // Stays open once opened, so that leaving it empty moves nothing under the pointer.
  if (!saved && !text && !writing && !open) {
    return <button type="button" className="link-btn small memo-add" onClick={() => setWriting(true)}>＋ 記憶救星</button>;
  }
  return (
    <MemoField
      value={text} autoFocus={writing} label={`${cardFront(card)} 的記憶救星`}
      onChange={(t) => { typing.current = true; setText(t); }} onDone={save}
    />
  );
}
