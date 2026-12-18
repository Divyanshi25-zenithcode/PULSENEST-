import React, { useState } from 'react';
import { Activity, ExternalLink, Lock, ShieldCheck } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PHYSIONET_METADATA, SYNTHETIC_PHYSIONET_SERIES } from '../data/physionetSynthetic';
import type { ThemeMode } from '../types/health';

interface DataExplorerPageProps {
  theme: ThemeMode;
}

type SignalKey = 'heartRateBpm' | 'hrvRmssdMs' | 'respiratoryRate' | 'spo2Percent';

const SIGNALS: Record<SignalKey, { label: string; unit: string; color: string }> = {
  heartRateBpm: { label: 'Heart Rate', unit: 'bpm', color: '#10B981' },
  hrvRmssdMs: { label: 'HRV (RMSSD)', unit: 'ms', color: '#8B5CF6' },
  respiratoryRate: { label: 'Respiratory Rate', unit: 'br/min', color: '#0EA5E9' },
  spo2Percent: { label: 'Estimated SpO2', unit: '%', color: '#F97316' },
};

export const DataExplorerPage: React.FC<DataExplorerPageProps> = ({ theme }) => {
  const [selectedSignal, setSelectedSignal] = useState<SignalKey>('heartRateBpm');
  const signalMeta = SIGNALS[selectedSignal];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-sky-300/60 dark:border-sky-500/30 bg-sky-50/80 dark:bg-sky-950/30 p-4 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Activity className="h-5 w-5 shrink-0 text-sky-700 dark:text-sky-300 mt-0.5" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Research Data Explorer (PhysioNet Inspired)
              </h2>
              <span className="rounded-full bg-amber-100 dark:bg-amber-950/70 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:text-amber-200">
                Synthetic Physiological Data
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-700 dark:text-slate-300 max-w-3xl">
              {PHYSIONET_METADATA.datasetTitle} — visualizes how physiological time-series signals vary across a 6-hour resting window without using any real patient or credentialed records.
            </p>
          </div>
        </div>

        <a
          href={PHYSIONET_METADATA.portalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-500 transition"
        >
          Visit PhysioNet <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Interactive Signal Chart */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {signalMeta.label} ({signalMeta.unit})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              15-minute sampled synthetic resting series · Educational demonstration only
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(SIGNALS) as SignalKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedSignal(key)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  selectedSignal === key
                    ? 'bg-slate-900 text-white dark:bg-amber-300 dark:text-slate-950'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {SIGNALS[key].label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={SYNTHETIC_PHYSIONET_SERIES}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#1e293b' : '#e2e8f0'} />
              <XAxis
                dataKey="timeLabel"
                tick={{ fontSize: 11, fill: theme === 'dark' ? '#94a3b8' : '#475569' }}
              />
              <YAxis
                domain={['auto', 'auto']}
                tick={{ fontSize: 11, fill: theme === 'dark' ? '#94a3b8' : '#475569' }}
                width={48}
                unit={` ${signalMeta.unit}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                  borderColor: theme === 'dark' ? '#334155' : '#e2e8f0',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
                formatter={(val: number) => [`${val} ${signalMeta.unit}`, signalMeta.label]}
              />
              <Line
                type="monotone"
                dataKey={selectedSignal}
                stroke={signalMeta.color}
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Licensing & Credentialed Access Transparency */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-5 space-y-2.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-300" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Dataset License &amp; Provenance
            </h3>
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            <strong>Status:</strong> {PHYSIONET_METADATA.licenseLabel}
          </p>
          <a
            href={PHYSIONET_METADATA.openExamplesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 dark:text-sky-300 hover:underline"
          >
            Explore Open-Access PhysioNet Databases <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-5 space-y-2.5">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-amber-600 dark:text-amber-300" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Credentialed Dataset Access Requirements
            </h3>
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {PHYSIONET_METADATA.accessExplanation}
          </p>
          <a
            href={PHYSIONET_METADATA.credentialingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:underline"
          >
            Read PhysioNet Credentialing &amp; CITI Rules <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
};
