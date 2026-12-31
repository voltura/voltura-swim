import { vandhallaBrowserSource } from "./sala-browser-source.mjs";
import { fetchSourceResponse, readSourceResponse, sourceDiagnostic } from "./source-response.mjs";

// Shared Nordic source-resilience helpers — Sweden-compatible.
// Verified against scripts/import.mjs (Sweden) and
// scripts/prepare-nordic-catalogue.mjs (Nordic) on repo voltura/voltura-swim,
// main 2026-12-08. See README.md ("Resilience") for the verified findings.
//
// Rules implemented here (Sweden's, matched exactly where the values are
// known):
// - Per-venue isolation: tryNordicSource catches a venue's failure, logs
//   `venue · source URL · error · ISO time`, records it in the failures map,
//   and returns undefined so the batch continues. One failed fetch/parse
//   must never stop the batch.
// - Last-good retention: refreshNordicBatch returns the prior section
//   VERBATIM (old checkedAt untouched) when a venue fails. A failed fetch
//   must never wipe last-good hours to unknown. Only a venue with no prior
//   data gets `null` (no hours to keep).
// - checkedAt is stamped on success only, never on failure, so
//   src/availability.ts fresh() (3 h staleness window, staleMs =
//   3*60*60*1000) keeps working: after 3 h without a successful re-check
//   the venue drops out of verified availability and the app shows it as
//   unconfirmed, while the last-good hours stay in the catalogue.
// - Retries: fetchNordicSource uses a 16 s timeout per attempt, up to 3
//   attempts, retrying HTTP 408/429/500/502/503/504 and transient network
//   errors, with backoff honouring Retry-After, capped at 15 s.
// - No coverage threshold: nothing in this module refuses a publish
//   on a percentage. A run publishes whatever refreshed; a failed
//   venue keeps its prior section verbatim (above). Even a partial
//   refresh is more than the last deployed catalogue had.
// - Atomic publish is the caller's job (write temp file, then rename), as
//   in Sweden's import.mjs; this helper only decides whether a run may
//   publish.
//
// Wired 2026-12-09 for Norway (Joakim approved): prepare-nordic-catalogue.mjs
// uses fetchNordicSource / tryNordicSource from here
// for the norwegianPools registry. The 5 JavaScript-only Norwegian venues
// are wired with a Playwright browser source
// (scripts/norwegian-browser-source.mjs): plain fetch stays the default
// and the browser renders the page only when the plain HTML carries no
// timetable. Rendered-DOM validation on Lenovo is still outstanding for
// those five — on this VM Chromium cannot reach their hosts.
// Wired 2026-12-09 for Iceland (same pattern): prepare-nordic-catalogue.mjs
// uses the same helpers for the icelandPools registry
// (scripts/iceland-pool-hours-registry.mjs, 55 venues). 6 slugs are not
// wired: siglufjordur + olafsfjordur (Christmas-hours image unread),
// laugarvatn + laugarvatn-gym (PDF layout unvalidated), sundlaugin-i-grimsey
// (phone verification outstanding) and borgarnes-outdoor (covered by the
// borgarnes-indoor entry for the same section).
// Unified 2026-12-09 for Denmark: the Denmark branch had evolved this module
// independently with a different tryNordicSource call shape
// (options object { report, failures } instead of positional
// (failures, report)), a `sleep` / `maxDelayMs` option spelling in
// fetchNordicSource, and failures recorded as plain reason strings.
// This module now accepts both call shapes, both option spellings, and
// records failures as { reason, at } (the form nordicFailureSummary
// expects). The Danish gapfill runners call it with the options object;
// the Norway/Iceland wiring calls it positionally.
// Unified 2026-12-09 for Finland: the Finland branch had evolved this module
// independently a third way — tryNordicSource(name, url, run, report) with
// the URL as its own argument, failures recorded in a module-level map
// (nordicSourceFailures, keyed by URL, plain reason strings) counted by
// nordicFailureCount(), the log line prefixed "Source refresh: ", plus the
// freshness helpers nordicStaleMs / isFreshNordicHours. This module now
// accepts that shape too, keeps the module-level failure map and the
// freshness helpers, and the Finnish batch runners
// (scripts/finnish-pool-hours-2.mjs, finnish-pool-hours-r2/r3/r4-registry.mjs)
// keep calling it exactly as before.
export const nordicStaleMs = 3 * 60 * 60 * 1000;
const nordicSkewMs = 5 * 60 * 1000;

