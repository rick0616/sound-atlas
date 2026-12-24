/**
 * 記憶救星 for a piece of a word (zer-, werfen, -ung): one line per piece, shown on
 * every word built with it. The id names the piece (`de:pre:zer`), so the same
 * piece written in two browsers is one item, and sync keeps the newer line.
 */
import { createStore, type Stored } from './store';

export interface PieceMemo extends Stored {
  lang: string;
  /** The piece as shown: zer-, werfen, -ung. */
  piece: string;
  memo: string;
}

const store = createStore<PieceMemo>('pieces', 'sound-atlas:pieces', '記憶救星');
export const { load: loadPieceMemos, save: savePieceMemos, importItems: importPieceMemos, useItems: usePieceMemos } = store;

/** Write, change or (empty text) remove the line of a piece. */
export function setPieceMemo(p: Pick<PieceMemo, 'id' | 'lang' | 'piece'>, text: string) {
  const memo = text.trim();
  const list = loadPieceMemos();
  const old = list.find((x) => x.id === p.id);
  if (memo === (old?.memo ?? '')) return;
  if (!memo) return store.remove([p.id]);
  if (old) return void store.update(p.id, { memo });
  const now = Date.now();
  savePieceMemos([{ ...p, memo, createdAt: now, updatedAt: now }, ...list]);
}
