import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import type { Letter, LetterTable, LetterTableHead } from '../core/types';
import { SpeakButton } from '../components/Speak';
import { WordChip } from '../components/WordChip';
import { ExternalLinks } from '../components/AnalysisView';
import { useLang } from './useLang';

export default function Letters() {
  const lang = useLang();
  const { id } = useParams();
  if (!lang) return <Navigate to="/" replace />;
  if (!lang.letterGroups.length) {
    return <p className="empty">{lang.name}沒有字母頁，請從<Link to={`/${lang.code}`}>{lang.name}首頁</Link>開始。</p>;
  }
  const all = lang.letterGroups.flatMap((g) => g.letters);
  const letter = id ? all.find((l) => l.id === id) : undefined;
  const sets = letter ? lang.examplesForLetter(letter.id) : [];

  return (
    <div className="split">
      <section className="letter-groups">
        {lang.letterGroups.map((g) => {
          const odd = new Set(g.table?.irregular);
          const cell = (l: Letter) => (
            <Link
              key={l.id}
              to={`/${lang.code}/letters/${encodeURIComponent(l.id)}`}
              className={`letter ${letter?.id === l.id ? 'on' : ''}`}
            >
              <span className="glyph">{l.glyph}</span>
              <small className={odd.has(l.id) ? 'irregular' : undefined}>{l.roman || l.parts?.join('+')}</small>
            </Link>
          );
          return (
            <div key={g.id} className="group">
              <h2>{g.title} <small className="muted">{g.subtitle}</small></h2>
              {g.note ? <p className="muted group-note">{g.note}</p> : null}
              {g.table ? (
                <LetterChart table={g.table} letters={g.letters} cell={cell} />
              ) : (
                <div className="letter-grid">{g.letters.map(cell)}</div>
              )}
            </div>
          );
        })}
      </section>

      <section className="letter-detail">
        {letter ? (
          <>
            <div className="detail-head">
              <span className="glyph-xl">{letter.glyph}</span>
              <div>
                {letter.name ? (
                  <div className="row">
                    <b className="name">{letter.name}</b>
                    <SpeakButton text={letter.name} lang={lang.ttsLang} />
                  </div>
                ) : null}
                <div className="muted">
                  {letter.roman ? <>羅馬字 <b>{letter.roman}</b></> : null}
                  {letter.ipa ? <> · IPA <b>/{letter.ipa}/</b></> : null}
                  {letter.parts ? <> · 組成 {letter.parts.join(' + ')}</> : null}
                </div>
              </div>
            </div>
            {letter.note ? <p>{letter.note}</p> : null}
            {letter.related?.length ? (
              <p className="muted">
                對比：{letter.related.map((r) => (
                  <Link key={r} to={`/${lang.code}/letters/${encodeURIComponent(r)}`} className="inline-letter">{r}</Link>
                ))}
              </p>
            ) : null}
            {sets.length ? (
              sets.map((s) => (
                <div key={s.label} className="example-set">
                  <h3>{s.label}</h3>
                  {s.hint ? <p className="muted">{s.hint}</p> : null}
                  <div className="chips">
                    {s.words.map((w) => <WordChip key={w.text} lang={lang} word={w} />)}
                  </div>
                </div>
              ))
            ) : (
              <>
                <p className="muted">這個字母還沒有例字。</p>
                <ExternalLinks lang={lang} text={letter.glyph} />
              </>
            )}
          </>
        ) : (
          <div className="empty">
            <p>{lang.code === 'ja'
              ? '← 點一個假名，看它在詞首、詞中的例字，以及清濁、長短音、促音的對比組；っ ん ー 依實際讀音分組。'
              : '← 點一個字母，看它當初聲、母音、收音（받침）和雙收音時的例字。'}</p>
            <p className="muted">每個例字都可以點：會播放發音、顯示音變過程，並附 YouGlish 連結。</p>
          </div>
        )}
      </section>
    </div>
  );
}

/** 五十音-style chart: a header row of columns (段), then one row per 行 with its label in front. */
function LetterChart({ table, letters, cell }: { table: LetterTable; letters: Letter[]; cell: (l: Letter) => ReactNode }) {
  const byId = new Map(letters.map((l) => [l.id, l]));
  const head = (h: LetterTableHead, cls: string) => (
    <span className={`lt-head ${cls}`}>
      {h.label}
      {h.sub ? <small>{h.sub}</small> : null}
    </span>
  );
  return (
    <div className="letter-table" style={{ '--cols': table.cols.length } as CSSProperties}>
      <span aria-hidden="true" />
      {table.cols.map((c) => <Fragment key={c.label}>{head(c, 'lt-col')}</Fragment>)}
      {table.rows.map((r) => (
        <Fragment key={r.label}>
          {head(r, 'lt-row')}
          {r.cells.map((id, i) => {
            const l = id ? byId.get(id) : undefined;
            return l ? <Fragment key={l.id}>{cell(l)}</Fragment> : <span key={i} className="letter-gap" aria-hidden="true" />;
          })}
        </Fragment>
      ))}
    </div>
  );
}
