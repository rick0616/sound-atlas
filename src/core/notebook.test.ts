import { beforeEach, describe, expect, it } from 'vitest';
import { filterEntries, fromStudy, loadNotebook, saveEntry, tagCounts, toMarkdown } from './notebook';

const store = new Map<string, string>();
Object.assign(globalThis, {
  localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) },
  window: Object.assign(new EventTarget(), {}),
});

const study = {
  format: 'vid-translate-study/1', id: 'job1', title: '韓綜 EP.1 | 測試', url: 'https://www.youtube.com/watch?v=abcdefghijk',
  youtube_id: 'abcdefghijk', language: 'ko', target: 'zh-TW', created: 0,
  overview: { summary: '一群人去旅行。', points: ['重點一'], chapters: [{ start: 65, title: '出發' }] },
  sections: [{
    language: 'ko', level: 'TOPIK 2–3',
    vocab: [{ term: '학교', surface: '학교에서', pos: '名詞', level: 'TOPIK 2', meaning_zh: '學校', meaning_en: 'school', sentence: '학교에서 만나요', sentence_zh: '在學校見', start: 83.2, example: '학교에 가요.', example_translation: '去學校。', evil: '<script>' }],
    notes: [{ title: '-에서', quote: '학교에서', explanation: '表示動作地點。', start: 83.2 }, { title: '', explanation: 'dropped' }],
  }],
};

beforeEach(() => store.clear());

describe('notebook', () => {
  it('imports a vid-translate study sheet with automatic tags and drops unknown fields', () => {
    const e = fromStudy(study, 'http://127.0.0.1:8770');
    expect(e.tags).toEqual(['韓文', 'TOPIK2–3', 'YouTube']);
    expect(e.sections[0].vocab[0]).not.toHaveProperty('evil');
    expect(e.sections[0].notes).toHaveLength(1);
    expect(() => fromStudy({ format: 'other' })).toThrow();
  });

  it('re-saving the same job replaces it and keeps user tags', () => {
    const first = saveEntry({ ...fromStudy(study), tags: ['韓文', '綜藝'] });
    saveEntry(fromStudy(study));
    const list = loadNotebook();
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe(first.id);
    expect(list[0].tags).toContain('綜藝');
  });

  it('filters by tags (all must match) and text', () => {
    const a = fromStudy(study);
    const b = { ...fromStudy({ ...study, id: 'job2', title: 'Nachrichten', youtube_id: '', url: 'https://www.tagesschau.de/x', sections: [{ ...study.sections[0], language: 'de', level: 'B1' }] }) };
    expect(b.tags).toEqual(['德文', 'B1', 'tagesschau']);
    expect(filterEntries([a, b], ['韓文'], '')).toEqual([a]);
    expect(filterEntries([a, b], [], 'school')).toHaveLength(2);
    expect(filterEntries([a, b], ['德文', 'YouTube'], '')).toEqual([]);
    expect(tagCounts([a, b])[0]).toEqual(['B1', 1]);
  });

  it('writes Markdown with YAML front matter, pronunciation and timestamp links', () => {
    const text = toMarkdown(fromStudy(study));
    expect(text).toMatch(/^---\ntitle: "韓綜 EP.1 \| 測試"\n/);
    expect(text).toContain('tags: ["韓文", "TOPIK2–3", "YouTube"]');
    expect(text).toContain('# 韓綜 EP.1 \\| 測試');
    expect(text).toContain('### **학교** [학꾜] · 名詞 · TOPIK 2');
    expect(text).toContain('- 原句（[1:23](https://www.youtube.com/watch?v=abcdefghijk&t=83s)）：학교에서 만나요 — 在學校見');
    expect(text).toContain('- [1:05](https://www.youtube.com/watch?v=abcdefghijk&t=65s) 出發');
    expect(text).toContain('## 文法（韓文）');
  });
});
