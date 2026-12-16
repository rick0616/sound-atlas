/** Thin wrapper over the browser's Web Speech API (free, offline on macOS/iOS). */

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

function voicesFor(lang: string): SpeechSynthesisVoice[] {
  const prefix = lang.split('-')[0].toLowerCase();
  return loadVoices().filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(prefix));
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
  if (v.lang.toLowerCase().replace('_', '-') === lang.toLowerCase()) s += 5;
  if (/online \(natural\)|neural/i.test(n)) s += 60; // Edge: Microsoft SunHi Online (Natural)
  if (/premium/i.test(n)) s += 50; // macOS downloaded high-quality voices
  if (/enhanced|siri/i.test(n)) s += 40;
  if (/google/i.test(n)) s += 35; // Chrome: Google 한국의
  // Good built-in system voices.
  if (/yuna|suhyun|sora|minsu|jian|heami|sunhi|injoon|hyunsu|kyoko|otoya|nanami|keita|haruka|ayumi|ichiro/i.test(n)) s += 20;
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

const VOICE_KEY = (lang: string) => `sound-atlas:voice:${lang.split('-')[0]}`;

export function getVoiceName(lang: string): string | null {
  return localStorage.getItem(VOICE_KEY(lang));
}

export function setVoiceName(lang: string, name: string | null): void {
  if (name) localStorage.setItem(VOICE_KEY(lang), name);
  else localStorage.removeItem(VOICE_KEY(lang));
}

export function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  const chosen = getVoiceName(lang);
  const all = voicesFor(lang);
  if (chosen) {
    const v = all.find((x) => x.name === chosen);
    if (v) return v;
  }
  return listVoices(lang)[0];
}

const RATE_KEY = 'sound-atlas:rate';

export function getRate(): number {
  const r = Number(localStorage.getItem(RATE_KEY));
  return r >= 0.3 && r <= 1.5 ? r : 0.9;
}

export function setRate(r: number): void {
  localStorage.setItem(RATE_KEY, String(r));
}

export function speak(text: string, lang: string): void {
  if (!ttsAvailable()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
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
