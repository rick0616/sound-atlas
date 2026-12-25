import { Fragment, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CategoryChips, countLabel, ExpandGroup, Expandable, FilterBar, textMatches } from '../../../components/TopicKit';
import { DeAddSet, DeInlineWord } from '../DeWordChip';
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
      <FilterBar q={q} onQ={setQ} placeholder="搜尋：德文、中文、英文">
        <CategoryChips items={groups} of={kindOf} labels={KINDS} value={kind} onChange={setKind} />
      </FilterBar>
      <ExpandGroup status={countLabel(shown.length, groups.length, '組')}>
        <div className="filler-list">
          {shown.map((g) => (
            <Expandable
              key={g.id}
              id={`syn-${g.id}`}
              className="filler"
              startOpen={g.id === target}
              label="怎麼分、用法與例句"
              head={(
                <>
                  <span className="filler-word">{g.title}</span> <span className="en" lang="en">{g.en}</span>
                  <div className="de-members">{g.members.map((m, i) => <Fragment key={m.name}>{i ? '、' : ''}<DeInlineWord w={m.e.w} /></Fragment>)}</div>
                </>
              )}
            >
              <p className="filler-note"><b>怎麼分：</b>{g.tip}</p>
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
