import React from 'react';
import { ArrowRight, Sparkles, Sun, Moon } from 'lucide-react';
import type { NavSection, ThemeMode } from '../types/health';
import { PulseNestLogo } from './PulseNestLogo';
import { ReactiveHeading } from './ReactiveHeading';
import { DigitalCircuitTree } from './DigitalCircuitTree';
import { HeroNetworkBackground } from './HeroNetworkBackground';

interface HeroSectionProps {
  onNavigate: (section: NavSection) => void;
  onExploreDemo: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  reducedMotion: boolean;
}

const HERO_NAV_ITEMS: Array<{ id: NavSection; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'wellness', label: 'Wellness Journal' },
  { id: 'explainer', label: 'Health Explainer' },
  { id: 'research', label: 'Research Hub' },
  { id: 'visit-brief', label: 'Visit Brief' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onNavigate,
  onExploreDemo,
  theme,
  onToggleTheme,
  reducedMotion,
}) => {
  return (
    <section
      id="pulsenest-hero"
      className="relative z-10 min-h-[95vh] w-full overflow-hidden bg-[#060409] border-b border-amber-300/10 flex flex-col justify-between"
    >
      {/* Reusable animated network & circuit background behind all text and controls */}
      <HeroNetworkBackground reducedMotion={reducedMotion} />

      {/* Top Navigation Bar */}
      <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between gap-2 sm:gap-4 px-4 pt-4 sm:px-8 sm:pt-5">
        <PulseNestLogo
          variant="hero"
          onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })}
        />

        {/* Center translucent pill nav matching reference */}
        <nav
          aria-label="Primary hero navigation"
          className="hidden xl:flex items-center gap-1 rounded-full border border-white/10 bg-[#120b16]/75 px-3 py-1.5 backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.45)]"
        >
          {HERO_NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className="rounded-full px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-200/90 transition hover:bg-white/10 hover:text-amber-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-slate-200 transition hover:border-amber-300/40 hover:text-amber-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Workspace theme: ${theme === 'dark' ? 'Dark Navy' : 'Light Ivory'}`}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onExploreDemo}
            className="inline-flex items-center gap-1 sm:gap-2 rounded-full bg-gradient-to-r from-amber-300 via-amber-200 to-emerald-200 px-2.5 sm:px-5 py-1.5 sm:py-2.5 text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.08em] sm:tracking-[0.14em] text-slate-950 shadow-[0_0_24px_rgba(245,198,108,0.45)] transition hover:scale-[1.02] hover:brightness-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 whitespace-nowrap"
          >
            <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
            <span className="sm:hidden">Demo</span>
            <span className="hidden sm:inline">Explore Demo</span>
          </button>
        </div>
      </header>

      {/* Main Split Hero Composition */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col lg:flex-row items-center justify-between gap-8 px-4 pb-10 pt-6 sm:px-8 lg:gap-4 lg:py-4">
        {/* Hero Left (~54% on desktop so single-line PULSENEST never wraps or clips) */}
        <div className="w-full lg:w-[54%] space-y-5 lg:pr-2 lg:-mt-6">
          <div className="space-y-3">
            <ReactiveHeading text="PULSENEST" reducedMotion={reducedMotion} />
            <p className="text-lg sm:text-xl font-semibold tracking-tight text-amber-200/95">
              “Your health, clearly understood.”
            </p>
          </div>

          <p className="max-w-xl text-base sm:text-[17px] leading-relaxed text-slate-200/90">
            Track wellness patterns, understand health information, and prepare for better
            healthcare conversations.
          </p>

          {/* Reference-style metadata line */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-medium uppercase tracking-[0.19em] text-slate-400">
            <span>Privacy-First Local Memory</span>
            <span className="text-amber-400/50">|</span>
            <span>WHO · CDC · PubMed · PhysioNet</span>
            <span className="text-amber-400/50">|</span>
            <span className="rounded-full border border-amber-300/40 bg-amber-300/10 px-3 py-1 text-amber-200">
              Educational Companion
            </span>
          </div>

          {/* Primary & Secondary CTAs near bottom left */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-4">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="group relative inline-flex items-center gap-3 sm:gap-4 rounded-full border border-amber-300/50 bg-[#120b16]/90 py-2 pl-5 pr-2 sm:py-2.5 sm:pl-7 sm:pr-2.5 text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-amber-100 shadow-[0_0_32px_rgba(233,180,100,0.28)] transition hover:border-amber-200 hover:shadow-[0_0_40px_rgba(233,180,100,0.48)] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <span>Explore Dashboard</span>
              <span className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950 shadow-[0_0_16px_rgba(245,198,108,0.65)] transition group-hover:translate-x-0.5">
                <ArrowRight className="h-4 w-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={onExploreDemo}
              className="group relative inline-flex items-center gap-3 sm:gap-4 rounded-full border border-slate-200/35 bg-[#0d111d]/85 py-2 pl-5 pr-2 sm:py-2.5 sm:pl-7 sm:pr-2.5 text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-slate-100 shadow-[0_0_28px_rgba(226,232,240,0.16)] transition hover:border-slate-100/75 hover:shadow-[0_0_36px_rgba(226,232,240,0.34)] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              <span>Try Demo</span>
              <span className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-slate-100 text-slate-950 shadow-[0_0_14px_rgba(255,255,255,0.5)] transition group-hover:translate-x-0.5">
                <ArrowRight className="h-4 w-4" />
              </span>
            </button>
          </div>

          {/* Mobile/Tablet Quick Nav Strip */}
          <div className="flex flex-wrap gap-2 pt-2 xl:hidden">
            {HERO_NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-300/40 hover:text-amber-200"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Hero Right (~46% width, ~85% height on desktop, positioned below text on mobile) */}
        <div className="w-full max-w-[440px] lg:max-w-none lg:w-[46%] flex items-center justify-center lg:-mt-8">
          <DigitalCircuitTree reducedMotion={reducedMotion} />
        </div>
      </div>
    </section>
  );
};
