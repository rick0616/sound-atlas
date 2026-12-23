import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { LanguageModule } from '../../../core/types';
import { useLang } from '../../../pages/useLang';
import { Chip, Expandable, ExpandGroup, textMatches, TopicTabs } from '../../../components/TopicKit';
import { DeAddSet, DeInlineWord, DeWordChip, morphLabel } from '../DeWordChip';
import { ARTICLE, glossLine, isSeparable, verbParts, type DeWord } from '../lexicon';
import { prefixInfo, type PrefixKind } from '../prefixes';
import { ABLAUT, isDeWordBase } from './ablaut';
import { COLUMNS, ROOT_ROWS, type RootRow } from './rootMatrix';

const ABLAUT_BY_ID = new Map(ABLAUT.map((f) => [f.id, f]));

/** The nouns shown under a root: der Zug, der Umzug… */
function ablautNouns(rootId: string): DeWord[] {
  const family = ABLAUT_BY_ID.get(rootId);
  return family ? [...(isDeWordBase(family.base) ? [family.base] : []), ...family.nouns] : [];
}

const verbKey = (w: DeWord) => `${w.morph}:${w.refl ? 'r' : ''}`;

const leadingPrefix = (w: DeWord) => verbParts(w.morph).prefixes[0]?.text ?? '';

const prefixKindOf = (prefix: string): PrefixKind => prefixInfo(prefix)?.kind ?? 'sep';

const KIND_META: Record<PrefixKind, { label: string; groupTitle: string; badgeClass: string }> = {
  insep: { label: '不可分', groupTitle: '不可分前綴', badgeClass: 'k-sense' },
  both: { label: '兩用', groupTitle: '兩用前綴', badgeClass: 'k-form' },
  sep: { label: '可分', groupTitle: '可分前綴', badgeClass: 'k-same' },
};

const KIND_ORDER: PrefixKind[] = ['insep', 'both', 'sep'];

const ENTRIES_BY_PREFIX = new Map<string, { row: RootRow; verb: DeWord }[]>();
for (const p of COLUMNS) ENTRIES_BY_PREFIX.set(p, []);
for (const row of ROOT_ROWS) {
  for (const verb of row.verbs) {
    const p = leadingPrefix(verb);
    const list = ENTRIES_BY_PREFIX.get(p);
    if (list) list.push({ row, verb });
  }
}

const COLUMNS_BY_KIND: Record<PrefixKind, string[]> = {
  insep: COLUMNS.filter((p) => prefixKindOf(p) === 'insep'),
  both: COLUMNS.filter((p) => prefixKindOf(p) === 'both'),
  sep: COLUMNS.filter((p) => prefixKindOf(p) === 'sep'),
};

function matchesRow(row: RootRow, query: string): boolean {
  if (textMatches(query, [row.id, row.verb.text, row.verb.gloss, row.verb.en, row.note])) return true;
  if (row.verbs.some((w) => textMatches(query, [w.text, w.morph, w.gloss, w.en, w.gov]))) return true;
  const ablaut = ABLAUT_BY_ID.get(row.id);
  if (!ablaut) return false;
  const baseFields = isDeWordBase(ablaut.base)
    ? [ablaut.base.text, ablaut.base.gloss, ablaut.base.en]
    : [ablaut.base.bound];
  if (textMatches(query, baseFields)) return true;
  return ablaut.nouns.some((w) => textMatches(query, [w.text, w.morph, w.gloss, w.en]));
}

