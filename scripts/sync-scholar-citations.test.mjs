import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  DEFAULT_AUTHOR_ID,
  DEFAULT_WRITING_PATH,
  extractPapersFromWritingTs,
  normalizeTitle,
  parseScholarResponse,
  redactSecrets,
  syncScholarCitations,
} from './sync-scholar-citations.mjs';

const SAMPLE_PAPERS = [
  {
    title: 'Machine learning for food security: Principles for transparency and usability',
    href: 'https://onlinelibrary.wiley.com/doi/abs/10.1002/aepp.13214',
  },
  {
    title: 'A data-driven approach improves food insecurity crisis prediction',
    href: 'https://www.sciencedirect.com/science/article/abs/pii/S0305750X19301603',
  },
  {
    title: 'Effects of stockholding policy on maize prices: Evidence from Zambia',
    href: 'https://www.degruyter.com/document/doi/10.1515/jafio-2019-0057/html',
  },
];

const SAMPLE_WRITING_TS = `
const papers: Paper[] = [
${SAMPLE_PAPERS.map(
  (p) => `  {
    title: '${p.title}',
    href: '${p.href}',
  },`
).join('\n')}
];
`;

function makeMockSerpApiResponse(overrides = {}) {
  return {
    cited_by: {
      table: [
        { citations: { all: 182, since_2021: 160 } },
        { h_index: { all: 3, since_2021: 3 } },
        { i10_index: { all: 3, since_2021: 3 } },
      ],
    },
    articles: [
      {
        title: 'Machine Learning for Food Security: Principles for Transparency and Usability',
        link: 'https://scholar.google.com/citations?view_op=view_citation&citation_for_view=1',
        cited_by: { value: 64 },
      },
      {
        title: 'A data-driven approach improves food insecurity crisis prediction.',
        link: 'https://scholar.google.com/citations?view_op=view_citation&citation_for_view=2',
        cited_by: { value: 117 },
      },
      {
        title: 'Effects of stockholding policy on maize prices — Evidence from Zambia',
        link: 'https://scholar.google.com/citations?view_op=view_citation&citation_for_view=3',
        cited_by: { value: 1 },
      },
      {
        title: 'Unmatched working paper title',
        cited_by: { value: 12 },
      },
      {
        // Missing title should be safely ignored
        cited_by: { value: 5 },
      },
    ],
    ...overrides,
  };
}

test('normalizeTitle strips punctuation, case, and extra whitespace', () => {
  assert.equal(
    normalizeTitle('  Machine Learning for Food Security: Principles—for Transparency!  '),
    'machine learning for food security principles for transparency'
  );
  assert.equal(normalizeTitle(null), '');
  assert.equal(normalizeTitle(undefined), '');
});

test('extractPapersFromWritingTs parses valid paper entries from src/lib/writing.ts', () => {
  const source = fs.readFileSync(DEFAULT_WRITING_PATH, 'utf8');
  const papers = extractPapersFromWritingTs(source);
  assert.ok(Array.isArray(papers) && papers.length > 0, 'Expected at least one paper');

  const seenHrefs = new Set();
  for (const paper of papers) {
    assert.equal(typeof paper.title, 'string');
    assert.ok(paper.title.trim().length > 0, 'Paper title must be non-empty');
    assert.equal(typeof paper.href, 'string');
    assert.ok(paper.href.startsWith('https://'), `Paper href must start with https://: ${paper.href}`);
    assert.ok(!seenHrefs.has(paper.href), `Duplicate paper href: ${paper.href}`);
    seenHrefs.add(paper.href);
  }
});

