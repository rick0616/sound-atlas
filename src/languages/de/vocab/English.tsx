/**
 * Two German 背單字 sections for AG-DE-9:
 *   1. from-english: consonant shifts, Latin/Greek suffixes, and cognate prefixes
 *   2. false-friends: German-English false friends with example sentences
 */
import { useState } from 'react';
import type { VocabSection } from '../../../core/types';
import { Chip, SentenceRow, textMatches } from '../../../components/TopicKit';
import { useLang } from '../../../pages/useLang';
import { DeGroups, type DeGroup } from '../DeGroups';
import { DeAddSet, DeInlineWord } from '../DeWordChip';
import { ARTICLE, glossLine, type DeWord } from '../lexicon';
import { AFFIXES, FALSE_FRIENDS, SOUND_SHIFTS, type AffixMatch, type SoundShift } from './english';

type FilterKind = 'shift' | 'suffix' | 'prefix' | null;

/** Show the English cognate on DeWordChip without altering shared components. */
const withEn = (w: DeWord): DeWord => (w.en ? { ...w, gloss: `${w.en} · ${w.gloss}` } : w);

const formatPattern = (s: string) => (s.startsWith('^') ? `${s.slice(1)}-` : s);

function shiftToGroup(s: SoundShift): DeGroup {
  return {
    id: s.id,
    cue: `英文 ${formatPattern(s.en)}`,
    result: `德文 ${s.de.map(formatPattern).join('／')}`,
    stars: s.stars,
    note: s.note,
    words: s.words.map(withEn),
    except: s.except?.map(withEn),
  };
}

function affixToGroup(a: AffixMatch): DeGroup {
  const isSuffix = a.kind === 'suffix';
  return {
    id: a.id,
    cue: isSuffix ? `英文 -${a.en}` : `英文 ${a.en}-`,
    result: isSuffix
      ? a.gender
        ? `德文 ${ARTICLE[a.gender]} -${a.de}`
        : `德文 -${a.de}`
      : `德文 ${a.de}-`,
    stars: a.stars,
    note: a.note,
    words: a.words.map(withEn),
  };
}

const SUFFIX_AFFIXES = AFFIXES.filter((a) => a.kind === 'suffix');
const PREFIX_AFFIXES = AFFIXES.filter((a) => a.kind === 'prefix');

export function FromEnglishSection() {
  const [filter, setFilter] = useState<FilterKind>(null);

  return (
    <>
      <div className="callout">
        <p>
          子音推移只適用<strong>日耳曼語源</strong>的同源詞（拉丁語外來詞如 <span lang="de">telefonieren</span> 不適用）；
          後綴對應則來自德英共用的拉丁／希臘語源詞彙。點任何詞都能聽發音並打開抽屜查詢字典。
        </p>
      </div>

      <div className="chips" style={{ marginBottom: '0.8rem' }}>
        <Chip
          on={filter === null}
          onClick={() => setFilter(null)}
          label="全部"
          sub={SOUND_SHIFTS.length + AFFIXES.length}
        />
        <Chip
          on={filter === 'shift'}
          onClick={() => setFilter('shift')}
          label="子音對應"
          sub={SOUND_SHIFTS.length}
        />
        <Chip
          on={filter === 'suffix'}
          onClick={() => setFilter('suffix')}
          label="拉丁語源後綴"
          sub={SUFFIX_AFFIXES.length}
        />
        <Chip
          on={filter === 'prefix'}
          onClick={() => setFilter('prefix')}
          label="同源前綴"
          sub={PREFIX_AFFIXES.length}
        />
      </div>

      {filter === null || filter === 'shift' ? (
        <section>
          <h2>子音對應（日耳曼語源）</h2>
          <p className="muted">t／p／k 三組來自高地德語第二次子音推移；星等是傾向，遇到例外照樣收在下方。</p>
          <DeGroups groups={SOUND_SHIFTS.map(shiftToGroup)} showMorph={false} />
        </section>
      ) : null}

      {filter === null || filter === 'suffix' ? (
        <section>
          <h2>拉丁語源後綴與名詞的性</h2>
          <p className="muted">這些外來後綴幾乎一對一對應，而且順便決定名詞的 der／die／das。</p>
          <DeGroups groups={SUFFIX_AFFIXES.map(affixToGroup)} showMorph={false} />
        </section>
      ) : null}

      {filter === null || filter === 'prefix' ? (
        <section>
          <h2>同源前綴</h2>
          <p className="muted">
            <span lang="de">ver-</span> 對應英文古義 <span lang="en">for-</span>、
            <span lang="de">wider-</span> 對應 <span lang="en">with-</span>（against），詞下方會顯示前綴切分。
          </p>
          <DeGroups groups={PREFIX_AFFIXES.map(affixToGroup)} showMorph />
        </section>
      ) : null}
    </>
  );
}

export function FalseFriendsSection() {
  const lang = useLang();
  const [q, setQ] = useState('');

  const list = FALSE_FRIENDS.filter((item) =>
    textMatches(q, [
      item.word.text,
      item.word.gloss,
      item.word.en,
      item.looksLike,
      item.looksLikeGloss,
      item.example.sentence,
      item.example.gloss,
    ]),
  );

  return (
    <>
      <div className="callout">
        <p>
          這裡只收<strong>意思完全不同</strong>、最容易直接套用英文而誤解的德英假朋友（部分重疊的詞不收）。
          點德文詞可聽發音並開抽屜；例句旁的 🔊 會朗讀整句。
        </p>
      </div>

      <div className="toolbar">
        <label className="field inline">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="搜尋：德文、英文、意思"
          />
        </label>
      </div>

      {q.trim() ? (
        <p className="muted small">顯示 {list.length} / {FALSE_FRIENDS.length} 筆</p>
      ) : null}
      <DeAddSet words={list.map((item) => item.word)} what={q.trim() ? '這些' : '全部'} />

      <div className="idiom-list">
        {list.map((item) => (
          <div key={item.id} className="idiom">
            <div className="vs">
              <div className="redup-card">
                <span className="kind-badge k-sense">長得像</span>
                <div className="idiom-form" lang="en">{item.looksLike}</div>
                <div>{item.looksLikeGloss}</div>
              </div>
              <div className="redup-card">
                <span className="kind-badge k-same">真正的意思</span>
                <div className="idiom-form">
                  <DeInlineWord w={item.word} />
                </div>
                <div>
                  {glossLine(item.word)}{' '}
                  <span className="muted" lang="en">({item.word.en})</span>
                </div>
              </div>
            </div>
            {lang ? (
              <ul className="sentences filler-examples">
                <SentenceRow
                  lang={lang}
                  text={item.example.sentence}
                  gloss={item.example.gloss}
                />
              </ul>
            ) : null}
          </div>
        ))}
        {!list.length ? <p className="empty">找不到符合的詞條。</p> : null}
      </div>
    </>
  );
}

export const ENGLISH_SECTIONS: VocabSection[] = [
  {
    id: 'from-english',
    title: '用英文猜德文：子音對應與同源詞綴',
    summary: '先看日耳曼語源的子音推移（t → z／ss、p → pf／f、k → ch、d → t、th → d、v → b、sl-／sm-／sn-／sw-），再對照拉丁語源後綴與同源前綴。',
    Component: FromEnglishSection,
  },
  {
    id: 'false-friends',
    title: '德英假朋友：bekommen 不是 become',
    summary: `整理 ${FALSE_FRIENDS.length} 個長得像英文但意思完全不同的德文詞，附上例句與正確英文翻譯。`,
    Component: FalseFriendsSection,
  },
];
