import { useEffect, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { AnalysisView, ExternalLinks } from '../components/AnalysisView';
import { WordChip } from '../components/WordChip';
import { AddCardForm, DictionaryPanel } from '../components/DictionaryPanel';
import { analyzeWithReading, collectsCards } from '../core/cards';
import { PitchSection } from '../components/Pitch';
import { MyQuotes } from '../components/QuoteBits';
import { isSingleWord } from '../components/WordPanel';
import { SpeakButton } from '../components/Speak';
import { ExplainDataGate } from '../components/WordExplain';
import { useExplainData } from '../components/useExplainData';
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
  // Japanese 漢字 are read by the tokenizer: load it when the analyser cannot read the query (or its sentence).
  const unread = (t: string) => !!t && !!lang?.explainDataSize && !!lang.analyze?.(t).unread;
  const { status } = useExplainData(lang, (unread(q) && !reading.trim()) || unread(ctx));
  if (!lang) return <Navigate to="/" replace />;
  if (!lang.analyze) return <p className="empty">{lang.name}的發音分析還在規劃中。</p>;

  // A word picked by id may read differently from its spelling: über|setzen, über+setzen.
  const named = q && lemma ? lang.cardFor?.({ text: lemma, gloss: '' }) : undefined;
  // Macht, picked in the dictionary, is not the form of machen the lists take it for.
  const chosen = named && (named.id === lemma || named.lemma === lemma) ? named : undefined;
  const { WordDetail } = lang;
  // A chosen dictionary form the word lists do not have replaces what was typed (gehört → hören).
  const target = WordDetail && lemma && !chosen?.id ? chosen?.lemma ?? lemma : q;
  const picked = chosen ?? (q && !(WordDetail && lemma) ? lang.cardFor?.({ text: target, gloss: '', ...(ctx ? { context: ctx } : {}) }) : undefined);
  const analysis = q ? analyzeWithReading(lang, chosen ? chosen.spelled ?? chosen.lemma : target, reading) ?? null : null;
  const readFrom = analysis && !analysis.unread && !picked && analysis.input !== target.trim() ? analysis.input : '';
  const guessed = readFrom && readFrom !== reading.trim();
  // A sentence typed without spaces (私は学生です): its words, to look up one by one.
  const words = q && lang.segment ? lang.segment(q.trim())?.filter((x) => x.word) ?? null : null;
  const sentence = !!words && words.length > 1;
  const ctxPieces = ctx ? (lang.segment ? lang.segment(ctx) : null) ?? ctx.split(/(\s+)/).map((t) => ({ text: t, word: /\S/.test(t) })) : [];
  // German: the word's breakdown leads and its pronunciation follows; a sentence is offered word by word.
  const phrase = !!WordDetail && /\s/.test(target.trim()) && !picked?.id;
  const phraseWords = phrase ? [...new Set(target.match(/\p{L}[\p{L}|+-]*/gu) ?? [])] : [];
  const matches = q ? lang.words.filter((w) => w.text.includes(q) || w.gloss.includes(q)).slice(0, 12) : [];

  const sounds = analysis && (analysis.output || analysis.unread) ? <AnalysisView lang={lang} analysis={analysis} written={target.trim()} /> : null;
  const links = (
    <>
      <h3>{WordDetail ? '真人發音與外部字典' : '真人發音'}</h3>
      <ExternalLinks lang={lang} text={picked?.lemma ?? target} />
    </>
  );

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
            {ctxPieces.map(({ text: tok, word }, k) =>
              word ? (
                <button key={k} type="button" className={`ctx-word ${tok.includes(q) && q ? 'on' : ''}`} onClick={() => go({ q: tok.replace(/[.,!?…"“”'‘’()「」、。！？]/g, '') })}>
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
          <MyQuotes lang={lang} word={picked?.lemma ?? target} context={ctx || undefined} except={ctx || undefined} />
          {readFrom ? (
            <p className="muted small">
              「{q}」{guessed ? '依斷詞推測' : ''}讀作 <b lang={lang.code}>{readFrom}</b>，下面分析這個讀音。
              {guessed ? '（多音字可能讀錯；單詞可在下方「音調」點選正確讀音。）' : ''}
            </p>
          ) : null}
          {analysis.unread && !reading.trim() && status !== 'ready' ? <ExplainDataGate lang={lang} text={q} what="讀出漢字" /> : null}
          {sentence ? (
            <>
              <h3>逐詞查詢</h3>
              <div className="chips">
                {words!.map((w, k) => (
                  <button key={k} className="chip" onClick={() => go({ q: w.text, ctx: q.trim() })}><b lang={lang.code}>{w.text}</b></button>
                ))}
              </div>
            </>
          ) : null}
          {WordDetail ? (
            <WordDetail
              key={`${q}|${lemma ?? ''}`}
              lang={lang}
              query={target}
              id={chosen?.id ?? (chosen ? undefined : lemma)}
              onPick={(id) => { go({ q, lemma: id }); window.scrollTo(0, 0); }}
              context={ctx ? { sentence: ctx, translation: tr, source: src } : undefined}
              phrase={phrase}
            >
              {phraseWords.length ? (
                <>
                  <h3>逐詞查詢</h3>
                  <div className="chips">
                    {phraseWords.map((w) => (
                      <button key={w} className="chip" onClick={() => setParams({ q: w, ctx: q.trim() })}>
                        <b lang={lang.code}>{w}</b>
                        <small>{lang.cardFor?.({ text: w, gloss: '', context: q })?.meaning.split('｜')[0]}</small>
                      </button>
                    ))}
                  </div>
                </>
              ) : null}
              {sounds}
              {analysis.output ? links : null}
            </WordDetail>
          ) : sounds}
          {lang.pitch && isSingleWord(q) && !sentence ? <PitchSection
              lang={lang}
              text={q.trim()}
              readingHref={(r) => `/${lang.code}/lookup?${new URLSearchParams({ q, r, ...(lemma ? { lemma } : {}), ...(ctx ? { ctx } : {}), ...(tr ? { tr } : {}), ...(src ? { src } : {}) })}`}
            /> : null}
          {lang.dictionary && !WordDetail && q.trim() && !/\s/.test(q.trim()) && !sentence ? (
            <DictionaryPanel
              lang={lang}
              query={q}
              lemma={lemma}
              onLemma={(l) => go({ q, lemma: l })}
              context={ctx ? { sentence: ctx, translation: tr, source: src } : undefined}
            />
          ) : null}
          {!lang.dictionary && !WordDetail && collectsCards(lang) && isSingleWord(q) ? (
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
          {WordDetail ? null : links}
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
          {WordDetail ? <p className="muted">變化形和片語也查得到（Maßnahmen、eine Entscheidung treffen），也可以輸入中文或英文意思找德文，或貼一整句再逐詞點開。</p> : lang.words.length ? <p className="muted">也可以輸入中文釋義搜尋例字，例如「學校」。</p> : null}
        </div>
      )}
    </section>
  );
}
