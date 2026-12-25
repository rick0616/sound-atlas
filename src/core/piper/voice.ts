/**
 * The voices of voices.ts, whose sound is made in the browser: for what no one has recorded.
 * Each is downloaded once when the reader asks for it, then it needs no network. worker.ts makes
 * the sound, here they are fetched, kept and played.
 */
import { useSyncExternalStore } from 'react';
import ortWasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';
import { getOrResumeAudioContext } from '../audioContext';
import type { Answer, Order, Start } from './protocol';
import { PIPERS, VOICES, type PiperId } from './voices';

/** One voice, and the program that runs it as it comes over the network. */
export const DOWNLOAD_MB = 67;
/** Not one of the caches of src/sw.js, which clears its own. */
const STORE = 'sound-atlas-voice';
/** Between two sentences, in seconds. */
const PAUSE = 0.3;
/** A phone has better use for the memory when nothing was read for a while. */
const IDLE = 5 * 60_000;

export type PiperState = { is: 'none' | 'ready' | 'failed' } | { is: 'loading'; percent: number };

/** Noted while a voice is on this device, so that it is known without waiting. */
const here = (id: PiperId) => { try { return localStorage.getItem(VOICES[id].key) === '1'; } catch { return false; } };
let states = Object.fromEntries(PIPERS.map((id) => [id, { is: here(id) ? 'ready' : 'none' }])) as Record<PiperId, PiperState>;
/** The text whose sound is being made. */
let busy: string | undefined;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((f) => f());
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
const set = (id: PiperId, s: PiperState) => { states = { ...states, [id]: s }; tell(); };

export const piperState = (id: PiperId): PiperState => states[id];
export const usePipers = () => useSyncExternalStore(subscribe, () => states, () => states);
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

const downloading: Partial<Record<PiperId, Promise<boolean>>> = {};

/** Resolves to whether the voice is here. */
export function downloadPiper(id: PiperId): Promise<boolean> {
  if (piperState(id).is === 'ready') return Promise.resolve(true);
  const { url, bytes, sha256 } = VOICES[id];
  return (downloading[id] ??= (async () => {
    set(id, { is: 'loading', percent: 0 });
    try {
      const store = await caches.open(STORE);
      if (!(await store.match(wasmUrl()))) {
        const wasm = await fetch(wasmUrl());
        if (!wasm.ok) throw new Error(`${wasm.status}`);
        await store.put(wasmUrl(), wasm);
      }
      let percent = 0;
      const voice = await fetchAll(url, bytes, (got) => {
        const now = Math.floor((got / bytes) * 100);
        if (now !== percent) set(id, { is: 'loading', percent: percent = now });
      });
      if (hex(await crypto.subtle.digest('SHA-256', voice)) !== sha256) throw new Error('not the voice');
      await store.put(url, new Response(voice));
      localStorage.setItem(VOICES[id].key, '1');
      set(id, { is: 'ready' });
      return true;
    } catch (e) {
      console.warn('[sound-atlas] the voice was not downloaded:', e);
      set(id, { is: 'failed' });
      return false;
    } finally {
      delete downloading[id];
    }
  })());
}

export async function removePiper(id: PiperId): Promise<void> {
  stopPiper();
  dismiss();
  made.clear();
  localStorage.removeItem(VOICES[id].key);
  set(id, { is: 'none' });
  // What runs them goes with the last one.
  if (PIPERS.some((v) => piperState(v).is === 'ready' || downloading[v])) await (await caches.open(STORE)).delete(VOICES[id].url);
  else await caches.delete(STORE);
}

// ------------------------------------------------------------------ the worker

/** Holds one voice: another one gets another worker. */
let worker: Worker | undefined;
let holds: PiperId | undefined;
let idle: ReturnType<typeof setTimeout> | undefined;
let order = 0;
let answer: ((a: Answer) => void) | undefined;

function dismiss() {
  worker?.terminate();
  worker = undefined;
  clearTimeout(idle);
}

function hire(id: PiperId): Worker {
  if (holds !== id) dismiss();
  holds = id;
  clearTimeout(idle);
  idle = setTimeout(dismiss, IDLE);
  if (worker) return worker;
  worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
  worker.onmessage = (e: MessageEvent<Answer>) => answer?.(e.data);
  worker.onerror = (e) => { dismiss(); answer?.({ id: order, error: e.message }); };
  worker.postMessage({ voice: id, store: STORE, model: VOICES[id].url, wasm: wasmUrl(), espeakData: new URL(`${import.meta.env.BASE_URL}espeak-ng-data/`, document.baseURI).href } satisfies Start);
  return worker;
}

/** Gets the voice ready, which takes some seconds, before the first sentence is asked for. */
export function warmPiper(id: PiperId) {
  if (piperState(id).is === 'ready' && canPiper()) hire(id);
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
export function speakPiper(voice: PiperId, text: string, speed: number, instead: () => void) {
  stopPiper();
  const ctx = getOrResumeAudioContext();
  if (!ctx) return instead();
  // Heard on an iPhone that is switched to silent, like the other voices.
  const session = (navigator as { audioSession?: { type: string } }).audioSession;
  if (session) session.type = 'playback';
  const id = order;
  const slowness = 1 / speed;
  const rate = ctx.sampleRate;
  let at = 0;
  const play = (samples: Float32Array<ArrayBuffer>) => {
    const buffer = ctx.createBuffer(1, samples.length, rate);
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

  const key = `${voice} ${rate} ${slowness.toFixed(2)} ${text}`;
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
      if (a.error.includes('missing')) { localStorage.removeItem(VOICES[voice].key); set(voice, { is: 'none' }); }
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
    hire(voice).postMessage({ id, text, slowness, rate } satisfies Order);
  } catch (e) {
    answer({ id, error: String(e) });
  }
}
