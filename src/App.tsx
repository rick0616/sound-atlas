import { useEffect, useRef, useState } from 'react';
import { HashRouter, Link, NavLink, Outlet, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { getLanguage, languages } from './core/registry';
import {
  getRate, setRate, hasVoiceFor, ttsAvailable,
  listVoices, setVoiceName, piperFor, prepareSpeech, onVoicesChanged, pickVoice, speak,
} from './core/tts';
import { canPiper, DOWNLOAD_MB, usePipers } from './core/piper/voice';
import { pipersOf, VOICES } from './core/piper/voices';
import { choosePiper } from './components/PiperVoice';
import { WordPanelProvider } from './components/WordPanel';
import Home from './pages/Home';
import LangHome from './pages/LangHome';
import Letters from './pages/Letters';
import Lookup from './pages/Lookup';
import Rules from './pages/Rules';
import Grammar from './pages/Grammar';
import Vocab from './pages/Vocab';
import Tools from './pages/Tools';
import Lyrics from './pages/Lyrics';
import Topics from './pages/Topics';
import Cards from './pages/Cards';
import Review from './pages/Review';
import Quotes from './pages/Quotes';
import QuoteReview from './pages/QuoteReview';
import Notebook from './pages/Notebook';
import Sync, { useSyncStatus } from './pages/Sync';
import Guide, { NewDot } from './pages/Guide';
import { useAutoSync } from './core/useAutoSync';
import { useKeepOffline } from './core/offline';
import { getConfig } from './core/sync';
import { useTheme } from './core/theme';
import { collectsCards, useCards } from './core/cards';
import { useQuotes } from './core/quotes';

function RateControl() {
  const [rate, set] = useState(getRate());
  if (!ttsAvailable()) return null;
  return (
    <label className="rate" title="語音速度">
      🐢
      <input
        type="range" min={0.5} max={1.2} step={0.05} value={rate}
        onChange={(e) => { const r = Number(e.target.value); set(r); setRate(r); }}
      />
      🐇
    </label>
  );
}

// The German one is a sentence: single words are played from recordings, not read by the voice.
const SAMPLE: Record<string, string> = { ko: '안녕하세요', ja: 'こんにちは', de: 'Guten Tag, wie geht es Ihnen?' };

function VoiceControl({ lang }: { lang: string }) {
  const sample = SAMPLE[lang.split('-')[0]] ?? '';
  const [, bump] = useState(0);
  useEffect(() => onVoicesChanged(() => bump((n) => n + 1)), []);
  const pipers = usePipers();
  const voices = listVoices(lang);
  const more = canPiper() ? pipersOf(lang) : [];
  if (!ttsAvailable() || voices.length + more.length < 2) return null;
  const chosen = piperFor(lang);
  const current = chosen ? VOICES[chosen].choice : pickVoice(lang)?.name ?? '';
  return (
    <select
      className="voice"
      title="選擇語音"
      value={current}
      onChange={(e) => {
        const piper = more.find((id) => VOICES[id].choice === e.target.value);
        if (piper) return void choosePiper(piper);
        setVoiceName(lang, e.target.value);
        speak(sample, lang);
      }}
    >
      {voices.map((v) => (
        <option key={v.name} value={v.name}>{v.name}</option>
      ))}
      {more.map((id) => {
        const [voice, state] = [VOICES[id], pipers[id]];
        return <option key={id} value={voice.choice}>{voice.name}（AI {voice.who}{state.is === 'ready' ? '' : state.is === 'loading' ? `，下載中 ${state.percent}%` : `，下載 ${DOWNLOAD_MB} MB`}）</option>;
      })}
    </select>
  );
}

function ThemeToggle() {
  const [theme, setTheme] = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={() => setTheme(next)}
      onDoubleClick={() => setTheme(null)}
      title={`切換到${next === 'dark' ? '深色' : '淺色'}模式（雙擊：跟隨系統）`}
      aria-label={`切換到${next === 'dark' ? '深色' : '淺色'}模式`}
    >
      {theme === 'dark' ? '☀︎' : '☾'}
    </button>
  );
}

function SyncBadge() {
  const status = useSyncStatus();
  const on = !!getConfig();
  const mark = !on ? '' : status?.ok ? ' ✓' : status ? ' ⚠' : '';
  return (
    <NavLink to="/sync" className={({ isActive }) => (isActive ? 'on' : '')} title={status?.message ?? '設定 GitHub 同步'} aria-label={`同步${mark}`}>
      ☁︎{on ? mark : <span className="wide"> 同步</span>}
    </NavLink>
  );
}

