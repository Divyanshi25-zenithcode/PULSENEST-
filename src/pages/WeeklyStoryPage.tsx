import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Download,
  HeartPulse,
  Moon,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  checkAiBackendStatus,
  getOptionalBackendBase,
  type AiBackendStatus,
} from '../services/explainerService';
import {
  buildWeeklyComparison,
  buildWeeklyStoryExportText,
  getPresetRange,
} from '../services/weeklyStoryService';
import type { NavSection, SymptomEntry, ThemeMode, WellnessEntry } from '../types/health';

interface WeeklyStoryPageProps {
  wellnessEntries: WellnessEntry[];
  symptomEntries: SymptomEntry[];
  theme: ThemeMode;
  onNavigate: (section: NavSection) => void;
}

type StoryPeriodPreset = 'this-week' | 'last-week' | 'custom';

export const WeeklyStoryPage: React.FC<WeeklyStoryPageProps> = ({
  wellnessEntries,
  symptomEntries,
  theme,
  onNavigate,
}) => {
  const initialRange = getPresetRange('this-week');
  const [preset, setPreset] = useState<StoryPeriodPreset>('this-week');
  const [customStart, setCustomStart] = useState(initialRange.start);
  const [customEnd, setCustomEnd] = useState(initialRange.end);
  const [comparePrev, setComparePrev] = useState(true);

  const [expandedMetrics, setExpandedMetrics] = useState<Record<string, boolean>>({
    sleep: true,
    activity: true,
    heartRate: true,
    energy: true,
    symptoms: true,
  });

  const [aiStatus, setAiStatus] = useState<AiBackendStatus>({
    aiConfigured: false,
    provider: null,
  });
  const [aiNarrative, setAiNarrative] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    checkAiBackendStatus().then(setAiStatus);
  }, []);

  const { startDate, endDate } = useMemo(() => {
    if (preset === 'custom') {
      return {
        startDate: customStart <= customEnd ? customStart : customEnd,
        endDate: customEnd >= customStart ? customEnd : customStart,
      };
    }
    const r = getPresetRange(preset);
    return { startDate: r.start, endDate: r.end };
  }, [preset, customStart, customEnd]);

  const summary = useMemo(
    () => buildWeeklyComparison(wellnessEntries, symptomEntries, startDate, endDate),
    [wellnessEntries, symptomEntries, startDate, endDate]
  );

  const { current, previous } = summary;
  const hasDemo =
    current.periodWellness.some((w) => w.isDemo) ||
    current.periodSymptoms.some((s) => s.isDemo);

  const toggleMetric = (key: string) => {
    setExpandedMetrics((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleDownloadSummary = () => {
    const text = buildWeeklyStoryExportText(summary, comparePrev);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pulsenest-weekly-story-${current.startDate}-to-${current.endDate}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleGenerateAiNarrative = async () => {
    const backendBase = getOptionalBackendBase();
    if (!aiStatus.aiConfigured || backendBase === null) return;
    setAiLoading(true);
    try {
      // Only send non-identifying aggregate numbers — never raw notes or PHI
      const nonIdentifyingMetrics = `Aggregate wellness metrics from ${current.startDate} to ${current.endDate}: Days logged=${current.daysWithRecords}, Avg Sleep=${current.avgSleepHours ?? 'none'} hrs, Total Activity=${current.totalActivityMinutes ?? 'none'} min, Avg Heart Rate=${current.avgHeartRateBpm ?? 'none'} bpm, Avg Energy=${current.avgEnergyLevel ?? 'none'}/10, Symptom Count=${current.symptomCount}.`;
      const res = await fetch(`${backendBase}/api/explain`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query:
            'Summarize these de-identified weekly wellness numbers in 2-3 encouraging, strictly non-diagnostic plain-language sentences.',
          sourceContext: nonIdentifyingMetrics,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.plainExplanation) setAiNarrative(String(data.plainExplanation));
      }
    } finally {
      setAiLoading(false);
    }
  };

  const formatDiffBadge = (
    diff: number | null,
    unit: string,
    prevVal: number | null
  ): string => {
    if (!comparePrev) return 'Comparison hidden';
    if (diff === null || prevVal === null) return 'More entries needed for a comparison.';
    return `${diff >= 0 ? '+' : ''}${diff} ${unit} vs. previous period (${prevVal} ${unit})`;
  };

  return (
    <div className="space-y-8">
      {/* Interactive Controls Bar */}
      <section className="rounded-2xl border border-amber-300/30 bg-white/90 dark:bg-slate-900/85 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'this-week', label: 'This Week' },
                { id: 'last-week', label: 'Last Week' },
                { id: 'custom', label: 'Custom Date Range' },
              ] as Array<{ id: StoryPeriodPreset; label: string }>
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setPreset(btn.id)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                  preset === btn.id
                    ? 'bg-slate-900 text-white dark:bg-amber-300 dark:text-slate-950'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={comparePrev}
                onChange={(e) => setComparePrev(e.target.checked)}
                className="accent-amber-400"
              />
              Compare with Previous Week
            </label>

            <button
              type="button"
              onClick={handleDownloadSummary}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 transition"
            >
              <Download className="h-3.5 w-3.5" />
              Download Weekly Summary (.TXT)
            </button>
          </div>
        </div>

        {preset === 'custom' && (
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-2">
              Start:
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
              />
            </label>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-2">
              End:
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
              />
            </label>
          </div>
        )}
      </section>

      {/* Weekly Overview */}
      <section className="rounded-2xl border border-amber-300/35 bg-gradient-to-br from-white/95 to-amber-50/45 dark:from-slate-900/90 dark:to-[#180c21]/90 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-50">
              Weekly Overview
            </h2>
            <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
              {current.startDate} to {current.endDate} · {current.daysWithRecords} day(s) with records
            </span>
            {hasDemo && (
              <span className="rounded-full bg-amber-100 dark:bg-amber-950/70 px-3 py-1 text-[11px] font-bold text-amber-800 dark:text-amber-200">
                Includes Synthetic Demo Data
              </span>
            )}
          </div>

          {aiStatus.aiConfigured && (
            <button
              type="button"
              onClick={handleGenerateAiNarrative}
              disabled={aiLoading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-400/50 bg-violet-500/15 px-3.5 py-2 text-xs font-bold text-violet-700 dark:text-violet-200 hover:bg-violet-500/25"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {aiLoading ? 'Summarizing...' : 'Polish with Non-Identifying AI'}
            </button>
          )}
        </div>

        <p className="text-base leading-relaxed text-slate-800 dark:text-slate-200">
          {aiNarrative || summary.overviewSentence}
        </p>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Deterministic factual calculation in your local timezone. PulseNest never diagnoses conditions or implies that logged wellness trends prove a medical issue.
        </p>
      </section>

      {/* Expandable Metric Trend Cards */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
        {/* Sleep Trends */}
        <section className="rounded-2xl border border-violet-300/40 bg-white/90 dark:bg-slate-900/85 p-6 shadow-sm space-y-4">
          <button
            type="button"
            onClick={() => toggleMetric('sleep')}
            className="flex w-full items-center justify-between text-left"
          >
            <div className="flex items-center gap-2.5">
              <div className="rounded-xl bg-violet-100 dark:bg-violet-950/60 p-2 text-violet-700 dark:text-violet-300">
                <Moon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  Sleep Trends
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Average: {current.avgSleepHours !== null ? `${current.avgSleepHours} hrs` : 'No sleep entries'} ·{' '}
                  {formatDiffBadge(summary.sleepDiff, 'hrs', previous.avgSleepHours)}
                </p>
              </div>
            </div>
            {expandedMetrics.sleep ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {expandedMetrics.sleep && (
            <div className="h-56 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={current.dailySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#1e293b' : '#e2e8f0'} />
                  <XAxis dataKey="dayLabel" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} unit="h" width={36} />
                  <Tooltip formatter={(v: number) => [`${v} hrs`, 'Sleep']} />
                  <Bar dataKey="sleepHours" fill="#A78BFA" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Activity Highlights */}
        <section className="rounded-2xl border border-emerald-300/40 bg-white/90 dark:bg-slate-900/85 p-6 shadow-sm space-y-4">
          <button
            type="button"
            onClick={() => toggleMetric('activity')}
            className="flex w-full items-center justify-between text-left"
          >
            <div className="flex items-center gap-2.5">
              <div className="rounded-xl bg-emerald-100 dark:bg-emerald-950/60 p-2 text-emerald-700 dark:text-emerald-300">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  Activity Highlights
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Total: {current.totalActivityMinutes !== null ? `${current.totalActivityMinutes} min` : 'No activity entries'} ·{' '}
                  {formatDiffBadge(summary.activityDiff, 'min', previous.totalActivityMinutes)}
                </p>
              </div>
            </div>
            {expandedMetrics.activity ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {expandedMetrics.activity && (
            <div className="space-y-3">
              {current.highestActivityDays.length > 0 && (
                <p className="text-xs text-emerald-800 dark:text-emerald-200 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/35 px-3.5 py-2">
                  Top activity day(s):{' '}
                  {current.highestActivityDays
                    .map((d) => `${d.dateLabel} (${d.minutes} min)`)
                    .join(', ')}
                </p>
              )}
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={current.dailySeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#1e293b' : '#e2e8f0'} />
                    <XAxis dataKey="dayLabel" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 11 }} unit="m" width={38} />
                    <Tooltip formatter={(v: number) => [`${v} min`, 'Activity']} />
                    <Bar dataKey="activityMinutes" fill="#34D399" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </section>

        {/* Heart Rate Trends */}
        <section className="rounded-2xl border border-cyan-300/40 bg-white/90 dark:bg-slate-900/85 p-6 shadow-sm space-y-4">
          <button
            type="button"
            onClick={() => toggleMetric('heartRate')}
            className="flex w-full items-center justify-between text-left"
          >
            <div className="flex items-center gap-2.5">
              <div className="rounded-xl bg-cyan-100 dark:bg-cyan-950/60 p-2 text-cyan-700 dark:text-cyan-300">
                <HeartPulse className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  Heart Rate Trends
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Average: {current.avgHeartRateBpm !== null ? `${current.avgHeartRateBpm} bpm` : 'No heart rate entries'} ·{' '}
                  {formatDiffBadge(summary.heartRateDiff, 'bpm', previous.avgHeartRateBpm)}
                </p>
              </div>
            </div>
            {expandedMetrics.heartRate ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {expandedMetrics.heartRate && (
            <div className="h-56 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={current.dailySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#1e293b' : '#e2e8f0'} />
                  <XAxis dataKey="dayLabel" tick={{ fontSize: 10 }} />
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11 }} width={40} />
                  <Tooltip formatter={(v: number) => [`${v} bpm`, 'Heart Rate']} />
                  <Line type="monotone" dataKey="heartRateBpm" stroke="#22D3EE" strokeWidth={2.4} connectNulls />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Energy Levels */}
        <section className="rounded-2xl border border-orange-300/40 bg-white/90 dark:bg-slate-900/85 p-6 shadow-sm space-y-4">
          <button
            type="button"
            onClick={() => toggleMetric('energy')}
            className="flex w-full items-center justify-between text-left"
          >
            <div className="flex items-center gap-2.5">
              <div className="rounded-xl bg-orange-100 dark:bg-orange-950/60 p-2 text-orange-700 dark:text-orange-300">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  Energy Levels (1–10 Scale)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Average: {current.avgEnergyLevel !== null ? `${current.avgEnergyLevel}/10` : 'No energy entries'} ·{' '}
                  {formatDiffBadge(summary.energyDiff, 'pts', previous.avgEnergyLevel)}
                </p>
              </div>
            </div>
            {expandedMetrics.energy ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {expandedMetrics.energy && (
            <div className="h-56 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={current.dailySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#1e293b' : '#e2e8f0'} />
                  <XAxis dataKey="dayLabel" tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 10]} tick={{ fontSize: 11 }} width={32} />
                  <Tooltip formatter={(v: number) => [`${v}/10`, 'Energy']} />
                  <Line type="monotone" dataKey="energyLevel" stroke="#FB923C" strokeWidth={2.4} connectNulls />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Symptom Summary + Source Entries */}
      <section className="rounded-2xl border border-amber-300/40 bg-white/90 dark:bg-slate-900/85 p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-amber-100 dark:bg-amber-950/60 p-2 text-amber-700 dark:text-amber-300">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Symptom Summary ({current.symptomCount} entry/entries)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {current.avgSymptomSeverity !== null
                  ? `Average self-rated severity: ${current.avgSymptomSeverity}/10`
                  : 'No symptom records logged in this date range.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('timeline')}
            className="text-xs font-bold text-sky-600 dark:text-amber-300 hover:underline"
          >
            Inspect &amp; Edit Source Entries in Timeline →
          </button>
        </div>

        {current.periodSymptoms.length > 0 && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {current.periodSymptoms.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onNavigate('symptoms')}
                className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-4 text-left hover:border-amber-400/60 transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{s.name}</span>
                  <span className="rounded-full bg-amber-100 dark:bg-amber-950/70 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:text-amber-200">
                    {s.severity}/10
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {s.date} · {s.duration}
                  {s.bodyRegion ? ` · Region: ${s.bodyRegion}` : ''}
                </p>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Weekly Highlights & Next Week Journaling Suggestions */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 p-6 shadow-sm space-y-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
            Weekly Highlights (Factual Observations)
          </h3>
          {summary.highlights.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Add wellness or symptom entries to generate factual highlights.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {summary.highlights.map((h) => (
                <li
                  key={h}
                  className="rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5 text-sm text-slate-700 dark:text-slate-200"
                >
                  • {h}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 p-6 shadow-sm space-y-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
            Next Week — Practical Journaling Ideas
          </h3>
          <ul className="space-y-2.5">
            {summary.nextWeekSuggestions.map((tip) => (
              <li
                key={tip}
                className="rounded-xl border border-emerald-200/60 dark:border-emerald-500/20 bg-emerald-50/50 dark:bg-emerald-950/25 p-3.5 text-sm text-slate-700 dark:text-slate-200"
              >
                • {tip}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
