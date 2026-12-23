import { Link, Navigate, useParams } from 'react-router-dom';
import { WordChip } from '../components/WordChip';
import { useLang } from './useLang';

const LEVEL = { 1: '入門', 2: '進階', 3: '高階' } as const;

export default function Rules() {
  const lang = useLang();
  const { id } = useParams();
  if (!lang) return <Navigate to="/" replace />;
  const rule = id ? lang.rules.find((r) => r.id === id) : undefined;

  return (
    <div className="split">
      <nav className="side-list">
        {([1, 2, 3] as const).filter((lv) => lang.rules.some((r) => r.level === lv)).map((lv) => (
          <div key={lv}>
            <h4>{LEVEL[lv]}</h4>
            {lang.rules.filter((r) => r.level === lv).map((r) => (
              <Link key={r.id} to={`/${lang.code}/rules/${r.id}`} className={r.id === id ? 'on' : ''}>
                {r.name} <small className="muted">{r.native.split(' ')[0]}</small>
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <article className="rule">
        {rule ? (
          <>
            <h1>{rule.name} <small className="muted">{rule.native}</small></h1>
            <p className="lead">{rule.summary}</p>
            {!rule.automatic ? <p className="banner">這條是教學用說明，引擎不會自動套用（輸出以標準發音為準）。</p> : null}
            {rule.body.map((p, k) => <p key={k}>{p}</p>)}
            {rule.Component ? <rule.Component lang={lang} /> : null}
            {rule.table ? (
              <table>
                <thead><tr>{rule.table.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>
                  {rule.table.rows.map((row, k) => (
                    <tr key={k}>{row.map((c, j) => <td key={j}>{c}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            ) : null}
            <h3>例字（點一下聽發音＋看推導）</h3>
            <div className="chips">
              {rule.examples.map((e) => (
                <WordChip key={e.text} lang={lang} word={{ text: e.text, gloss: e.note ? `${e.gloss ?? ''}　${e.note.replace(/^!\s*/, '')}` : e.gloss ?? '', pron: e.pron }} />
              ))}
            </div>
            {rule.related?.length ? (
              <p className="muted">
                相關規則：{rule.related.map((r) => (
                  <Link key={r} to={`/${lang.code}/rules/${r}`} className="rule-tag">{lang.rules.find((x) => x.id === r)?.name ?? r}</Link>
                ))}
              </p>
            ) : null}
          </>
        ) : (
          <>
            <h1>音變規則</h1>
            <p className="lead">{lang.name}「怎麼寫」和「怎麼唸」常常不同。下面的規則決定了實際發音；建議依「入門 → 進階 → 高階」的順序學。</p>
            <div className="cards">
              {lang.rules.map((r) => (
                <Link key={r.id} to={`/${lang.code}/rules/${r.id}`} className="card">
                  <div className="card-title">{r.name} <small className="muted">{r.native.split(' ')[0]}</small></div>
                  <p>{r.summary}</p>
                  <small className="muted">{r.examples.slice(0, 3).map((e) => `${e.text} [${e.pron}]`).join('　')}</small>
                </Link>
              ))}
            </div>
          </>
        )}
      </article>
    </div>
  );
}