test('parseScholarResponse parses metrics, matches normalized titles, and handles singular/null counts', () => {
  const parsed = parseScholarResponse(makeMockSerpApiResponse(), SAMPLE_PAPERS, DEFAULT_AUTHOR_ID);

  assert.equal(parsed.authorId, DEFAULT_AUTHOR_ID);
  assert.equal(parsed.totalCitations, 182);
  assert.equal(parsed.hIndex, 3);
  assert.equal(parsed.i10Index, 3);
  assert.equal(Object.keys(parsed.papers).length, 3);
  assert.deepEqual(parsed.unmatchedPapers, []);

  assert.deepEqual(parsed.papers[SAMPLE_PAPERS[0].href], {
    citations: 64,
    title: SAMPLE_PAPERS[0].title,
    scholarUrl: 'https://scholar.google.com/citations?view_op=view_citation&citation_for_view=1',
  });
  assert.equal(parsed.papers[SAMPLE_PAPERS[2].href].citations, 1);

  // Null cited_by.value defaults to 0 instead of failing
  const zeroResponse = makeMockSerpApiResponse({
    articles: [
      {
        title: SAMPLE_PAPERS[0].title,
        cited_by: { value: null },
      },
    ],
  });
  const parsedZero = parseScholarResponse(zeroResponse, SAMPLE_PAPERS, DEFAULT_AUTHOR_ID);
  assert.equal(parsedZero.papers[SAMPLE_PAPERS[0].href].citations, 0);
});

test('parseScholarResponse throws on API error, missing totalCitations, or zero matched papers', () => {
  assert.throws(
    () => parseScholarResponse({ error: 'Invalid API key' }, SAMPLE_PAPERS),
    /SerpApi error/
  );

  assert.throws(
    () => parseScholarResponse({ cited_by: { table: [] }, articles: [] }, SAMPLE_PAPERS),
    /totalCitations/
  );

  assert.throws(
    () =>
      parseScholarResponse(
        makeMockSerpApiResponse({
          articles: [{ title: 'Completely unrelated paper', cited_by: { value: 99 } }],
        }),
        SAMPLE_PAPERS
      ),
    /No local papers matched/
  );
});

