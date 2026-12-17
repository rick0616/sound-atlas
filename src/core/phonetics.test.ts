import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createEspeak, type Espeak } from '@spelling-creator/spellophone/node';
import { MC_AUDIO_SLUGS, hasMcAudio, mcAudioUrl } from './mcAudio';
import {
  baxterToEspeak,
  baxterToIpa,
  jaRomajiToKana,
  jyutpingToEspeak,
  mcAudioSlug,
  tailoToEspeak,
} from './phonetics';
import { MULTI_READINGS, SINO_ROWS } from '../languages/ko/topics/sino';
import { ON_ROWS } from '../languages/ja/topics/kanjiOn';

let espeak: Espeak;

beforeAll(async () => {
  espeak = await createEspeak({
    languages: ['en', 'cmn', 'yue'],
    phonemeEvents: 'ipa',
  });
});

afterAll(() => {
  espeak?.dispose();
});

function synthPhonemes(espeakStr: string, voice: 'cmn' | 'yue') {
  const res = espeak.synthesize(espeakStr, { voice, phonemes: true });
  const ipas = res.events
    .filter((e) => e.type === 'phoneme')
    .map((e) => e.phoneme)
    .filter(Boolean);
  return { duration: res.duration, samples: res.samples.length, ipa: ipas.join(' ') };
}

describe('baxterToIpa', () => {
  it('converts initials, vowels, codas, and tones cleanly', () => {
    expect(baxterToIpa("'jit")).toBe('ʔjit̚');
    expect(baxterToIpa('ngjwot')).toBe('ŋjwot̚');
    expect(baxterToIpa('nyin')).toBe('ɲin˨˨');
    expect(baxterToIpa('xanH')).toBe('xan˥˩');
    expect(baxterToIpa('dajH')).toBe('daj˨˩');
    expect(baxterToIpa('ngaX')).toBe('ŋa˨˩˦');
    expect(baxterToIpa('tsiX')).toBe('tsi˧˥');
    expect(baxterToIpa('sraeng')).toBe('ʂæŋ˦˦');
    expect(baxterToIpa('peat')).toBe('pɛt̚');
    expect(baxterToIpa('dzyip')).toBe('dʑip̚');
  });
});

