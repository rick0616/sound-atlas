/**
 * Shared bits for syncing: deletion records (so a delete on one browser
 * removes the item everywhere) and a "dirty" flag set by local edits.
 */
export type Kind = 'notebook' | 'cards' | 'songs';

const KEY = 'sound-atlas:deleted';
export const DIRTY_EVENT = 'sound-atlas:dirty';

export type Deleted = Record<string, number>;

export function loadDeleted(kind: Kind): Deleted {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}')[kind] ?? {};
  } catch {
    return {};
  }
}

export function saveDeleted(kind: Kind, d: Deleted) {
  let all: Record<string, Deleted> = {};
  try {
    all = JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch { /* start over */ }
  all[kind] = d;
  localStorage.setItem(KEY, JSON.stringify(all));
}

export function recordDeleted(kind: Kind, ids: string[]) {
  const d = loadDeleted(kind);
  const now = Date.now();
  for (const id of ids) d[id] = now;
  saveDeleted(kind, d);
}

/** Set while sync writes merged data back, so that write does not count as a local edit. */
let quiet = false;
export function withoutDirty(fn: () => void) {
  quiet = true;
  try {
    fn();
  } finally {
    quiet = false;
  }
}

export function markDirty() {
  if (quiet || typeof window === 'undefined') return;
  localStorage.setItem('sound-atlas:dirty', '1');
  window.dispatchEvent(new Event(DIRTY_EVENT));
}

export const isDirty = () => localStorage.getItem('sound-atlas:dirty') === '1';
export const clearDirty = () => localStorage.removeItem('sound-atlas:dirty');

/** Last-change time of an item, whatever its kind. */
export const stamp = (x: { updatedAt?: number; savedAt?: number; createdAt?: number; addedAt?: number }) =>
  x.updatedAt ?? x.savedAt ?? x.createdAt ?? x.addedAt ?? 0;
