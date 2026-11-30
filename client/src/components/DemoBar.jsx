import { FlaskConical, Play } from 'lucide-react';

export default function DemoBar({ scenarios, language = 'en', activeDemoTitle, onSelectDemo, isProcessing }) {
  if (!scenarios || scenarios.length === 0) return null;

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-800">
          <FlaskConical className="w-4 h-4 text-emerald-700" />
          <span>Quick Demo Scenarios (Synthetic Profiles)</span>
        </div>
        {activeDemoTitle && (
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
            Active Demo: {activeDemoTitle}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
        {scenarios.map((scenario) => {
          const localizedMessage = scenario.messages?.[language] || scenario.message;
          return (
            <button
              key={scenario.id}
              type="button"
              disabled={isProcessing}
              onClick={() => onSelectDemo(scenario)}
              className="flex items-center justify-between gap-2 text-left px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 transition disabled:opacity-50 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900">{scenario.title}</div>
                <div className="text-xs text-slate-600 truncate">{localizedMessage}</div>
              </div>
              <Play className="w-4 h-4 text-emerald-700 shrink-0" />
            </button>
          );
        })}
      </div>
    </section>
  );
}
