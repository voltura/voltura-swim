import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { facilityThumbnails, gallery, galleryIdentity } from "../src/photos.ts";
import { applyReviewedPhotos } from "./reviewed-photos.mjs";

const secure = value => URL.canParse(value) && new URL(value).protocol === "https:";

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
    const missing = missingVenuePhotos(previous.facilities, current.facilities);
    if (missing.length) {
      console.error(market, "New venues need a credited gallery photo eligible for the list cover", missing);
      process.exitCode = 1;
    }
  }
}
