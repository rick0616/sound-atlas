/** Thin wrapper over the browser's Web Speech API (free, offline on macOS/iOS). */

let cachedVoices: SpeechSynthesisVoice[] = [];

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const v = window.speechSynthesis.getVoices();
  if (v.length) cachedVoices = v;
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export function ttsAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function hasVoiceFor(lang: string): boolean {
  const prefix = lang.split('-')[0];
  return loadVoices().some((v) => v.lang.toLowerCase().startsWith(prefix));
}

const RATE_KEY = 'sound-atlas:rate';

export function getRate(): number {
  const r = Number(localStorage.getItem(RATE_KEY));
  return r >= 0.3 && r <= 1.5 ? r : 0.85;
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
  const prefix = lang.split('-')[0];
  const voices = loadVoices().filter((v) => v.lang.toLowerCase().startsWith(prefix));
  // Prefer higher-quality voices when the OS ships several.
  const voice =
    voices.find((v) => /premium|enhanced|natural|google/i.test(v.name)) ?? voices[0];
  if (voice) u.voice = voice;
  synth.speak(u);
}
