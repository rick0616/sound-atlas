import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  clock, fileName, filterEntries, fromStudy, importBackup, LANG_TAG, loadNotebook, normTag, removeEntry, saveEntry,
  tagCounts, timeLink, toMarkdown, updateEntry, useNotebook, type NotebookEntry, type NoteVocab,
} from '../core/notebook';
import { addCard, analyzeWithReading, cardKey, collectsCards, download, joinPos, useCards, type CardDraft } from '../core/cards';
import { getLanguage } from '../core/registry';
import { speak } from '../core/tts';
import type { Analysis, LanguageModule } from '../core/types';

const TTS: Record<string, string> = { ko: 'ko-KR', ja: 'ja-JP', zh: 'zh-TW', en: 'en-US', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', it: 'it-IT' };
const TRUST_KEY = 'sound-atlas:trusted-origins';
const trusted = (): string[] => {
  try { return JSON.parse(localStorage.getItem(TRUST_KEY) ?? '[]'); } catch { return []; }
};
const stamp = () => new Date().toISOString().slice(0, 10);

export default function Notebook() {
  const { id } = useParams();
  const location = useLocation();
  // vid-translate adds ?t=<time> on every send, so a fresh Receive listens each time
  if (id === 'receive') return <Receive key={location.key} />;
  if (id) return <Entry id={id} />;
  return <List />;
}

// ------------------------------------------------------------------ list

function List() {
  const all = useNotebook();
  const [tags, setTags] = useState<string[]>([]);
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const shown = filterEntries(all, tags, q);
  const counts = tagCounts(all);
  const toggle = (t: string) => setTags((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));

  const importFile = async (f: File) => {
    try {
      const data = JSON.parse(await f.text());
      if (Array.isArray(data)) setMsg(`匯入 ${importBackup(data)} 則筆記。`);
      else setMsg(`已儲存「${saveEntry(fromStudy(data, f.name)).title}」。`);
    } catch (e) {
      setMsg((e as Error).message || '讀不懂這個檔案。');
    }
  };

  return (
    <section>
      <h1>筆記本 <small className="muted">{all.length} 則</small></h1>
      <p className="lead">vid-translate 做好教材後按「存到 Sound Atlas」，單字、文法、摘要就會存在這裡。用 #標籤 篩選，單字可以點來看發音與詞源，也能匯出 Markdown（Obsidian 可用）。</p>

      <div className="toolbar">
        <input className="grow" value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜尋標題、單字、意思、文法…" aria-label="搜尋筆記" />
        <button className="btn" disabled={!shown.length} onClick={() => download(`sound-atlas-notebook-${stamp()}.md`, shown.map(toMarkdown).join('\n---\n\n'), 'text/markdown')}>
          匯出 Markdown（{shown.length}）
        </button>
        <button className="btn" disabled={!all.length} onClick={() => download(`sound-atlas-notebook-${stamp()}.json`, JSON.stringify(loadNotebook(), null, 1), 'application/json')}>備份</button>
        <button className="btn" onClick={() => file.current?.click()}>匯入</button>
        <input ref={file} type="file" accept=".json,application/json" hidden onChange={(e) => { if (e.target.files?.[0]) importFile(e.target.files[0]); e.target.value = ''; }} />
      </div>
      {msg ? <p className="banner">{msg}</p> : null}

      {counts.length ? (
        <div className="tag-bar">
          {counts.map(([t, n]) => (
            <button key={t} type="button" className={`tag ${tags.includes(t) ? 'on' : ''}`} onClick={() => toggle(t)}>
              #{t} <small>{n}</small>
            </button>
          ))}
          {tags.length ? <button type="button" className="link-btn small" onClick={() => setTags([])}>清除篩選</button> : null}
        </div>
      ) : null}

      {shown.length ? (
        <div className="cards">
          {shown.map((e) => (
            <Link key={e.id} to={`/notebook/${e.id}`} className="card">
              <div className="card-title">{e.title}</div>
              <p>
                {e.sections.map((s) => `${LANG_TAG[s.language] ?? s.language} ${s.vocab.length} 字・${s.notes.length} 則文法`).join('；') || '沒有單字'}
              </p>
              <div className="tag-row">{e.tags.map((t) => <span key={t} className="tag static">#{t}</span>)}</div>
              <small className="muted">{new Date(e.createdAt).toLocaleDateString()}</small>
            </Link>
          ))}
        </div>
      ) : all.length ? (
        <p className="empty">沒有符合的筆記。</p>
      ) : (
        <div className="empty">
          <p>還沒有筆記。在 vid-translate 做好「教材（PDF＋單字卡）」之後，按下載列裡的「存到 Sound Atlas」。</p>
          <p className="muted">也可以把 vid-translate 的 <code>study.json</code> 或筆記本備份用「匯入」放進來。</p>
        </div>
      )}
    </section>
  );
}

// ------------------------------------------------------------------ receive from vid-translate

function Receive() {
  const nav = useNavigate();
  const [entry, setEntry] = useState<NotebookEntry | null>(null);
  const [err, setErr] = useState('');
  const [remember, setRemember] = useState(false);
  const got = useRef(false);

  useEffect(() => {
    const on = (ev: MessageEvent) => {
      if (ev.data?.type !== 'vid-translate:study') return;
      (ev.source as Window | null)?.postMessage({ type: 'sound-atlas:ack' }, ev.origin === 'null' ? '*' : ev.origin);
      if (got.current) return;
      got.current = true;
      try {
        const e = fromStudy(ev.data.data, ev.origin);
        if (trusted().includes(ev.origin)) nav(`/notebook/${saveEntry(e).id}`, { replace: true });
        else setEntry(e);
      } catch (x) {
        setErr((x as Error).message);
      }
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, [nav]);

  if (err) return <p className="banner">{err}</p>;
  if (!entry) return <p className="empty">等待 vid-translate 傳送教材…（如果一直停在這裡，回到 vid-translate 再按一次「存到 Sound Atlas」）</p>;
  const vocab = entry.sections.reduce((n, s) => n + s.vocab.length, 0);
  const notes = entry.sections.reduce((n, s) => n + s.notes.length, 0);
  return (
    <section className="rule">
      <h1>儲存這份教材？</h1>
      <p className="lead">「{entry.title}」：{vocab} 個單字、{notes} 則文法{entry.overview?.summary ? '、摘要' : ''}。</p>
      <p className="muted small">來自 {entry.from}　標籤：{entry.tags.map((t) => `#${t}`).join(' ')}</p>
      <label className="check"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> 以後自動儲存來自 {entry.from} 的教材</label>
      <div className="toolbar">
        <button
          className="btn primary"
          onClick={() => {
            if (remember && entry.from) localStorage.setItem(TRUST_KEY, JSON.stringify([...new Set([...trusted(), entry.from])]));
            nav(`/notebook/${saveEntry(entry).id}`, { replace: true });
          }}
        >
          儲存到筆記本
        </button>
        <Link className="btn" to="/notebook">取消</Link>
      </div>
    </section>
  );
}

// ------------------------------------------------------------------ one entry

function TagEditor({ entry }: { entry: NotebookEntry }) {
  const [draft, setDraft] = useState('');
  const add = () => {
    const fresh = draft.split(/[\s,，]+/).map(normTag).filter(Boolean);
    if (fresh.length) updateEntry(entry.id, { tags: [...new Set([...entry.tags, ...fresh])] });
    setDraft('');
  };
  return (
    <div className="tag-bar">
      {entry.tags.map((t) => (
        <span key={t} className="tag on">
          #{t}
          <button type="button" aria-label={`移除 #${t}`} onClick={() => updateEntry(entry.id, { tags: entry.tags.filter((x) => x !== t) })}>×</button>
        </span>
      ))}
      <input
        className="tag-input" value={draft} placeholder="#加標籤（Enter）" aria-label="加標籤"
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); add(); } }}
        onBlur={add}
      />
    </div>
  );
}

/** The card a noted word makes: the note's own meaning and sentence, plus what the language's word lists know. */
function noteCard(mod: LanguageModule, v: NoteVocab, source: string, analysis?: Analysis): CardDraft {
  const read = analysis && !analysis.unread ? analysis : undefined;
  const noted = v.article ? `${v.article} ${v.term}` : undefined;
  const info = mod.cardFor?.({ text: v.term, gloss: '', ...(noted ? { say: noted } : {}) });
  const say = info ? info.say : noted;
  const pos = v.pos || joinPos(info?.pos);
  return {
    lang: mod.code, word: v.surface || v.term, lemma: info?.lemma ?? v.term,
    ...(say ? { say } : {}), ...(info?.sense ? { sense: info.sense } : {}),
    pron: read?.output ?? '', roman: read?.romanization ?? '', ...(pos ? { pos } : {}),
    meaning: v.meaning_zh || v.meaning_en || '', ...(info?.writing ? { writing: info.writing } : {}), related: info?.related ?? [],
    sentence: v.sentence, translation: v.sentence_zh, source,
  };
}

function VocabRow({ entry, lang, v }: { entry: NotebookEntry; lang: string; v: NoteVocab }) {
  const mod = getLanguage(lang);
  const cards = useCards(lang);
  // A Japanese term in 漢字 is read from its kana reading (学校 → がっこう).
  const analysis = useMemo(() => (mod ? analyzeWithReading(mod, v.term, v.reading) : undefined), [mod, v.term, v.reading]);
  const pron = analysis && !analysis.unread ? analysis.output : '';
  const src = `${entry.title}${v.start != null ? ` ${clock(v.start)}` : ''}`;
  const lookup = mod?.analyze
    ? `/${lang}/lookup?${new URLSearchParams({ q: v.surface || v.term, lemma: v.term, ...(v.reading ? { r: v.reading } : {}), ...(v.sentence ? { ctx: v.sentence } : {}), ...(v.sentence_zh ? { tr: v.sentence_zh } : {}), src })}`
    : null;
  const card = mod && collectsCards(mod) ? noteCard(mod, v, src, analysis) : undefined;
  const saved = !!card && cards.some((c) => cardKey(c) === cardKey(card));
  const at = timeLink(entry, v.start);
  return (
    <div className="vocab-row">
      <div className="row">
        {lookup ? <Link to={lookup} className="card-word">{v.article ? `${v.article} ` : ''}{v.term}</Link> : <b className="card-word">{v.article ? `${v.article} ` : ''}{v.term}</b>}
        {v.reading ? <span className="muted">{v.reading}</span> : null}
        {pron && pron !== v.term ? <span className="chip-pron">[{pron}]</span> : null}
        {TTS[lang] ? <button type="button" className="speak" aria-label={`播放 ${v.term}`} onClick={() => speak(v.term, TTS[lang])}>🔊</button> : null}
        {v.pos ? <small className="badge">{v.pos}</small> : null}
        {v.level ? <small className="badge">{v.level}</small> : null}
        {card ? (
          saved ? <small className="muted">已在單字卡 ✓</small> : (
            <button
              type="button" className="link-btn small"
              onClick={() => addCard(card)}
            >＋ 單字卡</button>
          )
        ) : null}
      </div>
      <div>{[v.meaning_zh, v.meaning_en].filter(Boolean).join(' / ')}{v.plural ? `（複數 ${v.plural}）` : ''}</div>
      {v.sentence ? (
        <div className="small">
          {v.start != null ? (at ? <a href={at} target="_blank" rel="noreferrer noopener">{clock(v.start)}</a> : <span className="muted">{clock(v.start)}</span>) : null}
          {' '}「{v.sentence}」<span className="muted">{v.sentence_zh}</span>
        </div>
      ) : null}
      {v.example ? <div className="small muted">例：{v.example}　{v.example_translation || v.example_english}</div> : null}
      {v.collocation ? <div className="small muted">搭配：{v.collocation}</div> : null}
      {v.tip ? <div className="small muted">提示：{v.tip}</div> : null}
    </div>
  );
}

function Entry({ id }: { id: string }) {
  const nav = useNavigate();
  const entry = useNotebook().find((e) => e.id === id);
  if (!entry) return <p className="empty">找不到這則筆記。<Link to="/notebook">回筆記本</Link></p>;
  const ov = entry.overview;
  return (
    <article className="notebook-entry">
      <p className="muted small"><Link to="/notebook">← 筆記本</Link></p>
      <h1>{entry.title}</h1>
      <p className="muted small">
        {entry.url ? <><a href={entry.url} target="_blank" rel="noreferrer noopener">看影片 ↗</a>　</> : null}
        存於 {new Date(entry.createdAt).toLocaleString()}
      </p>
      <TagEditor entry={entry} />
      <div className="toolbar">
        <button className="btn" onClick={() => download(`${fileName(entry.title)}.md`, toMarkdown(entry), 'text/markdown')}>下載 Markdown</button>
        <button className="btn" onClick={() => navigator.clipboard?.writeText(toMarkdown(entry))}>複製 Markdown</button>
        <button className="btn danger" onClick={() => { if (confirm(`刪除「${entry.title}」這則筆記？`)) { removeEntry(entry.id); nav('/notebook'); } }}>刪除</button>
      </div>

      {ov?.summary || ov?.points?.length ? (
        <>
          <h2>摘要</h2>
          {ov.summary ? <p>{ov.summary}</p> : null}
          {ov.points?.length ? <ul>{ov.points.map((p) => <li key={p}>{p}</li>)}</ul> : null}
        </>
      ) : null}
      {ov?.chapters?.length ? (
        <>
          <h2>章節</h2>
          <ul className="chapters">
            {ov.chapters.map((c) => {
              const at = timeLink(entry, c.start);
              return <li key={c.start + c.title}>{at ? <a href={at} target="_blank" rel="noreferrer noopener">{clock(c.start)}</a> : clock(c.start)} {c.title}</li>;
            })}
          </ul>
        </>
      ) : null}

      {entry.sections.map((s) => (
        <section key={s.language + s.level}>
          {s.vocab.length ? (
            <>
              <h2>單字 <small className="muted">{LANG_TAG[s.language] ?? s.language} {s.level}・{s.vocab.length}</small></h2>
              <div className="card-list">{s.vocab.map((v, k) => <VocabRow key={v.term + k} entry={entry} lang={s.language} v={v} />)}</div>
            </>
          ) : null}
          {s.notes.length ? (
            <>
              <h2>文法 <small className="muted">{LANG_TAG[s.language] ?? s.language}</small></h2>
              {s.notes.map((n, k) => (
                <div key={n.title + k} className="grammar-note">
                  <h3>{n.title}</h3>
                  {n.sentence || n.quote ? <blockquote>{n.sentence || n.quote}{n.sentence_zh ? <div className="muted">{n.sentence_zh}</div> : null}</blockquote> : null}
                  <p>{n.explanation}</p>
                </div>
              ))}
            </>
          ) : null}
        </section>
      ))}
    </article>
  );
}
