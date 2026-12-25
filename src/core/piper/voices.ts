/** The voices that can be downloaded: Piper models (https://github.com/OHF-Voice/piper1-gpl), each one speaker. */
import type { Shelf } from './sound';

/** Of all the voices. */
export const SAMPLE_RATE = 22050;

export type PiperLang = 'de' | 'ko';
export type PiperId = 'thorsten' | 'kerstin' | 'kss';

export interface PiperVoice {
  lang: PiperLang;
  name: string;
  who: '男聲' | '女聲';
  /** What it is chosen by among the voices of its language (no voice of a browser is called this). Stored: never to be changed. */
  choice: string;
  /** Where it is noted that it is on this device. Never to be changed either. */
  key: string;
  url: string;
  bytes: number;
  sha256: string;
  /** What it says when it is chosen. */
  sample: string;
  /** It learned from sentences, and a short word alone may come out worse than from the browser: what it is given. */
  reads: (text: string) => boolean;
  /** Makes a dull voice clearer. */
  shelves?: Shelf[];
}

const from = (path: string) => `https://huggingface.co/rhasspy/piper-voices/resolve/6f75de497640247e030d7607ac2a5fe335b6f8e9/${path}`;

// The two German ones were each given 56 short words: speech recognition missed 17 of Thorsten's and 27 of Kerstin's.
const sentencesAndLongWords = (text: string) => /\s/.test(text.trim()) || text.length >= 8;

/** The first of a language is the one that is offered. */
export const VOICES: Record<PiperId, PiperVoice> = {
  thorsten: {
    lang: 'de',
    name: 'Thorsten',
    who: '男聲',
    choice: 'piper',
    key: 'sound-atlas:piper',
    url: from('de/de_DE/thorsten/medium/de_DE-thorsten-medium.onnx'),
    bytes: 63_221_984,
    sha256: 'fd270eb3d1ebf91d763f8a0f949b1b1bebdfefaea18c3aaf8577dd34536e064f',
    sample: 'Guten Tag, wie geht es Ihnen?',
    reads: sentencesAndLongWords,
    // Between 1 and 4 kHz he has some 10 dB less than a speaker in a studio.
    shelves: [{ side: 'low', hz: 300, db: -3 }, { side: 'high', hz: 1300, db: 5 }],
  },
  kerstin: {
    lang: 'de',
    name: 'Kerstin',
    who: '女聲',
    choice: 'piper:kerstin',
    key: 'sound-atlas:piper:kerstin',
    url: from('de/de_DE/kerstin/medium/de_DE-kerstin-medium.onnx'),
    bytes: 63_221_984,
    sha256: 'c56d70475fb99248a20e60dafbcd107475e60d7e01deec18ba65201d288d015d',
    sample: 'Guten Tag, wie geht es Ihnen?',
    reads: sentencesAndLongWords,
  },
  kss: {
    lang: 'ko',
    name: 'KSS',
    who: '女聲',
    choice: 'piper',
    key: 'sound-atlas:piper:ko',
    url: from('ko/ko_KR/kss/medium/ko_KR-kss-medium.onnx'),
    bytes: 63_221_984,
    sha256: '4c734a734ae97d708ef94f147ad920d92b625a8a195b2c045ab3064c29ee0281',
    sample: '안녕하세요. 만나서 반갑습니다.',
    reads: (text) => !/[ㄱ-ㅣ]/.test(text) && (text.match(/[가-힣]/g)?.length ?? 0) >= 2,
  },
};

export const PIPERS = Object.keys(VOICES) as PiperId[];

/** Those of a language (de, de-DE). */
export function pipersOf(lang: string): PiperId[] {
  const code = lang.trim().toLowerCase().split(/[-_]/)[0];
  return PIPERS.filter((id) => VOICES[id].lang === code);
}
