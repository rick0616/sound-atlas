/** 前綴後綴中文意思表: every prefix and suffix with its meaning; pick one to see the words that use it. */
import { useState } from 'react';
import { DeWordChip } from '../DeWordChip';
import { withAffix, type Entry } from '../breakdown';
import { PREFIXES, SUFFIXES, type Affix } from '../focus/pieces';

const SHOWN = 24;

function Words({ words }: { words: Entry[] }) {
  const [all, setAll] = useState(false);
  return (
    <div className="chips">
      {(all ? words : words.slice(0, SHOWN)).map((e) => <DeWordChip key={e.key} w={e.w} showMorph />)}
      {words.length > SHOWN && !all ? <button type="button" className="chip" onClick={() => setAll(true)}>＋ 其他 {words.length - SHOWN} 個</button> : null}
    </div>
  );
}

function Affixes({ kind, list }: { kind: 'pre' | 'suf'; list: Affix[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const rows = list
    .map((a) => ({ a, words: withAffix(kind, a.forms) }))
    .filter((r) => r.words.length)
    .sort((x, y) => y.words.length - x.words.length);
  const show = (f: string) => (kind === 'pre' ? `${f}-` : `-${f}`);
  return (
    <div className="de-affixes">
      {rows.map(({ a, words }) => {
        const on = open === a.forms[0];
        return (
          <div key={a.forms[0]} className={`de-affix ${on ? 'on' : ''}`}>
            <button type="button" className="de-affix-head" aria-expanded={on} onClick={() => setOpen(on ? null : a.forms[0])}>
              <b className={`k-${kind}`} lang="de">{a.forms.map(show).join('／')}</b>
              <span>{a.gloss}</span>
              <small className="muted">{words.length} 個字</small>
            </button>
            {on ? (
              <div className="de-affix-body">
                {a.note ? <p className="muted small">{a.note}</p> : null}
                <Words words={words} />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export default function AffixTable() {
  return (
    <>
      <p>點一個前綴或後綴，看站上用到它的字。意思是傾向，不是公式：同一個前綴常有兩三種用法，細節看後面的「不可分前綴」和「可分前綴」兩節。</p>
      <h2>前綴（首）</h2>
      <Affixes kind="pre" list={PREFIXES} />
      <h2>後綴（尾）</h2>
      <Affixes kind="suf" list={SUFFIXES} />
    </>
  );
}
