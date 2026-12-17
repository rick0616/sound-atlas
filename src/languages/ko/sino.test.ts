import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { compose, decompose } from './hangul';
import { SINO_SYLLABLES, sinoIssue, sinoReport } from './sino';

const data = (name: string) => readFileSync(new URL(`../../../public/data/${name}`, import.meta.url), 'utf8');
const isHan = (c: string) => /\p{Script=Han}/u.test(c);

/** Same recipe as the comment on SINO_SYLLABLES. */
function rebuild(): Set<string> {
  const set = new Set<string>();
  for (const line of data('ko-hanja-chars.txt').trim().split('\n')) {
    for (const r of line.split('\t')[1].split(/[,\s]+/)) if (r) set.add(r);
  }
  const extra = new Map<string, number>();
  for (const line of data('ko-hanja-words.txt').trim().split('\n')) {
    const [hangul, hanja] = line.split('\t');
    if (!hanja || [...hanja].length !== [...hangul].length || ![...hanja].every(isHan)) continue;
    for (const syl of hangul) if (!set.has(syl)) extra.set(syl, (extra.get(syl) ?? 0) + 1);
  }
  for (const [syl, n] of extra) if (n >= 10) set.add(syl);
  for (const syl of [...set]) {
    const s = decompose(syl)!;
    if (s.i === 'ㄴ' && 'ㅏㅐㅗㅚㅜㅡ'.includes(s.v)) set.add(compose({ ...s, i: 'ㄹ' }));
    if (s.i === 'ㅇ' && 'ㅑㅕㅖㅛㅠㅣ'.includes(s.v)) {
      set.add(compose({ ...s, i: 'ㄹ' }));
      set.add(compose({ ...s, i: 'ㄴ' }));
    }
  }
  set.delete('곶');
  return set;
}

describe('漢字音 syllables', () => {
  it('match the 漢字 data files', () => {
    expect([...SINO_SYLLABLES].sort().join('')).toBe([...rebuild()].sort().join(''));
  });

  it('only use the six finals', () => {
    for (const syl of SINO_SYLLABLES) expect(['', 'ㄱ', 'ㄴ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅇ'], syl).toContain(decompose(syl)!.f);
  });

  it('include the readings 頭音法則 and multi-reading characters hide', () => {
    for (const syl of ['랭', '론', '북', '엽', '율', '릉']) expect(sinoIssue(syl), syl).toBeNull();
  });

  it.each([
    ['메', 'ㅔ'], ['셰', 'ㅖ'], ['늬', 'ㅢ'], ['봬', 'ㅙ'], ['웨', 'ㅞ'], ['얘', 'ㅒ'],
    ['곶', '收音'], ['빵', '緊音'], ['커', 'ㅋ'], ['크', 'ㅋ'], ['스', 'ㅡ'], ['뭐', '不在'],
  ])('%s is not a 漢字音 (%s)', (syl, why) => expect(sinoIssue(syl)).toContain(why));

  it('flags native words the old shape rules let through', () => {
    expect(sinoReport('메다').verdict).toBe('native');
    expect(sinoReport('뭐').verdict).toBe('native');
    expect(sinoReport('한랭').verdict).toBe('maybe');
    expect(sinoReport('북한').verdict).toBe('maybe');
  });
});
