/** 句子本 (core/quotes.ts): `/:lang/quotes` keeps sentences and lists them, `/:lang/quotes/:id` takes one apart and has it imitated. */
import { useEffect, useMemo, useRef, useState, type ClipboardEvent, type ReactNode } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { MemoField, useMemoDraft } from '../components/CardMemo';
import { hlStyle, QuoteText, ReasonTags, SourceTag } from '../components/QuoteBits';
import { OfflineNote } from '../components/OfflineNote';
import { PiperOffer } from '../components/PiperVoice';
import { SpeakButton } from '../components/Speak';
import { piperLang } from '../core/piper/voices';
import { download } from '../core/cards';
import {
  addQuotes, articleName, articlesOf, bookmarklet, cleanText, cleanUrl, clearSource, correctionPrompt, highlights, importQuotes, lastSource, loadQuotes, NEW_PER_DAY, paint,
  patternOf, quoteKey, quotesMarkdown, readPaste, reasonsOf, removeQuote, reviewable, siteOf, sourceLine, updateQuote, useQuotes, WHY, whyAt, WHYS, wordsOf,
  type Article, type Marks, type Quote, type Why,
} from '../core/quotes';
import { queue, statusLabel } from '../core/srs';
import { newId } from '../core/store';
import type { LanguageModule } from '../core/types';
import { useLang } from './useLang';

const enc = encodeURIComponent;
/** Sentences listed at a time. */
const PAGE = 50;
/** Articles opened or closed by hand, until the site is left: back from a sentence, the list is as it was. */
const folds = new Map<string, boolean>();

export default function Quotes() {
  const lang = useLang();
  const { id } = useParams();
  if (!lang) return <Navigate to="/" replace />;
  if (!lang.sentences) return <p className="empty">{lang.name}還沒有句子本。</p>;
  return id ? <One key={id} lang={lang} id={id} /> : <List key={lang.code} lang={lang} />;
}

/**
 * 為什麼收這句: a reason is picked like a pen, then the words that are the reason are
 * tapped with it. Without `text` (several sentences at once) there is nothing to tap.
 */
function Reasons({ lang, text = '', why, marks, onChange }: { lang: LanguageModule; text?: string; why: Why[]; marks?: Marks; onChange: (why: Why[], marks?: Marks) => void }) {
  const [picked, setPen] = useState<Why>();
  const pen = picked && why.includes(picked) ? picked : undefined;
  const at = whyAt(marks);
  const pick = (w: Why) => {
    if (w !== pen) {
      setPen(w);
      if (!why.includes(w)) onChange(WHYS.filter((x) => x === w || why.includes(x)), marks);
      return;
    }
    const left = why.filter((x) => x !== w);
    setPen(left[0]);
    onChange(left, marks && { ...marks, [w]: undefined });
  };
  return (
    <div className="why-pick">
      <div className="tag-row" role="group" aria-label="為什麼收這句">
        <span className="small muted">為什麼收這句</span>
        {WHYS.map((w) => <button key={w} type="button" className={`tag why-tag ${why.includes(w) ? `hl-${w}` : ''} ${w === pen ? 'pen' : ''}`} aria-pressed={why.includes(w)} onClick={() => pick(w)}>{WHY[w]}</button>)}
      </div>
      {!text ? null : pen ? (
        <>
          <p className="small muted">點句子裡的字，標成「{WHY[pen]}」；同一個字可以標好幾種。再點一次「{WHY[pen]}」就全部拿掉。</p>
          <div className="slots" lang={lang.code}>
            {wordsOf(text).map((w, k) => (/[\p{L}\p{N}]/u.test(w)
              ? <button key={k} type="button" className={`slot ${at.has(k) ? 'hl' : ''}`} style={at.has(k) ? hlStyle(at.get(k)!) : undefined} aria-pressed={!!at.get(k)?.includes(pen)} title={at.get(k)?.map((x) => WHY[x]).join('、')} onClick={() => onChange(why, paint(marks, k, pen))}>{w}</button>
              : <span key={k}>{w}</span>))}
          </div>
        </>
      ) : <p className="small muted">選一個，再點句子裡的字標起來，複習時一眼就看得到。</p>}
    </div>
  );
}