test('syncScholarCitations writes on change, skips rewrite when unchanged, and never overwrites on error', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'scholar-sync-test-'));
  const dataPath = path.join(tmpDir, 'scholar-citations.json');
  const writingPath = path.join(tmpDir, 'writing.ts');
  fs.writeFileSync(writingPath, SAMPLE_WRITING_TS, 'utf8');
  const initialData = {
    authorId: DEFAULT_AUTHOR_ID,
    updatedAt: null,
    totalCitations: null,
    hIndex: null,
    i10Index: null,
    papers: {},
  };
  fs.writeFileSync(dataPath, `${JSON.stringify(initialData, null, 2)}\n`, 'utf8');

  const fakeApiKey = 'super_secret_test_key_12345';
  const mockPayload = makeMockSerpApiResponse();

  try {
    // 1. First sync populates the file
    const first = await syncScholarCitations({
      apiKey: fakeApiKey,
      dataPath,
      writingPath,
      now: new Date('2026-12-01T08:00:00Z'),
      fetchImpl: async (url) => {
        assert.match(url, /engine=google_scholar_author/);
        assert.match(url, /author_id=1c8nq8EAAAAJ/);
        return { ok: true, status: 200, json: async () => mockPayload };
      },
    });

    assert.equal(first.changed, true);
    const savedAfterFirst = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    assert.equal(savedAfterFirst.updatedAt, '2026-12-01');
    assert.equal(savedAfterFirst.totalCitations, 182);

    // 2. Second sync with identical metrics does NOT rewrite or bump updatedAt
    const rawBeforeSecond = fs.readFileSync(dataPath, 'utf8');
    const second = await syncScholarCitations({
      apiKey: fakeApiKey,
      dataPath,
      writingPath,
      now: new Date('2027-01-01T08:00:00Z'),
      fetchImpl: async () => ({ ok: true, status: 200, json: async () => mockPayload }),
    });

    assert.equal(second.changed, false);
    assert.equal(fs.readFileSync(dataPath, 'utf8'), rawBeforeSecond);

    // 3. API failure does NOT overwrite existing JSON and redacts API key
    await assert.rejects(
      () =>
        syncScholarCitations({
          apiKey: fakeApiKey,
          dataPath,
          writingPath,
          now: new Date('2027-02-01T08:00:00Z'),
          fetchImpl: async (url) => {
            throw new Error(`Network failure for ${url}`);
          },
        }),
      (err) => {
        assert.ok(!err.message.includes(fakeApiKey), 'Error message must not leak API key');
        assert.match(err.message, /\[REDACTED\]/);
        return true;
      }
    );
    assert.equal(fs.readFileSync(dataPath, 'utf8'), rawBeforeSecond);

    // 4. HTTP error does NOT overwrite existing JSON
    await assert.rejects(
      () =>
        syncScholarCitations({
          apiKey: fakeApiKey,
          dataPath,
          writingPath,
          fetchImpl: async () => ({ ok: false, status: 429 }),
        }),
      /HTTP 429/
    );
    assert.equal(fs.readFileSync(dataPath, 'utf8'), rawBeforeSecond);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('parseScholarResponse and syncScholarCitations warn explicitly when only some papers match', async () => {
  const partialResponse = makeMockSerpApiResponse({
    articles: [
      {
        title: SAMPLE_PAPERS[0].title,
        link: 'https://scholar.google.com/citations?view_op=view_citation&citation_for_view=1',
        cited_by: { value: 64 },
      },
      {
        title: SAMPLE_PAPERS[1].title,
        link: 'https://scholar.google.com/citations?view_op=view_citation&citation_for_view=2',
        cited_by: { value: 117 },
      },
    ],
  });

  const parsed = parseScholarResponse(partialResponse, SAMPLE_PAPERS, DEFAULT_AUTHOR_ID);
  assert.equal(Object.keys(parsed.papers).length, 2);
  assert.deepEqual(parsed.unmatchedPapers, [SAMPLE_PAPERS[2].title]);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'scholar-partial-test-'));
  const dataPath = path.join(tmpDir, 'scholar-citations.json');
  const writingPath = path.join(tmpDir, 'writing.ts');
  fs.writeFileSync(writingPath, SAMPLE_WRITING_TS, 'utf8');
  const warnings = [];
  const ghaWarnings = [];

  try {
    const result = await syncScholarCitations({
      apiKey: 'test_key',
      dataPath,
      writingPath,
      now: new Date('2026-12-01T08:00:00Z'),
      fetchImpl: async () => ({ ok: true, status: 200, json: async () => partialResponse }),
      warn: (msg) => warnings.push(msg),
      isGitHubActions: false,
    });

    assert.equal(result.changed, true);
    assert.deepEqual(result.unmatchedPapers, [SAMPLE_PAPERS[2].title]);
    assert.equal(warnings.length, 1);
    assert.ok(warnings[0].includes(SAMPLE_PAPERS[2].title));

    const saved = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    assert.equal('unmatchedPapers' in saved, false);

    // Also verify GitHub Actions ::warning:: annotation format
    await syncScholarCitations({
      apiKey: 'test_key',
      dataPath,
      writingPath,
      now: new Date('2026-12-02T08:00:00Z'),
      fetchImpl: async () => ({ ok: true, status: 200, json: async () => partialResponse }),
      warn: (msg) => ghaWarnings.push(msg),
      isGitHubActions: true,
    });

    assert.equal(ghaWarnings.length, 1);
    assert.match(ghaWarnings[0], /^::warning::/);
    assert.ok(ghaWarnings[0].includes(SAMPLE_PAPERS[2].title));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('redactSecrets strips api_key query param and literal key occurrences', () => {
  const key = 'abc123SECRET';
  const raw = `GET https://serpapi.com/search.json?engine=google_scholar_author&api_key=${key}&hl=en failed (${key})`;
  const redacted = redactSecrets(raw, key);
  assert.ok(!redacted.includes(key));
  assert.match(redacted, /api_key=\[REDACTED\]/);
});
