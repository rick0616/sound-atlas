import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CategoryChips, ExpandGroup, Expandable, textMatches } from '../../../components/TopicKit';
import { DeAddSet, DeWordChip } from '../DeWordChip';
import { headword } from '../lexicon';
import { NounLine, SynonymRows } from '../Related';
import { synonymGroups, type SynonymGroup } from './synonyms';

type Kind = 'V' | 'N' | 'A';
const KINDS: Record<Kind, string> = { V: '動詞', N: '名詞', A: '形容詞、副詞' };

const kindOf = (g: SynonymGroup): Kind => {
  const { pos } = g.members[0].e.w;
  return pos === 'V' || pos === 'N' ? pos : 'A';
};

const matches = (g: SynonymGroup, q: string) =>
  textMatches(q, [g.title, g.en, g.tip, ...g.members.flatMap((m) => [headword(m.e.w), m.e.w.gloss, m.e.w.en, m.use, m.ex.de, m.ex.zh]), ...g.nouns.flatMap((n) => [n.name, n.gloss])]);

export default function SynonymsTopic() {
  const groups = synonymGroups();
  const [params] = useSearchParams();
  const target = params.get('set');
  const [q, setQ] = useState('');
  const [kind, setKind] = useState<Kind | null>(null);
  useEffect(() => {
    if (target) document.getElementById(`syn-${target}`)?.scrollIntoView();
  }, [target]);
  const shown = groups.filter((g) => (!kind || kindOf(g) === kind) && matches(g, q));

  return (
    <>
      <p>
        <b lang="de">verzögern</b>、<b lang="de">sich verspäten</b>、<b lang="de">verschieben</b> 翻成中文都跟「延」有關，用起來卻不能互換。這裡把新聞和職場常見的近義詞分成 {groups.length} 組，每組先講怎麼分，再看每個字的用法和例句。
      </p>
      <p className="muted small">點單字可以聽發音、看拆解、加入單字卡。在單字查詢查到這些字時，也會列出同一組的近義詞。</p>
      <CategoryChips items={groups} of={kindOf} labels={KINDS} value={kind} onChange={setKind} />
      <div className="toolbar">
        <label className="field inline" style={{ flex: '1 1 18rem' }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜尋：德文、中文或英文，例如 verspäten、延後、delay" />
        </label>
      </div>
      {q.trim() || kind ? <p className="muted small">顯示 {shown.length} / {groups.length} 組</p> : null}
      <ExpandGroup>
        <div className="filler-list">
          {shown.map((g) => (
            <Expandable
              key={g.id}
              id={`syn-${g.id}`}
              className="filler"
              startOpen={g.id === target}
              label="用法與例句"
              head={(
                <>
                  <div className="filler-head">
                    <span className="filler-word">{g.title} <span className="en" lang="en">{g.en}</span></span>
                    <div className="filler-badges"><span className="badge">{g.members.length} 詞</span></div>
                  </div>
                  <div className="chips" style={{ marginTop: '0.55rem' }}>
                    {g.members.map((m) => <DeWordChip key={m.name} w={m.e.w} />)}
                  </div>
                  <p className="filler-note"><b>怎麼分：</b>{g.tip}</p>
                </>
              )}
            >
              <SynonymRows group={g} examples />
              <NounLine group={g} />
              <DeAddSet words={g.members.map((m) => m.e.w)} />
            </Expandable>
          ))}
          {!shown.length ? <p className="empty">找不到符合的近義詞。</p> : null}
        </div>
      </ExpandGroup>
    </>
  );
}
