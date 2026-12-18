import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  BookOpenText,
  Box,
  CalendarClock,
  ClipboardList,
  Database,
  FileText,
  FlaskConical,
  HeartPulse,
  LayoutDashboard,
  Menu,
  Moon,
  Settings,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { DemoTourBar } from './components/DemoTourBar';
import { HeroSection } from './components/HeroSection';
import { PulseNestLogo } from './components/PulseNestLogo';
import { ThemeBackground } from './components/ThemeBackground';
import { createDemoSymptomEntries, createDemoWellnessEntries } from './data/demoData';
import { BodyMapPage } from './pages/BodyMapPage';
import { DashboardPage } from './pages/DashboardPage';
import { DataExplorerPage } from './pages/DataExplorerPage';
import { HealthExplainerPage } from './pages/HealthExplainerPage';
import { HealthTimelinePage } from './pages/HealthTimelinePage';
import { ResearchHubPage } from './pages/ResearchHubPage';
import { SettingsPage } from './pages/SettingsPage';
import { SymptomJournalPage } from './pages/SymptomJournalPage';
import { VisitBriefPage } from './pages/VisitBriefPage';
import { WeeklyStoryPage } from './pages/WeeklyStoryPage';
import { WellnessJournalPage } from './pages/WellnessJournalPage';
import type { NavSection, SymptomEntry, ThemeMode, WellnessEntry } from './types/health';

const STORAGE_THEME_KEY = 'pulsenest_theme';
const STORAGE_PERSIST_KEY = 'pulsenest_persist_enabled';
const STORAGE_WELLNESS_KEY = 'pulsenest_wellness_entries';
const STORAGE_SYMPTOMS_KEY = 'pulsenest_symptom_entries';

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
}> = [
  {
    id: 'dashboard',
    label: 'Health Dashboard',
    description: 'Overview of your wellness snapshot, weekly health story, interactive trend charts, and quick actions.',
    icon: LayoutDashboard,
    accentClass: 'text-sky-600 dark:text-sky-300',
  },
  {
    id: 'body-map',
    label: 'Body Map',
    description: 'Interactive 3D holographic body map with 2D fallback to select anatomical regions and log symptoms.',
    icon: Box,
    accentClass: 'text-cyan-600 dark:text-cyan-300',
  },
  {
    id: 'timeline',
    label: 'Health Timeline',
    description: 'Chronological vertical timeline combining wellness metrics, sleep, activity, and logged symptoms.',
    icon: CalendarClock,
    accentClass: 'text-amber-600 dark:text-amber-300',
  },
  {
    id: 'weekly-story',
    label: 'Weekly Health Story',
    description: 'Factual plain-language weekly reflection, week-over-week comparisons, and printable summaries.',
    icon: BookOpenText,
    accentClass: 'text-violet-600 dark:text-violet-300',
  },
  {
    id: 'wellness',
    label: 'Wellness Journal',
    description: 'Record, edit, and validate heart rate, sleep duration, daily activity, energy, and notes.',
    icon: HeartPulse,
    accentClass: 'text-emerald-600 dark:text-emerald-300',
  },
  {
    id: 'symptoms',
    label: 'Symptom Journal',
    description: 'Track symptom dates, durations, and self-rated 1–10 severity with factual appointment summaries.',
    icon: ClipboardList,
    accentClass: 'text-orange-600 dark:text-orange-300',
  },
  {
    id: 'explainer',
    label: 'Health Explainer',
    description: 'Decode medical terms into plain language with trusted WHO/CDC links and clinician questions.',
    icon: BookOpen,
    accentClass: 'text-violet-600 dark:text-violet-300',
  },
  {
    id: 'research',
    label: 'Research Hub',
    description: 'Explore curated WHO & CDC guidance alongside live PubMed and ClinicalTrials.gov searches.',
    icon: FlaskConical,
    accentClass: 'text-sky-600 dark:text-amber-300',
  },
  {
    id: 'explorer',
    label: 'Data Explorer',
    description: 'Inspect synthetic resting physiological waveforms modeled after open PhysioNet datasets.',
    icon: Activity,
    accentClass: 'text-cyan-600 dark:text-cyan-300',
  },
  {
    id: 'visit-brief',
    label: 'Visit Brief',
    description: 'Select entries, add your personal concerns and questions, preview, and export as .TXT or .PDF.',
    icon: FileText,
    accentClass: 'text-amber-600 dark:text-amber-300',
  },
  {
    id: 'settings',
    label: 'Settings',
    description: 'Manage Light/Dark theme, reduced motion, privacy-first local storage, and data deletion.',
    icon: Settings,
    accentClass: 'text-slate-600 dark:text-slate-300',
  },
];

