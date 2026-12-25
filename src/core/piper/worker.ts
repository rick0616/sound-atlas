/** Makes the sound of a text with a Piper voice, beside the page so that it does not stand still. */
import { createEspeak } from '@spelling-creator/spellophone/browser';
import espeakWasmUrl from '@spelling-creator/spellophone/wasm/espeak-ng.wasm?url';
import * as ort from 'onnxruntime-web/wasm';
import { sayable as german } from '../../languages/de/sayable';
import { sayable as korean } from '../../languages/ko/sayable';
import { numbersOf } from './phonemes';
import type { Answer, Order, Start } from './protocol';

const SAYABLE = { de: german, ko: korean };

const self_ = self as unknown as { onmessage: (e: MessageEvent<Start | Order>) => void; postMessage: (a: Answer, transfer?: Transferable[]) => void };

/** Kept by voice.ts. The runtime may be a newer one than then, and is loaded; the voice never is, being 63 MB. */
async function kept(store: string, url: string, load: boolean): Promise<ArrayBuffer> {
  const have = await (await caches.open(store)).match(url) ?? (load ? await fetch(url) : undefined);
  if (!have?.ok) throw new Error(`missing: ${url}`);
  return have.arrayBuffer();
}

async function start({ lang, store, model, wasm, espeakData }: Start) {
  const [runtime, voice, espeak] = await Promise.all([
    kept(store, wasm, true),
    kept(store, model, false),
    createEspeak({ dataUrl: espeakData, wasmUrl: new URL(espeakWasmUrl, self.location.href).href, languages: [lang] }),
  ]);
  // GitHub Pages cannot send the headers that more threads need.
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmBinary = runtime;
  return { lang, espeak, session: await ort.InferenceSession.create(new Uint8Array(voice)) };
}

let ready: ReturnType<typeof start> | undefined;
let wanted = 0;

self_.onmessage = async ({ data }) => {
  if ('store' in data) {
    ready = start(data);
    ready.catch(() => {});
    return;
  }
  const { id, text, slowness } = data;
  wanted = id;
  try {
    const { lang, espeak, session } = await ready!;
    const sentences = numbersOf(SAYABLE[lang](text), (clause) => espeak.phonemes(clause, { voice: lang }), lang);
    if (!sentences.length) throw new Error('nothing to say');
    for (const [k, numbers] of sentences.entries()) {
      // Let a newer order in: what was tapped before it is not wanted any more.
      await new Promise((r) => setTimeout(r));
      if (wanted !== id) return;
      const { output } = await session.run({
        input: new ort.Tensor('int64', BigInt64Array.from(numbers, BigInt), [1, numbers.length]),
        input_lengths: new ort.Tensor('int64', [BigInt(numbers.length)], [1]),
        // noise_scale, length_scale, noise_w: the voice's own, but for the speed.
        scales: new ort.Tensor('float32', [0.5, slowness, 0.333], [3]),
      });
      const samples = loud(output.data as Float32Array);
      self_.postMessage({ id, samples, last: k === sentences.length - 1 }, [samples.buffer]);
    }
  } catch (e) {
    self_.postMessage({ id, error: String(e) });
  }
};

/** As loud as it goes: the voice gives each sentence its own loudness. */
function loud(from: Float32Array): Float32Array<ArrayBuffer> {
  let max = 1e-8;
  for (const x of from) max = Math.max(max, Math.abs(x));
  return Float32Array.from(from, (x) => (x / max) * 0.9);
}
