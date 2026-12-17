import { Link, Navigate, useParams } from 'react-router-dom';
import { SpeakButton } from '../components/Speak';
import { useLang } from './useLang';

export default function Grammar() {
  const lang = useLang();
  const { id } = useParams();
  if (!lang) return <Navigate to="/" replace />;
  const point = id ? lang.grammar.find((g) => g.id === id) : undefined;
  const categories = [...new Set(lang.grammar.map((g) => g.category))];

  return (
    <div className="split">
      <nav className="side-list">
        {categories.map((c) => (
          <div key={c}>
            <h4>{c}</h4>
            {lang.grammar.filter((g) => g.category === c).map((g) => (
              <Link key={g.id} to={`/${lang.code}/grammar/${g.id}`} className={g.id === id ? 'on' : ''}>{g.title}</Link>
            ))}
          </div>
        ))}
      </nav>
      <article className="rule">
        {point ? (
          <>
            <h1>{point.title}</h1>
            <p><code className="pattern">{point.pattern}</code> <span className="badge">{point.level}</span></p>
            <p className="lead">{point.meaning}</p>
            {point.forms ? (
              <table>
                <thead><tr><th>條件</th><th>形態</th><th>例</th></tr></thead>
                <tbody>
                  {point.forms.map((f) => (
                    <tr key={f.when}><td>{f.when}</td><td><b>{f.form}</b></td><td>{f.example}</td></tr>
                  ))}
                </tbody>
              </table>
            ) : null}
            <h3>例句</h3>
            <ul className="sentences">
              {point.examples.map((e) => (
                <li key={e.text}>
                  <SpeakButton text={e.text} lang={lang.ttsLang} />
                  <div>
                    <div lang="ko" className="sentence">{e.text}</div>
                    <div className="muted">{e.gloss}</div>
                  </div>
                  {lang.analyze ? (
                    <Link className="small-link" to={`/${lang.code}/lookup?q=${encodeURIComponent(e.text.replace(/[.?!]/g, ''))}`}>看發音</Link>
                  ) : null}
                </li>
              ))}
            </ul>
            {point.notes?.length ? (
              <>
                <h3>注意</h3>
                <ul className="notes">{point.notes.map((n) => <li key={n}>{n}</li>)}</ul>
              </>
            ) : null}
          </>
        ) : (
          <>
            <h1>文法</h1>
            <p className="lead">每個例句都能播放，並一鍵查看整句的實際發音。</p>
            {lang.articles.some((a) => a.id === 'fillers') ? (
              <p className="muted">
                想找日常口語常聽到的連接詞與語氣填充詞（근데、그니까、막、약간、있잖아…），見專題
                <Link to={`/${lang.code}/topics/fillers`}>「口語填充詞與連接詞」</Link>。
              </p>
            ) : null}
            {lang.articles.some((a) => a.id === 'speech-levels') ? (
              <p className="muted">
                不確定什麼時候該用 반말（半語）還是 존댓말（敬語）、何時加 -(으)시-，見專題
                <Link to={`/${lang.code}/topics/speech-levels`}>「半語與敬語使用時機」</Link>。
              </p>
            ) : null}
            {categories.map((c) => (
              <div key={c}>
                <h3>{c}</h3>
                <div className="cards">
                  {lang.grammar.filter((g) => g.category === c).map((g) => (
                    <Link key={g.id} to={`/${lang.code}/grammar/${g.id}`} className="card">
                      <div className="card-title">{g.title}</div>
                      <p>{g.meaning}</p>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </article>
    </div>
  );
}
