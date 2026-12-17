import { useState } from 'react';
import { morae, onIssue } from './kana';

/** "Is this reading 音讀 or 訓讀?" — checks the shape of one 漢字's reading. */
export default function OnCheck() {
  const [reading, setReading] = useState('やま');
  const issue = onIssue(reading);
  const ms = morae(reading.trim());
  return (
    <div className="tool-card sino-check">
      <label className="field">
        <span>輸入「一個漢字」的讀音（平假名或片假名），看它的形狀可不可能是音讀</span>
        <input value={reading} onChange={(e) => setReading(e.target.value)} placeholder="例如 やま、さん、がく、こころ" lang="ja" />
      </label>
      {ms.length ? <p className="muted">分拍：{ms.join('・')}</p> : null}
      {issue ? (
        <p className="verdict bad">✗ {issue} → 是訓讀（日本固有詞），不能用中文猜。</p>
      ) : (
        <p className="verdict good">✓ 形狀符合音讀，可以試著用中文猜。（但 め、て 這種一拍的訓讀也會通過，最後還是要查字典。）</p>
      )}
    </div>
  );
}
