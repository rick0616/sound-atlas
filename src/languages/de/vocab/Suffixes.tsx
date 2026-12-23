/**
 * Three German 背單字 sections for AG-DE-5:
 *   1. noun-gender: suffix → grammatical gender (2b)
 *   2. adjective-suffixes: contrasts + productive suffixes (2c)
 *   3. verb-formation: -ieren, -eln, -igen (2d)
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { VocabSection } from '../../../core/types';
import { Chip } from '../../../components/TopicKit';
import { DeGroups } from '../DeGroups';
import { DeAddSet, DeWordChip } from '../DeWordChip';
import { ADJ_CONTRASTS, ADJ_SUFFIXES, NOUN_SUFFIXES, VERB_FORMATION, type SuffixGroup } from './suffixes';

const STARS = { 3: ['★★★', '很穩'], 2: ['★★', '大多數'], 1: ['★', '只是傾向'] } as const;

type GenderFilter = 'f' | 'n' | 'm' | 'other' | null;

function matchesFilter(g: SuffixGroup, filter: GenderFilter): boolean {
  if (filter === null) return true;
  if (filter === 'other') return !g.gender;
  return g.gender === filter;
}

function GenderResult({ g }: { g: SuffixGroup }) {
  if (g.gender) {
    return (
      <b className="res">
        <span className={`de-art g-${g.gender}`}>{g.result}</span>
      </b>
    );
  }
  if (g.id === 'nis') {
    return (
      <b className="res">
        <span className="de-art g-n">das</span>
        <span className="muted">／</span>
        <span className="de-art g-f">die</span>
      </b>
    );
  }
  return <b className="res">{g.result}</b>;
}

function NounGenderSection() {
  const [filter, setFilter] = useState<GenderFilter>(null);
  const shown = NOUN_SUFFIXES.filter((g) => matchesFilter(g, filter));

  return (
    <>
      <div className="chips">
        <Chip
          on={filter === null}
          onClick={() => setFilter(null)}
          label="全部"
          sub={NOUN_SUFFIXES.length}
        />
        <Chip
          on={filter === 'f'}
          onClick={() => setFilter('f')}
          label={<><span className="de-art g-f">die</span> 陰性</>}
          sub={NOUN_SUFFIXES.filter((g) => g.gender === 'f').length}
        />
        <Chip
          on={filter === 'n'}
          onClick={() => setFilter('n')}
          label={<><span className="de-art g-n">das</span> 中性</>}
          sub={NOUN_SUFFIXES.filter((g) => g.gender === 'n').length}
        />
        <Chip
          on={filter === 'm'}
          onClick={() => setFilter('m')}
          label={<><span className="de-art g-m">der</span> 陽性</>}
          sub={NOUN_SUFFIXES.filter((g) => g.gender === 'm').length}
        />
        <Chip
          on={filter === 'other'}
          onClick={() => setFilter('other')}
          label="兩性・複合"
          sub={NOUN_SUFFIXES.filter((g) => !g.gender).length}
        />
      </div>
      <p className="vgroup-note">
        德語本身的後綴會在詞下方顯示構詞拆解（例如 <span lang="de">Er·fahr·ung</span>）；外來後綴（如 <span lang="de">-ion</span>、<span lang="de">-tät</span>）不切分。
      </p>
      {shown.map((g) => {
        const showMorph = g.words.some((w) => w.morph !== w.text);
        return (
          <div key={g.id} className="vgroup">
            <div className="vgroup-head">
              <span className="cue" lang="de">{g.cue}</span>
              <span className="arrow">→</span>
              <GenderResult g={g} />
              {g.stars ? <span className="stars" title={STARS[g.stars][1]}>{STARS[g.stars][0]}</span> : null}
            </div>
            {g.note ? <p className="vgroup-note">{g.note}</p> : null}
            <div className="chips">
              {g.words.map((w) => (
                <DeWordChip key={`${w.morph}${w.pos}${w.hom ?? ''}`} w={w} showMorph={showMorph} />
              ))}
            </div>
            {g.except?.length ? (
              <div className="chips de-except">
                <span className="except-label">例外</span>
                {g.except.map((w) => (
                  <DeWordChip key={`${w.morph}${w.pos}${w.hom ?? ''}`} w={w} showMorph={showMorph} />
                ))}
              </div>
            ) : null}
            <DeAddSet words={g.words} />
          </div>
        );
      })}
    </>
  );
}

function AdjectiveSuffixesSection() {
  return (
    <>
      <h2>易混淆後綴辨析</h2>
      <p className="muted">同一個詞根接上不同形容詞後綴，語氣（中性／貶義）、面向（心理／身體）或時間意義（頻率／長度）都會跟著改變。</p>
      {ADJ_CONTRASTS.map((c) => (
        <div key={c.id} className="vgroup">
          <div className="vgroup-head">
            <span className="cue" lang="de">{c.title}</span>
          </div>
          {c.pairs.map((p, k) => (
            <div key={k} className="redup-card" style={{ marginTop: '0.55rem' }}>
              <div className="chips">
                {p.words.map((w) => (
                  <DeWordChip key={`${w.morph}${w.pos}${w.hom ?? ''}`} w={w} showMorph />
                ))}
              </div>
              <p className="vgroup-note" style={{ marginBottom: 0 }}>{p.note}</p>
              <DeAddSet words={p.words} />
            </div>
          ))}
        </div>
      ))}

      <h2>能產形容詞後綴</h2>
      <p className="muted">B2 以上看到生詞時，先拆出這些常見後綴就能猜出大半意思。</p>
      <DeGroups groups={ADJ_SUFFIXES} />
    </>
  );
}

function VerbFormationSection() {
  return (
    <>
      <DeGroups groups={VERB_FORMATION} />
      <div className="callout">
        <p>
          <strong>形容詞／名詞＋前綴變動詞</strong>（如 <span lang="de">verbessern</span>、<span lang="de">erleichtern</span>、<span lang="de">befreien</span>）整理在「<Link to="/de/vocab/inseparable">不可分前綴</Link>」那一節，這裡不重複收錄。
        </p>
      </div>
    </>
  );
}

export const SUFFIX_SECTIONS: VocabSection[] = [
  {
    id: 'noun-gender',
    title: '名詞的性：看後綴',
    summary: '德文名詞的性大半可以從後綴判斷：-ung／-heit／-keit 一定是 die，-chen／-lein 一定是 das，-ling／-ismus 多為 der。每條標出可靠度與常見例外。',
    Component: NounGenderSection,
  },
  {
    id: 'adjective-suffixes',
    title: '形容詞後綴：-lich、-isch、-ig、-bar…',
    summary: '先辨析最容易混的形容詞後綴（kindlich／kindisch、verständlich／verständig、schmerzlich／schmerzhaft），再整理 -bar、-los、-voll、-mäßig 等能產後綴。',
    Component: AdjectiveSuffixesSection,
  },
  {
    id: 'verb-formation',
    title: '動詞化：-ieren、-eln、-igen',
    summary: '外來詞幹加 -ieren、動作縮小或反覆用 -eln、狀態轉換搭 -igen；前綴動詞化另見不可分前綴章節。',
    Component: VerbFormationSection,
  },
];
