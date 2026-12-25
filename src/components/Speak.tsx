import { useMaking } from '../core/piper/voice';
import { useRecordings } from '../core/recordings';
import { speak, ttsAvailable } from '../core/tts';

/** `name`: what a screen reader says instead of the text, where the text is the answer to a question. */
export function SpeakButton({ text, lang, label, name }: { text: string; lang: string; label?: string; name?: string }) {
  const making = useMaking(text);
  if (!ttsAvailable()) return null;
  return (
    <button
      type="button"
      className="speak"
      title="播放發音"
      aria-label={name ?? `播放 ${text}`}
      aria-busy={making}
      onClick={(e) => {
        e.stopPropagation();
        speak(text, lang);
      }}
    >
      {making ? '⏳' : '🔊'}{label ? <span>{label}</span> : null}
    </button>
  );
}

/** Says that a word is played from a recording, with the page that names who made it and the licence. */
export function RecordingCredit({ text, lang }: { text: string; lang: string }) {
  const last = useRecordings(text, lang)?.at(-1);
  return last ? <a className="recording" href={last.page} target="_blank" rel="noreferrer noopener" title={`${last.by}：錄音的人與授權`}>真人錄音 ↗</a> : null;
}
