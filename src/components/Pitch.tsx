/**
 * Pitch accent drawings: mora-by-mora high/low (Japanese 東京式・京阪式) and the
 * per-word pitch list used by the lookup page and the word drawer.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { LanguageModule, PitchCandidate } from '../core/types';
import { InlineWord } from './WordChip';

/**
 * Mora-by-mora pitch: high morae sit higher with a line over them; the
 * particle (default が) is greyed out. `pattern` has one H/L per mora plus one
 * for the particle. Pass `morae` when a mora is more than one character (きょ).
 */
export function Pitch({ kana, pattern, morae, particle = 'が', showPattern = true }: {
  kana: string;
  pattern: string;
  morae?: string[];
  particle?: string;
  showPattern?: boolean;
}) {
  const cells = [...(morae ?? [...kana]), particle];
  return (
    <span className="pitch" aria-label={pattern}>
      {cells.map((m, i) => (
        <span key={i} className={`${pattern[i] === 'H' ? 'p-hi' : 'p-lo'}${i === cells.length - 1 ? ' p-particle' : ''}`}>
          {m}
        </span>
      ))}
      {showPattern ? <small className="muted mono">{pattern}</small> : null}
    </span>
  );
}

type PitchState = { text: string; list?: PitchCandidate[]; error?: boolean };

/** Loads `lang.pitch(text)`; undefined list while loading. */
export function usePitch(lang: LanguageModule, text: string): PitchState {
  const [state, setState] = useState<PitchState>({ text });
  useEffect(() => {
    if (!lang.pitch || !text) return;
    let live = true;
    setState({ text });
    lang.pitch(text).then(
      (list) => live && setState({ text, list }),
      () => live && setState({ text, error: true }),
    );
    return () => {
      live = false;
    };
  }, [lang, text]);
  return state.text === text ? state : { text };
}

/** Several words with the same reading but different pitch (はし: 箸・橋・端). */
function homophones(list: PitchCandidate[]): boolean {
  const byReading = new Map<string, Set<string>>();
  for (const c of list) {
    const s = byReading.get(c.reading) ?? new Set<string>();
    s.add(c.patterns[0]);
    byReading.set(c.reading, s);
  }
  return [...byReading.values()].some((s) => s.size > 1);
}

const SHOW = 8;

/** The 「音調（東京）」 section of the lookup page. */
export function PitchSection({ lang, text, readingHref }: {
  lang: LanguageModule;
  text: string;
  /** Where a reading of a 漢字 word links to; default: look the reading up on its own. */
  readingHref?: (reading: string) => string;
}) {
  const { list, error } = usePitch(lang, text);
  const [all, setAll] = useState(false);
  useEffect(() => setAll(false), [text]);
  const hasHan = /\p{Script=Han}/u.test(text);

  let body;
  if (error) body = <p className="muted">音調資料載入失敗，請稍後再試。</p>;
  else if (!list) body = <p className="muted">載入音調資料…</p>;
  else if (!list.length) {
    body = (
      <p className="muted">
        查不到「{text}」的音調。資料只收單詞的辭書形：複合詞（図書館 = 図書＋館）、活用形（食べた）與片語請拆開或改查原形
        {hasHan ? '；也可以改輸入讀音' : ''}。
      </p>
    );
  } else {
    const shown = all ? list : list.slice(0, SHOW);
    const readings = [...new Set(list.map((c) => c.reading))];
    body = (
      <>
        {homophones(list) ? <p className="callout small">同音異調：讀音相同的詞，音調不同、意思不同。注意接助詞 が 時的高低。</p> : null}
        {hasHan ? (
          <p className="muted small">
            讀音：{readings.map((r, k) => (
              <span key={r}>{k ? '、' : ''}<Link to={readingHref ? readingHref(r) : `/${lang.code}/lookup?q=${encodeURIComponent(r)}`}>{r}</Link></span>
            ))}
            （點讀音看實際發音與音變）
          </p>
        ) : null}
        <div className="table-wrap">
          <table className="pitch-table">
            <thead>
              <tr><th>詞</th><th>高低（接 が）</th><th>型</th><th>詞性</th></tr>
            </thead>
            <tbody>
              {shown.map((c, k) => (
                <tr key={`${c.written}-${c.reading}-${k}`}>
                  <td className="big" lang={lang.code}>
                    <InlineWord lang={lang} text={c.written} />
                    {c.spellings.length > 1 ? <small className="muted">（{c.spellings.slice(1).join('・')}）</small> : null}
                  </td>
                  <td lang={lang.code}>
                    {c.patterns.map((p, j) => (
                      <div key={j}><Pitch kana={c.reading} morae={c.morae} pattern={p} /></div>
                    ))}
                  </td>
                  <td>
                    {c.types.map((t, j) => (
                      <div key={j}>{t} <span className="mono">[{c.accents[j]}]</span>{j ? <small className="muted">（也有人唸）</small> : null}</div>
                    ))}
                  </td>
                  <td className="muted">{c.pos}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {list.length > SHOW && !all ? (
          <button type="button" className="link-btn small" onClick={() => setAll(true)}>顯示全部 {list.length} 個</button>
        ) : null}
      </>
    );
  }

  return (
    <div className="pitch-section">
      <h3>音調（東京）</h3>
      {body}
      <p className="muted small">
        [數字] 是音調在第幾拍之後下降（0 = 不下降）。資料來自 UniDic，字典之間偶有不同；關西等地的音調不一樣。
        <Link to={`/${lang.code}/rules/accent`}>音調怎麼看 →</Link>
      </p>
    </div>
  );
}

/** Compact pitch lines for the word drawer. */
export function PitchBrief({ lang, text }: { lang: LanguageModule; text: string }) {
  const { list } = usePitch(lang, text);
  if (!list?.length) return null;
  const shown = list.slice(0, 3);
  return (
    <div className="pitch-brief">
      {shown.map((c, k) => (
        <div key={k} lang={lang.code}>
          <b>{c.written}</b> <Pitch kana={c.reading} morae={c.morae} pattern={c.patterns[0]} showPattern={false} />
          <small className="muted">{c.types[0]} [{c.accents.join('・')}]</small>
        </div>
      ))}
      {list.length > shown.length ? <small className="muted">另有 {list.length - shown.length} 個同音詞</small> : null}
    </div>
  );
}
