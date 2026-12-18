import { CURATED_GLOSSARY } from '../data/glossaryData';
import type { GlossaryTerm } from '../types/health';

export interface ExplainerResult {
  mode: 'ai-grounded' | 'curated-glossary';
  title: string;
  plainExplanation: string;
  unfamiliarTerms: Array<{ term: string; definition: string }>;
  questionsForClinician: string[];
  sources: Array<{ label: string; url: string }>;
  safetyNote: string;
  matchedTermsCount?: number;
}

export interface AiBackendStatus {
  aiConfigured: boolean;
  provider: string | null;
}

export function getOptionalBackendBase(): string | null {
  const configured = import.meta.env.VITE_API_BASE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');

  // In production static hosting (e.g., GitHub Pages) without a configured backend URL,
  // skip calling /api/health to avoid unnecessary 404 requests.
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    const isLocalDev =
      import.meta.env.DEV ||
      host === 'localhost' ||
      host === '127.0.0.1';
    if (!isLocalDev) return null;
  }
  return '';
}

export async function checkAiBackendStatus(): Promise<AiBackendStatus> {
  const base = getOptionalBackendBase();
  if (base === null) return { aiConfigured: false, provider: null };

  try {
    const res = await fetch(`${base}/api/health`);
    if (!res.ok) return { aiConfigured: false, provider: null };
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return { aiConfigured: false, provider: null };
    const data = await res.json();
    return {
      aiConfigured: Boolean(data?.aiConfigured),
      provider: data?.provider ?? null,
    };
  } catch {
    return { aiConfigured: false, provider: null };
  }
}

/**
 * Basic client-side check to warn users against entering personal identifiers.
 */
export function containsPotentialIdentifiers(text: string): boolean {
  const emailPattern = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
  const phonePattern = /(?:\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/;
  const ssnPattern = /\b\d{3}-\d{2}-\d{4}\b/;
  const mrnPattern = /\b(?:mrn|dob|patient\s*id|ssn)\b/i;
  return (
    emailPattern.test(text) ||
    phonePattern.test(text) ||
    ssnPattern.test(text) ||
    mrnPattern.test(text)
  );
}

function findGlossaryMatches(query: string): GlossaryTerm[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];

  return CURATED_GLOSSARY.filter((entry) => {
    const termMatch = entry.term.toLowerCase().includes(q) || q.includes(entry.term.toLowerCase());
    const aliasMatch = entry.aliases.some(
      (alias) => q.includes(alias.toLowerCase()) || alias.toLowerCase().includes(q)
    );
    const subTermMatch = entry.unfamiliarTerms.some((ut) =>
      q.includes(ut.term.toLowerCase().split(' ')[0])
    );
    return termMatch || aliasMatch || subTermMatch;
  });
}

export async function explainHealthInput(
  query: string,
  preferAi: boolean
): Promise<ExplainerResult> {
  const cleaned = query.trim();
  const matches = findGlossaryMatches(cleaned);
  const primary = matches[0];

  // Attempt optional server-side AI simplification only if backend reported AI configured
  const backendBase = getOptionalBackendBase();
  if (preferAi && backendBase !== null) {
    try {
      const sourceContext = matches
        .map((m) => `${m.term}: ${m.plainExplanation}`)
        .join(' | ');
      const res = await fetch(`${backendBase}/api/explain`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: cleaned, sourceContext }),
      });
      if (res.ok) {
        const aiData = await res.json();
        return {
          mode: 'ai-grounded',
          title: aiData.title || cleaned,
          plainExplanation: aiData.plainExplanation,
          unfamiliarTerms: aiData.unfamiliarTerms || [],
          questionsForClinician: aiData.questionsForClinician || [],
          sources:
            primary?.sources || [
              { label: 'WHO Health Topics', url: 'https://www.who.int/health-topics/' },
              { label: 'CDC Health Topics', url: 'https://www.cdc.gov/health-topics.html' },
            ],
          safetyNote: aiData.safetyNote,
        };
      }
    } catch {
      // Fall through cleanly to curated glossary mode
    }
  }

  // Curated local glossary response (never simulates AI)
  if (primary) {
    const combinedUnfamiliar = matches.flatMap((m) => m.unfamiliarTerms).slice(0, 6);
    const combinedQuestions = Array.from(
      new Set(matches.flatMap((m) => m.questionsForClinician))
    ).slice(0, 5);
    const combinedSources = Array.from(
      new Map(matches.flatMap((m) => m.sources).map((s) => [s.url, s])).values()
    );

    return {
      mode: 'curated-glossary',
      title: matches.length > 1 ? `${primary.term} (+${matches.length - 1} related)` : primary.term,
      plainExplanation: primary.plainExplanation,
      unfamiliarTerms: combinedUnfamiliar,
      questionsForClinician: combinedQuestions,
      sources: combinedSources,
      matchedTermsCount: matches.length,
      safetyNote:
        'Curated Educational Glossary Mode (no external AI connected). This overview provides general definitions only—not a diagnosis, lab interpretation, or treatment advice.',
    };
  }

  // Honest fallback when term is not in curated glossary and AI is unavailable
  return {
    mode: 'curated-glossary',
    title: cleaned.length > 64 ? 'Passage Summary Unavailable Offline' : `“${cleaned}” — Not in Local Glossary`,
    plainExplanation:
      'No external AI service is currently connected, and your exact phrase did not match an entry in PulseNest’s reviewed offline glossary. Rather than guessing or inventing an explanation, you can search authoritative medical references directly below or select one of our reviewed topics.',
    unfamiliarTerms: [],
    questionsForClinician: [
      'Could you explain what this term or finding means in plain language for my situation?',
      'Which trusted patient-education resources do you recommend for reading more about this?',
      'Is this something that requires follow-up or routine observation?',
    ],
    sources: [
      {
        label: `Search PubMed for "${cleaned.slice(0, 40)}"`,
        url: `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(cleaned.slice(0, 80))}`,
      },
      { label: 'WHO Health Topics', url: 'https://www.who.int/health-topics/' },
      { label: 'CDC Health Topics', url: 'https://www.cdc.gov/health-topics.html' },
    ],
    matchedTermsCount: 0,
    safetyNote:
      'PulseNest never invents unverified medical explanations when offline. Use the direct PubMed, WHO, or CDC links above or consult a healthcare professional.',
  };
}
