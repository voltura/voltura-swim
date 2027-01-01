import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { facilityThumbnails, gallery, galleryIdentity } from "../src/photos.ts";
import { applyReviewedPhotos } from "./reviewed-photos.mjs";

const secure = value => URL.canParse(value) && new URL(value).protocol === "https:";

// Swedish venues may exist only in the collector registry until its first
// normal refresh. Include exact registered image candidates and group sections
// under the same facility identity instead of silently overlooking new rows.
export function withRegisteredPhotoCandidates(seed, registry) {
  const facilities = structuredClone(seed);
  const byId = new Map(facilities.map(f => [f.id, f]));
  for (const venue of registry) {
    const id = venue.facilityId ?? venue.id;
    let facility = byId.get(id);
    if (!facility) {
      facility = { id, operator: venue.operator, sections: [] };
      byId.set(id, facility);
      facilities.push(facility);
    }
    let section = facility.sections.find(s => s.id === venue.id);
    if (!section) {
      section = { id: venue.id, photos: [] };
      facility.sections.push(section);
    }
    const explicit = (venue.photoSources ?? []).flatMap(rule => (rule.images ?? []).flatMap(image => {
      const source = URL.parse(rule.url ?? venue.url, venue.url)?.href;
      const url = URL.parse(image.url, source)?.href;
      if (!secure(source) || !secure(url) || !image.caption?.trim()) return [];
      return [{ ...image, url, source, publisher: image.publisher ?? rule.publisher ?? venue.operator ?? facility.operator,
        ...(image.cover === false ? { cover: false } : {}) }];
    }));
    const known = new Set((section.photos ?? []).map(photo => photo.url));
    const additions = explicit.filter(photo => !known.has(photo.url));
    if (!(section.photos ?? []).some(photo => photo.cover) && !additions.some(photo => photo.cover)) {
      const firstCover = additions.find(photo => photo.cover !== false);
      if (firstCover) firstCover.cover = true;
    }
    section.photos = [...(section.photos ?? []), ...additions];
  }
  return facilities;
}

export function missingVenuePhotos(previous, current, reviewed) {
  const known = new Set(previous.map(f => f.id));
  const facilities = structuredClone(current);
  applyReviewedPhotos(facilities, reviewed);
  const covers = facilityThumbnails(facilities);
  const missing = [];
  for (const facility of facilities) {
    if (known.has(facility.id)) continue;
    const cover = facility.sections.map(s => covers.get(s.id)).find(Boolean);
    const photo = cover && gallery(facility).find(item => galleryIdentity(item) === galleryIdentity(cover));
    if (!photo || !secure(photo.url) || !secure(photo.source) ||
        !(photo.publisher ?? facility.operator)?.trim() || !photo.caption?.trim()) {
      missing.push(facility.id);
    }
  }
  return missing;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const base = process.argv[2] ?? "origin/main";
  const revision = execFileSync("git", ["rev-parse", "--verify", "--end-of-options", base + "^{commit}"],
    { encoding: "utf8" }).trim();
  for (const market of ["se", "ax", "dk", "fi", "is", "no"]) {
    const path = market === "se" ? "public/data/catalog.v1.json" : `public/pilots/${market}/catalog.v1.json`;
    const previous = JSON.parse(execFileSync("git", ["show", revision + ":" + path],
      { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }));
    const current = JSON.parse(readFileSync(path, "utf8"));
    let before = previous.facilities, after = current.facilities;
    if (market === "se") {
      const registry = "data/registered-venues.json";
      const beforeRegistry = JSON.parse(execFileSync("git", ["show", revision + ":" + registry],
        { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }));
      const afterRegistry = JSON.parse(readFileSync(registry, "utf8"));
      before = withRegisteredPhotoCandidates(before, beforeRegistry);
      after = withRegisteredPhotoCandidates(after, afterRegistry);
    }
    const missing = missingVenuePhotos(before, after);
    if (missing.length) {
      console.error(market, "New venues need a credited gallery photo eligible for the list cover", missing);
      process.exitCode = 1;
    }
  }
}
