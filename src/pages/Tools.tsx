import { Navigate } from 'react-router-dom';
import { useLang } from './useLang';

export default function Tools() {
  const lang = useLang();
  if (!lang) return <Navigate to="/" replace />;
  return (
    <section>
      <h1>工具</h1>
      {lang.tools.map(({ id, title, description, Component }) => (
        <div key={id} className="tool-card">
          <h2>{title}</h2>
          <p className="muted">{description}</p>
          <Component />
        </div>
      ))}
    </section>
  );
}
