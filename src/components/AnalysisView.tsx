import { Link } from 'react-router-dom';
import type { Analysis, LanguageModule } from '../core/types';
import { Headword } from './Headword';
import { recordedAs, useRecordings } from '../core/recordings';
import { RecordingCredit, SpeakButton } from './Speak';

/**
 * `head`: shown and spoken instead of what was analysed (der Umzug for Umzug, übersetzen for über|setzen).
 * `written`: the spelling whose reading was analysed (学校 for がっこう), which a recording is found by.
 */
export function AnalysisView({ lang, analysis, compact, head, written = '' }: { lang: LanguageModule; analysis: Analysis; compact?: boolean; head?: string; written?: string }) {
  const recorded = recordedAs(useRecordings(written, lang.ttsLang), analysis.input);
  const say = head ?? (recorded ? written : analysis.input);
  const ruleName = (id: string) => lang.rules.find((r) => r.id === id)?.name ?? id;
  return (
    <div className="analysis">
      <div className="analysis-head">
        <div>
          <div className="spelled" lang={lang.code}>{head ? <Headword text={head} lang={lang.code} /> : analysis.input}</div>
          {analysis.unread ? null : <div className="pron" lang={lang.code}>[{analysis.output}]</div>}
          {analysis.phonetic ? <div className="roman" title="國際音標（IPA）">[{analysis.phonetic}]</div> : null}
          {analysis.romanization ? <div className="roman">{analysis.romanization}</div> : null}
        </div>
        <div className="analysis-say">
          <SpeakButton text={say} lang={lang.ttsLang} label="播放" />
          <RecordingCredit text={say} lang={lang.ttsLang} />
        </div>
      </div>
      {analysis.unread ? (
        <p className="muted">看不出讀音：{analysis.unread}</p>
      ) : analysis.steps.length ? (
        <ol className="steps">
          {analysis.steps.map((s, k) => (
            <li key={k}>
              <Link to={`/${lang.code}/rules/${s.ruleId}`} className="rule-tag">{ruleName(s.ruleId)}</Link>
              <span className="step-change">
                {s.before} <span className="arrow">→</span> <b>{s.after}</b>
              </span>
              {s.note && !compact ? <small className="muted">{s.note}</small> : null}
            </li>
          ))}
        </ol>
      ) : (
        <p className="muted">照字面唸，沒有音變。</p>
      )}
      {analysis.notes.length && !compact ? (
        <ul className="notes">
          {analysis.notes.map((n) => <li key={n}>{n}</li>)}
        </ul>
      ) : null}
    </div>
  );
}

export function ExternalLinks({ lang, text }: { lang: LanguageModule; text: string }) {
  return (
    <div className="ext-links">
      {lang.externalLinks(text).map((l) => (
        <a key={l.label} href={l.url} target="_blank" rel="noreferrer noopener">{l.label} ↗</a>
      ))}
    </div>
  );
}
