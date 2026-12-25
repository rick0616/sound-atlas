import { Link, Navigate, useParams } from 'react-router-dom';
import { groupBy, SectionIndex, SectionPage } from '../components/SectionNav';
import { WordChip } from '../components/WordChip';
import { useLang } from './useLang';

const LEVEL = { 1: '入門', 2: '進階', 3: '高階' } as const;

export default function Rules() {
  const lang = useLang();
  const { id } = useParams();
  if (!lang) return <Navigate to="/" replace />;
  const rule = id ? lang.rules.find((r) => r.id === id) : undefined;
  const home = `/${lang.code}/rules`;
  const groups = groupBy([...lang.rules].sort((a, b) => a.level - b.level), (r) => LEVEL[r.level], (r) => ({
    id: r.id, to: `${home}/${r.id}`, short: r.name, desc: r.summary,
    title: <>{r.name} <small className="muted">{r.native.split(' ')[0]}</small></>,
  }));

  if (!rule) {
    return <SectionIndex title="音變規則" groups={groups} lead={`${lang.name}「怎麼寫」和「怎麼唸」常常不同。建議照入門、進階、高階的順序學。`} />;
  }
  return (
    <SectionPage title="音變規則" home={home} groups={groups} id={rule.id}>
      <h1>{rule.name} <small className="muted">{rule.native}</small></h1>
      <p className="lead">{rule.summary}</p>
      {!rule.automatic ? <p className="muted small">這條只作教學說明，發音查詢不會自動套用（以標準發音為準）。</p> : null}
      {rule.body.map((p, k) => <p key={k}>{p}</p>)}
      {rule.Component ? <rule.Component lang={lang} /> : null}
      {rule.table ? (
        <div className="table-wrap">
          <table>
            <thead><tr>{rule.table.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {rule.table.rows.map((row, k) => (
                <tr key={k}>{row.map((c, j) => <td key={j}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      <h3>例字 <small className="muted">點一下聽發音、看推導</small></h3>
      <div className="chips">
        {rule.examples.map((e) => (
          <WordChip key={e.text} lang={lang} word={{ text: e.text, gloss: e.note ? `${e.gloss ?? ''}　${e.note.replace(/^!\s*/, '')}` : e.gloss ?? '', pron: e.pron }} />
        ))}
      </div>
      {rule.related?.length ? (
        <p className="muted">
          相關規則：{rule.related.map((r, k) => (
            <span key={r}>{k ? '、' : ''}<Link to={`${home}/${r}`}>{lang.rules.find((x) => x.id === r)?.name ?? r}</Link></span>
          ))}
        </p>
      ) : null}
    </SectionPage>
  );
}