describe('phonetic conversions and eSpeak-NG synthesis', () => {
  it('formats Baxter without internal spaces and preserves key distinctions', () => {
    expect(baxterToEspeak('ngjwot')).toBe('[[Njwot22]]');
    expect(baxterToEspeak('nyin')).toBe('[[n^in22]]');
    expect(baxterToEspeak('haewk')).toBe('[[Qauk22]]');
    expect(baxterToEspeak('xanH')).toBe('[[xAn51]]');
    expect(baxterToEspeak('dajH')).toBe('[[dai21]]');
    expect(baxterToEspeak('sraeng')).toBe('[[s.aN44]]');
    expect(baxterToEspeak("'jit")).toBe('[[?jit44]]');
  });

  it('formats Tâi-lô and Jyutping cleanly', () => {
    expect(tailoToEspeak('ngóo')).toBe('[[No51]]');
    expect(tailoToEspeak('ha̍k')).toBe('[[hAk44]]');
    expect(tailoToEspeak('bûn')).toBe('[[bun35]]');
    expect(tailoToEspeak('tāi')).toBe('[[tai33]]');
    expect(tailoToEspeak('giû')).toBe('[[giu35]]');

    expect(jyutpingToEspeak('baat3')).toBe('[[baa3t]]');
    expect(jyutpingToEspeak('ng5')).toBe('[[N-5]]');
    expect(jyutpingToEspeak('ngo5')).toBe('[[No5]]');
    expect(jyutpingToEspeak('dung1')).toBe('[[dung1]]');
    expect(jyutpingToEspeak('jyut6')).toBe('[[jyu6t]]');
    expect(jyutpingToEspeak('neoi5')).toBe('[[neoi5]]');
  });

  it('converts Hepburn romaji with macrons to hiragana', () => {
    expect(jaRomajiToKana('gatsu')).toBe('がつ');
    expect(jaRomajiToKana('jū')).toBe('じゅう');
    expect(jaRomajiToKana('gyō')).toBe('ぎょう');
    expect(jaRomajiToKana('kyō')).toBe('きょう');
    expect(jaRomajiToKana('hō')).toBe('ほう');
    expect(jaRomajiToKana('gyū')).toBe('ぎゅう');
    expect(jaRomajiToKana('nichi')).toBe('にち');
    expect(jaRomajiToKana('jitsu')).toBe('じつ');
    expect(jaRomajiToKana('butsu')).toBe('ぶつ');
    expect(jaRomajiToKana('shichi')).toBe('しち');
    expect(jaRomajiToKana('nyo')).toBe('にょ');
  });

  it('synthesizes every SINO_ROWS Middle Chinese entry via cmn', () => {
    for (const row of SINO_ROWS) {
      const code = baxterToEspeak(row.mc);
      const out = synthPhonemes(code, 'cmn');
      expect(out.duration, `${row.ch} (${row.mc} -> ${code})`).toBeGreaterThan(0.05);
      expect(out.samples, `${row.ch} (${row.mc})`).toBeGreaterThan(0);
      expect(out.ipa.length, `${row.ch} (${row.mc}) IPA`).toBeGreaterThan(0);
    }
  });

  it('synthesizes every SINO_ROWS Taiwanese Tâi-lô entry via cmn', () => {
    for (const row of SINO_ROWS) {
      const code = tailoToEspeak(row.nan);
      const out = synthPhonemes(code, 'cmn');
      expect(out.duration, `${row.ch} (${row.nan} -> ${code})`).toBeGreaterThan(0.05);
      expect(out.samples, `${row.ch} (${row.nan})`).toBeGreaterThan(0);
      expect(out.ipa.length, `${row.ch} (${row.nan}) IPA`).toBeGreaterThan(0);
    }
  });

  it('synthesizes every SINO_ROWS Cantonese Jyutping entry via yue', () => {
    for (const row of SINO_ROWS) {
      const code = jyutpingToEspeak(row.yue);
      const out = synthPhonemes(code, 'yue');
      expect(out.duration, `${row.ch} (${row.yue} -> ${code})`).toBeGreaterThan(0.05);
      expect(out.samples, `${row.ch} (${row.yue})`).toBeGreaterThan(0);
      expect(out.ipa.length, `${row.ch} (${row.yue}) IPA`).toBeGreaterThan(0);
    }
  });

  it('synthesizes all MULTI_READINGS and ON_ROWS Middle Chinese entries', () => {
    for (const m of MULTI_READINGS) {
      for (const [, mc] of m.readings) {
        const out = synthPhonemes(baxterToEspeak(mc), 'cmn');
        expect(out.duration, `${m.ch} (${mc})`).toBeGreaterThan(0.05);
        expect(out.samples).toBeGreaterThan(0);
      }
    }
    for (const row of ON_ROWS) {
      const out = synthPhonemes(baxterToEspeak(row.mc), 'cmn');
      expect(out.duration, `${row.ch} (${row.mc})`).toBeGreaterThan(0.05);
      expect(out.samples).toBeGreaterThan(0);
    }
  });
});

describe('Middle Chinese pre-rendered neural audio', () => {
  it('maps every MC reading to a unique lowercase slug and has complete manifest coverage', () => {
    const seen = new Map<string, string>();
    const allMc: string[] = [
      ...SINO_ROWS.map((r) => r.mc),
      ...MULTI_READINGS.flatMap((m) => m.readings.map(([, mc]) => mc)),
      ...ON_ROWS.map((r) => r.mc),
    ];

    for (const mc of allMc) {
      const slug = mcAudioSlug(mc);
      expect(slug).toMatch(/^[a-z0-9_]+$/);
      if (seen.has(mc)) {
        expect(slug).toBe(seen.get(mc));
      } else {
        expect([...seen.values()]).not.toContain(slug);
        seen.set(mc, slug);
      }
      expect(hasMcAudio(mc), `${mc} (${slug}) in MC_AUDIO_SLUGS`).toBe(true);
      expect(mcAudioUrl(mc)).toContain(`/audio/mc/${slug}.mp3`);
    }

    expect(MC_AUDIO_SLUGS.size).toBe(60);
    expect(hasMcAudio('unlisted_reading')).toBe(false);
    expect(mcAudioUrl('unlisted_reading')).toBeNull();
  });

  it('has a valid MP3 file under public/audio/mc for every manifest slug', () => {
    const audioDir = path.resolve(process.cwd(), 'public/audio/mc');
    for (const slug of MC_AUDIO_SLUGS) {
      const filePath = path.join(audioDir, `${slug}.mp3`);
      expect(fs.existsSync(filePath), `missing ${filePath}`).toBe(true);
      expect(fs.statSync(filePath).size, `${slug}.mp3 too small`).toBeGreaterThan(1024);
    }
  });
});