const Translate = ({ lang, text }: { lang: LanguageModule; text: string }) => (
  <a className="small-link" href={`https://translate.google.com/?sl=${lang.code}&tl=zh-TW&op=translate&text=${enc(text)}`} target="_blank" rel="noopener noreferrer">用 Google 翻譯看 ↗</a>
);

// ------------------------------------------------------------------ keeping a sentence

/** `given`: what came with the address, from the bookmarklet or another tool. */
function Keep({ lang, given, onSaved }: { lang: LanguageModule; given: { text: string; url: string; title: string }; onSaved: () => void }) {
  const quotes = useQuotes(lang.code);
  const [text, setText] = useState(given.text);
  /** Where this sentence is from, as given or typed (`named`: the name was); until then where the last one was, also after leaving the page. */
  const [own, setOwn] = useState<{ url: string; source: string; named: boolean } | undefined>(() => (
    given.text || given.url || given.title ? { url: given.url, source: given.title || articleName(quotes, given.url) || '', named: !!given.title } : undefined
  ));
  const last = lastSource(quotes);
  const { url = '', source = '' } = own ?? last ?? {};
  const [translation, setTranslation] = useState('');
  const [{ why, marks }, setReasons] = useState<{ why: Why[]; marks?: Marks }>({ why: [] });
  const [split, setSplit] = useState(false);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [msg, setMsg] = useState<ReactNode>('');
  const box = useRef<HTMLTextAreaElement>(null);

  const read = useMemo(() => readPaste(text), [text]);
  const list = useMemo(() => lang.sentences!(read.text), [lang, read]);
  const many = split && list.length > 1;
  const chosen = many ? list.filter((_, k) => picked.has(k)) : [cleanText(read.text)].filter(Boolean);
  const address = url.trim() || read.url || '';
  const badUrl = !!address && !cleanUrl(address);
  /** The rest of the form comes with a sentence to keep. */
  const typed = !!text.trim();

  /** Another address is another article: it has the name that was kept with it, not the last one's. */
  const setUrl = (to: string, keep = !!own?.named) => setOwn({ url: to, source: keep ? source : articleName(quotes, to) ?? '', named: keep });
  const from = (address?: string) => { if (address && address !== url) setUrl(address); };
  const change = (t: string) => {
    setText(t);
    setPicked(new Set());
    setMsg('');
    const next = readPaste(t);
    // Another number of words: the marked ones are no longer where they were.
    if (marks && wordsOf(next.text).length !== wordsOf(read.text).length) setReasons({ why });
    from(next.url);
  };
  const articles = useMemo(() => articlesOf(quotes).filter((a) => a.title), [quotes]);
  /** Articles to choose from while the source is not this sentence's own. */
  const recent = own && (url || source) ? [] : articles.filter((a) => own || !a.quotes.some((x) => x.id === last?.id)).slice(0, 3);
  const choose = (a: Article) => {
    const name = a.quotes.find((x) => x.source?.trim())?.source ?? '';
    setOwn({ url: a.url ?? '', source: name, named: !a.url });
  };
  const forget = () => { if (!own && last) clearSource(last.id); setOwn({ url: '', source: '', named: false }); };
  const paste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    // Into an empty field: the address goes where it belongs. Otherwise it is an ordinary edit.
    if (text.trim()) return;
    const p = readPaste(e.clipboardData.getData('text/plain'));
    if (!p.url) return;
    e.preventDefault();
    change(p.text);
    from(p.url);
  };
  const save = () => {
    const fresh = addQuotes(chosen.map((t) => ({ lang: lang.code, text: t, url: address, source, why, ...(many ? {} : { translation, marks }) })));
    const known = chosen.length - fresh.length;
    setMsg(fresh.length ? (
      <>
        已存 {fresh.length} 句{known ? `，${known} 句之前收過了` : ''}。{fresh.length === 1 ? <Link to={`/${lang.code}/quotes/${fresh[0].id}`}>抽出骨架、仿寫一句 →</Link> : null}
        {address || source ? ' 出處留著，可以接著貼同一篇的下一句。' : ''}
      </>
    ) : '這句之前收過了。');
    if (!fresh.length) return;
    setText('');
    setPicked(new Set());
    setTranslation('');
    setReasons({ why: [] });
    setOwn(undefined);
    onSaved();
    box.current?.focus();
  };

  return (
    <form className="tool-card quote-keep" onSubmit={(e) => { e.preventDefault(); if (chosen.length && !badUrl) save(); }}>
      <label className="field">
        <span>貼上{lang.name}句子（網址一起貼也可以，會自動分開）</span>
        <textarea ref={box} rows={3} value={text} lang={lang.code} onChange={(e) => change(e.target.value)} onPaste={paste} />
      </label>
      {list.length > 1 ? (
        <label className="small"><input type="checkbox" checked={split} onChange={(e) => setSplit(e.target.checked)} /> 拆成 {list.length} 句，只挑要存的</label>
      ) : null}
      {many ? (
        <div className="quote-split">
          <button type="button" className="link-btn small" onClick={() => setPicked(new Set(picked.size === list.length ? [] : list.keys()))}>{picked.size === list.length ? '全部取消' : '全選'}</button>
          {list.map((s, k) => (
            <label key={k}>
              <input type="checkbox" checked={picked.has(k)} onChange={() => setPicked((p) => { const n = new Set(p); if (!n.delete(k)) n.add(k); return n; })} />
              <span lang={lang.code}>{s}</span>
            </label>
          ))}
        </div>
      ) : null}
      {many || !typed ? null : (
        <label className="field">
          <span>中文意思（之後再補也行；有中文才能練回譯） {chosen[0] ? <Translate lang={lang} text={chosen[0]} /> : null}</span>
          <textarea rows={2} value={translation} onChange={(e) => setTranslation(e.target.value)} />
        </label>
      )}
      {typed ? (
        <>
          <Reasons lang={lang} text={many ? undefined : chosen[0]} why={why} marks={marks} onChange={(w, m) => setReasons({ why: w, marks: m })} />
          <div className="paste-meta">
            <label className="field"><span>原文網址</span><input inputMode="url" value={url} placeholder={read.url ?? 'https://…'} onChange={(e) => setUrl(e.target.value, own?.named || (!!source && !url))} aria-invalid={badUrl} /></label>
            <label className="field"><span>文章或雜誌名</span><input value={source} onChange={(e) => setOwn({ url, source: e.target.value, named: !!e.target.value })} placeholder="例如 Deutsch perfekt 5/2026" /></label>
          </div>
          {badUrl ? <p className="small quote-warn">這個網址讀不懂，請從瀏覽器網址列整串複製，或先留空。</p> : null}
          {!own && last ? <p className="small muted">出處沿用上一句的。不是同一篇？<button type="button" className="link-btn" onClick={forget}>清掉</button></p> : null}
          {recent.length ? (
            <div className="tag-row recent-articles">
              <span className="small muted">{url || source ? '改成最近收過的' : '最近收過的'}</span>
              {recent.map((a) => <button key={a.id} type="button" className="tag" title={[a.title, siteOf(a.url)].filter(Boolean).join('・')} onClick={() => choose(a)}>{a.title}</button>)}
            </div>
          ) : null}
          <div className="row">
            <button className="btn primary" disabled={!chosen.length || badUrl}>{many ? `存 ${chosen.length} 句` : '存進句子本'}</button>
          </div>
        </>
      ) : null}
      {!typed && (url || source) ? (
        <p className="small muted">下一句的出處：{sourceLine({ url, source }) || url}<button type="button" className="link-btn" onClick={forget}>清掉</button></p>
      ) : null}
      <p className="small quote-saved" role="status">{msg}</p>
    </form>
  );
}

