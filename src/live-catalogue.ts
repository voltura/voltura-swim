import { activeMarket, publishedMarkets, type Market } from "./markets.ts";
import { isCatalogue, validInstant } from "./catalogue-schema.mjs";
import { base } from "./html";
import { cachedRelease, saveDictionary, saveRelease, validReleaseId } from "./release-cache";
import { geographyForMarket } from "./market-geography";
import type { Language } from "./i18n";
import { applyReviewedAbsences, backfillReviewedSpas, poolStatistics, validStatistics } from "./model";

const pilot = activeMarket !== "se" && !publishedMarkets.includes(activeMarket);
const local = import.meta.env.DEV || pilot;
const hostedRoot = (market: Market) => "https://voltura.se/swim/data/" + (market === "se" ? "" : market + "/");
const root = activeMarket !== "se" && local ? base + "pilots/" + activeMarket + "/" : import.meta.env.DEV ? base + "data/" :
  hostedRoot(activeMarket);
const cacheName = "voltura-swim-live-v1:" + base + (activeMarket === "se" ? "" : activeMarket + "/");
type Pointer = { version: 1; release: string; publishedAt: string; generatedAt: string; catalogueEncoding?: "br" };
const releaseDirectory = (root: string, id: string) => root + "releases/" + id + "/";
const releaseUrl = (id: string) => import.meta.env.DEV ? root : releaseDirectory(root, id);
const get = (url: string) => fetch(url, { cache: "no-cache", signal: AbortSignal.timeout(12000) });
async function cache() {
  try { return await caches.open(cacheName); } catch { return undefined; }
}
function pointer(value: Pointer): Pointer {
  if (value?.version !== 1 || !validReleaseId(value.release)
    || !validInstant(value.generatedAt) || !validInstant(value.publishedAt)) throw new Error("Invalid release pointer");
  return value;
}
async function active(directory = root) {
  const response = await get(directory + "current.v1.json");
  if (!response.ok) throw new Error("Unavailable release pointer");
  return pointer(await response.json());
}

function belongsTo(id: string, market: Market) {
  return market === "se" ? !/^(?:ax|dk|fi|is|no)-/u.test(id) : id.startsWith(market + "-");
}

async function facilityIndex(market: Market, release: Pointer) {
  const directory = hostedRoot(market);
  const response = await get(releaseDirectory(directory, release.release) + "facility-ids.v1.json");
  if (response.status === 404) return null;
  if (!response.ok) return;
  const index = await response.json();
  if (index?.version !== 1 || index.generatedAt !== release.generatedAt || !Array.isArray(index.ids) || !index.ids.length ||
    new Set(index.ids).size !== index.ids.length ||
    !index.ids.every((id: unknown) => typeof id === "string" && /^[a-z0-9][a-z0-9-]{0,99}$/u.test(id) &&
      belongsTo(id, market))) return;
  return { count: index.ids.length, statistics: index.statistics as unknown };
}

export async function liveListedPoolCount(market: Market) {
  const directory = hostedRoot(market);
  const release = await active(directory);
  const index = await facilityIndex(market, release);
  if (index !== null) return index?.count;
  const next = await active(directory);
  if (next.release > release.release) return (await facilityIndex(market, next))?.count;
}

export async function marketStatistics(market: Market) {
  const localMarket = import.meta.env.DEV || market !== "se" && !publishedMarkets.includes(market);
  const release = localMarket ? undefined : await active(hostedRoot(market));
  return readStatistics(market, release, true);
}

async function readStatistics(market: Market, release: Pointer | undefined, retry: boolean): Promise<ReturnType<typeof poolStatistics>> {
  const index = release && await facilityIndex(market, release).catch(() => undefined);
  if (index && validStatistics(index.statistics, index.count)) {
    const places = new Set(geographyForMarket(market).municipalities.map(([code]) => code));
    if (Object.keys(index.statistics).every(code => places.has(code))) return index.statistics;
  }
  // An absent or damaged index need not hide a valid catalogue at the same pointer.
  const directory = release ? releaseDirectory(hostedRoot(market), release.release)
    : base + (market === "se" ? "data/" : "pilots/" + market + "/");
  const download = await downloadCatalogue(directory, release, market, false);
  if (!download && retry && release) {
    const next = await active(hostedRoot(market));
    if (next.release > release.release) return readStatistics(market, next, false);
  }
  if (!download) throw new Error("Unavailable catalogue");
  return poolStatistics(download.result.data.facilities);
}
async function parseCatalogue(response: Response, p?: Pointer, market = activeMarket) {
  if (!response.ok) throw new Error("Unavailable catalogue");
  const data: unknown = await response.json();
  if (!isCatalogue(data) || (data.market ?? "se") !== market ||
    data.facilities.some(facility => !belongsTo(facility.id, market)) ||
    p && data.generatedAt !== p.generatedAt) throw new Error("Invalid release catalogue");
  backfillReviewedSpas(data.facilities);
  applyReviewedAbsences(data.facilities);
  return { data, release: p?.release ?? data.generatedAt };
}

