import { beforeEach, describe, expect, it, vi } from 'vitest';

const kept = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k),
});
const { importPieceMemos, loadPieceMemos, setPieceMemo } = await import('./pieceMemos');
const { loadDeleted } = await import('./tombstones');
const zer = { id: 'de:pre:zer', lang: 'de', piece: 'zer-' };

describe('memos for pieces of words', () => {
  beforeEach(() => kept.clear());
  it('are written, changed and removed under the id of the piece', () => {
    setPieceMemo(zer, '  撕紙的聲音 ');
    expect(loadPieceMemos()).toMatchObject([{ ...zer, memo: '撕紙的聲音' }]);
    setPieceMemo(zer, '碎掉');
    expect(loadPieceMemos()).toMatchObject([{ id: zer.id, memo: '碎掉' }]);
    setPieceMemo(zer, ' ');
    expect(loadPieceMemos()).toEqual([]);
    expect(loadDeleted('pieces')).toHaveProperty([zer.id]);
  });
  it('an empty field left empty changes nothing', () => {
    setPieceMemo(zer, '');
    expect(kept.size).toBe(0);
  });
  it('a backup adds only pieces that have no line yet', () => {
    setPieceMemo(zer, '這裡的');
    expect(importPieceMemos([{ ...zer, memo: '備份的', createdAt: 1 }, { ...zer, id: 'de:root:werfen', piece: 'werfen', memo: '丟', createdAt: 1 }])).toBe(1);
    expect(loadPieceMemos().find((x) => x.id === zer.id)!.memo).toBe('這裡的');
  });
});
