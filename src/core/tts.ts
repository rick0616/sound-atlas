/**
 * Says a text: a German word with a recording by a person is played (recordings.ts), anything else
 * is read by the voice chosen in the header: one of the browser's Web Speech API (free, offline on
 * macOS/iOS), or for German and Korean the one that can be downloaded (piper/).
 */
import { canPiper, piperState, speakPiper, stopPiper, warmPiper } from './piper/voice';
import { piperLang, VOICES } from './piper/voices';
import { loadRecordings, playRecordings, recordingsFor, stopRecording } from './recordings';

let cachedVoices: SpeechSynthesisVoice[] = [];
const listeners = new Set<() => void>();

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const v = window.speechSynthesis.getVoices();
  if (v.length) cachedVoices = v;
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.addEventListener('voiceschanged', () => {
    loadVoices();
    listeners.forEach((fn) => fn());
  });
}

/** Re-render hook for UIs that list voices (Chrome loads them asynchronously). */
export function onVoicesChanged(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function ttsAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function normLang(lang: string): string {
  return lang.trim().toLowerCase().replace(/_/g, '-');
}

const YUE_LANG = /^(?:zh-(?:hant-)?hk|yue|zh-yue)(?:-|$)/;
const YUE_NAME = /cantonese|sin-?ji|hiugaai|hiumaan|wanlung|tracy|danny|香港|粵語|廣東話/i;
const NAN_LANG = /^(?:nan|zh-min-nan)(?:-|$)/;
const NAN_NAME = /hokkien|taiwanese|taigi|min-?nan|台語|臺語|閩南/i;
const MANDARIN_LANG = /^(?:zh-(?:tw|cn|sg|hans|hant)|cmn)(?:-|$)/;
const MANDARIN_NAME = /mandarin|putonghua|國語|普通話|華語/i;

function isCantoneseVoice(v: SpeechSynthesisVoice): boolean {
  const vl = normLang(v.lang);
  if (YUE_LANG.test(vl)) return true;
  if (NAN_LANG.test(vl) || MANDARIN_LANG.test(vl) || MANDARIN_NAME.test(v.name)) return false;
  return vl.startsWith('zh') && YUE_NAME.test(v.name);
}

function isHokkienVoice(v: SpeechSynthesisVoice): boolean {
  const vl = normLang(v.lang);
  if (NAN_LANG.test(vl)) return true;
  if (YUE_LANG.test(vl) || MANDARIN_LANG.test(vl) || MANDARIN_NAME.test(v.name)) return false;
  return vl.startsWith('zh') && NAN_NAME.test(v.name);
}

export function voicesFor(lang: string): SpeechSynthesisVoice[] {
  const norm = normLang(lang);
  const all = loadVoices();
  if (YUE_LANG.test(norm)) {
    return all.filter(isCantoneseVoice);
  }
  if (NAN_LANG.test(norm)) {
    return all.filter(isHokkienVoice);
  }
  if (norm === 'zh' || norm.startsWith('zh-') || norm === 'cmn' || norm.startsWith('cmn-')) {
    return all.filter((v) => {
      const vl = normLang(v.lang);
      if (!(vl === 'zh' || vl.startsWith('zh-') || vl === 'cmn' || vl.startsWith('cmn-'))) return false;
      return !isCantoneseVoice(v) && !isHokkienVoice(v);
    });
  }
  const prefix = norm.split('-')[0];
  return all.filter((v) => normLang(v.lang).split('-')[0] === prefix);
}

export function hasVoiceFor(lang: string): boolean {
  return voicesFor(lang).length > 0;
}

/**
 * macOS ships "Eloquence" voices (Eddy, Grandpa, Rocko…) and novelty voices for
 * every language. They are robotic and often very low-pitched, and because they
 * sort first alphabetically a naive `voices[0]` lands on them.
 */
const BAD_VOICE =
  /\b(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|deranged|hysterical|pipe organ)\b/i;

/** Higher = more natural. Negative = only if nothing else exists. */
function score(v: SpeechSynthesisVoice, lang: string): number {
  const n = v.name;
  if (BAD_VOICE.test(n)) return -100;
  let s = 0;
  const vl = normLang(v.lang);
  const target = normLang(lang);
  if (vl === target) s += 25;
  else if (vl.startsWith(`${target}-`) || target.startsWith(`${vl}-`)) s += 10;
  if (/online \(natural\)|neural/i.test(n)) s += 60; // Edge: Microsoft SunHi Online (Natural)
  if (/premium/i.test(n)) s += 50; // macOS downloaded high-quality voices
  if (/enhanced|siri/i.test(n)) s += 40;
  if (/google/i.test(n)) s += 35; // Chrome: Google 한국의
  // Good built-in system voices.
  if (
    /yuna|suhyun|sora|minsu|jian|heami|sunhi|injoon|hyunsu|kyoko|otoya|nanami|keita|haruka|ayumi|ichiro|sin-?ji|hiugaai|hiumaan|wanlung|mei-?jia|hsiaochen|hsiaoyu|yunjhe/i.test(
      n,
    )
  ) {
    s += 20;
  }
  if (v.default) s += 3;
  return s;
}

function rankedVoices(lang: string): SpeechSynthesisVoice[] {
  return voicesFor(lang)
    .map((v) => ({ v, s: score(v, lang) }))
    .sort((a, b) => b.s - a.s)
    .map((x) => x.v);
}

/** Voices for a language, best first, with junk voices removed when possible. */
export function listVoices(lang: string): SpeechSynthesisVoice[] {
  const ranked = rankedVoices(lang);
  const good = ranked.filter((v) => !BAD_VOICE.test(v.name));
  return good.length ? good : ranked;
}

const VOICE_KEY = (lang: string) => {
  const norm = normLang(lang);
  return `sound-atlas:voice:${norm.startsWith('zh') ? norm : norm.split('-')[0]}`;
};

export function getVoiceName(lang: string): string | null {
  return localStorage.getItem(VOICE_KEY(lang));
}

export function setVoiceName(lang: string, name: string | null): void {
  if (name) localStorage.setItem(VOICE_KEY(lang), name);
  else localStorage.removeItem(VOICE_KEY(lang));
  listeners.forEach((fn) => fn());
}

/** The name the downloaded voice is chosen by; no voice of a browser is called this. */
export const PIPER = 'piper';
/** The language of the downloaded voice where it is the one that reads. */
function piperFor(lang: string) {
  const code = piperLang(lang);
  return code && getVoiceName(lang) === PIPER && piperState(code).is === 'ready' && canPiper() ? code : undefined;
}
export const usesPiper = (lang: string) => !!piperFor(lang);

/** Before the first tap: loads what is needed to say a word or sentence at once. */
export function prepareSpeech(lang: string): void {
  void loadRecordings(lang);
  const code = piperFor(lang);
  if (code) warmPiper(code);
}

/** Without a network, a voice that is not on the device says nothing. */
const speaks = (v: SpeechSynthesisVoice) => v.localService || typeof navigator === 'undefined' || navigator.onLine !== false;

export function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  const chosen = getVoiceName(lang);
  const all = voicesFor(lang).filter(speaks);
  if (chosen) {
    const v = all.find((x) => x.name === chosen);
    if (v) return v;
  }
  const list = listVoices(lang);
  return list.find(speaks) ?? list[0];
}

