import { Link } from 'react-router-dom';
import { languages } from '../core/registry';

export default function Home() {
  return (
    <section>
      <h1>Sound Atlas</h1>
      <p className="lead">從字母到音變：點任何字母或單字，聽發音、看它為什麼這樣唸、再到 YouGlish 聽真人怎麼說。</p>
      <p className="guide-hint">
        第一次來？先看 <Link to="/guide">使用說明</Link>，三分鐘就能上手。<Link to="/guide/changelog">最近更新 →</Link>
      </p>
      <div className="cards">
        {languages.map((l) => (
          <Link key={l.code} to={`/${l.code}`} className={`card ${l.status}`}>
            <div className="card-big">{l.nativeName}</div>
            <div className="card-title">{l.name}{l.status === 'planned' ? '（規劃中）' : ''}</div>
            <p>{l.tagline}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
