import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { marketInventoryDigest, validateMarketCatalogue } from "./market-catalogue.mjs";

const markets = ["ax", "dk", "fi", "is", "no"];
const origin = "https://swim.voltura.se";
const releaseId = /^\d{8}T\d{9}Z$/u;
// Normal collectors start every 30 minutes with up to 2 minutes jitter
// and 12 minutes of source work before publication. A release activated
// just after a run started can therefore legitimately need over 25 minutes
// for its exact inventory to be hosted. Do not waive the equality gate.
export const HOSTED_PUBLICATION_WAIT_MS = 45 * 60_000;
const transientNetworkCodes = new Set(["UND_ERR_CONNECT_TIMEOUT", "UND_ERR_HEADERS_TIMEOUT", "UND_ERR_BODY_TIMEOUT",
  "UND_ERR_SOCKET", "ECONNRESET", "ECONNREFUSED", "ETIMEDOUT", "EAI_AGAIN"]);
class HostedPublicationPendingError extends Error {}

export async function hostedJson(url, cacheDirective, request) {
  const options = {
    cache: "no-store",
    redirect: "error",
    headers: { Origin: origin },
  };
  let response;
  for (let attempt = 0; attempt < 4; attempt++) {
    let wait = 2000 * 2 ** attempt;
    try {
      response = await request(url, { ...options, signal: AbortSignal.timeout(20000) });
      if (attempt === 3 || ![429, 502, 503, 504].includes(response.status)) break;
      const retry = response.headers.get("retry-after");
      const requestedDelay = retry && /^\d+$/u.test(retry) ? Number(retry) * 1000 : Date.parse(retry) - Date.now();
      if (requestedDelay > 60000) break;
      wait = Math.max(wait, requestedDelay || 0);
      await response.body?.cancel();
    } catch (error) {
      if (attempt === 3 || (error.message !== "fetch failed" && error.name !== "TimeoutError")) {
        const detail = error.cause?.code ?? error.cause?.message ?? error.name;
        const Transient = transientNetworkCodes.has(error.cause?.code) || error.name === "TimeoutError"
          ? HostedPublicationPendingError : Error;
        throw new Transient(`${url}: ${error.message} (${detail})`, { cause: error });
      }
    }
    await sleep(wait);
  }
  if (!response.ok) throw new Error(`${url} returned HTTP ${response.status}`);
  const type = response.headers.get("content-type") ?? "";
  const cache = response.headers.get("cache-control") ?? "";
  if (!/^application\/json(?:;|$)/iu.test(type) ||
      response.headers.get("access-control-allow-origin") !== origin ||
      !cache.split(",").some(directive => directive.trim().toLowerCase() === cacheDirective)) {
    await response.body?.cancel();
    throw new Error(`${url} has unexpected content type, caching or CORS headers`);
  }
  return response.json();
}

export async function verifyHostedMarket(market, expected, { staging = false, request = fetch } = {}) {
  const data = `https://voltura.se/swim/${staging ? "staging/" : ""}data/${market}/`;
  const pointer = await hostedJson(data + "current.v1.json", "no-cache", request);
  if (pointer?.version !== 1 || typeof pointer.release !== "string" || !releaseId.test(pointer.release) ||
      !Number.isFinite(Date.parse(pointer.generatedAt)) || !Number.isFinite(Date.parse(pointer.publishedAt))) {
    throw new Error(`Invalid release pointer for ${market}`);
  }
  const release = data + "releases/" + pointer.release + "/";
  const catalogue = await hostedJson(release + "catalog.v1.json", "immutable", request);
  const index = await hostedJson(release + "facility-ids.v1.json", "immutable", request);
  validateMarketCatalogue(market, catalogue);
  const ids = catalogue.facilities.map(({ id }) => id).sort();
  if (catalogue.generatedAt !== pointer.generatedAt ||
      index?.version !== 1 || index.generatedAt !== pointer.generatedAt ||
      !Array.isArray(index.ids) || index.ids.length !== ids.length || !ids.every((id, i) => index.ids[i] === id)) {
    throw new Error(`Hosted pointer, catalogue and venue index disagree for ${market}`);
  }
  if (marketInventoryDigest(catalogue) !== marketInventoryDigest(expected)) {
    throw new HostedPublicationPendingError(`Hosted inventory differs from the Pages build for ${market} (${ids.length} hosted venues, ${expected.facilities.length} expected)`);
  }
  // An old, internally consistent release can have a different national
  // review digest. Only the exact expected inventory may pass the full gate.
  validateMarketCatalogue(market, catalogue, true);
  return { release: pointer.release, count: ids.length };
}

// Pages builds and independently scheduled collectors can legitimately overlap.
// Wait only for matching inventory or a transient connection failure. Invalid
// schema, pointer/index disagreement, review, cache or CORS remains fatal.
export async function awaitHostedMarkets(expected, { staging = false, waitMs = 0, request = fetch,
  pause = sleep, now = Date.now, onVerified = () => {}, onPending = () => {}, onError = () => {} } = {}) {
  const deadline = now() + waitMs;
  const pending = new Map(expected);
  let failed = false;
  let waited = false;
  while (pending.size) {
    for (const [market, seed] of pending) {
      try {
        const result = await verifyHostedMarket(market, seed, { staging, request });
        pending.delete(market);
        onVerified(market, result);
      } catch (error) {
        if (error instanceof HostedPublicationPendingError && now() < deadline) onPending(market, error);
        else {
          failed = true;
          pending.delete(market);
          onError(market, error);
        }
      }
    }
    if (pending.size) {
      waited = true;
      await pause(Math.max(0, Math.min(60_000, deadline - now())));
    }
  }
  // An early verified market can move to another inventory while the other
  // markets catch up. Require every market to match again after a wait.
  if (!failed && waited) {
    for (const [market, seed] of expected) {
      try { await verifyHostedMarket(market, seed, { staging, request }); }
      catch (error) { failed = true; onError(market, error); }
    }
  }
  return !failed;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const staging = process.argv.includes("--staging");
  const waitMs = process.argv.includes("--wait-for-publication") ? HOSTED_PUBLICATION_WAIT_MS : 0;
  const configured = process.env.VITE_SWIM_PUBLISHED_MARKETS;
  const requested = configured === undefined && staging ? markets : (configured ?? "").split(",").filter(Boolean);
  if (requested.some(market => !markets.includes(market)) || new Set(requested).size !== requested.length) {
    throw new Error("Invalid published markets");
  }
  const expected = new Map();
  for (const market of requested) {
    const seed = JSON.parse(await readFile(new URL(`../public/pilots/${market}/catalog.v1.json`, import.meta.url), "utf8"));
    validateMarketCatalogue(market, seed, true);
    expected.set(market, seed);
  }
  const ok = await awaitHostedMarkets(expected, {
    staging, waitMs,
    onVerified: (market, result) => console.log(`${market}: ${result.release}, ${result.count} venues verified`),
    onPending: (market, error) => console.log(`${market}: waiting for publication or connectivity: ${error.message}`),
    onError: (market, error) => console.error(`${market}: ${error.message}`),
  });
  if (!ok) process.exitCode = 1;
}
