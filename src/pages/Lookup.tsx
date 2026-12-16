import { useEffect, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { AnalysisView, ExternalLinks } from '../components/AnalysisView';
import { WordChip } from '../components/WordChip';
import { useLang } from './useLang';

const SAMPLES = ['읽는다', '신라', '같이', '좋아요', '국물', '할 수 있다', '색연필', '감사합니다', '없어요', '맛있어요'];

export default function Lookup() {
  const lang = useLang();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const [draft, setDraft] = useState(q);
  useEffect(() => setDraft(q), [q]);
  if (!lang) return <Navigate to="/" replace />;
  if (!lang.analyze) return <p className="empty">{lang.name}的發音分析還在規劃中。</p>;

  const analysis = q ? lang.analyze(q) : null;
  const matches = q ? lang.words.filter((w) => w.text.includes(q) || w.gloss.includes(q)).slice(0, 12) : [];

  return (
    <section className="lookup">
      <form
        className="search"
        onSubmit={(e) => {
          e.preventDefault();
          setParams(draft.trim() ? { q: draft.trim() } : {});
        }}
      >
        <input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="輸入韓文單字或句子，例如 읽는다、할 수 있어요"
          lang="ko"
        />
        <button type="submit">分析</button>
      </form>

      {analysis ? (
        <>
          <AnalysisView lang={lang} analysis={analysis} />
          <h3>真人發音</h3>
          <ExternalLinks lang={lang} text={q} />
          {matches.length ? (
            <>
              <h3>相關例字</h3>
              <div className="chips">{matches.map((w) => <WordChip key={w.text} lang={lang} word={w} />)}</div>
            </>
          ) : null}
        </>
      ) : (
        <div className="empty">
          <p>試試看：</p>
          <div className="chips">
            {SAMPLES.map((s) => (
              <button key={s} className="chip" onClick={() => setParams({ q: s })}><b>{s}</b></button>
            ))}
          </div>
          <p className="muted">也可以輸入中文釋義搜尋例字，例如「學校」。</p>
        </div>
      )}
    </section>
  );
}
