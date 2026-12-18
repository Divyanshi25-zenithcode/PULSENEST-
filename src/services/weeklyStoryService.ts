import type { SymptomEntry, WellnessEntry } from '../types/health';

export interface WeeklyPeriodMetrics {
  startDate: string; // YYYY-MM-DD (local)
  endDate: string;   // YYYY-MM-DD (local)
  daysWithRecords: number;
  wellnessCount: number;
  symptomCount: number;
  avgSleepHours: number | null;
  totalActivityMinutes: number | null;
  avgHeartRateBpm: number | null;
  avgEnergyLevel: number | null;
  avgSymptomSeverity: number | null;
  highestActivityDays: Array<{ dateLabel: string; isoDate: string; minutes: number }>;
  dailySeries: Array<{
    isoDate: string;
    dayLabel: string;
    sleepHours: number | null;
    activityMinutes: number | null;
    heartRateBpm: number | null;
    energyLevel: number | null;
    symptomMaxSeverity: number | null;
  }>;
  periodWellness: WellnessEntry[];
  periodSymptoms: SymptomEntry[];
}

export interface WeeklyComparisonSummary {
  current: WeeklyPeriodMetrics;
  previous: WeeklyPeriodMetrics;
  sleepDiff: number | null;
  activityDiff: number | null;
  heartRateDiff: number | null;
  energyDiff: number | null;
  symptomCountDiff: number | null;
  overviewSentence: string;
  highlights: string[];
  nextWeekSuggestions: string[];
}

export function toLocalDateString(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function extractLocalDateFromTimestamp(timestamp: string): string {
  const parsed = new Date(timestamp);
  if (!Number.isNaN(parsed.getTime())) {
    return toLocalDateString(parsed);
  }
  return timestamp.slice(0, 10);
}

export function getPresetRange(preset: 'this-week' | 'last-week'): { start: string; end: string } {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  // Start week on Monday in user's local timezone
  const day = now.getDay(); // 0 = Sun, 1 = Mon ...
  const diffToMonday = day === 0 ? 6 : day - 1;
  const monday = new Date(now);
  monday.setDate(now.getDate() - diffToMonday);

  if (preset === 'this-week') {
    const end = new Date(monday);
    end.setDate(monday.getDate() + 6);
    return { start: toLocalDateString(monday), end: toLocalDateString(end) };
  }

  const prevMonday = new Date(monday);
  prevMonday.setDate(monday.getDate() - 7);
  const prevSunday = new Date(prevMonday);
  prevSunday.setDate(prevMonday.getDate() + 6);
  return { start: toLocalDateString(prevMonday), end: toLocalDateString(prevSunday) };
}

export function getPreviousComparableRange(startDate: string, endDate: string): {
  start: string;
  end: string;
} {
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  const spanDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000) + 1);
  const prevEnd = new Date(start);
  prevEnd.setDate(start.getDate() - 1);
  const prevStart = new Date(prevEnd);
  prevStart.setDate(prevEnd.getDate() - (spanDays - 1));
  return { start: toLocalDateString(prevStart), end: toLocalDateString(prevEnd) };
}

function enumerateDates(startDate: string, endDate: string): string[] {
  const dates: string[] = [];
  const curr = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(curr.getTime()) || Number.isNaN(end.getTime()) || curr > end) return dates;

  let guard = 0;
  while (curr <= end && guard < 90) {
    dates.push(toLocalDateString(curr));
    curr.setDate(curr.getDate() + 1);
    guard += 1;
  }
  return dates;
}

