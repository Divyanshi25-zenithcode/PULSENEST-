import React from 'react';
import { CheckCircle2, RotateCcw, Sparkles, X, ArrowRight } from 'lucide-react';
import { DEMO_WALKTHROUGH_STEPS } from '../data/demoData';
import type { NavSection } from '../types/health';

interface DemoTourBarProps {
  isOpen: boolean;
  completedSteps: number[];
  onToggleStep: (stepId: number) => void;
  onJumpToSection: (section: NavSection, stepId: number) => void;
  onResetDemo: () => void;
  onClose: () => void;
}

export const DemoTourBar: React.FC<DemoTourBarProps> = ({
  isOpen,
  completedSteps,
  onToggleStep,
  onJumpToSection,
  onResetDemo,
  onClose,
}) => {
  if (!isOpen) return null;

  const progress = Math.round((completedSteps.length / DEMO_WALKTHROUGH_STEPS.length) * 100);

  return (
    <div className="no-print mb-6 rounded-2xl border border-amber-400/35 bg-amber-50/90 dark:bg-slate-900/90 p-4 sm:p-5 shadow-lg backdrop-blur-md transition-all">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/20 text-amber-600 dark:text-amber-300">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Hackathon Guided Demo ({completedSteps.length}/{DEMO_WALKTHROUGH_STEPS.length} steps)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              All pre-loaded records are synthetic demo data. Click any step to jump straight to that feature.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 mr-2">
            <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-400 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {progress}%
            </span>
          </div>

          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Hide demo guide"
            className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800 dark:text-slate-400 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {DEMO_WALKTHROUGH_STEPS.map((step) => {
          const done = completedSteps.includes(step.id);
          return (
            <div
              key={step.id}
              className={`flex items-start justify-between gap-2 rounded-xl border p-2.5 text-left transition ${
                done
                  ? 'border-emerald-400/50 bg-emerald-50/70 dark:bg-emerald-950/30'
                  : 'border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-950/40'
              }`}
            >
              <button
                type="button"
                onClick={() => onToggleStep(step.id)}
                className="mt-0.5 shrink-0 text-slate-400 hover:text-emerald-500 focus:outline-none"
                aria-label={`Mark step ${step.id} as ${done ? 'incomplete' : 'complete'}`}
              >
                <CheckCircle2
                  className={`h-4 w-4 ${
                    done ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600'
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => onJumpToSection(step.targetSection, step.id)}
                className="flex-1 text-left group"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-amber-300 transition">
                    {step.id}. {step.title}
                  </span>
                  <ArrowRight className="h-3 w-3 shrink-0 opacity-0 group-hover:opacity-100 transition text-sky-500 dark:text-amber-300" />
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                  {step.description}
                </p>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
