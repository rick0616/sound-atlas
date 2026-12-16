import { useState } from 'react';
import { hasBatchim, lastFinal, containsHangul } from './hangul';

/** Pick the right particle allomorph from the noun's last syllable. */
export function particles(noun: string) {
  const b = hasBatchim(noun);
  const rieul = lastFinal(noun) === 'ㄹ';
  return [
    { label: '主題', form: b ? '은' : '는' },
    { label: '主格', form: b ? '이' : '가' },
    { label: '受格', form: b ? '을' : '를' },
    { label: '和（書面）', form: b ? '과' : '와' },
    { label: '和（口語）', form: b ? '이랑' : '랑' },
    { label: '手段／方向', form: b && !rieul ? '으로' : '로' },
    { label: '是（敬語）', form: b ? '이에요' : '예요' },
    { label: '呼格', form: b ? '아' : '야' },
  ];
}

export default function ParticleHelper() {
  const [noun, setNoun] = useState('선생님');
  const ok = containsHangul(noun);
  return (
    <div className="tool">
      <label className="field">
        <span>輸入名詞</span>
        <input value={noun} onChange={(e) => setNoun(e.target.value.trim())} placeholder="例如 친구、물、책" />
      </label>
      {ok ? (
        <>
          <p className="muted">
            最後一字「{noun.at(-1)}」{hasBatchim(noun) ? `有收音 ${lastFinal(noun)}` : '沒有收音'}
            {lastFinal(noun) === 'ㄹ' ? '（收音 ㄹ 接 로，不接 으로）' : ''}
          </p>
          <div className="chips">
            {particles(noun).map((p) => (
              <span key={p.label} className="chip static">
                <b>{noun}{p.form}</b>
                <small>{p.label}</small>
              </span>
            ))}
          </div>
        </>
      ) : (
        <p className="muted">請輸入韓文名詞。</p>
      )}
    </div>
  );
}
