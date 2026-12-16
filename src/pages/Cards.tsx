import { useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ankiUrl, ANKI_MODEL, ANKI_URL_KEY, download, loadCards, removeCards, sendToAnki, toAnkiTSV, updateCard, useCards, type Card } from '../core/cards';
import { SpeakButton } from '../components/Speak';
import { useLang } from './useLang';

const DECK_KEY = 'sound-atlas:deck';

export default function Cards() {
  const lang = useLang();
  const cards = useCards(lang?.code);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [deck, setDeck] = useState(() => localStorage.getItem(DECK_KEY) || `Sound Atlas::${lang?.name ?? ''}`);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  if (!lang) return <Navigate to="/" replace />;

  const chosen = picked.size ? cards.filter((c) => picked.has(c.id)) : cards;
  const scope = picked.size ? `選取的 ${picked.size} 張` : `全部 ${cards.length} 張`;
  const toggle = (id: string) => setPicked((p) => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const stamp = new Date().toISOString().slice(0, 10);

  const send = async () => {
    setBusy(true);
    setMsg('');
    try {
      const r = await sendToAnki(chosen, deck);
      setMsg(`已送到 Anki：新增 ${r.added} 張${r.skipped ? `，${r.skipped} 張已存在而略過` : ''}（牌組「${deck}」，筆記類型「${ANKI_MODEL}」）。`);
    } catch (e) {
      setMsg(String((e as Error).message));
    } finally {
      setBusy(false);
    }
  };

  const importJson = async (f: File) => {
    try {
      const incoming: Card[] = JSON.parse(await f.text());
      const have = new Set(loadCards().map((c) => c.id));
      const merged = [...incoming.filter((c) => c.id && c.lemma && !have.has(c.id)), ...loadCards()];
      localStorage.setItem('sound-atlas:cards', JSON.stringify(merged));
      window.dispatchEvent(new Event('sound-atlas:cards-changed'));
      setMsg(`匯入 ${merged.length - have.size} 張。`);
    } catch {
      setMsg('這個檔案不是 Sound Atlas 的備份。');
    }
  };

  return (
    <section>
      <h1>單字卡 <small className="muted">{cards.length} 張</small></h1>
      <p className="lead">在發音查詢頁按「＋ 加入單字卡」收集單字（從 vid-translate 點過來的會附上影片原句與翻譯），再匯出到 Anki。卡片存在這個瀏覽器裡。</p>

      <div className="toolbar">
        <label className="field inline">
          <span>Anki 牌組</span>
          <input value={deck} onChange={(e) => { setDeck(e.target.value); localStorage.setItem(DECK_KEY, e.target.value); }} />
        </label>
        <button className="btn primary" disabled={!cards.length || busy} onClick={send}>{busy ? '傳送中…' : `送到 Anki（${scope}）`}</button>
        <button className="btn" disabled={!cards.length} onClick={() => download(`sound-atlas-${lang.code}-${stamp}.txt`, toAnkiTSV(chosen, deck))}>下載 Anki TSV</button>
        <button className="btn" disabled={!cards.length} onClick={() => download(`sound-atlas-cards-${stamp}.json`, JSON.stringify(loadCards(), null, 1), 'application/json')}>備份</button>
        <button className="btn" onClick={() => file.current?.click()}>匯入備份</button>
        <input ref={file} type="file" accept=".json,application/json" hidden onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])} />
        {picked.size ? (
          <button className="btn danger" onClick={() => { if (confirm(`刪除 ${picked.size} 張卡片？`)) { removeCards([...picked]); setPicked(new Set()); } }}>刪除選取</button>
        ) : null}
      </div>
      {msg ? <p className="banner">{msg}</p> : null}

      {cards.length ? (
        <div className="card-list">
          {cards.map((c) => (
            <div key={c.id} className={`card-row ${picked.has(c.id) ? 'picked' : ''}`}>
              <input type="checkbox" checked={picked.has(c.id)} onChange={() => toggle(c.id)} aria-label={`選取 ${c.lemma}`} />
              <div className="card-main">
                <div className="row">
                  <Link to={`/${lang.code}/lookup?${new URLSearchParams({ q: c.word, lemma: c.lemma, ...(c.sentence ? { ctx: c.sentence } : {}), ...(c.translation ? { tr: c.translation } : {}), ...(c.source ? { src: c.source } : {}) })}`} className="card-word">{c.lemma}</Link>
                  {c.pron ? <span className="chip-pron">[{c.pron}]</span> : null}
                  {c.writing ? <span className="hj">{c.writing}</span> : null}
                  <SpeakButton text={c.lemma} lang={lang.ttsLang} />
                </div>
                <input className="meaning-edit" defaultValue={c.meaning} placeholder="意思" onBlur={(e) => e.target.value !== c.meaning && updateCard(c.id, { meaning: e.target.value })} />
                {c.etymology ? <div className="muted small">詞源：{c.etymology}</div> : null}
                {c.related.length ? <div className="muted small">聯想：{c.related.join('、')}</div> : null}
                {c.sentence ? <div className="small">「{c.sentence}」{c.translation ? <span className="muted"> {c.translation}</span> : null}</div> : null}
                {c.source ? <div className="muted small">🎬 {c.source}</div> : null}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="empty">還沒有卡片。到 <Link to={`/${lang.code}/lookup`}>發音查詢</Link> 查一個字，按「＋ 加入單字卡」。</p>
      )}

      <details className="help">
        <summary>怎麼放進 Anki？</summary>
        <p><b>方法一：下載 TSV</b>。Anki → 檔案 → 匯入，選下載的 .txt。檔案已指定「Basic」筆記類型與牌組；若你的 Anki 是中文介面，筆記類型名稱可能是「基本型」，在匯入畫面改選即可。</p>
        <p><b>方法二：送到 Anki（一鍵）</b>。需要 Anki 開著並安裝 AnkiConnect 外掛（代碼 2055492159）。到 工具 → 外掛 → AnkiConnect → 設定，把這個網站加進 <code>webCorsOriginList</code>：</p>
        <pre>{`"webCorsOriginList": ["http://localhost", "${location.origin}"]`}</pre>
        <p>第一次會自動建立筆記類型「{ANKI_MODEL}」（欄位：單字、發音、意思、詞源、聯想、例句、翻譯、出處）。重複的卡片會略過。</p>
        <label className="field">
          <span>AnkiConnect 位址</span>
          <input defaultValue={ankiUrl()} onBlur={(e) => localStorage.setItem(ANKI_URL_KEY, e.target.value.trim())} />
        </label>
      </details>
    </section>
  );
}
