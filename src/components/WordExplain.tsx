import { Link } from 'react-router-dom';
import type { LanguageModule, WordExplanation } from '../core/types';
import { SpeakButton } from './Speak';
import { useExplainData } from './useExplainData';

/**
 * Asks for a language's large explain data (Japanese tokenizer) when `text` needs it
 * to be read at all (漢字), and offers a button otherwise. Null once it is ready.
 */
export function ExplainDataGate({ lang, text, what }: { lang: LanguageModule; text: string; what: string }) {
  const heavy = !!lang.explainDataSize;
  const needed = heavy && !!lang.analyze?.(text).unread;
  const { status, load } = useExplainData(lang, needed);
  if (!heavy || status === 'ready') return null;
  if (status === 'loading') return <p className="explain muted">載入斷詞字典中（{lang.explainDataSize}，只需下載一次）…</p>;
  if (status === 'error') {
    return <p className="explain muted">斷詞字典載入失敗。<button type="button" className="link-btn" onClick={load}>重試</button></p>;
  }
  return (
    <p className="explain muted">
      <button type="button" className="link-btn" onClick={load}>{what}</button>（需下載斷詞字典，{lang.explainDataSize}）
    </p>
  );
}

/** "사랑했어 = 사랑하- (愛) + -았/었어 (過去式)" with links to grammar pages. */
export function WordExplain({ lang, text, known, onNavigate }: {
  lang: LanguageModule;
  text: string;
  /** The word already explained in its sentence. */
  known?: WordExplanation;
  onNavigate?: () => void;
}) {
  const heavy = !!lang.explainDataSize;
  const { status } = useExplainData(lang, false);
  if (!lang.explain) return null;
  if (heavy && status !== 'ready' && !known) return <ExplainDataGate lang={lang} text={text} what="看詞性與文法拆解" />;
  const list = known ? [known] : lang.explain(text);
  if (!list.length) {
    return <p className="explain muted">內建字典沒有這個詞形；可以用下方的外部辭典查。</p>;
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
              <b lang={lang.code}>{a.lemma}</b> {a.gloss ?? a.parts.map((p) => p.label).join(' + ')}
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
        <b lang={lang.code} className="explain-lemma">{x.lemma}</b>
        {x.lemma !== x.surface && !x.segments ? <SpeakButton text={x.lemma} lang={lang.ttsLang} /> : null}
        {x.pos ? <span className="badge">{x.pos}</span> : null}
        {x.confidence === 'guess' ? <span className="badge warn" title="依詞尾形態推測，字典沒有收錄詞幹">推測</span> : null}
        {x.gloss ? <span className="explain-gloss">{x.gloss}</span> : null}
      </div>
      <ol className="explain-parts">
        {x.parts.map((p, k) => (
          <li key={k} className={`part part-${p.role}`}>
            <b lang={lang.code}>{p.text}</b>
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
