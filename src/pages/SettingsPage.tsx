import React from 'react';
import {
  AlertTriangle,
  Database,
  Download,
  Moon,
  RotateCcw,
  Shield,
  Sun,
  Trash2,
} from 'lucide-react';
import type { SymptomEntry, ThemeMode, WellnessEntry } from '../types/health';

interface SettingsPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  reducedMotionOverride: boolean;
  onToggleReducedMotion: () => void;
  persistLocally: boolean;
  onTogglePersist: (enabled: boolean) => void;
  wellnessEntries: WellnessEntry[];
  symptomEntries: SymptomEntry[];
  onResetDemo: () => void;
  onDeleteAllData: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  theme,
  onToggleTheme,
  reducedMotionOverride,
  onToggleReducedMotion,
  persistLocally,
  onTogglePersist,
  wellnessEntries,
  symptomEntries,
  onResetDemo,
  onDeleteAllData,
}) => {
  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      disclaimer:
        'PulseNest educational wellness tracking export. Not a medical record or diagnosis.',
      wellnessEntries,
      symptomEntries,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pulsenest-local-export-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Appearance & Accessibility */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-5 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Appearance &amp; Motion Preferences
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/70 dark:border-slate-800 pb-4">
          <div>
            <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Workspace Theme
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Light mode features a soft ivory surface with subtle animated ECG lines; Dark mode uses deep navy with floating pastel particles. Preference is remembered locally.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-4 py-2 text-xs font-bold text-slate-800 dark:text-slate-100"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4 text-sky-600" />}
            Current: {theme === 'dark' ? 'Dark Navy' : 'Light Ivory'}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Reduce Motion Animations
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Automatically honors your OS reduced-motion preference, or toggle manually here.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleReducedMotion}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              reducedMotionOverride
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            {reducedMotionOverride ? 'Reduced Motion: ON' : 'Reduced Motion: AUTO'}
          </button>
        </div>
      </section>

      {/* Privacy & Storage */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-emerald-600 dark:text-emerald-300" />
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Privacy, Data Storage &amp; Deletion Controls
          </h2>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 p-3.5 text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
          <p>
            <strong>Active Mode:</strong>{' '}
            {persistLocally
              ? 'Opt-in Local Browser Storage (persists on this browser only)'
              : 'In-Memory Only (default — cleared automatically on page refresh or tab close)'}
          </p>
          <p>
            <strong>Current Records:</strong> {wellnessEntries.length} wellness log(s) ·{' '}
            {symptomEntries.length} symptom entry(ies)
          </p>
          <p>
            <strong>Telemetry &amp; Sharing:</strong> Zero analytics on health inputs, no real identity required, and no external sharing without your explicit click.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onTogglePersist(!persistLocally)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              persistLocally
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            {persistLocally ? 'Switch to Memory-Only Mode' : 'Opt-In to Local Browser Saving'}
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5" />
            Export Local JSON
          </button>

          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-2 rounded-xl border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-950/40 px-4 py-2 text-xs font-bold text-amber-800 dark:text-amber-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Synthetic Demo Data
          </button>

          <button
            type="button"
            onClick={onDeleteAllData}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/40 px-4 py-2 text-xs font-bold text-rose-700 dark:text-rose-200"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete All Local &amp; Memory Data
          </button>
        </div>
      </section>

      {/* Safety & Clinical Disclaimer */}
      <section className="rounded-2xl border border-amber-300/60 dark:border-amber-500/30 bg-amber-50/80 dark:bg-amber-950/30 p-5 space-y-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-700 dark:text-amber-300" />
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Educational Safety &amp; Urgent Care Notice
          </h2>
        </div>
        <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          PulseNest provides educational information and wellness tracking. It does not provide medical diagnoses or replace professional care. PulseNest is not a medical device and makes no claims of regulatory certification.
        </p>
        <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          <strong>Urgent Concerns:</strong> If you experience chest pain, difficulty breathing, sudden severe headache, fainting, or any medical emergency, call your local emergency number (such as 911 in the US or 112/108 where applicable) or seek immediate qualified clinical care.
        </p>
      </section>
    </div>
  );
};
