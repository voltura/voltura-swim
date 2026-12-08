// DRAFT — shared Nordic source-resilience helpers (Sweden-compatible).
// Status 2026-12-08/09: NOT wired into scripts/prepare-nordic-catalogue.mjs.
// Do NOT edit prepare-nordic-catalogue.mjs in this round; these helpers are
// written so the wiring change (and the per-venue adapters in
// scripts/danish-gapfill-pool-hours.mjs) can use them, and so the
// resilience behaviour is testable in isolation on this machine.
//
// Verified Sweden behaviour (repo voltura/voltura-swim, main 41bc0b69;
// see ../resilience-sweden-verified.md for file/line refs):
// - src/availability.ts:6: staleMs = 3*60*60*1000. A source is fresh iff
//   checked within 3 h. Last-good hours stay in the catalogue but stop
//   counting as fresh after 3 h. Consequence for adapters: stamp
//   checkedAt on success ONLY, never on failure.
// - scripts/import.mjs: per-source trySource logs + continues; per-venue
//   failure keeps the prior section verbatim; 16 s timeout, up to 3
//   attempts, retry on 408/429/500/502/503/504 + transient network
//   errors with backoff honouring Retry-After capped at 15 s; max 32
//   concurrent / 5 per host; 75% coverage guard (assertOpeningHoursCoverage)
//   refuses to publish when failures exist and fresh coverage < 75% of
//   the previous best baseline.
// - scripts/prepare-nordic-catalogue.mjs ALREADY has per-venue try/catch
//   + last-good retention, but NO retries, NO coverage guard, NO failure
//   count/summary. This file supplies those missing pieces. It does not
//   change the refresh itself.

const retryableStatuses = new Set([408, 429, 500, 502, 503, 504]);
const transientCodes = new Set([
  "EAI_AGAIN",
  "ECONNRESET",
  "ECONNREFUSED",
  "ETIMEDOUT",
  "UND_ERR_CONNECT_TIMEOUT",
  "UND_ERR_SOCKET",
]);

// Sweden: Retry-After in seconds, or an HTTP date. Capped by maxDelayMs.
function retryAfterMilliseconds(value, now = Date.now()) {
  if (!value) return undefined;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const date = Date.parse(value);
  if (Number.isFinite(date)) return Math.max(0, date - now);
  return undefined;
}

const defaultSleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// Fetch one official source the way Sweden does: 16 s per attempt, up to
// 3 attempts (attempt 0, 1, 2), retry on 408/429/500/502/503/504 and on
// transient network errors, backoff honouring Retry-After capped at
// 15 s. Returns the response text. Throws on a non-retryable status or
// when the attempts run out — the caller (tryNordicSource) decides what
// a throw means for that venue, and must keep the prior section.
// NOTE on the timeout: Sweden uses 16_000 ms (import.mjs); the Nordic
// refresh currently uses 15_000 ms (prepare-nordic-catalogue.mjs
// sourceHtml). This helper defaults to Sweden's 16_000 ms.
export async function fetchNordicSource(url, {
  fetchImpl = fetch,
  timeoutMs = 16000,
  retries = 2,
  maxDelayMs = 15000,
  sleep = defaultSleep,
} = {}) {
  const attempt = async (index = 0) => {
    try {
      const response = await fetchImpl(url, { signal: AbortSignal.timeout(timeoutMs) });
      if (!response.ok) {
        const retryAfter = retryAfterMilliseconds(response.headers?.get?.("retry-after"));
        const rateLimited = response.status === 429;
        const backoff = retryAfter ?? (rateLimited ? 2000 : 500) * (index + 1);
        if (index < retries && retryableStatuses.has(response.status) && backoff <= maxDelayMs) {
          await sleep(backoff);
          return attempt(index + 1);
        }
        const error = new Error(`HTTP ${response.status} for ${url}`);
        error.status = response.status;
        throw error;
      }
      return await response.text();
    } catch (error) {
      if (error.status !== undefined) throw error;
      const transient = transientCodes.has(error.cause?.code) || error.name === "TimeoutError";
      if (index < retries && transient) {
        await sleep(500 * (index + 1));
        return attempt(index + 1);
      }
      throw error;
    }
  };
  return attempt();
}

// Run one venue's fetch+parse. On failure: log
// "venue · source URL · error · ISO time", record the failure in the
// supplied map (if any), and return undefined — the caller keeps the
// prior section verbatim and continues with the next venue. A parser
// throw fails ONLY that venue, never the batch.
export async function tryNordicSource(name, run, { report = console.warn, failures } = {}) {
  try {
    return await run();
  } catch (error) {
    const reason = error?.message ?? String(error);
    if (failures) failures.set(name, reason);
    report(`${name} · ${reason} · ${new Date().toISOString()}`);
    return undefined;
  }
}

// Sweden's coverage guard (scripts/catalog-snapshot.mjs,
// assertOpeningHoursCoverage): if ANY source failed AND freshly-checked
// venues are < 75% of the previous best baseline coverage, refuse to
// publish — the last deployed catalogue remains live. `baseline` is the
// previous best count of venues with freshly checked hours; `refreshed`
// is this run's count; `failed` is this run's failure count.
export function assertNordicCoverage(refreshed, failed, baseline) {
  if (failed && refreshed < baseline * 0.75) {
    throw new Error(
      `Nordic refresh verified opening hours for only ${refreshed} venues. ` +
      `Previous successful coverage was ${baseline}. The new snapshot was not written.`,
    );
  }
}
