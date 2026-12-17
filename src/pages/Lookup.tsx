import { useEffect, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { AnalysisView, ExternalLinks } from '../components/AnalysisView';
import { WordChip } from '../components/WordChip';
import { AddCardForm, DictionaryPanel } from '../components/DictionaryPanel';
import { analyzeWithReading, collectsCards } from '../core/cards';
import { PitchSection } from '../components/Pitch';
import { isSingleWord } from '../components/WordPanel';
import { SpeakButton } from '../components/Speak';
import { useLang } from './useLang';

export default function Lookup() {
  const lang = useLang();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const lemma = params.get('lemma') ?? undefined;
  const ctx = params.get('ctx') ?? '';
  const tr = params.get('tr') ?? '';
  const src = params.get('src') ?? '';
  /** Reading supplied with a word the analyser cannot read (Japanese 漢字: q=学校&r=がっこう). */
  const reading = params.get('r') ?? '';
  /** Keep the video context while moving between words of the same sentence. */
  const go = (next: Record<string, string>) => {
    const keep: Record<string, string> = {};
    if (ctx) keep.ctx = ctx;
    if (tr) keep.tr = tr;
    if (src) keep.src = src;
    setParams({ ...keep, ...next });
  };
  const [draft, setDraft] = useState(q);
  useEffect(() => setDraft(q), [q]);
  if (!lang) return <Navigate to="/" replace />;
  if (!lang.analyze) return <p className="empty">{lang.name}的發音分析還在規劃中。</p>;

  const analysis = q ? analyzeWithReading(lang, q, reading) ?? null : null;
  const readFrom = analysis && reading.trim() && analysis.input === reading.trim() && analysis.input !== q.trim() ? reading.trim() : '';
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
          placeholder={lang.lookupPlaceholder ?? `輸入${lang.name}單字或句子`}
          lang={lang.code}
        />
        <button type="submit">分析</button>
      </form>

      {ctx ? (
        <div className="context">
          {src ? <div className="muted small">🎬 {src}</div> : null}
          <div className="ctx-sentence" lang={lang.code}>
            {ctx.split(/(\s+)/).map((tok, k) =>
              /\S/.test(tok) ? (
                <button key={k} type="button" className={`ctx-word ${tok.includes(q) && q ? 'on' : ''}`} onClick={() => go({ q: tok.replace(/[.,!?…"“”'‘’()「」]/g, '') })}>
                  {tok}
                </button>
              ) : tok,
            )}
            <SpeakButton text={ctx} lang={lang.ttsLang} />
          </div>
          {tr ? <div className="muted">{tr}</div> : null}
          <button type="button" className="link-btn small" onClick={() => go({ q: ctx })}>看整句發音</button>
        </div>
      ) : null}

      {analysis ? (
        <>
          {readFrom ? <p className="muted small">「{q}」讀作 <b lang={lang.code}>{readFrom}</b>，下面分析這個讀音。</p> : null}
          <AnalysisView lang={lang} analysis={analysis} />
          {lang.pitch && isSingleWord(q) ? <PitchSection
              lang={lang}
              text={q.trim()}
              readingHref={(r) => `/${lang.code}/lookup?${new URLSearchParams({ q, r, ...(lemma ? { lemma } : {}), ...(ctx ? { ctx } : {}), ...(tr ? { tr } : {}), ...(src ? { src } : {}) })}`}
            /> : null}
          {lang.dictionary && q.trim() && !/\s/.test(q.trim()) ? (
            <DictionaryPanel
              lang={lang}
              query={q}
              lemma={lemma}
              onLemma={(l) => go({ q, lemma: l })}
              context={ctx ? { sentence: ctx, translation: tr, source: src } : undefined}
            />
          ) : null}
          {!lang.dictionary && collectsCards(lang) && isSingleWord(q) ? (
            <>
              <h3>單字卡</h3>
              {analysis.unread ? <p className="muted small">還不知道讀音：先在上面的「音調」點一個讀音，卡片才有發音。</p> : null}
              <AddCardForm
                card={{
                  lang: lang.code, word: q.trim(), lemma: (lemma ?? q).trim(),
                  pron: analysis.unread ? '' : analysis.output, roman: analysis.unread ? '' : analysis.romanization ?? '',
                  related: [],
                  ...(ctx ? { sentence: ctx } : {}), ...(tr ? { translation: tr } : {}), ...(src ? { source: src } : {}),
                }}
              />
            </>
          ) : null}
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
            {(lang.lookupSamples ?? []).map((s) => (
              <button key={s} className="chip" onClick={() => setParams({ q: s })}><b>{s}</b></button>
            ))}
          </div>
          <p className="muted">也可以輸入中文釋義搜尋例字，例如「學校」。</p>
        </div>
      )}
    </section>
  );
}
