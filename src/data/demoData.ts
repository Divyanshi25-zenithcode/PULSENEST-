import type { DemoStep, SymptomEntry, WellnessEntry } from '../types/health';

function daysAgoIso(daysAgo: number, hour = 8, minute = 30): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  // Format local YYYY-MM-DDTHH:mm
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function daysAgoDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/**
 * Generates 30 days of synthetic demo wellness entries for hackathon evaluation.
 * All values are clearly labeled as fictional demo data.
 */
export function createDemoWellnessEntries(): WellnessEntry[] {
  const basePattern = [
    { hr: 68, sleep: 7.4, act: 42, energy: 7, note: 'Morning walk and steady hydration' },
    { hr: 71, sleep: 6.5, act: 28, energy: 6, note: 'Late screen time before bed' },
    { hr: 66, sleep: 8.1, act: 55, energy: 8, note: 'Rested well, 45 min cycling' },
    { hr: 73, sleep: 6.2, act: 20, energy: 5, note: 'Busy workday, shorter sleep' },
    { hr: 69, sleep: 7.5, act: 48, energy: 7, note: 'Evening stretching session' },
    { hr: 67, sleep: 7.8, act: 60, energy: 8, note: 'Outdoor jog in mild weather' },
    { hr: 70, sleep: 7.0, act: 35, energy: 7, note: 'Balanced routine' },
  ];

  const entries: WellnessEntry[] = [];
  for (let day = 29; day >= 0; day--) {
    const template = basePattern[(29 - day) % basePattern.length];
    const wave = Math.sin(day * 0.45);
    entries.push({
      id: `demo-w-${day}`,
      timestamp: daysAgoIso(day, 8, 15),
      heartRateBpm: Math.round(template.hr + wave * 2),
      sleepHours: Number((template.sleep + wave * 0.3).toFixed(1)),
      activityMinutes: Math.max(10, Math.round(template.act + wave * 8)),
      energyLevel: Math.min(10, Math.max(1, Math.round(template.energy + wave * 0.7))),
      notes: day <= 6 ? template.note : 'Synthetic historical wellness log',
      isDemo: true,
    });
  }
  return entries;
}

export function createDemoSymptomEntries(): SymptomEntry[] {
  return [
    {
      id: 'demo-s-1',
      name: 'Afternoon tension headache',
      date: daysAgoDate(10),
      severity: 5,
      duration: '3 hours',
      bodyRegion: 'head',
      notes: 'Occurred after extended screen focus; eased after rest and water.',
      isDemo: true,
    },
    {
      id: 'demo-s-2',
      name: 'Mild morning fatigue',
      date: daysAgoDate(6),
      severity: 4,
      duration: '2 hours',
      notes: 'Followed a 6-hour sleep night.',
      isDemo: true,
    },
    {
      id: 'demo-s-3',
      name: 'Upper shoulder stiffness',
      date: daysAgoDate(3),
      severity: 3,
      duration: '90 minutes',
      bodyRegion: 'shoulders',
      notes: 'Noticed after desk work; eased with light stretching.',
      isDemo: true,
    },
    {
      id: 'demo-s-4',
      name: 'Post-walk knee tightness',
      date: daysAgoDate(1),
      severity: 4,
      duration: '45 minutes',
      bodyRegion: 'knees',
      notes: 'Mild stiffness after brisk hill walk.',
      isDemo: true,
    },
  ];
}

export const DEMO_WALKTHROUGH_STEPS: DemoStep[] = [
  {
    id: 1,
    title: 'View the dashboard',
    description: 'Inspect sample heart rate, sleep, activity, energy snapshots and 7/30-day trend charts.',
    targetSection: 'dashboard',
  },
  {
    id: 2,
    title: 'Add a wellness entry',
    description: 'Record a new wellness log with validated units in the Wellness Journal.',
    targetSection: 'wellness',
  },
  {
    id: 3,
    title: 'See the chart update',
    description: 'Return to Dashboard Trends and watch your newly logged entry appear immediately.',
    targetSection: 'dashboard',
  },
  {
    id: 4,
    title: 'Record a symptom',
    description: 'Log a self-rated symptom (1–10) and view chronological severity patterns.',
    targetSection: 'symptoms',
  },
  {
    id: 5,
    title: 'Generate a visit brief',
    description: 'Select specific entries to preview a clean, factual appointment summary.',
    targetSection: 'visit-brief',
  },
  {
    id: 6,
    title: 'Search PubMed for a health topic',
    description: 'Query live biomedical literature via the NCBI E-utilities API in Research Hub.',
    targetSection: 'research',
  },
  {
    id: 7,
    title: 'Open a trusted health resource',
    description: 'Visit WHO, CDC, or ClinicalTrials.gov links directly from the Research Hub.',
    targetSection: 'research',
  },
  {
    id: 8,
    title: 'Download the visit summary',
    description: 'Export your Visit Brief as plain text (.txt) or formatted PDF.',
    targetSection: 'visit-brief',
  },
];