export function calculatePeriodMetrics(
  wellnessEntries: WellnessEntry[],
  symptomEntries: SymptomEntry[],
  startDate: string,
  endDate: string
): WeeklyPeriodMetrics {
  const periodWellness = wellnessEntries.filter((w) => {
    const d = extractLocalDateFromTimestamp(w.timestamp);
    return d >= startDate && d <= endDate;
  });

  const periodSymptoms = symptomEntries.filter(
    (s) => s.date >= startDate && s.date <= endDate
  );

  const datesWithAny = new Set<string>();
  periodWellness.forEach((w) => datesWithAny.add(extractLocalDateFromTimestamp(w.timestamp)));
  periodSymptoms.forEach((s) => datesWithAny.add(s.date));

  const avg = (nums: number[], decimals = 1): number | null => {
    if (nums.length === 0) return null;
    const sum = nums.reduce((a, b) => a + b, 0);
    return Number((sum / nums.length).toFixed(decimals));
  };

  const avgSleepHours = avg(periodWellness.map((w) => w.sleepHours), 1);
  const totalActivityMinutes =
    periodWellness.length > 0
      ? periodWellness.reduce((acc, w) => acc + w.activityMinutes, 0)
      : null;
  const avgHeartRateBpm = avg(periodWellness.map((w) => w.heartRateBpm), 0);
  const avgEnergyLevel = avg(periodWellness.map((w) => w.energyLevel), 1);
  const avgSymptomSeverity = avg(periodSymptoms.map((s) => s.severity), 1);

  // Aggregate activity per day for highest-activity highlights
  const actByDate = new Map<string, number>();
  periodWellness.forEach((w) => {
    const d = extractLocalDateFromTimestamp(w.timestamp);
    actByDate.set(d, (actByDate.get(d) ?? 0) + w.activityMinutes);
  });

  const highestActivityDays = Array.from(actByDate.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([isoDate, minutes]) => ({
      isoDate,
      dateLabel: new Date(`${isoDate}T12:00:00`).toLocaleDateString(undefined, {
        weekday: 'long',
      }),
      minutes,
    }));

  const dateList = enumerateDates(startDate, endDate);
  const dailySeries = dateList.map((isoDate) => {
    const dayW = periodWellness.filter((w) => extractLocalDateFromTimestamp(w.timestamp) === isoDate);
    const dayS = periodSymptoms.filter((s) => s.date === isoDate);
    const dayLabel = new Date(`${isoDate}T12:00:00`).toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });

    return {
      isoDate,
      dayLabel,
      sleepHours: avg(dayW.map((w) => w.sleepHours), 1),
      activityMinutes:
        dayW.length > 0 ? dayW.reduce((a, b) => a + b.activityMinutes, 0) : null,
      heartRateBpm: avg(dayW.map((w) => w.heartRateBpm), 0),
      energyLevel: avg(dayW.map((w) => w.energyLevel), 1),
      symptomMaxSeverity: dayS.length > 0 ? Math.max(...dayS.map((s) => s.severity)) : null,
    };
  });

  return {
    startDate,
    endDate,
    daysWithRecords: datesWithAny.size,
    wellnessCount: periodWellness.length,
    symptomCount: periodSymptoms.length,
    avgSleepHours,
    totalActivityMinutes,
    avgHeartRateBpm,
    avgEnergyLevel,
    avgSymptomSeverity,
    highestActivityDays,
    dailySeries,
    periodWellness,
    periodSymptoms,
  };
}

export function buildWeeklyComparison(
  wellnessEntries: WellnessEntry[],
  symptomEntries: SymptomEntry[],
  startDate: string,
  endDate: string
): WeeklyComparisonSummary {
  const current = calculatePeriodMetrics(wellnessEntries, symptomEntries, startDate, endDate);
  const prevRange = getPreviousComparableRange(startDate, endDate);
  const previous = calculatePeriodMetrics(
    wellnessEntries,
    symptomEntries,
    prevRange.start,
    prevRange.end
  );

  const sleepDiff =
    current.avgSleepHours !== null && previous.avgSleepHours !== null
      ? Number((current.avgSleepHours - previous.avgSleepHours).toFixed(1))
      : null;

  const activityDiff =
    current.totalActivityMinutes !== null && previous.totalActivityMinutes !== null
      ? current.totalActivityMinutes - previous.totalActivityMinutes
      : null;

  const heartRateDiff =
    current.avgHeartRateBpm !== null && previous.avgHeartRateBpm !== null
      ? Math.round(current.avgHeartRateBpm - previous.avgHeartRateBpm)
      : null;

  const energyDiff =
    current.avgEnergyLevel !== null && previous.avgEnergyLevel !== null
      ? Number((current.avgEnergyLevel - previous.avgEnergyLevel).toFixed(1))
      : null;

  const symptomCountDiff =
    current.daysWithRecords > 0 && previous.daysWithRecords > 0
      ? current.symptomCount - previous.symptomCount
      : null;

  // Factual plain-language overview sentence
  const parts: string[] = [];
  if (current.avgSleepHours !== null) {
    if (previous.avgSleepHours !== null) {
      parts.push(
        `Your recorded sleep averaged ${current.avgSleepHours} hours in this period, compared with ${previous.avgSleepHours} hours in the previous period.`
      );
    } else {
      parts.push(
        `Your recorded sleep averaged ${current.avgSleepHours} hours across ${current.wellnessCount} wellness log(s).`
      );
    }
  }
  if (current.highestActivityDays.length > 0) {
    const names = current.highestActivityDays.map((d) => d.dateLabel).join(' and ');
    parts.push(`Your highest logged activity was on ${names}.`);
  }
  if (current.symptomCount > 0) {
    parts.push(
      `You logged ${current.symptomCount} symptom record(s) with an average self-rated severity of ${current.avgSymptomSeverity}/10.`
    );
  }
  const overviewSentence =
    parts.length > 0
      ? parts.join(' ')
      : 'No wellness or symptom entries were recorded in this date range yet. Log entries in your journals to generate factual weekly observations.';

  // Up to 3 factual observations
  const highlights: string[] = [];
  if (current.daysWithRecords > 0) {
    highlights.push(
      `Entries were logged on ${current.daysWithRecords} distinct day(s) between ${current.startDate} and ${current.endDate}.`
    );
  }
  if (current.totalActivityMinutes !== null) {
    highlights.push(
      `Total recorded movement was ${current.totalActivityMinutes} minutes${
        activityDiff !== null
          ? ` (${activityDiff >= 0 ? '+' : ''}${activityDiff} min vs. prior period)`
          : ''
      }.`
    );
  }
  if (current.avgHeartRateBpm !== null && current.avgEnergyLevel !== null) {
    highlights.push(
      `Logged heart rate averaged ${current.avgHeartRateBpm} bpm alongside an average energy rating of ${current.avgEnergyLevel}/10.`
    );
  }

  // Practical non-diagnostic journaling suggestions
  const nextWeekSuggestions: string[] = [];
  if (current.daysWithRecords < 5) {
    nextWeekSuggestions.push(
      'Try logging sleep and energy at a consistent morning time on at least 5 days next week to make period-to-period comparisons clearer.'
    );
  } else {
    nextWeekSuggestions.push(
      'Continue keeping consistent timestamps on daily wellness entries so multi-week comparisons remain balanced.'
    );
  }
  if (current.symptomCount > 0) {
    nextWeekSuggestions.push(
      'Consider adding brief context notes (such as hydration, screen time, or rest) alongside symptom entries to discuss patterns clearly at your next clinician visit.'
    );
  } else {
    nextWeekSuggestions.push(
      'If any new physical sensations come up, record their duration and body region in the Body Map so your Visit Brief stays complete.'
    );
  }
  nextWeekSuggestions.push(
    'Review your Visit Brief before upcoming appointments to choose which factual logs and questions you want to bring.'
  );

  return {
    current,
    previous,
    sleepDiff,
    activityDiff,
    heartRateDiff,
    energyDiff,
    symptomCountDiff,
    overviewSentence,
    highlights: highlights.slice(0, 3),
    nextWeekSuggestions: nextWeekSuggestions.slice(0, 3),
  };
}