const RATE_KEY = 'sound-atlas:rate';

export function getRate(): number {
  const r = Number(localStorage.getItem(RATE_KEY));
  return r >= 0.3 && r <= 1.5 ? r : 0.9;
}

export function setRate(r: number): void {
  localStorage.setItem(RATE_KEY, String(r));
}

export function stopSpeaking(): void {
  stopRecording();
  stopPiper();
  if (!ttsAvailable()) return;
  window.speechSynthesis.cancel();
}

/** The recordings to play for a text; none without a network, which they need. */
const recorded = (text: string, lang: string) => (typeof navigator !== 'undefined' && navigator.onLine === false ? undefined : recordingsFor(text, lang));

export function speak(text: string, lang: string): void {
  stopSpeaking();
  // For the next time, on a page that has not asked for them (the notebook).
  void loadRecordings(lang);
  const recordings = recorded(text, lang);
  // 0.9 is the speed the slider starts at: a person at their own pace.
  if (recordings) playRecordings(recordings, getRate() / 0.9, () => readOut(text, lang));
  else readOut(text, lang);
}

function readOut(text: string, lang: string): void {
  const code = piperFor(lang);
  if (code && (VOICES[code].reads(text) || !hasVoiceFor(lang))) speakPiper(code, text, getRate() / 0.9, () => readAloud(text, lang));
  else readAloud(text, lang);
}

function readAloud(text: string, lang: string): void {
  if (!ttsAvailable()) return;
  const synth = window.speechSynthesis;
  // über|setzen, über+setzen: morpheme marks typed into a lookup are not read out.
  const u = new SpeechSynthesisUtterance(text.replace(/(?<=\p{L})[+|](?=\p{L})/gu, ''));
  u.lang = lang;
  u.rate = getRate();
  u.pitch = 1;
  u.volume = 1;
  const voice = pickVoice(lang);
  if (voice) {
    u.voice = voice;
    u.lang = voice.lang;
  }
  synth.speak(u);
}

export function speakIfVoice(text: string, lang: string): boolean {
  if (!recorded(text, lang) && !usesPiper(lang) && !hasVoiceFor(lang)) return false;
  speak(text, lang);
  return true;
}
