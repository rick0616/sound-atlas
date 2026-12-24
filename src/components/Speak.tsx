import { speak, ttsAvailable } from '../core/tts';

/** `name`: what a screen reader says instead of the text, where the text is the answer to a question. */
export function SpeakButton({ text, lang, label, name }: { text: string; lang: string; label?: string; name?: string }) {
  if (!ttsAvailable()) return null;
  return (
    <button
      type="button"
      className="speak"
      title="播放發音（瀏覽器語音）"
      aria-label={name ?? `播放 ${text}`}
      onClick={(e) => {
        e.stopPropagation();
        speak(text, lang);
      }}
    >
      🔊{label ? <span>{label}</span> : null}
    </button>
  );
}
