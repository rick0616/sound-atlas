/**
 * 從 Anki 匯入: pick a text file Anki exported, or a deck of the Anki running on
 * this computer; say which field is which; look at the first words; import.
 */
import { useMemo, useRef, useState } from 'react';
import { ankiDecks, draftsFromAnki, importDrafts, readAnkiDeck, readAnkiFile, undoImport, wordLang, type ImportResult } from '../core/ankiImport';
import { fieldCount, fieldText, guessMapping, mappedWords, ROLES, sortNotes, type AnkiNotes, type Mapping, type NoteGroup, type RawNote } from '../core/ankiNotes';
import { ANKI_MODEL } from '../core/cards';
import { getLanguage } from '../core/registry';
import { statusLabel } from '../core/srs';
import type { LanguageModule } from '../core/types';

const PREVIEW = 5;
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n)}…` : s);

/** A field as offered in the menus: its name, or its place, with what the first note has there. */
function fieldLabel(g: NoteGroup, k: number): string {
  const sample = g.notes.map((n) => fieldText(n.fields[k])).find(Boolean);
  return `${g.names?.[k] ?? `第 ${k + 1} 欄`}${sample ? `：${clip(sample.split('\n')[0], 18)}` : '（空的）'}`;
}

function MappingRow({ group, map, onChange }: { group: NoteGroup; map: Mapping; onChange: (m: Mapping) => void }) {
  const count = fieldCount(group);
  return (
    <fieldset className="anki-map">
      <legend>{group.type ? `筆記類型「${group.type}」` : '檔案裡的筆記'}　<span className="muted">{group.notes.length} 則</span></legend>
      {ROLES.map(([role, label]) => (
        <label key={role} className="field">
          <span>{label}</span>
          <select value={map[role] ?? ''} onChange={(e) => onChange({ ...map, [role]: e.target.value === '' ? undefined : Number(e.target.value) })}>
            <option value="">{role === 'word' ? '（不匯入這些筆記）' : '（沒有）'}</option>
            {Array.from({ length: count }, (_, k) => <option key={k} value={k}>{fieldLabel(group, k)}</option>)}
          </select>
        </label>
      ))}
    </fieldset>
  );
}

export function AnkiImport({ lang, deck: sentTo }: {
  lang: LanguageModule;
  /** The deck cards are sent to, offered first. */
  deck: string;
}) {
  const file = useRef<HTMLInputElement>(null);
  const [decks, setDecks] = useState<string[]>();
  const [deck, setDeck] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notes, setNotes] = useState<AnkiNotes>();
  const [maps, setMaps] = useState<Mapping[]>([]);
  const [studiedOnly, setStudiedOnly] = useState(false);
  const [withProgress, setWithProgress] = useState(true);
  const [withTags, setWithTags] = useState(true);
  const [done, setDone] = useState<ImportResult & { elsewhere: string }>();

  const run = async (what: string, job: () => Promise<void>) => {
    setBusy(what);
    setError('');
    try {
      await job();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy('');
    }
  };
  const show = (raw: RawNote[]) => {
    const sorted = sortNotes(raw);
    setNotes(sorted);
    setMaps(sorted.groups.map((g) => guessMapping(g, lang.code)));
    setDone(undefined);
  };
  const pickFile = (f: File) => run('讀取檔案…', async () => { setNotes(undefined); show(await readAnkiFile(f)); });
  const connect = () => run('連線中…', async () => {
    const list = await ankiDecks();
    setDecks(list);
    setDeck(list.includes(sentTo) ? sentTo : list.find((d) => d !== 'Default') ?? list[0] ?? '');
  });
  const readDeck = () => run('讀取牌組…', async () => {
    setNotes(undefined);
    const raw = await readAnkiDeck(deck, (n, all) => setBusy(`讀取牌組… ${n}／${all}`));
    if (!raw.length) throw new Error(`牌組「${deck}」裡沒有筆記。`);
    show(raw);
  });

  const all = useMemo(() => (notes ? [...notes.own, ...notes.groups.flatMap((g, k) => mappedWords(g, maps[k] ?? {}))] : []), [notes, maps]);
  const studied = all.filter((w) => w.srs).length;
  const words = studiedOnly && studied ? all.filter((w) => w.srs) : all;
  /** The learner's own tags; topics of cards sent from here always come back. */
  const tags = [...new Set(all.flatMap((w) => (w.own ? [] : w.topics ?? [])))];

  /** 德文 1 張、日文 2 張: cards that go to another language than this page's. */
  const elsewhere = (codes: string[]) => {
    const n = new Map<string, number>();
    for (const c of codes) if (c !== lang.code) n.set(c, (n.get(c) ?? 0) + 1);
    return [...n].map(([c, k]) => `${getLanguage(c)?.name ?? c} ${k} 張`).join('、');
  };
  const ownElsewhere = notes ? elsewhere(notes.own.map((w) => wordLang(w, lang.code))) : '';

  const save = () => run('匯入中…', async () => {
    const drafts = await draftsFromAnki(words.map((w) => ({ ...w, ...(withProgress ? {} : { srs: undefined }), ...(withTags || w.own ? {} : { topics: undefined }) })), lang.code, setBusy);
    const result = importDrafts(drafts);
    setDone({ ...result, elsewhere: elsewhere(result.added.map((c) => c.lang)) });
    setNotes(undefined);
  });

  return (
    <div className="tool-card anki-import">
      <h2>從 Anki 匯入</h2>
      <div className="toolbar">
        <button type="button" className="btn" disabled={!!busy} onClick={() => file.current?.click()}>選擇匯出的檔案（.txt）</button>
        <input ref={file} type="file" accept=".txt,.csv,.tsv,.apkg,.colpkg,text/plain,text/csv" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) pickFile(f); }} />
        {decks ? (
          <>
            <label className="field inline">
              <span>Anki 裡的牌組</span>
              <select value={deck} onChange={(e) => setDeck(e.target.value)}>{decks.map((d) => <option key={d}>{d}</option>)}</select>
            </label>
            <button type="button" className="btn" disabled={!!busy || !deck} onClick={readDeck}>讀取這個牌組</button>
          </>
        ) : <button type="button" className="btn" disabled={!!busy} onClick={connect}>從開著的 Anki 讀取</button>}
      </div>
      {!notes && !done && !busy ? (
        <p className="small muted">檔案：在 Anki 按「檔案 → 匯出」，格式選「純文字筆記」（Notes in Plain Text），並勾選包含 HTML 與標籤。複習進度只有「從開著的 Anki 讀取」帶得回來。</p>
      ) : null}
      {busy ? <p className="banner" role="status">{busy}</p> : null}
      {error ? <p className="banner" role="alert">{error}</p> : null}

      {notes ? (
        <>
          {notes.own.length ? <p>從這裡送過去的卡片 {notes.own.length} 張，欄位會自動對應{ownElsewhere ? `（其中 ${ownElsewhere}會放回各自的單字卡頁）` : ''}。</p> : null}
          {notes.unread ? <p className="banner">有 {notes.unread} 則是從這裡送過去的，但匯出時沒有包含 HTML，單字、例句和意思黏在一起分不開，所以略過。請在 Anki 匯出時勾選「包含 HTML 和媒體引用」再選一次。</p> : null}
          {notes.groups.length ? (
            <p className="small muted">
              確認每一欄是什麼（已經先猜過）。
              {maps.some((m) => m.word === undefined) ? `沒有選「單字」的筆記不會匯入：裡面找不到${lang.name}的字。如果是別的語言，請到那個語言的單字卡頁匯入。` : null}
            </p>
          ) : null}
          {notes.groups.map((g, k) => (
            <MappingRow key={g.type} group={g} map={maps[k] ?? {}} onChange={(m) => setMaps((old) => old.map((x, j) => (j === k ? m : x)))} />
          ))}
          {words.length ? (
            <div className="table-wrap">
              <table>
                <thead><tr><th>單字</th><th>意思</th><th>例句</th>{studied ? <th>進度</th> : null}</tr></thead>
                <tbody>
                  {words.slice(0, PREVIEW).map((w, k) => (
                    <tr key={k}>
                      <td lang={wordLang(w, lang.code)}>{clip(w.word, 40)}{w.pron ? <small className="muted"> [{clip(w.pron, 30)}]</small> : null}</td>
                      <td>{clip(w.meaning, 60)}</td>
                      <td>{clip(w.sentence ?? '', 60)}</td>
                      {studied ? <td className="small">{withProgress ? statusLabel(w.srs, Date.now()) : '新卡'}</td> : null}
                    </tr>
                  ))}
                </tbody>
              </table>
              {words.length > PREVIEW ? <p className="small muted">…還有 {words.length - PREVIEW} 個</p> : null}
            </div>
          ) : null}
          {studied || tags.length ? (
            <p className="anki-options">
              {tags.length ? <label><input type="checkbox" checked={withTags} onChange={(e) => setWithTags(e.target.checked)} /> 把 Anki 的標籤當成主題（{clip(tags.join('、'), 40)}）</label> : null}
              {studied ? <label><input type="checkbox" checked={withProgress} onChange={(e) => setWithProgress(e.target.checked)} /> 帶著 Anki 的複習進度</label> : null}
              {studied && studied < all.length ? <label><input type="checkbox" checked={studiedOnly} onChange={(e) => setStudiedOnly(e.target.checked)} /> 只匯入在 Anki 學過的（{studied} 個）</label> : null}
            </p>
          ) : null}
          <div className="toolbar">
            <button type="button" className="btn primary" disabled={!words.length || !!busy} onClick={save}>匯入 {words.length} 個字</button>
            <button type="button" className="btn" disabled={!!busy} onClick={() => setNotes(undefined)}>取消</button>
          </div>
        </>
      ) : null}

      {done ? (
        <p className="banner ok" role="status">
          從 Anki 新增 {done.added.length} 張{done.elsewhere ? `（其中 ${done.elsewhere}放在各自的單字卡頁）` : ''}
          {done.before.length ? `，${done.before.length} 張已有的卡片補上了 Anki 的內容或進度` : ''}
          {done.same ? `，${done.same} 張已經有了、沒有變動` : ''}。
          {done.added.length || done.before.length ? <button type="button" className="link-btn" onClick={() => run('復原中…', async () => { undoImport(done); setDone(undefined); })}>↶ 復原</button> : null}
        </p>
      ) : null}

      <details className="help">
        <summary>匯入會怎麼處理？</summary>
        <p>從這裡送到 Anki 的卡片（一鍵送出的「{ANKI_MODEL}」或下載的 TSV）會自動認出來，回到原本的語言。自己的牌組要看一下哪一欄是單字、哪一欄是意思；圖片和音檔不會匯入。</p>
        <p>已經有的卡片（同一個字、同一句例句）不會重複，也不會蓋掉你在這裡寫的內容，只補上空白的意思、例句和記憶救星。進度以比較晚複習的那一邊為準。</p>
        <p>「從開著的 Anki 讀取」和「送到 Anki」一樣需要 AnkiConnect，設定方式見頁面最下面的「怎麼放進 Anki？」。</p>
      </details>
    </div>
  );
}
