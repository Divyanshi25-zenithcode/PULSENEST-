import React, { useMemo, useState } from 'react';
import { ClipboardList, Info, Plus, Trash2 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { SymptomEntry, ThemeMode } from '../types/health';
import { BODY_REGION_MAP } from '../data/bodyRegions';

interface SymptomJournalPageProps {
  symptoms: SymptomEntry[];
  theme: ThemeMode;
  onAddSymptom: (symptom: Omit<SymptomEntry, 'id'>) => void;
  onDeleteSymptom: (id: string) => void;
  onNavigateToBrief: () => void;
}

export const SymptomJournalPage: React.FC<SymptomJournalPageProps> = ({
  symptoms,
  theme,
  onAddSymptom,
  onDeleteSymptom,
  onNavigateToBrief,
}) => {
  const today = new Date().toISOString().slice(0, 10);
  const [name, setName] = useState('');
  const [date, setDate] = useState(today);
  const [severity, setSeverity] = useState(4);
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const sorted = useMemo(
    () => [...symptoms].sort((a, b) => a.date.localeCompare(b.date)),
    [symptoms]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Please enter a symptom description.');
      return;
    }
    if (!duration.trim()) {
      setError('Please enter an approximate duration (e.g., 2 hours).');
      return;
    }
    if (severity < 1 || severity > 10) {
      setError('Severity must be between 1 and 10.');
      return;
    }

    onAddSymptom({
      name: name.trim(),
      date,
      severity,
      duration: duration.trim(),
      notes: notes.trim() || undefined,
      isDemo: false,
    });

    setName('');
    setDuration('');
    setNotes('');
    setSeverity(4);
  };

  const factualSummary = useMemo(() => {
    if (sorted.length === 0) return 'No symptoms logged yet.';
    const avg = (sorted.reduce((acc, s) => acc + s.severity, 0) / sorted.length).toFixed(1);
    const highest = Math.max(...sorted.map((s) => s.severity));
    const lowest = Math.min(...sorted.map((s) => s.severity));
    const firstDate = sorted[0].date;
    const lastDate = sorted[sorted.length - 1].date;
    return `${sorted.length} self-reported symptom entry(ies) logged between ${firstDate} and ${lastDate}. Self-rated severity ranged from ${lowest}/10 to ${highest}/10 (average ${avg}/10).`;
  }, [sorted]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-orange-300/60 dark:border-orange-500/30 bg-orange-50/80 dark:bg-orange-950/30 p-4 flex items-start gap-3">
        <Info className="h-5 w-5 shrink-0 text-orange-700 dark:text-orange-300 mt-0.5" />
        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
          <strong>Factual Self-Tracking Only:</strong> PulseNest organizes your recorded symptom dates, durations, and self-rated severity for clinician conversations. It never infers diagnoses or claims that a pattern proves a medical condition. For severe, sudden, or worsening symptoms, contact local emergency services or a healthcare professional immediately.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-5 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-orange-600 dark:text-orange-300" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Record Symptom Observation
            </h2>
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/50 p-3 text-xs text-rose-700 dark:text-rose-200">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="s-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Symptom Name
            </label>
            <input
              id="s-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Tension headache, morning fatigue"
              maxLength={120}
              required
              className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="s-date" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Date
              </label>
              <input
                id="s-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="s-duration" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Duration
              </label>
              <input
                id="s-duration"
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g., 2 hours"
                maxLength={60}
                required
                className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="s-sev" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Self-Rated Severity (1 to 10)
              </label>
              <span className="rounded-full bg-orange-100 dark:bg-orange-950/70 px-2.5 py-0.5 text-xs font-bold text-orange-700 dark:text-orange-300">
                {severity} / 10
              </span>
            </div>
            <input
              id="s-sev"
              type="range"
              min={1}
              max={10}
              value={severity}
              onChange={(e) => setSeverity(Number(e.target.value))}
              className="mt-2 w-full accent-orange-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>1 (Mild)</span>
              <span>5 (Moderate)</span>
              <span>10 (Severe)</span>
            </div>
          </div>

          <div>
            <label htmlFor="s-notes" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Optional Context Notes
            </label>
            <textarea
              id="s-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={300}
              placeholder="e.g., Noticed after long afternoon work session"
              className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-orange-500 transition"
          >
            <Plus className="h-4 w-4" />
            Add Symptom Log
          </button>
        </form>

        {/* Chart + Factual Appointment Summary + History */}
        <div className="lg:col-span-7 space-y-6">
          {/* Severity Trend Chart */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-5 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Severity Trend Over Time (1–10)
            </h3>
            <div className="mt-4 h-52 w-full">
              {sorted.length === 0 ? (
                <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500">
                  No symptom data to chart yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sorted}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={theme === 'dark' ? '#1e293b' : '#e2e8f0'}
                    />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, fill: theme === 'dark' ? '#94a3b8' : '#475569' }}
                    />
                    <YAxis
                      domain={[0, 10]}
                      tick={{ fontSize: 11, fill: theme === 'dark' ? '#94a3b8' : '#475569' }}
                      width={32}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                        borderColor: theme === 'dark' ? '#334155' : '#e2e8f0',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                      formatter={(value: number, _name, item) => [
                        `${value}/10 (${item?.payload?.name ?? ''})`,
                        'Self-Rated Severity',
                      ]}
                    />
                    <Bar dataKey="severity" fill="#F97316" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Factual Appointment Summary */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Factual Appointment Summary
              </h3>
              <button
                type="button"
                onClick={onNavigateToBrief}
                className="rounded-xl bg-slate-900 dark:bg-amber-300 px-3 py-1.5 text-xs font-bold text-white dark:text-slate-950 hover:opacity-90 transition"
              >
                Include in Visit Brief →
              </button>
            </div>
            <p className="mt-2 rounded-xl bg-slate-50 dark:bg-slate-950/60 p-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {factualSummary}
            </p>

            {/* History List */}
            <div className="mt-5 space-y-3">
              {[...sorted].reverse().map((s) => (
                <div
                  key={s.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {s.name}
                      </span>
                      <span className="rounded-full bg-orange-100 dark:bg-orange-950/70 px-2 py-0.5 text-[11px] font-bold text-orange-700 dark:text-orange-300">
                        Severity {s.severity}/10
                      </span>
                      {s.bodyRegion && (
                        <span className="rounded-full bg-cyan-100 dark:bg-cyan-950/60 px-2 py-0.5 text-[11px] font-semibold text-cyan-800 dark:text-cyan-200">
                          {BODY_REGION_MAP[s.bodyRegion].label}
                        </span>
                      )}
                      {s.isDemo && (
                        <span className="rounded-md bg-amber-100 dark:bg-amber-950/70 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-amber-800 dark:text-amber-200">
                          Demo
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Date: {s.date} · Duration: {s.duration}
                    </p>
                    {s.notes && (
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{s.notes}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteSymptom(s.id)}
                    aria-label={`Delete symptom ${s.name}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-100 dark:hover:bg-rose-950/50 hover:text-rose-600 dark:hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
