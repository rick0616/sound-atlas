import { Link, Navigate, useParams } from 'react-router-dom';
import { useLang } from './useLang';

export default function Topics() {
  const lang = useLang();
  const { id } = useParams();
  if (!lang) return <Navigate to="/" replace />;
  const article = id ? lang.articles.find((a) => a.id === id) : undefined;

  return (
    <div className="split">
      <nav className="side-list">
        <h4>專題</h4>
        {lang.articles.map((a) => (
          <Link key={a.id} to={`/${lang.code}/topics/${a.id}`} className={a.id === id ? 'on' : ''}>
            {a.title}
          </Link>
        ))}
      </nav>
      <article className="rule topic">
        {article ? (
          <>
            <h1>{article.title} {article.native ? <small className="muted">{article.native}</small> : null}</h1>
            <p className="lead">{article.summary}</p>
            <article.Component lang={lang} />
          </>
        ) : (
          <>
            <h1>專題</h1>
            <p className="lead">深入認識語言的背景與真實用法：語音史、漢字音、四字成語、日常口語與各地差異。</p>
            <div className="cards">
              {lang.articles.map((a) => (
                <Link key={a.id} to={`/${lang.code}/topics/${a.id}`} className="card">
                  <div className="card-title">{a.title} {a.native ? <small className="muted">{a.native}</small> : null}</div>
                  <p>{a.summary}</p>
                </Link>
              ))}
            </div>
          </>
        )}
      </article>
    </div>
  );
}
