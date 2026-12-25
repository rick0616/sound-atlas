/** The voices that can be downloaded, by language: Piper models (https://github.com/OHF-Voice/piper1-gpl), each one speaker. */
import type { Shelf } from './sound';

/** Of all the voices. */
export const SAMPLE_RATE = 22050;

export interface PiperVoice {
  name: string;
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

export type PiperLang = 'de' | 'ko';

export const VOICES: Record<PiperLang, PiperVoice> = {
  de: {
    name: 'Thorsten',
    url: from('de/de_DE/thorsten/medium/de_DE-thorsten-medium.onnx'),
    bytes: 63_221_984,
    sha256: 'fd270eb3d1ebf91d763f8a0f949b1b1bebdfefaea18c3aaf8577dd34536e064f',
    sample: 'Guten Tag, wie geht es Ihnen?',
    reads: (text) => /\s/.test(text.trim()) || text.length >= 8,
    // Between 1 and 4 kHz he has some 10 dB less than a speaker in a studio.
    shelves: [{ side: 'low', hz: 300, db: -3 }, { side: 'high', hz: 1300, db: 5 }],
  },
  ko: {
    name: 'KSS',
    url: from('ko/ko_KR/kss/medium/ko_KR-kss-medium.onnx'),
    bytes: 63_221_984,
    sha256: '4c734a734ae97d708ef94f147ad920d92b625a8a195b2c045ab3064c29ee0281',
    sample: '안녕하세요. 만나서 반갑습니다.',
    reads: (text) => !/[ㄱ-ㅣ]/.test(text) && (text.match(/[가-힣]/g)?.length ?? 0) >= 2,
  },
};

export const piperLang = (lang: string): PiperLang | undefined => {
  const code = lang.trim().toLowerCase().split(/[-_]/)[0];
  return code in VOICES ? (code as PiperLang) : undefined;
};
