import { useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { AnalysisView } from '../components/AnalysisView';
import { SpeakButton } from '../components/Speak';
import { useWordPanel } from '../components/WordPanel';
import { useExplainData } from '../components/useExplainData';
import { analyzeWithReading } from '../core/cards';
import {
  deleteSong, formatDuration, lyricsOf, parseLyrics, resultHasScript, saveSong,
  searchLyrics, songsFor, updateSong, useSongs, type LyricsResult, type Song,
} from '../core/lyrics';
import type { LanguageModule, WordExplanation } from '../core/types';
import { useLang } from './useLang';

const enc = encodeURIComponent;

/** What differs between Korean and Japanese lyrics pages. */
interface Profile {
  heading: string;
  /** Name of the language's script, for messages: 韓文, 日文. */
  script: string;
  /** A word worth explaining (in the language's script). */
  word: RegExp;
  /** Lyrics in the language at all (Japanese: needs kana, so Chinese lyrics do not count). */
  song: RegExp;
  translateCode: string;
  artistHint: string;
  titleHint: string;
  dictName: string;
}

const PROFILES: Record<string, Profile> = {
  ko: {
    heading: 'K-pop 歌詞', script: '韓文', word: /[가-힣]/, song: /[가-힣]/, translateCode: 'ko',
    artistHint: 'NMIXX', titleHint: 'Heavy Serenade', dictName: 'Naver',
  },
  ja: {
    heading: '日文歌詞', script: '日文', word: /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u, song: /[\p{Script=Hiragana}\p{Script=Katakana}]/u,
    translateCode: 'ja', artistHint: 'YOASOBI', titleHint: '夜に駆ける', dictName: 'Jisho',
  },
};
const profileOf = (lang: LanguageModule): Profile => PROFILES[lang.code] ?? PROFILES.ko;

const papago = (p: Profile, text: string) => `https://papago.naver.com/?sk=${p.translateCode}&tk=zh-TW&st=${enc(text)}`;
const gtranslate = (p: Profile, text: string) => `https://translate.google.com/?sl=${p.translateCode}&tl=zh-TW&op=translate&text=${enc(text)}`;
/** Strip quotes/punctuation around a word but keep the word itself. */
const core = (token: string) => token.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
/** First sense only, for glosses printed under words; English glosses lose their notes in parentheses. */
const short = (gloss?: string) => gloss?.split(/[；（]| \(/)[0] || gloss;

interface Piece {
  /** As shown. */
  tok: string;
  /** The word to explain, when the piece is one. */
  w?: string;
  ruby?: { text: string; rt?: string }[];
  /** The word explained in its line, where the splitter did that (Japanese). */
  x?: WordExplanation;
}

/** A line split into clickable words: by the language's own splitter (Japanese), else at spaces. */
function piecesOf(lang: LanguageModule, text: string): Piece[] {
  const p = profileOf(lang);
  if (lang.segment) {
    const seg = lang.segment(text);
    if (!seg) return [{ tok: text }];
    return seg.map((x) => ({ tok: x.text, w: x.word && p.word.test(x.text) ? core(x.text) : undefined, ruby: x.ruby, x: x.explain }));
  }
  return text.split(/(\s+)/).filter(Boolean).map((tok) => {
    if (/^\s+$/.test(tok)) return { tok: ' ' };
    const w = core(tok);
    return { tok, w: p.word.test(w) ? w : undefined };
  });
}

function Ruby({ parts }: { parts: { text: string; rt?: string }[] }) {
  return <>{parts.map((x, k) => (x.rt ? <ruby key={k}>{x.text}<rt>{x.rt}</rt></ruby> : <span key={k}>{x.text}</span>))}</>;
}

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
  const allSongs = useSongs();
  if (!lang) return <Navigate to="/" replace />;
  const songs = songsFor(allSongs, lang.code);
  if (!lang.analyze) return <p className="empty">{lang.name}的歌詞功能還在規劃中。</p>;
  const song = id && id !== 'new' ? songs.find((s) => s.id === id) : undefined;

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
          <SongView key={song.id} lang={lang} initial={song} />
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
  const p = profileOf(lang);

  async function search(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() && !artist.trim()) return;
    abort.current?.abort();
    const ctl = new AbortController();
    abort.current = ctl;
    setState({ busy: true });
    setPreview(null);
    try {
      setState({ results: await searchLyrics(title, artist, ctl.signal, p.song) });
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setState({ error: `搜尋失敗：${(err as Error).message}。可以改用「貼上歌詞」。` });
      }
    }
  }

  function pick(r: LyricsResult) {
    open(saveSong({ title: r.trackName, artist: r.artistName, lyrics: lyricsOf(r), source: 'lrclib', sourceId: r.id, lang: lang.code }));
  }

  return (
    <section className="lyrics-loader">
      <h1>{p.heading}</h1>
      <p className="lead">
        載入一首歌的歌詞：每個詞都能點（播放、看原形與詞尾、查發音、加入卡片），每一行都能看實際發音、羅馬拼音和用到的文法。
        {lang.explainDataSize ? `日文歌詞會先下載斷詞字典（${lang.explainDataSize}，只需一次），用來斷詞、標假名和查原形。` : ''}
      </p>
      <div className="tabs">
        <button className={tab === 'search' ? 'on' : ''} onClick={() => setTab('search')}>搜尋歌詞庫</button>
        <button className={tab === 'paste' ? 'on' : ''} onClick={() => setTab('paste')}>貼上歌詞</button>
      </div>

      {tab === 'search' ? (
        <>
          <form className="search lyrics-search" onSubmit={search}>
            <input value={artist} onChange={(e) => setArtist(e.target.value)} placeholder={`歌手，例如 ${p.artistHint}`} aria-label="歌手" />
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={`歌名，例如 ${p.titleHint}`} aria-label="歌名" autoFocus />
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
                          {lyrics ? (resultHasScript(r, p.song) ? <span className="badge ok">{p.script}歌詞</span> : <span className="badge warn">沒有{p.script}（可能是羅馬拼音或翻譯）</span>) : <span className="badge warn">沒有歌詞</span>}
                          {r.syncedLyrics ? <span className="badge">有時間軸</span> : null}
                        </div>
                        {first ? <div className="result-preview" lang={lang.code}>{first}</div> : null}
                        {preview === r.id ? <pre className="result-full" lang={lang.code}>{lyrics}</pre> : null}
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
              <p className="empty">沒有找到。試試只填歌名、換成{p.script}歌名，或用「貼上歌詞」。</p>
            )
          ) : null}
        </>
      ) : (
        <form
          className="paste"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            open(saveSong({ title: title.trim() || '未命名', artist: artist.trim() || '—', lyrics: text.trim(), source: 'paste', lang: lang.code }));
          }}
        >
          <div className="paste-meta">
            <label className="field"><span>歌手</span><input value={artist} onChange={(e) => setArtist(e.target.value)} placeholder={p.artistHint} /></label>
            <label className="field"><span>歌名</span><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={p.titleHint} /></label>
          </div>
          <label className="field">
            <span>歌詞（{p.script}原文；英文句子會保留但不分析）</span>
            <textarea lang={lang.code} rows={14} value={text} onChange={(e) => setText(e.target.value)} placeholder={'把歌詞貼在這裡，一行一句。\n[Chorus] 這類段落標記會自動辨識。'} />
          </label>
          <button type="submit" className="primary" disabled={!text.trim()}>開始學</button>
        </form>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- reading

