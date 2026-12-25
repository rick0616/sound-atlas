import { Link, Navigate, useParams } from 'react-router-dom';
import { groupBy, SectionIndex, SectionPage } from '../components/SectionNav';
import { SentenceRow } from '../components/TopicKit';
import { useLang } from './useLang';

/** Topics that go further than a grammar point can, linked from the index. */
const FURTHER = ['fillers', 'speech-levels', 'keigo', 'grammar-compare', 'connectors', 'verb-prep'];

export default function Grammar() {
  const lang = useLang();
  const { id } = useParams();
  if (!lang) return <Navigate to="/" replace />;
  const point = id ? lang.grammar.find((g) => g.id === id) : undefined;
  const home = `/${lang.code}/grammar`;
  const groups = groupBy(lang.grammar, (g) => g.category, (g) => ({ id: g.id, to: `${home}/${g.id}`, title: g.title, desc: g.meaning }));
  const further = lang.articles.filter((a) => FURTHER.includes(a.id));

  if (!point) {
    return (
      <SectionIndex
        title="文法" groups={groups}
        lead={further.length ? (
          <>另見專題：{further.map((a, k) => <span key={a.id}>{k ? '、' : ''}<Link to={`/${lang.code}/topics/${a.id}`}>{a.title.split('：')[0]}</Link></span>)}</>
        ) : undefined}
      />
    );
  }
  return (
    <SectionPage title="文法" home={home} groups={groups} id={point.id}>
      <h1>{point.title}</h1>
      <p><code className="pattern">{point.pattern}</code> <small className="muted">{point.level}</small></p>
      <p>{point.meaning}</p>
      {point.forms ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>條件</th><th>形態</th><th>例</th></tr></thead>
            <tbody>
              {point.forms.map((f) => (
                <tr key={f.when}><td>{f.when}</td><td><b>{f.form}</b></td><td>{f.example}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      <h3>例句</h3>
      <ul className="sentences">
        {point.examples.map((e) => <SentenceRow key={e.text} lang={lang} text={e.text} gloss={e.gloss} />)}
      </ul>
      {point.notes?.length ? (
        <>
          <h3>注意</h3>
          <ul className="notes">{point.notes.map((n) => <li key={n}>{n}</li>)}</ul>
        </>
      ) : null}
    </SectionPage>
  );
}