/** React refuses javascript: addresses, which is what a bookmarklet is, so it is set on the element. */
function Bookmarklet({ lang }: { lang: LanguageModule }) {
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => { link.current?.setAttribute('href', bookmarklet(`${location.origin}${location.pathname}`, lang.code)); }, [lang]);
  return (
    <details className="help quote-help">
      <summary>不想複製貼上？從網頁直接收</summary>
      <p>
        把這個按鈕拖到瀏覽器的書籤列：<a ref={link} className="btn" onClick={(e) => e.preventDefault()}>＋ 句子本</a>
      </p>
      <p>之後在任何網頁選取一句，按一下書籤，就會帶著句子、文章標題和網址打開這一頁。沒看到書籤列：Chrome、Edge、Firefox 按 Ctrl/⌘＋Shift＋B，Safari 是 ⌘＋Shift＋B。</p>
      <p>手機上用貼的比較快：複製句子貼進來，再把網址貼到「原文網址」。</p>
    </details>
  );
}

// ------------------------------------------------------------------ list

function List({ lang }: { lang: LanguageModule }) {
  const quotes = useQuotes(lang.code);
  const piper = piperLang(lang.ttsLang);
  const [params, setParams] = useSearchParams();
  const [given] = useState(() => ({ text: params.get('text')?.trim() ?? '', url: params.get('url') ?? '', title: params.get('title')?.trim() ?? '' }));
  const [q, setQ] = useState('');
  const [why, setWhy] = useState<Why>();
  const [shown, setShown] = useState(PAGE);
  const [msg, setMsg] = useState('');
  const [, redraw] = useState(0);
  const file = useRef<HTMLInputElement>(null);

  const needle = q.trim().toLowerCase();
  const found = quotes.filter((x) => (!why || x.why?.includes(why))
    && (!needle || [x.text, x.translation, x.source, x.url, x.note, patternOf(x), ...(x.own ?? []).map((o) => o.text)].some((t) => t?.toLowerCase().includes(needle))));
  const hits = new Set(found);
  const articles = articlesOf(quotes).map((a) => ({ ...a, hits: a.quotes.filter((x) => hits.has(x)) })).filter((a) => a.hits.length);
  let room = shown;
  const page = articles.filter((a) => { const fits = room > 0; room -= a.hits.length; return fits; });
  const rest = found.length - page.reduce((n, a) => n + a.hits.length, 0);
  // Open to begin with: the latest article, and with a filter on every one that has a match.
  const filter = needle || why ? `${why ?? ''}|${needle}|` : '';
  const latest = articles.find((a) => a.quotes.length > 1)?.id;
  const isOpen = (id: string) => folds.get(filter + id) ?? (!!filter || id === latest);
  const toggle = (id: string) => { folds.set(filter + id, !isOpen(id)); redraw((n) => n + 1); };
  const now = Date.now();
  const ready = reviewable(quotes);
  const due = queue(ready, now, NEW_PER_DAY);
  const toDo = due.newCount + due.reviewCount + ready.filter((x) => x.srs?.state === 'learning' && x.srs.due <= now).length;
  const stamp = new Date().toISOString().slice(0, 10);

  const load = async (f: File) => {
    try {
      const data = JSON.parse(await f.text());
      const list: Quote[] = Array.isArray(data) ? data : data?.quotes;
      if (!Array.isArray(list)) throw new Error();
      const have = new Set(loadQuotes().map(quoteKey));
      const n = importQuotes(list.filter((x) => x?.id && typeof x.text === 'string' && typeof x.lang === 'string' && !have.has(quoteKey(x))));
      setMsg(`匯入 ${n} 句${list.length > n ? `，${list.length - n} 句已經有了` : ''}。`);
    } catch (e) {
      setMsg((e as Error).message && !(e instanceof SyntaxError) ? (e as Error).message : '這個檔案不是句子本的備份。文字檔請直接複製貼到上面，再勾「拆成幾句」。');
    }
  };

  return (
    <section className="quotes">
      <h1>句子本 <small className="muted">{quotes.length} 句</small></h1>
      <p className="lead">讀到寫得好的句子就收進來：抽出骨架，照著寫一句自己的，再隔幾天看中文寫回{lang.name}。出處的小標籤可以點回原文。</p>

      {quotes.length ? (
        <div className="study-panel">
          <p className="review-counts" aria-label="今天要練">
            <span className="n-new">新句 {due.newCount}</span>
            <span className="n-learn">學習中 {due.learningCount}</span>
            <span className="n-review">待複習 {due.reviewCount}</span>
          </p>
          {ready.length ? <Link className={`btn ${toDo ? 'primary' : ''}`} to={`/${lang.code}/quotes/review`}>{toDo ? '開始回譯' : '今天練完了'}</Link> : null}
          {ready.length < quotes.length ? <span className="small muted">{quotes.length - ready.length} 句還沒有中文，補上才會排進回譯。</span> : null}
          <OfflineNote code={lang.code} />
        </div>
      ) : null}
      {quotes.length && piper ? <PiperOffer lang={piper} /> : null}

      <Keep lang={lang} given={given} onSaved={() => { if (params.size) setParams({}, { replace: true }); }} />
      <Bookmarklet lang={lang} />

      {quotes.length ? (
        <>
          <div className="toolbar">
            <input className="grow" value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE); }} placeholder="搜尋句子、中文、出處、筆記…" aria-label="搜尋句子" />
            <button className="btn" onClick={() => download(`sound-atlas-quotes-${lang.code}-${stamp}.md`, quotesMarkdown(lang.name, found), 'text/markdown')}>匯出 Markdown（{found.length}）</button>
            <button className="btn" onClick={() => download(`sound-atlas-quotes-${stamp}.json`, JSON.stringify({ quotes: loadQuotes() }, null, 1), 'application/json')}>備份</button>
            <button className="btn" onClick={() => file.current?.click()}>匯入備份</button>
          </div>
          <div className="tag-bar">
            {WHYS.map((w) => {
              const n = quotes.filter((x) => x.why?.includes(w)).length;
              return n ? <button key={w} type="button" className={`tag ${why === w ? 'on' : ''}`} aria-pressed={why === w} onClick={() => { setWhy(why === w ? undefined : w); setShown(PAGE); }}>{WHY[w]} <small>{n}</small></button> : null;
            })}
          </div>
        </>
      ) : <p className="muted">還沒有句子。有備份的話可以<button className="link-btn" onClick={() => file.current?.click()}>匯入備份</button>。</p>}
      <input ref={file} type="file" accept=".json,application/json" hidden onChange={(e) => { if (e.target.files?.[0]) void load(e.target.files[0]); e.target.value = ''; }} />
      {msg ? <p className="banner">{msg}</p> : null}

      <div className="card-list">
        {page.map((a) => (a.quotes.length > 1
          ? <Group key={a.id} lang={lang} article={a} hits={a.hits} open={isOpen(a.id)} onToggle={() => toggle(a.id)} now={now} />
          : <Row key={a.id} lang={lang} quote={a.quotes[0]} now={now} />))}
        {rest ? <button type="button" className="btn" onClick={() => setShown(shown + PAGE)}>再多顯示一些（還有 {rest} 句）</button> : null}
      </div>
      {quotes.length && !found.length ? <p className="empty">沒有符合的句子。</p> : null}
    </section>
  );
}

