import type { Espeak } from '@spelling-creator/spellophone/browser';
import espeakWasmUrl from '@spelling-creator/spellophone/wasm/espeak-ng.wasm?url';
import { mcAudioUrl } from './mcAudio';
import { baxterToEspeak, jyutpingToEspeak, tailoToEspeak } from './phonetics';
import { getRate, hasVoiceFor, speak, speakIfVoice, stopSpeaking, ttsAvailable } from './tts';

export type AudioSource = 'tts' | 'neural' | 'moe' | 'espeak' | 'none';

export const MOE_TAIGI_AUDIO_BASE =
  'https://chhoetaigi.github.io/KipSutianDataMirror/public/20261019-0109/imtong/sutiau/';

let playSeq = 0;
let audioCtx: AudioContext | null = null;
let activeSource: AudioBufferSourceNode | null = null;
let activeAudio: HTMLAudioElement | null = null;

let espeakPromise: Promise<Espeak> | null = null;
let toFloat32Fn: ((samples: Int16Array) => Float32Array<ArrayBuffer>) | null = null;
const loadedLangs = new Map<string, Promise<void>>();

function getOrResumeAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx || audioCtx.state === 'closed') {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function stopAllAudio(): void {
  playSeq++;
  stopSpeaking();
  if (activeSource) {
    try {
      activeSource.stop();
      activeSource.disconnect();
    } catch {
      // already stopped
    }
    activeSource = null;
  }
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.src = '';
    } catch {
      // ignore cleanup errors
    }
    activeAudio = null;
  }
}

async function getEspeak(voiceLang: 'cmn' | 'yue'): Promise<Espeak> {
  if (!espeakPromise) {
    espeakPromise = (async () => {
      const { createEspeak, toFloat32 } = await import('@spelling-creator/spellophone/browser');
      toFloat32Fn = toFloat32;
      const dataUrl = new URL(`${import.meta.env.BASE_URL}espeak-ng-data/`, window.location.href).href;
      return createEspeak({
        dataUrl,
        wasmUrl: espeakWasmUrl,
        languages: ['en'],
      });
    })().catch((err) => {
      espeakPromise = null;
      throw err;
    });
  }

  const espeak = await espeakPromise;
  if (!espeak.loadedLanguages().includes(voiceLang)) {
    let p = loadedLangs.get(voiceLang);
    if (!p) {
      p = espeak.loadLanguages([voiceLang]).catch((err) => {
        loadedLangs.delete(voiceLang);
        throw err;
      });
      loadedLangs.set(voiceLang, p);
    }
    await p;
  }
  return espeak;
}

async function playEspeak(
  text: string,
  voiceLang: 'cmn' | 'yue',
  phonemes: boolean,
  seq: number,
): Promise<AudioSource> {
  try {
    const espeak = await getEspeak(voiceLang);
    if (seq !== playSeq) return 'none';

    const rate = Math.round(70 + getRate() * 85);
    const { samples, sampleRate } = espeak.synthesize(text, {
      voice: voiceLang,
      phonemes,
      rate,
    });
    if (seq !== playSeq || !samples.length || !toFloat32Fn) return 'none';

    const ctx = getOrResumeAudioContext();
    if (!ctx) return 'none';
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }
    if (seq !== playSeq) return 'none';

    const buffer = ctx.createBuffer(1, samples.length, sampleRate);
    buffer.copyToChannel(toFloat32Fn(samples), 0);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    activeSource = source;
    source.onended = () => {
      if (activeSource === source) activeSource = null;
    };
    source.start();
    return 'espeak';
  } catch (err) {
    console.warn('[sound-atlas] eSpeak synthesis failed:', err);
    return 'none';
  }
}

function playAudioUrl(
  url: string,
  seq: number,
  timeoutMs = 5000,
): Promise<'played' | 'cancelled' | 'failed'> {
  if (typeof Audio === 'undefined') return Promise.resolve('failed');

  return new Promise((resolve) => {
    const audio = new Audio(url);
    audio.preload = 'auto';
    audio.playbackRate = Math.min(1.5, Math.max(0.5, getRate() / 0.9));
    activeAudio = audio;

    let done = false;
    const finish = (outcome: 'played' | 'cancelled' | 'failed') => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      audio.onerror = null;
      if (outcome !== 'played') {
        audio.onended = null;
        if (activeAudio === audio) activeAudio = null;
      }
      resolve(outcome);
    };

    const timer = setTimeout(() => {
      try {
        audio.pause();
      } catch {
        // ignore
      }
      finish(seq !== playSeq ? 'cancelled' : 'failed');
    }, timeoutMs);

    audio.onerror = () => finish(seq !== playSeq ? 'cancelled' : 'failed');
    audio.onended = () => {
      if (activeAudio === audio) activeAudio = null;
    };

    audio
      .play()
      .then(() => {
        if (seq !== playSeq) {
          try {
            audio.pause();
          } catch {
            // ignore
          }
          finish('cancelled');
        } else {
          finish('played');
        }
      })
      .catch(() => finish(seq !== playSeq ? 'cancelled' : 'failed'));
  });
}

export async function speakMiddleChinese(baxter: string): Promise<AudioSource> {
  stopAllAudio();
  const seq = playSeq;
  getOrResumeAudioContext();

  const url = mcAudioUrl(baxter);
  if (url) {
    const res = await playAudioUrl(url, seq);
    if (res === 'played') return 'neural';
    if (res === 'cancelled') return 'none';
  }

  return playEspeak(baxterToEspeak(baxter), 'cmn', true, seq);
}

export async function speakTaiwanese(
  ch: string,
  tailo: string,
  moeAudioId?: string,
): Promise<AudioSource> {
  stopAllAudio();
  const seq = playSeq;
  getOrResumeAudioContext();

  if (speakIfVoice(ch, 'nan-TW')) return 'tts';

  if (moeAudioId) {
    const res = await playAudioUrl(
      `${MOE_TAIGI_AUDIO_BASE}${encodeURIComponent(moeAudioId)}.mp3`,
      seq,
    );
    if (res === 'played') return 'moe';
    if (res === 'cancelled') return 'none';
  }

  return playEspeak(tailoToEspeak(tailo), 'cmn', true, seq);
}

export async function speakCantonese(ch: string, jyutping: string): Promise<AudioSource> {
  stopAllAudio();
  const seq = playSeq;
  getOrResumeAudioContext();

  if (speakIfVoice(ch, 'zh-HK')) return 'tts';
  return playEspeak(jyutpingToEspeak(jyutping), 'yue', true, seq);
}

export async function speakMandarin(ch: string): Promise<AudioSource> {
  stopAllAudio();
  const seq = playSeq;
  getOrResumeAudioContext();

  if (speakIfVoice(ch, 'zh-TW')) return 'tts';
  return playEspeak(ch, 'cmn', false, seq);
}

export function speakJapaneseKana(kana: string): AudioSource {
  stopAllAudio();
  if (!ttsAvailable()) return 'none';
  speak(kana, 'ja-JP');
  return hasVoiceFor('ja-JP') ? 'tts' : 'none';
}
