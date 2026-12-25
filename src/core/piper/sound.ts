/** What is done to the samples of a voice before they are played. */

/** Louder or quieter below (`low`) or above (`high`) a frequency, by the usual second-order shelf (RBJ, Q 0.5). */
export interface Shelf { side: 'low' | 'high'; hz: number; db: number }

export function shelve(from: Float32Array, rate: number, { side, hz, db }: Shelf): Float32Array<ArrayBuffer> {
  const a = 10 ** (db / 40);
  const w = (2 * Math.PI * hz) / rate;
  const slope = 2 * Math.sqrt(a) * Math.sin(w);
  // The high shelf is the low one mirrored.
  const cos = side === 'low' ? Math.cos(w) : -Math.cos(w);
  const sign = side === 'low' ? 1 : -1;
  const b0 = a * (a + 1 - (a - 1) * cos + slope);
  const b1 = sign * 2 * a * (a - 1 - (a + 1) * cos);
  const b2 = a * (a + 1 - (a - 1) * cos - slope);
  const a0 = a + 1 + (a - 1) * cos + slope;
  const a1 = -sign * 2 * (a - 1 + (a + 1) * cos);
  const a2 = a + 1 + (a - 1) * cos - slope;
  const out = new Float32Array(from.length);
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  for (let i = 0; i < from.length; i++) {
    const x = from[i];
    const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    [x2, x1, y2, y1] = [x1, x, y1, y];
    out[i] = y;
  }
  return out;
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** Samples on each side that a new one is made from. */
const REACH = 24;

/**
 * The same sound at another rate (windowed sinc). A browser that plays a buffer of a lower rate than its own draws
 * straight lines between the samples: at 22,050 Hz that takes 4 dB from 8 kHz, where s, ch and z are told apart,
 * and adds a mirror image of the sound above 11 kHz.
 */
export function resample(from: Float32Array, rate: number, to: number): Float32Array<ArrayBuffer> {
  const g = gcd(rate, to);
  const [up, down] = [to / g, rate / g];
  // Below both halves: nothing of a higher rate is left that the lower one cannot hold.
  const cut = Math.min(1, to / rate) * 0.97;
  const width = Math.ceil(REACH / cut);
  const weights = Array.from({ length: up }, (_, phase) => Float32Array.from({ length: 2 * width }, (_, k) => {
    const x = k - width + 1 - phase / up;
    const sinc = x === 0 ? 1 : Math.sin(Math.PI * x * cut) / (Math.PI * x * cut);
    return cut * sinc * Math.cos((Math.PI * x) / (2 * width + 1)) ** 2;
  }));
  const out = new Float32Array(Math.floor((from.length * up) / down));
  for (let i = 0; i < out.length; i++) {
    const w = weights[(i * down) % up];
    const first = Math.floor((i * down) / up) - width + 1;
    let sum = 0;
    for (let k = Math.max(0, -first), end = Math.min(w.length, from.length - first); k < end; k++) sum += w[k] * from[first + k];
    out[i] = sum;
  }
  return out;
}

/** As loud as it goes: the voice gives each sentence its own loudness. */
export function loud(samples: Float32Array<ArrayBuffer>): Float32Array<ArrayBuffer> {
  let max = 1e-8;
  for (const x of samples) max = Math.max(max, Math.abs(x));
  return samples.map((x) => (x / max) * 0.9);
}
