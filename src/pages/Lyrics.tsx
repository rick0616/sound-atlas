import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { AnalysisView } from '../components/AnalysisView';
import { SpeakButton } from '../components/Speak';
import { useWordPanel } from '../components/WordPanel';
import {
  deleteSong, formatDuration, getSong, loadSongs, lyricsOf, parseLyrics, resultHasHangul, saveSong,
  searchLyrics, SONGS_EVENT, updateSong, type LyricsResult, type Song,
} from '../core/lyrics';
import type { LanguageModule, WordExplanation } from '../core/types';
import { useLang } from './useLang';

const enc = encodeURIComponent;
const papago = (text: string) => `https://papago.naver.com/?sk=ko&tk=zh-TW&st=${enc(text)}`;
const gtranslate = (text: string) => `https://translate.google.com/?sl=ko&tl=zh-TW&op=translate&text=${enc(text)}`;
const hasHangul = (s: string) => /[가-힣]/.test(s);
/** Strip quotes/punctuation around a word but keep the word itself. */
const core = (token: string) => token.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
/** First sense only, for glosses printed under words. */
const short = (gloss?: string) => gloss?.split(/[；（]/)[0];

type View = { pron: boolean; roman: boolean; gloss: boolean };
const VIEW_KEY = 'sound-atlas:lyrics-view';
function loadView(): View {
  try {
    return { pron: true, roman: false, gloss: true, ...JSON.parse(localStorage.getItem(VIEW_KEY) ?? '{}') };
  } catch {
    return { pron: true, roman: false, gloss: true };
  }
}

