import React, { useEffect, useMemo, useState } from 'react';
import { Download, FileText, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import {
  buildVisitBriefText,
  downloadVisitBriefPdf,
  downloadVisitBriefTxt,
} from '../services/pdfExport';
import type { SymptomEntry, WellnessEntry } from '../types/health';

interface VisitBriefPageProps {
  wellnessEntries: WellnessEntry[];
  symptomEntries: SymptomEntry[];
  onBriefDownloaded?: () => void;
}

const DEFAULT_CLINICIAN_QUESTIONS = [
  'Do these recent sleep or energy patterns suggest anything we should look into together?',
  'Are there specific warning signs or changes I should track before my next checkup?',
  'Which trusted educational resources do you recommend for these topics?',
];

export const VisitBriefPage: React.FC<VisitBriefPageProps> = ({
  wellnessEntries,
  symptomEntries,
  onBriefDownloaded,
}) => {
  const recentWellness = useMemo(
    () =>
      [...wellnessEntries]
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 10),
    [wellnessEntries]
  );

  const sortedSymptoms = useMemo(
    () => [...symptomEntries].sort((a, b) => b.date.localeCompare(a.date)),
    [symptomEntries]
  );

  const [selectedWellnessIds, setSelectedWellnessIds] = useState<string[]>(() =>
    recentWellness.slice(0, 5).map((e) => e.id)
  );
  const [selectedSymptomIds, setSelectedSymptomIds] = useState<string[]>(() =>
    sortedSymptoms.map((s) => s.id)
  );
  const [concerns, setConcerns] = useState('');
  const [questions, setQuestions] = useState<string[]>(DEFAULT_CLINICIAN_QUESTIONS);
  const [newQuestion, setNewQuestion] = useState('');

  // Keep selections synced if entries are added/reset
  useEffect(() => {
    setSelectedWellnessIds((prev) => {
      const valid = prev.filter((id) => recentWellness.some((w) => w.id === id));
      return valid.length > 0 ? valid : recentWellness.slice(0, 5).map((w) => w.id);
    });
  }, [recentWellness]);

  useEffect(() => {
    setSelectedSymptomIds((prev) => {
      const valid = prev.filter((id) => sortedSymptoms.some((s) => s.id === id));
      return valid.length > 0 ? valid : sortedSymptoms.map((s) => s.id);
    });
  }, [sortedSymptoms]);

  const toggleWellness = (id: string) => {
    setSelectedWellnessIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSymptom = (id: string) => {
    setSelectedSymptomIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const addQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;
    setQuestions((prev) => [...prev, newQuestion.trim()]);
    setNewQuestion('');
  };

  const payload = useMemo(
    () => ({
      generatedAt: new Date().toISOString(),
      selectedWellness: recentWellness.filter((w) => selectedWellnessIds.includes(w.id)),
      selectedSymptoms: sortedSymptoms.filter((s) => selectedSymptomIds.includes(s.id)),
      concerns,
      questions,
    }),
    [recentWellness, selectedWellnessIds, sortedSymptoms, selectedSymptomIds, concerns, questions]
  );

  const previewText = useMemo(() => buildVisitBriefText(payload), [payload]);

  const handleDownloadTxt = () => {
    downloadVisitBriefTxt(payload);
    onBriefDownloaded?.();
  };

  const handleDownloadPdf = () => {
    downloadVisitBriefPdf(payload);
    onBriefDownloaded?.();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-amber-300/60 dark:border-amber-500/30 bg-amber-50/80 dark:bg-amber-950/30 p-4 flex items-start gap-3">
        <ShieldCheck className="h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300 mt-0.5" />
        <p className="text-xs text-slate-700 dark:text-slate-300">
          <strong>You Control Every Line:</strong> Visit Brief includes only the entries, concerns, and questions you explicitly check below. Nothing is automatically shared or transmitted—exports are generated 100% locally in your browser.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Selection Controls */}
        <div className="lg:col-span-6 space-y-5">
          {/* Select Wellness Logs */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                1. Include Wellness Logs ({selectedWellnessIds.length}/{recentWellness.length})
              </h2>
              <div className="flex gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedWellnessIds(recentWellness.map((w) => w.id))}
                  className="font-semibold text-sky-600 dark:text-amber-300 hover:underline"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedWellnessIds([])}
                  className="font-semibold text-slate-500 hover:underline"
                >
                  Clear
                </button>
              </div>
            </div>

            {recentWellness.length === 0 ? (
              <p className="text-xs text-slate-500">No wellness logs available.</p>
            ) : (
              <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
                {recentWellness.map((w) => (
                  <label
                    key={w.id}
                    className="flex items-center gap-2.5 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 px-3 py-2 text-xs cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedWellnessIds.includes(w.id)}
                      onChange={() => toggleWellness(w.id)}
                      className="accent-emerald-600"
                    />
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {new Date(w.timestamp).toLocaleDateString()}
                    </span>
                    <span className="text-slate-600 dark:text-slate-400">
                      HR {w.heartRateBpm} bpm · Sleep {w.sleepHours}h · Act {w.activityMinutes}m · Energy {w.energyLevel}/10
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Select Symptom Logs */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                2. Include Symptom Records ({selectedSymptomIds.length}/{sortedSymptoms.length})
              </h2>
              <div className="flex gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedSymptomIds(sortedSymptoms.map((s) => s.id))}
                  className="font-semibold text-sky-600 dark:text-amber-300 hover:underline"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSymptomIds([])}
                  className="font-semibold text-slate-500 hover:underline"
                >
                  Clear
                </button>
              </div>
            </div>

            {sortedSymptoms.length === 0 ? (
              <p className="text-xs text-slate-500">No symptom records available.</p>
            ) : (
              <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                {sortedSymptoms.map((s) => (
                  <label
                    key={s.id}
                    className="flex items-center gap-2.5 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 px-3 py-2 text-xs cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedSymptomIds.includes(s.id)}
                      onChange={() => toggleSymptom(s.id)}
                      className="accent-orange-600"
                    />
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {s.date} — {s.name}
                    </span>
                    <span className="text-slate-600 dark:text-slate-400">
                      ({s.severity}/10, {s.duration})
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Written Concerns & Questions */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-4 space-y-3">
            <label htmlFor="vb-concerns" className="block text-sm font-bold text-slate-900 dark:text-slate-100">
              3. Your Main Goals or Concerns for This Visit
            </label>
            <textarea
              id="vb-concerns"
              rows={2}
              maxLength={500}
              value={concerns}
              onChange={(e) => setConcerns(e.target.value)}
              placeholder="e.g., I want to review recent sleep duration changes and afternoon tension headaches."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-amber-500 focus:outline-none"
            />

            <div className="pt-1">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                4. Suggested Questions for Your Clinician
              </h3>
              <ul className="mt-2 space-y-1.5">
                {questions.map((q, idx) => (
                  <li
                    key={`${q}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-950/60 px-3 py-2 text-xs text-slate-700 dark:text-slate-200"
                  >
                    <span>{q}</span>
                    <button
                      type="button"
                      onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove question"
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>

              <form onSubmit={addQuestion} className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="Add a custom question to ask..."
                  className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-slate-900 dark:bg-amber-300 px-3 py-1.5 text-xs font-bold text-white dark:text-slate-950"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Live Preview & Export */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 p-5 shadow-sm flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-amber-600 dark:text-amber-300" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Live Visit Brief Preview
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
              >
                <Download className="h-3.5 w-3.5" />
                Download .TXT
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition"
              >
                <Download className="h-3.5 w-3.5" />
                Download .PDF
              </button>
            </div>
          </div>

          <pre className="mt-4 flex-1 whitespace-pre-wrap rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-5 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200 overflow-x-auto">
            {previewText}
          </pre>
        </div>
      </div>
    </div>
  );
};
