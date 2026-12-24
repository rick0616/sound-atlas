import { useEffect } from 'react';
import { getConfig, getStatus, syncNow } from './sync';
import { DIRTY_EVENT, isDirty } from './tombstones';

/** Pull on open / when the tab or the network comes back, push ~20 s after edits and when the tab is left. */
export function useAutoSync() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let timer = 0;
    const go = () => { if (getConfig()) void syncNow(); };
    const onDirty = () => {
      clearTimeout(timer);
      timer = window.setTimeout(go, 20_000);
    };
    const onVisible = () => {
      if (document.visibilityState === 'hidden') {
        if (isDirty()) go();
      } else if (Date.now() - (getStatus()?.at ?? 0) > 30_000) go();
    };
    go();
    window.addEventListener(DIRTY_EVENT, onDirty);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', go);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(DIRTY_EVENT, onDirty);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', go);
    };
  }, []);
}
