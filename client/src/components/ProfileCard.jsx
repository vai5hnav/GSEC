import { useState } from 'react';
import { AlertCircle, Check, Pencil, UserCheck, X } from 'lucide-react';

const PROFILE_FIELDS = [
  { key: 'occupation', label: 'Occupation', type: 'select', options: ['farmer', 'student', 'senior', 'worker', 'other'] },
  { key: 'state', label: 'State', type: 'select', options: ['Tamil Nadu', 'Kerala', 'Andhra Pradesh', 'Other'] },
  { key: 'district', label: 'District', type: 'text' },
  { key: 'age', label: 'Age', type: 'number' },
  { key: 'annualIncome', label: 'Annual Income (₹)', type: 'number' },
  { key: 'landAcres', label: 'Land Size (Acres)', type: 'number' },
  { key: 'landOwnership', label: 'Land Ownership', type: 'select', options: ['owned', 'leased', 'none'] },
];

function formatValue(key, val) {
  if (val === undefined || val === null || val === '') return null;
  if (key === 'annualIncome') return `₹${Number(val).toLocaleString('en-IN')}`;
  if (key === 'landAcres') return `${val} acres`;
  return String(val);
}

export default function ProfileCard({
  profile,
  confirmFields = [],
  onUpdateField,
  onClearField,
}) {
  const [editingKey, setEditingKey] = useState(null);
  const [draftValue, setDraftValue] = useState('');

  const activeFields = PROFILE_FIELDS.filter(
    (f) => profile[f.key] !== undefined && profile[f.key] !== null && profile[f.key] !== ''
  );

  if (activeFields.length === 0) return null;

  const startEdit = (key, currentVal) => {
    setEditingKey(key);
    setDraftValue(String(currentVal));
  };

  const saveEdit = (field) => {
    const trimmed = draftValue.trim();
    if (!trimmed) {
      onClearField(field.key);
    } else {
      const parsed = field.type === 'number' ? Number(trimmed) : trimmed;
      if (field.type === 'number' && !Number.isFinite(parsed)) return;
      onUpdateField(field.key, parsed);
    }
    setEditingKey(null);
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
      <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
        <UserCheck className="w-4 h-4 text-emerald-700" />
        <span>Your Extracted Profile</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {activeFields.map((field) => {
          const needsConfirm = confirmFields.includes(field.key);
          const isEditing = editingKey === field.key;

          return (
            <div
              key={field.key}
              className={`rounded-xl border p-3 flex flex-col gap-2 ${
                needsConfirm ? 'bg-amber-50/70 border-amber-300' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  {field.label}
                </span>
                {needsConfirm && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-200 text-amber-950">
                    <AlertCircle className="w-3 h-3" />
                    Please confirm
                  </span>
                )}
              </div>

              {isEditing ? (
                <div className="flex items-center gap-1.5">
                  {field.type === 'select' ? (
                    <select
                      value={draftValue}
                      onChange={(e) => setDraftValue(e.target.value)}
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                    >
                      {field.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type}
                      value={draftValue}
                      onChange={(e) => setDraftValue(e.target.value)}
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => saveEdit(field)}
                    aria-label="Save"
                    className="p-1.5 rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingKey(null)}
                    aria-label="Cancel"
                    className="p-1.5 rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-bold text-slate-900 capitalize">
                    {formatValue(field.key, profile[field.key])}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(field.key, profile[field.key])}
                      aria-label={`Edit ${field.label}`}
                      className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-200 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onClearField(field.key)}
                      aria-label={`Clear ${field.label}`}
                      className="p-1.5 rounded-lg text-slate-600 hover:bg-rose-100 hover:text-rose-700 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
