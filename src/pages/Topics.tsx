import { Navigate, useParams } from 'react-router-dom';
import { groupBy, SectionIndex, SectionPage, shortTitle } from '../components/SectionNav';
import { useLang } from './useLang';

export default function Topics() {
  const lang = useLang();
  const { id } = useParams();
  if (!lang) return <Navigate to="/" replace />;
  const article = id ? lang.articles.find((a) => a.id === id) : undefined;
  const home = `/${lang.code}/topics`;
  const groups = groupBy(lang.articles, (a) => a.group, (a) => ({
    id: a.id, to: `${home}/${a.id}`, title: a.title, short: shortTitle(a.title), desc: a.summary,
  }));

  if (!article) return <SectionIndex title="專題" groups={groups} />;
  return (
    <SectionPage title="專題" home={home} groups={groups} id={article.id} className="topic" key={article.id}>
      <h1>{article.title} {article.native ? <small className="muted">{article.native}</small> : null}</h1>
      <article.Component lang={lang} />
    </SectionPage>
  );
}
