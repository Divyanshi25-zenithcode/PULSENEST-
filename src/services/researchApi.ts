import type { ClinicalTrialStudy, PubMedArticle } from '../types/health';

const PUBMED_CACHE = new Map<string, PubMedArticle[]>();
const TRIALS_CACHE = new Map<string, ClinicalTrialStudy[]>();

let lastNcbiRequestAt = 0;

/**
 * Enforces NCBI E-utilities guideline of <= 3 requests/sec without an API key.
 */
async function throttleNcbi(): Promise<void> {
  const now = Date.now();
  const elapsed = now - lastNcbiRequestAt;
  const minIntervalMs = 400;
  if (elapsed < minIntervalMs) {
    await new Promise((resolve) => setTimeout(resolve, minIntervalMs - elapsed));
  }
  lastNcbiRequestAt = Date.now();
}

export async function searchPubMed(query: string): Promise<PubMedArticle[]> {
  const cleaned = query.trim();
  if (!cleaned) return [];

  const cacheKey = cleaned.toLowerCase();
  const cached = PUBMED_CACHE.get(cacheKey);
  if (cached) return cached;

  await throttleNcbi();
  const searchUrl = new URL('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi');
  searchUrl.searchParams.set('db', 'pubmed');
  searchUrl.searchParams.set('term', cleaned);
  searchUrl.searchParams.set('retmax', '6');
  searchUrl.searchParams.set('retmode', 'json');
  searchUrl.searchParams.set('sort', 'relevance');
  searchUrl.searchParams.set('tool', 'PulseNestHealthPlatform');

  const searchRes = await fetch(searchUrl.toString());
  if (!searchRes.ok) {
    throw new Error(`PubMed search failed (HTTP ${searchRes.status})`);
  }

  const searchJson = await searchRes.json();
  const idList: string[] = searchJson?.esearchresult?.idlist ?? [];
  if (idList.length === 0) {
    PUBMED_CACHE.set(cacheKey, []);
    return [];
  }

  await throttleNcbi();
  const fetchUrl = new URL('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi');
  fetchUrl.searchParams.set('db', 'pubmed');
  fetchUrl.searchParams.set('id', idList.join(','));
  fetchUrl.searchParams.set('retmode', 'xml');
  fetchUrl.searchParams.set('tool', 'PulseNestHealthPlatform');

  const xmlRes = await fetch(fetchUrl.toString());
  if (!xmlRes.ok) {
    throw new Error(`PubMed article fetch failed (HTTP ${xmlRes.status})`);
  }

  const xmlText = await xmlRes.text();
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'application/xml');
  const articleNodes = Array.from(doc.querySelectorAll('PubmedArticle'));

  const articles: PubMedArticle[] = articleNodes.map((node) => {
    const pmid = node.querySelector('MedlineCitation > PMID')?.textContent?.trim() || '';
    const title =
      node.querySelector('Article > ArticleTitle')?.textContent?.replace(/\s+/g, ' ').trim() ||
      'Untitled PubMed Article';

    const journal =
      node.querySelector('Article > Journal > Title')?.textContent?.trim() ||
      node.querySelector('MedlineJournalInfo > MedlineTA')?.textContent?.trim() ||
      'PubMed Indexed Journal';

    const year = node.querySelector('JournalIssue > PubDate > Year')?.textContent?.trim();
    const month = node.querySelector('JournalIssue > PubDate > Month')?.textContent?.trim();
    const medlineDate = node.querySelector('JournalIssue > PubDate > MedlineDate')?.textContent?.trim();
    const pubDate = [month, year].filter(Boolean).join(' ') || medlineDate || 'Date unavailable';

    const authorNodes = Array.from(node.querySelectorAll('AuthorList > Author')).slice(0, 5);
    const authors = authorNodes
      .map((a) => {
        const last = a.querySelector('LastName')?.textContent?.trim() || '';
        const initials = a.querySelector('Initials')?.textContent?.trim() || '';
        const collective = a.querySelector('CollectiveName')?.textContent?.trim() || '';
        return collective || [last, initials].filter(Boolean).join(' ');
      })
      .filter(Boolean);

    const abstractSegments = Array.from(node.querySelectorAll('Abstract > AbstractText'))
      .map((el) => {
        const label = el.getAttribute('Label');
        const txt = el.textContent?.replace(/\s+/g, ' ').trim() || '';
        return label ? `${label}: ${txt}` : txt;
      })
      .filter(Boolean);

    return {
      pmid,
      title,
      pubDate,
      authors,
      journal,
      url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
      abstractText: abstractSegments.join(' ') || undefined,
    };
  });

  PUBMED_CACHE.set(cacheKey, articles);
  return articles;
}

export async function searchClinicalTrials(query: string): Promise<ClinicalTrialStudy[]> {
  const cleaned = query.trim();
  if (!cleaned) return [];

  const cacheKey = cleaned.toLowerCase();
  const cached = TRIALS_CACHE.get(cacheKey);
  if (cached) return cached;

  const apiUrl = new URL('https://clinicaltrials.gov/api/v2/studies');
  apiUrl.searchParams.set('query.term', cleaned);
  apiUrl.searchParams.set('pageSize', '6');

  const res = await fetch(apiUrl.toString());
  if (!res.ok) {
    throw new Error(`ClinicalTrials.gov request failed (HTTP ${res.status})`);
  }

  const data = await res.json();
  const studiesRaw: Array<Record<string, unknown>> = Array.isArray(data?.studies) ? data.studies : [];

  const studies: ClinicalTrialStudy[] = studiesRaw.map((entry) => {
    const proto = (entry.protocolSection as Record<string, unknown>) || {};
    const idMod = (proto.identificationModule as Record<string, unknown>) || {};
    const statusMod = (proto.statusModule as Record<string, unknown>) || {};
    const condMod = (proto.conditionsModule as Record<string, unknown>) || {};
    const designMod = (proto.designModule as Record<string, unknown>) || {};
    const descMod = (proto.descriptionModule as Record<string, unknown>) || {};

    const nctId = String(idMod.nctId || '');
    const title = String(idMod.briefTitle || idMod.officialTitle || 'Untitled Clinical Study');
    const conditions = Array.isArray(condMod.conditions)
      ? condMod.conditions.map((c) => String(c))
      : ['General / Unspecified'];
    const overallStatus = String(statusMod.overallStatus || 'UNKNOWN');
    const studyType = String(designMod.studyType || 'UNSPECIFIED');
    const briefSummary = descMod.briefSummary ? String(descMod.briefSummary) : undefined;

    return {
      nctId,
      title,
      conditions,
      overallStatus,
      studyType,
      url: nctId ? `https://clinicaltrials.gov/study/${nctId}` : 'https://clinicaltrials.gov/',
      briefSummary,
    };
  });

  TRIALS_CACHE.set(cacheKey, studies);
  return studies;
}
