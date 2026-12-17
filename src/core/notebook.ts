/**
 * Notebook: study sheets saved from vid-translate (vocabulary, grammar notes,
 * summary, chapters), kept in localStorage, sorted by #tags, exportable as Markdown.
 */
import { useEffect, useState } from 'react';
import { getLanguage } from './registry';
import { markDirty, recordDeleted } from './tombstones';

export interface NoteVocab {
  term: string;
  surface?: string;
  reading?: string;
  pos?: string;
  level?: string;
  article?: string;
  plural?: string;
  meaning_zh?: string;
  meaning_en?: string;
  collocation?: string;
  tip?: string;
  example?: string;
  example_translation?: string;
  example_english?: string;
  sentence?: string;
  sentence_zh?: string;
  start?: number;
}

export interface NoteGrammar {
  title: string;
  quote?: string;
  explanation: string;
  sentence?: string;
  sentence_zh?: string;
  start?: number;
}

export interface NoteSection {
  language: string;
  level: string;
  vocab: NoteVocab[];
  notes: NoteGrammar[];
}

export interface NotebookEntry {
  id: string;
  /** vid-translate job id, to update instead of duplicating. */
  sourceId?: string;
  title: string;
  url?: string;
  youtubeId?: string;
  language: string;
  overview?: { summary?: string; points?: string[]; chapters?: { start: number; title: string }[] };
  sections: NoteSection[];
  tags: string[];
  /** Where it came from (page origin), shown before saving. */
  from?: string;
  savedAt: number;
  updatedAt?: number;
}

const KEY = 'sound-atlas:notebook';
const EVENT = 'sound-atlas:notebook-changed';

export const LANG_TAG: Record<string, string> = {
  ko: '韓文', ja: '日文', zh: '中文', en: '英文', de: '德文', fr: '法文', es: '西班牙文', it: '義大利文',
};