// App-side freshness rule (src/availability.ts:183-188): a source counts as
// fresh while its checkedAt is at most 3h old (with a 5 min clock-skew
// allowance). Adapters must never stamp checkedAt on a failed run.
export function isFreshNordicHours(source, now = new Date()) {
  if (!source?.checkedAt) return false;
  const age = now.getTime() - Date.parse(source.checkedAt);
  return age >= -nordicSkewMs && age <= nordicStaleMs;
}

// Failures recorded by the Finland-shape tryNordicSource, keyed by source
// URL, for the run summary. Reset between runs / tests.
export const nordicSourceFailures = new Map();
export function resetNordicSourceFailures() {
  nordicSourceFailures.clear();
}
export function nordicFailureCount() {
  return nordicSourceFailures.size;
}
const transientErrorCodes = new Set([
  "EAI_AGAIN", "ECONNRESET", "ECONNREFUSED", "ETIMEDOUT",
  "UND_ERR_CONNECT_TIMEOUT", "UND_ERR_SOCKET",
]);
const retryableStatuses = new Set([408, 429, 500, 502, 503, 504]);
const userAgent = "VolturaSwim/1.0 (+https://swim.voltura.se)";

const sleep = ms => new Promise(resolve => { setTimeout(resolve, ms); });

// Retry-After in seconds, or an HTTP-date. Returns milliseconds, or
// undefined when the header is absent or unparseable.
function retryAfterMs(value) {
  if (value === null || value === undefined) return undefined;
  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds >= 0) return seconds * 1000;
  const date = Date.parse(value);
  if (Number.isFinite(date)) return Math.max(0, date - Date.now());
  return undefined;
}

// Per-venue isolation. `name` is "venue · source URL". On failure the error
// is logged (venue · URL · error · ISO time), recorded in `failures` when a
// Map is given, and undefined is returned so the caller can keep the prior
// section and continue with the next venue. `report` defaults to
// console.warn, matching prepare-nordic-catalogue.mjs.
// Three call shapes are accepted (the branches evolved them independently):
// positional tryNordicSource(name, run, failuresMap, report) as used by the
// Norway/Iceland wiring, options-object
// tryNordicSource(name, run, { report, failures }) as used by the Danish
// gapfill runners, and tryNordicSource(name, url, run, report) as used by
// the Finnish batch runners. Failures are recorded as { reason, at } for the
// first two shapes; the Finland shape additionally records the plain reason
// string in the module-level nordicSourceFailures map (keyed by URL) and
// logs with the "Source refresh: " prefix, as the Finnish runners expect.
export async function tryNordicSource(name, runOrUrl, failuresOrRun, report = console.warn) {
  if (typeof runOrUrl === "string" && typeof failuresOrRun === "function") {
    const url = runOrUrl;
    const run = failuresOrRun;
    try {
      return await run();
    } catch (error) {
      const at = new Date().toISOString();
      const reason = sourceDiagnostic(error?.message ?? error);
      nordicSourceFailures.set(url, reason);
      report(`Source refresh: ${name} · ${url} · ${reason} · ${at}`);
      return undefined;
    }
  }
  const run = runOrUrl;
  let failures = failuresOrRun;
  if (failuresOrRun && !(failuresOrRun instanceof Map)) {
    failures = failuresOrRun.failures;
    report = failuresOrRun.report ?? report;
  }
  try {
    return await run();
  } catch (error) {
    const at = new Date().toISOString();
    const reason = sourceDiagnostic(error?.message ?? error);
    failures?.set(name, { reason, at });
    report(`${name} · ${reason} · ${at}`);
    return undefined;
  }
}

