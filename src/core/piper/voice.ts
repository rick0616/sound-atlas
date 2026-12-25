/**
 * Thorsten, a German voice that is made in the browser (https://github.com/OHF-Voice/piper1-gpl):
 * for the sentences no one has recorded. Downloaded once when the reader asks for it, then it
 * needs no network. worker.ts makes the sound, here it is fetched, kept and played.
 */
import { useSyncExternalStore } from 'react';
import ortWasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';
import { getOrResumeAudioContext } from '../audioContext';
import { SAMPLE_RATE, type Answer, type Order, type Start } from './protocol';

const MODEL = {
  url: 'https://huggingface.co/rhasspy/piper-voices/resolve/6f75de497640247e030d7607ac2a5fe335b6f8e9/de/de_DE/thorsten/medium/de_DE-thorsten-medium.onnx',
  bytes: 63_221_984,
  sha256: 'fd270eb3d1ebf91d763f8a0f949b1b1bebdfefaea18c3aaf8577dd34536e064f',
};
/** The voice, and the program that runs it as it comes over the network. */
export const DOWNLOAD_MB = 67;
/** Not one of the caches of src/sw.js, which clears its own. */
const STORE = 'sound-atlas-voice';
/** Set while the voice is on this device, so that it is known without waiting. */
const KEY = 'sound-atlas:piper';
/** Between two sentences, in seconds. */
const PAUSE = 0.3;
/** A phone has better use for the memory when nothing was read for a while. */
const IDLE = 5 * 60_000;

export type PiperState = { is: 'none' | 'ready' | 'failed' } | { is: 'loading'; percent: number };

const here = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
let state: PiperState | undefined;
/** The text whose sound is being made. */
let busy: string | undefined;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((f) => f());
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
const set = (s: PiperState) => { state = s; tell(); };

export const piperState = (): PiperState => (state ??= { is: here() ? 'ready' : 'none' });
const NONE: PiperState = { is: 'none' };
export const usePiper = () => useSyncExternalStore(subscribe, piperState, () => NONE);
export const useMaking = (text: string) => useSyncExternalStore(subscribe, () => busy === text, () => false);

/** Needs a place to keep it, a worker and WebAssembly. */
export const canPiper = () => typeof caches !== 'undefined' && typeof Worker !== 'undefined' && typeof WebAssembly !== 'undefined' && !!getAudio();
const getAudio = () => typeof window !== 'undefined' && (window.AudioContext ?? (window as { webkitAudioContext?: unknown }).webkitAudioContext);

const wasmUrl = () => new URL(ortWasmUrl, document.baseURI).href;

// ------------------------------------------------------------------ download

async function fetchAll(url: string, bytes: number, onPart: (got: number) => void): Promise<Uint8Array<ArrayBuffer>> {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`${res.status}`);
  const all = new Uint8Array(bytes);
  let got = 0;
  for (const reader = res.body.getReader(); ;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (got + value.length > bytes) throw new Error('too long');
    all.set(value, got);
    got += value.length;
    onPart(got);
  }
  if (got !== bytes) throw new Error('cut off');
  return all;
}

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');

let downloading: Promise<boolean> | undefined;

/** Resolves to whether the voice is here. */
export function downloadPiper(): Promise<boolean> {
  if (piperState().is === 'ready') return Promise.resolve(true);
  return (downloading ??= (async () => {
    set({ is: 'loading', percent: 0 });
    try {
      const store = await caches.open(STORE);
      const wasm = await fetch(wasmUrl());
      if (!wasm.ok) throw new Error(`${wasm.status}`);
      await store.put(wasmUrl(), wasm);
      let percent = 0;
      const voice = await fetchAll(MODEL.url, MODEL.bytes, (got) => {
        const now = Math.floor((got / MODEL.bytes) * 100);
        if (now !== percent) set({ is: 'loading', percent: percent = now });
      });
      if (hex(await crypto.subtle.digest('SHA-256', voice)) !== MODEL.sha256) throw new Error('not the voice');
      await store.put(MODEL.url, new Response(voice));
      localStorage.setItem(KEY, '1');
      set({ is: 'ready' });
      return true;
    } catch (e) {
      console.warn('[sound-atlas] the voice was not downloaded:', e);
      set({ is: 'failed' });
      return false;
    } finally {
      downloading = undefined;
    }
  })());
}

