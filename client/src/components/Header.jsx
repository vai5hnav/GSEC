import { Bookmark, Cpu, RotateCcw, ShieldAlert, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { LANGUAGES } from '../utils/i18n';

export default function Header({
  language,
  onSelectLanguage,
  strings,
  aiMode,
  savedCount,
  showSavedOnly,
  onToggleSavedOnly,
  muted,
  onToggleMute,
  onReset,
}) {
  return (
    <header className="bg-white border-b border-slate-200 shadow-xs sticky top-0 z-30">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-bold text-lg shrink-0">
              SC
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
                {strings.appTitle}
              </h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                    aiMode === 'gemini'
                      ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  {aiMode === 'gemini' ? (
                    <Sparkles className="w-3 h-3" />
                  ) : (
                    <Cpu className="w-3 h-3" />
                  )}
                  {aiMode === 'gemini' ? strings.aiEnhancedBadge : strings.localRulesBadge}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? strings.unmuteAudio : strings.muteAudio}
              title={muted ? strings.unmuteAudio : strings.muteAudio}
              className="inline-flex items-center justify-center p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onToggleSavedOnly}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                showSavedOnly
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span className="hidden sm:inline">{strings.savedSchemes}</span>
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-xs font-bold bg-slate-900/10">
                {savedCount}
              </span>
            </button>

            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">{strings.reset}</span>
            </button>
          </div>
        </div>

        {/* 5 large language pill buttons */}
        <div
          className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap"
          role="group"
          aria-label="Language selection"
        >
          {LANGUAGES.map((lang) => {
            const active = language === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onSelectLanguage(lang.code)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-sm font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                }`}
              >
                {lang.native}
              </button>
            );
          })}
        </div>

        {/* Trust notice */}
        <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-950">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <p>{strings.trustNotice}</p>
        </div>
      </div>
    </header>
  );
}
