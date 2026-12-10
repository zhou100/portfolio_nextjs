import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

export const DEFAULT_AUTHOR_ID = '1c8nq8EAAAAJ';
export const DEFAULT_DATA_PATH = path.join(ROOT_DIR, 'src/content/scholar-citations.json');
export const DEFAULT_WRITING_PATH = path.join(ROOT_DIR, 'src/lib/writing.ts');

/**
 * Normalize a paper title for exact matching across punctuation, casing, and whitespace differences.
 */
export function normalizeTitle(title) {
  if (typeof title !== 'string') return '';
  return title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Redact any API key values from strings before logging or throwing errors.
 */
export function redactSecrets(message, apiKey) {
  let output = String(message ?? '');
  output = output.replace(/([?&]api_key=)[^&\s]+/gi, '$1[REDACTED]');
  if (apiKey && typeof apiKey === 'string') {
    output = output.split(apiKey).join('[REDACTED]');
    output = output.split(encodeURIComponent(apiKey)).join('[REDACTED]');
  }
  return output;
}

/**
 * Parse a non-negative integer from a number or numeric string. Returns null if invalid.
 */
function parseNonNegativeInt(value) {
  if (typeof value === 'number') {
    return Number.isInteger(value) && value >= 0 ? value : null;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (/^\d+$/.test(trimmed)) {
      const parsed = Number.parseInt(trimmed, 10);
      return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : null;
    }
  }
  return null;
}

/**
 * Extract `{ title, href }` entries from the `papers` array in `src/lib/writing.ts`.
 */
export function extractPapersFromWritingTs(source) {
  const blockMatch = source.match(/const\s+papers\s*:\s*Paper\[\]\s*=\s*\[([\s\S]*?)\n\];/);
  if (!blockMatch) {
    throw new Error('Could not locate `const papers: Paper[] = [...]` in src/lib/writing.ts');
  }

  const block = blockMatch[1];
  const objectMatches = block.match(/\{[\s\S]*?\}/g) ?? [];
  const extracted = [];

  for (const objText of objectMatches) {
    const titleMatch = objText.match(/\btitle\s*:\s*(['"])((?:\\.|(?!\1)[^\\])*)\1/);
    const hrefMatch = objText.match(/\bhref\s*:\s*(['"])((?:\\.|(?!\1)[^\\])*)\1/);
    if (!titleMatch || !hrefMatch) continue;

    const unescape = (str, quote) => str.replace(new RegExp(`\\\\${quote}`, 'g'), quote).replace(/\\\\/g, '\\');
    extracted.push({
      title: unescape(titleMatch[2], titleMatch[1]),
      href: unescape(hrefMatch[2], hrefMatch[1]),
    });
  }

  if (extracted.length === 0) {
    throw new Error('Extracted zero papers from src/lib/writing.ts');
  }

  return extracted;
}

/**
 * Parse a SerpApi Google Scholar Author API response into normalized citation data.
 */
export function parseScholarResponse(payload, localPapers, authorId = DEFAULT_AUTHOR_ID) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Invalid SerpApi response: expected JSON object');
  }

  if (payload.error) {
    throw new Error(`SerpApi error: ${String(payload.error)}`);
  }

  const table = Array.isArray(payload.cited_by?.table) ? payload.cited_by.table : [];
  let totalCitations = null;
  let hIndex = null;
  let i10Index = null;

  for (const row of table) {
    if (!row || typeof row !== 'object') continue;
    if (row.citations && typeof row.citations === 'object' && 'all' in row.citations) {
      totalCitations = parseNonNegativeInt(row.citations.all);
    }
    if (row.h_index && typeof row.h_index === 'object' && 'all' in row.h_index) {
      hIndex = parseNonNegativeInt(row.h_index.all);
    }
    if (row.i10_index && typeof row.i10_index === 'object' && 'all' in row.i10_index) {
      i10Index = parseNonNegativeInt(row.i10_index.all);
    }
  }

  if (totalCitations === null) {
    throw new Error('Missing or invalid totalCitations in SerpApi cited_by.table');
  }

  const articles = Array.isArray(payload.articles) ? payload.articles : [];
  const byNormalizedTitle = new Map();

  for (const article of articles) {
    if (!article || typeof article !== 'object') continue;
    const norm = normalizeTitle(article.title);
    if (!norm) continue;

    const rawCount = article.cited_by?.value;
    const citations =
      rawCount === null || rawCount === undefined || rawCount === ''
        ? 0
        : parseNonNegativeInt(rawCount);

    if (citations === null) continue;

    const scholarUrl =
      typeof article.link === 'string' && article.link.trim() ? article.link.trim() : undefined;

    const prev = byNormalizedTitle.get(norm);
    if (!prev || citations > prev.citations) {
      byNormalizedTitle.set(norm, { citations, scholarUrl });
    }
  }

  const papers = {};
  const unmatchedPapers = [];
  for (const paper of localPapers) {
    const norm = normalizeTitle(paper.title);
    if (!norm) {
      unmatchedPapers.push(paper.title);
      continue;
    }
    const match = byNormalizedTitle.get(norm);
    if (!match) {
      unmatchedPapers.push(paper.title);
      continue;
    }

    const entry = {
      citations: match.citations,
      title: paper.title,
    };
    if (match.scholarUrl) {
      entry.scholarUrl = match.scholarUrl;
    }
    papers[paper.href] = entry;
  }

  if (Object.keys(papers).length === 0) {
    throw new Error('No local papers matched the SerpApi Google Scholar articles list');
  }

  return {
    authorId,
    totalCitations,
    hIndex,
    i10Index,
    papers,
    unmatchedPapers,
  };
}

/**
 * Emit explicit warnings for any local papers that did not match the Google Scholar response.
 */
export function reportUnmatchedPapers(
  unmatchedPapers,
  { warn = (message) => console.warn(message), isGitHubActions = Boolean(process.env.GITHUB_ACTIONS) } = {}
) {
  for (const title of unmatchedPapers) {
    if (isGitHubActions) {
      warn(`::warning::Google Scholar citation sync: unmatched paper "${title}"`);
    } else {
      warn(`Warning: unmatched paper in Google Scholar response: "${title}"`);
    }
  }
}

/**
 * Compare citation metrics and per-paper entries, ignoring `updatedAt`.
 */
export function hasCitationDataChanged(existing, parsed) {
  if (!existing || typeof existing !== 'object') return true;
  if (existing.updatedAt === null || existing.updatedAt === undefined) return true;

  if (
    existing.authorId !== parsed.authorId ||
    existing.totalCitations !== parsed.totalCitations ||
    existing.hIndex !== parsed.hIndex ||
    existing.i10Index !== parsed.i10Index
  ) {
    return true;
  }

  const existingPapers = existing.papers && typeof existing.papers === 'object' ? existing.papers : {};
  const existingKeys = Object.keys(existingPapers);
  const parsedKeys = Object.keys(parsed.papers);

  if (existingKeys.length !== parsedKeys.length) return true;

  for (const key of parsedKeys) {
    if (!Object.prototype.hasOwnProperty.call(existingPapers, key)) return true;
    const a = existingPapers[key];
    const b = parsed.papers[key];
    if (!a || typeof a !== 'object') return true;
    if (
      a.citations !== b.citations ||
      a.title !== b.title ||
      (a.scholarUrl ?? undefined) !== (b.scholarUrl ?? undefined)
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Build the next JSON payload given existing data, newly parsed data, and a YYYY-MM-DD date string.
 */
export function buildNextCitationsData(existing, parsed, today) {
  const changed = hasCitationDataChanged(existing, parsed);
  if (!changed) {
    return { changed: false, data: existing };
  }

  return {
    changed: true,
    data: {
      authorId: parsed.authorId,
      updatedAt: today,
      totalCitations: parsed.totalCitations,
      hIndex: parsed.hIndex,
      i10Index: parsed.i10Index,
      papers: parsed.papers,
    },
  };
}

/**
 * Fetch Google Scholar author metrics from SerpApi and update the static JSON file if changed.
 */
export async function syncScholarCitations({
  apiKey = process.env.SERPAPI_API_KEY,
  authorId = DEFAULT_AUTHOR_ID,
  dataPath = DEFAULT_DATA_PATH,
  writingPath = DEFAULT_WRITING_PATH,
  fetchImpl = globalThis.fetch,
  now = new Date(),
  warn = (message) => console.warn(message),
  isGitHubActions = Boolean(process.env.GITHUB_ACTIONS),
} = {}) {
  if (!apiKey || !apiKey.trim()) {
    throw new Error('SERPAPI_API_KEY environment variable is required');
  }

  const writingSource = fs.readFileSync(writingPath, 'utf8');
  const localPapers = extractPapersFromWritingTs(writingSource);

  let existing = null;
  if (fs.existsSync(dataPath)) {
    existing = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  }

  const params = new URLSearchParams({
    engine: 'google_scholar_author',
    author_id: authorId,
    hl: 'en',
    num: '100',
    api_key: apiKey.trim(),
  });
  const requestUrl = `https://serpapi.com/search.json?${params.toString()}`;

  let response;
  try {
    response = await fetchImpl(requestUrl, {
      headers: { Accept: 'application/json' },
    });
  } catch (error) {
    throw new Error(`Failed to fetch SerpApi: ${redactSecrets(error?.message ?? error, apiKey)}`);
  }

  if (!response.ok) {
    throw new Error(`SerpApi request failed with HTTP ${response.status}`);
  }

  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    throw new Error(`Failed to parse SerpApi JSON: ${redactSecrets(error?.message ?? error, apiKey)}`);
  }

  const parsed = parseScholarResponse(payload, localPapers, authorId);
  if (parsed.unmatchedPapers.length > 0) {
    reportUnmatchedPapers(parsed.unmatchedPapers, { warn, isGitHubActions });
  }

  const today = now.toISOString().slice(0, 10);
  const { changed, data } = buildNextCitationsData(existing, parsed, today);

  if (!changed) {
    return { changed: false, data, unmatchedPapers: parsed.unmatchedPapers };
  }

  fs.mkdirSync(path.dirname(dataPath), { recursive: true });
  fs.writeFileSync(dataPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  return { changed: true, data, unmatchedPapers: parsed.unmatchedPapers };
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isMainModule) {
  syncScholarCitations()
    .then(({ changed, data }) => {
      const matchedCount = Object.keys(data.papers).length;
      if (changed) {
        console.log(
          `Updated scholar-citations.json: ${data.totalCitations} total citations across ${matchedCount} matched papers (${data.updatedAt}).`
        );
      } else {
        console.log(
          `No citation changes detected (${data.totalCitations} total citations, ${matchedCount} matched papers).`
        );
      }
    })
    .catch((error) => {
      const safeMessage = redactSecrets(error?.message ?? error, process.env.SERPAPI_API_KEY);
      console.error(`Error syncing Google Scholar citations: ${safeMessage}`);
      process.exitCode = 1;
    });
}
