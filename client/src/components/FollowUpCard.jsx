import { useState } from 'react';
import { HelpCircle, Mic, Send, SkipForward } from 'lucide-react';

export default function FollowUpCard({
  nextQuestion,
  strings,
  isProcessing,
  speechSupported,
  onAnswer,
  onSkip,
  onTriggerMic,
}) {
  const [answer, setAnswer] = useState('');

  if (!nextQuestion) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!answer.trim() || isProcessing) return;
    onAnswer(answer.trim());
    setAnswer('');
  };

  return (
    <section className="bg-emerald-50 rounded-2xl border-2 border-emerald-300 p-5 shadow-xs space-y-3">
      <div className="flex items-start gap-2.5">
        <HelpCircle className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" />
        <div>
          <h2 className="text-base sm:text-lg font-bold text-emerald-950">
            {nextQuestion.question}
          </h2>
          <p className="text-sm text-emerald-900 mt-1">{nextQuestion.reason}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1 flex gap-2">
          <input
            type="text"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Type your answer or tap mic..."
            className="flex-1 rounded-xl border border-emerald-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-emerald-700 focus:outline-none"
          />
          {speechSupported && (
            <button
              type="button"
              onClick={onTriggerMic}
              aria-label={strings.tapToSpeak}
              className="px-3.5 py-2.5 rounded-xl bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 cursor-pointer"
            >
              <Mic className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={!answer.trim() || isProcessing}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{strings.send}</span>
          </button>

          {nextQuestion.canSkip && (
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => onSkip(nextQuestion.field)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold text-sm cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
              <span>{strings.skipQuestion}</span>
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