function SongView({ lang, initial }: { lang: LanguageModule; initial: Song }) {
  const nav = useNavigate();
  const [song, setSong] = useState(initial);
  const [view, setView] = useState<View>(loadView);
  const [openLine, setOpenLine] = useState<number | null>(null);
  const p = profileOf(lang);
  // Extra explainer data (Korean: the 漢字 word list; Japanese: the tokenizer) arrives asynchronously; re-explain once it is in.
  const { status, load } = useExplainData(lang, true);
  const lines = useMemo(() => parseLyrics(song.lyrics), [song.lyrics]);
  const source = `${song.artist} – ${song.title}`;
  const explainCache = useMemo(() => {
    const cache = new Map<string, WordExplanation | undefined>();
    return (w: string) => {
      if (!cache.has(w)) cache.set(w, lang.explain?.(w)[0]);
      return cache.get(w);
    };
  }, [lang, status]); // status: re-explain once the data has loaded

  const toggle = (k: keyof View) => {
    const next = { ...view, [k]: !view[k] };
    setView(next);
    try { localStorage.setItem(VIEW_KEY, JSON.stringify(next)); } catch { /* private mode */ }
  };

  const vocab = useMemo(() => {
    const map = new Map<string, { x: WordExplanation; count: number; word: string; line: string }>();
    for (const l of lines) {
      if (l.kind !== 'line') continue;
      for (const piece of piecesOf(lang, l.text)) {
        if (!piece.w) continue;
        const x = piece.x ?? explainCache(piece.w);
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
      for (const { w, x } of piecesOf(lang, l.text)) if (w && !(x ?? explainCache(w))?.gloss) set.add(w);
    }
    return [...set];
  }, [lines, explainCache]);

  const native = lines.some((l) => l.kind === 'line' && p.song.test(l.text));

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
          <a href={papago(p, song.lyrics.slice(0, 4500))} target="_blank" rel="noreferrer noopener">整首翻譯（Papago）↗</a>
          <button
            className="link-button danger"
            onClick={() => {
              if (!confirm(`刪除「${song.title}」？（含你寫的筆記）`)) return;
              deleteSong(song.id);
              nav(`/${lang.code}/lyrics/new`);
            }}
          >
            刪除
          </button>
        </div>
      </header>
      {!native ? <p className="banner">這份歌詞沒有{p.script}字，可能是羅馬拼音或翻譯版。請換一個搜尋結果，或貼上{p.script}原文。</p> : null}
      {status === 'loading' && lang.explainDataSize ? <p className="banner">載入斷詞字典中（{lang.explainDataSize}，只需下載一次）…載入後才能斷詞、標假名。</p> : null}
      {status === 'error' && lang.explainDataSize ? <p className="banner">斷詞字典載入失敗。<button type="button" className="link-btn" onClick={load}>重試</button></p> : null}
      <p className="muted hint">點任何{p.script}詞：播放、看原形和詞尾、查發音、加入卡片。點行首 ▸ 看整行的音變、文法和翻譯，還能寫筆記。</p>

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
          <h3>字典沒收錄的詞形 <span className="muted">（點了一樣能播放、看發音、查 {p.dictName}）</span></h3>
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
  const native = profileOf(lang).word.test(text);
  const read = native && (view.pron || view.roman || open) ? analyzeWithReading(lang, text) : undefined;
  const analysis = read && !read.unread ? read : null;
  const pieces = piecesOf(lang, text);

  return (
    <div className={`lyric${open ? ' open' : ''}`}>
      <div className="lyric-main">
        <button className="lyric-toggle" onClick={onToggle} aria-expanded={open} title="整行：音變、文法、翻譯、筆記">{open ? '▾' : '▸'}</button>
        {native ? <SpeakButton text={text} lang={lang.ttsLang} /> : <span className="speak-spacer" />}
        <div className="lyric-body">
          <div className="lyric-words" lang={lang.code}>
            {pieces.map(({ tok, w, ruby, x: inLine }, k) => {
              if (/^\s+$/.test(tok)) return ' ';
              if (!w) return <span key={k} className="lyric-plain">{tok}</span>;
              const x = inLine ?? explain(w);
              return (
                <button
                  key={k}
                  className={`lyric-word${x?.gloss ? '' : ' unknown'}`}
                  onClick={() => show(lang, { text: w, gloss: x?.gloss ?? '', context: text, source, ...(inLine ? { explain: inLine } : {}) })}
                  title={x ? `${x.lemma}：${x.gloss ?? '字典未收錄（原形是推測的）'}` : '點一下：播放＋發音分析'}
                >
                  <span className="w">{ruby && view.pron ? <Ruby parts={ruby} /> : tok}</span>
                  {view.gloss ? <small className="g">{short(x?.gloss) ?? (x ? `${x.lemma}?` : '\u00a0')}</small> : null}
                </button>
              );
            })}
          </div>
          {analysis && view.pron && analysis.output !== text ? <div className="lyric-pron" lang={lang.code}>[{analysis.output}]</div> : null}
          {analysis && view.roman ? <div className="lyric-roman">{analysis.romanization}</div> : null}
          {note && !open ? <div className="lyric-note">{note}</div> : null}
        </div>
      </div>
      {open ? <LineDetail lang={lang} text={text} native={native} note={note} onNote={onNote} /> : null}
    </div>
  );
}

function LineDetail({ lang, text, native, note, onNote }: { lang: LanguageModule; text: string; native: boolean; note: string; onNote: (v: string) => void }) {
  const [draft, setDraft] = useState(note);
  const p = profileOf(lang);
  const hits = native ? lang.grammarIn?.(text) ?? [] : [];
  const analysis = native ? analyzeWithReading(lang, text) : undefined;
  return (
    <div className="lyric-detail">
      {analysis && !analysis.unread ? <AnalysisView lang={lang} analysis={analysis} compact /> : null}
      {hits.length ? (
        <div className="line-grammar">
          <h4>這行用到的文法</h4>
          <ul>
            {hits.map((h) => {
              const g = lang.grammar.find((p) => p.id === h.grammarId);
              return g ? (
                <li key={h.grammarId + h.match}>
                  <b lang={lang.code}>{h.match}</b> → <Link to={`/${lang.code}/grammar/${g.id}`}>{g.title}</Link> <span className="muted">{g.meaning}</span>
                </li>
              ) : null;
            })}
          </ul>
        </div>
      ) : null}
      <div className="line-links">
        <a href={papago(p, text)} target="_blank" rel="noreferrer noopener">Papago 翻譯 ↗</a>
        <a href={gtranslate(p, text)} target="_blank" rel="noreferrer noopener">Google 翻譯 ↗</a>
        {native ? <Link to={`/${lang.code}/lookup?q=${enc(text)}`}>完整發音分析 →</Link> : null}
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
        <button key={x.lemma} className="chip" onClick={() => show(lang, { text: word, gloss: x.gloss ?? '', context: line, source, explain: x })}>
          <b lang={lang.code}>{x.lemma}</b>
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
            <b lang={lang.code}>{w}</b>
          </button>
        );
      })}
    </div>
  );
}