/** Sentences of one article under its title, which opens and closes them. */
function Group({ lang, article: a, hits, open, onToggle, now }: { lang: LanguageModule; article: Article; hits: Quote[]; open: boolean; onToggle: () => void; now: number }) {
  const due = reviewable(a.quotes).filter((x) => x.srs && x.srs.due <= now).length;
  return (
    <section className="article">
      <div className="article-head">
        <button type="button" className="article-toggle" aria-expanded={open} onClick={onToggle}><span aria-hidden="true">{open ? '▾' : '▸'}</span><span>{a.title}</span></button>
        {a.url ? <a className="tag static source-tag" href={a.url} target="_blank" rel="noopener noreferrer" title="打開整篇文章">↗ {siteOf(a.url)}</a> : null}
        <span className="small muted">{hits.length < a.quotes.length ? `${a.quotes.length} 句中 ${hits.length} 句符合` : `${a.quotes.length} 句`}{due ? `・${due} 句待複習` : ''}</span>
      </div>
      {open ? hits.map((x) => <Row key={x.id} lang={lang} quote={x} now={now} within={a} />) : null}
    </section>
  );
}

/** `within`: the article it is listed under, which already says where it is from. */
function Row({ lang, quote: x, now, within }: { lang: LanguageModule; quote: Quote; now: number; within?: Article }) {
  const pattern = patternOf(x);
  return (
    <div className="card-row">
      <div className="card-main">
        <div className="quote-text"><QuoteText lang={lang} quote={x} /> <SpeakButton text={x.text} lang={lang.ttsLang} /></div>
        {x.translation ? <div className="muted">{x.translation}</div> : null}
        {pattern ? <div className="quote-pattern" lang={lang.code}>{pattern}</div> : null}
        <div className="row">
          {within ? <SourceTag quote={x} title={x.source !== within.title} label="這一句" /> : <SourceTag quote={x} title />}
          <ReasonTags lang={lang} quote={x} />
          {x.own?.length ? <span className="small muted">仿寫 {x.own.length} 句</span> : null}
          <span className={`card-status ${x.srs && x.srs.due <= now ? 'due' : ''}`}>{x.translation ? (x.srs ? statusLabel(x.srs, now) : '還沒練') : '缺中文'}</span>
          <Link className="small-link" to={`/${lang.code}/quotes/${x.id}`}>{highlights(x).length ? '' : '標重點・'}{pattern ? '骨架' : '抽骨架'}・仿寫 →</Link>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ one sentence

function One({ lang, id }: { lang: LanguageModule; id: string }) {
  const nav = useNavigate();
  const q = useQuotes(lang.code).find((x) => x.id === id);
  if (!q) return <p className="empty">找不到這一句。<Link to={`/${lang.code}/quotes`}>回句子本</Link></p>;
  return (
    <article className="quotes quote-one">
      <p className="muted small"><Link to={`/${lang.code}/quotes`}>← 句子本</Link></p>
      <blockquote className="quote-big"><QuoteText lang={lang} quote={q} /> <SpeakButton text={q.text} lang={lang.ttsLang} /></blockquote>
      <div className="row"><SourceTag quote={q} title /></div>
      <Field label="中文" saved={q.translation} placeholder="寫下這句的意思，才能練回譯" save={(t) => updateQuote(id, { translation: t || undefined })} />
      {q.translation ? null : <p><Translate lang={lang} text={q.text} /></p>}
      <Reasons lang={lang} text={q.text} why={reasonsOf(q).map((r) => r.why)} marks={q.marks} onChange={(why, marks) => updateQuote(id, { why, marks })} />

      <h2>1. 抽出骨架</h2>
      <Pattern lang={lang} quote={q} />
      <h2>2. 仿寫一句自己的</h2>
      <Own lang={lang} quote={q} />
      <h2>3. 回譯</h2>
      <p className="muted">{q.translation ? <>已排進回譯：看中文寫回{lang.name}，再和原句逐字對照。<Link to={`/${lang.code}/quotes/review?id=${id}`}>現在練這一句 →</Link></> : '補上中文之後就會排進回譯。'}</p>

      <h2>出處與筆記</h2>
      <Details quote={q} />
      <p><button className="btn danger" onClick={() => { if (confirm('刪除這一句？仿寫的句子也會一起刪掉。')) { removeQuote(id); nav(`/${lang.code}/quotes`); } }}>刪除這一句</button></p>
    </article>
  );
}

function Field({ label, saved = '', placeholder, save }: { label: string; saved?: string; placeholder?: string; save: (t: string) => void }) {
  const draft = useMemoDraft(saved, save);
  return <MemoField {...draft} label={label} title={label} placeholder={placeholder ?? ''} />;
}

function Details({ quote: q }: { quote: Quote }) {
  const [bad, setBad] = useState(false);
  return (
    <div className="quote-fields">
      <Field label="網址" saved={q.url} placeholder="https://…" save={(t) => { const url = cleanUrl(t); setBad(!!t && !url); if (!t || url) updateQuote(q.id, { url }); }} />
      {bad ? <p className="small quote-warn">這個網址讀不懂，沒有存。{siteOf(q.url) ? '原本的還在。' : ''}</p> : null}
      <Field label="出處" saved={q.source} placeholder="文章或雜誌名" save={(t) => updateQuote(q.id, { source: t || undefined })} />
      <Field label="筆記" saved={q.note} placeholder="為什麼覺得好、可以用在哪裡" save={(t) => updateQuote(q.id, { note: t || undefined })} />
      <Field label="原句" saved={q.text} save={(t) => { const text = cleanText(t); if (text) updateQuote(q.id, { text }); }} />
    </div>
  );
}

function Pattern({ lang, quote: q }: { lang: LanguageModule; quote: Quote }) {
  const open = new Set(q.slots);
  const pattern = patternOf(q);
  const toggle = (k: number) => {
    if (!open.delete(k)) open.add(k);
    updateQuote(q.id, { slots: open.size ? [...open].sort((a, b) => a - b) : undefined });
  };
  return (
    <>
      <p className="muted">點掉「換一個主題就會不一樣」的字，留下來的就是可以套用的句型。</p>
      <div className="slots" lang={lang.code}>
        {wordsOf(q.text).map((w, k) => (/[\p{L}\p{N}]/u.test(w)
          ? <button key={k} type="button" className={`slot ${open.has(k) ? 'off' : ''}`} aria-pressed={open.has(k)} onClick={() => toggle(k)}>{w}</button>
          : <span key={k}>{w}</span>))}
      </div>
      {pattern ? <p className="quote-pattern big" lang={lang.code}>{pattern}</p> : open.size ? <p className="muted small">留幾個字，才看得出句型。</p> : null}
      {open.size ? <button type="button" className="link-btn small" onClick={() => updateQuote(q.id, { slots: undefined })}>全部復原</button> : null}
    </>
  );
}

function Own({ lang, quote: q }: { lang: LanguageModule; quote: Quote }) {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState<{ id: string; ok: boolean }>();
  const own = q.own ?? [];
  const add = () => {
    const t = text.replace(/\s+/g, ' ').trim();
    if (!t) return;
    updateQuote(q.id, { own: [{ id: newId(), text: t }, ...own] });
    setText('');
  };
  const copy = async (o: { id: string; text: string }) => {
    try {
      await navigator.clipboard.writeText(correctionPrompt(lang, q, o.text));
      setCopied({ id: o.id, ok: true });
    } catch {
      setCopied({ id: o.id, ok: false });
    }
  };
  return (
    <>
      <form className="quote-write" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <textarea rows={2} value={text} lang={lang.code} spellCheck aria-label="仿寫的句子" placeholder={patternOf(q) || '用同樣的寫法，寫一件自己的事'} onChange={(e) => setText(e.target.value)} />
        <button className="btn primary" disabled={!text.trim()}>存</button>
      </form>
      {own.length ? (
        <ul className="quote-own">
          {own.map((o) => (
            <li key={o.id}>
              <div lang={lang.code}>{o.text} <SpeakButton text={o.text} lang={lang.ttsLang} /></div>
              <div className="row small">
                <button type="button" className="link-btn" onClick={() => copy(o)}>複製給 Claude 批改</button>
                <button type="button" className="link-btn" onClick={() => { if (confirm('刪除這句仿寫？')) updateQuote(q.id, { own: own.filter((x) => x.id !== o.id) }); }}>刪除</button>
                {copied?.id === o.id ? <span className="muted" role="status">{copied.ok ? '已複製，貼到 Claude 的對話就會批改。' : '瀏覽器不讓網站複製，請手動選取句子。'}</span> : null}
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
