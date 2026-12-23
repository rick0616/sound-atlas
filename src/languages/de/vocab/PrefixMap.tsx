/**
 * UI sections for German verb prefix usage (AG-DE-1):
 * - InseparableMap: grouped by prefix using DeGroups
 * - ContrastMap: side-by-side pairs contrasting er-/ver-/be-/ent-
 * - SeparableMap: step-by-step chains from spatial to abstract meaning
 */
import { useState } from 'react';
import { Chip } from '../../../components/TopicKit';
import { DeGroups, type DeGroup } from '../DeGroups';
import { DeAddSet, DeWordChip } from '../DeWordChip';
import { headword } from '../lexicon';
import {
  CONTRASTS,
  INSEPARABLE,
  INSEPARABLE_ORDER,
  SEPARABLE,
  type PrefixSense,
} from './prefixMap';

function toDeGroup(s: PrefixSense): DeGroup {
  const fromPairs = s.examples
    .filter((e) => e.from)
    .map((e) => `${e.from} → ${headword(e.word)}`);
  const noteParts = [
    fromPairs.length ? `原說法：${fromPairs.join(' · ')}` : '',
    s.note ?? '',
  ].filter(Boolean);
  return {
    id: s.id,
    cue: s.cue,
    result: s.result,
    stars: s.stars,
    note: noteParts.length ? noteParts.join('　') : undefined,
    words: s.examples.map((e) => e.word),
    except: s.except,
  };
}

export function InseparableMap() {
  const [selected, setSelected] = useState<string | null>(null);
  const visible = selected
    ? INSEPARABLE_ORDER.filter((p) => p === selected)
    : INSEPARABLE_ORDER;

  return (
    <>
      <div className="callout">
        <p>
          不可分前綴永遠<strong>不重讀</strong>，完成式也<strong>不加 ge-</strong>
          （例如 <span lang="de">ver·stehen → verstanden</span>）。
          星等是傾向不是絕對：★★★ 很穩、★★ 大多數、★ 只是傾向。點任何詞都能聽發音並開抽屜查字典。
        </p>
      </div>
      <div className="chips" style={{ marginBottom: '0.8rem' }}>
        <Chip
          on={selected === null}
          onClick={() => setSelected(null)}
          label="全部"
          sub={INSEPARABLE.length}
        />
        {INSEPARABLE_ORDER.map((prefix) => (
          <Chip
            key={prefix}
            on={selected === prefix}
            onClick={() => setSelected(prefix)}
            label={<span lang="de">{prefix}-</span>}
            sub={INSEPARABLE.filter((s) => s.prefix === prefix).length}
          />
        ))}
      </div>
      {visible.map((prefix) => {
        const senses = INSEPARABLE.filter((s) => s.prefix === prefix);
        return (
          <section key={prefix} style={{ marginTop: '1.2rem' }}>
            <h2 lang="de">{prefix}-</h2>
            <DeGroups groups={senses.map(toDeGroup)} showMorph />
          </section>
        );
      })}
    </>
  );
}

export function ContrastMap() {
  return (
    <>
      <div className="callout">
        <p>
          單獨背容易混，把同一組動詞並排比對最快記住差別。點一下可連 <span lang="de">sich</span> 一起播放，並查看釋義與字典連結。
        </p>
      </div>
      {CONTRASTS.map((c) => (
        <section key={c.id} className="vgroup">
          <div className="vgroup-head">
            <b className="res">{c.title}</b>
          </div>
          <p className="vgroup-note">{c.body}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.6rem' }}>
            {c.pairs.map(([left, right], i) => (
              <div
                key={`${left.morph}${left.refl ? '-r' : ''}:${right.morph}${right.refl ? '-r' : ''}`}
                className="vs"
                style={{
                  borderTop: i > 0 ? '1px solid var(--line)' : undefined,
                  paddingTop: i > 0 ? '0.5rem' : undefined,
                }}
              >
                <DeWordChip w={left} showMorph />
                <DeWordChip w={right} showMorph />
              </div>
            ))}
          </div>
          <DeAddSet words={c.pairs.flat()} />
        </section>
      ))}
    </>
  );
}

export function SeparableMap() {
  const [selected, setSelected] = useState<string | null>(null);
  const visible = selected
    ? SEPARABLE.filter((c) => c.prefix === selected)
    : SEPARABLE;

  return (
    <>
      <div className="callout">
        <p>
          可分前綴<strong>重讀在前綴</strong>，主句裡拆到句尾，完成式的 <span lang="de">ge-</span> 插在中間
          （例如 <span lang="de">aus|gehen → ausgegangen</span>）。每張卡從具體空間義一路延伸到抽象義。
        </p>
      </div>
      <div className="chips" style={{ marginBottom: '0.8rem' }}>
        <Chip
          on={selected === null}
          onClick={() => setSelected(null)}
          label="全部"
          sub={SEPARABLE.length}
        />
        {SEPARABLE.map((chain) => (
          <Chip
            key={chain.id}
            on={selected === chain.prefix}
            onClick={() => setSelected(chain.prefix)}
            label={<span lang="de">{chain.prefix}-</span>}
            sub={`${chain.steps.length} 步`}
          />
        ))}
      </div>
      {visible.map((chain) => (
        <section key={chain.id} className="vgroup">
          <div className="vgroup-head">
            <span className="cue" lang="de">{chain.prefix}-</span>
            <span className="arrow">→</span>
            <b className="res">{chain.core}</b>
          </div>
          <p className="vgroup-note">{chain.steps.map((st) => st.meaning).join(' → ')}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginTop: '0.5rem' }}>
            {chain.steps.map((st, idx) => (
              <div key={st.meaning}>
                {idx > 0 ? (
                  <div className="arrow" aria-hidden="true" style={{ paddingLeft: '0.5rem', lineHeight: 1.1 }}>
                    ↓
                  </div>
                ) : null}
                <div>
                  <span className="rule-tag">{idx + 1}</span>
                  <b>{st.meaning}</b>
                </div>
                <div className="chips">
                  {st.words.map((w) => (
                    <DeWordChip key={w.morph + (w.refl ? '-r' : '')} w={w} showMorph />
                  ))}
                </div>
              </div>
            ))}
          </div>
          {chain.note ? (
            <p className="vgroup-note" style={{ marginTop: '0.6rem' }}>{chain.note}</p>
          ) : null}
          <DeAddSet words={chain.steps.flatMap((st) => st.words)} />
        </section>
      ))}
    </>
  );
}
