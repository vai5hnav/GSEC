import { AudioLines, Loader2, Mic, MicOff, Send, Volume2 } from 'lucide-react';

export default function VoicePanel({
  strings,
  voiceState, // 'idle' | 'listening' | 'processing' | 'speaking'
  speechSupported,
  speechError,
  transcript,
  onTranscriptChange,
  onToggleMic,
  onSend,
  onSpeakLast,
  lastSpokenText,
}) {
  const isListening = voiceState === 'listening';
  const isProcessing = voiceState === 'processing';
  const isSpeaking = voiceState === 'speaking';

  const statusLabel = isListening
    ? strings.listening
    : isProcessing
      ? strings.processing
      : isSpeaking
        ? strings.speaking
        : strings.tapToSpeak;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (transcript.trim() && !isProcessing) {
      onSend(transcript.trim());
    }
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
      <div className="flex flex-col items-center text-center gap-2">
        <button
          type="button"
          onClick={onToggleMic}
          disabled={!speechSupported || isProcessing}
          aria-label={statusLabel}
          className={`relative w-16 h-16 rounded-full flex items-center justify-center text-white shadow-md transition focus:outline-none focus:ring-4 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
            isListening
              ? 'bg-rose-600 hover:bg-rose-700 focus:ring-rose-200'
              : isSpeaking
                ? 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-200'
                : 'bg-emerald-700 hover:bg-emerald-800 focus:ring-emerald-200'
          }`}
        >
          {isListening && (
            <span className="absolute inset-0 rounded-full bg-rose-500 animate-ping opacity-30" />
          )}
          {isProcessing ? (
            <Loader2 className="w-8 h-8 animate-spin" />
          ) : isSpeaking ? (
            <AudioLines className="w-8 h-8 animate-pulse" />
          ) : !speechSupported ? (
            <MicOff className="w-8 h-8" />
          ) : (
            <Mic className="w-8 h-8" />
          )}
        </button>

        <div className="text-sm font-semibold text-slate-800">
          {isListening ? `${strings.listening} (${strings.stop})` : statusLabel}
        </div>

        <button
          type="button"
          onClick={onSpeakLast}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
        >
          <Volume2 className="w-4 h-4 text-emerald-700" />
          <span>{lastSpokenText ? strings.repeat : strings.listen}</span>
        </button>
      </div>

      {!speechSupported && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-sm text-amber-900">
          {strings.noSpeechSupport}
        </div>
      )}

      {speechError && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-900">
          {speechError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <label htmlFor="transcript-input" className="sr-only">
          {strings.transcriptPlaceholder}
        </label>
        <textarea
          id="transcript-input"
          rows={2}
          value={transcript}
          onChange={(e) => onTranscriptChange(e.target.value)}
          placeholder={strings.transcriptPlaceholder}
          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm sm:text-base text-slate-900 placeholder:text-slate-500 focus:bg-white focus:border-emerald-600 focus:outline-none"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!transcript.trim() || isProcessing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{strings.send}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