const VALID_SECTIONS = new Set<NavSection>(NAV_ITEMS.map((item) => item.id));

function readSectionFromHash(): NavSection {
  if (typeof window === 'undefined') return 'dashboard';
  const cleaned = window.location.hash.replace(/^#\/?/, '').trim() as NavSection;
  return VALID_SECTIONS.has(cleaned) ? cleaned : 'dashboard';
}

export function App() {
  const workspaceRef = useRef<HTMLDivElement | null>(null);

  const [activeSection, setActiveSection] = useState<NavSection>(() => readSectionFromHash());
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const selectSection = (section: NavSection) => {
    setActiveSection(section);
    const targetHash = `#/${section}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  };

  useEffect(() => {
    const onHashChange = () => {
      const next = readSectionFromHash();
      setActiveSection(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Theme remembered in localStorage (UI preference only)
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [osReducedMotion, setOsReducedMotion] = useState(false);
  const [reducedMotionOverride, setReducedMotionOverride] = useState(false);
  const reducedMotion = osReducedMotion || reducedMotionOverride;

  // Opt-in local persistence (OFF by default — browser memory only)
  const [persistLocally, setPersistLocally] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_PERSIST_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [wellnessEntries, setWellnessEntries] = useState<WellnessEntry[]>(() => {
    try {
      if (localStorage.getItem(STORAGE_PERSIST_KEY) === 'true') {
        const raw = localStorage.getItem(STORAGE_WELLNESS_KEY);
        if (raw) return JSON.parse(raw) as WellnessEntry[];
      }
    } catch {
      // ignore
    }
    return createDemoWellnessEntries();
  });

  const [symptomEntries, setSymptomEntries] = useState<SymptomEntry[]>(() => {
    try {
      if (localStorage.getItem(STORAGE_PERSIST_KEY) === 'true') {
        const raw = localStorage.getItem(STORAGE_SYMPTOMS_KEY);
        if (raw) return JSON.parse(raw) as SymptomEntry[];
      }
    } catch {
      // ignore
    }
    return createDemoSymptomEntries();
  });

  const [demoTourOpen, setDemoTourOpen] = useState(false);
  const [completedDemoSteps, setCompletedDemoSteps] = useState<number[]>([1]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setOsReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setOsReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PERSIST_KEY, String(persistLocally));
      if (persistLocally) {
        localStorage.setItem(STORAGE_WELLNESS_KEY, JSON.stringify(wellnessEntries));
        localStorage.setItem(STORAGE_SYMPTOMS_KEY, JSON.stringify(symptomEntries));
      } else {
        localStorage.removeItem(STORAGE_WELLNESS_KEY);
        localStorage.removeItem(STORAGE_SYMPTOMS_KEY);
      }
    } catch {
      // ignore
    }
  }, [persistLocally, wellnessEntries, symptomEntries]);

  const markDemoStep = (stepId: number) => {
    setCompletedDemoSteps((prev) => (prev.includes(stepId) ? prev : [...prev, stepId]));
  };

  const navigateToSection = (section: NavSection) => {
    selectSection(section);
    setMobileNavOpen(false);
    workspaceRef.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleExploreDemo = () => {
    setWellnessEntries(createDemoWellnessEntries());
    setSymptomEntries(createDemoSymptomEntries());
    setDemoTourOpen(true);
    setCompletedDemoSteps([1]);
    navigateToSection('dashboard');
  };

  const handleResetDemo = () => {
    setWellnessEntries(createDemoWellnessEntries());
    setSymptomEntries(createDemoSymptomEntries());
    setCompletedDemoSteps([1]);
    selectSection('dashboard');
  };

  const handleDeleteAllData = () => {
    setWellnessEntries([]);
    setSymptomEntries([]);
    setPersistLocally(false);
    try {
      localStorage.removeItem(STORAGE_PERSIST_KEY);
      localStorage.removeItem(STORAGE_WELLNESS_KEY);
      localStorage.removeItem(STORAGE_SYMPTOMS_KEY);
    } catch {
      // ignore
    }
  };

  const handleAddWellness = (entry: Omit<WellnessEntry, 'id'>) => {
    const newEntry: WellnessEntry = { ...entry, id: `w-${Date.now()}` };
    setWellnessEntries((prev) => [...prev, newEntry]);
    markDemoStep(2);
    markDemoStep(3);
  };

  const handleUpdateWellness = (updated: WellnessEntry) => {
    setWellnessEntries((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
  };

  const handleDeleteWellness = (id: string) => {
    setWellnessEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const handleAddSymptom = (symptom: Omit<SymptomEntry, 'id'>) => {
    const newSym: SymptomEntry = { ...symptom, id: `s-${Date.now()}` };
    setSymptomEntries((prev) => [...prev, newSym]);
    markDemoStep(4);
  };

  const handleUpdateSymptom = (updated: SymptomEntry) => {
    setSymptomEntries((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  };

  const handleDeleteSymptom = (id: string) => {
    setSymptomEntries((prev) => prev.filter((s) => s.id !== id));
  };

  const activeNavMeta = NAV_ITEMS.find((item) => item.id === activeSection) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen overflow-x-hidden font-sans text-slate-900 dark:text-slate-100">
      {/* Preserved Cinematic Interactive Hero */}
      <HeroSection
        onNavigate={navigateToSection}
        onExploreDemo={handleExploreDemo}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        reducedMotion={reducedMotion}
      />

      {/* Spacious Naturally Scrolling Application Workspace */}
      <div ref={workspaceRef} className="relative min-h-screen">
        <ThemeBackground theme={theme} reducedMotion={reducedMotion} />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 space-y-7">
          {/* Mandatory Visible Educational Disclaimer Banner */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/60 dark:border-amber-400/25 bg-amber-50/90 dark:bg-slate-900/85 px-5 py-3 text-xs text-slate-800 dark:text-slate-200 shadow-sm backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
              <span>
                PulseNest provides educational information and wellness tracking. It does not provide medical diagnoses or replace professional care.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/80 dark:bg-slate-800 px-3 py-1 text-[11px] font-semibold">
                <Database className="h-3 w-3 text-emerald-600 dark:text-emerald-300" />
                {persistLocally ? 'Local Storage Opt-In' : 'Memory-Only'}
              </span>
              <button
                type="button"
                onClick={() => setDemoTourOpen((o) => !o)}
                className="inline-flex items-center gap-1 rounded-full bg-amber-400/25 px-3 py-1 text-[11px] font-bold text-amber-900 dark:text-amber-200 hover:bg-amber-400/40 transition"
              >
                <Sparkles className="h-3 w-3" />
                {demoTourOpen ? 'Hide Demo Guide' : 'Explore Demo'}
              </button>
            </div>
          </div>

          {/* Guided Demo Bar */}
          <DemoTourBar
            isOpen={demoTourOpen}
            completedSteps={completedDemoSteps}
            onToggleStep={(stepId) =>
              setCompletedDemoSteps((prev) =>
                prev.includes(stepId) ? prev.filter((x) => x !== stepId) : [...prev, stepId]
              )
            }
            onJumpToSection={(section, stepId) => {
              markDemoStep(stepId);
              navigateToSection(section);
            }}
            onResetDemo={handleResetDemo}
            onClose={() => setDemoTourOpen(false)}
          />

          {/* Workspace Layout: Sidebar + Spacious Dedicated Content Area */}
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
            {/* Mobile Section Switcher Header */}
            <div className="no-print flex items-center justify-between rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 px-4 py-3 lg:hidden">
              <PulseNestLogo
                compact
                onClick={() =>
                  window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
                }
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 p-2"
                  aria-label="Toggle theme"
                >
                  {theme === 'dark' ? (
                    <Sun className="h-4 w-4 text-amber-300" />
                  ) : (
                    <Moon className="h-4 w-4 text-sky-600" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen((o) => !o)}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 p-2"
                  aria-label="Toggle navigation menu"
                >
                  {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Sidebar Navigation */}
            <aside
              aria-label="Application Navigation"
              className={`no-print lg:w-64 shrink-0 ${
                mobileNavOpen ? 'block' : 'hidden lg:block'
              }`}
            >
              <div className="sticky top-6 rounded-2xl border border-slate-200/80 dark:border-amber-300/20 bg-white/90 dark:bg-slate-900/85 p-4 shadow-sm backdrop-blur-md space-y-4">
                <div className="hidden lg:flex items-center justify-between border-b border-slate-200/70 dark:border-slate-800 pb-3">
                  <PulseNestLogo
                    compact
                    onClick={() =>
                      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
                    }
                  />
                </div>

                <nav className="space-y-1">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          selectSection(item.id);
                          setMobileNavOpen(false);
                          if (item.id === 'visit-brief') markDemoStep(5);
                        }}
                        aria-current={active ? 'page' : undefined}
                        className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                          active
                            ? 'bg-slate-900 text-white dark:bg-amber-300 dark:text-slate-950 shadow-sm'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-white dark:text-slate-950' : item.accentClass
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </nav>

                <div className="hidden lg:flex items-center justify-between border-t border-slate-200/70 dark:border-slate-800 pt-3">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Theme
                  </span>
                  <button
                    type="button"
                    onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {theme === 'dark' ? (
                      <>
                        <Sun className="h-3.5 w-3.5 text-amber-300" />
                        Light
                      </>
                    ) : (
                      <>
                        <Moon className="h-3.5 w-3.5 text-sky-600" />
                        Dark
                      </>
                    )}
                  </button>
                </div>
              </div>
            </aside>

            {/* Main Dedicated Section Content */}
            <main className="flex-1 min-w-0 space-y-7 pb-16">
              <header className="no-print rounded-2xl border border-slate-200/70 dark:border-amber-300/15 bg-white/80 dark:bg-slate-900/70 px-6 py-5 backdrop-blur-md">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                  {activeNavMeta.label}
                </h1>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                  {activeNavMeta.description}
                </p>
              </header>

              {activeSection === 'dashboard' && (
                <DashboardPage
                  wellnessEntries={wellnessEntries}
                  symptomEntries={symptomEntries}
                  theme={theme}
                  reducedMotion={reducedMotion}
                  onNavigate={selectSection}
                  onLoadDemo={handleResetDemo}
                />
              )}

              {activeSection === 'body-map' && (
                <BodyMapPage
                  symptoms={symptomEntries}
                  reducedMotion={reducedMotion}
                  onAddSymptom={handleAddSymptom}
                  onDeleteSymptom={handleDeleteSymptom}
                />
              )}

              {activeSection === 'timeline' && (
                <HealthTimelinePage
                  wellnessEntries={wellnessEntries}
                  symptomEntries={symptomEntries}
                  onUpdateWellness={handleUpdateWellness}
                  onDeleteWellness={handleDeleteWellness}
                  onUpdateSymptom={handleUpdateSymptom}
                  onDeleteSymptom={handleDeleteSymptom}
                  onNavigate={selectSection}
                />
              )}

              {activeSection === 'weekly-story' && (
                <WeeklyStoryPage
                  wellnessEntries={wellnessEntries}
                  symptomEntries={symptomEntries}
                  theme={theme}
                  onNavigate={selectSection}
                />
              )}

              {activeSection === 'wellness' && (
                <WellnessJournalPage
                  entries={wellnessEntries}
                  persistLocally={persistLocally}
                  onTogglePersist={setPersistLocally}
                  onAddEntry={handleAddWellness}
                  onUpdateEntry={handleUpdateWellness}
                  onDeleteEntry={handleDeleteWellness}
                  onLoadDemo={handleResetDemo}
                  onClearAll={handleDeleteAllData}
                />
              )}

              {activeSection === 'symptoms' && (
                <SymptomJournalPage
                  symptoms={symptomEntries}
                  theme={theme}
                  onAddSymptom={handleAddSymptom}
                  onDeleteSymptom={handleDeleteSymptom}
                  onNavigateToBrief={() => {
                    markDemoStep(5);
                    selectSection('visit-brief');
                  }}
                />
              )}

              {activeSection === 'explainer' && <HealthExplainerPage />}

              {activeSection === 'research' && (
                <ResearchHubPage
                  onPubMedSearched={() => markDemoStep(6)}
                  onResourceOpened={() => markDemoStep(7)}
                />
              )}

              {activeSection === 'explorer' && <DataExplorerPage theme={theme} />}

              {activeSection === 'visit-brief' && (
                <VisitBriefPage
                  wellnessEntries={wellnessEntries}
                  symptomEntries={symptomEntries}
                  onBriefDownloaded={() => markDemoStep(8)}
                />
              )}

              {activeSection === 'settings' && (
                <SettingsPage
                  theme={theme}
                  onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                  reducedMotionOverride={reducedMotionOverride}
                  onToggleReducedMotion={() => setReducedMotionOverride((v) => !v)}
                  persistLocally={persistLocally}
                  onTogglePersist={setPersistLocally}
                  wellnessEntries={wellnessEntries}
                  symptomEntries={symptomEntries}
                  onResetDemo={handleResetDemo}
                  onDeleteAllData={handleDeleteAllData}
                />
              )}
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
