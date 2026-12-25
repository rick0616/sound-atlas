import { describe, expect, it } from 'vitest';
import { loud, resample, shelve } from './sound';

const tone = (hz: number, rate: number, n = rate / 2) => Float32Array.from({ length: n }, (_, i) => Math.sin((2 * Math.PI * hz * i) / rate));
/** How much of a frequency is in the middle of a sound, in dB below a full tone. */
function level(x: Float32Array, hz: number, rate: number) {
  const n = Math.floor(x.length / 2);
  let [c, s] = [0, 0];
  for (let i = 0; i < n; i++) {
    const w = 1 - Math.cos((2 * Math.PI * i) / n);
    c += w * x[i + (n >> 1)] * Math.cos((2 * Math.PI * hz * i) / rate);
    s += w * x[i + (n >> 1)] * Math.sin((2 * Math.PI * hz * i) / rate);
  }
  return 20 * Math.log10((2 * Math.hypot(c, s)) / n + 1e-9);
}

describe.each([44100, 48000])('at the rate of the browser, %i Hz', (to) => {
  it.each([200, 3000, 8000, 10000])('a tone of %i Hz is as loud as before, without a mirror image', (hz) => {
    const out = resample(tone(hz, 22050), 22050, to);
    expect(out.length).toBe(to / 2);
    expect(level(out, hz, to)).toBeCloseTo(0, 0);
    expect(level(out, 22050 - hz, to)).toBeLessThan(-50);
  });
});

it('leaves out what a lower rate cannot hold (a headset at 16,000 Hz)', () => {
  expect(level(resample(tone(3000, 22050), 22050, 16000), 3000, 16000)).toBeCloseTo(0, 0);
  // 10 kHz would come back as 6 kHz.
  expect(level(resample(tone(10000, 22050), 22050, 16000), 6000, 16000)).toBeLessThan(-40);
});

it('a shelf changes its own side only', () => {
  const at = (hz: number, side: 'low' | 'high', db: number) => level(shelve(tone(hz, 22050), 22050, { side, hz: 1000, db }), hz, 22050);
  expect(at(60, 'high', 6)).toBeCloseTo(0, 0);
  expect(at(9000, 'high', 6)).toBeCloseTo(6, 0);
  expect(at(60, 'low', -4)).toBeCloseTo(-4, 0);
  expect(at(9000, 'low', -4)).toBeCloseTo(0, 0);
});

it('is as loud as it goes', () => { expect(Math.max(...loud(Float32Array.of(0.1, -0.3, 0.2)).map(Math.abs))).toBeCloseTo(0.9); });
