import { Navigate } from 'react-router-dom';
import { TopicTabs } from '../components/TopicKit';
import { useLang } from './useLang';

export default function Tools() {
  const lang = useLang();
  if (!lang) return <Navigate to="/" replace />;
  return (
    <section className="tools">
      <h1>{lang.tools.length === 1 ? lang.tools[0].title : '工具'}</h1>
      <TopicTabs
        next={false} key={lang.code}
        tabs={lang.tools.map(({ id, title, description, Component }) => ({
          id, label: title,
          content: <><p className="muted">{description}</p><Component /></>,
        }))}
      />
    </section>
  );
}
