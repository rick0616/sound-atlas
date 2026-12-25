/**
 * Interactive German verb prefix splitter & Stammformen lookup tool (AG-DE-10).
 * Spec: docs/antigravity/AG-DE-10-prefix-tool.md, docs/german-plan.md〈1f〉.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Chip } from '../../../components/TopicKit';
import { InlineWord } from '../../../components/WordChip';
import { useLang } from '../../../pages/useLang';
import { allWords } from '../allWords';
import { DeInlineWord, DeWordChip, morphLabel } from '../DeWordChip';
import { glossLine, verbParts, type DeWord } from '../lexicon';
import { prefixInfo } from '../prefixes';
import { STRONG_VERBS, splitVerb, stammformen, type Stammformen } from '../verbs';

const EXAMPLES: { text: string; sub: string }[] = [
  { text: 'anerkennen', sub: '兩層前綴' },
  { text: 'übersetzen', sub: '兩用前綴' },
  { text: 'verstehen', sub: '不可分' },
  { text: 'aufstehen', sub: '可分' },
  { text: 'studieren', sub: '-ieren' },
  { text: 'einladen', sub: '強變化' },
];

const verbKey = (w: DeWord) => `${w.morph}:${w.refl ? 'r' : ''}:${w.hom ?? 0}`;

const UNIQUE_VERBS: DeWord[] = (() => {
  const seen = new Set<string>();
  const out: DeWord[] = [];
  for (const w of allWords()) {
    if (w.pos !== 'V') continue;
    const key = verbKey(w);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(w);
  }
  return out;
})();

const STRONG_BY_INF = new Map(STRONG_VERBS.map((v) => [v.inf, v]));

function formatP2(sf: Stammformen): string {
  if (!sf.aux) return sf.p2;
  if (sf.aux === 'sein') return `ist ${sf.p2}`;
  if (sf.aux === 'haben') return `hat ${sf.p2}`;
  return `hat / ist ${sf.p2}`;
}

function stressHint(prefixes: { text: string; sep: boolean }[], base: string): string {
  if (prefixes[0]?.sep) return `重音在前綴 ${prefixes[0].text.toUpperCase()}-`;
  if (base.endsWith('ieren') && /[aeiouäöüy]/.test(base.slice(0, -5))) return '重音在 -ier-';
  return '重音在詞根';
}

export default function PrefixTool() {
  const [input, setInput] = useState('anerkennen');
  const lang = useLang();

  const hasInsepVocab = Boolean(lang?.vocab.some((s) => s.id === 'inseparable'));
  const hasSepVocab = Boolean(lang?.vocab.some((s) => s.id === 'separable'));
  const hasTwoWay = Boolean(lang?.articles.some((a) => a.id === 'two-way'));
  const hasRootMatrix = Boolean(lang?.articles.some((a) => a.id === 'root-matrix'));

  const trimmed = input.trim();
  const isRefl = /^sich\s+/i.test(trimmed);
  const clean = trimmed.replace(/^sich\s+/i, '').trim().toLowerCase();
  const valid = /^[a-zäöüß]+$/.test(clean);
  const candidates = valid ? splitVerb(clean) : [];

  const linkForPrefix = (prefix: string): string | null => {
    const kind = prefixInfo(prefix)?.kind;
    if (kind === 'insep' && hasInsepVocab) return '/de/vocab/inseparable';
    if (kind === 'sep' && hasSepVocab) return '/de/vocab/separable';
    if (kind === 'both' && hasTwoWay) return '/de/topics/two-way';
    return null;
  };

  return (
    <div className="tool">
      <label className="field">
        <span>動詞原形（可加 sich）</span>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="例如 anerkennen、übersetzen、sich verfahren"
          lang="de"
        />
      </label>

      <div className="pills" style={{ marginBottom: '0.9rem' }}>
        {EXAMPLES.map((ex) => (
          <Chip
            key={ex.text}
            on={clean === ex.text && !isRefl}
            onClick={() => setInput(ex.text)}
            label={<span lang="de">{ex.text}</span>}
            sub={ex.sub}
          />
        ))}
      </div>

      {!trimmed ? (
        <p className="muted">請輸入德文動詞原形（例如 anerkennen、übersetzen、sich verfahren）。</p>
      ) : !valid ? (
        <p className="muted">請只輸入德文動詞原形（字母 a–z、ä、ö、ü、ß，可於前面加上 sich）；目前尚未支援變化形還原。</p>
      ) : (
        <div style={{ display: 'grid', gap: '0.8rem' }}>
          {candidates.map(({ morph, known }) => {
            const sf = stammformen(morph);
            const parts = verbParts(morph);
            const firstSep = parts.prefixes[0]?.sep;
            const hasPrefix = parts.prefixes.length > 0;
            const strongEntry = !hasPrefix ? STRONG_BY_INF.get(sf.inf) : undefined;

            const exactMatches = UNIQUE_VERBS.filter((w) => w.morph === morph);
            const matches = (
              exactMatches.length > 0
                ? exactMatches
                : !/[+|]/.test(morph)
                  ? UNIQUE_VERBS.filter((w) => w.text === morph)
                  : []
            ).sort((a, b) => Number(Boolean(b.refl) === isRefl) - Number(Boolean(a.refl) === isRefl));

            const primaryMatch = matches[0];
            const matchedRoots = new Set(matches.map((w) => w.root));
            const matchedKeys = new Set(matches.map((w) => `${w.morph}:${Boolean(w.refl)}`));
            const family = matches.length > 0
              ? UNIQUE_VERBS.filter(
                  (w) => matchedRoots.has(w.root) && !matchedKeys.has(`${w.morph}:${Boolean(w.refl)}`),
                )
              : [];

            return (
              <div key={morph} className="vgroup" style={{ margin: 0 }}>
                <div className="vgroup-head">
                  <span style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                    {lang && primaryMatch ? (
                      <DeInlineWord w={primaryMatch} />
                    ) : lang ? (
                      <InlineWord
                        lang={lang}
                        text={sf.inf}
                        label={isRefl ? `sich ${sf.inf}` : sf.inf}
                        gloss={strongEntry?.gloss ?? ''}
                      />
                    ) : (
                      <b lang="de">{isRefl ? `sich ${sf.inf}` : sf.inf}</b>
                    )}
                  </span>
                  <span className="mono muted" lang="de">{morphLabel(morph)}</span>
                  {hasPrefix ? (
                    <span className={`kind-badge ${firstSep ? 'k-same' : 'k-sense'}`}>
                      {firstSep ? '可分' : '不可分'}
                    </span>
                  ) : (
                    <span className="badge" style={{ marginLeft: 0 }}>無前綴</span>
                  )}
                  <span className="badge" style={{ marginLeft: 0 }}>
                    {sf.strong ? '強變化／不規則' : '弱變化'}
                  </span>
                  <span className="muted small">{stressHint(parts.prefixes, parts.base)}</span>
                  {!known ? (
                    <span className="badge warn" style={{ marginLeft: 0 }}>推測拆解</span>
                  ) : null}
                </div>

                {hasPrefix ? (
                  <div style={{ display: 'grid', gap: '0.4rem', marginTop: '0.7rem' }}>
                    {parts.prefixes.map((p, idx) => {
                      const info = prefixInfo(p.text);
                      const dest = linkForPrefix(p.text);
                      const chipClass = `kind-badge ${p.sep ? 'k-same' : 'k-sense'}`;
                      const chipLabel = `${p.text}-（${p.sep ? '可分' : '不可分'}）`;
                      return (
                        <div
                          key={`${p.text}-${idx}`}
                          style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem 0.6rem' }}
                        >
                          {dest ? (
                            <Link to={dest} className={chipClass} title="查看這個前綴的用法說明">
                              <span lang="de">{chipLabel}</span>
                            </Link>
                          ) : (
                            <span className={chipClass} lang="de">{chipLabel}</span>
                          )}
                          {info?.note ? <span className="muted small">{info.note}</span> : null}
                        </div>
                      );
                    })}
                    <div>
                      <span className="part part-stem">
                        <b lang="de">{parts.base}</b>
                        <span>基本動詞</span>
                      </span>
                    </div>
                  </div>
                ) : null}

                <div style={{ marginTop: '0.8rem', paddingTop: '0.65rem', borderTop: '1px solid var(--line)' }}>
                  <div lang="de" style={{ fontSize: '1.05rem' }}>
                    <b>{sf.inf}</b> – {sf.pres3} – {sf.praet} – {formatP2(sf)}
                  </div>
                  <div className="muted small" style={{ marginTop: '0.2rem' }}>
                    zu 不定式：<b lang="de" style={{ color: 'var(--ink)' }}>{sf.zuInf}</b>
                  </div>
                  {isRefl ? (
                    <div className="muted small" style={{ marginTop: '0.2rem' }}>
                      反身動詞的完成式一律使用 haben（例如 hat sich …）。
                    </div>
                  ) : null}
                </div>

                {matches.length > 0 ? (
                  <div style={{ marginTop: '0.7rem', paddingTop: '0.65rem', borderTop: '1px dashed var(--line)' }}>
                    <div style={{ display: 'grid', gap: '0.25rem' }}>
                      {matches.map((w) => (
                        <div key={verbKey(w)} className="small">
                          {matches.length > 1 ? (
                            <>
                              <DeInlineWord w={w} />{' '}
                            </>
                          ) : (
                            <span className="muted">釋義：</span>
                          )}
                          <span>{glossLine(w)}</span>
                          {w.en ? <span className="muted">（{w.en}）</span> : null}
                        </div>
                      ))}
                    </div>

                    {family.length > 0 ? (
                      <div style={{ marginTop: '0.65rem' }}>
                        <div
                          className="muted small"
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'baseline',
                            gap: '0.5rem',
                            marginBottom: '0.35rem',
                          }}
                        >
                          <span>同詞族動詞（{family.length}）</span>
                          {hasRootMatrix ? (
                            <Link to="/de/topics/root-matrix" className="small-link">
                              看詞根矩陣 →
                            </Link>
                          ) : null}
                        </div>
                        <div className="chips">
                          {family.map((fw) => (
                            <DeWordChip key={verbKey(fw)} w={fw} showMorph />
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : strongEntry ? (
                  <p className="muted small" style={{ margin: '0.65rem 0 0' }}>
                    釋義：{strongEntry.gloss}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
