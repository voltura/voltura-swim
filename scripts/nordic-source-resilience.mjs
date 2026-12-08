// Shared resilience helpers for the Nordic refresh, matching Sweden's verified
// behaviour (see ../resilience-sweden-verified.md and scripts/import.mjs at
// main 41bc0b69). Do NOT edit scripts/prepare-nordic-catalogue.mjs in this
// round — this module is the drop-in the wiring step calls instead of its
// single-attempt download + bare try/catch.
//
// Sweden, verified 2026-12-08:
// - src/availability.ts:6: staleMs = 3h. fresh() (lines 183-188) trusts a
//   source only while age is >= -5 min (clock skew) and <= 3h. Last-good hours
//   stay in the catalogue but stop counting as fresh after 3h. Consequence:
//   stamp checkedAt on success ONLY, never on failure.
// - import.mjs trySource (~193-205): per-source try/catch, logs and continues,
//   records the failure, returns undefined. One failed source never aborts
//   the batch.
// - import.mjs downloadOfficial (~144-192): AbortSignal.timeout(16_000),
//   up to 3 attempts; retry on HTTP 408/429/500/502/503/504 honouring
//   Retry-After, backoff (500 or 2_000) * (attempt+1), capped at 15_000 ms;
//   transient network errors (EAI_AGAIN, ECONNRESET, ECONNREFUSED, ETIMEDOUT,
//   UND_ERR_CONNECT_TIMEOUT, UND_ERR_SOCKET, TimeoutError) retried the same way.
// - catalog-snapshot.mjs assertOpeningHoursCoverage: if ANY source failed and
//   freshly-checked venues are < 75% of the previous best baseline, the run
//   throws and the new snapshot is NOT written — last deployed catalogue stays live.
//
// Default timeout here is Sweden's 16_000 ms (prepare-nordic-catalogue.mjs
// uses 15_000 ms for its single attempt; the difference is documented, not
// silently harmonised).

export const nordicStaleMs = 3 * 60 * 60 * 1000;
const skewMs = 5 * 60 * 1000;

// App-side freshness rule (src/availability.ts:183-188): a source counts as
// fresh while its checkedAt is at most 3h old (with a 5 min clock-skew
// allowance). Adapters must never stamp checkedAt on a failed run.
export function isFreshNordicHours(source, now = new Date()) {
  if (!source?.checkedAt) return false;
  const age = now.getTime() - Date.parse(source.checkedAt);
  return age >= -skewMs && age <= nordicStaleMs;
}

// Failures recorded by tryNordicSource, keyed by source URL, for the coverage
// guard and the run summary. Reset between runs / tests.
export const nordicSourceFailures = new Map();
export function resetNordicSourceFailures() {
  nordicSourceFailures.clear();
}
export function nordicFailureCount() {
  return nordicSourceFailures.size;
}

const diagnostic = value => String(value ?? "").replace(/\s+/gu, " ").trim();

// Per-venue isolation (Sweden trySource): run the venue's fetch+parse; on
// failure log "venue · source URL · error · ISO time", record the failure and
// return undefined so the caller keeps the prior section verbatim. A parser
// throw must fail ONLY that venue, never the batch.
export async function tryNordicSource(name, url, run, report = console.warn) {
  try {
    return await run();
  } catch (error) {
    const reason = diagnostic(error?.message ?? String(error));
    nordicSourceFailures.set(url, reason);
    report(`Source refresh: ${name} · ${url} · ${reason} · ${new Date().toISOString()}`);
    return undefined;
  }
}

const retryStatuses = new Set([408, 429, 500, 502, 503, 504]);
const transientCodes = new Set([
  "EAI_AGAIN", "ECONNRESET", "ECONNREFUSED", "ETIMEDOUT",
  "UND_ERR_CONNECT_TIMEOUT", "UND_ERR_SOCKET",
]);
const maxRetryDelayMs = 15_000;

function retryAfterMs(response) {
  const value = response?.headers?.get?.("retry-after");
  if (value === null || value === undefined) return undefined;
  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds >= 0) return seconds * 1000;
  const date = Date.parse(value);
  if (Number.isFinite(date)) return Math.max(0, date - Date.now());
  return undefined;
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// Fetch with Sweden's timeout/retry rules: 16 s per attempt, up to 3 attempts
// (retries: 2), retry on 408/429/500/502/503/504 honouring Retry-After and on
// transient network errors, backoff (500 or 2_000) * (attempt+1) capped at
// 15 s. Returns the response text. `fetchImpl` and `sleepImpl` are injectable
// for tests; the default is the global fetch.
export async function fetchNordicSource(url, {
  fetchImpl = globalThis.fetch,
  sleepImpl = sleep,
  timeoutMs = 16_000,
  retries = 2,
} = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetchImpl(url, { signal: AbortSignal.timeout(timeoutMs) });
      if (response.ok) return await response.text();
      const retryAfter = retryAfterMs(response);
      const rateLimited = response.status === 429;
      const backoff = retryAfter ?? (rateLimited ? 2_000 : 500) * (attempt + 1);
      if (attempt < retries && retryStatuses.has(response.status) && backoff <= maxRetryDelayMs) {
        await sleepImpl(backoff);
        continue;
      }
      const error = new Error(`HTTP ${response.status} for ${url}`);
      error.status = response.status;
      throw error;
    } catch (error) {
      if (error?.status) throw error;
      const transient = error?.name === "TimeoutError" || error?.name === "AbortError"
        || transientCodes.has(error?.cause?.code);
      lastError = error;
      if (attempt >= retries || !transient) {
        throw new Error(diagnostic(error.message).includes(url) ? error.message : `${error.message} for ${url}`, { cause: error.cause });
      }
      await sleepImpl(500 * (attempt + 1));
    }
  }
  throw lastError;
}

// Whole-run coverage guard (Sweden assertOpeningHoursCoverage): if any source
// failed and freshly-checked venues are below 75% of the previous best
// baseline, refuse to publish — the last deployed catalogue stays live.
export function assertNordicCoverage(refreshed, failed, baseline) {
  if (failed && refreshed < baseline * 0.75) {
    throw new Error(`Nordic refresh verified opening hours for only ${refreshed} venues. Previous successful coverage was ${baseline}. The new snapshot was not written.`);
  }
}
