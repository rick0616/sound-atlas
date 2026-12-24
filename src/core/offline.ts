/**
 * The site without a network: registers the service worker (src/sw.js), which keeps the
 * site itself, and has it keep the data of the languages the learner reviews.
 */
import { useEffect, useState } from 'react';
import { dataFiles, dataUrl } from './dataUrl';

/** `none`: this browser cannot, or it has not been asked to. */
export type Offline = 'none' | 'saving' | 'ready' | 'failed';

const states = new Map<string, Offline>();
const listeners = new Set<() => void>();
const set = (code: string, s: Offline) => { states.set(code, s); listeners.forEach((f) => f()); };

/** A development server has no service worker: it would show yesterday's code. */
const can = () => import.meta.env.PROD && typeof navigator !== 'undefined' && 'serviceWorker' in navigator;

export function startOffline() {
  if (!can()) return;
  const go = () => navigator.serviceWorker.register(new URL('sw.js', document.baseURI), { updateViaCache: 'none' }).catch(() => {});
  // Not in the way of the page that is loading.
  if (document.readyState === 'complete') void go(); else window.addEventListener('load', go, { once: true });
  // On the home screen it is an app: ask the browser not to clear it when space runs short.
  if (matchMedia('(display-mode: standalone)').matches) void navigator.storage?.persist?.();
}

async function askToKeep(urls: string[]): Promise<boolean> {
  const { active } = await navigator.serviceWorker.ready;
  return new Promise((done) => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = (e) => done(e.data === true);
    active!.postMessage({ keep: urls }, [port2]);
  });
}

/** Keep a language's data; what is here already is not loaded again. */
function keepLanguage(code: string) {
  const now = states.get(code);
  if (!can() || now === 'saving' || now === 'ready') return;
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
  set(code, 'saving');
  askToKeep(dataFiles(code).map((f) => new URL(dataUrl(f), document.baseURI).href))
    .then((ok) => set(code, ok ? 'ready' : 'failed'), () => set(code, 'failed'));
}

/** Keeps the data of these languages, again when a network comes back. */
export function useKeepOffline(codes: string[]) {
  const key = codes.join();
  useEffect(() => {
    const go = () => { if (key) key.split(',').forEach(keepLanguage); };
    go();
    window.addEventListener('online', go);
    return () => window.removeEventListener('online', go);
  }, [key]);
}

export function useOffline(code: string): Offline {
  const [, bump] = useState(0);
  useEffect(() => {
    const on = () => bump((n) => n + 1);
    listeners.add(on);
    on();
    return () => { listeners.delete(on); };
  }, []);
  return states.get(code) ?? 'none';
}