export default function RootMatrixTopic({ lang }: { lang: LanguageModule }) {
  const currentLang = useLang() ?? lang;
  const hasInsepVocab = currentLang.vocab.some((s) => s.id === 'inseparable');
  const hasAblautTopic = currentLang.articles.some((a) => a.id === 'ablaut');
  const [q, setQ] = useState('');
  const [selectedPrefix, setSelectedPrefix] = useState<string>(COLUMNS[0]);
  // ?root=zieh (from the ablaut page): that root's card starts open and is scrolled to.
  const [params] = useSearchParams();
  const targetRoot = params.get('root');
  useEffect(() => {
    if (targetRoot) document.getElementById(`root-${targetRoot}`)?.scrollIntoView({ block: 'start' });
  }, [targetRoot]);
  const searching = !!q.trim();

  const filteredRows = ROOT_ROWS.filter((row) => matchesRow(row, q));
  const selectedKind = prefixKindOf(selectedPrefix);
  const selectedInfo = prefixInfo(selectedPrefix);
  const selectedEntries = ENTRIES_BY_PREFIX.get(selectedPrefix) ?? [];

  return (
    <>
      <p>
        同一個德文詞根加上不同前綴，就會長出一整排意思相近又各不相同的動詞：例如{' '}
        <DeInlineWord w={ROOT_ROWS[0].verb} /> 延伸出{' '}
        <DeInlineWord w={ROOT_ROWS[0].verbs[0]} />、<DeInlineWord w={ROOT_ROWS[0].verbs[1]} />、
        <DeInlineWord w={ROOT_ROWS[0].verbs[2]} />、<DeInlineWord w={ROOT_ROWS[0].verbs[3]} />、
        <DeInlineWord w={ROOT_ROWS[0].verbs[8]} />、<DeInlineWord w={ROOT_ROWS[0].verbs[5]} />。
        這個專題把 {ROOT_ROWS.length} 個高頻詞根與常見前綴動詞整理成兩種視角：<b>依詞根</b>一次看懂整個家族，<b>依前綴</b>跨詞根歸納用法傾向。
      </p>

      <div className="callout">
        <p>
          <b>怎麼看構詞標記：</b>
          <span className="mono">·</span>（例如 <span className="mono" lang="de">ver·stehen</span>）表示<b>不可分</b>（重音在詞根、過去分詞不加 <span className="mono">ge-</span>）；
          <span className="mono">|</span>（例如 <span className="mono" lang="de">auf|stehen</span>、<span className="mono" lang="de">an|er·kennen</span>）表示<b>可分</b>（重音在前綴、主句中拆開且 <span className="mono">ge-</span> 插在中間）。
          沒列出的組合只是本頁未收錄，不代表德文裡不存在。點任何動詞都能聽發音並開啟 DWDS／Duden 等外部查詢連結。
        </p>
      </div>

      <TopicTabs
        tabs={[
          {
            id: 'by-root',
            label: `依詞根（${ROOT_ROWS.length}）`,
            content: (
              <>
                <div className="toolbar">
                  <label className="field inline" style={{ flex: '1 1 18rem' }}>
                    <input
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="搜尋詞根、動詞、前綴、中文或英文（例：steh、verstehen、搬家）"
                    />
                  </label>
                  {q.trim() ? (
                    <button type="button" className="btn" onClick={() => setQ('')}>
                      清除
                    </button>
                  ) : null}
                </div>

                {q.trim() ? (
                  <p className="muted small">顯示 {filteredRows.length} / {ROOT_ROWS.length} 個詞根</p>
                ) : null}

                <ExpandGroup>
                <div className="filler-list">
                  {filteredRows.map((row) => (
                    <Expandable
                      key={`${row.id}:${searching}`}
                      id={`root-${row.id}`}
                      className="filler"
                      startOpen={searching || row.id === targetRoot}
                      label={ABLAUT_BY_ID.has(row.id) ? '前綴動詞與名詞' : '前綴動詞'}
                      head={(
                      <div className="filler-head">
                        <div className="filler-main">
                          <span className="filler-word"><DeInlineWord w={row.verb} /></span>
                          <span className="muted">{glossLine(row.verb)}</span>
                          <span className="badge mono">{row.id}</span>
                        </div>
                        <div className="filler-badges">
                          <span className="badge">{row.verbs.length} 個前綴動詞</span>
                        </div>
                      </div>
                      )}
                    >

                      <div style={{ display: 'grid', gap: '0.55rem', marginTop: '0.7rem' }}>
                        {KIND_ORDER.map((kind) => {
                          const group = row.verbs.filter((w) => prefixKindOf(leadingPrefix(w)) === kind);
                          if (!group.length) return null;
                          const meta = KIND_META[kind];
                          return (
                            <div
                              key={kind}
                              style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: '0.45rem 0.65rem' }}
                            >
                              <span
                                className={`kind-badge ${meta.badgeClass}`}
                                style={{ marginTop: '0.35rem', minWidth: '3.4rem', textAlign: 'center' }}
                              >
                                {meta.label}
                              </span>
                              <div className="chips" style={{ flex: '1 1 16rem' }}>
                                {group.map((w) => (
                                  <DeWordChip key={verbKey(w)} w={w} showMorph />
                                ))}
                              </div>
                            </div>
                          );
                        })}
                        {(() => {
                          const ablaut = ABLAUT_BY_ID.get(row.id);
                          if (!ablaut) return null;
                          return (
                            <div
                              style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                alignItems: 'flex-start',
                                gap: '0.45rem 0.65rem',
                                paddingTop: '0.55rem',
                                borderTop: '1px solid var(--line)',
                              }}
                            >
                              <span
                                className="kind-badge k-local"
                                style={{ marginTop: '0.35rem', minWidth: '3.4rem', textAlign: 'center' }}
                              >
                                名詞
                              </span>
                              <div style={{ flex: '1 1 16rem', display: 'grid', gap: '0.35rem' }}>
                                <div className="chips">
                                  {isDeWordBase(ablaut.base) ? (
                                    <DeWordChip w={ablaut.base} />
                                  ) : (
                                    <span className="chip de-chip" style={{ cursor: 'default' }}>
                                      <b lang="de">
                                        <span className={`de-art g-${ablaut.base.gender}`}>{ARTICLE[ablaut.base.gender]} </span>
                                        {`-${ablaut.base.bound}`}
                                      </b>
                                      <small>不單獨用</small>
                                    </span>
                                  )}
                                  {ablaut.nouns.map((n) => (
                                    <DeWordChip key={n.text} w={n} showMorph />
                                  ))}
                                </div>
                                {hasAblautTopic ? (
                                  <div>
                                    <Link to={`/de/topics/ablaut?family=${row.id}`} className="small-link">
                                      看母音交替名詞詞族（含同前綴動詞對照）→
                                    </Link>
                                  </div>
                                ) : null}
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                      {row.note ? <p className="muted filler-note">{row.note}</p> : null}
                      <div className="add-sets">
                        <DeAddSet words={[row.verb, ...row.verbs]} what="動詞整組" />
                        <DeAddSet words={ablautNouns(row.id)} what="名詞整組" />
                      </div>
                    </Expandable>
                  ))}
                  {!filteredRows.length ? <p className="empty">找不到符合條件的詞根或動詞。</p> : null}
                </div>
                </ExpandGroup>
              </>
            ),
          },
          {
            id: 'by-prefix',
            label: '依前綴',
            content: (
              <>
                <div style={{ display: 'grid', gap: '0.8rem', marginTop: '0.9rem' }}>
                  {KIND_ORDER.map((kind) => {
                    const meta = KIND_META[kind];
                    return (
                      <div key={kind}>
                        <div className="muted small" style={{ marginBottom: '0.35rem', fontWeight: 600 }}>
                          {meta.groupTitle}
                        </div>
                        <div className="chips">
                          {COLUMNS_BY_KIND[kind].map((p) => (
                            <Chip
                              key={p}
                              on={selectedPrefix === p}
                              onClick={() => setSelectedPrefix(p)}
                              label={<span lang="de">{p}-</span>}
                              sub={ENTRIES_BY_PREFIX.get(p)?.length ?? 0}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'baseline',
                    gap: '0.5rem 0.8rem',
                    marginTop: '1.2rem',
                    paddingTop: '0.9rem',
                    borderTop: '1px solid var(--line)',
                  }}
                >
                  <h2 style={{ margin: 0, padding: 0, border: 0 }} lang="de">{selectedPrefix}-</h2>
                  <span className={`kind-badge ${KIND_META[selectedKind].badgeClass}`}>
                    {KIND_META[selectedKind].label}
                  </span>
                  <span className="muted small">共 {selectedEntries.length} 個動詞</span>
                  {selectedKind === 'insep' && hasInsepVocab ? (
                    <Link to="/de/vocab/inseparable" className="small-link">
                      看不可分前綴用法地圖 →
                    </Link>
                  ) : null}
                </div>

                {selectedInfo?.note ? (
                  <p className="muted small" style={{ marginTop: '0.35rem' }}>{selectedInfo.note}</p>
                ) : null}

                <DeAddSet words={selectedEntries.map((e) => e.verb)} />
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>動詞</th>
                        <th>基本動詞</th>
                        <th>意思與用法</th>
                        <th>英文提示</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedEntries.map(({ row, verb }) => (
                        <tr key={`${row.id}:${verbKey(verb)}`}>
                          <td>
                            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '0.35rem' }}>
                              <DeInlineWord w={verb} />
                              <span className="chip-pron" lang="de">{morphLabel(verb.morph)}</span>
                              {selectedKind === 'both' ? (
                                <span className={`kind-badge ${isSeparable(verb) ? 'k-same' : 'k-sense'}`}>
                                  {isSeparable(verb) ? '可分' : '不可分'}
                                </span>
                              ) : null}
                            </div>
                          </td>
                          <td>
                            <DeInlineWord w={row.verb} />
                            <div className="muted small">{row.verb.gloss}</div>
                          </td>
                          <td>{glossLine(verb)}</td>
                          <td className="muted small">{verb.en ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ),
          },
        ]}
      />
    </>
  );
}
