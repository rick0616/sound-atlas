import { useEffect, useState } from 'react';
import type { LanguageModule } from '../core/types';

export type ExplainDataStatus = 'idle' | 'loading' | 'ready' | 'error';

const state = new Map<string, ExplainDataStatus>();
const listeners = new Set<() => void>();
const set = (code: string, s: ExplainDataStatus) => {
  state.set(code, s);
  listeners.forEach((f) => f());
};

/** Start `lang.loadExplainData` once per language; later calls share it. */
export function startExplainData(lang: LanguageModule) {
  if (!lang.loadExplainData) return;
  const s = state.get(lang.code);
  if (s === 'loading' || s === 'ready') return;
  set(lang.code, 'loading');
  lang.loadExplainData().then(() => set(lang.code, 'ready'), () => set(lang.code, 'error'));
}

/**
 * Status of the data `explain`, `readingOf` and `segment` need, re-rendering
 * when it changes. Starts loading when `want` is true; `load` starts it on demand
 * (a button, for languages whose data is large). Languages without such data are
 * always 'ready'.
 */
export function useExplainData(lang: LanguageModule | undefined, want: boolean): { status: ExplainDataStatus; load: () => void } {
  const [, tick] = useState(0);
  useEffect(() => {
    const f = () => tick((n) => n + 1);
    listeners.add(f);
    return () => void listeners.delete(f);
  }, []);
  useEffect(() => {
    if (lang && want) startExplainData(lang);
  }, [lang, want]);
  if (!lang?.loadExplainData) return { status: 'ready', load: () => {} };
  return { status: state.get(lang.code) ?? 'idle', load: () => startExplainData(lang) };
}
