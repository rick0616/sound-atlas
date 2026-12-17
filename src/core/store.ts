/**
 * A list of items kept in localStorage: word cards, notebook entries, songs.
 * Saving marks the data for sync and tells every open view; deletions are
 * recorded so sync removes the item in other browsers too (tombstones.ts).
 */
import { useEffect, useState } from 'react';
import { markDirty, recordDeleted, type Kind } from './tombstones';

export interface Stored {
  id: string;
  createdAt: number;
  updatedAt?: number;
}

export const newId = () => crypto.randomUUID();

/**
 * Before the fields were unified, notebook entries kept their creation time in
 * `savedAt` and songs in `addedAt`. Applied to everything read from
 * localStorage, backups and the sync repo.
 */
export function upgrade<T extends Stored>(x: T): T {
  const old = x as T & { savedAt?: number; addedAt?: number };
  if (old.savedAt == null && old.addedAt == null) return x;
  const { savedAt, addedAt, ...rest } = old;
  return { ...rest, createdAt: x.createdAt ?? savedAt ?? addedAt ?? x.updatedAt ?? 0 } as unknown as T;
}

export interface Store<T extends Stored> {
  load(): T[];
  /** Replace the whole list. Throws a readable error when storage is full. */
  save(list: T[]): void;
  update(id: string, patch: Partial<Omit<T, 'id'>>): T | undefined;
  remove(ids: string[]): void;
  /** Add backed-up items this browser does not have yet; returns how many. */
  importItems(items: T[]): number;
  /** React hook: the list, kept current across views and tabs. */
  useItems(): T[];
}

/** `label` names the items in the "storage full" message (筆記, 單字卡, 歌詞). */
export function createStore<T extends Stored>(kind: Kind, key: string, label: string): Store<T> {
  const event = `sound-atlas:${kind}-changed`;

  const load = (): T[] => {
    try {
      const v = JSON.parse(localStorage.getItem(key) ?? '[]');
      return Array.isArray(v) ? v.map(upgrade) : [];
    } catch {
      return []; // no localStorage (private mode, tests) or a damaged value
    }
  };

  const save = (list: T[]) => {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch {
      throw new Error(`瀏覽器儲存空間滿了：先匯出備份，再刪掉一些舊的${label}。`);
    }
    markDirty();
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(event));
  };

  return {
    load,
    save,
    update(id, patch) {
      const list = load();
      const k = list.findIndex((x) => x.id === id);
      if (k < 0) return undefined;
      list[k] = { ...list[k], ...patch, updatedAt: Date.now() };
      save(list);
      return list[k];
    },
    remove(ids) {
      const drop = new Set(ids);
      recordDeleted(kind, ids);
      save(load().filter((x) => !drop.has(x.id)));
    },
    importItems(items) {
      const list = load();
      const have = new Set(list.map((x) => x.id));
      const fresh = items.map(upgrade).filter((x) => !have.has(x.id));
      save([...fresh, ...list]);
      return fresh.length;
    },
    useItems() {
      const [list, set] = useState(load);
      useEffect(() => {
        const on = () => set(load());
        window.addEventListener(event, on);
        window.addEventListener('storage', on);
        return () => {
          window.removeEventListener(event, on);
          window.removeEventListener('storage', on);
        };
      }, []);
      return list;
    },
  };
}
