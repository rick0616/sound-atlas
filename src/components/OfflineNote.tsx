/** Whether the reviews of a language work without a network: the learner has to know before the train leaves. */
import { useOffline } from '../core/offline';

const SAYS = {
  saving: '正在存到這個裝置，好了沒有網路也能複習…',
  ready: '✓ 已存到這個裝置，沒有網路也能複習',
  failed: '還沒存好，沒有網路時可能不能用；連上網再打開一次會繼續存',
};

export function OfflineNote({ code }: { code: string }) {
  const state = useOffline(code);
  return state === 'none' ? null : <span className="small muted offline-note" role="status">{SAYS[state]}</span>;
}
