export type NavSection =
  | 'dashboard'
  | 'body-map'
  | 'timeline'
  | 'weekly-story'
  | 'wellness'
  | 'symptoms'
  | 'explainer'
  | 'research'
  | 'explorer'
  | 'visit-brief'
  | 'settings';

export type ThemeMode = 'dark' | 'light';

export type BodyRegionId =
  | 'head'
  | 'neck'
  | 'chest'
  | 'abdomen'
  | 'back'
  | 'shoulders'
  | 'arms'
  | 'hands'
  | 'hips'
  | 'knees'
  | 'legs'
  | 'feet';

export interface BodyRegionInfo {
  id: BodyRegionId;
  label: string;
  description: string;
}

export interface WellnessEntry {
  id: string;
  timestamp: string; // ISO datetime string (local YYYY-MM-DDTHH:mm)
  heartRateBpm: number;
  sleepHours: number;
  activityMinutes: number;
  energyLevel: number; // 1 - 10
  notes?: string;
  isDemo?: boolean;
}

export interface SymptomEntry {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  severity: number; // 1 - 10
  duration: string;
  bodyRegion?: BodyRegionId;
  notes?: string;
  isDemo?: boolean;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  aliases: string[];
  category: string;
  plainExplanation: string;
  unfamiliarTerms: Array<{ term: string; definition: string }>;
  questionsForClinician: string[];
  sources: Array<{ label: string; url: string }>;
}

export interface PubMedArticle {
  pmid: string;
  title: string;
  pubDate: string;
  authors: string[];
  journal: string;
  url: string;
  abstractText?: string;
}

export interface ClinicalTrialStudy {
  nctId: string;
  title: string;
  conditions: string[];
  overallStatus: string;
  studyType: string;
  url: string;
  briefSummary?: string;
}

export interface PhysioNetSamplePoint {
  minute: number;
  timeLabel: string;
  heartRateBpm: number;
  hrvRmssdMs: number;
  respiratoryRate: number;
  spo2Percent: number;
}

export interface DemoStep {
  id: number;
  title: string;
  description: string;
  targetSection: NavSection;
}
