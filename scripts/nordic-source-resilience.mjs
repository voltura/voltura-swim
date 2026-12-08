// Nordic source resilience — Sweden-compatible fetch / batch behaviour.
//
// Verified against Sweden (repo voltura/voltura-swim, main, 2026-12-08;
// see ../resilience-sweden-verified.md and README.md):
//   - src/availability.ts:6  staleMs = 3*60*60*1000. A source is fresh iff
//     checked within 3h (5 min clock-skew allowance). App-side rule: NO code
//     change needed here — adapters only have to stamp `checkedAt` on
//     SUCCESS and never on failure, so fresh() keeps working. Last-good
//     hours stay in the catalogue but stop counting as fresh after 3h.
//   - scripts/import.mjs trySource / downloadOfficial: per-source try/catch
//     (log + continue, never abort the batch), per-venue failure keeps the
//     prior section verbatim, 16s timeout, up to 3 attempts, retry on
//     408/429/500/502/503/504 + transient network errors with backoff
//     honouring Retry-After capped at 15s, max 32 concurrent / 5 per host.
//   - scripts/catalog-snapshot.mjs assertOpeningHoursCoverage: if ANY source
//     failed AND freshly-checked venues are < 75% of the previous best
//     baseline, the new snapshot is NOT written at all.
//   - scripts/prepare-nordic-catalogue.mjs ALREADY has per-venue try/catch +
//     last-good retention, but NO retries, NO coverage guard, NO failure
//     count/summary. Do NOT edit that file in this round. This helper is
//     the shared piece the new adapters use instead, so the wiring step can
//     adopt it without touching the existing refresh loop.
//
// Usage: each operator module exports `venuesForRefresh()` —
//   [{ slug, url, parse, extraUrl? }] — and the refresh loop drives them
//   through refreshNordicVenues() below.

export const DEFAULT_TIMEOUT_MS = 16000; // Sweden: AbortSignal.timeout(16_000)
export const MAX_DELAY_MS = 15000; // Sweden: maxSourceRetryDelay
export const COVERAGE_FRACTION = 0.75; // Sweden: assertOpeningHoursCoverage
export const STALE_MS = 3 * 60 * 60 * 1000; // src/availability.ts:6 — app-side, reference only

export const RETRYABLE_STATUSES = new Set([408, 429, 500, 502, 503, 504]);
const TRANSIENT_CODES = new Set([
  "EAI_AGAIN", "ECONNRESET", "ECONNREFUSED", "ETIMEDOUT",
  "UND_ERR_CONNECT_TIMEOUT", "UND_ERR_SOCKET",
]);

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// Retry-After header value -> milliseconds, or null when absent/unparseable.
// Accepts delay-seconds and HTTP-date forms.
export function retryAfterMs(value) {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  if (/^\d+$/u.test(text)) return Number(text) * 1000;
  const date = Date.parse(text);
  if (Number.isFinite(date)) return Math.max(0, date - Date.now());
  return null;
}

function isTransient(error) {
  return error?.name === "TimeoutError" || TRANSIENT_CODES.has(error?.cause?.code);
}

// Per-venue isolation: try `run`, log "venue · error · ISO time" and record
// the failure, return undefined on failure. The batch MUST continue.
// `name` is "venue slug · source URL" (built by refreshNordicVenues).
// `failures` is a Map the caller owns; when omitted nothing is recorded.
export async function tryNordicSource(name, run, report = console.warn, failures) {
  try {
    return await run();
  } catch (error) {
    const reason = error?.message ?? String(error);
    failures?.set(name, reason);
    report(`${name} · ${reason} · ${new Date().toISOString()}`);
    return undefined;
  }
}