export async function removePiper(): Promise<void> {
  stopPiper();
  dismiss();
  made.clear();
  localStorage.removeItem(KEY);
  set({ is: 'none' });
  await caches.delete(STORE);
}

// ------------------------------------------------------------------ the worker

let worker: Worker | undefined;
let idle: ReturnType<typeof setTimeout> | undefined;
let order = 0;
let answer: ((a: Answer) => void) | undefined;

function dismiss() {
  worker?.terminate();
  worker = undefined;
  clearTimeout(idle);
}

function hire(): Worker {
  clearTimeout(idle);
  idle = setTimeout(dismiss, IDLE);
  if (worker) return worker;
  worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
  worker.onmessage = (e: MessageEvent<Answer>) => answer?.(e.data);
  worker.onerror = (e) => { dismiss(); answer?.({ id: order, error: e.message }); };
  worker.postMessage({ store: STORE, model: MODEL.url, wasm: wasmUrl(), espeakData: new URL(`${import.meta.env.BASE_URL}espeak-ng-data/`, document.baseURI).href } satisfies Start);
  return worker;
}

/** Gets the voice ready, which takes some seconds, before the first sentence is asked for. */
export function warmPiper() {
  if (piperState().is === 'ready' && canPiper()) hire();
}

// ------------------------------------------------------------------ playing

/** What was made already: the same sentence is often heard again. */
const made = new Map<string, Float32Array<ArrayBuffer>[]>();
const KEEP = 20;
let playing: AudioBufferSourceNode[] = [];

export function stopPiper() {
  order++;
  answer = undefined;
  if (busy !== undefined) { busy = undefined; tell(); }
  for (const s of playing) { s.onended = null; try { s.stop(); } catch { /* not started */ } s.disconnect(); }
  playing = [];
}

/** `speed`: 1 is the voice's own. `instead` runs when the voice cannot say it, unless something else was started meanwhile. */
export function speakPiper(text: string, speed: number, instead: () => void) {
  stopPiper();
  const ctx = getOrResumeAudioContext();
  if (!ctx) return instead();
  // Heard on an iPhone that is switched to silent, like the other voices.
  const session = (navigator as { audioSession?: { type: string } }).audioSession;
  if (session) session.type = 'playback';
  const id = order;
  const slowness = 1 / speed;
  let at = 0;
  const play = (samples: Float32Array<ArrayBuffer>) => {
    const buffer = ctx.createBuffer(1, samples.length, SAMPLE_RATE);
    buffer.copyToChannel(samples, 0);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    at = Math.max(ctx.currentTime + 0.02, at);
    source.start(at);
    at += buffer.duration + PAUSE;
    source.onended = () => { playing = playing.filter((s) => s !== source); };
    playing.push(source);
  };

  const key = `${slowness.toFixed(2)} ${text}`;
  const before = made.get(key);
  if (before) return before.forEach(play);
  busy = text;
  tell();
  const parts: Float32Array<ArrayBuffer>[] = [];
  answer = (a) => {
    if (a.id !== id || id !== order) return;
    if (busy !== undefined) { busy = undefined; tell(); }
    if ('error' in a) {
      console.warn('[sound-atlas] the voice failed:', a.error);
      answer = undefined;
      dismiss();
      // The browser has cleared it: it can be downloaded again.
      if (a.error.includes('missing')) { localStorage.removeItem(KEY); set({ is: 'none' }); }
      if (!parts.length) instead();
      return;
    }
    parts.push(a.samples);
    play(a.samples);
    if (a.last) {
      made.set(key, parts);
      if (made.size > KEEP) made.delete(made.keys().next().value!);
    }
  };
  try {
    hire().postMessage({ id, text, slowness } satisfies Order);
  } catch (e) {
    answer({ id, error: String(e) });
  }
}
