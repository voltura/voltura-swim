import { isCatalogue } from "./catalogue-schema.mjs";
import { base } from "./html";
import { cachedRelease, saveRelease } from "./release-cache";
import type { Language } from "./i18n";
import { applyReviewedSpas } from "./model";

const root = import.meta.env.DEV ? base + "data/" : "https://voltura.se/swim/data/";
const current = root + "current.v1.json";
const cacheName = "voltura-swim-live-v1:" + base;
type Pointer = { version: 1; release: string; publishedAt: string; generatedAt: string };
const releaseUrl = (id: string) => import.meta.env.DEV ? root : root + "releases/" + id + "/";
const get = (url: string) => fetch(url, { cache: "no-cache", signal: AbortSignal.timeout(12000) });
async function cache() {
  try { return await caches.open(cacheName); } catch { return undefined; }
}
function pointer(value: Pointer): Pointer {
  if (value?.version !== 1 || !/^\d{8}T\d{9}Z$/u.test(value.release)
    || !Number.isFinite(Date.parse(value.generatedAt)) || !Number.isFinite(Date.parse(value.publishedAt))) throw new Error("Invalid release pointer");
  return value;
}
async function active() {
  const response = await get(current);
  if (!response.ok) throw new Error("Unavailable release pointer");
  return pointer(await response.json());
}
async function parseCatalogue(response: Response, p?: Pointer) {
  if (!response.ok) throw new Error("Unavailable catalogue");
  const data: unknown = await response.json();
  if (!isCatalogue(data) || p && data.generatedAt !== p.generatedAt) throw new Error("Invalid release catalogue");
  // Releases produced before spa classification still work with the bundled review.
  if (!data.facilities.some(facility => facility.sections.some(section => section.spaSource))) {
    applyReviewedSpas(data.facilities);
  }
  return { data, release: p?.release ?? data.generatedAt };
}
export async function offlineCatalogue() {
  const storage = await cache();
  const saved = storage && await cachedRelease(storage, root, parseCatalogue).catch(() => undefined);
  if (saved) return { ...saved.data, release: saved.id };
  const legacy = await caches.match(base + "data/catalog.v1.json");
  if (legacy) return { ...await parseCatalogue(legacy), release: "" };
}
export async function liveCatalogue(previous: string) {
  if (import.meta.env.DEV) return parseCatalogue(await get(root + "catalog.v1.json"));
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
  const url = releaseUrl(release) + "source-text/" + locale + ".v1.json";
  const storage = await cache();
  const saved = import.meta.env.DEV ? undefined : await storage?.match(url).catch(() => undefined);
  const response = saved ?? await get(url);
  if (response.status === 404 && !import.meta.env.DEV && (await active()).release !== release) changed();
  if (!response.ok) return;
  const data = await response.clone().json();
  if (data?.version !== 1 || data.locale !== locale || !data.texts || typeof data.texts !== "object"
    || Array.isArray(data.texts) || !Object.values(data.texts).every(v => typeof v === "string" && v.length)) return;
  if (!saved && !import.meta.env.DEV) await storage?.put(url, response).catch(() => {});
  return new Map(Object.entries(data.texts) as [string, string][]);
}
