import React, { useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  BookOpenText,
  Box,
  CalendarClock,
  ClipboardList,
  FileText,
  HeartPulse,
  Moon,
  PlusCircle,
  Search,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { WeeklyStoryDashboardCard } from '../components/WeeklyStoryDashboardCard';
import { BODY_REGION_MAP } from '../data/bodyRegions';
import type { NavSection, SymptomEntry, ThemeMode, WellnessEntry } from '../types/health';

interface DashboardPageProps {
  wellnessEntries: WellnessEntry[];
  symptomEntries: SymptomEntry[];
  theme: ThemeMode;
  reducedMotion: boolean;
  onNavigate: (section: NavSection) => void;
  onLoadDemo: () => void;
}

type MetricKey = 'heartRateBpm' | 'sleepHours' | 'activityMinutes' | 'energyLevel';

const METRIC_META: Record<
  MetricKey,
  { label: string; unit: string; color: string; gradientId: string }
> = {
  heartRateBpm: {
    label: 'Heart Rate',
    unit: 'bpm',
    color: '#10B981',
    gradientId: 'gradHr',
  },
  sleepHours: {
    label: 'Sleep Duration',
    unit: 'hrs',
    color: '#8B5CF6',
    gradientId: 'gradSleep',
  },
  activityMinutes: {
    label: 'Daily Activity',
    unit: 'min',
    color: '#0EA5E9',
    gradientId: 'gradAct',
  },
  energyLevel: {
    label: 'Self-Reported Energy',
    unit: '/10',
    color: '#F97316',
    gradientId: 'gradEnergy',
  },
};

export const DashboardPage: React.FC<DashboardPageProps> = ({
  wellnessEntries,
  symptomEntries,
  theme,
  reducedMotion,
  onNavigate,
  onLoadDemo,
}) => {
  const [rangeDays, setRangeDays] = useState<7 | 30>(7);
  const [selectedMetric, setSelectedMetric] = useState<MetricKey>('heartRateBpm');

  const sortedEntries = useMemo(
    () =>
      [...wellnessEntries].sort(
        (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      ),
    [wellnessEntries]
  );

  const latest = sortedEntries[sortedEntries.length - 1];
  const previous = sortedEntries.length > 1 ? sortedEntries[sortedEntries.length - 2] : undefined;

  const chartData = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - rangeDays);
    return sortedEntries
      .filter((entry) => new Date(entry.timestamp) >= cutoff)
      .map((entry) => ({
        ...entry,
        shortDate: new Date(entry.timestamp).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        }),
      }));
  }, [sortedEntries, rangeDays]);

  const metricInfo = METRIC_META[selectedMetric];
  const hasDemoEntries = wellnessEntries.some((e) => e.isDemo);

  const formatDelta = (curr?: number, prev?: number, unit = '') => {
    if (curr === undefined || prev === undefined) return 'No prior log yet';
    const diff = Number((curr - prev).toFixed(1));
    if (diff === 0) return `Same as prior log`;
    return `${diff > 0 ? '+' : ''}${diff}${unit ? ` ${unit}` : ''} vs prior log`;
  };

  const snapshotCards = [
    {
      title: 'Heart Rate',
      value: latest ? `${latest.heartRateBpm}` : '—',
      unit: 'bpm',
      delta: formatDelta(latest?.heartRateBpm, previous?.heartRateBpm, 'bpm'),
      icon: HeartPulse,
      accentBg:
        'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-300/60 dark:border-emerald-500/30',
      iconColor: 'text-emerald-700 dark:text-emerald-300',
      isDemo: latest?.isDemo,
    },
    {
      title: 'Sleep Duration',
      value: latest ? `${latest.sleepHours}` : '—',
      unit: 'hrs',
      delta: formatDelta(latest?.sleepHours, previous?.sleepHours, 'hrs'),
      icon: Moon,
      accentBg:
        'bg-violet-50/90 dark:bg-violet-950/35 border-violet-300/60 dark:border-violet-500/30',
      iconColor: 'text-violet-700 dark:text-violet-300',
      isDemo: latest?.isDemo,
    },
    {
      title: 'Daily Activity',
      value: latest ? `${latest.activityMinutes}` : '—',
      unit: 'min',
      delta: formatDelta(latest?.activityMinutes, previous?.activityMinutes, 'min'),
      icon: Activity,
      accentBg: 'bg-sky-50/90 dark:bg-sky-950/35 border-sky-300/60 dark:border-sky-500/30',
      iconColor: 'text-sky-700 dark:text-sky-300',
      isDemo: latest?.isDemo,
    },
    {
      title: 'Energy Level',
      value: latest ? `${latest.energyLevel}` : '—',
      unit: '/ 10',
      delta: formatDelta(latest?.energyLevel, previous?.energyLevel, 'pts'),
      icon: Zap,
      accentBg:
        'bg-orange-50/90 dark:bg-orange-950/35 border-orange-300/60 dark:border-orange-500/30',
      iconColor: 'text-orange-700 dark:text-orange-300',
      isDemo: latest?.isDemo,
    },
  ];

  const quickActions: Array<{
    label: string;
    desc: string;
    section: NavSection;
    icon: React.ComponentType<{ className?: string }>;
    tone: string;
  }> = [
    {
      label: 'Log wellness data',
      desc: 'Add heart rate, sleep & activity',
      section: 'wellness',
      icon: PlusCircle,
      tone: 'hover:border-emerald-400/70',
    },
    {
      label: 'Open 3D Body Map',
      desc: 'Select an anatomical region & log symptoms',
      section: 'body-map',
      icon: Box,
      tone: 'hover:border-cyan-400/70',
    },
    {
      label: 'View Health Timeline',
      desc: 'Browse chronological wellness & symptoms',
      section: 'timeline',
      icon: CalendarClock,
      tone: 'hover:border-amber-400/70',
    },
    {
      label: 'Weekly Health Story',
      desc: 'Plain-language week-over-week summary',
      section: 'weekly-story',
      icon: BookOpenText,
      tone: 'hover:border-violet-400/70',
    },
    {
      label: 'Add symptoms',
      desc: 'Record date, duration & 1–10 severity',
      section: 'symptoms',
      icon: ClipboardList,
      tone: 'hover:border-orange-400/70',
    },
    {
      label: 'Explain a medical term',
      desc: 'Plain-language glossary & questions',
      section: 'explainer',
      icon: BookOpen,
      tone: 'hover:border-violet-400/70',
    },
    {
      label: 'Explore research',
      desc: 'Search PubMed, WHO, CDC & trials',
      section: 'research',
      icon: Search,
      tone: 'hover:border-sky-400/70',
    },
    {
      label: 'Prepare for a doctor visit',
      desc: 'Build & export your Visit Brief',
      section: 'visit-brief',
      icon: FileText,
      tone: 'hover:border-amber-400/70',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Health Snapshot Section */}
      <section aria-labelledby="snapshot-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="snapshot-heading"
              className="text-lg font-bold text-slate-900 dark:text-slate-100"
            >
              Health Snapshot
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Personal wellness observations only — logged metrics do not compute a medical health score.
            </p>
          </div>
          {hasDemoEntries && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-100/80 dark:bg-amber-950/50 px-3.5 py-1 text-xs font-semibold text-amber-800 dark:text-amber-200">
              <Sparkles className="h-3.5 w-3.5" />
              Includes Synthetic Demo Data
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {snapshotCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className={`rounded-2xl border p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${card.accentBg}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`rounded-xl bg-white/85 dark:bg-slate-900/75 p-2.5 ${card.iconColor}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      {card.title}
                    </span>
                  </div>
                  {card.isDemo && (
                    <span className="rounded-md bg-white/80 dark:bg-slate-900/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      Demo Data
                    </span>
                  )}
                </div>

                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-50">
                    {card.value}
                  </span>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {card.unit}
                  </span>
                </div>

                <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">{card.delta}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Weekly Health Story Card */}
      <WeeklyStoryDashboardCard
        wellnessEntries={wellnessEntries}
        symptomEntries={symptomEntries}
        reducedMotion={reducedMotion}
        onNavigate={onNavigate}
      />

      {/* Full-Width Health Trends Chart Section */}
      <section
        aria-labelledby="trends-heading"
        className="rounded-2xl border border-slate-200/80 dark:border-amber-300/20 bg-white/90 dark:bg-slate-900/85 p-6 shadow-sm backdrop-blur-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-sky-100 dark:bg-sky-950/60 p-2.5 text-sky-600 dark:text-sky-300">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="trends-heading"
                className="text-lg font-bold text-slate-900 dark:text-slate-100"
              >
                Health Trends
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {metricInfo.label} ({metricInfo.unit}) · {chartData.length} log(s) in the last{' '}
                {rangeDays} days
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select wellness metric">
              {(Object.keys(METRIC_META) as MetricKey[]).map((key) => {
                const active = selectedMetric === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedMetric(key)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-amber-300 dark:text-slate-950 shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {METRIC_META[key].label}
                  </button>
                );
              })}
            </div>

            <div
              className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-1"
              role="group"
              aria-label="Select chart time range"
            >
              {([7, 30] as const).map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setRangeDays(days)}
                  className={`rounded-lg px-3.5 py-1 text-xs font-semibold transition ${
                    rangeDays === days
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-amber-200'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {days}d
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 h-80 w-full">
          {chartData.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                No wellness logs in the selected {rangeDays}-day window.
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Add a wellness entry or load synthetic demo entries to explore interactive charts.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('wellness')}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition"
                >
                  Log Wellness Entry
                </button>
                <button
                  type="button"
                  onClick={onLoadDemo}
                  className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Load Demo Data
                </button>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 12, right: 18, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id={metricInfo.gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={metricInfo.color} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={metricInfo.color} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={theme === 'dark' ? '#1e293b' : '#e2e8f0'}
                />
                <XAxis
                  dataKey="shortDate"
                  tick={{ fontSize: 11, fill: theme === 'dark' ? '#94a3b8' : '#475569' }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: theme === 'dark' ? '#94a3b8' : '#475569' }}
                  width={46}
                  unit={selectedMetric === 'energyLevel' ? '' : ` ${metricInfo.unit}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                    borderColor: theme === 'dark' ? '#334155' : '#e2e8f0',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: theme === 'dark' ? '#f8fafc' : '#0f172a',
                  }}
                  formatter={(value: number) => [`${value} ${metricInfo.unit}`, metricInfo.label]}
                />
                <Area
                  type="monotone"
                  dataKey={selectedMetric}
                  stroke={metricInfo.color}
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill={`url(#${metricInfo.gradientId})`}
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* Quick Actions & Recent Symptoms Overview */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        <section aria-labelledby="quick-actions-heading" className="lg:col-span-8 space-y-4">
          <h2
            id="quick-actions-heading"
            className="text-lg font-bold text-slate-900 dark:text-slate-100"
          >
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => onNavigate(action.section)}
                  className={`flex flex-col items-start rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${action.tone}`}
                >
                  <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-2.5 text-slate-700 dark:text-amber-300">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="mt-3.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                    {action.label}
                  </span>
                  <span className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {action.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Recent Symptom Snapshot */}
        <section className="lg:col-span-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Recent Symptom Notes ({symptomEntries.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('symptoms')}
              className="text-xs font-semibold text-sky-600 dark:text-amber-300 hover:underline"
            >
              Manage →
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Factual user-logged records synchronized with Body Map and Health Timeline.
          </p>

          {symptomEntries.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
              No symptoms logged yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {[...symptomEntries]
                .sort((a, b) => b.date.localeCompare(a.date))
                .slice(0, 5)
                .map((sym) => (
                  <li
                    key={sym.id}
                    className="rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/55 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                        {sym.name}
                      </span>
                      <span className="rounded-full bg-orange-100 dark:bg-orange-950/70 px-2.5 py-0.5 text-[11px] font-bold text-orange-700 dark:text-orange-300">
                        {sym.severity}/10
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>
                        {sym.date} · {sym.duration}
                      </span>
                      {sym.bodyRegion && (
                        <span className="rounded-md bg-cyan-100 dark:bg-cyan-950/60 px-2 py-0.5 text-[10px] font-semibold text-cyan-800 dark:text-cyan-200">
                          {BODY_REGION_MAP[sym.bodyRegion].label}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