export default function Lyrics() {
  const lang = useLang();
  const { id } = useParams();
  const [songs, setSongs] = useState<Song[]>([]);
  useEffect(() => setSongs(loadSongs()), [id]);
  useEffect(() => {
    const on = () => setSongs(loadSongs());
    window.addEventListener(SONGS_EVENT, on);
    return () => window.removeEventListener(SONGS_EVENT, on);
  }, []);
  if (!lang) return <Navigate to="/" replace />;
  if (!lang.analyze) return <p className="empty">{lang.name}的歌詞功能還在規劃中。</p>;
  const song = id && id !== 'new' ? getSong(id) : undefined;

  return (
    <div className="split">
      <nav className="side-list">
        <Link to={`/${lang.code}/lyrics/new`} className={!song ? 'on' : ''}>＋ 載入歌詞</Link>
        {songs.length ? <h4>我的歌詞</h4> : null}
        {songs.map((s) => (
          <Link key={s.id} to={`/${lang.code}/lyrics/${s.id}`} className={s.id === song?.id ? 'on' : ''}>
            {s.title}
            <small className="muted"> · {s.artist}</small>
          </Link>
        ))}
      </nav>
      <div>
        {song ? (
          <SongView key={song.id} lang={lang} initial={song} onChange={() => setSongs(loadSongs())} />
        ) : id && id !== 'new' ? (
          <p className="empty">找不到這首歌（歌詞只存在原本那台裝置的瀏覽器裡）。<Link to={`/${lang.code}/lyrics/new`}>載入歌詞</Link></p>
        ) : (
          <Loader lang={lang} />
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- loading

function Loader({ lang }: { lang: LanguageModule }) {
  const nav = useNavigate();
  const [tab, setTab] = useState<'search' | 'paste'>('search');
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [text, setText] = useState('');
  const [state, setState] = useState<{ busy?: boolean; error?: string; results?: LyricsResult[] }>({});
  const [preview, setPreview] = useState<number | null>(null);
  const abort = useRef<AbortController | null>(null);

  const open = (s: Song) => nav(`/${lang.code}/lyrics/${s.id}`);

  async function search(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() && !artist.trim()) return;
    abort.current?.abort();
    const ctl = new AbortController();
    abort.current = ctl;
    setState({ busy: true });
    setPreview(null);
    try {
      setState({ results: await searchLyrics(title, artist, ctl.signal) });
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setState({ error: `搜尋失敗：${(err as Error).message}。可以改用「貼上歌詞」。` });
      }
    }
  }

  function pick(r: LyricsResult) {
    open(saveSong({ title: r.trackName, artist: r.artistName, lyrics: lyricsOf(r), source: 'lrclib', sourceId: r.id }));
  }

  return (
    <section className="lyrics-loader">
      <h1>K-pop 歌詞</h1>
      <p className="lead">
        載入一首歌的歌詞：每個詞都能點（播放、看原形與詞尾、查發音、加入卡片），每一行都能看實際發音、羅馬拼音和用到的文法。
      </p>
      <div className="tabs">
        <button className={tab === 'search' ? 'on' : ''} onClick={() => setTab('search')}>搜尋歌詞庫</button>
        <button className={tab === 'paste' ? 'on' : ''} onClick={() => setTab('paste')}>貼上歌詞</button>
      </div>

      {tab === 'search' ? (
        <>
          <form className="search lyrics-search" onSubmit={search}>
            <input value={artist} onChange={(e) => setArtist(e.target.value)} placeholder="歌手，例如 NMIXX" aria-label="歌手" />
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="歌名，例如 Heavy Serenade" aria-label="歌名" autoFocus />
            <button type="submit" disabled={state.busy}>{state.busy ? '搜尋中…' : '搜尋'}</button>
          </form>
          <p className="muted small-print">
            歌詞來自 <a href="https://lrclib.net" target="_blank" rel="noreferrer noopener">LRCLIB</a>（免費、開放的社群歌詞庫），由你的瀏覽器直接查詢，只存在這台裝置。找不到或只有羅馬拼音版時，請用「貼上歌詞」。
          </p>
          {state.error ? <p className="banner">{state.error}</p> : null}
          {state.results ? (
            state.results.length ? (
              <ul className="results">
                {state.results.map((r) => {
                  const lyrics = lyricsOf(r);
                  const first = lyrics.split('\n').filter((l) => l.trim()).slice(0, 2).join(' / ');
                  return (
                    <li key={r.id}>
                      <div className="result-main">
                        <b>{r.trackName}</b> <span className="muted">· {r.artistName}{r.albumName ? ` · ${r.albumName}` : ''} {formatDuration(r.duration)}</span>
                        <div className="result-tags">
                          {r.instrumental ? <span className="badge">演奏曲</span> : null}
                          {lyrics ? (resultHasHangul(r) ? <span className="badge ok">韓文歌詞</span> : <span className="badge warn">沒有韓文（可能是羅馬拼音或翻譯）</span>) : <span className="badge warn">沒有歌詞</span>}
                          {r.syncedLyrics ? <span className="badge">有時間軸</span> : null}
                        </div>
                        {first ? <div className="result-preview" lang="ko">{first}</div> : null}
                        {preview === r.id ? <pre className="result-full" lang="ko">{lyrics}</pre> : null}
                      </div>
                      <div className="result-actions">
                        {lyrics ? <button onClick={() => setPreview(preview === r.id ? null : r.id)}>{preview === r.id ? '收起' : '預覽'}</button> : null}
                        <button className="primary" disabled={!lyrics} onClick={() => pick(r)}>載入</button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="empty">沒有找到。試試只填歌名、換成韓文歌名，或用「貼上歌詞」。</p>
            )
          ) : null}
        </>
      ) : (
        <form
          className="paste"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            open(saveSong({ title: title.trim() || '未命名', artist: artist.trim() || '—', lyrics: text.trim(), source: 'paste' }));
          }}
        >
          <div className="paste-meta">
            <label className="field"><span>歌手</span><input value={artist} onChange={(e) => setArtist(e.target.value)} placeholder="NMIXX" /></label>
            <label className="field"><span>歌名</span><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Heavy Serenade" /></label>
          </div>
          <label className="field">
            <span>歌詞（韓文原文；英文句子會保留但不分析）</span>
            <textarea lang="ko" rows={14} value={text} onChange={(e) => setText(e.target.value)} placeholder={'把歌詞貼在這裡，一行一句。\n[Chorus] 這類段落標記會自動辨識。'} />
          </label>
          <button type="submit" className="primary" disabled={!text.trim()}>開始學</button>
        </form>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- reading

function SongView({ lang, initial, onChange }: { lang: LanguageModule; initial: Song; onChange: () => void }) {
  const nav = useNavigate();
  const [song, setSong] = useState(initial);
  const [view, setView] = useState<View>(loadView);
  const [openLine, setOpenLine] = useState<number | null>(null);
  // Extra explainer data (the 漢字 word list) arrives asynchronously; re-explain once it is in.
  const [dataVersion, setDataVersion] = useState(0);
  useEffect(() => {
    let live = true;
    lang.loadExplainData?.().then(() => live && setDataVersion((v) => v + 1)).catch(() => {});
    return () => { live = false; };
  }, [lang]);
  const lines = useMemo(() => parseLyrics(song.lyrics), [song.lyrics]);
  const source = `${song.artist} – ${song.title}`;
  const explainCache = useMemo(() => {
    const cache = new Map<string, WordExplanation | undefined>();
    return (w: string) => {
      if (!cache.has(w)) cache.set(w, lang.explain?.(w)[0]);
      return cache.get(w);
    };
  }, [lang, dataVersion]); // dataVersion: re-explain once the 漢字 list has loaded

  const toggle = (k: keyof View) => {
    const next = { ...view, [k]: !view[k] };
    setView(next);
    try { localStorage.setItem(VIEW_KEY, JSON.stringify(next)); } catch { /* private mode */ }
  };

  const vocab = useMemo(() => {
    const map = new Map<string, { x: WordExplanation; count: number; word: string; line: string }>();
    for (const l of lines) {
      if (l.kind !== 'line') continue;
      for (const tok of l.text.split(/\s+/)) {
        const w = core(tok);
        if (!hasHangul(w)) continue;
        const x = explainCache(w);
        if (!x || x.confidence !== 'dict') continue;
        for (const seg of x.segments ?? [x]) {
          const hit = map.get(seg.lemma);
          if (hit) hit.count++;
          else map.set(seg.lemma, { x: seg, count: 1, word: seg.surface, line: l.text });
        }
      }
    }
    return [...map.values()].sort((a, b) => b.count - a.count);
  }, [lines, explainCache]);

  const unknown = useMemo(() => {
    const set = new Set<string>();
    for (const l of lines) {
      if (l.kind !== 'line') continue;
      for (const tok of l.text.split(/\s+/)) {
        const w = core(tok);
        if (hasHangul(w) && !explainCache(w)?.gloss) set.add(w);
      }
    }
    return [...set];
  }, [lines, explainCache]);

  const korean = lines.some((l) => l.kind === 'line' && hasHangul(l.text));

  return (
    <article className="song">
      <header className="song-head">
        <div>
          <h1>{song.title}</h1>
          <p className="muted">
            {song.artist}
            {song.source === 'lrclib' ? <> · 歌詞來源 <a href={`https://lrclib.net/api/get/${song.sourceId}`} target="_blank" rel="noreferrer noopener">LRCLIB</a></> : ' · 自行貼上'}
          </p>
        </div>
        <div className="song-tools">
          <label><input type="checkbox" checked={view.pron} onChange={() => toggle('pron')} /> 實際發音</label>
          <label><input type="checkbox" checked={view.roman} onChange={() => toggle('roman')} /> 羅馬拼音</label>
          <label><input type="checkbox" checked={view.gloss} onChange={() => toggle('gloss')} /> 逐字解釋</label>
          <a href={papago(song.lyrics.slice(0, 4500))} target="_blank" rel="noreferrer noopener">整首翻譯（Papago）↗</a>
          <button
            className="link-button danger"
            onClick={() => {
              if (!confirm(`刪除「${song.title}」？（含你寫的筆記）`)) return;
              deleteSong(song.id);
              onChange();
              nav(`/${lang.code}/lyrics/new`);
            }}
          >
            刪除
          </button>
        </div>
      </header>
      {!korean ? <p className="banner">這份歌詞沒有韓文字，可能是羅馬拼音或翻譯版。請換一個搜尋結果，或貼上韓文原文。</p> : null}
      <p className="muted hint">點任何韓文詞：播放、看原形和詞尾、查發音、加入卡片。點行首 ▸ 看整行的音變、文法和翻譯，還能寫筆記。</p>

      <div className="lyrics">
        {lines.map((l) => {
          if (l.kind === 'blank') return <div key={l.index} className="stanza-gap" />;
          if (l.kind === 'section') return <div key={l.index} className="lyric-section">{l.text}</div>;
          return (
            <LyricRow
              key={l.index}
              lang={lang}
              text={l.text}
              source={source}
              view={view}
              explain={explainCache}
              open={openLine === l.index}
              onToggle={() => setOpenLine(openLine === l.index ? null : l.index)}
              note={song.notes[l.index] ?? ''}
              onNote={(v) => {
                const notes = { ...song.notes, [l.index]: v };
                if (!v) delete notes[l.index];
                setSong(updateSong(song.id, { notes }) ?? song);
              }}
            />
          );
        })}
      </div>

      {vocab.length ? (
        <section className="vocab">
          <h2>這首歌的單字 <span className="muted">（{vocab.length}）</span></h2>
          <VocabList lang={lang} items={vocab} source={source} />
        </section>
      ) : null}
      {unknown.length ? (
        <section className="vocab">
          <h3>字典沒收錄的詞形 <span className="muted">（點了一樣能播放、看發音、查 Naver）</span></h3>
          <UnknownList lang={lang} words={unknown} lines={lines} source={source} />
        </section>
      ) : null}
    </article>
  );
}

function LyricRow(props: {
  lang: LanguageModule; text: string; source: string; view: View; explain: (w: string) => WordExplanation | undefined;
  open: boolean; onToggle: () => void; note: string; onNote: (v: string) => void;
}) {
  const { lang, text, source, view, explain, open, onToggle, note, onNote } = props;
  const show = useWordPanel();
  const korean = hasHangul(text);
  const analysis = korean && (view.pron || view.roman || open) ? lang.analyze!(text) : null;
  const tokens = text.split(/(\s+)/);

  return (
    <div className={`lyric${open ? ' open' : ''}`}>
      <div className="lyric-main">
        <button className="lyric-toggle" onClick={onToggle} aria-expanded={open} title="整行：音變、文法、翻譯、筆記">{open ? '▾' : '▸'}</button>
        {korean ? <SpeakButton text={text} lang={lang.ttsLang} /> : <span className="speak-spacer" />}
        <div className="lyric-body">
          <div className="lyric-words" lang="ko">
            {tokens.map((tok, k) => {
              if (/^\s+$/.test(tok)) return ' ';
              const w = core(tok);
              if (!hasHangul(w)) return <span key={k} className="lyric-plain">{tok}</span>;
              const x = explain(w);
              return (
                <button
                  key={k}
                  className={`lyric-word${x?.gloss ? '' : ' unknown'}`}
                  onClick={() => show(lang, { text: w, gloss: x?.gloss ?? '', context: text, source })}
                  title={x ? `${x.lemma}：${x.gloss ?? '字典未收錄（原形是推測的）'}` : '點一下：播放＋發音分析'}
                >
                  <span className="w">{tok}</span>
                  {view.gloss ? <small className="g">{short(x?.gloss) ?? (x ? `${x.lemma}?` : '\u00a0')}</small> : null}
                </button>
              );
            })}
          </div>
          {analysis && view.pron && analysis.output !== text ? <div className="lyric-pron" lang="ko">[{analysis.output}]</div> : null}
          {analysis && view.roman ? <div className="lyric-roman">{analysis.romanization}</div> : null}
          {note && !open ? <div className="lyric-note">{note}</div> : null}
        </div>
      </div>
      {open ? <LineDetail lang={lang} text={text} note={note} onNote={onNote} /> : null}
    </div>
  );
}

function LineDetail({ lang, text, note, onNote }: { lang: LanguageModule; text: string; note: string; onNote: (v: string) => void }) {
  const [draft, setDraft] = useState(note);
  const korean = hasHangul(text);
  const hits = korean ? lang.grammarIn?.(text) ?? [] : [];
  return (
    <div className="lyric-detail">
      {korean ? <AnalysisView lang={lang} analysis={lang.analyze!(text)} compact /> : null}
      {hits.length ? (
        <div className="line-grammar">
          <h4>這行用到的文法</h4>
          <ul>
            {hits.map((h) => {
              const g = lang.grammar.find((p) => p.id === h.grammarId);
              return g ? (
                <li key={h.grammarId + h.match}>
                  <b lang="ko">{h.match}</b> → <Link to={`/${lang.code}/grammar/${g.id}`}>{g.title}</Link> <span className="muted">{g.meaning}</span>
                </li>
              ) : null;
            })}
          </ul>
        </div>
      ) : null}
      <div className="line-links">
        <a href={papago(text)} target="_blank" rel="noreferrer noopener">Papago 翻譯 ↗</a>
        <a href={gtranslate(text)} target="_blank" rel="noreferrer noopener">Google 翻譯 ↗</a>
        {korean ? <Link to={`/${lang.code}/lookup?q=${enc(text)}`}>完整發音分析 →</Link> : null}
      </div>
      <label className="field">
        <span>我的翻譯／筆記（存在這台裝置）</span>
        <textarea rows={2} value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={() => draft !== note && onNote(draft.trim())} placeholder="例如：我想再見你一次" />
      </label>
    </div>
  );
}

function VocabList({ lang, items, source }: { lang: LanguageModule; items: { x: WordExplanation; count: number; word: string; line: string }[]; source: string }) {
  const show = useWordPanel();
  return (
    <div className="chips">
      {items.map(({ x, count, word, line }) => (
        <button key={x.lemma} className="chip" onClick={() => show(lang, { text: word, gloss: x.gloss ?? '', context: line, source })}>
          <b lang="ko">{x.lemma}</b>
          <small>{short(x.gloss)}{count > 1 ? ` ×${count}` : ''}</small>
        </button>
      ))}
    </div>
  );
}

function UnknownList({ lang, words, lines, source }: { lang: LanguageModule; words: string[]; lines: ReturnType<typeof parseLyrics>; source: string }) {
  const show = useWordPanel();
  const lineOf = (w: string) => lines.find((l) => l.kind === 'line' && l.text.includes(w));
  return (
    <div className="chips">
      {words.map((w) => {
        const l = lineOf(w);
        return (
          <button key={w} className="chip" onClick={() => show(lang, { text: w, gloss: '', context: l && l.kind === 'line' ? l.text : undefined, source })}>
            <b lang="ko">{w}</b>
          </button>
        );
      })}
    </div>
  );
}