// Sweden's downloadOfficial, standalone: 16s timeout per attempt, up to 3
// attempts (retries: 2). Retries HTTP 408/429/500/502/503/504 with backoff
// honouring Retry-After, capped at 15s; retries transient network errors
// (incl. timeouts) with 500ms * (attempt+1). Anything else throws at once.
// `fetchImpl` defaults to global fetch; `sleepImpl` defaults to setTimeout
// (both injectable so tests run fast and offline).
// Returns the response text (Nordic adapters fetch HTML).
export async function fetchNordicSource(url, {
  fetchImpl = globalThis.fetch,
  sleepImpl = sleep,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  retries = 2,
  maxDelayMs = MAX_DELAY_MS,
} = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetchImpl(url, { signal: AbortSignal.timeout(timeoutMs) });
      if (response.ok) return await response.text();
      const status = response.status;
      const error = new Error(`HTTP ${status} for ${url}`);
      error.status = status;
      if (!RETRYABLE_STATUSES.has(status) || attempt === retries) throw error;
      const retryAfter = retryAfterMs(response.headers?.get?.("retry-after"));
      const backoff = retryAfter ?? (status === 429 ? 2000 : 500) * (attempt + 1);
      if (backoff > maxDelayMs) throw error;
      lastError = error;
      await sleepImpl(backoff);
    } catch (error) {
      if (error?.status !== undefined) throw error; // HTTP error already decided above
      lastError = error;
      if (!isTransient(error) || attempt === retries) throw error;
      await sleepImpl(500 * (attempt + 1));
    }
  }
  throw lastError;
}

// Whole-run coverage guard, mirroring catalog-snapshot.mjs:
// if any source failed AND freshly-checked venues are < 75% of the previous
// best baseline, refuse to publish (throw — the caller must not write the
// snapshot; the last deployed catalogue remains live).
export function assertNordicCoverage(refreshed, failed, baseline) {
  if (failed > 0 && refreshed < baseline * COVERAGE_FRACTION) {
    throw new Error(
      `Nordic refresh verified opening hours for only ${refreshed} venues. ` +
      `Previous successful coverage was ${baseline}. The new snapshot was not written.`,
    );
  }
}

// Batch runner: one venue's fetch/parse failure must not stop the batch,
// and must never wipe last-good hours.
//
// `venues`: [{ slug, url, parse(html, source, slug, extraHtml?), extraUrl? }]
// `prior`: Map (or plain object) slug -> prior section { hours, exceptions,
//   sources: { hours: { url, checkedAt } } } — kept VERBATIM on failure,
//   including its old checkedAt, so the 3h freshness rule keeps working.
// `download`: (url) => html text; defaults to fetchNordicSource.
// Returns { sections, failures, refreshed, failed } where sections maps
// slug -> new-or-prior section. Throws via assertNordicCoverage when the
// 75% guard trips (and `enforceCoverage` is true).
export async function refreshNordicVenues(venues, {
  download = url => fetchNordicSource(url),
  prior = new Map(),
  report = console.warn,
  now = new Date(),
  baseline = 0,
  enforceCoverage = true,
} = {}) {
  const priorMap = prior instanceof Map ? prior : new Map(Object.entries(prior));
  const failures = new Map();
  const sections = new Map();
  let refreshed = 0;
  for (const venue of venues) {
    const name = `${venue.slug} · ${venue.url}`;
    const result = await tryNordicSource(name, async () => {
      const html = await download(venue.url);
      const extraHtml = venue.extraUrl ? await download(venue.extraUrl) : undefined;
      // checkedAt is stamped here, on the success path only: it is only
      // stored in the catalogue when parse() below returns without throwing.
      const source = { url: venue.url, checkedAt: now.toISOString() };
      const parsed = await venue.parse(html, source, venue.slug, extraHtml);
      if (!parsed || !Array.isArray(parsed.hours)) throw new Error(`No hours parsed for ${venue.slug}`);
      return { ...parsed, sources: { hours: source } };
    }, report, failures);
    if (result === undefined) {
      // Failed fetch/parse: keep the prior section verbatim (last-good hours
      // + old checkedAt). A venue with no prior data stays absent — never
      // fabricate an empty section.
      if (priorMap.has(venue.slug)) sections.set(venue.slug, priorMap.get(venue.slug));
      continue;
    }
    sections.set(venue.slug, result);
    refreshed++;
  }
  if (enforceCoverage) assertNordicCoverage(refreshed, failures.size, baseline);
  return { sections, failures, refreshed, failed: failures.size };
}
