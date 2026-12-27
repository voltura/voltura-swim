import { activeMarket, publishedMarkets, type Market } from "./markets.ts";
import { isCatalogue } from "./catalogue-schema.mjs";
import { base } from "./html";
import { cachedRelease, saveRelease } from "./release-cache";
import type { Language } from "./i18n";
import { applyReviewedAbsences, backfillReviewedSpas, poolStatistics, validStatistics } from "./model";

const pilot = activeMarket !== "se" && !publishedMarkets.includes(activeMarket);
const local = import.meta.env.DEV || pilot;
const hostedRoot = (market: Market) => "https://voltura.se/swim/data/" + (market === "se" ? "" : market + "/");
const root = activeMarket !== "se" && local ? base + "pilots/" + activeMarket + "/" : import.meta.env.DEV ? base + "data/" :
  hostedRoot(activeMarket);
const cacheName = "voltura-swim-live-v1:" + base + (activeMarket === "se" ? "" : activeMarket + "/");
type Pointer = { version: 1; release: string; publishedAt: string; generatedAt: string };
const releaseDirectory = (root: string, id: string) => root + "releases/" + id + "/";
const releaseUrl = (id: string) => import.meta.env.DEV ? root : releaseDirectory(root, id);
const get = (url: string) => fetch(url, { cache: "no-cache", signal: AbortSignal.timeout(12000) });
async function cache() {
  try { return await caches.open(cacheName); } catch { return undefined; }
}
function pointer(value: Pointer): Pointer {
  if (value?.version !== 1 || typeof value.release !== "string" || !/^\d{8}T\d{9}Z$/u.test(value.release)
    || typeof value.generatedAt !== "string" || typeof value.publishedAt !== "string"
    || !Number.isFinite(Date.parse(value.generatedAt)) || !Number.isFinite(Date.parse(value.publishedAt))) throw new Error("Invalid release pointer");
  return value;
}
async function active(directory = root) {
  const response = await get(directory + "current.v1.json");
  if (!response.ok) throw new Error("Unavailable release pointer");
  return pointer(await response.json());
}

async function facilityIndex(market: Market) {
  const directory = hostedRoot(market);
  const release = await active(directory);
  const response = await get(releaseDirectory(directory, release.release) + "facility-ids.v1.json");
  if (!response.ok) return;
  const index = await response.json();
  if (index?.version !== 1 || index.generatedAt !== release.generatedAt || !Array.isArray(index.ids) ||
    !index.ids.every((id: unknown) => typeof id === "string" && /^[a-z0-9][a-z0-9-]{0,99}$/u.test(id) &&
      (market === "se" || id.startsWith(market + "-")))) return;
  return { count: new Set(index.ids).size, statistics: index.statistics as unknown, release };
}

export async function liveListedPoolCount(market: Market) {
  return (await facilityIndex(market))?.count;
}

export async function marketStatistics(market: Market) {
  const localMarket = import.meta.env.DEV || market !== "se" && !publishedMarkets.includes(market);
  const index = localMarket ? undefined : await facilityIndex(market);
  if (index && validStatistics(index.statistics, index.count)) return index.statistics;
  // Sweden and older Nordic releases only publish IDs. Read that exact release.
  if (!localMarket && !index) throw Error("Unavailable index");
  const directory = index ? releaseDirectory(hostedRoot(market), index.release.release)
    : base + (market === "se" ? "data/" : "pilots/" + market + "/");
  const { data } = await parseCatalogue(await get(directory + "catalog.v1.json"), index?.release, market);
  return poolStatistics(data.facilities);
}
async function parseCatalogue(response: Response, p?: Pointer, market = activeMarket) {
  if (!response.ok) throw new Error("Unavailable catalogue");
  const data: unknown = await response.json();
  if (!isCatalogue(data) || (data.market ?? "se") !== market ||
    market !== "se" && data.facilities.some(facility => !facility.id.startsWith(market + "-")) ||
    p && data.generatedAt !== p.generatedAt) throw new Error("Invalid release catalogue");
  backfillReviewedSpas(data.facilities);
  applyReviewedAbsences(data.facilities);
  return { data, release: p?.release ?? data.generatedAt };
}
export async function offlineCatalogue() {
  const storage = await cache();
  const saved = storage && await cachedRelease(storage, root, parseCatalogue).catch(() => undefined);
  if (saved) return { ...saved.data, release: saved.id };
  if (activeMarket !== "se") return;
  const legacy = await caches.match(base + "data/catalog.v1.json");
  if (legacy) return { ...await parseCatalogue(legacy), release: "" };
}
export async function liveCatalogue(previous: string) {
  if (local) return parseCatalogue(await get(root + "catalog.v1.json"));
  let p = await active();
  for (let attempt = 0; attempt < 2; attempt++) {
    if (previous && p.release <= previous) return;
    const url = releaseUrl(p.release) + "catalog.v1.json";
    const response = await get(url);
    if (response.status === 404 && attempt === 0) {
      const next = await active();
      if (next.release !== p.release) { p = next; continue; }
    }
    const result = await parseCatalogue(response.clone(), p);
    try {
      const storage = await cache();
      if (storage) await saveRelease(storage, root, p.release, response);
    } catch { /* The validated response is usable with full or unavailable storage. */ }
    return result;
  }
}
export async function sourceDictionary(release: string, locale: Language, changed: () => void) {
  // Only the Swedish publisher generates release-level source dictionaries.
  if (activeMarket !== "se") return;
  const url = releaseUrl(release) + "source-text/" + locale + ".v1.json";
  const storage = await cache();
  const saved = import.meta.env.DEV ? undefined : await storage?.match(url).catch(() => undefined);
  const decode = async (response: Response) => {
    if (!response.ok) return;
    const data = await response.json().catch(() => undefined);
    if (data?.version !== 1 || data.locale !== locale || !data.texts || typeof data.texts !== "object"
      || Array.isArray(data.texts) || !Object.values(data.texts).every(v => typeof v === "string" && v.trim())) return;
    return new Map(Object.entries(data.texts) as [string, string][]);
  };
  const existing = saved && await decode(saved);
  if (existing) return existing;
  const response = await get(url);
  if (response.status === 404 && !import.meta.env.DEV && (await active()).release !== release) changed();
  const dictionary = await decode(response.clone());
  if (dictionary && !import.meta.env.DEV) await storage?.put(url, response).catch(() => {});
  return dictionary;
}
