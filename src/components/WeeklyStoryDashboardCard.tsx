import React, { useMemo } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpenText,
  ClipboardList,
  HeartPulse,
  Moon,
  Zap,
} from 'lucide-react';
import { Line, LineChart, ResponsiveContainer, Tooltip } from 'recharts';
import { buildWeeklyComparison, getPresetRange } from '../services/weeklyStoryService';
import type { NavSection, SymptomEntry, WellnessEntry } from '../types/health';

interface WeeklyStoryDashboardCardProps {
  wellnessEntries: WellnessEntry[];
  symptomEntries: SymptomEntry[];
  reducedMotion: boolean;
  onNavigate: (section: NavSection) => void;
}

export const WeeklyStoryDashboardCard: React.FC<WeeklyStoryDashboardCardProps> = ({
  wellnessEntries,
  symptomEntries,
  reducedMotion,
  onNavigate,
}) => {
  const summary = useMemo(() => {
    const { start, end } = getPresetRange('this-week');
    return buildWeeklyComparison(wellnessEntries, symptomEntries, start, end);
  }, [wellnessEntries, symptomEntries]);

  const { current } = summary;
  const hasDemo =
    current.periodWellness.some((w) => w.isDemo) ||
    current.periodSymptoms.some((s) => s.isDemo);

  return (
    <section
      aria-labelledby="weekly-story-card-heading"
      className="rounded-2xl border border-amber-300/35 bg-gradient-to-br from-white/95 via-white/90 to-amber-50/45 dark:from-slate-900/90 dark:via-[#11182c]/90 dark:to-[#1a0d22]/90 p-6 shadow-sm space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-300/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-200">
              <BookOpenText className="h-3.5 w-3.5" />
              Weekly Health Story
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {current.startDate} → {current.endDate}
            </span>
            {hasDemo && (
              <span className="rounded-full bg-slate-200/80 dark:bg-slate-800 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600 dark:text-slate-300">
                Includes Demo Data
              </span>
            )}
          </div>
          <h2
            id="weekly-story-card-heading"
            className="text-lg font-bold text-slate-900 dark:text-slate-50 pt-1"
          >
            Your Week in Plain Language
          </h2>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {summary.overviewSentence}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('weekly-story')}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-sm hover:bg-amber-300 transition shrink-0"
        >
          <span>View Full Story</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* 4 Metric Tiles + Symptom Count + Mini Trend Sparkline */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-violet-300/40 bg-violet-50/70 dark:bg-violet-950/30 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-violet-700 dark:text-violet-300">
            <Moon className={`h-4 w-4 ${reducedMotion ? '' : 'animate-pulse-slow'}`} />
            <span>Avg Sleep</span>
          </div>
          <div className="mt-2 text-xl font-extrabold text-slate-900 dark:text-slate-50">
            {current.avgSleepHours !== null ? `${current.avgSleepHours} hrs` : '—'}
          </div>
        </div>

        <div className="rounded-xl border border-emerald-300/40 bg-emerald-50/70 dark:bg-emerald-950/30 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <Activity className={`h-4 w-4 ${reducedMotion ? '' : 'animate-pulse-slow'}`} />
            <span>Total Activity</span>
          </div>
          <div className="mt-2 text-xl font-extrabold text-slate-900 dark:text-slate-50">
            {current.totalActivityMinutes !== null ? `${current.totalActivityMinutes} min` : '—'}
          </div>
        </div>

        <div className="rounded-xl border border-cyan-300/40 bg-cyan-50/70 dark:bg-cyan-950/30 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-cyan-700 dark:text-cyan-300">
            <HeartPulse className={`h-4 w-4 ${reducedMotion ? '' : 'animate-pulse-slow'}`} />
            <span>Avg Heart Rate</span>
          </div>
          <div className="mt-2 text-xl font-extrabold text-slate-900 dark:text-slate-50">
            {current.avgHeartRateBpm !== null ? `${current.avgHeartRateBpm} bpm` : '—'}
          </div>
        </div>

        <div className="rounded-xl border border-orange-300/40 bg-orange-50/70 dark:bg-orange-950/30 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-orange-700 dark:text-orange-300">
            <Zap className={`h-4 w-4 ${reducedMotion ? '' : 'animate-pulse-slow'}`} />
            <span>Avg Energy</span>
          </div>
          <div className="mt-2 text-xl font-extrabold text-slate-900 dark:text-slate-50">
            {current.avgEnergyLevel !== null ? `${current.avgEnergyLevel}/10` : '—'}
          </div>
        </div>

        <div className="rounded-xl border border-amber-300/45 bg-amber-50/70 dark:bg-amber-950/30 p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-bold text-amber-800 dark:text-amber-300">
            <span className="inline-flex items-center gap-1.5">
              <ClipboardList className="h-4 w-4" />
              Symptoms
            </span>
            <span>{current.symptomCount}</span>
          </div>
          <div className="mt-2 h-10 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={current.dailySeries}>
                <Tooltip
                  contentStyle={{ fontSize: '10px', borderRadius: '8px' }}
                  formatter={(v: number) => [`${v} hrs`, 'Sleep']}
                />
                <Line
                  type="monotone"
                  dataKey="sleepHours"
                  stroke="#A78BFA"
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
};