function Layout() {
  useAutoSync();
  const { lang } = useParams();
  const mod = getLanguage(lang);
  // Before the first tap: a phone may not play a sound that starts later.
  useEffect(() => { if (mod) prepareSpeech(mod.ttsLang); }, [mod]);
  const cards = useCards();
  const quotes = useQuotes();
  const count = (list: { lang: string }[]) => (mod ? list.filter((x) => x.lang === mod.code).length : 0);
  const [cardCount, quoteCount] = [count(cards), count(quotes)];
  // The languages there is something to review in.
  useKeepOffline(languages.map((l) => l.code).filter((c) => cards.some((x) => x.lang === c) || quotes.some((x) => x.lang === c)));
  const sections = mod
    ? [
        ...(mod.letterGroups.length ? [['letters', '字母']] : []),
        ...(mod.analyze ? [['lookup', mod.WordDetail ? '單字查詢' : '發音查詢']] : []),
        ...(mod.rules.length ? [['rules', '音變規則']] : []),
        ...(mod.vocab.length ? [['vocab', '背單字']] : []),
        ...(mod.grammar.length ? [['grammar', '文法']] : []),
        ...(mod.analyze && mod.explain ? [['lyrics', '歌詞']] : []),
        ...(mod.tools.length ? [['tools', '工具']] : []),
        ...(mod.articles.length ? [['topics', '專題']] : []),
        ...(collectsCards(mod) ? [['cards', `單字卡${cardCount ? ` ${cardCount}` : ''}`]] : []),
        ...(mod.sentences ? [['quotes', `句子本${quoteCount ? ` ${quoteCount}` : ''}`]] : []),
      ]
    : [];
  // On a phone the bar is wider than the screen; the open section may be out of sight.
  const sectionBar = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    const [bar, on] = [sectionBar.current, sectionBar.current?.querySelector<HTMLElement>('.active')];
    if (bar && on) bar.scrollLeft = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
  }, [pathname]);
  return (
    <>
      <header className="top">
        <Link to="/" className="brand">Sound Atlas</Link>
        <nav className="langs">
          {languages.map((l) => (
            <NavLink key={l.code} to={`/${l.code}`} className={({ isActive }) => (isActive ? 'on' : '')}>
              {l.nativeName}
              {l.status === 'planned' ? <sup>soon</sup> : null}
            </NavLink>
          ))}
          <NavLink to="/notebook" className={({ isActive }) => `nb ${isActive ? 'on' : ''}`} aria-label="筆記本" title="筆記本">📒<span className="wide"> 筆記本</span></NavLink>
          <NavLink to="/guide" className={({ isActive }) => `guide-link ${isActive ? 'on' : ''}`} title="使用說明與更新紀錄" aria-label="說明">
            ？<span className="wide">說明</span><NewDot />
          </NavLink>
          <SyncBadge />
          <ThemeToggle />
        </nav>
        {mod ? <VoiceControl lang={mod.ttsLang} /> : null}
        <RateControl />
      </header>
      {mod ? (
        <nav className="sections" ref={sectionBar}>
          {sections.map(([path, label]) => (
            <NavLink key={path} to={`/${mod.code}/${path}`}>{label}</NavLink>
          ))}
        </nav>
      ) : null}
      {mod && ttsAvailable() && !hasVoiceFor(mod.ttsLang) && !piperFor(mod.ttsLang) ? (
        <p className="banner">
          這台裝置似乎沒有 {mod.nativeName} 語音。macOS：系統設定 → 輔助使用 → 朗讀內容 → 系統語音 → 管理語音，加入 {mod.ttsLang} 語音。
        </p>
      ) : null}
      <main>
        <Outlet />
      </main>
      <footer className="foot">
        <p>
          {mod?.code === 'ja'
            ? '發音以東京標準語為準，由規則引擎從假名推導，漢字的讀音由 kuromoji 斷詞推測；單詞的音調（アクセント）取自 UniDic（BSD 授權），複合詞、活用形與句子的音調尚未支援；字典取自 JMdict／KANJIDIC2（EDRDG，CC BY-SA 4.0）。約 1,300 個常用字播放 Tofugu／WaniKani 的真人錄音（CC BY-SA 4.0），其餘使用瀏覽器內建 TTS。'
            : mod?.code === 'de'
              ? '德文的釋義與例句由本站自行整理，查證請用 DWDS、Duden（每個詞的抽屜裡都有連結）。單字優先播放 Wikimedia Commons 的真人錄音，沒有錄音的字和句子使用瀏覽器內建 TTS，或下載的 AI 語音 Thorsten、Kerstin（Piper）。'
              : '發音以《표준 발음법》為準，由規則引擎推導；ㄴ 添加、漢字詞緊音化等需查詞彙表，未收錄的詞可能有誤。語音使用瀏覽器內建 TTS，或下載的 AI 語音 KSS（Piper；CC BY-NC-SA 4.0，限非商業使用）。'}
        </p>
        <span className="signature" role="img" aria-label="Rick Chen" />
      </footer>
    </>
  );
}

export default function App() {
  return (
    <HashRouter>
      <WordPanelProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="notebook" element={<Notebook />} />
            <Route path="sync" element={<Sync />} />
            <Route path="guide" element={<Guide />} />
            <Route path="guide/:tab" element={<Guide />} />
            <Route path="notebook/:id" element={<Notebook />} />
            <Route path=":lang" element={<LangHome />} />
            <Route path=":lang/letters" element={<Letters />} />
            <Route path=":lang/letters/:id" element={<Letters />} />
            <Route path=":lang/lookup" element={<Lookup />} />
            <Route path=":lang/rules" element={<Rules />} />
            <Route path=":lang/rules/:id" element={<Rules />} />
            <Route path=":lang/grammar" element={<Grammar />} />
            <Route path=":lang/grammar/:id" element={<Grammar />} />
            <Route path=":lang/lyrics" element={<Lyrics />} />
            <Route path=":lang/lyrics/:id" element={<Lyrics />} />
            <Route path=":lang/vocab" element={<Vocab />} />
            <Route path=":lang/vocab/:id" element={<Vocab />} />
            <Route path=":lang/tools" element={<Tools />} />
            <Route path=":lang/topics" element={<Topics />} />
            <Route path=":lang/topics/:id" element={<Topics />} />
            <Route path=":lang/cards" element={<Cards />} />
            <Route path=":lang/cards/review" element={<Review />} />
            <Route path=":lang/quotes" element={<Quotes />} />
            <Route path=":lang/quotes/review" element={<QuoteReview />} />
            <Route path=":lang/quotes/:id" element={<Quotes />} />
            <Route path="*" element={<p className="empty">找不到這一頁。<Link to="/">回首頁</Link></p>} />
          </Route>
        </Routes>
      </WordPanelProvider>
    </HashRouter>
  );
}
