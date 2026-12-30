import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { isMarket } from "../src/markets.ts";
import { amenityKeys } from "../src/model.ts";
import { marketClock, recordedAmenity } from "./collection-health.mjs";
import { facilityThumbnails } from "../src/photos.ts";

// Retain coverage bits only. Changed addresses, prose and proof timestamps
// should not count as additional coverage or enter this private baseline.
function snapshot(catalogue, date) {
  const covers = facilityThumbnails(catalogue.facilities);
  return catalogue.facilities.map(f => ({
    id: f.id,
    photo: f.sections.some(s => {
      const cover = covers.get(s.id);
      return Boolean(cover?.source && cover.publisher && catalogue.cardThumbnails?.[cover.url]);
    }),
    sections: f.sections.map(s => ({
      id: s.id,
      hours: s.hours.some(group => group.kind === "swim"),
      filters: amenityKeys.filter(key => typeof recordedAmenity(f, s, key, date).available === "boolean")
    }))
  }));
}

function compare(market, previous, release, facilities) {
  const initial = previous ? 0 : null;
  const result = {
    market, owner: market === "se" ? "Isaac" : market === "fi" ? "Musse" : "Codex",
    from: previous?.result.to ?? null, to: release,
    added: initial, removed: initial, filtersGained: initial, filtersLost: initial,
    hoursGained: initial, hoursLost: initial, photosGained: initial, photosLost: initial
  };
  if (!previous) return result;
  const remaining = new Map(previous.facilities.map(f => [f.id, f]));
  for (const f of facilities) {
    const prior = remaining.get(f.id);
    if (!prior) {
      result.added++;
      continue;
    }
    remaining.delete(f.id);
    if (f.photo !== prior.photo) result[f.photo ? "photosGained" : "photosLost"]++;
    const sections = new Map(prior.sections.map(s => [s.id, s]));
    for (const s of f.sections) {
      const before = sections.get(s.id);
      if (!before) continue;
      if (s.hours !== before.hours) result[s.hours ? "hoursGained" : "hoursLost"]++;
      result.filtersGained += s.filters.filter(k => !before.filters.includes(k)).length;
      result.filtersLost += before.filters.filter(k => !s.filters.includes(k)).length;
    }
  }
  result.removed = remaining.size;
  return result;
}

// Called only after validating the live catalogues. The dashboard serializes
// refreshes. Keep the last comparison visible across refreshes and restarts.
export async function publishedOutcomes(catalogues, dir, now = new Date()) {
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const results = [];
  for (const { catalogue, release } of catalogues) {
    const market = catalogue.market ?? "se";
    if (!isMarket(market) || !release) throw Error("Expected a published market and release");
    const file = join(dir, "published-" + market + ".json");
    let previous;
    try {
      previous = JSON.parse(await readFile(file, "utf8"));
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    if (previous?.result.to === release) {
      results.push(previous.result);
      continue;
    }
    const facilities = snapshot(catalogue, marketClock(market, now).date);
    const result = compare(market, previous, release, facilities);
    const temp = file + "." + randomUUID() + ".tmp";
    try {
      await writeFile(temp, JSON.stringify({ at: now.toISOString(), result, facilities }), { mode: 0o600, flag: "wx" });
      await rename(temp, file);
    } finally {
      await rm(temp, { force: true });
    }
    results.push(result);
  }
  return results;
}