export function loadNotebook(): NotebookEntry[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function saveNotebook(list: NotebookEntry[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    throw new Error('瀏覽器儲存空間滿了：先匯出 Markdown 或備份，再刪掉舊筆記。');
  }
  markDirty();
  window.dispatchEvent(new Event(EVENT));
}
const save = saveNotebook;

export function useNotebook(): NotebookEntry[] {
  const [list, set] = useState(loadNotebook);
  useEffect(() => {
    const on = () => set(loadNotebook());
    window.addEventListener(EVENT, on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener('storage', on);
    };
  }, []);
  return list;
}

/** Tags are single words: spaces and # removed (TOPIK 2–3 → TOPIK2–3). */
export const normTag = (t: string) => t.replace(/^#+/, '').replace(/\s+/g, '').trim();

export function autoTags(e: Pick<NotebookEntry, 'sections' | 'url' | 'youtubeId' | 'language'>): string[] {
  const tags = new Set<string>();
  for (const s of e.sections) {
    tags.add(LANG_TAG[s.language] ?? s.language);
    if (s.level) tags.add(normTag(s.level));
  }
  if (!e.sections.length && e.language) tags.add(LANG_TAG[e.language] ?? e.language);
  if (e.youtubeId) tags.add('YouTube');
  else if (e.url) {
    try {
      tags.add(new URL(e.url).hostname.replace(/^www\./, '').split('.')[0]);
    } catch { /* not a URL */ }
  }
  return [...tags].filter(Boolean);
}

const str = (v: unknown) => (typeof v === 'string' ? v : v == null ? '' : String(v));
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {});

const VOCAB_KEYS: (keyof NoteVocab)[] = [
  'term', 'surface', 'reading', 'pos', 'level', 'article', 'plural', 'meaning_zh', 'meaning_en', 'collocation',
  'tip', 'example', 'example_translation', 'example_english', 'sentence', 'sentence_zh',
];

/** Validate a vid-translate study.json payload; throws with a readable message. */
export function fromStudy(data: unknown, from?: string): NotebookEntry {
  const d = obj(data);
  if (d.format !== 'vid-translate-study/1') throw new Error('這不是 vid-translate 的教材資料。');
  const sections: NoteSection[] = arr(d.sections).map((raw) => {
    const s = obj(raw);
    return {
      language: str(s.language),
      level: str(s.level),
      vocab: arr(s.vocab).map((rv) => {
        const v = obj(rv);
        const out: NoteVocab = { term: str(v.term) };
        for (const k of VOCAB_KEYS) if (k !== 'term' && str(v[k])) (out as unknown as Record<string, string>)[k] = str(v[k]);
        out.start = num(v.start);
        return out;
      }).filter((v) => v.term),
      notes: arr(s.notes).map((rn) => {
        const n = obj(rn);
        return { title: str(n.title), quote: str(n.quote), explanation: str(n.explanation), sentence: str(n.sentence), sentence_zh: str(n.sentence_zh), start: num(n.start) };
      }).filter((n) => n.title && n.explanation),
    };
  });
  const ov = obj(d.overview);
  const entry: NotebookEntry = {
    id: crypto.randomUUID(),
    sourceId: str(d.id) || undefined,
    title: str(d.title) || '（未命名影片）',
    url: /^https?:\/\//.test(str(d.url)) ? str(d.url) : undefined,
    youtubeId: /^[\w-]{6,20}$/.test(str(d.youtube_id)) ? str(d.youtube_id) : undefined,
    language: str(d.language),
    overview: d.overview ? {
      summary: str(ov.summary),
      points: arr(ov.points).map(str).filter(Boolean),
      chapters: arr(ov.chapters).map((c) => ({ start: num(obj(c).start) ?? 0, title: str(obj(c).title) })).filter((c) => c.title),
    } : undefined,
    sections,
    tags: [],
    from,
    savedAt: Date.now(),
  };
  entry.tags = autoTags(entry);
  return entry;
}

/** Save; an entry from the same vid-translate job replaces the old one but keeps its tags. */
export function saveEntry(e: NotebookEntry): NotebookEntry {
  const list = loadNotebook();
  const old = e.sourceId ? list.find((x) => x.sourceId === e.sourceId) : undefined;
  const entry = { ...(old ? { ...e, id: old.id, tags: [...new Set([...old.tags, ...e.tags])] } : e), updatedAt: Date.now() };
  save([entry, ...list.filter((x) => x.id !== entry.id)]);
  return entry;
}

export function updateEntry(id: string, patch: Partial<NotebookEntry>) {
  save(loadNotebook().map((x) => (x.id === id ? { ...x, ...patch, updatedAt: Date.now() } : x)));
}

export function removeEntry(id: string) {
  recordDeleted('notebook', [id]);
  save(loadNotebook().filter((x) => x.id !== id));
}

export function importBackup(data: unknown): number {
  const incoming = arr(data).filter((x): x is NotebookEntry => !!obj(x).id && Array.isArray(obj(x).sections));
  const list = loadNotebook();
  const have = new Set(list.map((x) => x.id));
  const fresh = incoming.filter((x) => !have.has(x.id));
  save([...fresh, ...list]);
  return fresh.length;
}

// ------------------------------------------------------------------ filters

export function entryText(e: NotebookEntry): string {
  return [e.title, ...e.tags, e.overview?.summary ?? '', ...e.sections.flatMap((s) => [
    ...s.vocab.flatMap((v) => [v.term, v.reading ?? '', v.meaning_zh ?? '', v.meaning_en ?? '']),
    ...s.notes.flatMap((n) => [n.title, n.explanation]),
  ])].join('\n').toLowerCase();
}

export function filterEntries(list: NotebookEntry[], tags: string[], query: string): NotebookEntry[] {
  const q = query.trim().toLowerCase();
  return list.filter((e) => tags.every((t) => e.tags.includes(t)) && (!q || entryText(e).includes(q)));
}

export function tagCounts(list: NotebookEntry[]): [string, number][] {
  const m = new Map<string, number>();
  for (const e of list) for (const t of e.tags) m.set(t, (m.get(t) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

// ------------------------------------------------------------------ markdown

export const clock = (s = 0) => {
  const t = Math.floor(s);
  const h = Math.floor(t / 3600);
  const m = Math.floor(t / 60) % 60;
  return `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(t % 60).padStart(2, '0')}`;
};

/** Link to a moment of the video when the site supports it (YouTube). */
export function timeLink(e: NotebookEntry, start?: number): string | undefined {
  if (start == null) return undefined;
  if (e.youtubeId) return `https://www.youtube.com/watch?v=${e.youtubeId}&t=${Math.floor(start)}s`;
  return undefined;
}

const md = (s = '') => s.replace(/([\\`*_[\]<>|])/g, '\\$1').replace(/\n+/g, ' ');
const yaml = (s: string) => JSON.stringify(s);

export function toMarkdown(e: NotebookEntry): string {
  const out: string[] = [
    '---',
    `title: ${yaml(e.title)}`,
    ...(e.url ? [`source: ${yaml(e.url)}`] : []),
    `language: ${e.language || e.sections[0]?.language || ''}`,
    `levels: [${e.sections.map((s) => yaml(s.level)).join(', ')}]`,
    `tags: [${e.tags.map((t) => yaml(normTag(t))).join(', ')}]`,
    `saved: ${new Date(e.savedAt).toISOString().slice(0, 10)}`,
    '---',
    '',
    `# ${md(e.title)}`,
    '',
  ];
  if (e.url) out.push(`[看影片](${e.url})`, '');
  const ov = e.overview;
  if (ov?.summary || ov?.points?.length) {
    out.push('## 摘要', '');
    if (ov.summary) out.push(md(ov.summary), '');
    for (const p of ov.points ?? []) out.push(`- ${md(p)}`);
    if (ov.points?.length) out.push('');
  }
  if (ov?.chapters?.length) {
    out.push('## 章節', '');
    for (const c of ov.chapters) {
      const link = timeLink(e, c.start);
      out.push(`- ${link ? `[${clock(c.start)}](${link})` : clock(c.start)} ${md(c.title)}`);
    }
    out.push('');
  }
  for (const s of e.sections) {
    const lang = getLanguage(s.language);
    const name = LANG_TAG[s.language] ?? s.language;
    if (s.vocab.length) {
      out.push(`## 單字（${name} ${s.level}）`, '');
      for (const v of s.vocab) {
        const pron = lang?.analyze ? lang.analyze(v.term).output : '';
        const head = [
          `**${md(v.article ? `${v.article} ${v.term}` : v.term)}**`,
          v.reading ? `（${md(v.reading)}）` : '',
          pron && pron !== v.term ? ` [${md(pron)}]` : '',
          v.pos ? ` · ${md(v.pos)}` : '',
          v.level ? ` · ${md(v.level)}` : '',
        ].join('');
        out.push(`### ${head}`, '');
        const meaning = [v.meaning_zh, v.meaning_en].filter(Boolean).map(md).join(' / ');
        if (meaning) out.push(`- 意思：${meaning}`);
        if (v.plural) out.push(`- 複數：${md(v.plural)}`);
        if (v.sentence) {
          const link = timeLink(e, v.start);
          const at = v.start != null ? (link ? `[${clock(v.start)}](${link})` : clock(v.start)) : '';
          out.push(`- 原句${at ? `（${at}）` : ''}：${md(v.sentence)}${v.sentence_zh ? ` — ${md(v.sentence_zh)}` : ''}`);
        }
        const exTr = v.example_translation || v.example_english;
        if (v.example) out.push(`- 例句：${md(v.example)}${exTr ? ` — ${md(exTr)}` : ''}`);
        if (v.collocation) out.push(`- 搭配：${md(v.collocation)}`);
        if (v.tip) out.push(`- 提示：${md(v.tip)}`);
        out.push('');
      }
    }
    if (s.notes.length) {
      out.push(`## 文法（${name}）`, '');
      for (const n of s.notes) {
        out.push(`### ${md(n.title)}`, '');
        if (n.quote || n.sentence) out.push(`> ${md(n.sentence || n.quote)}${n.sentence_zh ? `  \n> ${md(n.sentence_zh)}` : ''}`, '');
        out.push(md(n.explanation), '');
      }
    }
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

export const fileName = (title: string) => title.replace(/[\\/:*?"<>|#^[\]]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'note';
