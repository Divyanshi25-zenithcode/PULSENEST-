import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ExternalLink,
  HelpCircle,
  Search,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { CURATED_GLOSSARY } from '../data/glossaryData';
import {
  checkAiBackendStatus,
  containsPotentialIdentifiers,
  explainHealthInput,
  type AiBackendStatus,
  type ExplainerResult,
} from '../services/explainerService';

export const HealthExplainerPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiStatus, setAiStatus] = useState<AiBackendStatus>({
    aiConfigured: false,
    provider: null,
  });
  const [result, setResult] = useState<ExplainerResult | null>(null);
  const [phiWarning, setPhiWarning] = useState(false);

  useEffect(() => {
    checkAiBackendStatus().then(setAiStatus);
  }, []);

  const runExplanation = async (inputText: string) => {
    const cleaned = inputText.trim();
    if (!cleaned) return;

    const hasPhi = containsPotentialIdentifiers(cleaned);
    setPhiWarning(hasPhi);
    setLoading(true);
    try {
      const res = await explainHealthInput(cleaned, aiStatus.aiConfigured && !hasPhi);
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runExplanation(query);
  };

  return (
    <div className="space-y-6">
      {/* Status & Safety Header */}
      <div className="rounded-2xl border border-violet-300/60 dark:border-violet-500/30 bg-violet-50/80 dark:bg-violet-950/30 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <BookOpen className="h-5 w-5 shrink-0 text-violet-700 dark:text-violet-300 mt-0.5" />
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Health Explainer — Plain-Language Medical Simplifier
            </h2>
            <p className="mt-0.5 text-xs text-slate-700 dark:text-slate-300">
              Enter a medical term or short de-identified educational passage. Never include names, dates of birth, or personal lab results for diagnosis.
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
            aiStatus.aiConfigured
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200 border border-emerald-300/60'
              : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300/60 dark:border-slate-700'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          {aiStatus.aiConfigured
            ? `Source-Grounded AI Connected (${aiStatus.provider})`
            : 'Curated Glossary Mode (No AI Key Configured)'}
        </span>
      </div>

      {/* Input & Curated Quick Topics */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-5 shadow-sm space-y-4">
        <form onSubmit={handleSubmit} className="space-y-3">
          <label
            htmlFor="explainer-input"
            className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
          >
            Medical Term or Short De-Identified Educational Passage
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <textarea
              id="explainer-input"
              rows={2}
              maxLength={1500}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPhiWarning(containsPotentialIdentifiers(e.target.value));
              }}
              placeholder="e.g., Resting Heart Rate, HbA1c, Blood Pressure, or paste a short educational excerpt..."
              className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-violet-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-500 disabled:opacity-50 transition sm:self-stretch"
            >
              <Search className="h-4 w-4" />
              {loading ? 'Explaining...' : 'Explain Clearly'}
            </button>
          </div>
        </form>

        {phiWarning && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/60 p-3 text-xs text-rose-800 dark:text-rose-200"
          >
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              <strong>Privacy Guard:</strong> Your input appears to contain personal identifiers (such as an email, phone number, or ID). PulseNest will not send identifiable text to any external AI service. Please remove personal details first.
            </span>
          </div>
        )}

        <div>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
            Reviewed Medical Glossary Topics (click to inspect):
          </p>
          <div className="flex flex-wrap gap-2">
            {CURATED_GLOSSARY.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setQuery(item.term);
                  runExplanation(item.term);
                }}
                className="rounded-full border border-violet-300/60 dark:border-violet-500/30 bg-violet-50/70 dark:bg-violet-950/40 px-3 py-1.5 text-xs font-semibold text-violet-800 dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-900/50 transition"
              >
                {item.term}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Output Panel */}
      {result && (
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/80 p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-50">
              {result.title}
            </h3>
            <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              {result.mode === 'ai-grounded'
                ? 'Source-Grounded AI Explanation'
                : 'Reviewed Curated Glossary'}
            </span>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
              Plain-Language Explanation
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {result.plainExplanation}
            </p>
          </div>

          {result.unfamiliarTerms.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                Key Terms Decoded
              </h4>
              <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {result.unfamiliarTerms.map((ut) => (
                  <div
                    key={ut.term}
                    className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 p-3"
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {ut.term}
                    </div>
                    <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      {ut.definition}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.questionsForClinician.length > 0 && (
            <div>
              <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                <HelpCircle className="h-3.5 w-3.5" />
                Questions You May Want to Ask a Clinician
              </h4>
              <ul className="mt-2 space-y-1.5">
                {result.questionsForClinician.map((q) => (
                  <li
                    key={q}
                    className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 px-3.5 py-2 text-xs text-slate-800 dark:text-slate-200"
                  >
                    • {q}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Trusted Sources
            </h4>
            <div className="mt-2 flex flex-wrap gap-2">
              {result.sources.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300/60 dark:border-sky-500/30 bg-sky-50/80 dark:bg-sky-950/40 px-3 py-1.5 text-xs font-semibold text-sky-800 dark:text-sky-200 hover:brightness-95 transition"
                >
                  {src.label}
                  <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-amber-300/60 bg-amber-50/70 dark:bg-amber-950/30 p-3 text-xs text-amber-900 dark:text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{result.safetyNote}</span>
          </div>
        </div>
      )}
    </div>
  );
};