export function buildWeeklyStoryExportText(
  summary: WeeklyComparisonSummary,
  includeComparison: boolean
): string {
  const { current, previous } = summary;
  const lines: string[] = [
    'PULSENEST — WEEKLY HEALTH STORY',
    'Tagline: Your health, clearly understood.',
    `Date Range: ${current.startDate} to ${current.endDate}`,
    `Days with Records: ${current.daysWithRecords}`,
    'Notice: Factual self-tracking summary only. Not a medical diagnosis.',
    '='.repeat(64),
    '',
    'WEEKLY OVERVIEW',
    summary.overviewSentence,
    '',
    'KEY METRICS',
    `- Average Sleep: ${current.avgSleepHours !== null ? `${current.avgSleepHours} hrs` : 'No entries'}${
      includeComparison
        ? summary.sleepDiff !== null
          ? ` (vs ${previous.avgSleepHours} hrs prior: ${summary.sleepDiff >= 0 ? '+' : ''}${summary.sleepDiff} hrs)`
          : ' (More entries needed for a comparison.)'
        : ''
    }`,
    `- Total Activity: ${current.totalActivityMinutes !== null ? `${current.totalActivityMinutes} min` : 'No entries'}${
      includeComparison
        ? summary.activityDiff !== null
          ? ` (vs ${previous.totalActivityMinutes} min prior: ${summary.activityDiff >= 0 ? '+' : ''}${summary.activityDiff} min)`
          : ' (More entries needed for a comparison.)'
        : ''
    }`,
    `- Average Heart Rate: ${current.avgHeartRateBpm !== null ? `${current.avgHeartRateBpm} bpm` : 'No entries'}`,
    `- Average Energy Level: ${current.avgEnergyLevel !== null ? `${current.avgEnergyLevel}/10` : 'No entries'}`,
    `- Symptom Entries: ${current.symptomCount}${
      current.avgSymptomSeverity !== null ? ` (Avg severity ${current.avgSymptomSeverity}/10)` : ''
    }`,
    '',
    'WEEKLY HIGHLIGHTS',
    ...(summary.highlights.length > 0 ? summary.highlights.map((h) => `- ${h}`) : ['- No highlights yet.']),
    '',
    'JOURNALING IDEAS FOR NEXT WEEK',
    ...summary.nextWeekSuggestions.map((s) => `- ${s}`),
  ];
  return lines.join('\n');
}
