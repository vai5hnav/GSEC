import { CheckSquare, ExternalLink, Volume2, X } from 'lucide-react';

export default function GuidanceModal({ scheme, strings, onClose, onSpeakSteps }) {
  if (!scheme) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guidance-modal-title"
    >
      <div className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl max-h-[90vh] overflow-y-auto p-5 space-y-4 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wide text-emerald-700">
              {strings.howToApply}
            </span>
            <h2 id="guidance-modal-title" className="text-lg font-bold text-slate-900 mt-0.5">
              {scheme.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSpeakSteps(scheme)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold hover:bg-emerald-100 cursor-pointer"
        >
          <Volume2 className="w-4 h-4" />
          <span>Read Steps Aloud / {strings.repeat}</span>
        </button>

        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-800">Step-by-Step Instructions</h3>
          <ol className="space-y-2.5">
            {scheme.applicationSteps?.map((step, index) => (
              <li key={step} className="flex items-start gap-3 text-sm text-slate-800">
                <span className="w-6 h-6 rounded-full bg-emerald-700 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {index + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {scheme.requiredDocuments?.length > 0 && (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <CheckSquare className="w-4 h-4 text-emerald-700" />
              <span>Document Checklist</span>
            </h3>
            <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
              {scheme.requiredDocuments.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
          <a
            href={scheme.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
          >
            <span>Open Official Portal</span>
            <ExternalLink className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-100 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
