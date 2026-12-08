import { createHash } from "node:crypto";
import geography from "../data/nordic-geography.json" with { type: "json" };
import launchReviews from "../data/nordic-launch-reviews.json" with { type: "json" };
import { isCatalogue } from "../src/catalogue-schema.mjs";

export const isInternationalVenueId = id => /^(?:ax|no|fi|dk|is)-/u.test(id);

// Timetable refreshes leave the reviewed venues, their sections and their municipality assignments intact.
export function marketInventoryDigest(snapshot) {
  const rows = snapshot.facilities.map(({ id, municipalityCode, sections }) =>
    JSON.stringify([id, municipalityCode, sections.map(section => section.id).sort()])).sort();
  return createHash("sha256").update(rows.join("\n")).digest("hex");
}

export function validateMarketCatalogue(market, snapshot, requireReviewed = false) {
  const geo = geography[market];
  const municipalities = new Set(geo?.municipalities.map(([code]) => code));
  if (!geo || !isCatalogue(snapshot) || snapshot.market !== market ||
    snapshot.facilities.some(facility => !facility.id.startsWith(market + "-") || !municipalities.has(facility.municipalityCode)) ||
    snapshot.coverage?.some(entry => !municipalities.has(entry.municipalityCode))) {
    throw new Error(`Invalid Swim catalogue for ${market}`);
  }
  if (requireReviewed) {
    for (const facility of snapshot.facilities) {
      if (facility.sections.some(section => !section.sources.facts.checkedAt || !section.visit?.links?.length)) {
        throw new Error(`Missing dated source or visitor information for ${facility.id}`);
      }
    }
    const reviewed = new Set(snapshot.coverage?.filter(entry => entry.status === "coverage verified" &&
      entry.sources.length && /^\d{4}-\d{2}-\d{2}$/u.test(entry.reviewedAt)).map(entry => entry.municipalityCode));
    const launchReview = launchReviews[market];
    if (snapshot.facilities.some(facility => !reviewed.has(facility.municipalityCode)) &&
      launchReview?.inventorySha256 !== marketInventoryDigest(snapshot)) {
      throw new Error(`Finish the municipality coverage review or record a national review of this inventory before publishing ${market}`);
    }
  }
}
