import React, { useMemo, useState } from 'react';
import {
  Activity,
  Calendar,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Edit3,
  HeartPulse,
  Moon,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { BODY_REGIONS, BODY_REGION_MAP } from '../data/bodyRegions';
import {
  calculatePeriodMetrics,
  extractLocalDateFromTimestamp,
  toLocalDateString,
} from '../services/weeklyStoryService';
import type { BodyRegionId, NavSection, SymptomEntry, WellnessEntry } from '../types/health';

type TimelineFilter = 'all' | 'wellness' | 'symptoms' | 'sleep' | 'activity' | 'heart-rate';
type DateRangePreset = '7d' | '30d' | 'custom';

interface TimelineItem {
  id: string;
  kind: 'wellness' | 'symptom';
  date: string; // YYYY-MM-DD
  sortKey: string;
  wellness?: WellnessEntry;
  symptom?: SymptomEntry;
}

interface HealthTimelinePageProps {
  wellnessEntries: WellnessEntry[];
  symptomEntries: SymptomEntry[];
  onUpdateWellness: (entry: WellnessEntry) => void;
  onDeleteWellness: (id: string) => void;
  onUpdateSymptom: (entry: SymptomEntry) => void;
  onDeleteSymptom: (id: string) => void;
  onNavigate: (section: NavSection) => void;
}

export const HealthTimelinePage: React.FC<HealthTimelinePageProps> = ({
  wellnessEntries,
  symptomEntries,
  onUpdateWellness,
  onDeleteWellness,
  onUpdateSymptom,
  onDeleteSymptom,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<TimelineFilter>('all');
  const [datePreset, setDatePreset] = useState<DateRangePreset>('30d');
  const todayStr = toLocalDateString(new Date());
  const defaultStart = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 29);
    return toLocalDateString(d);
  })();
  const [customStart, setCustomStart] = useState(defaultStart);
  const [customEnd, setCustomEnd] = useState(todayStr);

  // Expanded date groups & currently inspected/edited entry
  const [collapsedDates, setCollapsedDates] = useState<Record<string, boolean>>({});
  const [activeItem, setActiveItem] = useState<TimelineItem | null>(null);
  const [editMode, setEditMode] = useState(false);

  // Edit form fields
  const [wHr, setWHr] = useState('70');
  const [wSleep, setWSleep] = useState('7.5');
  const [wAct, setWAct] = useState('40');
  const [wEnergy, setWEnergy] = useState('7');
  const [wNotes, setWNotes] = useState('');

  const [sName, setSName] = useState('');
  const [sDate, setSDate] = useState(todayStr);
  const [sSeverity, setSSeverity] = useState(4);
  const [sDuration, setSDuration] = useState('');
  const [sRegion, setSRegion] = useState<string>('');
  const [sNotes, setSNotes] = useState('');

  const { startDate, endDate } = useMemo(() => {
    if (datePreset === 'custom') {
      return {
        startDate: customStart <= customEnd ? customStart : customEnd,
        endDate: customEnd >= customStart ? customEnd : customStart,
      };
    }
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - (datePreset === '7d' ? 6 : 29));
    return {
      startDate: toLocalDateString(start),
      endDate: toLocalDateString(end),
    };
  }, [datePreset, customStart, customEnd]);

  // Weekly factual summary card metrics (rolling 7 days ending today)
  const weeklySummary = useMemo(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 6);
    return calculatePeriodMetrics(
      wellnessEntries,
      symptomEntries,
      toLocalDateString(start),
      toLocalDateString(end)
    );
  }, [wellnessEntries, symptomEntries]);

  const groupedByDate = useMemo(() => {
    const items: TimelineItem[] = [];

    if (filter !== 'symptoms') {
      wellnessEntries.forEach((w) => {
        const d = extractLocalDateFromTimestamp(w.timestamp);
        if (d >= startDate && d <= endDate) {
          items.push({
            id: `tl-w-${w.id}`,
            kind: 'wellness',
            date: d,
            sortKey: w.timestamp,
            wellness: w,
          });
        }
      });
    }

    if (filter === 'all' || filter === 'symptoms') {
      symptomEntries.forEach((s) => {
        if (s.date >= startDate && s.date <= endDate) {
          items.push({
            id: `tl-s-${s.id}`,
            kind: 'symptom',
            date: s.date,
            sortKey: `${s.date}T23:59`,
            symptom: s,
          });
        }
      });
    }

    items.sort((a, b) => b.sortKey.localeCompare(a.sortKey));

    const map = new Map<string, TimelineItem[]>();
    items.forEach((it) => {
      const list = map.get(it.date) ?? [];
      list.push(it);
      map.set(it.date, list);
    });

    return Array.from(map.entries());
  }, [wellnessEntries, symptomEntries, filter, startDate, endDate]);

  const openEntryModal = (item: TimelineItem) => {
    setActiveItem(item);
    setEditMode(false);
    if (item.wellness) {
      setWHr(String(item.wellness.heartRateBpm));
      setWSleep(String(item.wellness.sleepHours));
      setWAct(String(item.wellness.activityMinutes));
      setWEnergy(String(item.wellness.energyLevel));
      setWNotes(item.wellness.notes || '');
    } else if (item.symptom) {
      setSName(item.symptom.name);
      setSDate(item.symptom.date);
      setSSeverity(item.symptom.severity);
      setSDuration(item.symptom.duration);
      setSRegion(item.symptom.bodyRegion || '');
      setSNotes(item.symptom.notes || '');
    }
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem) return;

    if (activeItem.wellness) {
      const updated: WellnessEntry = {
        ...activeItem.wellness,
        heartRateBpm: Math.min(220, Math.max(30, Math.round(Number(wHr) || 70))),
        sleepHours: Math.min(24, Math.max(0, Number((Number(wSleep) || 0).toFixed(1)))),
        activityMinutes: Math.min(1440, Math.max(0, Math.round(Number(wAct) || 0))),
        energyLevel: Math.min(10, Math.max(1, Math.round(Number(wEnergy) || 5))),
        notes: wNotes.trim() || undefined,
        isDemo: false,
      };
      onUpdateWellness(updated);
      setActiveItem({ ...activeItem, wellness: updated });
      setEditMode(false);
    } else if (activeItem.symptom) {
      const updated: SymptomEntry = {
        ...activeItem.symptom,
        name: sName.trim() || activeItem.symptom.name,
        date: sDate,
        severity: Math.min(10, Math.max(1, sSeverity)),
        duration: sDuration.trim() || activeItem.symptom.duration,
        bodyRegion: (sRegion as BodyRegionId) || undefined,
        notes: sNotes.trim() || undefined,
        isDemo: false,
      };
      onUpdateSymptom(updated);
      setActiveItem({ ...activeItem, date: updated.date, symptom: updated });
      setEditMode(false);
    }
  };

  const handleDeleteActive = () => {
    if (!activeItem) return;
    if (activeItem.wellness) {
      onDeleteWellness(activeItem.wellness.id);
    } else if (activeItem.symptom) {
      onDeleteSymptom(activeItem.symptom.id);
    }
    setActiveItem(null);
  };

  const getNodeTheme = (item: TimelineItem) => {
    if (item.kind === 'symptom') {
      return {
        dot: 'bg-amber-400 shadow-[0_0_12px_rgba(245,198,108,0.8)]',
        border: 'border-amber-400/45 hover:border-amber-300',
        badge: 'bg-amber-400/15 text-amber-700 dark:text-amber-300 border-amber-400/35',
        label: 'Symptom',
      };
    }
    if (filter === 'sleep') {
      return {
        dot: 'bg-violet-400 shadow-[0_0_12px_rgba(196,181,253,0.8)]',
        border: 'border-violet-400/45 hover:border-violet-300',
        badge: 'bg-violet-400/15 text-violet-700 dark:text-violet-300 border-violet-400/35',
        label: 'Sleep',
      };
    }
    if (filter === 'activity') {
      return {
        dot: 'bg-emerald-400 shadow-[0_0_12px_rgba(110,231,183,0.8)]',
        border: 'border-emerald-400/45 hover:border-emerald-300',
        badge: 'bg-emerald-400/15 text-emerald-700 dark:text-emerald-300 border-emerald-400/35',
        label: 'Activity',
      };
    }
    return {
      dot: 'bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.8)]',
      border: 'border-cyan-400/45 hover:border-cyan-300',
      badge: 'bg-cyan-400/15 text-cyan-700 dark:text-cyan-300 border-cyan-400/35',
      label: 'Wellness',
    };
  };

  return (
    <div className="space-y-8">
      {/* Weekly Factual Summary Card */}
      <section className="rounded-2xl border border-amber-300/35 bg-gradient-to-br from-white/95 to-amber-50/50 dark:from-slate-900/90 dark:to-[#160c1d]/90 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-400/20 p-2.5 text-amber-700 dark:text-amber-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                7-Day Timeline Summary
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Factual calculations from your recorded entries ({weeklySummary.startDate} to {weeklySummary.endDate})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('weekly-story')}
            className="rounded-xl border border-amber-400/45 bg-amber-400/15 px-4 py-2 text-xs font-bold text-amber-800 dark:text-amber-200 hover:bg-amber-400/25 transition"
          >
            Open Weekly Health Story →
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-violet-300/40 bg-violet-50/70 dark:bg-violet-950/30 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
              Avg Sleep
            </div>
            <div className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-slate-50">
              {weeklySummary.avgSleepHours !== null ? `${weeklySummary.avgSleepHours} hrs` : '—'}
            </div>
          </div>

          <div className="rounded-xl border border-emerald-300/40 bg-emerald-50/70 dark:bg-emerald-950/30 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              Total Activity
            </div>
            <div className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-slate-50">
              {weeklySummary.totalActivityMinutes !== null
                ? `${weeklySummary.totalActivityMinutes} min`
                : '—'}
            </div>
          </div>

          <div className="rounded-xl border border-cyan-300/40 bg-cyan-50/70 dark:bg-cyan-950/30 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
              Avg Heart Rate
            </div>
            <div className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-slate-50">
              {weeklySummary.avgHeartRateBpm !== null ? `${weeklySummary.avgHeartRateBpm} bpm` : '—'}
            </div>
          </div>

          <div className="rounded-xl border border-amber-300/40 bg-amber-50/70 dark:bg-amber-950/30 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              Symptom Entries
            </div>
            <div className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-slate-50">
              {weeklySummary.symptomCount}
            </div>
          </div>
        </div>
      </section>

      {/* Filters & Date Selection */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/80 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter timeline records">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'wellness', label: 'Wellness' },
                { id: 'symptoms', label: 'Symptoms' },
                { id: 'sleep', label: 'Sleep' },
                { id: 'activity', label: 'Activity' },
                { id: 'heart-rate', label: 'Heart Rate' },
              ] as Array<{ id: TimelineFilter; label: string }>
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  filter === btn.id
                    ? 'bg-slate-900 text-white dark:bg-amber-300 dark:text-slate-950'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: '7d', label: 'Last 7 days' },
                { id: '30d', label: 'Last 30 days' },
                { id: 'custom', label: 'Custom range' },
              ] as Array<{ id: DateRangePreset; label: string }>
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setDatePreset(p.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  datePreset === p.id
                    ? 'border border-amber-400 bg-amber-400/20 text-amber-800 dark:text-amber-200'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {datePreset === 'custom' && (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-2">
              From:
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
              />
            </label>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-2">
              To:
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

      {/* Vertical Glowing Timeline */}
      {groupedByDate.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 p-12 text-center space-y-4">
          <Calendar className="mx-auto h-10 w-10 text-amber-400" />
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              No records found for this date window
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Try expanding your date range, changing filters, or logging a new wellness or symptom entry.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('wellness')}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
            >
              Log Wellness Entry
            </button>
            <button
              type="button"
              onClick={() => onNavigate('body-map')}
              className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950"
            >
              Open Body Map
            </button>
          </div>
        </div>
      ) : (
        <div className="relative pl-6 sm:pl-9 space-y-7">
          {/* Glowing Golden Vertical Spine */}
          <div
            className="pointer-events-none absolute left-2.5 sm:left-4 top-3 bottom-3 w-0.5 bg-gradient-to-b from-amber-300 via-amber-400/70 to-amber-500/20 shadow-[0_0_14px_rgba(233,180,100,0.65)]"
            aria-hidden="true"
          />

          {groupedByDate.map(([dateKey, dayItems]) => {
            const isCollapsed = Boolean(collapsedDates[dateKey]);
            const prettyDate = new Date(`${dateKey}T12:00:00`).toLocaleDateString(undefined, {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <div key={dateKey} className="relative space-y-3">
                {/* Date Node on Spine */}
                <div
                  className="absolute -left-[19px] sm:-left-[23px] top-2.5 h-3.5 w-3.5 rounded-full border-2 border-slate-950 bg-amber-300 shadow-[0_0_14px_rgba(245,198,108,0.9)]"
                  aria-hidden="true"
                />

                <button
                  type="button"
                  onClick={() =>
                    setCollapsedDates((prev) => ({ ...prev, [dateKey]: !prev[dateKey] }))
                  }
                  className="flex w-full items-center justify-between rounded-2xl border border-amber-300/30 bg-white/90 dark:bg-slate-900/85 px-5 py-3 text-left shadow-sm hover:border-amber-300/60 transition"
                >
                  <div className="flex items-center gap-2.5">
                    {isCollapsed ? (
                      <ChevronRight className="h-4 w-4 text-amber-500" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-amber-500" />
                    )}
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {prettyDate}
                    </span>
                  </div>
                  <span className="rounded-full bg-amber-400/15 px-3 py-0.5 text-xs font-semibold text-amber-800 dark:text-amber-200">
                    {dayItems.length} {dayItems.length === 1 ? 'record' : 'records'}
                  </span>
                </button>

                {!isCollapsed && (
                  <div className="space-y-3 pl-1">
                    {dayItems.map((item) => {
                      const style = getNodeTheme(item);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => openEntryModal(item)}
                          className={`group relative flex w-full flex-col gap-2 rounded-2xl border bg-white/90 dark:bg-slate-900/80 p-5 text-left shadow-sm transition hover:-translate-y-0.5 ${style.border}`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <span className={`h-2.5 w-2.5 rounded-full ${style.dot}`} />
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${style.badge}`}
                              >
                                {style.label}
                              </span>
                              {item.wellness && (
                                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                  {new Date(item.wellness.timestamp).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                              )}
                              {(item.wellness?.isDemo || item.symptom?.isDemo) && (
                                <span className="rounded-md bg-slate-200/80 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600 dark:text-slate-300">
                                  Demo Data
                                </span>
                              )}
                            </div>

                            <span className="text-xs font-semibold text-sky-600 dark:text-amber-300 opacity-80 group-hover:opacity-100">
                              Inspect / Edit →
                            </span>
                          </div>

                          {item.wellness && (
                            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-xs pt-1">
                              {(filter === 'all' || filter === 'wellness' || filter === 'heart-rate') && (
                                <div className="flex items-center gap-1.5 rounded-xl bg-cyan-50/70 dark:bg-cyan-950/30 px-3 py-2">
                                  <HeartPulse className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-300" />
                                  <span>{item.wellness.heartRateBpm} bpm</span>
                                </div>
                              )}
                              {(filter === 'all' || filter === 'wellness' || filter === 'sleep') && (
                                <div className="flex items-center gap-1.5 rounded-xl bg-violet-50/70 dark:bg-violet-950/30 px-3 py-2">
                                  <Moon className="h-3.5 w-3.5 text-violet-600 dark:text-violet-300" />
                                  <span>{item.wellness.sleepHours} hrs</span>
                                </div>
                              )}
                              {(filter === 'all' || filter === 'wellness' || filter === 'activity') && (
                                <div className="flex items-center gap-1.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 px-3 py-2">
                                  <Activity className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-300" />
                                  <span>{item.wellness.activityMinutes} min</span>
                                </div>
                              )}
                              {(filter === 'all' || filter === 'wellness') && (
                                <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/70 px-3 py-2">
                                  <span>Energy: {item.wellness.energyLevel}/10</span>
                                </div>
                              )}
                            </div>
                          )}

                          {item.symptom && (
                            <div className="space-y-1.5 pt-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <ClipboardList className="h-4 w-4 text-amber-500" />
                                <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                  {item.symptom.name}
                                </span>
                                <span className="rounded-full bg-amber-100 dark:bg-amber-950/70 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:text-amber-200">
                                  Severity {item.symptom.severity}/10
                                </span>
                                {item.symptom.bodyRegion && (
                                  <span className="rounded-full bg-cyan-100 dark:bg-cyan-950/60 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-800 dark:text-cyan-200">
                                    Region: {BODY_REGION_MAP[item.symptom.bodyRegion].label}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-600 dark:text-slate-400">
                                Duration: {item.symptom.duration}
                                {item.symptom.notes ? ` · ${item.symptom.notes}` : ''}
                              </p>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Full Record Modal with Inline Edit & Delete */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Timeline record details"
        >
          <div className="w-full max-w-lg rounded-2xl border border-amber-300/35 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                {activeItem.kind === 'wellness' ? 'Wellness Record Details' : 'Symptom Record Details'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label="Close entry dialog"
                className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!editMode ? (
              <div className="space-y-4">
                {activeItem.wellness && (
                  <div className="space-y-3 text-sm">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Logged: {new Date(activeItem.wellness.timestamp).toLocaleString()}
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
                        Heart Rate: <strong>{activeItem.wellness.heartRateBpm} bpm</strong>
                      </div>
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
                        Sleep: <strong>{activeItem.wellness.sleepHours} hrs</strong>
                      </div>
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
                        Activity: <strong>{activeItem.wellness.activityMinutes} min</strong>
                      </div>
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
                        Energy: <strong>{activeItem.wellness.energyLevel}/10</strong>
                      </div>
                    </div>
                    {activeItem.wellness.notes && (
                      <p className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3 text-xs text-slate-700 dark:text-slate-300">
                        {activeItem.wellness.notes}
                      </p>
                    )}
                  </div>
                )}

                {activeItem.symptom && (
                  <div className="space-y-3 text-sm">
                    <div className="text-base font-bold text-slate-900 dark:text-slate-50">
                      {activeItem.symptom.name}
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="rounded-full bg-amber-100 dark:bg-amber-950/70 px-3 py-1 font-bold text-amber-800 dark:text-amber-200">
                        Severity {activeItem.symptom.severity}/10
                      </span>
                      <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1">
                        Date: {activeItem.symptom.date}
                      </span>
                      <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1">
                        Duration: {activeItem.symptom.duration}
                      </span>
                      {activeItem.symptom.bodyRegion && (
                        <span className="rounded-full bg-cyan-100 dark:bg-cyan-950/60 px-3 py-1 font-semibold text-cyan-800 dark:text-cyan-200">
                          Region: {BODY_REGION_MAP[activeItem.symptom.bodyRegion].label}
                        </span>
                      )}
                    </div>
                    {activeItem.symptom.notes && (
                      <p className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3 text-xs text-slate-700 dark:text-slate-300">
                        {activeItem.symptom.notes}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap justify-between gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleDeleteActive}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 dark:border-rose-500/40 px-4 py-2 text-xs font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Entry
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditMode(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit Entry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveEdit} className="space-y-4">
                {activeItem.wellness ? (
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <label className="space-y-1">
                      <span>Heart Rate (bpm)</span>
                      <input
                        type="number"
                        min={30}
                        max={220}
                        value={wHr}
                        onChange={(e) => setWHr(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                      />
                    </label>
                    <label className="space-y-1">
                      <span>Sleep (hrs)</span>
                      <input
                        type="number"
                        step="0.1"
                        min={0}
                        max={24}
                        value={wSleep}
                        onChange={(e) => setWSleep(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                      />
                    </label>
                    <label className="space-y-1">
                      <span>Activity (min)</span>
                      <input
                        type="number"
                        min={0}
                        max={1440}
                        value={wAct}
                        onChange={(e) => setWAct(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                      />
                    </label>
                    <label className="space-y-1">
                      <span>Energy (1–10)</span>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={wEnergy}
                        onChange={(e) => setWEnergy(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                      />
                    </label>
                    <label className="col-span-2 space-y-1">
                      <span>Notes</span>
                      <textarea
                        rows={2}
                        value={wNotes}
                        onChange={(e) => setWNotes(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="space-y-3 text-xs">
                    <label className="block space-y-1">
                      <span>Symptom Name</span>
                      <input
                        type="text"
                        value={sName}
                        onChange={(e) => setSName(e.target.value)}
                        required
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="space-y-1">
                        <span>Date</span>
                        <input
                          type="date"
                          value={sDate}
                          onChange={(e) => setSDate(e.target.value)}
                          required
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                        />
                      </label>
                      <label className="space-y-1">
                        <span>Duration</span>
                        <input
                          type="text"
                          value={sDuration}
                          onChange={(e) => setSDuration(e.target.value)}
                          required
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="space-y-1">
                        <span>Severity: {sSeverity}/10</span>
                        <input
                          type="range"
                          min={1}
                          max={10}
                          value={sSeverity}
                          onChange={(e) => setSSeverity(Number(e.target.value))}
                          className="w-full accent-amber-400"
                        />
                      </label>
                      <label className="space-y-1">
                        <span>Body Region (Optional)</span>
                        <select
                          value={sRegion}
                          onChange={(e) => setSRegion(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                        >
                          <option value="">General / Unspecified</option>
                          {BODY_REGIONS.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <label className="block space-y-1">
                      <span>Notes</span>
                      <textarea
                        rows={2}
                        value={sNotes}
                        onChange={(e) => setSNotes(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                      />
                    </label>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditMode(false)}
                    className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
