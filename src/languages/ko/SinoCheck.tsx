import { useState } from 'react';
import { containsHangul, decompose } from './hangul';
import { SINO_SYLLABLES, sinoReport } from './sino';

const VERDICT = {
  native: '不是漢字詞：每個音節都不可能是漢字音，是固有語（或外來語）。',
  partly: '有一部分不可能是漢字音：可能是「漢字＋固有語」的混合詞，或整個是固有語。',
  maybe: '形式上可能是漢字詞，可以試著用中文猜。但 고기、나무 這類固有語也會通過，最後還是要查字典確認。',
} as const;

const BY_INITIAL: [string, string[]][] = (() => {
  const m = new Map<string, string[]>();
  for (const syl of [...SINO_SYLLABLES].sort()) {
    const i = decompose(syl)!.i;
    m.set(i, [...(m.get(i) ?? []), syl]);
  }
  return [...m];
})();

/** "Could this be a 漢字詞?" — checks the shape of every syllable. */
export default function SinoCheck() {
  const [word, setWord] = useState('공부하다');
  const ok = containsHangul(word);
  const r = ok ? sinoReport(word) : null;
  return (
    <div className="tool-card sino-check">
      <label className="field">
        <span>輸入一個韓文詞，看它有沒有可能是漢字詞</span>
        <input value={word} onChange={(e) => setWord(e.target.value)} placeholder="例如 꽃、학교、운동하다" />
      </label>
      {r ? (
        <>
          {r.ending ? <p className="muted">先拿掉詞尾「{r.ending}」，檢查「{r.stem}」。</p> : null}
          <ul className="sino-list">
            {r.syllables.map((s, k) => (
              <li key={k} className={s.issue ? 'bad' : 'good'}>
                <b>{s.syl}</b> {s.issue ? <span>✗ {s.issue}</span> : <span>✓ 可能是漢字音</span>}
              </li>
            ))}
          </ul>
          <p className={r.verdict === 'maybe' ? 'verdict good' : 'verdict bad'}>{VERDICT[r.verdict]}</p>
        </>
      ) : (
        <p className="muted">請輸入韓文。</p>
      )}
      <details>
        <summary>看全部 {SINO_SYLLABLES.size} 個漢字音</summary>
        <p className="muted small">依聲母排列。不在這裡的音節就不是漢字音。</p>
        {BY_INITIAL.map(([i, syls]) => (
          <p key={i} lang="ko"><b>{i}</b>　{syls.join(' ')}</p>
        ))}
      </details>
    </div>
  );
}
