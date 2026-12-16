import { speak, ttsAvailable } from '../core/tts';

export function SpeakButton({ text, lang, label }: { text: string; lang: string; label?: string }) {
  if (!ttsAvailable()) return null;
  return (
    <button
      type="button"
      className="speak"
      title="播放發音（瀏覽器語音）"
      aria-label={`播放 ${text}`}
      onClick={(e) => {
        e.stopPropagation();
        speak(text, lang);
      }}
    >
      🔊{label ? <span>{label}</span> : null}
    </button>
  );
}