// Sweden's downloadOfficial rules (scripts/import.mjs ~lines 144-192):
// 16 s timeout per attempt, up to 3 attempts (retries = 2), retry on HTTP
// 408/429/500/502/503/504 with backoff honouring Retry-After (2 s base for
// 429, 500 ms otherwise, × (attempt + 1)), capped at 15 s; transient
// network errors and timeouts retried with 500 ms × (attempt + 1).
// Returns the response text on success; throws the last error otherwise.
// `fetchImpl` and `sleepImpl` are injectable for tests. The Denmark branch
// spelled the sleep option `sleep` and the cap `maxDelayMs`; both spellings
// are accepted.
export async function fetchNordicSource(url, {
  fetchImpl = globalThis.fetch,
  timeoutMs = 16000,
  retries = 2,
  maxRetryDelayMs = 15000,
  maxDelayMs,
  sleepImpl,
  sleep: sleepOption,
} = {}) {
  const capMs = maxDelayMs ?? maxRetryDelayMs;
  const sleeper = sleepImpl ?? sleepOption ?? sleep;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetchSourceResponse(url, {
        signal: AbortSignal.timeout(timeoutMs),
        headers: { "User-Agent": userAgent },
      }, (destination, options) => fetchImpl(destination.href, options));
      if (response.ok) {
        const text = "body" in response ? await readSourceResponse(response, "html") : await response.text();
        if (!text.trim()) throw new Error("Empty official source response");
        return text;
      }
      await response.body?.cancel();
      const status = response.status;
      const retryAfter = response.headers?.get?.("retry-after");
      const backoff = retryAfterMs(retryAfter)
        ?? (status === 429 ? 2000 : 500) * (attempt + 1);
      if (attempt < retries && retryableStatuses.has(status) && backoff <= capMs) {
        await sleeper(Math.min(backoff, capMs));
        continue;
      }
      const error = new Error(`HTTP ${status} for ${url}`);
      error.status = status;
      // Preserve an explicit server cooldown for callers with a second reader.
      if (status === 429 && retryAfter != null) error.retryAfter = retryAfter;
      throw error;
    } catch (error) {
      const fallback = vandhallaBrowserSource(url, error);
      if (fallback) return fallback;
      if (error.status) throw error;
      const transient = error.name === "TimeoutError" || transientErrorCodes.has(error.cause?.code);
      if (attempt < retries && transient) {
        await sleeper(500 * (attempt + 1));
        continue;
      }
      throw error;
    }
  }
  throw new Error(`Unreachable fetchNordicSource loop for ${url}`);
}

// One venue's entry for a batch run: `parse` is the venue's adapter
// function (html, source, id) -> { hours, exceptions }. `prior` is the
// section from the previous catalogue (or undefined for a new venue).
// Returns { results, failures }: each result is { id, section, refreshed }.
// On failure the prior section is returned verbatim — old checkedAt kept —
// and the batch continues with the next venue. On success the section gets
// the new hours/exceptions and a fresh checkedAt stamped on the hours
// source only.
export async function refreshNordicBatch(entries, {
  fetchImpl = globalThis.fetch,
  fetchOptions = {},
  report = console.warn,
  failures = new Map(),
  now = new Date(),
} = {}) {
  const stamp = (now instanceof Date ? now : new Date(now)).toISOString();
  const results = [];
  for (const entry of entries) {
    const name = `${entry.name} · ${entry.url}`;
    const parsed = await tryNordicSource(name, async () => {
      const html = await fetchNordicSource(entry.url, { fetchImpl, ...fetchOptions });
      return entry.parse(html, { url: entry.url, checkedAt: stamp }, entry.id);
    }, failures, report);
    if (parsed === undefined) {
      results.push({ id: entry.id, section: entry.prior ?? null, refreshed: false });
    } else {
      results.push({
        id: entry.id,
        refreshed: true,
        section: {
          ...(entry.prior ?? { id: entry.id }),
          hours: parsed.hours,
          exceptions: parsed.exceptions ?? [],
          sources: { ...entry.prior?.sources, hours: { url: entry.url, checkedAt: stamp } },
        },
      });
    }
  }
  return { results, failures };
}

// One-line failure summary for a run report / step summary, matching
// Sweden's `::warning title=Partial catalogue refresh::` output.
export function nordicFailureSummary(failures) {
  if (!failures?.size) return "Nordic refresh: no source failures.";
  const lines = [...failures].map(([name, { reason, at }]) => `- ${name}: ${reason} (${at})`);
  return `Nordic refresh: ${failures.size} source failure(s):\n${lines.join("\n")}`;
}
