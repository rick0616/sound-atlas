/**
 * "Cue → result" rules of thumb on the 背單字 page, with German words: ver- ＋
 * 形容詞 → 使變得…, -ung → die. Same look as the Korean and Japanese groups.
 */
import type { DeWord } from './lexicon';
import { DeWordChip } from './DeWordChip';

export interface DeGroup {
  id: string;
  /** What you see: 'ver- ＋形容詞', '-ung'. */
  cue: string;
  /** What it means or gives: '使變得…', 'die'. */
  result: string;
  /** 3 = very reliable, 2 = most of the time, 1 = tendency only. */
  stars?: 1 | 2 | 3;
  note?: string;
  words: DeWord[];
  /** Words that look like they fit but do not. */
  except?: DeWord[];
}

const STARS = { 3: ['★★★', '很穩'], 2: ['★★', '大多數'], 1: ['★', '只是傾向'] } as const;

export function DeGroups({ groups, showMorph = true }: { groups: DeGroup[]; showMorph?: boolean }) {
  return (
    <>
      {groups.map((g) => (
        <div key={g.id} className="vgroup">
          <div className="vgroup-head">
            <span className="cue" lang="de">{g.cue}</span>
            <span className="arrow">→</span>
            <b className="res">{g.result}</b>
            {g.stars ? <span className="stars" title={STARS[g.stars][1]}>{STARS[g.stars][0]}</span> : null}
          </div>
          {g.note ? <p className="vgroup-note">{g.note}</p> : null}
          <div className="chips">
            {g.words.map((w) => <DeWordChip key={w.morph + w.pos} w={w} showMorph={showMorph} />)}
          </div>
          {g.except?.length ? (
            <div className="chips de-except">
              <span className="except-label">例外</span>
              {g.except.map((w) => <DeWordChip key={w.morph + w.pos} w={w} showMorph={showMorph} />)}
            </div>
          ) : null}
        </div>
      ))}
    </>
  );
}
