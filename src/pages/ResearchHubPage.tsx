import React, { useState } from 'react';
import {
  AlertCircle,
  BookMarked,
  ExternalLink,
  FlaskConical,
  Globe,
  Loader2,
  Search,
} from 'lucide-react';
import { CURATED_RESOURCE_LINKS } from '../data/trustedResources';
import { searchClinicalTrials, searchPubMed } from '../services/researchApi';
import type { ClinicalTrialStudy, PubMedArticle } from '../types/health';

interface ResearchHubPageProps {
  onPubMedSearched?: () => void;
  onResourceOpened?: () => void;
}

export const ResearchHubPage: React.FC<ResearchHubPageProps> = ({
  onPubMedSearched,
  onResourceOpened,
}) => {
  // PubMed search state
  const [pubmedQuery, setPubmedQuery] = useState('sleep hygiene cardiovascular');
  const [pubmedLoading, setPubmedLoading] = useState(false);
  const [pubmedError, setPubmedError] = useState<string | null>(null);
  const [pubmedResults, setPubmedResults] = useState<PubMedArticle[]>([]);
  const [pubmedHasSearched, setPubmedHasSearched] = useState(false);

  // ClinicalTrials.gov search state
  const [trialsQuery, setTrialsQuery] = useState('sleep wellness');
  const [trialsLoading, setTrialsLoading] = useState(false);
  const [trialsError, setTrialsError] = useState<string | null>(null);
  const [trialsResults, setTrialsResults] = useState<ClinicalTrialStudy[]>([]);
  const [trialsHasSearched, setTrialsHasSearched] = useState(false);

  const handlePubMedSearch = async (e?: React.FormEvent, customTopic?: string) => {
    e?.preventDefault();
    const q = (customTopic ?? pubmedQuery).trim();
    if (!q) return;
    if (customTopic) setPubmedQuery(customTopic);

    setPubmedLoading(true);
    setPubmedError(null);
    setPubmedHasSearched(true);

    try {
      const articles = await searchPubMed(q);
      setPubmedResults(articles);
      onPubMedSearched?.();
    } catch (err) {
      setPubmedError(
        err instanceof Error
          ? err.message
          : 'Unable to reach NCBI PubMed API right now.'
      );
      setPubmedResults([]);
    } finally {
      setPubmedLoading(false);
    }
  };

  const handleTrialsSearch = async (e?: React.FormEvent, customTopic?: string) => {
    e?.preventDefault();
    const q = (customTopic ?? trialsQuery).trim();
    if (!q) return;
    if (customTopic) setTrialsQuery(customTopic);

    setTrialsLoading(true);
    setTrialsError(null);
    setTrialsHasSearched(true);

    try {
      const studies = await searchClinicalTrials(q);
      setTrialsResults(studies);
    } catch (err) {
      setTrialsError(
        err instanceof Error
          ? err.message
          : 'Unable to reach ClinicalTrials.gov API right now.'
      );
      setTrialsResults([]);
    } finally {
      setTrialsLoading(false);
    }
  };

  const whoLinks = CURATED_RESOURCE_LINKS.filter((c) => c.organization === 'WHO');
  const cdcLinks = CURATED_RESOURCE_LINKS.filter((c) => c.organization === 'CDC');

  return (
    <div className="space-y-8">
      {/* WHO & CDC Curated Guidance */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Globe className="h-5 w-5 text-sky-600 dark:text-sky-300" />
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Trusted Public Health Guidance (WHO &amp; CDC)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Direct links to authoritative World Health Organization and Centers for Disease Control and Prevention topics.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* WHO Column */}
          <div className="rounded-2xl border border-sky-200/80 dark:border-sky-500/30 bg-white/85 dark:bg-slate-900/75 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-sky-100 dark:bg-sky-950/70 px-3 py-1 text-xs font-bold text-sky-800 dark:text-sky-200">
                World Health Organization (WHO)
              </span>
              <a
                href="https://www.who.int/health-topics/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onResourceOpened?.()}
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 dark:text-sky-300 hover:underline"
              >
                All WHO Topics <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {whoLinks.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onResourceOpened?.()}
                  className="group rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 p-3 hover:border-sky-400 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                      {item.tag}
                    </span>
                    <ExternalLink className="h-3 w-3 text-slate-400 group-hover:text-sky-500" />
                  </div>
                  <div className="mt-1 text-xs font-bold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                    {item.summary}
                  </p>
                </a>
              ))}
            </div>
          </div>

          {/* CDC Column */}
          <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-500/30 bg-white/85 dark:bg-slate-900/75 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/70 px-3 py-1 text-xs font-bold text-emerald-800 dark:text-emerald-200">
                Centers for Disease Control (CDC)
              </span>
              <a
                href="https://www.cdc.gov/health-topics.html"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onResourceOpened?.()}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-300 hover:underline"
              >
                All CDC Topics <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {cdcLinks.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onResourceOpened?.()}
                  className="group rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 p-3 hover:border-emerald-400 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      {item.tag}
                    </span>
                    <ExternalLink className="h-3 w-3 text-slate-400 group-hover:text-emerald-500" />
                  </div>
                  <div className="mt-1 text-xs font-bold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                    {item.summary}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PubMed Live Search (NCBI E-utilities) */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BookMarked className="h-5 w-5 text-violet-600 dark:text-violet-300" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                PubMed Biomedical Literature Search (NCBI E-utilities)
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Rate-limited, cached queries against official NCBI PubMed records.
              </p>
            </div>
          </div>
          <a
            href="https://pubmed.ncbi.nlm.nih.gov/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onResourceOpened?.()}
            className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 dark:text-violet-300 hover:underline"
          >
            Open PubMed <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <form onSubmit={(e) => handlePubMedSearch(e)} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={pubmedQuery}
            onChange={(e) => setPubmedQuery(e.target.value)}
            placeholder="Search health topic (e.g., resting heart rate, circadian sleep, mindfulness)"
            aria-label="Search PubMed health topic"
            className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-violet-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={pubmedLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2 text-sm font-bold text-white hover:bg-violet-500 disabled:opacity-60 transition"
          >
            {pubmedLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Search PubMed
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {['sleep hygiene', 'resting heart rate', 'tension headache', 'aerobic exercise'].map(
            (topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => handlePubMedSearch(undefined, topic)}
                className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:bg-violet-100 dark:hover:bg-violet-950/60 transition"
              >
                {topic}
              </button>
            )
          )}
        </div>

        {pubmedError && (
          <div className="rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/50 p-3.5 text-xs text-rose-800 dark:text-rose-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{pubmedError}</span>
            </div>
            <a
              href={`https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(pubmedQuery)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold underline"
            >
              Open direct PubMed search <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}

        {pubmedHasSearched && !pubmedLoading && !pubmedError && pubmedResults.length === 0 && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No PubMed articles matched that query. Try broader keywords.
          </p>
        )}

        {pubmedResults.length > 0 && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {pubmedResults.map((article) => (
              <article
                key={article.pmid}
                className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    {article.title}
                  </h3>
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onResourceOpened?.()}
                    className="shrink-0 rounded-lg bg-violet-100 dark:bg-violet-950/70 px-2.5 py-1 text-[11px] font-bold text-violet-700 dark:text-violet-200 inline-flex items-center gap-1 hover:brightness-95"
                  >
                    PMID {article.pmid}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {article.journal} · {article.pubDate}
                  {article.authors.length > 0 ? ` · ${article.authors.join(', ')}` : ''}
                </p>
                {article.abstractText ? (
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-4">
                    {article.abstractText}
                  </p>
                ) : (
                  <p className="text-xs italic text-slate-500">
                    Abstract not included in record; view full entry on PubMed.
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ClinicalTrials.gov Official API */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FlaskConical className="h-5 w-5 text-amber-600 dark:text-amber-300" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                ClinicalTrials.gov Public Studies
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Listings are strictly informational. Eligibility, risks, and enrollment must be discussed directly with study staff and your clinician.
              </p>
            </div>
          </div>
          <a
            href="https://clinicaltrials.gov/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onResourceOpened?.()}
            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:underline"
          >
            ClinicalTrials.gov <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <form onSubmit={(e) => handleTrialsSearch(e)} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={trialsQuery}
            onChange={(e) => setTrialsQuery(e.target.value)}
            placeholder="Search condition or topic (e.g., insomnia, hypertension, physical activity)"
            aria-label="Search ClinicalTrials.gov studies"
            className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-amber-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={trialsLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2 text-sm font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-60 transition"
          >
            {trialsLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Search Studies
          </button>
        </form>

        {trialsError && (
          <div className="rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/50 p-3.5 text-xs text-rose-800 dark:text-rose-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{trialsError}</span>
            </div>
            <a
              href={`https://clinicaltrials.gov/search?term=${encodeURIComponent(trialsQuery)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold underline"
            >
              Open ClinicalTrials.gov Search <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}

        {trialsHasSearched && !trialsLoading && !trialsError && trialsResults.length === 0 && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No public clinical studies matched that term.
          </p>
        )}

        {trialsResults.length > 0 && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {trialsResults.map((study) => (
              <div
                key={study.nctId || study.title}
                className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    {study.title}
                  </h3>
                  <a
                    href={study.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onResourceOpened?.()}
                    className="shrink-0 rounded-lg bg-amber-100 dark:bg-amber-950/70 px-2.5 py-1 text-[11px] font-bold text-amber-800 dark:text-amber-200 inline-flex items-center gap-1"
                  >
                    {study.nctId || 'Study'} <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-0.5 font-semibold text-emerald-800 dark:text-emerald-200">
                    Status: {study.overallStatus}
                  </span>
                  <span className="rounded-full bg-sky-100 dark:bg-sky-950/60 px-2.5 py-0.5 font-semibold text-sky-800 dark:text-sky-200">
                    Type: {study.studyType}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  <strong>Conditions:</strong> {study.conditions.slice(0, 4).join(', ')}
                </p>
                {study.briefSummary && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3">
                    {study.briefSummary}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
