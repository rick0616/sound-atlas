/** The voices that can be downloaded: what they are, and the buttons to get one and to remove it. */
import { useState } from 'react';
import { getOrResumeAudioContext } from '../core/audioContext';
import { canPiper, DOWNLOAD_MB, downloadPiper, removePiper, usePiper } from '../core/piper/voice';
import { VOICES, type PiperLang } from '../core/piper/voices';
import { getVoiceName, PIPER, prepareSpeech, setVoiceName, speak } from '../core/tts';

const NAMES: Record<PiperLang, string> = { de: '德文', ko: '韓文' };
const NO_KEY = 'sound-atlas:piper-offer';

/** Downloads the voice when it is not here, makes it the one that reads, and lets it say something. */
export async function choosePiper(lang: PiperLang) {
  // Now, in the tap: the download ends long after it.
  getOrResumeAudioContext();
  if (!(await downloadPiper(lang))) return;
  setVoiceName(lang, PIPER);
  prepareSpeech(lang);
  speak(VOICES[lang].sample, lang);
}

async function remove(lang: PiperLang) {
  if (getVoiceName(lang) === PIPER) setVoiceName(lang, null);
  await removePiper(lang);
}

/** `always`: also when it is here already or was declined, for the page that explains it. */
export function PiperOffer({ lang, always }: { lang: PiperLang; always?: boolean }) {
  const piper = usePiper(lang);
  const { name } = VOICES[lang];
  const [declined, setDeclined] = useState(() => localStorage.getItem(NO_KEY) === 'no');
  if (!canPiper()) return always ? <p className="muted">這個瀏覽器不能用這個語音。</p> : null;
  if (!always && (piper.is === 'ready' || (declined && piper.is === 'none'))) return null;
  if (piper.is === 'ready') {
    return (
      <p className="voice-offer">
        <span>✓ {NAMES[lang]}語音 {name} 已經在這個裝置上，在頁首的語音選單切換。</span>
        <button type="button" className="link-btn" onClick={() => void remove(lang)}>移除</button>
      </p>
    );
  }
  if (piper.is === 'loading') {
    return (
      <p className="voice-offer" role="status">
        <span>正在下載 {name}… {piper.percent}%</span>
        <progress max={100} value={piper.percent} aria-label="下載進度" />
      </p>
    );
  }
  return (
    <p className="voice-offer">
      <span>{piper.is === 'failed' ? '沒有下載成功，請確認網路後再試一次。' : `${NAMES[lang]}可以改用 AI 語音 ${name} 來唸。要下載約 ${DOWNLOAD_MB} MB，只下載一次，之後沒有網路也能用。`}</span>
      <button type="button" className="btn" onClick={() => void choosePiper(lang)}>{piper.is === 'failed' ? '再試一次' : '下載'}</button>
      {always ? null : <button type="button" className="link-btn" onClick={() => { localStorage.setItem(NO_KEY, 'no'); setDeclined(true); }}>不用了</button>}
    </p>
  );
}
