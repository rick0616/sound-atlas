/**
 * Light / dark theme. With no saved choice the page follows the system;
 * once the user picks one it sticks, whatever the system says.
 * index.html runs the same logic inline before first paint (no flash).
 */
import { useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';
const KEY = 'sound-atlas:theme';

const media = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null);

export function savedTheme(): Theme | null {
  try {
    const t = localStorage.getItem(KEY);
    return t === 'light' || t === 'dark' ? t : null;
  } catch {
    return null;
  }
}

export const currentTheme = (): Theme => savedTheme() ?? (media()?.matches ? 'dark' : 'light');

export function applyTheme(t: Theme = currentTheme()) {
  if (typeof document !== 'undefined') document.documentElement.dataset.theme = t;
}

export function setTheme(t: Theme | null) {
  try {
    if (t) localStorage.setItem(KEY, t);
    else localStorage.removeItem(KEY);
  } catch { /* private mode: still applies for this visit */ }
  applyTheme(t ?? undefined);
}

export function useTheme(): [Theme, (t: Theme | null) => void] {
  const [theme, set] = useState<Theme>(() => (typeof document === 'undefined' ? 'light' : currentTheme()));
  useEffect(() => {
    applyTheme();
    const m = media();
    // only matters while no choice is saved
    const onSystem = () => { if (!savedTheme()) { applyTheme(); set(currentTheme()); } };
    m?.addEventListener('change', onSystem);
    return () => m?.removeEventListener('change', onSystem);
  }, []);
  return [theme, (t) => { setTheme(t); set(t ?? currentTheme()); }];
}
