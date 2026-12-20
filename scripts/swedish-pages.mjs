import { appendFile } from "node:fs/promises";
import { isInternationalVenueId } from "./market-catalogue.mjs";
import { isCatalogSnapshot } from "./catalog-snapshot.mjs";
import { hostedJson } from "./check-nordic-publication.mjs";

const data = "https://voltura.se/swim/data/";
const site = "https://swim.voltura.se";

export async function publishedSweden(request = fetch) {
  const pointer = await hostedJson(data + "current.v1.json", "no-cache", request);
  if (pointer?.version !== 1 || typeof pointer.release !== "string" ||
      !/^\d{8}T\d{9}Z$/u.test(pointer.release) || !Number.isFinite(Date.parse(pointer.generatedAt))) {
    throw new Error("Invalid Swedish release pointer");
  }
  // Pin both reads to one immutable release, even if a refresh finishes during the build.
  const root = data + "releases/" + pointer.release + "/";
  const index = await hostedJson(root + "facility-ids.v1.json", "immutable", request);
  if (index?.version !== 1 || index.generatedAt !== pointer.generatedAt ||
      !Array.isArray(index.ids) || !index.ids.length || new Set(index.ids).size !== index.ids.length ||
      index.ids.some(id => typeof id !== "string" || !/^[a-z0-9][a-z0-9-]{0,99}$/u.test(id) || isInternationalVenueId(id))) {
    throw new Error("Invalid Swedish facility index");
  }
  const catalogue = await hostedJson(root + "catalog.v1.json", "immutable", request);
  if (!isCatalogSnapshot(catalogue) || catalogue.generatedAt !== index.generatedAt ||
      catalogue.facilities.length !== index.ids.length ||
      catalogue.facilities.map(f => f.id).sort().some((id, i) => id !== index.ids[i])) {
    throw new Error("Swedish catalogue and facility index disagree");
  }
  console.log(`Swedish Pages source: ${pointer.release}, ${index.ids.length} venues`);
  return catalogue;
}

export function matchesSwedishPages(catalogue, locations, origin = site) {
  const urls = new Set(locations.filter(url => url.startsWith(origin + "/bad/") || url.startsWith(origin + "/sv/bad/")));
  return urls.size === catalogue.facilities.length * 2 && catalogue.facilities.every(({ id }) =>
    urls.has(origin + "/bad/" + id + "/") && urls.has(origin + "/sv/bad/" + id + "/"));
}

if (import.meta.main) {
  const catalogue = await publishedSweden();
  const response = await fetch(site + "/sitemap.xml", { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`Sitemap HTTP ${response.status}`);
  const locations = Array.from((await response.text()).matchAll(/<loc>([^<]+)<\/loc>/gu), match => match[1]);
  const changed = !matchesSwedishPages(catalogue, locations);
  await appendFile(process.env.GITHUB_OUTPUT, `changed=${changed}\n`);
}
