import React, { useState } from 'react';
import {
  Database,
  Edit3,
  HeartPulse,
  Plus,
  Shield,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { WellnessEntry } from '../types/health';

interface WellnessJournalPageProps {
  entries: WellnessEntry[];
  persistLocally: boolean;
  onTogglePersist: (enabled: boolean) => void;
  onAddEntry: (entry: Omit<WellnessEntry, 'id'>) => void;
  onUpdateEntry: (entry: WellnessEntry) => void;
  onDeleteEntry: (id: string) => void;
  onLoadDemo: () => void;
  onClearAll: () => void;
}

function nowLocalDatetime(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export const WellnessJournalPage: React.FC<WellnessJournalPageProps> = ({
  entries,
  persistLocally,
  onTogglePersist,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onLoadDemo,
  onClearAll,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [timestamp, setTimestamp] = useState(nowLocalDatetime());
  const [heartRate, setHeartRate] = useState('70');
  const [sleepHours, setSleepHours] = useState('7.5');
  const [activityMinutes, setActivityMinutes] = useState('40');
  const [energyLevel, setEnergyLevel] = useState('7');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTimestamp(nowLocalDatetime());
    setHeartRate('70');
    setSleepHours('7.5');
    setActivityMinutes('40');
    setEnergyLevel('7');
    setNotes('');
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const hr = Number(heartRate);
    const sleep = Number(sleepHours);
    const activity = Number(activityMinutes);
    const energy = Number(energyLevel);

    if (!timestamp || Number.isNaN(new Date(timestamp).getTime())) {
      setError('Please enter a valid date and time.');
      return;
    }
    if (!Number.isFinite(hr) || hr < 30 || hr > 220) {
      setError('Heart rate must be between 30 and 220 bpm.');
      return;
    }
    if (!Number.isFinite(sleep) || sleep < 0 || sleep > 24) {
      setError('Sleep duration must be between 0 and 24 hours.');
      return;
    }
    if (!Number.isFinite(activity) || activity < 0 || activity > 1440) {
      setError('Activity minutes must be between 0 and 1440 minutes.');
      return;
    }
    if (!Number.isFinite(energy) || energy < 1 || energy > 10) {
      setError('Energy level must be between 1 and 10.');
      return;
    }

    const payload = {
      timestamp,
      heartRateBpm: Math.round(hr),
      sleepHours: Number(sleep.toFixed(1)),
      activityMinutes: Math.round(activity),
      energyLevel: Math.round(energy),
      notes: notes.trim() || undefined,
      isDemo: false,
    };

    if (editingId) {
      onUpdateEntry({ id: editingId, ...payload });
      setSavedNotice('Entry updated — dashboard charts updated immediately.');
    } else {
      onAddEntry(payload);
      setSavedNotice('Entry recorded — dashboard charts updated immediately.');
    }

    resetForm();
    setTimeout(() => setSavedNotice(null), 3500);
  };

  const startEdit = (entry: WellnessEntry) => {
    setEditingId(entry.id);
    setTimestamp(entry.timestamp.slice(0, 16));
    setHeartRate(String(entry.heartRateBpm));
    setSleepHours(String(entry.sleepHours));
    setActivityMinutes(String(entry.activityMinutes));
    setEnergyLevel(String(entry.energyLevel));
    setNotes(entry.notes || '');
    setError(null);
  };

  const sorted = [...entries].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <div className="space-y-6">
      {/* Privacy & Storage Controls Banner */}
      <div className="rounded-2xl border border-emerald-300/60 dark:border-emerald-500/30 bg-emerald-50/80 dark:bg-emerald-950/30 p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Shield className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-300" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Storage Privacy:{' '}
                {persistLocally ? 'Opt-In Browser Local Storage Active' : 'Browser Memory Only (Default)'}
              </h3>
              <p className="mt-0.5 text-xs text-slate-700 dark:text-slate-300 max-w-2xl">
                By default, PulseNest keeps all journal logs solely in temporary browser memory and clears them when you close the tab. You can optionally save entries locally on this device. Nothing is ever uploaded to external servers.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onTogglePersist(!persistLocally)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                persistLocally
                  ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                  : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Database className="h-3.5 w-3.5" />
              {persistLocally ? 'Disable Local Saving' : 'Enable Local Saving'}
            </button>

            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 dark:border-rose-500/40 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete All Data
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-5 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HeartPulse className="h-5 w-5 text-emerald-600 dark:text-emerald-300" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {editingId ? 'Edit Wellness Entry' : 'Log Wellness Entry'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onLoadDemo}
              className="inline-flex items-center gap-1 rounded-xl border border-amber-300/60 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:text-amber-200 hover:brightness-95"
            >
              <Sparkles className="h-3 w-3" />
              Load Demo Data
            </button>
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/50 p-3 text-xs text-rose-700 dark:text-rose-200">
              {error}
            </div>
          )}

          {savedNotice && (
            <div role="status" className="rounded-xl border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 p-3 text-xs text-emerald-800 dark:text-emerald-200">
              {savedNotice}
            </div>
          )}

          <div>
            <label htmlFor="w-datetime" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Date &amp; Time
            </label>
            <input
              id="w-datetime"
              type="datetime-local"
              value={timestamp}
              onChange={(e) => setTimestamp(e.target.value)}
              required
              className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="w-hr" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Heart Rate (bpm)
              </label>
              <input
                id="w-hr"
                type="number"
                min={30}
                max={220}
                value={heartRate}
                onChange={(e) => setHeartRate(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
              <span className="text-[10px] text-slate-500">Range: 30–220 bpm</span>
            </div>

            <div>
              <label htmlFor="w-sleep" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Sleep Duration (hrs)
              </label>
              <input
                id="w-sleep"
                type="number"
                step="0.1"
                min={0}
                max={24}
                value={sleepHours}
                onChange={(e) => setSleepHours(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
              <span className="text-[10px] text-slate-500">Range: 0–24 hours</span>
            </div>

            <div>
              <label htmlFor="w-act" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Activity (minutes)
              </label>
              <input
                id="w-act"
                type="number"
                min={0}
                max={1440}
                value={activityMinutes}
                onChange={(e) => setActivityMinutes(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
              <span className="text-[10px] text-slate-500">Range: 0–1440 min</span>
            </div>

            <div>
              <label htmlFor="w-energy" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Energy Level (1–10)
              </label>
              <input
                id="w-energy"
                type="number"
                min={1}
                max={10}
                value={energyLevel}
                onChange={(e) => setEnergyLevel(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
              <span className="text-[10px] text-slate-500">1 = low, 10 = high</span>
            </div>
          </div>

          <div>
            <label htmlFor="w-notes" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Optional Notes
            </label>
            <textarea
              id="w-notes"
              rows={2}
              maxLength={300}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Rested well, 30 min brisk walk after lunch"
              className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 transition"
            >
              <Plus className="h-4 w-4" />
              {editingId ? 'Save Changes' : 'Add Wellness Log'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Entries History */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Wellness History ({sorted.length})
            </h2>
          </div>

          {sorted.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                No wellness logs recorded yet.
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Use the form on the left to record your first log, or load synthetic demo entries.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {sorted.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5 transition hover:border-emerald-400/50"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                        {new Date(entry.timestamp).toLocaleString()}
                      </span>
                      {entry.isDemo && (
                        <span className="rounded-md bg-amber-100 dark:bg-amber-950/70 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-800 dark:text-amber-200">
                          Demo Data
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(entry)}
                        aria-label="Edit entry"
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-sky-600 dark:hover:text-sky-300"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label="Delete entry"
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-100 dark:hover:bg-rose-950/50 hover:text-rose-600 dark:hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4 text-xs">
                    <div className="rounded-lg bg-white dark:bg-slate-900 px-2.5 py-1.5">
                      <span className="text-slate-500 dark:text-slate-400">HR: </span>
                      <strong className="text-emerald-700 dark:text-emerald-300">
                        {entry.heartRateBpm} bpm
                      </strong>
                    </div>
                    <div className="rounded-lg bg-white dark:bg-slate-900 px-2.5 py-1.5">
                      <span className="text-slate-500 dark:text-slate-400">Sleep: </span>
                      <strong className="text-violet-700 dark:text-violet-300">
                        {entry.sleepHours} hrs
                      </strong>
                    </div>
                    <div className="rounded-lg bg-white dark:bg-slate-900 px-2.5 py-1.5">
                      <span className="text-slate-500 dark:text-slate-400">Activity: </span>
                      <strong className="text-sky-700 dark:text-sky-300">
                        {entry.activityMinutes} min
                      </strong>
                    </div>
                    <div className="rounded-lg bg-white dark:bg-slate-900 px-2.5 py-1.5">
                      <span className="text-slate-500 dark:text-slate-400">Energy: </span>
                      <strong className="text-orange-700 dark:text-orange-300">
                        {entry.energyLevel}/10
                      </strong>
                    </div>
                  </div>

                  {entry.notes && (
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                      Note: {entry.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