async function downloadCatalogue(directory: string, release: Pointer | undefined, market: Market, keepResponse: boolean) {
  const url = directory + "catalog.v1.json";
  const decode = async (response: Response) => ({
    response, result: await parseCatalogue(keepResponse ? response.clone() : response, release, market),
  });
  // Only try the fixed sibling advertised for this release. A missing, damaged
  // or undecodable copy must not displace a usable ordinary catalogue.
  if (release?.catalogueEncoding === "br") {
    try { return await decode(await get(url + ".br")); }
    catch { /* Retry the same release through its original URL. */ }
  }
  const response = await get(url);
  if (response.status !== 404) return decode(response);
}

export async function offlineCatalogue() {
  const storage = await cache();
  const saved = storage && await cachedRelease(storage, root, parseCatalogue).catch(() => undefined);
  if (saved) return { ...saved.data, release: saved.id };
  if (activeMarket !== "se") return;
  const legacy = await caches.match(base + "data/catalog.v1.json");
  if (legacy) return { ...await parseCatalogue(legacy), release: "" };
}

// Begin both lookups while the main module loads. The cached copy is
// immediately usable even if the pointer is slow or the visitor is offline.
export function prepareCatalogue() {
  if (local) return;
  const cached = offlineCatalogue().catch(() => undefined);
  const fresh = Promise.all([cached, active()]).then(([saved, release]) => readRelease(saved?.release ?? "", release));
  // The main module may attach its normal retry handler after a fast failure.
  void fresh.catch(() => {});
  return { cached, fresh };
}
export type InitialCatalogue = ReturnType<typeof prepareCatalogue>;

export async function liveCatalogue(previous: string) {
  if (local) return parseCatalogue(await get(root + "catalog.v1.json"));
  return readRelease(previous, await active());
}

async function readRelease(previous: string, p: Pointer) {
  for (let attempt = 0; attempt < 2; attempt++) {
    if (previous && p.release <= previous) return;
    const download = await downloadCatalogue(releaseUrl(p.release), p, activeMarket, true);
    if (!download) {
      if (attempt === 0) {
        const next = await active();
        if (next.release !== p.release) { p = next; continue; }
      }
      throw new Error("Unavailable catalogue");
    }
    const { response, result } = download;
    try {
      const storage = await cache();
      if (storage) await saveRelease(storage, root, p.release, response, parseCatalogue);
    } catch { /* The validated response is usable with full or unavailable storage. */ }
    return result;
  }
}
export async function sourceDictionary(release: string, locale: Language, changed: () => void, partial?: () => void) {
  // Only the Swedish publisher generates release-level source dictionaries.
  if (activeMarket !== "se") return;
  const url = releaseUrl(release) + "source-text/" + locale + ".v1.json";
  const storage = await cache();
  const saved = import.meta.env.DEV ? undefined : await storage?.match(url).catch(() => undefined);
  const decode = async (response: Response) => {
    if (!response.ok) return;
    const data = await response.json().catch(() => undefined);
    if (data?.version !== 1 || data.locale !== locale || !data.texts || typeof data.texts !== "object"
      || Array.isArray(data.texts)) return;
    const entries = Object.entries(data.texts);
    const texts = new Map<string, string>();
    let complete = true;
    for (const [source, copy] of entries) {
      if (!source.trim() || typeof copy !== "string" || !copy.trim()) {
        complete = false;
        continue;
      }
      // Older immutable dictionaries can contain decoder or name placeholders.
      // Their original source is preferable. Retrying the same file cannot repair these.
      if (!/⁇|�|zxq(?:place|\b)/iu.test(copy)) texts.set(source, copy);
    }
    return { texts, complete };
  };
  const existing = saved && await decode(saved);
  if (existing?.complete) return existing.texts;
  // Retry a damaged file when online. Keep its readable entries if the request fails.
  const response = await get(url).catch(() => undefined);
  if (!response) {
    if (existing) partial?.();
    return existing?.texts;
  }
  if (response.status === 404 && !import.meta.env.DEV) {
    const current = await active().catch(() => undefined);
    if (current && current.release > release) changed();
  }
  const dictionary = await decode(response.clone());
  if (dictionary?.complete && storage && !import.meta.env.DEV) {
    await saveDictionary(storage, root, release, url, response, parseCatalogue).catch(() => {});
  }
  if (dictionary?.complete) return dictionary.texts;
  if (!dictionary && !existing) return;
  // Both sources describe this exact release. A valid network entry wins.
  partial?.();
  return new Map([...(existing?.texts ?? []), ...(dictionary?.texts ?? [])]);
}
