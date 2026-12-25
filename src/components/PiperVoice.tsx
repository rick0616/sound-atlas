/** The voices that can be downloaded: what they are, and the buttons to get one and to remove it. */
import { useState } from 'react';
import { getOrResumeAudioContext } from '../core/audioContext';
import { canPiper, DOWNLOAD_MB, downloadPiper, removePiper, usePipers } from '../core/piper/voice';
import { PIPERS, pipersOf, VOICES, type PiperId, type PiperLang } from '../core/piper/voices';
import { getVoiceName, prepareSpeech, setVoiceName, speak } from '../core/tts';

const NAMES: Record<PiperLang, string> = { de: '德文', ko: '韓文' };
const NO_KEY = 'sound-atlas:piper-offer';

/** Downloads the voice when it is not here, makes it the one that reads, and lets it say something. */
export async function choosePiper(id: PiperId) {
  // Now, in the tap: the download ends long after it.
  getOrResumeAudioContext();
  if (!(await downloadPiper(id))) return;
  const { lang, choice, sample } = VOICES[id];
  setVoiceName(lang, choice);
  prepareSpeech(lang);
  speak(sample, lang);
}

async function remove(id: PiperId) {
  const { lang, choice } = VOICES[id];
  if (getVoiceName(lang) === choice) setVoiceName(lang, null);
  await removePiper(id);
}

function Voice({ id, onDecline }: { id: PiperId; onDecline?: () => void }) {
  const piper = usePipers()[id];
  const { name, who, lang } = VOICES[id];
  if (piper.is === 'ready') {
    return (
      <p className="voice-offer">
        <span>✓ {NAMES[lang]}語音 {name}（{who}）已經在這個裝置上，在頁首的語音選單切換。</span>
        <button type="button" className="link-btn" onClick={() => void remove(id)}>移除</button>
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
      <span>{piper.is === 'failed' ? `${name} 沒有下載成功，請確認網路後再試一次。` : `${NAMES[lang]}可以改用 AI 語音 ${name}（${who}）來唸。要下載約 ${DOWNLOAD_MB} MB，只下載一次，之後沒有網路也能用。`}</span>
      <button type="button" className="btn" onClick={() => void choosePiper(id)}>{piper.is === 'failed' ? '再試一次' : '下載'}</button>
      {onDecline ? <button type="button" className="link-btn" onClick={onDecline}>不用了</button> : null}
    </p>
  );
}

/** For a page with sentences: until a voice of the language is here, or the offer was declined. */
export function PiperOffer({ lang }: { lang: string }) {
  const pipers = usePipers();
  const [declined, setDeclined] = useState(() => localStorage.getItem(NO_KEY) === 'no');
  const ids = pipersOf(lang);
  if (!ids.length || !canPiper() || ids.some((id) => pipers[id].is === 'ready')) return null;
  const started = ids.find((id) => pipers[id].is !== 'none');
  if (declined && !started) return null;
  return <Voice id={started ?? ids[0]} onDecline={() => { localStorage.setItem(NO_KEY, 'no'); setDeclined(true); }} />;
}

/** All of them, for the page that explains them. */
export function PiperVoices() {
  if (!canPiper()) return <p className="muted">這個瀏覽器不能用這些語音。</p>;
  return <>{PIPERS.map((id) => <Voice key={id} id={id} />)}</>;
}
