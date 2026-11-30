import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Volume2,
} from 'lucide-react';

function SchemeCard({
  scheme,
  strings,
  isSaved,
  onToggleSave,
  onSpeakScheme,
  onOpenGuide,
}) {
  const isLikely = scheme.status === 'likely_eligible';

  return (
    <article className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {scheme.status && (
              <span
                className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
                  isLikely
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {isLikely ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5" />
                )}
                {isLikely ? 'Likely Eligible' : 'Needs Confirmation'}
              </span>
            )}
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
              {scheme.level}
            </span>
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                scheme.dataStatus === 'verified'
                  ? 'bg-blue-50 text-blue-800 border border-blue-200'
                  : 'bg-purple-50 text-purple-800 border border-purple-200'
              }`}
            >
              {scheme.dataStatus === 'verified' ? 'Verified' : 'Demo Data'} ·{' '}
              {scheme.lastVerifiedDate}
            </span>
          </div>

          <h3 className="text-lg font-bold text-slate-900">{scheme.name}</h3>
          <p className="text-xs font-medium text-slate-600">{scheme.department}</p>
        </div>
      </div>

      <p className="text-sm text-slate-800 leading-relaxed">{scheme.benefits}</p>

      {/* Why it matches */}
      {(scheme.matchedConditions?.length > 0 || scheme.missingConditions?.length > 0) && (
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wide text-slate-700">
            Why it matches
          </div>
          <ul className="space-y-1.5 text-sm">
            {scheme.matchedConditions?.map((c) => (
              <li key={c.label} className="flex items-start gap-2 text-emerald-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{c.label}</span>
              </li>
            ))}
            {scheme.missingConditions?.map((c) => (
              <li key={c.label} className="flex items-start gap-2 text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>Needs confirmation: {c.label}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Required Documents */}
      {scheme.requiredDocuments?.length > 0 && (
        <div>
          <div className="text-xs font-bold uppercase tracking-wide text-slate-600 mb-1.5">
            Required Documents
          </div>
          <ul className="list-disc list-inside text-sm text-slate-700 space-y-0.5">
            {scheme.requiredDocuments.map((doc) => (
              <li key={doc}>{doc}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          onClick={() => onSpeakScheme(scheme)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold cursor-pointer"
        >
          <Volume2 className="w-4 h-4 text-emerald-700" />
          <span>{strings.listen}</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleSave(scheme)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold border cursor-pointer ${
            isSaved
              ? 'bg-amber-50 border-amber-300 text-amber-900'
              : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
          }`}
        >
          {isSaved ? (
            <BookmarkCheck className="w-4 h-4 text-amber-700" />
          ) : (
            <Bookmark className="w-4 h-4" />
          )}
          <span>{isSaved ? strings.saved : strings.saveScheme}</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenGuide(scheme)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
        >
          <ClipboardList className="w-4 h-4" />
          <span>{strings.howToApply}</span>
        </button>

        <a
          href={scheme.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold"
        >
          <span>Official Portal</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </article>
  );
}

export default function SchemeList({
  schemes,
  hasSearched,
  excludedCount,
  showSavedOnly,
  savedIds,
  strings,
  onToggleSave,
  onSpeakScheme,
  onOpenGuide,
}) {
  if (!hasSearched && !showSavedOnly) return null;

  if (schemes.length === 0) {
    return (
      <section className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-2 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900">
          {showSavedOnly ? 'No Saved Schemes Yet' : 'No Matching Schemes Found'}
        </h2>
        <p className="text-sm text-slate-600 max-w-lg mx-auto">
          {showSavedOnly
            ? 'Tap "Save Scheme" on any scheme card to bookmark it here for offline reference.'
            : `Based on the current profile, ${excludedCount || 'all'} schemes were excluded because mandatory criteria (such as state, occupation, or income limits) were not met. Try editing your profile details above if something was misheard.`}
        </p>
      </section>
    );
  }

  const likely = schemes.filter((s) => s.status === 'likely_eligible');
  const needsConfirm = schemes.filter((s) => s.status !== 'likely_eligible');

  return (
    <section className="space-y-6">
      {likely.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-bold text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-700" />
            <span>Likely Eligible ({likely.length})</span>
          </h2>
          <div
            className={`grid gap-4 ${
              likely.length >= 2 ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {likely.map((scheme) => (
              <SchemeCard
                key={scheme.id}
                scheme={scheme}
                strings={strings}
                isSaved={savedIds.includes(scheme.id)}
                onToggleSave={onToggleSave}
                onSpeakScheme={onSpeakScheme}
                onOpenGuide={onOpenGuide}
              />
            ))}
          </div>
        </div>
      )}

      {needsConfirm.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-bold text-amber-900 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <span>
              {showSavedOnly
                ? `Saved Schemes (${needsConfirm.length})`
                : `Needs Confirmation (${needsConfirm.length})`}
            </span>
          </h2>
          <div
            className={`grid gap-4 ${
              needsConfirm.length >= 2 ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {needsConfirm.map((scheme) => (
              <SchemeCard
                key={scheme.id}
                scheme={scheme}
                strings={strings}
                isSaved={savedIds.includes(scheme.id)}
                onToggleSave={onToggleSave}
                onSpeakScheme={onSpeakScheme}
                onOpenGuide={onOpenGuide}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
