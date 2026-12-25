/** What the page and the worker say to each other. */
import type { PiperLang } from './voices';

export interface Start { lang: PiperLang; store: string; model: string; wasm: string; espeakData: string }
/** `slowness`: 1 is the voice's own speed, 2 takes twice as long. `rate`: samples per second of the answer. */
export interface Order { id: number; text: string; slowness: number; rate: number }
/** One per sentence. */
export type Answer = { id: number; samples: Float32Array<ArrayBuffer>; last: boolean } | { id: number; error: string };
