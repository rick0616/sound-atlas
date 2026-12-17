import { Link } from 'react-router-dom';
import type { LanguageModule, WordExplanation } from '../core/types';
import { SpeakButton } from './Speak';

/** "사랑했어 = 사랑하- (愛) + -았/었어 (過去式)" with links to grammar pages. */
export function WordExplain({ lang, text, onNavigate }: { lang: LanguageModule; text: string; onNavigate?: () => void }) {
  if (!lang.explain) return null;
  const list = lang.explain(text);
  if (!list.length) {
    return <p className="explain muted">內建字典沒有這個詞形；可以用下方的 Naver 辭典查。</p>;
  }
  const [best, ...alts] = list;
  return (
    <div className="explain">
      <Reading lang={lang} x={best} onNavigate={onNavigate} />
      {alts.length ? (
        <div className="explain-alts">
          <span className="muted">也可能是：</span>
          {alts.slice(0, 3).map((a) => (
            <span key={a.lemma + a.parts.map((p) => p.text).join('+')} className="explain-alt">
              <b lang="ko">{a.lemma}</b> {a.gloss ?? a.parts.map((p) => p.label).join(' + ')}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function Reading({ lang, x, onNavigate }: { lang: LanguageModule; x: WordExplanation; onNavigate?: () => void }) {
  return (
    <>
      <div className="explain-head">
        {x.lemma !== x.surface ? <span className="muted">原形</span> : null}
        <b lang="ko" className="explain-lemma">{x.lemma}</b>
        {x.lemma !== x.surface && !x.segments ? <SpeakButton text={x.lemma} lang={lang.ttsLang} /> : null}
        {x.pos ? <span className="badge">{x.pos}</span> : null}
        {x.confidence === 'guess' ? <span className="badge warn" title="依詞尾形態推測，字典沒有收錄詞幹">推測</span> : null}
        {x.gloss ? <span className="explain-gloss">{x.gloss}</span> : null}
      </div>
      <ol className="explain-parts">
        {x.parts.map((p, k) => (
          <li key={k} className={`part part-${p.role}`}>
            <b lang="ko">{p.text}</b>
            {p.grammarId && lang.grammar.some((g) => g.id === p.grammarId) ? (
              <Link to={`/${lang.code}/grammar/${p.grammarId}`} onClick={onNavigate}>{p.label}</Link>
            ) : (
              <span>{p.label}</span>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}
