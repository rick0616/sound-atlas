/** The German voice that can be downloaded: what it is, and the buttons to get it and to remove it. */
import { useState } from 'react';
import { getOrResumeAudioContext } from '../core/audioContext';
import { canPiper, DOWNLOAD_MB, downloadPiper, removePiper, usePiper } from '../core/piper/voice';
import { getVoiceName, PIPER, prepareSpeech, setVoiceName, speak } from '../core/tts';

const SAMPLE = 'Guten Tag, wie geht es Ihnen?';
const NO_KEY = 'sound-atlas:piper-offer';

/** Downloads the voice when it is not here, makes it the one that reads, and lets it say something. */
export async function choosePiper(lang: string, sample = SAMPLE) {
  // Now, in the tap: the download ends long after it.
  getOrResumeAudioContext();
  if (!(await downloadPiper())) return;
  setVoiceName(lang, PIPER);
  prepareSpeech(lang);
  speak(sample, lang);
}

async function remove(lang: string) {
  if (getVoiceName(lang) === PIPER) setVoiceName(lang, null);
  await removePiper();
}

/** `always`: also when it is here already or was declined, for the page that explains it. */
export function PiperOffer({ lang = 'de-DE', always }: { lang?: string; always?: boolean }) {
  const piper = usePiper();
  const [declined, setDeclined] = useState(() => localStorage.getItem(NO_KEY) === 'no');
  if (!canPiper()) return always ? <p className="muted">這個瀏覽器不能用這個語音。</p> : null;
  if (!always && (piper.is === 'ready' || (declined && piper.is === 'none'))) return null;
  if (piper.is === 'ready') {
    return (
      <p className="voice-offer">
        <span>✓ Thorsten 已經在這個裝置上，在頁首的語音選單切換。</span>
        <button type="button" className="link-btn" onClick={() => void remove(lang)}>移除（空出約 80 MB）</button>
      </p>
    );
  }
  if (piper.is === 'loading') {
    return (
      <p className="voice-offer" role="status">
        <span>正在下載 Thorsten… {piper.percent}%</span>
        <progress max={100} value={piper.percent} aria-label="下載進度" />
      </p>
    );
  }
  return (
    <p className="voice-offer">
      <span>{piper.is === 'failed' ? '沒有下載成功，請確認網路後再試一次。' : `整句可以改用德文 AI 語音 Thorsten 來唸。要下載約 ${DOWNLOAD_MB} MB，只下載一次，之後沒有網路也能用。`}</span>
      <button type="button" className="btn" onClick={() => void choosePiper(lang)}>{piper.is === 'failed' ? '再試一次' : '下載'}</button>
      {always ? null : <button type="button" className="link-btn" onClick={() => { localStorage.setItem(NO_KEY, 'no'); setDeclined(true); }}>不用了</button>}
    </p>
  );
}
